import { and, eq } from 'drizzle-orm/expressions';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import connecting from '../../../db/connecting';
import { tblBanners } from '../../tables/contents/tblBanners';

import {
  ImgType
} from '../../../interfaces/contents/ItrfBanners';

export class RpsrBanners {
  private db: PostgresJsDatabase = connecting();

  async getBanner(type: ImgType) {
    try {
      const results = await this.db
        .select({
          id: tblBanners.id,
          mobile: tblBanners.mobile,
          tablet: tblBanners.tablet,
          laptop: tblBanners.laptop,
          bigLaptop: tblBanners.bigLaptop,
          type: tblBanners.type,
        })
        .from(tblBanners)
        .where(
          and(eq(tblBanners.status, 'published'), eq(tblBanners.type, type)),
        );

      return results;
    } catch (error) {
      throw new Error(error);
    }
  }

  async getMainBanners() {
    try {
      const results = await this.db
        .select({
          id: tblBanners.id,
          mobile: tblBanners.mobile,
          tablet: tblBanners.tablet,
          laptop: tblBanners.laptop,
          bigLaptop: tblBanners.bigLaptop,
          type: tblBanners.type,
        })
        .from(tblBanners)
        .where(eq(tblBanners.status, 'published'));

      return results;
    } catch (error) {
      throw new Error(error);
    }
  }
}
