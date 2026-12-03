import { ObjectId } from 'mongodb';
import { getDB } from '../../config/db.js';
import {
  getTrainsCollection,
  type CreateTrainInput,
  type Train,
  type UpdateTrainInput,
} from './train.model.js';

const loadAllTrains = async (createdBy?: string): Promise<Train[]> => {
  const db = getDB();
  const filter = createdBy ? { createdBy } : {};
  return getTrainsCollection(db).find(filter).sort({ createdAt: -1 }).toArray();
};

const findAllActiveTrains = async (): Promise<Train[]> => {
  const db = getDB();
  return getTrainsCollection(db)
    .find({ isActive: true })
    .sort({ trainNumber: 1 })
    .toArray();
};

const findTrainById = async (id: string): Promise<Train | null> => {
  if (!ObjectId.isValid(id)) {
    return null;
  }
  const db = getDB();
  return getTrainsCollection(db).findOne({ _id: new ObjectId(id) });
};

const findTrainByNumber = async (trainNumber: string): Promise<Train | null> => {
  const db = getDB();
  return getTrainsCollection(db).findOne({ trainNumber });
};



const createTrain = async (input: CreateTrainInput): Promise<Train> => {
  
  console.log("input",input)
  const db = getDB();
  const now = new Date();
  const doc: Train = {
    ...input,
    createdAt: now,
    updatedAt: now,
  };

  const result = await getTrainsCollection(db).insertOne(doc);
  return {
    ...doc,
    _id: result.insertedId,
  };
};

const updateTrainById = async (
  id: string,
  updates: UpdateTrainInput
): Promise<Train | null> => {
  if (!ObjectId.isValid(id)) {
    return null;
  }
  const db = getDB();
  return getTrainsCollection(db).findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: { ...updates, updatedAt: new Date() } },
    { returnDocument: 'after' }
  );
};

const deleteTrainById = async (id: string): Promise<Train | null> => {
  if (!ObjectId.isValid(id)) {
    return null;
  }
  const db = getDB();
  return getTrainsCollection(db).findOneAndDelete({ _id: new ObjectId(id) });
};

export const trainService = {
  findAll: loadAllTrains,
  findAllActive: findAllActiveTrains,
  findById: findTrainById,
  findByNumber: findTrainByNumber,
  create: createTrain,
  updateById: updateTrainById,
  deleteById: deleteTrainById,
};

export default trainService;
