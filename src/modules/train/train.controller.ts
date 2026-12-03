import type { Response } from 'express';
import { ObjectId } from 'mongodb';
import type { AuthenticatedRequest } from '../../middlewares/auth.middleware.js';
import type { Train, TrainType, UpdateTrainInput } from './train.model.js';
import trainService from './train.service.js';

const VALID_TRAIN_TYPES: readonly TrainType[] = [
  'INTERCITY',
  'MAIL_EXPRESS',
  'COMMUTER',
  'SPECIAL',
];

function canAccessTrain(req: AuthenticatedRequest, train: Train): boolean {
  if (!req.user) return false;
  if (req.user.role === 'admin') return true;
  return req.user.role === 'operator' && train.createdBy === req.user.id;
}

const getPublicTrains = async (_req: AuthenticatedRequest, res: Response) => {
  const trains = await trainService.findAllActive();
  res.send({ data: trains });
};

const getAllTrains = async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    res.status(401).send({ error: 'Authentication required' });
    return;
  }

  const createdByFilter =
    req.user.role === 'operator' ? req.user.id : undefined;
  const trains = await trainService.findAll(createdByFilter);
  res.send({ data: trains });
};

const getTrainById = async (req: AuthenticatedRequest, res: Response) => {
  const id = String(req.params.id ?? '');
  if (!ObjectId.isValid(id)) {
    res.status(400).send({ error: 'Invalid train ID' });
    return;
  }

  const train = await trainService.findById(id);
  if (!train) {
    res.status(404).send({ error: 'Train not found' });
    return;
  }

  if (!canAccessTrain(req, train)) {
    res.status(403).send({ error: 'Forbidden: you can only access trains you created' });
    return;
  }

  res.send({ data: train });
};

const createTrain = async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    res.status(401).send({ error: 'Authentication required' });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const trainNumber = typeof body.trainNumber === 'string' ? body.trainNumber.trim() : '';
  const trainName = typeof body.trainName === 'string' ? body.trainName.trim() : '';

  if (!trainNumber || !trainName) {
    res.status(400).send({ error: 'trainNumber and trainName are required' });
    return;
  }

  const existing = await trainService.findByNumber(trainNumber);
  if (existing) {
    res.status(409).send({ error: `Train number ${trainNumber} already exists` });
    return;
  }

  const trainType: TrainType = VALID_TRAIN_TYPES.includes(body.trainType as TrainType)
    ? (body.trainType as TrainType)
    : 'INTERCITY';

  const totalCoaches = body.totalCoaches !== undefined ? Number(body.totalCoaches) : 2;
  const totalSeats = body.totalSeats !== undefined ? Number(body.totalSeats) : 100;

  if (!Number.isInteger(totalCoaches) || totalCoaches <= 0) {
    res.status(400).send({ error: 'totalCoaches must be a positive integer' });
    return;
  }
  if (!Number.isInteger(totalSeats) || totalSeats <= 0) {
    res.status(400).send({ error: 'totalSeats must be a positive integer' });
    return;
  }

  const isActive = typeof body.isActive === 'boolean' ? body.isActive : true;
  const origin =
    typeof body.origin === 'string' && body.origin.trim()
      ? body.origin.trim()
      : 'Dhaka (Kamalapur)';
  const destination =
    typeof body.destination === 'string' ? body.destination.trim() : '';
  const departureTime =
    typeof body.departureTime === 'string' ? body.departureTime.trim() : '';
  const arrivalTime =
    typeof body.arrivalTime === 'string' ? body.arrivalTime.trim() : '';
  const ticketPrice =
    body.ticketPrice !== undefined && Number.isFinite(Number(body.ticketPrice))
      ? Number(body.ticketPrice)
      : 450;
  const seatNumbers =
    typeof body.seatNumbers === 'string' && body.seatNumbers.trim()
      ? body.seatNumbers.trim()
      : `1 - ${totalSeats}`;

  if (ticketPrice < 0) {
    res.status(400).send({ error: 'ticketPrice must be zero or positive' });
    return;
  }

  const train = await trainService.create({
    trainNumber,
    trainName,
    trainType,
    origin,
    destination: destination || undefined,
    departureTime: departureTime || undefined,
    arrivalTime: arrivalTime || undefined,
    ticketPrice,
    seatNumbers,
    totalCoaches,
    totalSeats,
    isActive,
    createdBy: req.user.id,
    createdByName: req.user.name,
    createdByEmail: req.user.email,
  });

  res.status(201).send({ data: train });
};

