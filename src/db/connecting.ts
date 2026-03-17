import * as dotenv from 'dotenv';
dotenv.config();

import { drizzle, PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

const { DATABASE_URL } = process.env;

const connecting = () => {
  const queryClient = postgres(DATABASE_URL);
  const db: PostgresJsDatabase = drizzle(queryClient);
  return db;
};

export const connectingSecondary = (): PostgresJsDatabase => {
  const queryClient = postgres('postgresql://postgres:unNBewuFKzcFSLGGLvcfqNZVosljhoUn@yamanote.proxy.rlwy.net:48215/railway');
  return drizzle(queryClient);
};

export default connecting;
