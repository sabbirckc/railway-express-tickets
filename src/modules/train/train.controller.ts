import type { Request, Response } from 'express';
import type { TrainType } from './train.model.js';
import trainService from './train.service.js';

const VALID_TRAIN_TYPES: readonly TrainType[] = [
  'INTERCITY',
  'MAIL_EXPRESS',
  'COMMUTER',
  'SPECIAL',
];

const getAllTrains = async (_req: Request, res: Response) => {
  const trains = await trainService.loadAllTrains();
  res.send({ data: trains });
};

const createTrain = async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;

  const trainNumber = typeof body.trainNumber === 'string' ? body.trainNumber.trim() : '';
  const trainName = typeof body.trainName === 'string' ? body.trainName.trim() : '';
  if (!trainNumber || !trainName) {
    res.status(400).send({ error: 'trainNumber and trainName are required' });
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

  const train = await trainService.createTrain({
    trainNumber,
    trainName,
    trainType,
    totalCoaches,
    totalSeats,
    isActive,
  });

  res.status(201).send({ data: train });
};

export default {
  getAllTrains,
  createTrain,
};
