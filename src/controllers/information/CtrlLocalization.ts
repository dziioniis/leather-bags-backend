import { NextFunction, Request, Response } from 'express';

import { RpsrLocalization } from '../../data/repositories/information/RpsrLocalization';

import { TypedDataResponse } from '../../interfaces/ItrfCtrl';

const rpsrLocalization = new RpsrLocalization();

export class CtrlLocalization {
  async getLocalization(_: Request, res: Response, next: NextFunction) {
    try {
      const [data] = await rpsrLocalization.getLocalization();

      const typedDataResponse: TypedDataResponse<boolean> = {
        results: data?.englishLanguage ? data?.englishLanguage : false,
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
