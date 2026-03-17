import { NextFunction, Request, Response } from 'express';
import { addContext } from 'try-catch-cloud/express';

import { tryCatchBank } from '../app';
import { HandlerService } from '../service/HandlerService';
import { MailService } from '../service/mailer/MailerService';
import { SmsSrevice } from '../service/SmsSrevice';

import { RpsrOrders } from '../data/repositories/RpsrOrders';

import { ItrfSmsEditorTypes } from '../interfaces/information/ItrfSmsEditor';
import { ICallbackBodyMonoCheckout } from '../interfaces/mono/IMonoCheckout';
import { ItrfCallbackOrderBody } from '../interfaces/mono/ItrfMono';
import {
  ItrfDeliveryInformation,
  ItrfWebhookBody,
} from '../interfaces/orders/ItrfOrder';

const rpsrOrders = new RpsrOrders();
const handlerService = new HandlerService();
const mailService = new MailService();
const smsSrevice = new SmsSrevice();


export class CtrlWebhook {
  async sendMessageOrderDone(req: Request, res: Response, next: NextFunction) {
    try {
      const { payload, keys, collection } = req.body as ItrfWebhookBody;
      const { status } = payload;
      const orderId = +keys[0];

      addContext(req, {
        message: `sendMessageOrderDone: orderId = ${orderId}, status = ${status}`,
      });

      if (collection === 'orders' && status === 'completed') {
        const [
          {
            phone,
            email,
            cost,
            delivery,
            products,
            dateCreated,
            paymentId,
            waybill,
          },
        ] = await rpsrOrders.getDataForMail(orderId);

        if (email) {
          await mailService.sendOrderDoneMail(
            email,
            orderId,
            delivery,
            products,
            cost,
            dateCreated,
            paymentId,
          );
        }

        let typeSms: ItrfSmsEditorTypes;
        if (typeof delivery.address === 'string') {
          // 'Самовивіз';
          typeSms = 'completed_pickup';
        } else if (
          delivery.address.country &&
          typeof delivery.address.address === 'string'
        ) {
          // delivery to another country
          typeSms = 'completed_another_country';
        } else {
          // delivery across Ukraine
          typeSms = 'completed';
        }

        await smsSrevice.sendCompletedSms(
          typeSms,
          orderId,
          phone,
          delivery,
          waybill,
        );
      }
      res.status(200).json({
        status: 'success',
      });
    } catch (error) {
      next(error);
    }
  }

  async callbackFromMonoBank(req: Request, res: Response, next: NextFunction) {
    try {
      const { status, reference, invoiceId } =
        req.body as ItrfCallbackOrderBody;

      this.saveBankResponse('monoAcquiring', req);

      addContext(req, {
        message: `callbackFromMonoBank: invoiceId = ${invoiceId}, status = ${status} `,
      });

      if (!invoiceId || invoiceId === null || invoiceId === 'null') {
        res.status(400).json({
          error: 'Invalid invoiceId',
        });
        return;
      } else if (!reference || reference === null || reference === 'null') {
        res.status(400).json({
          error: 'Invalid reference',
        });
        return;
      } else if (status === 'success') {
        // check order status and change it if currentOrderStatus = 'draft' || 'archived'
        const currentOrderStatus = await rpsrOrders.getStatus(+reference);
        if (
          currentOrderStatus?.[0].status === 'in_processing' ||
          currentOrderStatus?.[0].status === 'completed'
        ) {
          res.status(200).json({
            status: 'Re-successful response',
          });
          return;
        }
        res.status(200).json({
          status: 'success',
        });
        // change status to published
        await rpsrOrders.changeStatus(+reference, 'in_processing');
        // send mail and sms
        await handlerService.sendMessageOrderInProcessing(+reference);
        // update the number of products left
        await handlerService.updateProductCount(+reference);
      } else if (status === 'failure') {
        res.status(200).json({
          status: 'success',
        });
        // change status to archived
        await rpsrOrders.archivedOrder(+reference);
      }
    } catch (error) {
      next(error);
    }
  }

