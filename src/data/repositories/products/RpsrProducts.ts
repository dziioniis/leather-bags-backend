import { SQL } from 'drizzle-orm';
import { and, asc, eq, ilike, ne, or } from 'drizzle-orm/expressions';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import connecting, { connectingSecondary } from '../../../db/connecting';
import { tblCoffeeDetails } from '../../tables/products/tblCoffeeDetails';
import { tblProducts } from '../../tables/products/tblProducts';

import { ItrfStandardTblStatus } from '../../../interfaces/ItrfCtrl';
import { ItrfCoffeeBrand } from '../../../interfaces/products/ItrfDetails';
import { ItrfProductType } from '../../../interfaces/products/ItrfProducts';

export class RpsrProducts {
  private db: PostgresJsDatabase = connecting();
  private db2: PostgresJsDatabase = connectingSecondary();

  async getProductsByFilter(
    ukrLang: boolean,
    params?: { type?: ItrfProductType; name?: string },
  ) {
    try {
      const filters: SQL[] = [];

      if (params?.type) {
        filters.push(eq(tblProducts.type, params.type));
      }
      if (params?.name) {
        filters.push(
          ilike(
            ukrLang ? tblProducts.name : tblProducts.nameEn,
            `%${params.name}%`,
          ),
        );
      }

      const results = await this.db
        .select({
          id: tblProducts.id,
          name: ukrLang ? tblProducts.name : tblProducts.nameEn,
          type: tblProducts.type,
          price: tblProducts.price,
          discountPrice: tblProducts.discountPrice,
          image: tblProducts.image,
          weight: tblProducts.weight,
          propose: tblProducts.propose,
          participateInPromotion: tblProducts.participateInPromotion,
          freeShipping: tblProducts.freeShipping,
          dateCreated: tblProducts.dateCreated,
        })
        .from(tblProducts)
        .where(and(eq(tblProducts.status, 'published'), ...filters))
        .orderBy(tblProducts.price);

      return results;
    } catch (error) {
      throw new Error(`getProductsByFilter: ${error}`);
    }
  }

  async getProductById(id: number, ukrLang: boolean) {
    try {
      const results = await this.db
        .select({
          id: tblProducts.id,
          name: ukrLang ? tblProducts.name : tblProducts.nameEn,
          type: tblProducts.type,
          price: tblProducts.price,
          discountPrice: tblProducts.discountPrice,
          image: tblProducts.image,
          stockQuantity: tblProducts.stockQuantity,
          weight: tblProducts.weight,
          propose: tblProducts.propose,
          participateInPromotion: tblProducts.participateInPromotion,
          freeShipping: tblProducts.freeShipping,
          dateCreated: tblProducts.dateCreated,
        })
        .from(tblProducts)
        .where(
          and(
            or(
              eq(tblProducts.status, 'published'),
              eq(tblProducts.status, 'dependent'),
            ),
            eq(tblProducts.id, id),
          ),
        );

      return results;
    } catch (error) {
      throw new Error(`getProductById: ${error}`);
    }
  }

  async getProductsByBrand(brand: ItrfCoffeeBrand, ukrLang: boolean) {
    try {
      const results = await this.db
        .select({
          id: tblProducts.id,
          name: ukrLang ? tblProducts.name : tblProducts.nameEn,
          type: tblProducts.type,
          price: tblProducts.price,
          discountPrice: tblProducts.discountPrice,
          image: tblProducts.image,
          weight: tblProducts.weight,
          propose: tblProducts.propose,
          participateInPromotion: tblProducts.participateInPromotion,
          freeShipping: tblProducts.freeShipping,
          dateCreated: tblProducts.dateCreated,
        })
        .from(tblProducts)
        .leftJoin(
          tblCoffeeDetails,
          eq(tblProducts.id, tblCoffeeDetails.productId),
        )
        .where(
          and(
            eq(tblProducts.status, 'published'),
            eq(tblCoffeeDetails.brand, brand),
          ),
        );

      return results;
    } catch (error) {
      throw new Error(`getProductsByBrand: ${error}`);
    }
  }

  async getProductTypes() {
    try {
      const results = await this.db
        .select({ type: tblProducts.type })
        .from(tblProducts)
        .where(eq(tblProducts.status, 'published'))
        .groupBy(tblProducts.type);

      return results;
    } catch (error) {
      throw new Error(`getProductTypes: ${error}`);
    }
  }

  async getProductTypeById(id: number) {
    try {
      const results = await this.db
        .select({ type: tblProducts.type })
        .from(tblProducts)
        .where(eq(tblProducts.id, id));

      return results;
    } catch (error) {
      throw new Error(`getProductTypeById: ${error}`);
    }
  }

  async getProductNamesByType(type: ItrfProductType, ukrLang: boolean) {
    try {
      const results = await this.db
        .select({
          id: tblProducts.id,
          name: ukrLang ? tblProducts.name : tblProducts.nameEn,
          price: tblProducts.price,
          discountPrice: tblProducts.discountPrice,
          weight: tblProducts.weight,
          freeShipping: tblProducts.freeShipping,
          stockQuantity: tblProducts.stockQuantity,
        })
        .from(tblProducts)
        .where(
          and(eq(tblProducts.status, 'published'), eq(tblProducts.type, type)),
        )
        .orderBy(tblProducts.price);

      return results;
    } catch (error) {
      throw new Error(`getProductNamesByType: ${error}`);
    }
  }

