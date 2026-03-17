import {
  date,
  json,
  pgTable,
  serial,
  text,
  varchar,
} from 'drizzle-orm/pg-core';

import { InferModel } from 'drizzle-orm/table';
import { ItrfAutocompleteData } from '../../interfaces/clients/ItrfAutocomplete';
import { ItrfCustomDetails } from '../../interfaces/clients/ItrfSaveDetails';
import { ItrfProductsInformation } from '../../interfaces/orders/ItrfOrder';

export const tblClients = pgTable('clients', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 50 }),
  password: varchar('password', { length: 255 }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  restoreId: varchar('restore_id', { length: 100 }),
  basket: json('basket').$type<ItrfProductsInformation[]>(),
  customDetails: json('custom_details').$type<ItrfCustomDetails>(),
  autocompleteData: json('autocomplete_data').$type<ItrfAutocompleteData>(),
  dateCreated: date('date_created'),
});

export type TblClients = InferModel<typeof tblClients>;
