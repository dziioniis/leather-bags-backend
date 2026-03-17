import { and, eq } from 'drizzle-orm/expressions';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import connecting, { connectingSecondary } from '../../../db/connecting';

import { tblAccessoryDetails } from '../../tables/products/tblAccessoryDetails';
import { tblBlackFoxDetails } from '../../tables/products/tblBlackFoxDetails';
import { tblCoffeeDetails } from '../../tables/products/tblCoffeeDetails';
import { tblMerchDetails } from '../../tables/products/tblMerchDetails';
import { tblProducts } from '../../tables/products/tblProducts';
import { ProductWithDetails } from '../../../interfaces/products/ItrfDetails';

export class RpsrDetails {
  private db: PostgresJsDatabase = connecting();
  private db2: PostgresJsDatabase = connectingSecondary();
  async getAllCoffeeWithDetails(): Promise<ProductWithDetails[]> {
    try {
      const results = await this.db
        .select({
          id: tblProducts.id,
          name: tblProducts.name,
          price: tblProducts.price,
          discountPrice: tblProducts.discountPrice,
          weight: tblProducts.weight,
          image: tblProducts.image,
          stockQuantity: tblProducts.stockQuantity,
          type: tblProducts.type,
          brand: tblCoffeeDetails.brand,
          description: tblCoffeeDetails.description,
          participateInPromotion: tblProducts.participateInPromotion,
        })
        .from(tblCoffeeDetails)
        .leftJoin(tblProducts, eq(tblCoffeeDetails.productId, tblProducts.id))
        .where(eq(tblProducts.status, 'published'));

      return results;
    } catch (error) {
      throw new Error(`getAllCoffeeWithDetails: ${error}`);
    }
  }
  async getAllAccessoryWithDetails(): Promise<ProductWithDetails[]> {
    try {
      const results = await this.db
        .select({
          id: tblProducts.id,
          name: tblProducts.name,
          price: tblProducts.price,
          discountPrice: tblProducts.discountPrice,
          weight: tblProducts.weight,
          image: tblProducts.image,
          stockQuantity: tblProducts.stockQuantity,
          type: tblProducts.type,
          description: tblAccessoryDetails.description,
          brand: tblAccessoryDetails.brand,
          participateInPromotion: tblProducts.participateInPromotion,
        })
        .from(tblAccessoryDetails)
        .leftJoin(
          tblProducts,
          eq(tblAccessoryDetails.productId, tblProducts.id),
        )
        .where(eq(tblProducts.status, 'published'));

      return results;
    } catch (error) {
      throw new Error(`getAllAccessoryWithDetails: ${error}`);
    }
  }
  async getAllMerchWithDetails(): Promise<ProductWithDetails[]> {
    try {
      const results = await this.db
        .select({
          id: tblProducts.id,
          name: tblProducts.name,
          price: tblProducts.price,
          discountPrice: tblProducts.discountPrice,
          weight: tblProducts.weight,
          image: tblProducts.image,
          stockQuantity: tblProducts.stockQuantity,
          type: tblProducts.type,
          sizeAndQuantity: tblMerchDetails.sizeAndQuantity,
          descriptionHeader: tblMerchDetails.descriptionHeader,
          participateInPromotion: tblProducts.participateInPromotion,
        })
        .from(tblMerchDetails)
        .leftJoin(tblProducts, eq(tblMerchDetails.productId, tblProducts.id))
        .where(eq(tblProducts.status, 'published'));

      return results;
    } catch (error) {
      throw new Error(`getAllMerchWithDetails: ${error}`);
    }
  }
  async getAllBlackFoxWithDetails(): Promise<ProductWithDetails[]> {
    try {
      const results = await this.db
        .select({
          id: tblProducts.id,
          name: tblProducts.name,
          price: tblProducts.price,
          discountPrice: tblProducts.discountPrice,
          weight: tblProducts.weight,
          image: tblProducts.image,
          stockQuantity: tblProducts.stockQuantity,
          type: tblProducts.type,
          description: tblBlackFoxDetails.description,
          participateInPromotion: tblProducts.participateInPromotion,
        })
        .from(tblBlackFoxDetails)
        .leftJoin(tblProducts, eq(tblBlackFoxDetails.productId, tblProducts.id))
        .where(eq(tblProducts.status, 'published'));
      return results;
    } catch (err) {
      throw new Error(`getAllBlackFoxWithDetails: ${err}`);
    }
  }
  async getCoffeeDetailsByDetailsId(id: number): Promise<ProductWithDetails> {
    try {
      const [results] = await this.db
        .select({
          id: tblProducts.id,
          name: tblProducts.name,
          price: tblProducts.price,
          discountPrice: tblProducts.discountPrice,
          participateInPromotion: tblProducts.participateInPromotion,
          weight: tblProducts.weight,
          image: tblProducts.image,
          stockQuantity: tblProducts.stockQuantity,
          type: tblProducts.type,
          brand: tblCoffeeDetails.brand,
          mapImage: tblCoffeeDetails.mapImage,
          descriptionTable: tblCoffeeDetails.descriptionTable,
          description: tblCoffeeDetails.description,
          roasting: tblCoffeeDetails.roasting,
          grind: tblCoffeeDetails.grind,
        })
        .from(tblCoffeeDetails)
        .leftJoin(tblProducts, eq(tblCoffeeDetails.productId, tblProducts.id))
        .where(
          and(eq(tblProducts.status, 'published'), eq(tblCoffeeDetails.id, id)),
        );

      return results;
    } catch (error) {
      throw new Error(`getCoffeeDetails: ${error}`);
    }
  }
  async getMerchDetailsByDetailsId(id: number): Promise<ProductWithDetails> {
    try {
      const [results] = await this.db
        .select({
          id: tblProducts.id,
          name: tblProducts.name,
          price: tblProducts.price,
          discountPrice: tblProducts.discountPrice,
          participateInPromotion: tblProducts.participateInPromotion,
          weight: tblProducts.weight,
          image: tblProducts.image,
          stockQuantity: tblProducts.stockQuantity,
          type: tblProducts.type,
          sizeAndQuantity: tblMerchDetails.sizeAndQuantity,
          descriptionHeader: tblMerchDetails.descriptionHeader,
          descriptionBody: tblMerchDetails.descriptionBody,
        })
        .from(tblMerchDetails)
        .leftJoin(tblProducts, eq(tblMerchDetails.productId, tblProducts.id))
        .where(
          and(eq(tblProducts.status, 'published'), eq(tblMerchDetails.id, id)),
        );

      return results;
    } catch (error) {
      throw new Error(`getMerchDetails: ${error}`);
    }
  }
  async getAccessoryDetailsByDetailsId(
    id: number,
  ): Promise<ProductWithDetails> {
    try {
      const [results] = await this.db
        .select({
          id: tblProducts.id,
          name: tblProducts.name,
          price: tblProducts.price,
          discountPrice: tblProducts.discountPrice,
          participateInPromotion: tblProducts.participateInPromotion,
          weight: tblProducts.weight,
          image: tblProducts.image,
          stockQuantity: tblProducts.stockQuantity,
          type: tblProducts.type,
          description: tblAccessoryDetails.description,
        })
        .from(tblAccessoryDetails)
        .leftJoin(
          tblProducts,
          eq(tblAccessoryDetails.productId, tblProducts.id),
        )
        .where(
          and(
            eq(tblProducts.status, 'published'),
            eq(tblAccessoryDetails.id, id),
          ),
        );

      return results;
    } catch (error) {
      throw new Error(`getAccessoryDetails: ${error}`);
    }
  }
  async getBlackFoxDetailByDetailsId(id: number): Promise<ProductWithDetails> {
    try {
      const [results] = await this.db
        .select({
          id: tblProducts.id,
          name: tblProducts.name,
          price: tblProducts.price,
          discountPrice: tblProducts.discountPrice,
          participateInPromotion: tblProducts.participateInPromotion,
          weight: tblProducts.weight,
          image: tblProducts.image,
          stockQuantity: tblProducts.stockQuantity,
          type: tblProducts.type,
          description: tblBlackFoxDetails.description,
        })
        .from(tblBlackFoxDetails)
        .leftJoin(tblProducts, eq(tblBlackFoxDetails.productId, tblProducts.id))
        .where(
          and(
            eq(tblProducts.status, 'published'),
            eq(tblBlackFoxDetails.id, id),
          ),
        );

      return results;
    } catch (error) {
      throw new Error(`getBlackFoxDetails: ${error}`);
    }
  }
  async getCoffeeDetails(id: number, ukrLang: boolean) {
    try {
      const results = await this.db
        .select({
          id: tblProducts.id,
          coffeeDetailId: tblCoffeeDetails.id,
          name: ukrLang ? tblProducts.name : tblProducts.nameEn,
          price: tblProducts.price,
          discountPrice: tblProducts.discountPrice,
          participateInPromotion: tblProducts.participateInPromotion,
          weight: tblProducts.weight,
          image: tblProducts.image,
          stockQuantity: tblProducts.stockQuantity,
          type: tblProducts.type,
          brand: tblCoffeeDetails.brand,
          mapImage: tblCoffeeDetails.mapImage,
          descriptionTable: ukrLang
            ? tblCoffeeDetails.descriptionTable
            : tblCoffeeDetails.descriptionTableEn,
          description: ukrLang
            ? tblCoffeeDetails.description
            : tblCoffeeDetails.descriptionEn,
          roasting: ukrLang
            ? tblCoffeeDetails.roasting
            : tblCoffeeDetails.roastingEn,
          grind: ukrLang ? tblCoffeeDetails.grind : tblCoffeeDetails.grindEn,
          freeShipping: tblProducts.freeShipping,
        })
        .from(tblCoffeeDetails)
        .leftJoin(tblProducts, eq(tblCoffeeDetails.productId, tblProducts.id))
        .where(
          and(eq(tblProducts.status, 'published'), eq(tblProducts.id, id)),
        );

      return results;
    } catch (error) {
      throw new Error(`getCoffeeDetails: ${error}`);
    }
  }