  async getProposeProducts(type: ItrfProductType, ukrLang: boolean) {
    try {
      const results = await this.db
        .select({
          id: tblProducts.id,
          name: ukrLang ? tblProducts.name : tblProducts.nameEn,
          type: tblProducts.type,
          price: tblProducts.price,
          discountPrice: tblProducts.discountPrice,
          image: tblProducts.image,
          weight: tblProducts.weight,
          propose: tblProducts.propose,
          participateInPromotion: tblProducts.participateInPromotion,
          freeShipping: tblProducts.freeShipping,
          dateCreated: tblProducts.dateCreated,
        })
        .from(tblProducts)
        .where(
          and(
            eq(tblProducts.status, 'published'),
            eq(tblProducts.propose, true),
            ne(tblProducts.type, type),
          ),
        );

      return results;
    } catch (error) {
      throw new Error(`getProposeProducts: ${error}`);
    }
  }

  async searchProductNames(name: string, ukrLang: boolean) {
    try {
      const results = await this.db
        .select({
          name: ukrLang ? tblProducts.name : tblProducts.nameEn,
        })
        .from(tblProducts)
        .where(
          and(
            eq(tblProducts.status, 'published'),
            ilike(ukrLang ? tblProducts.name : tblProducts.nameEn, `%${name}%`),
          ),
        )
        .groupBy(ukrLang ? tblProducts.name : tblProducts.nameEn);

      return results;
    } catch (error) {
      throw new Error(`searchProductNames: ${error}`);
    }
  }

  async searchProductNamesByType(
    type: ItrfProductType,
    name: string,
    ukrLang: boolean,
  ) {
    try {
      const results = await this.db
        .select({
          name: ukrLang ? tblProducts.name : tblProducts.nameEn,
        })
        .from(tblProducts)
        .where(
          and(
            eq(tblProducts.status, 'published'),
            eq(tblProducts.type, type),
            ilike(ukrLang ? tblProducts.name : tblProducts.nameEn, `%${name}%`),
          ),
        )
        .groupBy(ukrLang ? tblProducts.name : tblProducts.nameEn);

      return results;
    } catch (error) {
      throw new Error(`searchProductNamesByType: ${error}`);
    }
  }

  async getProductCount(id: number) {
    try {
      const results = await this.db
        .select({
          id: tblProducts.id,
          name: tblProducts.name,
          stockQuantity: tblProducts.stockQuantity,
          doNotTrack: tblProducts.doNotTrack,
          limitValue: tblProducts.limitValue,
        })
        .from(tblProducts)
        .where(eq(tblProducts.id, id));

      return results;
    } catch (error) {
      throw new Error(`getProductCount: ${error}`);
    }
  }

  async getDependentByDetailsId(
    params: {
      coffeeDetailId?: number;
      merchDetailId?: number;
      accessoryDetailId?: number;
    },
    ukrLang: boolean,
  ) {
    try {
      const { coffeeDetailId, merchDetailId, accessoryDetailId } = params;

      let filter: SQL;
      let orderFilter: SQL;

      if (coffeeDetailId) {
        filter = eq(tblProducts.coffeeDetailId, coffeeDetailId);
        orderFilter = asc(tblProducts.coffeeDetailSort);
      } else if (merchDetailId) {
        filter = eq(tblProducts.merchDetailId, merchDetailId);
        orderFilter = asc(tblProducts.merchDetailSort);
      } else if (accessoryDetailId) {
        filter = eq(tblProducts.accessoryDetailId, accessoryDetailId);
        orderFilter = asc(tblProducts.accessoryDetailSort);
      } else {
        return [];
      }

      const dependentProducts = await this.db
        .select({
          id: tblProducts.id,
          name: ukrLang ? tblProducts.name : tblProducts.nameEn,
          price: tblProducts.price,
          discountPrice: tblProducts.discountPrice,
          weight: tblProducts.weight,
          image: tblProducts.image,
          stockQuantity: tblProducts.stockQuantity,
          type: tblProducts.type,
          participateInPromotion: tblProducts.participateInPromotion,
          freeShipping: tblProducts.freeShipping,
        })
        .from(tblProducts)
        .where(and(filter, eq(tblProducts.status, 'dependent')))
        .orderBy(orderFilter);

      return dependentProducts;
    } catch (error) {
      throw new Error(`getCoffeeDetails: ${error}`);
    }
  }

  // ToDo: remove query to second db after migration
  async updateProductCount(productId: number, quantity: number) {
    try {
      await this.db
        .update(tblProducts)
        .set({
          stockQuantity: quantity,
        })
        .where(eq(tblProducts.id, productId));
      this.db2
        .update(tblProducts)
        .set({ stockQuantity: quantity })
        .where(eq(tblProducts.id, productId))
        .catch(console.error);
    } catch (error) {
      throw new Error(`updateWaybillNumber: ${error}`);
    }
  }
  // ToDo: remove query to second db after migration
  async changeProductStatus(productId: number, status: ItrfStandardTblStatus) {
    try {
      await this.db
        .update(tblProducts)
        .set({
          status,
        })
        .where(eq(tblProducts.id, productId));
      this.db2
        .update(tblProducts)
        .set({ status })
        .where(eq(tblProducts.id, productId))
        .catch(console.error);
    } catch (error) {
      throw new Error(`changeProductStatus: ${error}`);
    }
  }
}
