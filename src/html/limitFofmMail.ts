export const limitFofmMail = (
  id: number,
  name: string,
  limit: number,
  inStock: number,
) => {
  const message = `<!DOCTYPE html>
  <html lang="en">  
  <head>
    <meta charset="UTF-8" />
    <meta http-equiv="X-UA-Compatible" content="IE=edge" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>limit</title>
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
        padding: 0 10px;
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

      .table_products {
        margin: 30px 0 0;
        width: 100%;
      }

      .th_name {
        width: 42px;
      }

      .th_amount {
        width: 45px;
      }

      @media (min-width: 320px) {
        .wrapper {
          font-size: 10px;
        }
        .header_h2 {
          padding: 20px 10px;
        }
      }
      @media (min-width: 570px) {
        .wrapper {
          font-size: 14px;
        }
        .header_h2 {
          padding: 20px 40px;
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
      <h2 class="header_h2">Продукт майже закінчився:</h2>
      <table class="table_products">
        <thead>
          <tr>
            <th class="th_amount">ID</th>
            <th class="th_name">Назва</th>
            <th class="th_amount">Ліміт</th>
            <th class="th_amount">В наявності</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>${id}</td>
            <td>${name}</td>
            <td>${limit}</td>
            <td>${inStock}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </body>
</html>
`.replace(/\n/g, '');

  return message;
};
