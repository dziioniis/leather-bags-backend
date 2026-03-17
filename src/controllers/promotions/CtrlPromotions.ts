import { NextFunction, Request, Response } from 'express';

import { RpsrPromotionRules } from '../../data/repositories/promotions/RpsrPromotionRules';
import { RpsrPromoCodes } from '../../data/repositories/promotions/RpsrPromoCodes';

import { TypedDataResponse } from '../../interfaces/ItrfCtrl';
import { IDiscountRules } from '../../interfaces/promotions/IPromotionRules';
import { ICode } from '../../interfaces/promotions/IPromoCodes';

const rpsrPromotionRules = new RpsrPromotionRules();
const rpsrPromoCodes = new RpsrPromoCodes();

export class CtrlPromotions {
  async getDiscountRules(_: Request, res: Response, next: NextFunction) {
    try {
      console.log('getDiscountRules');
      const [data] = await rpsrPromotionRules.getDiscountRules();
      console.log('data', data);

      const typedDataResponse: TypedDataResponse<{
        discountRules: IDiscountRules;
      }> = {
        results: data,
      };
      res.status(200).json({
        status: 'success',
        data: typedDataResponse,
      });
    } catch (error) {
      next(error);
    }
  }

  async getPromoCode(req: Request, res: Response, next: NextFunction) {
    try {
      const code = req.query?.code as string;
      if (!code) {
        return res.status(400).json({
          status: 'error',
          message: 'Missing code parameter in the request.',
        });
      }

      const data = await rpsrPromoCodes.getCode(code);

      let results: ICode = {};
      if (data.length > 0) {
        results.code = data[0].code;
        results.discount = data[0].discount;
      } else {
        results = null;
      }

      const typedDataResponse: TypedDataResponse<ICode | null> = {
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
