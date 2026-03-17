import { eq } from 'drizzle-orm/expressions';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import connecting from '../../../db/connecting';
import { tblContacts } from '../../tables/information/tblContacts';

export class RpsrContacts {
  private db: PostgresJsDatabase = connecting();

  async getContacts(ukrLang: boolean) {
    try {
      const results = await this.db
        .select({
          id: tblContacts.id,
          status: tblContacts.status,
          phone: tblContacts.phone,
          email: tblContacts.email,
          telegram: tblContacts.telegram,
          facebook: tblContacts.facebook,
          instagram: tblContacts.instagram,
          address: ukrLang ? tblContacts.address : tblContacts.addressEn,
        })
        .from(tblContacts);

      return results?.[0];
    } catch (error) {
      throw new Error(`getContacts: ${error}`);
    }
  }

  async getDataForEmail() {
    try {
      const results = await this.db
        .select({
          phone: tblContacts.phone,
          email: tblContacts.email,
        })
        .from(tblContacts)
        .where(eq(tblContacts.status, 'published'));

      return results;
    } catch (error) {
      throw new Error(`getEmail: ${error}`);
    }
  }
}
