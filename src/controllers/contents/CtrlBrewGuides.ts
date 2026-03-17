import { NextFunction, Request, Response } from 'express';

import { RpsrBrewGuides } from '../../data/repositories/contents/RpsrBrewGuides';

import {
    ItrfBrewGuideById,
    ItrfBrewGuides,
} from '../../interfaces/contents/ItrfBrewGuides';
import { TypedDataResponse } from '../../interfaces/ItrfCtrl';

const brewGuides = new RpsrBrewGuides();

export class CtrlBrewGuides {
  async getBrewGuides(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await brewGuides.getBrewGuides();

      const results: ItrfBrewGuides = data.reduce(
        (acc, el) => {
          if (el.type === 'classic') {
            acc.classic.push({
              id: el.id,
              link: el.link,
            });
          } else if (el.type === 'alternative') {
            acc.alternative.push({
              id: el.id,
              link: el.link,
            });
          }

          return acc;
        },
        { classic: [], alternative: [] },
      );

      const typedDataResponse: TypedDataResponse<ItrfBrewGuides> = {
        results,
      };
      res.status(200).json({
        status: 'success',
        auth: req.body.auth,
        data: typedDataResponse,
      });
    } catch (error) {
      next(error);
    }
  }

  async getBrewGuideById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.query;
      const results = await brewGuides.getBrewGuideById(+id);

      const typedDataResponse: TypedDataResponse<ItrfBrewGuideById[]> = {
        results,
      };
      res.status(200).json({
        status: 'success',
        auth: req.body.auth,
        data: typedDataResponse,
      });
    } catch (error) {
      next(error);
    }
  }
}
