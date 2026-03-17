import { NextFunction, Request, Response } from 'express';

import { RpsrBanners } from '../../data/repositories/contents/RpsrBanners';

import {
    ItrfBanner,
    ItrfBannerResults,
    ItrfBannersQuery,
} from '../../interfaces/contents/ItrfBanners';
import { TypedDataResponse } from '../../interfaces/ItrfCtrl';

const banners = new RpsrBanners();
const { DIRECTUS_URL } = process.env;

export class CtrlBanners {
  async getMainBanners(req: Request, res: Response, next: NextFunction) {
    try {
      const baners = await banners.getMainBanners();
      const results = this.sortMainBanners(baners);
      const typedDataResponse: TypedDataResponse<ItrfBannerResults> = {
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

  async getBanner(req: Request, res: Response, next: NextFunction) {
    try {
      const { type } = req.query as ItrfBannersQuery;

      const [data] = await banners.getBanner(type);

      let results = {} as ItrfBannerResults;
      if (data) {
        results = {
          banner: {
            id: data.id,
            mobile: data.mobile
              ? DIRECTUS_URL + 'assets/' + data.mobile + '?format=webp'
              : null,
            tablet: data.tablet
              ? DIRECTUS_URL + 'assets/' + data.tablet + '?format=webp'
              : null,
            laptop: data.laptop
              ? DIRECTUS_URL + 'assets/' + data.laptop + '?format=webp'
              : null,
            bigLaptop: data.bigLaptop
              ? DIRECTUS_URL + 'assets/' + data.bigLaptop + '?format=webp'
              : null,
            type: data.type,
          },
        };
      }

      const typedDataResponse: TypedDataResponse<ItrfBannerResults> = {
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

  private sortMainBanners(banners: ItrfBanner[]) {
    const types = ['main', 'coffee', 'accessory', 'blackFox', 'merch'];

    const mainBaners = types.reduce((banersByType, type) => {
      banersByType[type] = banners.reduce((acc, banner) => {
        if (type === banner.type) {
          acc.id = banner.id;
          acc.mobile = banner.mobile
            ? DIRECTUS_URL + 'assets/' + banner.mobile + '?format=webp'
            : null;
          acc.tablet = banner.tablet
            ? DIRECTUS_URL + 'assets/' + banner.tablet + '?format=webp'
            : null;
          acc.laptop = banner.laptop
            ? DIRECTUS_URL + 'assets/' + banner.laptop + '?format=webp'
            : null;
          acc.bigLaptop = banner.bigLaptop
            ? DIRECTUS_URL + 'assets/' + banner.bigLaptop + '?format=webp'
            : null;
          acc.type = banner.type;
        }
        return acc;
      }, {} as ItrfBanner);

      return banersByType;
    }, {} as ItrfBannerResults);

    return mainBaners;
  }
}
