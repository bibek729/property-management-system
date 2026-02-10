import 'dotenv/config';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as enums from './schema/enums';
import * as tables from './schema/tables';
import * as views from './schema/views';

export const db = drizzle({
  connection: process.env.DATABASE_URL!,
  casing: 'snake_case',
  schema: { ...enums, ...tables, ...views },
  logger: true,
});
