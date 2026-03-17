import { NextFunction, Request, Response } from 'express';

import { RpsrClients } from '../../data/repositories/RpsrClients';
import { RpsrOrders } from '../../data/repositories/RpsrOrders';
import { HandlerService } from '../../service/HandlerService';
import { MonoService } from '../../service/mono/MonoService';
import { MonoCheckout } from '../../service/mono/monoCheckout';
import { updateProductsInConfirm } from '../../service/orders/updateProductsInConfirm';

import { TypedDataResponse } from '../../interfaces/ItrfCtrl';
import {
  ItrfConfOrderBody,
  ItrfConfOrderBodyMonoCheckout,
  ItrfDeliveryInformation,
  ItrfOrderResults,
  ItrfProductsInformation,
} from '../../interfaces/orders/ItrfOrder';
import { isNumericString } from '../../utils';
import { tryCatchLogs } from '../../app';

const rpsrOrders = new RpsrOrders();
const rpsrClients = new RpsrClients();
const monoService = new MonoService();
const monoCheckout = new MonoCheckout();
const handlerService = new HandlerService();

export class CtrlOrders {
  async confirmOrder(req: Request, res: Response, next: NextFunction) {
    try {
      const ukrLang = /^(true|1)$/i.test(req.query.ukrLang as string); // true = 1 | true | True | TRUE
      let { amount, productsInformation } = req.body as ItrfConfOrderBody;
      const {
        deliveryInformation,
        clientId = null,
        paymentMethod,
        promoCode,
      } = req.body as ItrfConfOrderBody;
      if (!deliveryInformation.phone) {
        res.status(400).json({
          status: 'error',
          message: 'phone is required',
        });
      }

      const updatedProductsInformation = await updateProductsInConfirm(
        productsInformation,
        ukrLang,
        promoCode,
      );
      amount = updatedProductsInformation.totalSum;
      productsInformation = updatedProductsInformation.productsInformation;
      if (productsInformation && productsInformation.length === 0) {
        tryCatchLogs.sendErrorFromEndPoint(
          {},
          {
            url: req.originalUrl.split('?')[0],
            method: req.method,
            headers: req.headers,
            query: req.query,
            body: req.body,
          },
          {
            message: 'productsData is required but now is empty',
            updatedProductsInformation:
              updatedProductsInformation.productsInformation,
          },
        );

        res.status(400).json({
          status: 'error',
          message: 'productsData is required',
        });
      }

      await this.normalizeDeliveryInfo(deliveryInformation);

      const orderId = await this.createNewOrder(
        amount,
        deliveryInformation,
        productsInformation,
        +clientId,
      );

      const results: ItrfOrderResults = {
        id: orderId,
      };

      const typedDataResponse: TypedDataResponse<ItrfOrderResults> = {
        results,
      };

      if (paymentMethod === 'mono') {
        // get payment link
        const payLink = await this.getPayLink(
          orderId,
          +amount,
          productsInformation,
          ukrLang,
        );

        results.payLink = payLink;

        res.status(200).json({
          status: 'success',
          data: typedDataResponse,
        });
      } else {
        res.status(200).json({
          status: 'success',
          data: typedDataResponse,
        });

        // change status to published
        await rpsrOrders.changeStatus(orderId, 'in_processing');
        // send mail and sms
        await handlerService.sendMessageOrderInProcessing(orderId);
        // update the number of products left
        await handlerService.updateProductCount(orderId);
      }
    } catch (error) {
      next(error);
    }
  }
  async getPaymentStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const orderId = req.query?.orderId as string;
      if (!isNumericString(orderId)) {
        res.status(404).json({ message: 'Invalid orderId' });
        return;
      }

      const status = await rpsrOrders.getStatus(+orderId);

      let results = false;
      if (status[0].status === 'in_processing') {
        results = true;
      }

