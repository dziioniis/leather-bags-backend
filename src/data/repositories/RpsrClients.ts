import { and, eq, gte, lte } from 'drizzle-orm/expressions';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { InternalServerError } from 'http-errors';

import connecting, { connectingSecondary } from '../../db/connecting';
import { ItrfAutocompleteData } from '../../interfaces/clients/ItrfAutocomplete';
import { ItrfCustomDetails } from '../../interfaces/clients/ItrfSaveDetails';
import { ItrfProductsInformation } from '../../interfaces/orders/ItrfOrder';
import { tblClients } from '../tables/tblClients';
import { SQL } from 'drizzle-orm';

export interface IGetByEmailAndDate {
  startDate?: number;
  endDate?: number;
  email?: string;
  clientId?: string;
}
export class RpsrClients {
  private db: PostgresJsDatabase = connecting();
  private db2: PostgresJsDatabase = connectingSecondary();

  // ****** SELECT ********
  async checkEmail(email: string) {
    try {
      const result = this.db
        .select({
          id: tblClients.id,
          password: tblClients.password,
          email: tblClients.email,
        })
        .from(tblClients)
        .where(eq(tblClients.email, email));

      return result;
    } catch (error) {
      throw new InternalServerError(`checkEmail: ${error}`);
    }
  }

  async getClientEmail(clientId: number) {
    try {
      const result = this.db
        .select({
          email: tblClients.email,
        })
        .from(tblClients)
        .where(eq(tblClients.id, clientId));

      return result;
    } catch (error) {
      throw new Error(`getClientEmail: ${error}`);
    }
  }

  async getClientByToken(accessToken: string) {
    try {
      const result = this.db
        .select({
          id: tblClients.id,
        })
        .from(tblClients)
        .where(eq(tblClients.accessToken, accessToken));

      return result;
    } catch (error) {
      throw new InternalServerError(`getClientByToken: ${error}`);
    }
  }

  async getClientByRefreshToken(refreshToken: string) {
    try {
      const result = this.db
        .select({
          id: tblClients.id,
          email: tblClients.email,
        })
        .from(tblClients)
        .where(eq(tblClients.refreshToken, refreshToken));

      return result;
    } catch (error) {
      throw new InternalServerError(`getClientByRefreshToken: ${error}`);
    }
  }

  async getBasket(clientId: number) {
    try {
      const result = this.db
        .select({
          basket: tblClients.basket,
        })
        .from(tblClients)
        .where(eq(tblClients.id, clientId));

      return result;
    } catch (error) {
      throw new InternalServerError(`getBasket: ${error}`);
    }
  }

  async getCustomDetails(clientId: number) {
    try {
      const result = this.db
        .select({
          customDetails: tblClients.customDetails,
        })
        .from(tblClients)
        .where(eq(tblClients.id, clientId));

      return result;
    } catch (error) {
      throw new InternalServerError(`getCustomDetails: ${error}`);
    }
  }

  async getAutocompleteData(clientId: number) {
    try {
      const result = this.db
        .select({
          autocompleteData: tblClients.autocompleteData,
        })
        .from(tblClients)
        .where(eq(tblClients.id, clientId));

      return result;
    } catch (error) {
      throw new InternalServerError(`getAutocompleteData: ${error}`);
    }
  }

  // todo remove late
  async getByEmailAndDate(query: IGetByEmailAndDate) {
    try {
      const filter: SQL<unknown>[] = [];
      if (query.clientId) {
        filter.push(eq(tblClients.id, +query.clientId));
      }
      if (query.startDate) {
        filter.push(
          gte(tblClients.dateCreated, new Date(query.startDate).toDateString()),
        );
      }
      if (query.endDate) {
        filter.push(
          lte(tblClients.dateCreated, new Date(query.endDate).toDateString()),
        );
      }
      if (query.email) {
        filter.push(eq(tblClients.email, query.email));
      }

      const result = await this.db
        .select({
          id: tblClients.id,
          email: tblClients.email,
          dateCreated: tblClients.dateCreated,
          autocompleteData: tblClients.autocompleteData,
        })
        .from(tblClients)
        .where(and(...filter));

      return result;
    } catch (error) {
      throw new InternalServerError(`getByEmailAndDate: ${error}`);
    }
  }

  // ToDo: remove query to second db after migration
  async insertNewClient(email: string, password: string) {
    try {
      await this.db.insert(tblClients).values({
        email,
        password: password,
        dateCreated: new Date().toISOString(),
      });
      this.db2
        .insert(tblClients)
        .values({ email, password: password, dateCreated: new Date().toISOString() })
        .catch(console.error);
    } catch (error) {
      throw new InternalServerError(`insertNewClient: ${error}`);
    }
  }

