export type ItrfInvoiceData = {
  data: {
    invoiceId: string;
    pageUrl: string;
  };
};

export type ItrfCallbackOrderBody = {
  invoiceId: string;
  status: 'created' | 'processing' | 'success' | 'failure'; // 'created' -> 'processing' -> 'success'
  amount: number; // 200
  ccy: number; // 980 --> UAH
  finalAmount: number; // 200
  createdDate: string; // '2023-04-11T17:54:06Z'
  modifiedDate: string; // '2023-04-11T17:55:16Z'
  reference: string; // orderId by db
};

export type ItrfDollarCurrencyData = {
  currencyCodeA: number; // 840;
  currencyCodeB: number; // 980;
  date: number; // 1684274474;
  rateBuy: number; // 36.65;
  rateCross: number; // 0;
  rateSell: number; // 37.4406;
};

export type ItrfMonoCurrencyData = {
  data: ItrfDollarCurrencyData[];
};

export type ItrfDollarRateDB = {
  timeUpdated: number;
  data: ItrfDollarCurrencyData;
};