  async getSizeAndQuantityMerchById(id: number) {
    try {
      const results = await this.db
        .select({
          sizeAndQuantity: tblMerchDetails.sizeAndQuantity,
        })
        .from(tblMerchDetails)
        .leftJoin(tblProducts, eq(tblMerchDetails.productId, tblProducts.id))
        .where(
          and(eq(tblProducts.status, 'published'), eq(tblProducts.id, id)),
        );

      return results;
    } catch (error) {
      throw new Error(`getSizeAndQuantityMerchById: ${error}`);
    }
  }

  async getMerchDetails(id: number, ukrLang: boolean) {
    try {
      const results = await this.db
        .select({
          id: tblProducts.id,
          merchDetailId: tblMerchDetails.id,
          name: ukrLang ? tblProducts.name : tblProducts.nameEn,
          price: tblProducts.price,
          discountPrice: tblProducts.discountPrice,
          participateInPromotion: tblProducts.participateInPromotion,
          weight: tblProducts.weight,
          image: tblProducts.image,
          stockQuantity: tblProducts.stockQuantity,
          type: tblProducts.type,
          sizeAndQuantity: tblMerchDetails.sizeAndQuantity,
          descriptionHeader: ukrLang
            ? tblMerchDetails.descriptionHeader
            : tblMerchDetails.descriptionHeaderEn,
          descriptionBody: ukrLang
            ? tblMerchDetails.descriptionBody
            : tblMerchDetails.descriptionBodyEn,
          freeShipping: tblProducts.freeShipping,
        })
        .from(tblMerchDetails)
        .leftJoin(tblProducts, eq(tblMerchDetails.productId, tblProducts.id))
        .where(
          and(eq(tblProducts.status, 'published'), eq(tblProducts.id, id)),
        );

      return results;
    } catch (error) {
      throw new Error(`getMerchDetails: ${error}`);
    }
  }

