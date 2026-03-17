import {
  ItrfDeliveryInformation,
  ItrfProductsInformation,
} from '../interfaces/orders/ItrfOrder';

export const orderInProgressMail = async (
  orderId: number,
  delivery: ItrfDeliveryInformation,
  products: ItrfProductsInformation[],
  cost: string,
  formattedDate: string,
  paymentId: string,
  phoneFunt: string,
  emailFunt: string,
) => {
  const { firstName, lastName, phone } = delivery;
  let { middleName = '' } = delivery;
  middleName = middleName === 'Відсутнє' ? '' : middleName;

  const { productsInfo, sumCost, sumDiscount } = products.reduce(
    (acc, el) => {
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
                        el.discount ? el.discount + '%' : ''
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

        .header_h2 {
            padding: 20px 40px;
            text-align: left;
            margin: 0;
            font-size: 24px;
            line-height: 130%;
            color: rgba(26, 26, 26, 0.82);
        }

        .header_logo_wrapper {
            width: 100%;
            height: 200px;
            background-color: rgba(211, 211, 211, 0.2);
        }

        .logo {
            display: block;
            width: 130px;
            height: auto;
            margin: 0 auto;
            padding: 40px 0 0;
        }

        .header_h1 {
            background: #207fd5;
            font-size: 18px;
            font-weight: 300;
            color: #fff;
            padding: 30px 40px;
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

        .p_phone {
            color: #207fd5;
            display: inline-block;
        }

        .p_email {
            display: block;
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
            width: 65px;
        }

        .th_amount {
            width: 48px;
        }

        .th_left {
            text-align: left;
        }
        .address {
            margin: 20px 0 0;
            padding: 10px 10px;
            border: 1px solid #eaeaea;
            font-style: italic;
            max-width: 800px;
        }
        @media (min-width: 320px) {
            .wrapper {
                font-size: 10px;
            }
            .header_h2 {
                padding: 20px 10px;
            }
            .header_h1 {
                padding: 30px 10px;
            }
            .content {
                padding: 30px 10px;
            }
        }
        @media (min-width: 570px) {
            .wrapper {
                font-size: 14px;
            }
            .header_h2 {
                padding: 20px 40px;
            }
            .header_h1 {
                padding: 30px 40px;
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
        }
    </style>
</head>
<body>
<div class="wrapper">
    <div class="header">
        <h2 class="header_h2">
            Ваш ФУНТ КАВИ (FUNT COFFEE) замовлення отримано!
        </h2>
        <div class="header_logo_wrapper">
            <img src="cid:logo" class="logo"/>
        </div>
        <div class="header_h1">Щиро дякуємо за ваше замовлення</div>
    </div>
    <div class="content">
        <div class="before_table">
            <p class="p">Привіт ${firstName},</p>
            <p class="p">Повідомляємо що ми отримали ваше замовлення, і воно зараз обробляється:</p>
            <p class="title">[Замовлення #${orderId}] (${formattedDate})</p>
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
                <td ${sumDiscount > 0 ? `colspan="2"` : ''}>${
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
        <p class="p" style="margin: 24px 0 0">Якщо у вас виникли запитання, будь ласка, зв'яжіться з нами:</p>
        <a href="tel:+${phoneFunt}" class="p_phone">+${phoneFunt}</a>
        <a href="mailto:${emailFunt}" class="p_email">${emailFunt}</a>
        <p class="p" style="margin: 12px 0 0">Дякуємо за покупки з нами.</p>
    </div>
</div>
</body>
</html>
`.replace(/\n/g, '');

  return message;
};
