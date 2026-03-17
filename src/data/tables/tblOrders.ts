import {
  date,
  decimal,
  integer,
  json,
  pgEnum,
  pgTable,
  serial,
  text,
  varchar,
} from 'drizzle-orm/pg-core';
import { InferModel } from 'drizzle-orm/table';

import {
  ItrfDeliveryInformation,
  ItrfProductsInformation,
} from '../../interfaces/orders/ItrfOrder';
import { ICallbackBodyMonoCheckout } from '../../interfaces/mono/IMonoCheckout';

export const statusEnum = pgEnum('status', [
  'completed',
  'in_processing',
  'draft',
  'archived',
]);

export const tblOrders = pgTable('orders', {
  id: serial('id').primaryKey(),
  status: statusEnum('status'),
  paymentId: varchar('payment_id', { length: 200 }),
  cost: decimal('cost', { precision: 15, scale: 2 }),
  deliveryInformation: text('delivery_information'),
  productsInformation: text('products_information'),
  clientId: integer('client_id'),
  email: varchar('email', { length: 255 }),
  phone: varchar('phone', { length: 255 }),
  deliveryJson: json('delivery_json').$type<ItrfDeliveryInformation>(),
  productsJson: json('products_json').$type<ItrfProductsInformation[]>(),
  callbackBodyMonoCheckoutJson: json(
    'callback_body_mono_checkout_json',
  ).$type<ICallbackBodyMonoCheckout>(),
  waybillNumber: varchar('waybill_number', { length: 255 }),
  dateCreated: date('date_created'),
  dateUpdated: date('date_updated'),
});

export type TblOrders = InferModel<typeof tblOrders>;
