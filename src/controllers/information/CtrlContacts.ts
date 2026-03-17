import { NextFunction, Request, Response } from 'express';

import { RpsrContacts } from '../../data/repositories/information/RpsrContacts';

import { TypedDataResponse } from '../../interfaces/ItrfCtrl';
import { ItrfContacts } from '../../interfaces/information/ItrfContacts';

const rpsrContacts = new RpsrContacts();

export class CtrlContacts {
  async getContacts(req: Request, res: Response, next: NextFunction) {
    try {
      const ukrLang = /^(true|1)$/i.test(req.query.ukrLang as string); // true = 1 | true | True | TRUE
      const results: ItrfContacts = await rpsrContacts.getContacts(ukrLang);

      const typedDataResponse: TypedDataResponse<ItrfContacts> = {
        results,
      };
      res.status(200).json({
        status: 'success',
        data: typedDataResponse,
      });
    } catch (error) {
      next(error);
    }
  }
}