  async callbackFromMonoCheckout(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const requestBody: ICallbackBodyMonoCheckout = req.body;
      const { generalStatus, orderId: paymentId, basket_id } = requestBody;

      this.saveBankResponse('monoCheckout', req);

      addContext(req, {
        message: `callbackFromMonoCheckout: paymentId = ${paymentId}, status = ${generalStatus} `,
      });

      if (paymentId === null || paymentId === 'null') {
        res.status(400).json({
          error: 'Invalid orderId',
        });
        return;
      } else if (generalStatus === 'success') {
        // check order status and change it if currentOrderStatus = 'draft' || 'archived'
        const currentOrderStatus = await rpsrOrders.getStatus(+basket_id);
        if (
          currentOrderStatus?.[0].status === 'in_processing' ||
          currentOrderStatus?.[0].status === 'completed'
        ) {
          res.status(200).json({
            status: 'Re-successful response',
          });
          return;
        }

        res.status(200).json({
          status: 'success',
        });

        const normolizeDeliveryInformation =
          this.normalizeDeliveryInformationForCheckOut(requestBody);
        const deliveryInformation = this.getDeliveryString(requestBody);
        // change status to published
        const orderId = await rpsrOrders.setStatusAndDataMonoCheckout(
          paymentId,
          'in_processing',
          normolizeDeliveryInformation,
          deliveryInformation,
          requestBody,
        );
        // send mail and sms
        await handlerService.sendMessageOrderInProcessing(orderId);
        // update the number of products left
        await handlerService.updateProductCount(orderId);
      } else if (generalStatus === 'fail') {
        res.status(200).json({
          status: 'success',
        });
        // change status to archived
        await rpsrOrders.archivedOrder(+basket_id);
      }

    } catch (error) {
      next(error);
    }
  }

  async sendMessageOrderInProcessing(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const { payload, keys, collection } = req.body as ItrfWebhookBody;
      const { status } = payload;
      const orderId = +keys[0];

      addContext(req, {
        message: `sendMessageOrderInProcessing: orderId = ${orderId}, status = ${status}`,
      });

      if (collection === 'orders' && status === 'in_processing') {
        // send mail and sms
        await handlerService.sendMessageOrderInProcessing(orderId);
        // update the number of products left
        await handlerService.updateProductCount(orderId);
      }

      res.status(200).json({
        status: 'success',
      });
    } catch (error) {
      next(error);
    }
  }

  private normalizeDeliveryInformationForCheckOut(
    data: ICallbackBodyMonoCheckout,
  ) {
    const deliveryInformation: ItrfDeliveryInformation = {
      firstName: data.deliveryRecipientInfo.first_name,
      lastName: data.deliveryRecipientInfo.last_name,
      middleName: 'Відсутнє',
      phone: data.deliveryRecipientInfo.phoneNumber.replace(/\D/g, ''),
      email: data.mainClientInfo.email,
      address: {
        city: {
          name: '',
          ref: data.delivery_city_id,
          mainDescription: '',
        },
        department: {
          name: data.delivery_branch_address,
          ref: data.delivery_branch_id,
          warehouseIndex: '',
          warehouseId: '',
        },
      },
      notes: '',
    };
    if (data.delivery_method === 'pickup') {
      deliveryInformation.address = `Самовивіз`;
    }

    return deliveryInformation;
  }

  private getDeliveryString(data: ICallbackBodyMonoCheckout): string {
    const lastName = data.deliveryRecipientInfo.last_name;
    const firstName = data.deliveryRecipientInfo.first_name;
    const phone = data.deliveryRecipientInfo.phoneNumber.replace(/\D/g, '');

    let name = `${lastName} ${firstName} `;

    let deliveryString = `ПІБ: ${name};<br>Телефон: ${phone};`;
    deliveryString += `<br>Метод доставки: ${data.delivery_method_desc};`;
    deliveryString += `<br>Адреса доставки: ${data.delivery_branch_address};`;

    return deliveryString;
  }

  private async saveBankResponse(
    bankResponseType: 'monoCheckout' | 'monoAcquiring',
    req: Request,
  ): Promise<void> {
    await tryCatchBank.sendErrorFromEndPoint(
      {},
      {
        url: req.originalUrl.split('?')[0],
        method: req.method,
        headers: req.headers,
        query: req.query,
        // body: req.body,
      },
      {
        bankResponseType,
        body: req.body,
      },
    );
  }
}
