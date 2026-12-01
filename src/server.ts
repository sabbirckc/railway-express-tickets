import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';

app.listen(env.port, async () => {
  console.log(`Server running on http://localhost:${env.port}`);

  try {
    await connectDB();
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error instanceof Error ? error.message : error);
  }
});
