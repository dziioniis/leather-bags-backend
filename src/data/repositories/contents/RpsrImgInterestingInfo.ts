import { eq } from 'drizzle-orm/expressions';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import connecting from '../../../db/connecting';
import { tblImgInterestingInfo } from '../../tables/contents/tblImgInterestingInfo';

export class RpsrImgInterestingInfo {
  private db: PostgresJsDatabase = connecting();

  async getImg() {
    try {
      const results = await this.db
        .select({
          img: tblImgInterestingInfo.imgLink,
        })
        .from(tblImgInterestingInfo)
        .where(eq(tblImgInterestingInfo.status, 'published'));

      return results;
    } catch (error) {
      throw new Error(`getImg: ${error}`);
    }
  }
}
