import { NextFunction, Request, Response } from 'express';

import { RpsrPopups } from '../../data/repositories/information/RpsrPopups';

import { TypedDataResponse } from '../../interfaces/ItrfCtrl';

const rpsrPopups = new RpsrPopups();

export class CtrlPopups {
  async getPopupInfo(req: Request, res: Response, next: NextFunction) {
    try {
      const results = await rpsrPopups.getPopupInfo();

      const typedDataResponse: TypedDataResponse<{
        id: number;
        text: string;
      }> = {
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
