import dotenv from 'dotenv';
import app from './app.js';
import { connectDB } from './config/db.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  if (process.env.MONGODB_URI) {
    await connectDB();
  } else {
    console.log('MONGODB_URI not set; starting server without database connection.');
  }

  app.listen(PORT, () => {
    console.log(`RuralERP backend running on http://localhost:${PORT}`);
  });
};

startServer();