  async insertNewClientByGoogle(
    email: string,
    accessToken: string,
    refreshToken: string,
  ) {
    try {
      const result = await this.db
        .insert(tblClients)
        .values({
          email,
          accessToken,
          refreshToken: refreshToken,
          dateCreated: new Date().toISOString(),
        })
        .returning({ id: tblClients.id });
      this.db2
        .insert(tblClients)
        .values({ email, accessToken, refreshToken, dateCreated: new Date().toISOString() })
        .catch(console.error);

      return result[0].id;
    } catch (error) {
      throw new InternalServerError(`insertNewClientByGoogle: ${error}`);
    }
  }

  async insertNewClientByFacebook(
    email: string,
    accessToken: string,
    refreshToken: string,
  ) {
    try {
      const result = await this.db
        .insert(tblClients)
        .values({
          email,
          accessToken,
          refreshToken: refreshToken,
          dateCreated: new Date().toISOString(),
        })
        .returning({ id: tblClients.id });
      this.db2
        .insert(tblClients)
        .values({ email, accessToken, refreshToken, dateCreated: new Date().toISOString() })
        .catch(console.error);

      return result[0].id;
    } catch (error) {
      throw new InternalServerError(`insertNewClientByFacebook: ${error}`);
    }
  }

  // ToDo: remove query to second db after migration
  async saveTokens(id: number, accessToken: string, refreshToken?: string) {
    try {
      await this.db
        .update(tblClients)
        .set({
          accessToken,
          refreshToken: refreshToken || null,
        })
        .where(eq(tblClients.id, id));
      this.db2
        .update(tblClients)
        .set({ accessToken, refreshToken: refreshToken || null })
        .where(eq(tblClients.id, id))
        .catch(console.error);
    } catch (error) {
      throw new InternalServerError(`saveTokens: ${error}`);
    }
  }

  // ToDo: remove query to second db after migration
  async updateRestoreId(id: number, restoreId: string) {
    try {
      await this.db
        .update(tblClients)
        .set({
          restoreId,
        })
        .where(eq(tblClients.id, id));
      this.db2
        .update(tblClients)
        .set({ restoreId })
        .where(eq(tblClients.id, id))
        .catch(console.error);
    } catch (error) {
      throw new InternalServerError(`updateRestoreId: ${error}`);
    }
  }

  // ToDo: remove query to second db after migration
  async updatePassword(restoreId: string, password: string) {
    try {
      await this.db
        .update(tblClients)
        .set({
          password,
          restoreId: null,
        })
        .where(eq(tblClients.restoreId, restoreId));
      this.db2
        .update(tblClients)
        .set({ password, restoreId: null })
        .where(eq(tblClients.restoreId, restoreId))
        .catch(console.error);
    } catch (error) {
      throw new InternalServerError(`updatePassword: ${error}`);
    }
  }

  // ToDo: remove query to second db after migration
  async updateBasket(id: number, basket: ItrfProductsInformation[]) {
    try {
      await this.db
        .update(tblClients)
        .set({
          basket,
        })
        .where(eq(tblClients.id, id));
      this.db2
        .update(tblClients)
        .set({ basket })
        .where(eq(tblClients.id, id))
        .catch(console.error);
    } catch (error) {
      throw new InternalServerError(`updateBasket: ${error}`);
    }
  }

  // ToDo: remove query to second db after migration
  async updateCustomDetails(
    clientId: number,
    customDetails: ItrfCustomDetails,
  ) {
    try {
      await this.db
        .update(tblClients)
        .set({
          customDetails,
        })
        .where(eq(tblClients.id, clientId));
      this.db2
        .update(tblClients)
        .set({ customDetails })
        .where(eq(tblClients.id, clientId))
        .catch(console.error);
    } catch (error) {
      throw new InternalServerError(`updateCustomDetails: ${error}`);
    }
  }
  // ToDo: remove query to second db after migration
  async updateAutocompleteData(
    clientId: number,
    autocompleteData: ItrfAutocompleteData,
  ) {
    try {
      await this.db
        .update(tblClients)
        .set({
          autocompleteData,
        })
        .where(eq(tblClients.id, clientId));
      this.db2
        .update(tblClients)
        .set({ autocompleteData })
        .where(eq(tblClients.id, clientId))
        .catch(console.error);
    } catch (error) {
      throw new InternalServerError(`updateAutocompleteData: ${error}`);
    }
  }
}
