import { RpsrOrders } from '../data/repositories/RpsrOrders';
import { RpsrProducts } from '../data/repositories/products/RpsrProducts';
import { RpsrDetails } from '../data/repositories/products/RpsrDetails';
import { SmsSrevice } from './SmsSrevice';
import { MailService } from './mailer/MailerService';

import { ItrfProductsInformation } from '../interfaces/orders/ItrfOrder';
import { botSendNewOrderMessage } from './botTelegram';

const rpsrOrders = new RpsrOrders();
const rpsrProducts = new RpsrProducts();
const rpsrDetails = new RpsrDetails();
const mailService = new MailService();
const smsSrevice = new SmsSrevice();

export class HandlerService {
  async sendMessageOrderInProcessing(orderId: number) {
    try {
      const [
        { phone, email, delivery, products, cost, dateCreated, paymentId },
      ] = await rpsrOrders.getDataForMail(orderId);
      // send mail and sms
      if (email) {
        await mailService.sendAcceptedOrderMail(
          email,
          orderId,
          delivery,
          products,
          cost,
          dateCreated,
          paymentId,
        );
        await mailService.sendNewOrderMail(
          orderId,
          delivery,
          products,
          cost,
          dateCreated,
          paymentId,
        );
      }
      await smsSrevice.sendInProcessingSms(orderId, phone, delivery);

      await botSendNewOrderMessage(orderId, delivery, products, cost);
    } catch (error) {
      throw new Error(`sendMessageOrderInProcessing: ${error}`);
    }
  }

  async updateProductCount(orderId: number) {
    try {
      const [{ products }] = await rpsrOrders.getOrderProducts(orderId);

      const countStatus = await this.calculateBalanceProducts(products);
      return countStatus;
    } catch (error) {
      throw new Error(`updateProductCount: ${error}`);
    }
  }

  private async calculateBalanceProducts(products: ItrfProductsInformation[]) {
    try {
      const result = await products.reduce(
        async (acc: Promise<string>, product) => {
          await acc;
          if (!product.id && product.name === 'Black Fox') {
            // recursion for drinks in a "BlackFox"
            for (let i = 0; i < +product.quantity; i++) {
              await this.calculateBalanceProducts(product.drinks);
            }
          } else {
            const [{ id, name, stockQuantity, doNotTrack, limitValue }] =
              await rpsrProducts.getProductCount(+product.id);

            if (!doNotTrack) {
              if (
                product.type === 'merch' &&
                (product.details.toLowerCase().includes('розмір') ||
                  product.details.toLowerCase().includes('size'))
              ) {
                await this.calculateMerch(product, name, limitValue);
              } else {
                await this.calculateProduct(
                  product,
                  name,
                  limitValue,
                  stockQuantity,
                );
              }
            }
          }
          return acc;
        },
        Promise.resolve('success'),
      );

      return result;
    } catch (error) {
      throw new Error(`calculateBalanceProducts: ${error}`);
    }
  }

  private async calculateMerch(
    product: ItrfProductsInformation,
    name: string,
    limitValue: number,
  ) {
    try {
      const size = product.details.split(' - ')[1].trim();
      const [{ sizeAndQuantity }] =
        await rpsrDetails.getSizeAndQuantityMerchById(+product.id);

      sizeAndQuantity[size] -= +product.quantity;

      const newStockQuantity = Object.values(sizeAndQuantity).reduce(
        (acc, el) => acc + el,
        0,
      );

      await rpsrProducts.updateProductCount(+product.id, newStockQuantity);
      await rpsrDetails.updateSizeAndQuantityMerch(
        +product.id,
        sizeAndQuantity,
      );

      if (sizeAndQuantity[size] <= limitValue) {
        // send a message that the product is running out
        await mailService.sendLimitValueMail(
          +product.id,
          name,
          limitValue,
          sizeAndQuantity[size],
        );
      }
      if (newStockQuantity <= 0) {
        // change the product status to "draft"
        await rpsrProducts.changeProductStatus(+product.id, 'draft');
      }
    } catch (error) {
      throw new Error(`calculateMerch: ${error}`);
    }
  }

  private async calculateProduct(
    product: ItrfProductsInformation,
    name: string,
    limitValue: number,
    stockQuantity: number,
  ) {
    try {
      const newStockQuantity = stockQuantity - +product.quantity;
      await rpsrProducts.updateProductCount(+product.id, newStockQuantity);

      if (newStockQuantity <= limitValue) {
        // send a message that the product is running out
        await mailService.sendLimitValueMail(
          +product.id,
          name,
          limitValue,
          newStockQuantity,
        );
      }
      if (newStockQuantity <= 0) {
        // change the product status to "draft"
        await rpsrProducts.changeProductStatus(+product.id, 'draft');
      }
    } catch (error) {
      throw new Error(`calculateProduct: ${error}`);
    }
  }
}
