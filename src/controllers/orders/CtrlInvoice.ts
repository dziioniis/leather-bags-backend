import { Request, Response, NextFunction } from 'express';

import { invoiceForm } from '../../html/invoiceForm';
import { RpsrOrders } from '../../data/repositories/RpsrOrders';
import { isNumericString } from '../../utils';

const rpsrOrders = new RpsrOrders();

export class CtrlInvoice {
  async getInvoice(req: Request, res: Response, next: NextFunction) {
    try {
      const orderId = req.query.id as string;
      if (!isNumericString(orderId)) {
        const htmlContent = `
        <html>
          <head>
            <title>Order ID Is Invalid</title>
          </head>
          <body>
            <h1>Order ID Is Invalid</h1>
            <p>The Order ID = "${orderId}" is invalid.</p>
          </body>
        </html>
      `;

        res.status(404).contentType('text/html').send(htmlContent);
        return;
      }

      const invoiceDataFromDb = await rpsrOrders.getDataForInvoice(+orderId);
      if (!invoiceDataFromDb || invoiceDataFromDb.length === 0) {
        const htmlContent = `
        <html>
          <head>
            <title>Order Not Found</title>
          </head>
          <body>
            <h1>Order Not Found</h1>
            <p>The order with ID = "${orderId}" was not found.</p>
          </body>
        </html>
      `;

        res.status(404).contentType('text/html').send(htmlContent);
        return;
      }
      if (!invoiceDataFromDb?.[0]?.delivery?.address) {
        const htmlContent = `
        <html>
          <head>
            <title>Order Error</title>
          </head>
          <body>
            <h1>Order Error</h1>
            <p>The order with ID = "${orderId}" doesn't have address data.</p>
            <p>Maybe it was an incomplete payment through <b>"mono checkout"</b>, if not, contact the developers</p>
          </body>
        </html>
      `;

        res.status(404).contentType('text/html').send(htmlContent);
        return;
      }

      const [
        { phone, email, cost, delivery, products, dateCreated, paymentId },
      ] = invoiceDataFromDb;
      const formattedDate = this.dateNormalize(dateCreated);

      const htmlContent = invoiceForm(
        orderId.toString(),
        phone,
        email,
        cost,
        delivery,
        products,
        formattedDate,
        paymentId,
      );

      res.contentType('text/html');
      res.send(htmlContent);
    } catch (error) {
      next(error);
    }
  }

  private dateNormalize(dateCreated: string) {
    const date = new Date(dateCreated);

    const day = date.getDate();
    const month = date.getMonth() + 1; // Months start at 0 so add 1
    const year = date.getFullYear();

    const formattedDate = `${day < 10 ? '0' : ''}${day}.${
      month < 10 ? '0' : ''
    }${month}.${year}`;

    return formattedDate;
  }
}
