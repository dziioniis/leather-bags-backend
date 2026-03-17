export type ItrfMethodProperties = {
  SenderWarehouseIndex?: string; //'101/102';
  RecipientWarehouseIndex?: string; //'101/102';
  PayerType: 'Sender' | 'Recipient' | 'ThirdPerson';
  PaymentMethod: 'Cash' | 'NonCash';
  DateTime: string; //'дд.мм.рррр';
  CargoType: 'Parcel' | 'Cargo' | 'Documents' | 'TiresWheels' | 'Pallet';
  VolumeGeneral?: string; //'0.45';
  Weight: string; //'0.5';
  ServiceType:
    | 'DoorsDoors'
    | 'DoorsWarehouse'
    | 'WarehouseWarehouse'
    | 'WarehouseDoors';
  SeatsAmount: string; //'2';
  Description: string; //'Додатковий опис відправлення';
  Cost: string; //'15000';
  CitySender: string; //'00000000-0000-0000-0000-000000000000';
  Sender: string; //'00000000-0000-0000-0000-000000000000';
  SenderAddress: string; //'00000000-0000-0000-0000-000000000000';
  ContactSender: string; //'00000000-0000-0000-0000-000000000000';
  SendersPhone: string; //'380660000000';
  CityRecipient: string; //'00000000-0000-0000-0000-000000000000';
  Recipient: string; //'00000000-0000-0000-0000-000000000000';
  RecipientAddress: string; //'00000000-0000-0000-0000-000000000000';
  ContactRecipient: string; //'00000000-0000-0000-0000-000000000000';
  RecipientsPhone: string; //'380660000000';
  // "післяплата"
  BackwardDeliveryData?: {
    PayerType: string;
    CargoType: string;
    RedeliveryString: string;
  }[];
  OptionsSeat?: {
    volumetricVolume: string; // '1';
    volumetricWidth: string; // '30';
    volumetricLength: string; // '30';
    volumetricHeight: string; // '30';
    weight: string; // '20';
  }[];
  AfterpaymentOnGoodsCost?: string; // додавання послуги «Контроль оплати» (або "контроль оплати" або "післяплата")
};

export type ItrfWaybillBody = {
  apiKey: string; //'[ВАШ КЛЮЧ]';
  modelName: string; //'InternetDocument';
  calledMethod: string; //'save';
  methodProperties: ItrfMethodProperties;
};

export type ItrfGetCounterparties = {
  data: {
    success: boolean;
    data: {
      Description: string; // 'Приватна особа';
      Ref: string; // '76519678-de91-11ed-a60f-48df37b921db';
      City: string; // '00000000-0000-0000-0000-000000000000';
      Counterparty: string; // '208a60fa-45fc-48ef-98e5-53f0819ebf4f';
      FirstName: string; // 'Приватна особа';
      LastName: string; // '';
      MiddleName: string; // '';
      CounterpartyFullName: string; // '';
      OwnershipFormRef: string; // '';
      OwnershipFormDescription: string; // '';
      EDRPOU: string; // '';
      CounterpartyType: string; // 'PrivatePerson';
      TrustedCounterpartyType: string; // '';
      CityDescription: string; // '';
    }[];
    errors: any[];
    warnings: any[];
    info: {
      totalCount: number;
    };
    messageCodes: any[];
    errorCodes: any[];
    warningCodes: any[];
    infoCodes: any[];
  };
};

export type ItrfWaybillData = {
  Ref: string; // '00000000-0000-0000-0000-000000000000';
  CostOnSite: string; // '45';
  EstimatedDeliveryDate: string; // 'дд.мм.рррр';
  IntDocNumber: string; // '20600000002545';
  TypeDocument: string; // 'InternetDocument';
};

export type ItrfCreateWaybill = {
  data: {
    success: boolean; // true;
    data: ItrfWaybillData[];
    errors: any[]; // [];
    warnings: any[]; // [];
    info: any[]; // [];
    messageCodes: any[]; // [];
    errorCodes: any[]; // [];
    warningCodes: any[]; // [];
    infoCodes: any[]; // [];
  };
};