  async getAccessoryDetails(id: number, ukrLang: boolean) {
    try {
      const results = await this.db
        .select({
          id: tblProducts.id,
          accessoryDetailId: tblAccessoryDetails.id,
          name: ukrLang ? tblProducts.name : tblProducts.nameEn,
          price: tblProducts.price,
          discountPrice: tblProducts.discountPrice,
          participateInPromotion: tblProducts.participateInPromotion,
          weight: tblProducts.weight,
          image: tblProducts.image,
          stockQuantity: tblProducts.stockQuantity,
          type: tblProducts.type,
          description: ukrLang
            ? tblAccessoryDetails.description
            : tblAccessoryDetails.descriptionEn,
          freeShipping: tblProducts.freeShipping,
        })
        .from(tblAccessoryDetails)
        .leftJoin(
          tblProducts,
          eq(tblAccessoryDetails.productId, tblProducts.id),
        )
        .where(
          and(eq(tblProducts.status, 'published'), eq(tblProducts.id, id)),
        );

      return results;
    } catch (error) {
      throw new Error(`getAccessoryDetails: ${error}`);
    }
  }

  async getBlackFoxDetails(id: number, ukrLang: boolean) {
    try {
      const results = await this.db
        .select({
          id: tblProducts.id,
          name: ukrLang ? tblProducts.name : tblProducts.nameEn,
          price: tblProducts.price,
          discountPrice: tblProducts.discountPrice,
          participateInPromotion: tblProducts.participateInPromotion,
          weight: tblProducts.weight,
          image: tblProducts.image,
          stockQuantity: tblProducts.stockQuantity,
          type: tblProducts.type,
          description: ukrLang
            ? tblBlackFoxDetails.description
            : tblBlackFoxDetails.descriptionEn,
          freeShipping: tblProducts.freeShipping,
        })
        .from(tblBlackFoxDetails)
        .leftJoin(tblProducts, eq(tblBlackFoxDetails.productId, tblProducts.id))
        .where(
          and(eq(tblProducts.status, 'published'), eq(tblProducts.id, id)),
        );

      return results;
    } catch (error) {
      throw new Error(`getBlackFoxDetails: ${error}`);
    }
  }

  // ToDo: remove query to second db after migration
  async updateSizeAndQuantityMerch(
    productId: number,
    sizeAndQuantity: { [key: string]: number },
  ) {
    try {
      await this.db
        .update(tblMerchDetails)
        .set({
          sizeAndQuantity,
        })
        .where(eq(tblMerchDetails.productId, productId));
      this.db2
        .update(tblMerchDetails)
        .set({ sizeAndQuantity })
        .where(eq(tblMerchDetails.productId, productId))
        .catch(console.error);
    } catch (error) {
      throw new Error(`updateSizeAndQuantityMerch: ${error}`);
    }
  }
}
