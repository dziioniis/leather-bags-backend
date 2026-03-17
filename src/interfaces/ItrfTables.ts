import { pgEnum } from 'drizzle-orm/pg-core';

export const statusStandardEnum = pgEnum('status', [
  'published',
  'draft',
  'archived',
]);