      const typedDataResponse: TypedDataResponse<boolean> = {
        results,
      };
      res.status(200).json({
        status: 'success',
        data: typedDataResponse,
      });
    } catch (error) {
      next(error);
    }
  }

  private async getPayLink(
    orderId: number,
    amount: number,
    productsInformation: ItrfProductsInformation[],
    ukrLang: boolean,
  ) {
    const { pageUrl, invoiceId } = await monoService.createPayLink(
      orderId,
      +amount,
      productsInformation,
      ukrLang,
    );

    if (invoiceId && invoiceId !== null && invoiceId !== 'null') {
      await rpsrOrders.changePaymentId(orderId, invoiceId);
    }

    return pageUrl;
  }

  private async createNewOrder(
    cost: string,
    deliveryInformation: ItrfDeliveryInformation,
    productsInformation: ItrfProductsInformation[],
    clientId: number | null,
  ) {
    const delivery = this.getDeliveryString(deliveryInformation);
    const products = this.getProductsString(productsInformation);

    const [{ email }] = clientId
      ? await rpsrClients.getClientEmail(+clientId)
      : [{ email: deliveryInformation.email }];

    // get order ID and write new order
    const orderId = await rpsrOrders.insertNewOrder(
      cost,
      deliveryInformation,
      productsInformation,
      delivery,
      products,
      deliveryInformation.phone,
      clientId,
      email,
    );

    return orderId;
  }
  
  private getDeliveryString(
    deliveryInformation: ItrfDeliveryInformation,
  ): string {
    const {
      lastName,
      firstName,
      middleName = 'Відсутнє',
      phone,
    } = deliveryInformation;

    let name = `${lastName} ${firstName} `;
    if (middleName !== 'Відсутнє') {
      name += middleName;
    }

    let deliveryString = `ПІБ: ${name};<br>Телефон: ${phone};`;

    if (typeof deliveryInformation.address === 'string') {
      deliveryString += '<br>Самовивіз';
    } else if (
      // *** delivery to another country ***
      deliveryInformation.address.country &&
      typeof deliveryInformation.address.address === 'string'
    ) {
      const { country, address } = deliveryInformation.address;
      deliveryString += `<br>${country} <br>${address}`;
    } else {
      // *** delivery across Ukraine ***
      const area = deliveryInformation.address?.area?.name
        ? `обл.${deliveryInformation.address?.area?.name}` + ' '
        : '';
      const city =
        deliveryInformation.address?.city?.name &&
          deliveryInformation.address?.area?.name
          ? `н.п.${deliveryInformation.address?.city?.name}`
          : `${deliveryInformation.address?.city?.name}`;
      let addressDelivery = `${area}${city}<br>`;
      if (deliveryInformation.address?.department) {
        addressDelivery += deliveryInformation.address.department.name;
      } else if (deliveryInformation.address?.address) {
        addressDelivery += `${deliveryInformation.address.address.street.name
          } буд.${deliveryInformation.address.address.houseNumber} кв.${deliveryInformation.address.address?.flatNumber || ''
          }`;
      }

      deliveryString += `<br>Адреса доставки: ${addressDelivery};<br>Додаткова інформація: ${deliveryInformation?.notes || '-'
        };`;
    }

    return deliveryString;
  }

  private getProductsString(
    productsInformation: ItrfProductsInformation[],
  ): string {
    const prodactsString = productsInformation.reduce((acc, el) => {
      acc += `id: ${el.id};<br>Назва: ${el.name};<br>Деталі: ${el.details};<br>Кількість: ${el.quantity};<br><br>`;

      return acc;
    }, ``);

    return prodactsString;
  }

  private async normalizeDeliveryInfo(
    deliveryInformation: ItrfDeliveryInformation,
  ) {
    // normalize firstName, lastName, middleName
    const { firstName, lastName, phone, middleName = '' } = deliveryInformation;
    deliveryInformation.firstName = this.normalizeString(firstName);
    deliveryInformation.lastName = this.normalizeString(lastName);
    middleName
      ? (deliveryInformation.middleName = this.normalizeString(middleName))
      : (deliveryInformation.middleName = 'Відсутнє');

    // normalize phone for Ukrainian telephone
    if (
      typeof deliveryInformation.address !== 'string' &&
      !deliveryInformation.address?.country
    ) {
      // we normalize the Ukrainian telephone number to 380xxxxxxxxxxxx
      deliveryInformation.phone = this.normalizePhoneNumber(phone);
    }
  }

  private normalizePhoneNumber(phone: string): string {
    // Remove all characters except numbers
    const cleaned = phone.replace(/\D/g, '');

    // If the number starts with "0", replace it with "380"
    if (cleaned.match(/^0/)) {
      return `380${cleaned.substring(1)}`;
    }

    // If the number starts with "80", replace it with "380"
    if (cleaned.match(/^80/)) {
      return `380${cleaned.substring(2)}`;
    }

    // If the number starts with "380", leave it unchanged
    if (cleaned.startsWith('380')) {
      return cleaned;
    }

    // If the number does not start with "0", "80", "380" return null
    return null;
  }

  private normalizeString(input: string): string {
    if (input.length === 0) {
      return input;
    }
    const firstChar = input.charAt(0).toUpperCase();
    const restOfString = input.slice(1).toLowerCase();

    return firstChar + restOfString;
  }
}
