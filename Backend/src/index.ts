import Dotenv from 'dotenv';
import { conncectDB } from './db/index.js';
import app from './app.js';

Dotenv.config({
  path: './env',
});

conncectDB()
  .then(() => {
    app.listen(process.env.PORT || 4000, () => {
      console.log('server is running at ', process.env.PORT);
      console.log('DATABASE CONNECTED!!!');
    });
  })
  .catch((err: unknown) => {
    console.log('Database connection error', err);
  });
