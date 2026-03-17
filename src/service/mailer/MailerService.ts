import nodemailer from 'nodemailer';

import { limitFofmMail } from '../../html/limitFofmMail';
import { newOrderMail } from '../../html/newOrderMail';
import { orderCompletedMail } from '../../html/orderCompletedMail';
import { orderInProgressMail } from '../../html/orderInProgressMail';

import { RpsrContacts } from '../../data/repositories/information/RpsrContacts';

import {
    ItrfDeliveryInformation,
    ItrfProductsInformation,
} from '../../interfaces/orders/ItrfOrder';

const rpsrContacts = new RpsrContacts();
const {
  SMPT_HOST,
  SMPT_PORT,
  SMPT_USER,
  SMPT_PASSWORD,
  FRONTEND_URL,
  LIMIT_VALUE_MAIL,
  NEW_ORDER_MAIL,
} = process.env;

export class MailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      // @ts-ignore
      host: SMPT_HOST,
      port: SMPT_PORT,
      secure: true,
      auth: {
        user: SMPT_USER,
        pass: SMPT_PASSWORD,
      },
    });
  }

  async sendRestoreMail(to: string, restoreId: string) {
    try {
      await this.transporter.sendMail({
        from: SMPT_USER,
        to,
        subject: 'Password recovery - FuntCoffee',
        text: '',
        html: `
        <div> 
          <h1>To activate follow the link</h1>
          <a href="${FRONTEND_URL}restorePassword/${restoreId}">${FRONTEND_URL}restorePassword/${restoreId}</a> 
        </div>      
      `,
      });
    } catch (error) {
      return error;
    }
  }

  async sendAcceptedOrderMail(
    to: string,
    orderId: number,
    delivery: ItrfDeliveryInformation,
    products: ItrfProductsInformation[],
    cost: string,
    dateCreated: string,
    paymentId: string,
  ) {
    try {
      const formattedDate = this.dateNormalize(dateCreated);
      const [{ phone, email }] = await rpsrContacts.getDataForEmail(); // wokr email
      const normalizePhone = this.normalizePhoneNumber(phone);
      const html = await orderInProgressMail(
        orderId,
        delivery,
        products,
        cost,
        formattedDate,
        paymentId,
        normalizePhone,
        email,
      );

      await this.transporter.sendMail({
        from: SMPT_USER,
        to,
        subject: 'Accepted order - FuntCoffee',
        text: '',
        html,
        attachments: [
          {
            filename: 'logo.png',
            // path: `${__dirname}/../html/logo.png`,
            path: `${__dirname}/logo.png`,
            cid: 'logo', //same cid value as in the html img src
          },
        ],
      });
    } catch (error) {
      return error;
    }
  }

  async sendNewOrderMail(
    orderId: number,
    delivery: ItrfDeliveryInformation,
    products: ItrfProductsInformation[],
    cost: string,
    dateCreated: string,
    paymentId: string,
  ) {
    try {
      const formattedDate = this.dateNormalize(dateCreated);
      // const [{ email }] = await rpsrContacts.getDataForEmail(); // wokr email

      await this.transporter.sendMail({
        from: SMPT_USER,
        // to: email, // wokr email
        to: NEW_ORDER_MAIL, // dev
        subject: 'New order - FuntCoffee',
        text: '',
        html: await newOrderMail(
          delivery,
          orderId,
          products,
          cost,
          formattedDate,
          paymentId,
        ),
      });
    } catch (error) {
      return error;
    }
  }

  async sendOrderDoneMail(
    to: string,
    orderId: number,
    delivery: ItrfDeliveryInformation,
    products: ItrfProductsInformation[],
    cost: string,
    dateCreated: string,
    paymentId: string,
  ) {
    try {
      const formattedDate = this.dateNormalize(dateCreated);
      const [{ phone, email }] = await rpsrContacts.getDataForEmail(); // wokr email
      const normalizePhone = this.normalizePhoneNumber(phone);
      const html = await orderCompletedMail(
        orderId,
        delivery,
        products,
        cost,
        formattedDate,
        paymentId,
        normalizePhone,
        email,
      );

      await this.transporter.sendMail({
        from: SMPT_USER,
        to,
        subject: 'Order shipped - FuntCoffee',
        text: '',
        html,
        attachments: [
          {
            filename: 'logo.png',
            // path: `${__dirname}/../html/logo.png`,
            path: `${__dirname}/logo.png`,
            cid: 'logo', //same cid value as in the html img src
          },
        ],
      });
    } catch (error) {
      return error;
    }
  }

  async sendLimitValueMail(
    id: number,
    name: string,
    limitValue: number,
    newStockQuantity: number,
  ) {
    try {
      // const [{ email }] = await rpsrContacts.getDataForEmail(); // wokr email

      await this.transporter.sendMail({
        from: SMPT_USER,
        // to: email,  // wokr email
        to: LIMIT_VALUE_MAIL, // dev
        subject: 'Limit value - FuntCoffee',
        text: '',
        html: limitFofmMail(id, name, limitValue, newStockQuantity),
      });
    } catch (error) {
      return error;
    }
  }

  private dateNormalize(dateCreated: string) {
    const date = new Date(dateCreated);

    const day = date.getDate();
    const month = date.getMonth() + 1; // Months start with 0, so we add 1
    const year = date.getFullYear();

    const formattedDate = `${day < 10 ? '0' : ''}${day}.${
      month < 10 ? '0' : ''
    }${month}.${year}`;

    return formattedDate;
  }

  private normalizePhoneNumber(phone: string) {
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
    return cleaned;
  }
}
