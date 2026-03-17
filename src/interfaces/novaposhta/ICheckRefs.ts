export interface ISearchSettlementsResponse {
  success: boolean; // true;
  data: {
    TotalCount: number; // 1;
    Addresses: {
      Present: string; // 'м. Гребінка, Гребінківський р-н, Полтавська обл.';
      Warehouses: number; // 7;
      MainDescription: string; // 'Гребінка';
      Area: string; // 'Полтавська';
      Region: string; // 'Гребінківський';
      SettlementTypeCode: string; // 'м.';
      Ref: string; // 'e716d1db-4b33-11e4-ab6d-005056801329';
      DeliveryCity: string; // 'e5dd3d23-3b29-11de-913b-001d92f78698';
      AddressDeliveryAllowed: boolean; // true;
      StreetsAvailability: boolean; // false;
      ParentRegionTypes: string; // 'область';
      ParentRegionCode: string; // 'обл.';
      RegionTypes: string; // 'район';
      RegionTypesCode: string; // 'р-н';
    }[];
  }[];
  errors: [];
  warnings: [];
  info: [];
  messageCodes: [];
  errorCodes: [];
  warningCodes: [];
  infoCodes: [];
}
export interface ICitiesResponse {
  success: boolean;
  data: {
    Description: string; // 'Гребінка (Полтавська обл.)';
    DescriptionRu: string; // 'Гребенка (Полтавская обл.)';
    Ref: string; // 'e5dd3d23-3b29-11de-913b-001d92f78698';
    Delivery1: string; // '1';
    Delivery2: string; // '1';
    Delivery3: string; // '1';
    Delivery4: string; // '1';
    Delivery5: string; // '1';
    Delivery6: string; // '0';
    Delivery7: string; // '0';
    Area: string; // '71508137-9b87-11de-822f-000c2965ae0e';
    SettlementType: string; // '563ced10-f210-11e3-8c4a-0050568002cf';
    IsBranch: string; // '0';
    PreventEntryNewStreetsUser: string; // '0';
    CityID: string; // '288';
    SettlementTypeDescriptionRu: string; // 'город';
    SettlementTypeDescription: string; // 'місто';
    SpecialCashCheck: number; // 1;
    AreaDescription: string; // 'Полтавська';
    AreaDescriptionRu: string; // 'Полтавская';
  }[];
  errors: [];
  warnings: [];
  info: { totalCount: number };
  messageCodes: [];
  errorCodes: [];
  warningCodes: [];
  infoCodes: [];
}

export interface IWarehousesResponse {
  success: boolean;
  data: {
    SiteKey: string; // '316';
    Description: string; // 'Відділення №1: вул. Миру, 46';
    DescriptionRu: string; // 'Отделение №1: ул. Мира, 46';
    ShortAddress: string; // 'Гребінка, вул. Миру, 46';
    ShortAddressRu: string; // 'Гребенка, ул. Мира, 46';
    Phone: string; // '380800500609';
    TypeOfWarehouse: string; // '9a68df70-0267-42a8-bb5c-37f427e36ee4';
    Ref: string; // '0d545ef7-e1c2-11e3-8c4a-0050568002cf';
    Number: string; // '1';
    CityRef: string; // 'e5dd3d23-3b29-11de-913b-001d92f78698';
    CityDescription: string; // 'Гребінка (Полтавська обл.)';
    CityDescriptionRu: string; // 'Гребенка (Полтавская обл.)';
    SettlementRef: string; // 'e716d1db-4b33-11e4-ab6d-005056801329';
    SettlementDescription: string; // 'Гребінка';
    SettlementAreaDescription: string; // 'Полтавська область';
    SettlementRegionsDescription: string; // 'Гребінківський р-н';
    SettlementTypeDescription: string; // 'місто';
    SettlementTypeDescriptionRu: string; // 'город';
    Longitude: string; // '32.442229000000000';
    Latitude: string; // '50.112554000000000';
    PostFinance: string; // '1';
    BicycleParking: string; // '0';
    PaymentAccess: string; // '0';
    POSTerminal: string; // '1';
    InternationalShipping: string; // '1';
    SelfServiceWorkplacesCount: string; // '0';
    TotalMaxWeightAllowed: string; // '0';
    PlaceMaxWeightAllowed: string; // '1100';
    SendingLimitationsOnDimensions: [Object];
    ReceivingLimitationsOnDimensions: [Object];
    Reception: [Object];
    Delivery: [Object];
    Schedule: [Object];
    DistrictCode: string; // 'СК Луб';
    WarehouseStatus: string; // 'Working';
    WarehouseStatusDate: string; // '2011-08-09 00:00:00';
    WarehouseIllusha: string; // '0';
    CategoryOfWarehouse: string; // 'Branch';
    Direct: string; // '';
    RegionCity: string; // 'КИЇВ СХІД ПОСИЛКОВИЙ';
    WarehouseForAgent: string; // '1';
    GeneratorEnabled: string; // '1';
    MaxDeclaredCost: string; // '0';
    WorkInMobileAwis: string; // '0';
    DenyToSelect: string; // '0';
    CanGetMoneyTransfer: string; // '1';
    HasMirror: string; // '0';
    HasFittingRoom: string; // '0';
    OnlyReceivingParcel: string; // '0';
    PostMachineType: string; // '';
    PostalCodeUA: string; // '37400';
    WarehouseIndex: string; // '931/1';
    BeaconCode: string; // '';
  }[];
  errors: [];
  warnings: [];
  info: { totalCount: number };
  messageCodes: [];
  errorCodes: [];
  warningCodes: [];
  infoCodes: [];
}

export interface IStreetResponse {
  success: true;
  data: {
    Description: string; // 'Хмельницького Богдана';
    Ref: string; // '7f2443bd-4a66-11e0-910c-aab671fcd5bf';
    StreetsTypeRef: string; // 'Street';
    StreetsType: string; // 'вул.';
  }[];
  errors: [];
  warnings: [];
  info: { totalCount: number };
  messageCodes: [];
  errorCodes: [];
  warningCodes: [];
  infoCodes: [];
}
