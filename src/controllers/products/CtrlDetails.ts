import { NextFunction, Request, Response } from 'express';

import { RpsrClients } from '../../data/repositories/RpsrClients';
import { RpsrImgInterestingInfo } from '../../data/repositories/contents/RpsrImgInterestingInfo';
import { RpsrBlackFox } from '../../data/repositories/information/RpsrBlackFox';
import { RpsrDetails } from '../../data/repositories/products/RpsrDetails';
import { RpsrProducts } from '../../data/repositories/products/RpsrProducts';

import { TypedDataResponse } from '../../interfaces/ItrfCtrl';
import {
  IDependentProducts,
  ItrfAccessoryDetails,
  ItrfBlackFox,
  ItrfBlackFoxDetails,
  ItrfCoffeeDetails,
  ItrfDetails,
  ItrfMerchDetails,
  ItrfResults,
} from '../../interfaces/products/ItrfDetails';
import { ItrfProductType } from '../../interfaces/products/ItrfProducts';
import { isNumericString } from '../../utils';

const rpsrProducts = new RpsrProducts();
const rpsrDetails = new RpsrDetails();
const rpsrBlackFox = new RpsrBlackFox();
const rpsrImgInterestingInfo = new RpsrImgInterestingInfo();
const rpsrClients = new RpsrClients();

const { DIRECTUS_URL } = process.env;

