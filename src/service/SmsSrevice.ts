import axios from 'axios';

import { RpsrSmsEditor } from '../data/repositories/information/RpsrSmsEditor';
import { ItrfSmsEditorTypes } from '../interfaces/information/ItrfSmsEditor';
import { ItrfDeliveryInformation } from '../interfaces/orders/ItrfOrder';
import { botSendMessage } from './botTelegram';

const rpsrSmsEditor = new RpsrSmsEditor();

const { TURBOSMS_TOKEN, TURBOSMS_SENDER } = process.env;

export class SmsSrevice {
  async sendInProcessingSms(
    orderId: number,
    phone: string,
    deliveryInformation: ItrfDeliveryInformation,
  ) {
    try {
      const { firstName, lastName } = deliveryInformation;
      const [{ text }] = await rpsrSmsEditor.getTextSms('in_processing');
      const textSms = text
        .replace('client', `${firstName} ${lastName}`)
        .replace('order', `${orderId}`);

      await this.sendSms(phone, textSms);
    } catch (error) {
      throw new Error(`sendInProcessingSms ${error}`);
    }
  }

  async sendCompletedSms(
    typeSms: ItrfSmsEditorTypes,
    orderId: number,
    phone: string,
    deliveryInformation: ItrfDeliveryInformation,
    waybill: string,
  ) {
    try {
      //client, замовлення №orderId відправлено НП, ТТН №waybill
      const { firstName, lastName } = deliveryInformation;
      const [{ text }] = await rpsrSmsEditor.getTextSms(typeSms);
      const textSms = text
        .replace('client', `${firstName} ${lastName}`)
        .replace('order', `${orderId}`)
        .replace('waybill', `${waybill}`);

      await this.sendSms(phone, textSms);
    } catch (error) {
      throw new Error(`sendCompletedSms ${error}`);
    }
  }

  private async sendSms(phone: string, textSms: string) {
    try {
      const sms = await axios({
        method: 'post',
        // url: 'https://api.turbosms.ua/message/ping' /* for test api */,
        url:
          process.env?.STAGE === 'dev'
            ? 'https://api.turbosms.ua/message/ping'
            : 'https://api.turbosms.ua/message/send.json',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        params: {
          token: TURBOSMS_TOKEN,
        },
        data: {
          recipients: [phone],
          sms: {
            sender: TURBOSMS_SENDER,
            text: textSms,
          },
        },
      });

      if (process.env?.STAGE === 'dev') {
        await botSendMessage(
          `**textSms:**\n${(textSms)}`,
        );
        // console.log('*** sms: ***\n', sms.data);
        // console.log('*** textSms: ***\n', textSms);
      }
    } catch (error) {
      throw new Error(`sendSms ${error}`);
    }
  }
}
