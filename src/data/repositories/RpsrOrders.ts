import { and, desc, eq, gte, lte, or } from 'drizzle-orm/expressions';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { InternalServerError } from 'http-errors';

import connecting, { connectingSecondary } from '../../db/connecting';
import { tblOrders } from '../tables/tblOrders';

import {
  ItrfDeliveryInformation,
  ItrfProductsInformation,
  OrderStatuses,
} from '../../interfaces/orders/ItrfOrder';
import { ICallbackBodyMonoCheckout } from '../../interfaces/mono/IMonoCheckout';
import { SQL } from 'drizzle-orm';
import { tblClients } from '../tables/tblClients';

export interface IGetOrdersForStatistics {
  startDate?: number;
  endDate?: number;
  clientId?: number;
  email?: string;
}

export interface IGetOrdersByDate {
  startDate?: number;
  endDate?: number;
}
export class RpsrOrders {
  private db: PostgresJsDatabase = connecting();
  private db2: PostgresJsDatabase = connectingSecondary();

  async getStatus(id: number) {
    try {
      const result = this.db
        .select({
          status: tblOrders.status,
        })
        .from(tblOrders)
        .where(eq(tblOrders.id, id));

      return result;
    } catch (error) {
      throw new InternalServerError(`getStatus: ${error}`);
    }
  }

  async getDataForMail(orderId: number) {
    try {
      const result = this.db
        .select({
          phone: tblOrders.phone,
          email: tblOrders.email,
          cost: tblOrders.cost,
          delivery: tblOrders.deliveryJson,
          products: tblOrders.productsJson,
          dateCreated: tblOrders.dateCreated,
          paymentId: tblOrders.paymentId,
          waybill: tblOrders.waybillNumber,
        })
        .from(tblOrders)
        .where(eq(tblOrders.id, orderId));

      return result;
    } catch (error) {
      throw new Error(`getDataForMail: ${error}`);
    }
  }

  async getDataForInvoice(orderId: number) {
    try {
      const result = this.db
        .select({
          phone: tblOrders.phone,
          email: tblOrders.email,
          cost: tblOrders.cost,
          delivery: tblOrders.deliveryJson,
          products: tblOrders.productsJson,
          dateCreated: tblOrders.dateCreated,
          paymentId: tblOrders.paymentId,
        })
        .from(tblOrders)
        .where(eq(tblOrders.id, orderId));

      return result;
    } catch (error) {
      throw new Error(`getDataForInvoice: ${error}`);
    }
  }

  async getDataForNovaposhtaById(orderId: number) {
    try {
      const result = this.db
        .select({
          paymentId: tblOrders.paymentId,
          delivery: tblOrders.deliveryJson,
          products: tblOrders.productsJson,
          cost: tblOrders.cost,
        })
        .from(tblOrders)
        .where(eq(tblOrders.id, orderId));

      return result;
    } catch (error) {
      throw new InternalServerError(`getDataForNovaposhtaById: ${error}`);
    }
  }

  async getClientOrders(clientId: number, limit: number, page: number) {
    try {
      const offset = this.getOffset(limit, page);

      const result = this.db
        .select({
          products: tblOrders.productsJson,
          date: tblOrders.dateCreated,
        })
        .from(tblOrders)
        .where(
          and(
            eq(tblOrders.clientId, clientId),
            or(
              eq(tblOrders.status, 'completed'),
              eq(tblOrders.status, 'in_processing'),
            ),
          ),
        )
        .orderBy(desc(tblOrders.id))
        .limit(limit)
        .offset(offset);

      return result;
    } catch (error) {
      throw new InternalServerError(`getClientOrders: ${error}`);
    }
  }

  async getLatestClientOrder(clientId: number) {
    try {
      const result = this.db
        .select({
          products: tblOrders.productsJson,
          date: tblOrders.dateCreated,
        })
        .from(tblOrders)
        .where(eq(tblOrders.clientId, clientId))
        .orderBy(desc(tblOrders.id))
        .limit(1);

      return result;
    } catch (error) {
      throw new InternalServerError(`getLatestClientOrder: ${error}`);
    }
  }

