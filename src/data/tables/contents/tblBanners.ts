import { pgEnum, pgTable, serial, varchar } from 'drizzle-orm/pg-core';
import { InferModel } from 'drizzle-orm/table';

import { statusStandardEnum } from '../../../interfaces/ItrfTables';

export const typeImgEnum = pgEnum('type', [
  'main',
  'coffee',
  'accessory',
  'blackFox',
  'merch',
  'FuntCoffee',
  'TBB',
  'Pusk',
  'BrewBag',
  'CoffeeCaps',
  'ExtraLot',
]);

export const tblBanners = pgTable('banners', {
  id: serial('id').primaryKey(),
  status: statusStandardEnum('status'),
  title: varchar('title', { length: 150 }),
  type: typeImgEnum('type'),
  mobile: varchar('mobile', { length: 200 }),
  tablet: varchar('tablet', { length: 200 }),
  laptop: varchar('laptop', { length: 200 }),
  bigLaptop: varchar('big_laptop', { length: 200 }),
});

export type TblBanners = InferModel<typeof tblBanners>;
