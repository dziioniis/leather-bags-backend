import { NextFunction, Request, Response } from 'express';

import { RpsrProducts } from '../../data/repositories/products/RpsrProducts';

import { TypedDataResponse } from '../../interfaces/ItrfCtrl';
import { ItrfCoffeeBrand } from '../../interfaces/products/ItrfDetails';
import {
  ItrfGetQuery,
  ItrfProduct,
  ItrfProductType,
  ItrfProductsByType,
} from '../../interfaces/products/ItrfProducts';

const products = new RpsrProducts();
const { DIRECTUS_URL } = process.env;

export class CtrlProducts {
  async getProducts(req: Request, res: Response, next: NextFunction) {
    try {
      const { type, name } = req.query as ItrfGetQuery;
      const ukrLang = /^(true|1)$/i.test(req.query.ukrLang as string); // true = 1 | true | True | TRUE
      let data: ItrfProductsByType | ItrfProduct[];

      if (type && name) {
        data = await this.getProductsByTypeAndName(type, name, ukrLang);
      } else if (type) {
        data = await this.getProductsByType(type, ukrLang);
      } else if (name) {
        data = await this.getProductsByName(name, ukrLang);
      } else {
        data = await this.getAllProducts(ukrLang);
      }

      const results = this.sortByDate(data);

      const typedDataResponse: TypedDataResponse<
        ItrfProductsByType | ItrfProduct[]
      > = {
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

  async searchNames(req: Request, res: Response, next: NextFunction) {
    try {
      const { type, name } = req.query as ItrfGetQuery;
      const ukrLang = /^(true|1)$/i.test(req.query.ukrLang as string); // true = 1 | true | True | TRUE
      let results: string[];

      if (type && name) {
        results = await this.searchProductNamesByType(type, name, ukrLang);
      } else {
        results = await this.searchProductNames(name, ukrLang);
      }

      const typedDataResponse: TypedDataResponse<string[]> = {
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

  async getProductsByBrand(req: Request, res: Response, next: NextFunction) {
    try {
      const brand = req.query.brand as ItrfCoffeeBrand;
      const ukrLang = /^(true|1)$/i.test(req.query.ukrLang as string); // true = 1 | true | True | TRUE

      const data = await products.getProductsByBrand(brand, ukrLang);
      const results = this.addUrlToImages(data);

      const typedDataResponse: TypedDataResponse<ItrfProduct[]> = {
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

  async getProposeProducts(req: Request, res: Response, next: NextFunction) {
    try {
      const type = req.query.type as ItrfProductType;
      const ukrLang = /^(true|1)$/i.test(req.query.ukrLang as string); // true = 1 | true | True | TRUE

      const data = await products.getProposeProducts(type, ukrLang);
      const results = this.addUrlToImages(data);

      const typedDataResponse: TypedDataResponse<ItrfProduct[]> = {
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

  private async searchProductNames(
    name: string,
    ukrLang: boolean,
  ): Promise<string[]> {
    try {
      const names = await products.searchProductNames(name, ukrLang);
      const results = names.reduce((acc: string[], el) => {
        acc.push(el.name);

        return acc;
      }, []);

      return results;
    } catch (error) {
      return error;
    }
  }

  private async searchProductNamesByType(
    type: ItrfProductType,
    name: string,
    ukrLang: boolean,
  ): Promise<string[]> {
    try {
      const names = await products.searchProductNamesByType(
        type,
        name,
        ukrLang,
      );
      const results = names.reduce((acc: string[], el) => {
        acc.push(el.name);

        return acc;
      }, []);

      return results;
    } catch (error) {
      return error;
    }
  }

  private async getAllProducts(ukrLang: boolean): Promise<ItrfProductsByType> {
    try {
      const allProducts = await products.getProductsByFilter(ukrLang);
      const results = await this.sortByTypes(allProducts);

      return results;
    } catch (error) {
      return error;
    }
  }

  private async getProductsByType(
    type: ItrfProductType,
    ukrLang: boolean,
  ): Promise<ItrfProduct[]> {
    try {
      const prodacts = await products.getProductsByFilter(ukrLang, { type });
      const results = this.addUrlToImages(prodacts);

      return results;
    } catch (error) {
      return error;
    }
  }

  private async getProductsByName(
    name: string,
    ukrLang: boolean,
  ): Promise<ItrfProductsByType> {
    try {
      const allProducts = await products.getProductsByFilter(ukrLang, { name });
      const results: ItrfProductsByType = await this.sortByTypes(allProducts);

      return results;
    } catch (error) {
      return error;
    }
  }

  private async getProductsByTypeAndName(
    type: ItrfProductType,
    name: string,
    ukrLang: boolean,
  ): Promise<ItrfProduct[]> {
    try {
      const prodacts = await products.getProductsByFilter(ukrLang, {
        type,
        name,
      });
      const results = this.addUrlToImages(prodacts);

      return results;
    } catch (error) {
      return error;
    }
  }

  private async sortByTypes(
    allProducts: ItrfProduct[],
  ): Promise<ItrfProductsByType> {
    try {
      const data = await products.getProductTypes();
      const productTypes: string[] = data.reduce((acc, el) => {
        acc.push(el.type);
        return acc;
      }, []);

      const sortProducts: ItrfProductsByType = productTypes.reduce(
        (productsByTypes, type) => {
          productsByTypes[type] = allProducts.reduce(
            (productsInType, product) => {
              if (type === product.type) {
                product.image = product.image
                  ? DIRECTUS_URL + 'assets/' + product.image + '?format=webp'
                  : null;
                productsInType.push(product);
              }
              return productsInType;
            },
            [],
          );

          return productsByTypes;
        },
        {},
      );

      return sortProducts;
    } catch (error) {
      return error;
    }
  }

  private addUrlToImages = (products: ItrfProduct[]): ItrfProduct[] => {
    const results: ItrfProduct[] = products.reduce((acc: ItrfProduct[], el) => {
      el.image = el.image
        ? DIRECTUS_URL + 'assets/' + el.image + '?format=webp'
        : null;

      acc.push(el);

      return acc;
    }, []);

    return results;
  };
  private sortByDate = (products: ItrfProductsByType | ItrfProduct[]) => {
    let res = products;
    if (Array.isArray(products)) {
      res = products.sort((a, b) => {
        return b.dateCreated.getTime() - a.dateCreated.getTime();
      });
    }
    else {
      for (const key in products) {
        res[key] = products[key].sort((a, b) => {
          return b.dateCreated.getTime() - a.dateCreated.getTime();
        });
      }
    }
    return res;
  }

  private sortByPrice = (products: ItrfProductsByType | ItrfProduct[]) => {
    let res = products;
    if (Array.isArray(products)) {
      res = products.sort((a, b) => {
        if (a.discountPrice !== null && b.discountPrice !== null) {
          return +a.discountPrice - +b.discountPrice;
        } else if (a.discountPrice !== null && b.discountPrice === null) {
          return +a.discountPrice - +b.price;
        } else if (a.discountPrice === null && b.discountPrice !== null) {
          return +a.price - +b.discountPrice;
        } else {
          return +a.price - +b.price;
        }
      });
    } else {
      for (const key in products) {
        res[key] = products[key].sort((a, b) => {
          if (a.discountPrice !== null && b.discountPrice !== null) {
            return +a.discountPrice - +b.discountPrice;
          } else if (a.discountPrice !== null && b.discountPrice === null) {
            return +a.discountPrice - +b.price;
          } else if (a.discountPrice === null && b.discountPrice !== null) {
            return +a.price - +b.discountPrice;
          } else {
            return +a.price - +b.price;
          }
        });
      }
    }

    return res;
  };
}