  async getOrderProducts(orderId: number) {
    try {
      const result = this.db
        .select({
          products: tblOrders.productsJson,
        })
        .from(tblOrders)
        .where(eq(tblOrders.id, orderId));

      return result;
    } catch (error) {
      throw new InternalServerError(`getOrderProducts: ${error}`);
    }
  }

  async getOrdersForStatistics(query: IGetOrdersForStatistics) {
    try {
      const filter: SQL<unknown>[] = [];
      if (query.startDate) {
        filter.push(
          gte(tblOrders.dateCreated, new Date(query.startDate).toDateString()),
        );
      }
      if (query.endDate) {
        filter.push(
          lte(tblOrders.dateCreated, new Date(query.endDate).toDateString()),
        );
      }
      if (query.clientId) {
        filter.push(eq(tblOrders.clientId, query.clientId));
      }
      if (query.email) {
        filter.push(eq(tblOrders.email, query.email));
      }

      const result = await this.db
        .select({
          cost: tblOrders.cost,
          products: tblOrders.productsJson,
          clientId: tblOrders.clientId,
          deliveryJson: tblOrders.deliveryJson,
          email: tblOrders.email,
          dateCreated: tblOrders.dateCreated,
          clientDateCreated: tblClients.dateCreated,
        })
        .from(tblOrders)
        .leftJoin(tblClients, eq(tblOrders.clientId, tblClients.id))
        .where(
          and(
            ...filter,
            or(
              eq(tblOrders.status, 'completed'),
              eq(tblOrders.status, 'in_processing'),
            ),
          ),
        )
        .orderBy(desc(tblOrders.dateCreated));

      return result;
    } catch (error) {
      throw new InternalServerError(`getOrdersForStatistics: ${error}`);
    }
  }

  async getOrdersByDate(query: IGetOrdersByDate) {
    try {
      const filter: SQL<unknown>[] = [];
      if (query.startDate) {
        filter.push(
          gte(tblOrders.dateCreated, new Date(query.startDate).toDateString()),
        );
      }
      if (query.endDate) {
        filter.push(
          lte(tblOrders.dateCreated, new Date(query.endDate).toDateString()),
        );
      }

      const result = await this.db
        .select({
          cost: tblOrders.cost,
          products: tblOrders.productsJson,
          dateCreated: tblOrders.dateCreated,
          clientId: tblOrders.clientId,
          paymentId: tblOrders.paymentId,
        })
        .from(tblOrders)
        .where(
          and(
            ...filter,
            or(
              eq(tblOrders.status, 'completed'),
              eq(tblOrders.status, 'in_processing'),
            ),
          ),
        )
        .orderBy(desc(tblOrders.dateCreated));

      return result;
    } catch (error) {
      throw new InternalServerError(`getOrdersByDate: ${error}`);
    }
  }

  // ToDo: remove query to second db after migration
  async insertNewOrder(
    cost: string,
    delivery: ItrfDeliveryInformation,
    products: ItrfProductsInformation[],
    deliveryInformation: string,
    productsInformation: string,
    phone: string,
    clientId?: number,
    email?: string,
  ) {
    try {
      const result = await this.db
        .insert(tblOrders)
        .values({
          status: 'draft',
          cost,
          deliveryJson: delivery,
          productsJson: products,
          deliveryInformation,
          productsInformation,
          phone,
          clientId: clientId || null,
          email: email || null,
          dateCreated: new Date().toISOString(),
        })
        .returning({ orderId: tblOrders.id });
      this.db2
        .insert(tblOrders)
        .values({
          status: 'draft',
          cost,
          deliveryJson: delivery,
          productsJson: products,
          deliveryInformation,
          productsInformation,
          phone,
          clientId: clientId || null,
          email: email || null,
          dateCreated: new Date().toISOString(),
        })
        .catch(console.error);

      return result[0].orderId;
    } catch (error) {
      throw new InternalServerError(`insertNewOrder: ${error}`);
    }
  }

  // ToDo: remove query to second db after migration
  async insertNewOrderMonoCheckout(
    cost: string,
    products: ItrfProductsInformation[],
    productsInformation: string,
    clientId?: number,
  ) {
    try {
      const result = await this.db
        .insert(tblOrders)
        .values({
          status: 'draft',
          cost,
          productsJson: products,
          productsInformation,
          clientId: clientId || null,
          dateCreated: new Date().toISOString(),
        })
        .returning({ orderId: tblOrders.id });
      this.db2
        .insert(tblOrders)
        .values({
          status: 'draft',
          cost,
          productsJson: products,
          productsInformation,
          clientId: clientId || null,
          dateCreated: new Date().toISOString(),
        })
        .catch(console.error);

      return result[0].orderId;
    } catch (error) {
      throw new InternalServerError(`insertNewOrderMonoCheckout: ${error}`);
    }
  }

