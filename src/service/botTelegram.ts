import axios from 'axios';
import 'dotenv/config';

import {
  ItrfDeliveryInformation,
  ItrfProductsInformation,
} from '../interfaces/orders/ItrfOrder';

const { TOKEN_BOT, CHAT_ID } = process.env;
const TELEGRAM_URL = `https://api.telegram.org/bot${TOKEN_BOT}`;

export const botSendMessage = async (message: string) => {
  try {
    const chat_id = CHAT_ID;

    await axios.post(`${TELEGRAM_URL}/sendMessage`, {
      chat_id,
      parse_mode: 'Markdown',
      text: message,
    });
  } catch (error: any) {
    console.error('botSendMessage error:', error.message);
  }
};

export const botSendNewOrderMessage = async (
  orderId: number,
  delivery: ItrfDeliveryInformation,
  products: ItrfProductsInformation[],
  cost: string,
) => {
  try {
    const productsText = products.reduce((acc, el, i) => {
      const promoCode = el?.promoCode ? ` "${el.promoCode}"` : '';
      acc += `\n${i + 1}. ${el.name}`;
      acc += `\n     - ${el.quantity} шт.`;
      acc += el.details
        ? `\n     - ${el.details.replace(/ \n/g, ',').replace(/ ,/g, ', ')}`
        : '';
      acc +=
        +el.discount > 0
          ? `\n     - Застосована знижка ${el.discount}%${promoCode}`
          : '';

      return acc;
    }, '');

    const message = `
У Вас нове замовлення №${orderId},
від ${delivery.firstName} ${delivery.lastName}: ${productsText}

Сума замовлення: ${cost} грн.`;

    await botSendMessage(message);
  } catch (error: any) {
    console.error('botSendNewOrderMessage error:', error.message);
  }
};

const getChatId = async () => {
  try {
    const getChatData = await axios.post(`${TELEGRAM_URL}/getUpdates`);

    console.log(JSON.stringify(getChatData.data.result));
  } catch (error) {
    console.error('getChatId error:', error.message);
  }
};
