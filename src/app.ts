import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import * as dotenv from 'dotenv';
dotenv.config();
import { setupTryCatch } from 'try-catch-cloud/express';
import { ErrorUtility } from 'try-catch-cloud';

import information from './routes/information';
import promotions from './routes/promotions';
import contents from './routes/contents';
import products from './routes/products';
import auth from './routes/auth';
import clients from './routes/clients';
import orders from './routes/orders';
import popups from './routes/popups';
import statistics from './routes/statistics';
import webhooks from './routes/webhooks';

const app = express();

const tryCatch = setupTryCatch({
  projectName: 'FuntCoffee',
  apiKey: process.env.API_KEY_TRY_CATCH_CLOUD,
});
export const tryCatchBank = new ErrorUtility(
  'FuntCoffeeMonoResponses',
  process.env.API_KEY_TRY_CATCH_CLOUD,
);
export const tryCatchLogs = new ErrorUtility(
  'FuntCoffeeLogs',
  process.env.API_KEY_TRY_CATCH_CLOUD,
);

app.use(tryCatch.initialize);
app.use(
  cors({
    origin: [
      'https://funt-coffee.vercel.app',
      'https://funt-statistics.vercel.app',
      'https://funt.coffee',
      'https://stats.funt.coffee',
      'http://localhost:3000',
      'http://localhost:3001',
      'https://funt-stats-local.pages.dev'
    ],
    methods: ['HEAD', 'OPTIONS', 'POST', 'GET', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'Uppy-Versions',
      'Accept',
      'x-requested-with',
      'Access-Control-Allow-Origin',
      'withCredentials',
    ],
    exposedHeaders: [
      'Access-Control-Allow-Headers',
      'Access-Control-Allow-Origin',
    ],
    preflightContinue: false,
    optionsSuccessStatus: 204,
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

app.use('/information', information);
app.use('/promotions', promotions);
app.use('/contents', contents);
app.use('/products', products);
app.use('/auth', auth);
app.use('/clients', clients);
app.use('/orders', orders);
app.use('/popups', popups);
app.use('/statistics', statistics);
app.use('/webhooks', webhooks);

app.use((_, res) => {
  res.status(404).json({ message: 'Not found' });
});

app.use(tryCatch.onError);

app.use((err, _, res, __) => {
  const { status = 500, message = 'Server error' } = err;
  res.status(status).json({ message });
});

export default app;