  // ToDo: remove query to second db after migration
  async updateWaybillNumber(orderId: number, waybillNumber: string) {
    try {
      await this.db
        .update(tblOrders)
        .set({
          waybillNumber,
          dateUpdated: new Date().toISOString(),
        })
        .where(eq(tblOrders.id, orderId));
      this.db2
        .update(tblOrders)
        .set({ waybillNumber, dateUpdated: new Date().toISOString() })
        .where(eq(tblOrders.id, orderId))
        .catch(console.error);
    } catch (error) {
      throw new InternalServerError(`updateWaybillNumber: ${error}`);
    }
  }

  // ToDo: remove query to second db after migration
  async changePaymentId(orderId: number, paymentId: string) {
    try {
      await this.db
        .update(tblOrders)
        .set({
          paymentId: paymentId,
        })
        .where(eq(tblOrders.id, orderId));
      this.db2
        .update(tblOrders)
        .set({ paymentId })
        .where(eq(tblOrders.id, orderId))
        .catch(console.error);
    } catch (error) {
      throw new InternalServerError(`changePaymentId: ${error}`);
    }
  }

  // ToDo: remove query to second db after migration
  async changeStatus(orderId: number, status: OrderStatuses) {
    try {
      await this.db
        .update(tblOrders)
        .set({
          status,
          dateUpdated: new Date().toISOString(),
        })
        .where(eq(tblOrders.id, orderId));
      this.db2
        .update(tblOrders)
        .set({ status, dateUpdated: new Date().toISOString() })
        .where(eq(tblOrders.id, orderId))
        .catch(console.error);
    } catch (error) {
      throw new InternalServerError(`changeStatus: ${error}`);
    }
  }

  // ToDo: remove query to second db after migration
  async setStatusAndDataMonoCheckout(
    paymentId: string,
    status: OrderStatuses,
    deliveryJson: ItrfDeliveryInformation,
    deliveryInformation: string,
    checkoutBody: ICallbackBodyMonoCheckout,
  ) {
    try {
      const phone = checkoutBody.deliveryRecipientInfo.phoneNumber.replace(
        /\D/g,
        '',
      );
      const email = checkoutBody.mainClientInfo?.email || 'ел.пошта відсутня';
      const result = await this.db
        .update(tblOrders)
        .set({
          status,
          deliveryJson,
          deliveryInformation,
          callbackBodyMonoCheckoutJson: checkoutBody,
          dateUpdated: new Date().toISOString(),
          phone,
          email,
        })
        .where(eq(tblOrders.paymentId, paymentId))
        .returning({ orderId: tblOrders.id });
      this.db2
        .update(tblOrders)
        .set({
          status,
          deliveryJson,
          deliveryInformation,
          callbackBodyMonoCheckoutJson: checkoutBody,
          dateUpdated: new Date().toISOString(),
          phone,
          email,
        })
        .where(eq(tblOrders.paymentId, paymentId))
        .catch(console.error);

      return result[0].orderId;
    } catch (error) {
      throw new InternalServerError(`changeStatusMonoCheckout: ${error}`);
    }
  }

  // ToDo: remove query to second db after migration
  async archivedOrder(orderId: number) {
    try {
      await this.db
        .update(tblOrders)
        .set({
          status: 'archived',
          dateUpdated: new Date().toISOString(),
        })
        .where(and(eq(tblOrders.id, orderId), eq(tblOrders.status, 'draft')));
      this.db2
        .update(tblOrders)
        .set({ status: 'archived', dateUpdated: new Date().toISOString() })
        .where(and(eq(tblOrders.id, orderId), eq(tblOrders.status, 'draft')))
        .catch(console.error);
    } catch (error) {
      throw new InternalServerError(`archivedOrder: ${error}`);
    }
  }

  private getOffset(limit: number, page: number): number {
    return (page - 1) * limit;
  }
}