export type ItrfCounterpartyContactPersonsData = {
  Description: string; //'Віталійович Ааа Станіслав';
  Phones: string; //'380967897122';
  Email: string; //'stanislav@gmail.com';
  Ref: string; //'4ad61724-e294-11ed-a60f-48df37b921db';
  LastName: string; //'Віталійович';
  FirstName: string; //'Ааа';
  MiddleName: string; //'Станіслав';
  MarketplacePartnerDescription: string; //'Бізнес-кабінет';
};

export type ItrfCounterpartyContactPersons = {
  data: {
    success: true;
    data: ItrfCounterpartyContactPersonsData[];
    errors: any[];
    warnings: any[];
    info: {
      totalCount: number; // 9;
    };
    messageCodes: any[];
    errorCodes: any[];
    warningCodes: any[];
    infoCodes: any[];
  };
};

export type ItrfCounterpartyData = {
  data: {
    success: boolean;
    data: [
      {
        Ref: string; // '00000000-0000-0000-0000-000000000000';
        Description: string; // 'Іванов Іван Іванович';
        FirstName: string; // 'Іван';
        MiddleName: string; // 'Іванович';
        LastName: string; // 'Іванов';
        Counterparty: string; // '00000000-0000-0000-0000-000000000000';
        OwnershipForm: string; // '00000000-0000-0000-0000-000000000001';
        OwnershipFormDescription: string; // 'Null';
        EDRPOU: string; // 'Null';
        CounterpartyType: string; // 'PrivatePerson';
        ContactPerson: {
          success: boolean;
          data: {
            Ref: string; // "fbcb9081-e28e-11ed-a60f-48df37b921db",
            Description: string; // "Іванов Іван Іванович",
            LastName: string; // "Іванов",
            FirstName: string; // "Іван",
            MiddleName: string; // "Іванович"
          }[];
        };
      },
    ];
    errors: any[];
    warnings: any[];
    info: any[];
    messageCodes: any[];
    errorCodes: any[];
    warningCodes: any[];
    infoCodes: any[];
  };
};

export type ItrfCounterpartyAddressesData = {
  Ref: string; //'a79862d8-df52-11ed-a60f-48df37b921db';
  Description: string; //'Ватутіна вул. 7 кв. 2';
  CityRef: string; //'db5c88f0-391c-11dd-90d9-001a92567626';
  CityDescription: string; //'Дніпро';
  StreetRef: string; //'5997b849-4140-11dd-9198-001d60451983';
  StreetDescription: string; //'Ватутіна';
  BuildingRef: string; //'a7963674-df52-11ed-a60f-48df37b921db';
  BuildingDescription: string; //'7';
  Note: string; //'';
  AddressName: string; //'';
  MarketplacePartnerDescription: string; //'Бізнес-кабінет';
};

export type ItrfCounterpartyAddresses = {
  data: {
    success: boolean;
    data: ItrfCounterpartyAddressesData[];
    errors: any[]; // [];
    warnings: any[]; // [];
    info: {
      totalCount: number; // 4;
    };
    messageCodes: any[]; // [];
    errorCodes: any[]; // [];
    warningCodes: any[]; // [];
    infoCodes: any[]; // [];
  };
};

export type ItrfNewCounterpartyAddress = {
  data: {
    success: boolean;
    data: {
      Ref: string; // '272d0646-e428-11ed-a60f-48df37b921db';
      Description: string; // 'Кобзарська (Червоних Бійців) вул. 7 кв. 141';
    }[];
    errors: any[]; // [];
    warnings: any[]; // [];
    info: any[]; // [];
    messageCodes: any[]; // [];
    errorCodes: any[]; // [];
    warningCodes: any[]; // [];
    infoCodes: any[]; // [];
  };
};

export type ItrfGetAreasChek = {
  name: string;
  ref: string;
};
