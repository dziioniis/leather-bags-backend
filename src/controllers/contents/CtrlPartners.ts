import { NextFunction, Request, Response } from 'express';

import { RpsrPartners } from '../../data/repositories/contents/RpsrPartners';

import {
    ItrfPartners,
    Partner,
} from '../../interfaces/contents/ItrfPartners';
import { TypedDataResponse } from '../../interfaces/ItrfCtrl';

const rpsrPartners = new RpsrPartners();
const { DIRECTUS_URL } = process.env;

export class CtrlPartners {
  async getPartners(req: Request, res: Response, next: NextFunction) {
    try {
      const ukrLang = /^(true|1)$/i.test(req.query.ukrLang as string); // true = 1 | true | True | TRUE
      const partners = await rpsrPartners.getPartners(ukrLang);

      const results = this.sortPartnerByCities(partners);

      const typedDataResponse: TypedDataResponse<ItrfPartners> = {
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

  private sortPartnerByCities(partners: Partner[]): ItrfPartners {
    const cities: string[] = partners.reduce((acc: string[], el, i, arr) => {
      acc.push(el.city);
      if (i === arr.length - 1) {
        acc = [...new Set(acc)];
      }
      return acc;
    }, []);

    const partnerByCities = cities.reduce((partnersByCities, city) => {
      partnersByCities[city] = partners.reduce((partnersInCity, partner) => {
        if (city === partner.city) {
          partner.logo = partner.logo
            ? DIRECTUS_URL + 'assets/' + partner.logo + '?format=webp'
            : null;
          partnersInCity.push(partner);
        }
        return partnersInCity;
      }, []);

      return partnersByCities;
    }, {});

    return partnerByCities;
  }
}
