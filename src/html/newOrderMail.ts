import {
  ItrfDeliveryInformation,
  ItrfProductsInformation,
} from '../interfaces/orders/ItrfOrder';

export const newOrderMail = async (
  delivery: ItrfDeliveryInformation,
  orderId: number,
  products: ItrfProductsInformation[],
  cost: string,
  formattedDate: string,
  paymentId: string,
) => {
  const { firstName, lastName, phone } = delivery;
  let { middleName = '' } = delivery;
  middleName = middleName === 'Відсутнє' ? '' : middleName;

  const { productsInfo, sumCost, sumDiscount } = products.reduce(
    (acc, el) => {
      const promoCode = el?.promoCode ? `<br>${el.promoCode}` : '';
      acc.productsInfo += `<tr>
                <td>
                    <p>${el.name}</p>
                    <p class="p" style="padding: 0 0 0 10px">${el.details}</p>
                </td>
                <td>${el.quantity}</td>
                <td>${(+el.price).toFixed(2)}</td>
                ${
                  products.some(el => +el.discount > 0)
                    ? `<td>${
                        el.discount ? el.discount + '%' + promoCode : ''
                      }</td>`
                    : ''
                }
            </tr>`;

      acc.sumCost += +el.price * +el.quantity;
      acc.sumDiscount += el.discount
        ? (+el.price - (+el.price * (100 - +el.discount)) / 100) * +el.quantity
        : 0;

      return acc;
    },
    {
      productsInfo: ``,
      sumCost: 0,
      sumDiscount: 0,
    },
  );

  let deliveryInfo: string;
  if (typeof delivery.address === 'string') {
    // addresnaya
    deliveryInfo = `Самовивіз`;
  } else if (delivery.address?.department?.ref) {
    // otdelenie NP
    deliveryInfo = `Доставка службою Нова Пошта<br>${delivery.address.department.name}<br>${delivery.address.city.name}`;
  } else if (delivery.address.address?.street?.ref) {
    // addres NP
    deliveryInfo = `Доставка службою Нова Пошта<br>${delivery.address.address.street.name} буд.${delivery.address.address.houseNumber} кв.${delivery.address.address.flatNumber}<br>${delivery.address.city.name}`;
  } else if (delivery.address.country) {
    // another country
    const { country, address } = delivery.address;
    deliveryInfo = `Доставка в іншу країну<br>${country}<br>${address}`;
  }

  const message = `<!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta
          name="viewport"
          content="width=device-width, user-scalable=no, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0"
        />
        <meta http-equiv="X-UA-Compatible" content="ie=edge" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link
          href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap"
          rel="stylesheet"
        />
        <title>Post Notification</title>
        <style>
          html,
          body,
          div,
          span,
          applet,
          object,
          iframe,
          h1,
          h2,
          h3,
          h4,
          h5,
          h6,
          p,
          blockquote,
          pre,
          a,
          abbr,
          acronym,
          address,
          big,
          cite,
          code,
          del,
          dfn,
          em,
          img,
          ins,
          kbd,
          q,
          s,
          samp,
          small,
          strike,
          strong,
          sub,
          sup,
          tt,
          var,
          b,
          u,
          i,
          center,
          dl,
          dt,
          dd,
          ol,
          ul,
          li,
          fieldset,
          form,
          label,
          legend,
          table,
          caption,
          tbody,
          tfoot,
          thead,
          tr,
          th,
          td,
          article,
          aside,
          canvas,
          details,
          embed,
          figure,
          figcaption,
          footer,
          header,
          hgroup,
          menu,
          nav,
          output,
          ruby,
          section,
          summary,
          time,
          mark,
          audio,
          video {
            margin: 0;
            padding: 0;
            border: 0;
            vertical-align: baseline;
          }

          article,
          aside,
          details,
          figcaption,
          figure,
          footer,
          header,
          hgroup,
          menu,
          nav,
          section {
            display: block;
          }

          body {
            line-height: 130%;
            color: #343434b8;
          }

          ol,
          ul {
            list-style: none;
          }

          blockquote,
          q {
            quotes: none;
          }

          blockquote:before,
          blockquote:after,
          q:before,
          q:after {
            content: '';
            content: none;
          }

          table {
            border-collapse: collapse;
            table-layout: fixed;
            border-spacing: 0;
            max-width: 822px;
          }

          th,
          td {
            padding: 10px 10px;
            border: 2px solid #eaeaea;
            overflow-x: scroll;
            text-align: left;
          }

          .wrapper {
            font-family: 'Roboto', sans-serif;
            font-size: 14px;
            font-weight: 400;
            width: 100%;
          }

          .header {
            margin: 0 auto;
            width: 100%;
          }

          .content {
            padding: 30px 40px;
          }

          .before_table > .p {
            margin: 0 0 10px 0;
          }

          .p {
            color: #343434b8;
          }

          .title {
            font-size: 18px;
            font-weight: 500;
            color: #207fd5;
            margin: 24px 0 0;
          }

          .table_products {
            margin: 30px 0 0;
            width: 100%;
          }

          .th_name {
            width: 100px;
          }

          .th_amount {
            width: 50px;
          }

          @media (min-width: 320px) {
            .wrapper {
              font-size: 10px;
            }
            .content {
              padding: 30px 10px;
            }
          }
          @media (min-width: 570px) {
            .wrapper {
              font-size: 14px;
            }
            .content {
              padding: 30px 40px;
            }
            .th_name {
              width: 180px;
            }
            .th_amount {
              width: 78px;
            }
            .th_left {
              text-align: left;
            }
          }
        </style>
      </head>
      <body>
        <div class="wrapper">
          <div class="content">
            <div class="before_table">
              <p>Ви отримали таке замовлення від ${firstName} ${lastName}:</p>
              <p class="title">[Нове замовлення #${orderId}] (${formattedDate})</p>
            </div>
            <table class="table_products">
            <thead>
            <tr>
                <th class="th_name">Товар</th>
                <th class="th_amount">Кількість</th>
                <th>Ціна</th>
                ${sumDiscount > 0 ? `<th>Знижка</th>` : ''}
            </tr>
            </thead>
            <tbody>
            ${productsInfo}
            </tr>
            <tr style="height: 2px"></tr>
            <tr>
                <th class="th_left" colspan="2">Разом:</th>
                <td ${sumDiscount > 0 ? `colspan="2"` : ''}>
                    ${sumCost.toFixed(2)}
                </td>
            </tr>
            ${
              sumDiscount > 0
                ? `<tr>
                    <th class="th_left" colspan="2">Знижка:</th>
                    <td colspan="2">${sumDiscount.toFixed(2)}</td>
                </tr>`
                : ''
            }
            <tr>
                <th class="th_left" colspan="2">Доставка:</th>
                <td ${sumDiscount > 0 ? `colspan="2"` : ''}>
                    <p>${lastName + ' ' + firstName + ' ' + middleName}</p>
                    <p>+${phone}</p>
                    <p>${deliveryInfo}</p>
                </td>
            </tr>
            <tr>
                <th class="th_left" colspan="2">Спосіб оплати:</th>
                <td ${sumDiscount > 0 ? `colspan="2"` : ''}>
                ${
                  paymentId ? 'Оплата картою Visa/MasterCard' : 'Післяплата'
                }</td>
            </tr>
            <tr>
                <th class="th_left" colspan="2">Всього:</th>
                <td ${sumDiscount > 0 ? `colspan="2"` : ''}>${(
    sumCost - sumDiscount
  ).toFixed(2)}</td>
            </tr>
            </tbody>
        </table>
          </div>
        </div>
      </body>
    </html>`.replace(/\n/g, '');
  return message;
};
