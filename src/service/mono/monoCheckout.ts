import axios from 'axios';

import {
  IBasketOrder,
  IBodyReq,
  IResponseBody,
} from '../../interfaces/mono/IMonoCheckout';
import {
  ItrfDollarCurrencyData,
  ItrfDollarRateDB,
  ItrfMonoCurrencyData,
} from '../../interfaces/mono/ItrfMono';
import { ItrfProductsInformation } from '../../interfaces/orders/ItrfOrder';

const { TOKEN_MONO } = process.env;

export class MonoCheckout {
  private readonly UAH = 980;
  private readonly USD = 840;
  private readonly MONO_API =
    'https://api.monobank.ua/personal/checkout/order/';
  public usdRateCache: ItrfDollarRateDB | undefined = undefined;

  async createPayLink(
    id: number,
    amount: number,
    prodacts: ItrfProductsInformation[],
    ukrLang: boolean,
  ) {
    try {
      let usdRate: number;
      if (!ukrLang) {
        const { dollarRate } = await this.getMonoDollarRate();
        usdRate = dollarRate;
      }
      // const amountInRate = ukrLang ? amount : +(amount / usdRate).toFixed(2); // not in kopecks ==> UAH for future use if we use ukrLang
      const amountInRate = amount; // not in kopecks ==> UAH

      const basketOrder: IBasketOrder = await this.getBasketOrder(
        prodacts,
        ukrLang,
        usdRate,
      );
      const bodyData: IBodyReq = {
        order_ref: id,
        amount: amountInRate, // not in kopecks
        /* ccy: ukrLang ? this.UAH : this.USD, // 980 = UAH | 840 = USD  = for future use if we use ukrLang */
        ccy: this.UAH,
        count: basketOrder.cntTotal,
        products: basketOrder.products,
        dlv_method_list: ['np_brnm', 'pickup'], // ['np_brnm', 'courier', 'pickup'],
        payment_method_list: ['card'],
      };

      const invoiceData: IResponseBody = await axios({
        method: 'post',
        url: this.MONO_API,
        headers: { 'x-token': TOKEN_MONO, 'Content-Type': 'application/json' },
        data: bodyData,
      });

      return invoiceData.data.result;
    } catch (error) {
      console.log(error);
      throw new Error(`MonoCheckout | createPayLink: ${error}`);
    }
  }

  private async getBasketOrder(
    prodacts: ItrfProductsInformation[],
    ukrLang: boolean,
    usdRate: number,
  ) {
    const basketOrder = prodacts.reduce(
      (acc: IBasketOrder, el) => {
        const sum = el.discount
          ? (+el.price * (100 - +el.discount)) / 100
          : +el.price;

        const sumInRate = sum; // not in kopecks ==> UAH
        let formatProductImg: string; //?format=webp&width=40&height=40
        if (el?.image) {
          if (el.image.includes('?format=webp')) {
            formatProductImg = el.image + '&width=40&height=40';
          } else {
            formatProductImg = el.image + '?format=webp&width=40&height=40';
          }
        } else {
          formatProductImg = '';
        }

        /* for future use if we use ukrLang */
        // const sum = el.discount
        //   ? ((+el.price * (100 - +el.discount)) / 100) * +el.quantity
        //   : +el.price * +el.quantity;
        // const sumInRate = ukrLang ? sum : +(sum / usdRate).toFixed(2); // not in kopecks ==> UAH

        acc.cntTotal += +el.quantity;
        acc.products.push({
          name: el.name,
          cnt: +el.quantity,
          price: sumInRate, // not in kopecks
          product_img_src: formatProductImg,
        });
        return acc;
      },
      { cntTotal: 0, products: [] },
    );

    return basketOrder;
  }

  async getMonoDollarRate() {
    try {
      let dollarRateBuy: number;
      let timeDifference: number = null;

      const currentUsdRate: ItrfDollarRateDB = this.usdRateCache;
      if (currentUsdRate?.timeUpdated) {
        timeDifference =
          (new Date().getTime() - currentUsdRate.timeUpdated) / 1000;
      }

      /* check the current exchange rate no more than once a 1800 seconds (30 min) */
      if (timeDifference && timeDifference < 1800) {
        dollarRateBuy = currentUsdRate.data.rateBuy;
      } else {
        const monoCurrencyData: ItrfMonoCurrencyData = await axios.get(
          'https://api.monobank.ua/bank/currency',
        );

        const dollarRateData = monoCurrencyData.data.reduce((acc, el) => {
          // 840 = USD && 980 = UAH
          if (el.currencyCodeA === 840 && el.currencyCodeB === 980) {
            acc = el;
          }
          return acc;
        }, {} as ItrfDollarCurrencyData);

        this.usdRateCache = {
          timeUpdated: new Date().getTime(),
          data: dollarRateData,
        };
        dollarRateBuy = dollarRateData.rateBuy;
      }

      return {
        dollarRate: dollarRateBuy,
      };
    } catch (error) {
      throw new Error(`MonoCheckout | getMonoDollarRate: ${error}`);
    }
  }
}
