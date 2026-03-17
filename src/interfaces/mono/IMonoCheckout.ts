export interface IBodyReq {
  order_ref: string | number; // ID замовлення або ID корзини замовлення, який формується мерчантом
  amount: number; // Загальна сума замовлення
  ccy: number; // Цифровий ISO-код валюти (за замовчуванням 980 - грн.)
  count: number; // Кількість товарів у чеку
  products?: IProducts[];
  dlv_method_list?: IDlv_method_list[];
  dlv_pay_merchant?: boolean; // Флаг оплати доставки магазином (за замовчуванням - оплачує клієнт)
  payment_method_list?: IPayment_method_list[];
  payments_number?: number /* Кількість платежів покупки частинами 
                            (обов'язково для payment_methods=["part_purchase"])  
                            мінімум 3 частини, іначе ПЧ не відображаеться
                            */;
}

export interface IBasketOrder {
  products: IProducts[];
  cntTotal: number;
}

export interface IProducts {
  name: string; // Назва товару
  cnt: number; // Кількість конкретної назви товару
  price: number; // Вартість товару
  code_product?: string | number; // Код товару
  code_checkbox?: string | number; // Код товару (checkbox), якщо є підключення
  product_img_src?: string;
}

export interface IResponseBody {
  data: {
    result: {
      redirect_url: string; // 'https://checkout.mono.t3zt.com/resource/order/6f36e458-98ad-474c-bc67-aa56bb60ad64';
      order_id: string; // '6f36e458-98ad-474c-bc67-aa56bb60ad64';
    };
  };
}

type IDlv_method_list =
  | 'pickup'
  | 'courier'
  | 'np_brnm'; /* Масив доступних способів доставки для замовлення
                pickup  - самовивіз
                courier - кур'єр
                np_brnm - Нова Пошта
              */
type IPayment_method_list =
  | 'card'
  | 'payment_on_delivery'
  | 'part_purchase'; /* Масив доступних способів оплати для замовлення
                     card - карта
                     payment_on_delivery - оплата при доставці
                     part_purchase - Покупка частинами 
                     */

export interface ICallbackBodyMonoCheckout {
  orderId: string; // '4ee30b60-e0f3-4c61-89dc-c54d07fd03c5'; //ІД замовлення в чекауті (обовʼязкове)
  dateCreate: string; // '25.09.2023 12:12'; // дата створення замовлення  (обовʼязкове)
  basket_id: string; // '1887'; // ІД замовлення з сайта  (обовʼязкове)
  deliveryRecipientInfo: {
    //інформація про клієнта, кому відправити замовлення  (обовʼязкове)
    first_name: string; // 'Кап';
    last_name: string; // 'Іван';
    phoneNumber: string; // '+380966667513';
  };
  mainClientInfo: {
    //інформація про клієнта, хто зробив замовлення  (обовʼязкове)
    first_name: string; // 'Кап';
    last_name: string; // 'Іван';
    phoneNumber: string; // '+380966667513';
    email: string; // 'grgvcg@yahoo.com';
  };
  delivery_method: IDlv_method_list; // 'np_brnm'; //можливі варіанти: pickup, courier, np_brnm  (обовʼязкове)
  delivery_method_desc: string; // 'НП відділення'; //метод відправлення замовлення  (обовʼязкове)
  delivery_branch_id: string; // '0d545f59-e1c2-11e3-8c4a-0050568002cf'; // ІД відділення НП
  delivery_branch_address: string; // 'Відділення №1: вул. Маршала Малиновського, 114'; //адреса відділення НП
  amount: number; // 320; // сума усього замовлення  (обовʼязкове)
  ccy: number; // 980; // валюта замовлення  (обовʼязкове)
  quantity: number; // 1; //кількість товару  (обовʼязкове)
  order_state: number; // 11; // статус замовлення  (обовʼязкове)
  generalStatus: 'success' | 'fail'; // 'success'; // основний статус про замовлення (обовʼязкове)
  products: {
    code_product: string; // '19'; // код продукту (якщо передав мерчант при замовленні
    name: string; // 'Футболка чорна MONO BANK — XS'; //назва товару  (обовʼязкове)
    cnt: number; // 1; // кількість конкретного товару  (обовʼязкове)
    price: number; // 320; // ціна  (обовʼязкове)
  }[];
  payment_method: IPayment_method_list; // 'card'; // можливі варіанти: card, payment_on_delivery, part_purchase  (обовʼязкове)
  payment_method_desc: string; // 'Оплата карткою'; //метод оплати замовлення (обовʼязкове)
  payment_status: string; // 'failure'; // статус оплати (лише для методу card)
  paymentDateCreate: string; // '25.09.2023 12:13'; // дата оплати
  invoiceId: string; // '2311287PxogLC71SPX74';
  delivery_city_id?: string; // 'db5c8974-391c-11dd-90d9-001a92567626' тільки для відділення;
  payments_number: number; // 0;
}
