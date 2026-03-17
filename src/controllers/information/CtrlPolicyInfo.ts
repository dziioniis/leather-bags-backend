import { NextFunction, Request, Response } from 'express';

import { RpsrPolicyInfo } from '../../data/repositories/information/RpsrPolicyInfo';

import { TypedDataResponse } from '../../interfaces/ItrfCtrl';
import { IPolicyInfo } from '../../interfaces/information/ItrfPolicyInfo';

const rpsrPolicyInfo = new RpsrPolicyInfo();

export class CtrlPolicyInfo {
  async getPolicyInfo(req: Request, res: Response, next: NextFunction) {
    try {
      const ukrLang = /^(true|1)$/i.test(req.query.ukrLang as string); // true = 1 | true | True | TRUE

      const results = await rpsrPolicyInfo.getPolicyInfo(ukrLang);

      const typedDataResponse: TypedDataResponse<IPolicyInfo> = {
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
