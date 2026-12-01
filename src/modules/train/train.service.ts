import { getDB } from '../../config/db.js';
import {
  getTrainsCollection,
  type CreateTrainInput,
  type Train,
} from './train.model.js';

const loadAllTrains = async (): Promise<Train[]> => {
  const db = getDB();
  return getTrainsCollection(db).find().toArray();
};

const createTrain = async (input: CreateTrainInput): Promise<Train> => {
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

export const trainService = {
  findAll: loadAllTrains,
  create: createTrain,
};

export default {
  loadAllTrains,
  createTrain,
};
