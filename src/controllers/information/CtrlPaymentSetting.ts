import { NextFunction, Request, Response } from 'express';

import { RpsrPaymentSetting } from '../../data/repositories/information/RpsrPaymentSetting';
import { TypedDataResponse } from '../../interfaces/ItrfCtrl';
import { MonoService } from '../../service/mono/MonoService';

import {
    ItrfCashOnDelivery,
    ItrfDollarRate,
} from '../../interfaces/information/ItrfPaymentSetting';

const rpsrPaymentSetting = new RpsrPaymentSetting();
const monoService = new MonoService();

export class CtrlPaymentSetting {
  async getCashOnDelivery(_: Request, res: Response, next: NextFunction) {
    try {
      const [results] = await rpsrPaymentSetting.getCashOnDelivery();

      const typedDataResponse: TypedDataResponse<ItrfCashOnDelivery> = {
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

  async getDollarRate(_: Request, res: Response, next: NextFunction) {
    try {
      const results = await monoService.getMonoDollarRate();

      const typedDataResponse: TypedDataResponse<ItrfDollarRate> = {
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
