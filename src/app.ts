import express, { type Express, type Request, type Response } from 'express';
import { env } from './config/env.js';
import router from './routes/index.js';

const app: Express = express();

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', env.corsOrigin);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Origin, X-Requested-With, Content-Type, Accept, Authorization'
  );
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});
app.use(express.json());

app.use('/api/v1', router);

app.get('/', (_req: Request, res: Response) => {
  res.send('Hello Rail Buddy!');
});

export default app;
