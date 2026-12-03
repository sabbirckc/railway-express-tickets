import { Router } from 'express';
import { requireRoles } from '../../middlewares/auth.middleware.js';
import trainController from './train.controller.js';

export const trainRouter = Router();

// Public / passenger read-only endpoint for active trains
trainRouter.get('/public', trainController.getPublicTrains);

// Operator & admin train management endpoints
trainRouter.use(requireRoles('operator', 'admin'));

trainRouter.get('/', trainController.getAllTrains);
trainRouter.post('/dummy', trainController.createDummyTrain);
trainRouter.get('/:id', trainController.getTrainById);
trainRouter.post('/', trainController.createTrain);
trainRouter.patch('/:id', trainController.updateTrain);
trainRouter.delete('/:id', trainController.deleteTrain);
