import { NextFunction, Request, Response } from 'express';

import { RpsrOurCoffeeShops } from '../../data/repositories/contents/RpsrOurCoffeeShops';

import {
    CoffeeShop,
    ItrfOurCoffeeShop,
} from '../../interfaces/contents/ItrfOurCoffeeShop';
import { TypedDataResponse } from '../../interfaces/ItrfCtrl';

const ourCoffeeShops = new RpsrOurCoffeeShops();
const { DIRECTUS_URL } = process.env;

export class CtrlOurCoffeeShops {
  async getOurCoffeeShops(req: Request, res: Response, next: NextFunction) {
    try {
      const ukrLang = /^(true|1)$/i.test(req.query.ukrLang as string); // true = 1 | true | True | TRUE
      const coffeeShops = await ourCoffeeShops.getOurCoffeeShops(ukrLang);
      const results: ItrfOurCoffeeShop = this.sortByCities(coffeeShops);

      const typedDataResponse: TypedDataResponse<ItrfOurCoffeeShop> = {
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

  private sortByCities(coffeeShops: CoffeeShop[]): ItrfOurCoffeeShop {
    const cities = coffeeShops.reduce((acc: string[], el, i, arr) => {
      acc.push(el.city);
      if (i === arr.length - 1) {
        acc = [...new Set(acc)];
      }
      return acc;
    }, []);

    const sortCoffeeShopsByCities = cities.reduce((shopsByCities, city) => {
      shopsByCities[city] = coffeeShops.reduce((shopsInCity, shop) => {
        if (city === shop.city) {
          shop.logo = shop.logo
            ? DIRECTUS_URL + 'assets/' + shop.logo + '?format=webp'
            : null;
          shop.image = shop.image
            ? DIRECTUS_URL + 'assets/' + shop.image + '?format=webp'
            : null;

          shopsInCity.push(shop);
        }
        return shopsInCity;
      }, []);

      return shopsByCities;
    }, {});

    return sortCoffeeShopsByCities;
  }
}
