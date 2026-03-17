import axios from 'axios';

import {
    ItrfDollarCurrencyData,
    ItrfDollarRateDB,
    ItrfInvoiceData,
    ItrfMonoCurrencyData,
} from '../../interfaces/mono/ItrfMono';
import { ItrfProductsInformation } from '../../interfaces/orders/ItrfOrder';

const { TOKEN_MONO, BACKEND_URL, FRONTEND_URL } = process.env;

type BasketOrder = {
  name: string;
  qty: number;
  sum: number;
  icon?: string;
}[];

export class MonoService {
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
      const amountInRate = ukrLang ? amount : +(amount / usdRate).toFixed(2);
      const amountInKopecks = Math.round(amountInRate * 100); // should be kopecks ==> UAH * 100 = kopecks

      const basketOrder = await this.getBasketOrder(prodacts, ukrLang, usdRate);

      const invoiceData: ItrfInvoiceData = await axios({
        method: 'post',
        url: 'https://api.monobank.ua/api/merchant/invoice/create',
        headers: { 'X-Token': TOKEN_MONO },
        data: {
          amount: amountInKopecks, // should be kopecks
          ccy: ukrLang ? 980 : 840, // 980 = UAH | 840 = USD
          merchantPaymInfo: {
            reference: id.toString(),
            destination: 'Funt Coffee',
            basketOrder,
          },
          redirectUrl: FRONTEND_URL + 'thank-you',
          webHookUrl: BACKEND_URL + 'webhooks/callback',
          validity: 180, // Duration in seconds 3600s = 1 hour, 180s = 3min
        },
      });

      return invoiceData.data;
    } catch (error) {
      throw new Error(`createPayLink: ${error}`);
    }
  }

  private async getBasketOrder(
    prodacts: ItrfProductsInformation[],
    ukrLang: boolean,
    usdRate: number,
  ) {
    const basketOrder = prodacts.reduce((acc: BasketOrder, el) => {
      const sum = el.discount
        ? ((+el.price * (100 - +el.discount)) / 100) * +el.quantity
        : +el.price * +el.quantity;
      const sumInRate = ukrLang ? sum : +(sum / usdRate).toFixed(2);
      const sumInKopecks = Math.round(sumInRate * 100); // should be kopecks ==> UAH * 100 = kopecks

      acc.push({
        name: el.name,
        qty: +el.quantity,
        sum: sumInKopecks,
        icon: el.image,
      });

      return acc;
    }, []);

    return basketOrder;
  }

  async getMonoDollarRate() {
    try {
      let dollarRateBuy: number;
      let timeDifference: number = null;

      const currentUsdRate: ItrfDollarRateDB = this.usdRateCache;
      if (currentUsdRate?.timeUpdated) {
        timeDifference = (new Date().getTime() - currentUsdRate.timeUpdated) / 1000;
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
        }
        dollarRateBuy = dollarRateData.rateBuy;
      } 

      return {
        dollarRate: dollarRateBuy,
      };
    } catch (error) {
      throw new Error(`getMonoDollarRate: ${error}`);
    }
  }  
}