const updateTrain = async (req: AuthenticatedRequest, res: Response) => {
  const id = String(req.params.id ?? '');
  if (!ObjectId.isValid(id)) {
    res.status(400).send({ error: 'Invalid train ID' });
    return;
  }

  const existing = await trainService.findById(id);
  if (!existing) {
    res.status(404).send({ error: 'Train not found' });
    return;
  }

  if (!canAccessTrain(req, existing)) {
    res.status(403).send({ error: 'Forbidden: you can only edit trains you created' });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const updates: UpdateTrainInput = {};

  if (typeof body.trainNumber === 'string') {
    const trimmed = body.trainNumber.trim();
    if (!trimmed) {
      res.status(400).send({ error: 'trainNumber cannot be empty' });
      return;
    }
    if (trimmed !== existing.trainNumber) {
      const duplicate = await trainService.findByNumber(trimmed);
      if (duplicate) {
        res.status(409).send({ error: `Train number ${trimmed} already exists` });
        return;
      }
    }
    updates.trainNumber = trimmed;
  }

  if (typeof body.trainName === 'string') {
    const trimmed = body.trainName.trim();
    if (!trimmed) {
      res.status(400).send({ error: 'trainName cannot be empty' });
      return;
    }
    updates.trainName = trimmed;
  }

  if (body.trainType !== undefined) {
    if (!VALID_TRAIN_TYPES.includes(body.trainType as TrainType)) {
      res.status(400).send({ error: 'Invalid trainType' });
      return;
    }
    updates.trainType = body.trainType as TrainType;
  }

  if (body.totalCoaches !== undefined) {
    const totalCoaches = Number(body.totalCoaches);
    if (!Number.isInteger(totalCoaches) || totalCoaches <= 0) {
      res.status(400).send({ error: 'totalCoaches must be a positive integer' });
      return;
    }
    updates.totalCoaches = totalCoaches;
  }

  if (body.totalSeats !== undefined) {
    const totalSeats = Number(body.totalSeats);
    if (!Number.isInteger(totalSeats) || totalSeats <= 0) {
      res.status(400).send({ error: 'totalSeats must be a positive integer' });
      return;
    }
    updates.totalSeats = totalSeats;
  }

  if (typeof body.isActive === 'boolean') {
    updates.isActive = body.isActive;
  }

  if (typeof body.origin === 'string') {
    updates.origin = body.origin.trim();
  }
  if (typeof body.destination === 'string') {
    updates.destination = body.destination.trim();
  }
  if (typeof body.departureTime === 'string') {
    updates.departureTime = body.departureTime.trim();
  }
  if (typeof body.arrivalTime === 'string') {
    updates.arrivalTime = body.arrivalTime.trim();
  }
  if (body.ticketPrice !== undefined) {
    const ticketPrice = Number(body.ticketPrice);
    if (!Number.isFinite(ticketPrice) || ticketPrice < 0) {
      res.status(400).send({ error: 'ticketPrice must be zero or positive' });
      return;
    }
    updates.ticketPrice = ticketPrice;
  }
  if (typeof body.seatNumbers === 'string') {
    updates.seatNumbers = body.seatNumbers.trim();
  }

  if (Object.keys(updates).length === 0) {
    res.status(400).send({ error: 'No valid fields provided for update' });
    return;
  }

  const updated = await trainService.updateById(id, updates);
  res.send({ data: updated });
};

const deleteTrain = async (req: AuthenticatedRequest, res: Response) => {
  const id = String(req.params.id ?? '');
  if (!ObjectId.isValid(id)) {
    res.status(400).send({ error: 'Invalid train ID' });
    return;
  }

  const existing = await trainService.findById(id);
  if (!existing) {
    res.status(404).send({ error: 'Train not found' });
    return;
  }

  if (!canAccessTrain(req, existing)) {
    res.status(403).send({ error: 'Forbidden: you can only delete trains you created' });
    return;
  }

  const deleted = await trainService.deleteById(id);
  res.send({ data: deleted });
};

const DUMMY_TRAIN_NAMES = [
  'Turna Nishitha',
  'Mohanagar Express',
  'Silk City Express',
  'Upaban Express',
  'Chitra Express',
  'Sundarban Express',
] as const;

const createDummyTrain = async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    res.status(401).send({ error: 'Authentication required' });
    return;
  }

  let trainNumber = String(Math.floor(700 + Math.random() * 299));
  for (let attempt = 0; attempt < 5; attempt++) {
    const existing = await trainService.findByNumber(trainNumber);
    if (!existing) break;
    trainNumber = String(Math.floor(1000 + Math.random() * 8999));
  }

  const baseName =
    DUMMY_TRAIN_NAMES[Math.floor(Math.random() * DUMMY_TRAIN_NAMES.length)];
  const destinations = ['Chattogram', 'Sylhet', 'Rajshahi', 'Khulna', "Cox's Bazar"];
  const destination = destinations[Math.floor(Math.random() * destinations.length)];
  const prices = [450, 550, 650, 750, 850];
  const ticketPrice = prices[Math.floor(Math.random() * prices.length)];

  const train = await trainService.create({
    trainNumber,
    trainName: `${baseName} ${trainNumber}`,
    trainType: 'INTERCITY',
    origin: 'Dhaka (Kamalapur)',
    destination,
    departureTime: '07:00 AM',
    arrivalTime: '12:30 PM',
    ticketPrice,
    seatNumbers: '1 - 100',
    totalCoaches: 2,
    totalSeats: 100,
    isActive: true,
    createdBy: req.user.id,
    createdByName: req.user.name,
    createdByEmail: req.user.email,
  });

  res.status(201).send({ data: train });
};

const trainController = {
  getPublicTrains,
  getAllTrains,
  getTrainById,
  createTrain,
  createDummyTrain,
  updateTrain,
  deleteTrain,
};

export default trainController;
