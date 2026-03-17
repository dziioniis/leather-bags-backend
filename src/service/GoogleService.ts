import { content_v2_1, google } from 'googleapis';
import { JWT } from 'googleapis-common';
import { RpsrDetails } from '../data/repositories/products/RpsrDetails';
import { ProductWithDetails } from '../interfaces/products/ItrfDetails';
import { createProductsForGoogleFeed } from '../utils/createGoogleProduct';
import { addDays, format } from 'date-fns';
import { tryCatchLogs } from '../app';

class GoogleService {
  private readonly client: JWT;
  private readonly merchantClient: content_v2_1.Content;
  private readonly productsRepository = new RpsrDetails();
  private addLog: Record<string, any> = {};
  private updateLog: Record<string, any> = {};
  constructor() {
    this.client = new google.auth.JWT(
      process.env.CLIENT_EMAIL,
      undefined,
      process.env.CLIENT_SECRET_KEY.split(String.raw`\n`).join('\n'),
      ['https://www.googleapis.com/auth/content'],
      undefined,
    );
    this.merchantClient = google.content({
      version: 'v2.1',
      auth: this.client,
    });
  }
  dailyUpdate = async () => {
    const products = await this.getAllProductFormDb();
    await this.updateAllGoogleFeedProducts(products);
    await this.createGoogleFeed(products);
  }
  createGoogleFeed = async (products?: ProductWithDetails[]) => {
    try {
      const googleFeedProducts = await this.getExistingProducts();
      products = products ?? await this.getAllProductFormDb();
      let addedCounter = 0;
      for (const product of products) {

        let googleProduct = undefined;

        const { sizeAndQuantity } = product;
        if (sizeAndQuantity) {
          const sizes = Object.keys(sizeAndQuantity);
          for (const size of sizes) {
            googleProduct = googleFeedProducts.find(
              googleProduct =>
                googleProduct.offerId === `${product.id}:${size}`,
            );
            if (googleProduct) {
              break;
            }
          }
        } else {
          googleProduct = googleFeedProducts.find(
            googleProduct => googleProduct.offerId === product.id.toString(),
          );
        }
        if (!googleProduct) {
          addedCounter++;
          await this.addToGoogleFeed(product);
        }
      }
      tryCatchLogs.sendErrorFromEndPoint(
        {},
        {},
        {
          'Updated log': `${JSON.stringify(this.addLog)}`
        },
      );
    } catch (err) {
      tryCatchLogs.sendErrorFromEndPoint(
        {},
        {},
        {
          'Create feed error': JSON.stringify(err)
        },
      );
    }
  };

  updateAllGoogleFeedProducts = async (products?: ProductWithDetails[]) => {
    try {
      products = products ?? await this.getAllProductFormDb();
      const googleFeedProducts = await this.getExistingProducts();
      let updatedCounter = 0;
      for (const product of products) {
        let googleProduct = undefined;

        const { sizeAndQuantity } = product;
        if (sizeAndQuantity) {
          const sizes = Object.keys(sizeAndQuantity);
          for (const size of sizes) {
            googleProduct = googleFeedProducts.find(
              googleProduct =>
                googleProduct.offerId === `${product.id}:${size}`,
            );
            if (googleProduct) {
              updatedCounter += sizes.length - 1;
              break;
            }
          }
        } else {
          googleProduct = googleFeedProducts.find(
            googleProduct => googleProduct.offerId === product.id.toString(),
          );
        }
        if (googleProduct) {
          updatedCounter++;
          await this.updateInGoogleFeed(product, true);
        }
      }
      tryCatchLogs.sendErrorFromEndPoint(
        {},
        {},
        {
          'Updated log': `${JSON.stringify(this.updateLog)}`
        },
      );
    } catch (err) {
      tryCatchLogs.sendErrorFromEndPoint(
        {},
        {},
        {
          'Update google feed error': `${err}`
        },
      );
    }
  };

