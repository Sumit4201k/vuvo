import mongoose from 'mongoose';
import { DB_NAME } from '../constants.js';

const conncectDB = async (): Promise<void> => {
  try {
    let connectionString = process.env.MONGODB_URL || '';

    // Ensure database name is properly placed before query parameters
    if (connectionString.includes('/vuvo?') || connectionString.includes('/Vuvo?')) {
      // Already has db name before query string
    } else if (connectionString.includes('?')) {
      connectionString = connectionString.replace('?', `/${DB_NAME}?`);
    } else {
      connectionString = `${connectionString}/${DB_NAME}`;
    }

    const Connectioninstance = await mongoose.connect(connectionString);
    console.log(`MONGODB connected ${Connectioninstance.connection.host}`);
  } catch (error: unknown) {
    console.log('MONGODB connection ERROR', error);
    process.exit(1);
  }
};

export { conncectDB };
