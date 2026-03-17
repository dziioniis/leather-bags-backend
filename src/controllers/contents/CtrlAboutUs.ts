import { NextFunction, Request, Response } from 'express';

import { RpsrAboutUs } from '../../data/repositories/contents/RpsrAboutUs';

import { ItrfAboutUs } from '../../interfaces/contents/ItrfAboutUs';
import { TypedDataResponse } from '../../interfaces/ItrfCtrl';

const aboutUs = new RpsrAboutUs();
const { DIRECTUS_URL } = process.env;

export class CtrlAboutUs {
  async getAboutUs(req: Request, res: Response, next: NextFunction) {
    try {
      const ukrLang = /^(true|1)$/i.test(req.query.ukrLang as string); // true = 1 | true | True | TRUE
      const data = await aboutUs.getAboutUs(ukrLang);

      const results = data.reduce((acc, el) => {
        acc.push({
          id: el.id,
          text: el.text,
          imageLink: el.imageId
            ? DIRECTUS_URL + 'assets/' + el.imageId + '?format=webp'
            : null,
        });

        return acc;
      }, []);

      const typedDataResponse: TypedDataResponse<ItrfAboutUs[]> = {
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