  updateInGoogleFeed = async (
    productWithDetails: ProductWithDetails,
    updateOnlyPriceAndQuantity?: boolean,
  ) => {
    const newProduct = createProductsForGoogleFeed(productWithDetails);
    if (Array.isArray(newProduct)) {
      for (const product of newProduct) {
        if (!updateOnlyPriceAndQuantity) {
          await this.editSingleProduct(product);
        } else {
          const updateProduct = this.updateProductExpirationTime(product);
          try {
            await this.editSingleProduct(updateProduct);
          }
          catch {
            await this.addSingleProduct(product);
            tryCatchLogs.sendErrorFromEndPoint(
              {},
              {},
              {
                'Updating error': 'Update product error',
                'Original product': `${JSON.stringify(productWithDetails)}`,
                'All products': `${JSON.stringify(newProduct)}`,
              },
            );
          }
        }
      }
      return;
    }

    if (!updateOnlyPriceAndQuantity) return await this.editSingleProduct(newProduct);

    const updateProduct = this.updateProductExpirationTime(newProduct);
    await this.editSingleProduct(updateProduct);
  };

  deleteFromGoogleFeed = async (productId: string) => {
    await this.merchantClient.products.delete({
      merchantId: process.env.MERCHANT_ID,
      productId: `online:uk:UA:${productId}`,
    });
  };

  addToGoogleFeed = async (product: ProductWithDetails) => {
    try {
      const { data } = await this.merchantClient.products.get({
        merchantId: process.env.MERCHANT_ID,
        productId: `online:uk:UA:${product.id}`,
      });

      if (data) return 'Product already exists';

    } catch (err) {
      const newProduct = createProductsForGoogleFeed(product);
      if (Array.isArray(newProduct)) {
        for (const product of newProduct) {
          await this.addSingleProduct(product);
        }
        return 'products added';
      }
      await this.addSingleProduct(newProduct);
      return 'product added';
    }
  };
  private updateProductExpirationTime = (
    product: content_v2_1.Schema$Product,
  ) => {
    const { id, price, availability, salePrice, title } = product;
    const expirationDate = format(
      addDays(new Date(), 30),
      "yyyy-MM-dd'T'HH:mmXXXXX",
    );

    return {
      id,
      price,
      availability,
      salePrice,
      expirationDate,
      title
    }

  };
  private addSingleProduct = async (product: content_v2_1.Schema$Product) => {
    const { status, statusText } = await this.merchantClient.products.insert({
      merchantId: process.env.MERCHANT_ID,
      requestBody: product,
    });
    this.addLog[product.title] = `${status} ${statusText}`;

    return { status, statusText }
  };
  private editSingleProduct = async (product: content_v2_1.Schema$Product) => {

    const {
      id,
      offerId,
      contentLanguage,
      targetCountry,
      channel,
      adult,
      productTypes,
      ...updateRequest
    } = product;

    const updateMask = Object.keys(updateRequest).toString();
    const { status, statusText } = await this.merchantClient.products.update(
      {
        merchantId: process.env.MERCHANT_ID,
        productId: `online:uk:UA:${product.id}`,
        updateMask: updateMask,
        requestBody: updateRequest,
      },
      {
        responseType: 'json',
      },
    );
    this.updateLog[product.title] = `${status} ${statusText}`;
    return { status, statusText }
  };
  private getExistingProducts = async (): Promise<
    content_v2_1.Schema$Product[]
  > => {
    const {
      data: { resources: products, nextPageToken },
    } = await this.merchantClient.products.list({
      merchantId: process.env.MERCHANT_ID,
      maxResults: 250,
    });
    let pageToken = nextPageToken;
    let googleFeedProducts = products;
    while (pageToken) {
      const {
        data: { resources: products, nextPageToken },
      } = await this.merchantClient.products.list({
        merchantId: process.env.MERCHANT_ID,
        maxResults: 250,
        pageToken,
      });
      pageToken = nextPageToken;
      googleFeedProducts = googleFeedProducts.concat(products);
    }
    return googleFeedProducts;
  };
  private getAllProductFormDb = async (): Promise<ProductWithDetails[]> => {
    const allCoffee = await this.productsRepository.getAllCoffeeWithDetails();
    const allAccessories =
      await this.productsRepository.getAllAccessoryWithDetails();
    const allMerch = await this.productsRepository.getAllMerchWithDetails();
    const allBlackFox =
      await this.productsRepository.getAllBlackFoxWithDetails();
    const products = allCoffee.concat(allAccessories, allMerch, allBlackFox);
    return products;
  };
}
export const googleService = new GoogleService();