export class CtrlDetails {
  async getDetails(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.query.id as string;
      const { clientId } = req.query;
      const ukrLang = /^(true|1)$/i.test(req.query.ukrLang as string); // true = 1 | true | True | TRUE

      if (!id) {
        res.status(404).json({ message: 'ProductId required' });
        return;
      }
      if (!isNumericString(id)) {
        res.status(404).json({ message: 'Invalid productId' });
        return;
      }

      const productTypeDataFromDb = await rpsrProducts.getProductTypeById(+id);
      const type = productTypeDataFromDb?.[0]?.type;

      if (!type) {
        res.status(404).json({ message: 'Product was not found' });
        return;
      }

      const results = await this.getDetailsInfo(type, +id, ukrLang, +clientId);

      const typedDataResponse: TypedDataResponse<ItrfResults> = {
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

  private async getDetailsInfo(
    type: ItrfProductType,
    id: number,
    ukrLang: boolean,
    clientId?: number,
  ): Promise<ItrfResults> {
    const img = await rpsrImgInterestingInfo.getImg();
    const imgInterestingInfo = img.map(({ img }) => {
      if (!img) {
        return '';
      }
      return DIRECTUS_URL + 'assets/' + img + '?format=webp';
    });

    let details: ItrfDetails;
    switch (type) {
      case 'coffee':
        details = await this.getCoffeeDetails(id, ukrLang);
        break;

      case 'accessory':
        details = await this.getAccessoryDetails(id, ukrLang);
        break;

      case 'black_fox':
        details = await this.getBlackFoxDetails(id, type, ukrLang);
        break;

      case 'merch':
        details = await this.getMerchDetails(id, ukrLang);
        break;

      default:
        throw new Error('Invalid product type!');
    }

    const customDetails = clientId
      ? await this.getCustomDetails(clientId, type)
      : null;

    return { imgInterestingInfo, details, customDetails };
  }

  private async getCoffeeDetails(
    id: number,
    ukrLang: boolean,
  ): Promise<ItrfCoffeeDetails> {
    try {
      const data = await rpsrDetails.getCoffeeDetails(id, ukrLang);
      const coffeeDetailId = data?.[0].coffeeDetailId;
      const dependentProducts = coffeeDetailId
        ? await rpsrProducts.getDependentByDetailsId(
            { coffeeDetailId },
            ukrLang,
          )
        : [];
      const updatedDependentProducts = dependentProducts.reduce(
        (acc: IDependentProducts[], el) => {
          el.image = el.image
            ? DIRECTUS_URL + 'assets/' + el.image + '?format=webp'
            : null;

          acc.push({ ...el, parentId: id });

          return acc;
        },
        [],
      );

      const [results] = data.reduce((acc: ItrfCoffeeDetails[], el) => {
        el.image = el.image
          ? DIRECTUS_URL + 'assets/' + el.image + '?format=webp'
          : null;
        el.mapImage = el.mapImage
          ? DIRECTUS_URL + 'assets/' + el.mapImage + '?format=webp'
          : null;
        if (el.roasting && el.roasting.length === 0) {
          el.roasting = null;
        }
        if (el.grind && el.grind.length === 0) {
          el.grind = null;
        }

        acc.push({ ...el, dependentProducts: updatedDependentProducts });

        return acc;
      }, []);

      return results;
    } catch (error) {
      return error;
    }
  }

  private async getAccessoryDetails(
    id: number,
    ukrLang: boolean,
  ): Promise<ItrfAccessoryDetails> {
    try {
      const data = await rpsrDetails.getAccessoryDetails(id, ukrLang);
      const accessoryDetailId = data?.[0].accessoryDetailId;
      const dependentProducts = accessoryDetailId
        ? await rpsrProducts.getDependentByDetailsId(
            { accessoryDetailId },
            ukrLang,
          )
        : [];
      const updatedDependentProducts = dependentProducts.reduce(
        (acc: IDependentProducts[], el) => {
          el.image = el.image
            ? DIRECTUS_URL + 'assets/' + el.image + '?format=webp'
            : null;

          acc.push({ ...el, parentId: id });

          return acc;
        },
        [],
      );

      const [results] = data.reduce((acc: ItrfAccessoryDetails[], el) => {
        el.image = el.image
          ? DIRECTUS_URL + 'assets/' + el.image + '?format=webp'
          : null;
        acc.push({ ...el, dependentProducts: updatedDependentProducts });

        return acc;
      }, []);

      return results;
    } catch (error) {
      return error;
    }
  }

  private async getBlackFoxDetails(
    id: number,
    type: ItrfProductType,
    ukrLang: boolean,
  ): Promise<ItrfBlackFox> {
    try {
      const data = await rpsrDetails.getBlackFoxDetails(id, ukrLang);
      const [drink] = data.reduce((acc: ItrfBlackFoxDetails[], el) => {
        el.image = el.image
          ? DIRECTUS_URL + 'assets/' + el.image + '?format=webp'
          : null;
        acc.push(el);

        return acc;
      }, []);

      const [description] = await rpsrBlackFox.getBlackFoxDescription(ukrLang);

      const drinksList = await rpsrProducts.getProductNamesByType(
        type,
        ukrLang,
      );

      return {
        drink,
        description,
        drinksList,
      };
    } catch (error) {
      return error;
    }
  }

  private async getMerchDetails(
    id: number,
    ukrLang: boolean,
  ): Promise<ItrfMerchDetails> {
    try {
      const data = await rpsrDetails.getMerchDetails(id, ukrLang);
      const merchDetailId = data?.[0].merchDetailId;
      const dependentProducts = merchDetailId
        ? await rpsrProducts.getDependentByDetailsId({ merchDetailId }, ukrLang)
        : [];
      const updatedDependentProducts = dependentProducts.reduce(
        (acc: IDependentProducts[], el) => {
          el.image = el.image
            ? DIRECTUS_URL + 'assets/' + el.image + '?format=webp'
            : null;

          acc.push({ ...el, parentId: id });

          return acc;
        },
        [],
      );

      // const copyData: ItrfMerchDetails[] = data.slice();
      const [results] = data.reduce((acc: ItrfMerchDetails[], el) => {
        el.image = el.image
          ? DIRECTUS_URL + 'assets/' + el.image + '?format=webp'
          : null;

        acc.push({ ...el, dependentProducts: updatedDependentProducts });

        return acc;
      }, []);

      return results;
    } catch (error) {
      return error;
    }
  }

  private async getCustomDetails(clientId: number, type: ItrfProductType) {
    const [{ customDetails }] = await rpsrClients.getCustomDetails(clientId);
    if (!customDetails) {
      return null;
    }
    const typeDetails = customDetails.hasOwnProperty(type)
      ? customDetails[type]
      : null;

    return typeDetails;
  }
}
