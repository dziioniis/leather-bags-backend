import { and, eq } from 'drizzle-orm/expressions';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import connecting from '../../../db/connecting';
import { ItrfSmsEditorTypes } from '../../../interfaces/information/ItrfSmsEditor';
import { tblSmsEditor } from '../../tables/information/tblSmsEditor';

export class RpsrSmsEditor {
  private db: PostgresJsDatabase = connecting();

  async getTextSms(type: ItrfSmsEditorTypes) {
    try {
      const results = await this.db
        .select({
          text: tblSmsEditor.text,
        })
        .from(tblSmsEditor)
        .where(
          and(
            eq(tblSmsEditor.status, 'published'),
            eq(tblSmsEditor.type, type),
          ),
        );

      return results;
    } catch (error) {
      throw new Error(`getPopupInfo: ${error}`);
    }
  }
}
