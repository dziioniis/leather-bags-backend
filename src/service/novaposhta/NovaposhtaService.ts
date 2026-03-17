import axios from 'axios';

import {
  ItrfCounterpartyAddresses,
  ItrfCounterpartyContactPersons,
  ItrfCounterpartyData,
  ItrfCreateWaybill,
  ItrfGetCounterparties,
  ItrfMethodProperties,
  ItrfNewCounterpartyAddress,
  ItrfWaybillBody,
} from '../../interfaces/novaposhta/ItrfNovaposhta';
import {
  ItrfAddressInfo,
  ItrfDeliveryInformation,
  ItrfProductsInformation,
} from '../../interfaces/orders/ItrfOrder';

const {
  NOVAPOSHTA_URL,
  NOVAPOSHTA_API_KEY,
  CITY_SENDER_REF,
  SENDER_ADDRESS_REF,
  SENDER_PHONE,
} = process.env;

export class NovaposhtaService {
  async createWaybillToWarehouse(
    paymentId: string | null,
    delivery: ItrfDeliveryInformation,
    products: ItrfProductsInformation[],
    cost: string,
  ) {
    try {
      const address = delivery.address as ItrfAddressInfo;
      const phone = this.normalizePhoneNumber(delivery.phone);
      const dateTime = this.getCurrentDate();
      const weight = this.calcWeight(products);

      const { senderRef, recipientRef } =
        await this.getSenderAndRecipientRefs();
      const contactSender = await this.getContactSender(senderRef);
      const contactRecipient = await this.getContactRecipient(
        recipientRef,
        delivery,
      );

      const params: ItrfMethodProperties = {
        // SenderWarehouseIndex: '101/102',
        RecipientWarehouseIndex: address.department.warehouseIndex,
        PayerType: 'Sender',
        PaymentMethod: process.env?.STAGE === 'dev' ? 'Cash' : 'NonCash',
        DateTime: dateTime,
        CargoType: 'Parcel',
        // VolumeGeneral: '0.45',
        Weight: weight,
        ServiceType: 'WarehouseWarehouse',
        SeatsAmount: '1',
        Description: 'Coffee',
        Cost: cost,
        CitySender: CITY_SENDER_REF, // Dnipro
        Sender: senderRef,
        SenderAddress: SENDER_ADDRESS_REF, // відділення відправлення
        ContactSender: contactSender,
        SendersPhone: SENDER_PHONE,
        Recipient: recipientRef,
        ContactRecipient: contactRecipient, // ref контакта контрагента
        CityRecipient: address.city.ref, // ref міста -- довідник міст компанії
        RecipientAddress: address.department.ref, // довідник відділень або адрес доставки (ref відділення або адреси)
        RecipientsPhone: phone,
      };

      if (!paymentId) {
        params.AfterpaymentOnGoodsCost = cost;
      }

      const createWaybill: ItrfCreateWaybill = await axios({
        method: 'post',
        url: NOVAPOSHTA_URL,
        data: {
          apiKey: NOVAPOSHTA_API_KEY,
          modelName: 'InternetDocument',
          calledMethod: 'save',
          methodProperties: params,
        } as ItrfWaybillBody,
      });

      if (!createWaybill.data.success) {
        throw new Error(`createWaybill "${createWaybill.data.errors}"`);
      }
      // console.log(
      //   'createWaybill',
      //   createWaybill.data.success,
      //   '\n',
      //   createWaybill.data,
      // );

      return createWaybill.data.data[0].IntDocNumber;
    } catch (error) {
      throw new Error(error);
    }
  }

  async createWaybillToDoors(
    paymentId: string | null,
    delivery: ItrfDeliveryInformation,
    products: ItrfProductsInformation[],
    cost: string,
  ) {
    try {
      const address = delivery.address as ItrfAddressInfo;
      const phone = this.normalizePhoneNumber(delivery.phone);
      const dateTime = this.getCurrentDate();
      const weight = this.calcWeight(products);

      const { senderRef, recipientRef } =
        await this.getSenderAndRecipientRefs();
      const contactSender = await this.getContactSender(senderRef);
      const contactRecipient = await this.getContactRecipient(
        recipientRef,
        delivery,
      );
      const recipientAddress = await this.getAddressRecipient(
        recipientRef,
        delivery,
      );

      const params: ItrfMethodProperties = {
        // SenderWarehouseIndex: '101/102',
        // RecipientWarehouseIndex: '101/102',
        PayerType: 'Sender',
        PaymentMethod: process.env?.STAGE === 'dev' ? 'Cash' : 'NonCash',
        DateTime: dateTime,
        CargoType: 'Parcel',
        // VolumeGeneral: '0.45',
        Weight: weight,
        ServiceType: 'WarehouseDoors',
        SeatsAmount: '1',
        Description: 'Coffee',
        Cost: cost,
        CitySender: CITY_SENDER_REF, // Dnipro
        Sender: senderRef,
        SenderAddress: SENDER_ADDRESS_REF, // відділення відправлення
        ContactSender: contactSender,
        SendersPhone: SENDER_PHONE,
        Recipient: recipientRef,
        ContactRecipient: contactRecipient, // ref контакта контрагента
        CityRecipient: address.city.ref, // ref міста -- довідник міст компанії
        RecipientAddress: recipientAddress, // адрес доставки (ref адреси)
        RecipientsPhone: phone,
      };

      if (!paymentId) {
        params.AfterpaymentOnGoodsCost = cost;
      }

      const createWaybill: ItrfCreateWaybill = await axios({
        method: 'post',
        url: NOVAPOSHTA_URL,
        data: {
          apiKey: NOVAPOSHTA_API_KEY,
          modelName: 'InternetDocument',
          calledMethod: 'save',
          methodProperties: params,
        } as ItrfWaybillBody,
      });

      if (!createWaybill.data.success) {
        throw new Error(`createWaybill "${createWaybill.data.errors}"`);
      }

      // console.log(
      //   'createWaybill',
      //   createWaybill.data.success,
      //   '\n',
      //   createWaybill.data,
      // );

      return createWaybill.data.data[0].IntDocNumber;
    } catch (error) {
      throw new Error(error);
    }
  }

  async createWaybillToMailbox(
    paymentId: string | null,
    delivery: ItrfDeliveryInformation,
    products: ItrfProductsInformation[],
    cost: string,
  ) {
    try {
      const address = delivery.address as ItrfAddressInfo;
      const phone = this.normalizePhoneNumber(delivery.phone);
      const dateTime = this.getCurrentDate();
      const weight = this.calcWeight(products);

      const { senderRef, recipientRef } =
        await this.getSenderAndRecipientRefs();
      const contactSender = await this.getContactSender(senderRef);
      const contactRecipient = await this.getContactRecipient(
        recipientRef,
        delivery,
      );

      const params: ItrfMethodProperties = {
        // SenderWarehouseIndex: '101/102',
        RecipientWarehouseIndex: address.department.warehouseIndex,
        PayerType: 'Sender',
        PaymentMethod: process.env?.STAGE === 'dev' ? 'Cash' : 'NonCash',
        DateTime: dateTime,
        CargoType: 'Parcel',
        Weight: weight,
        ServiceType: 'WarehouseWarehouse',
        SeatsAmount: '1',
        Description: 'Coffee',
        Cost: cost,
        CitySender: CITY_SENDER_REF, // Dnipro
        Sender: senderRef,
        SenderAddress: SENDER_ADDRESS_REF, // відділення відправлення
        ContactSender: contactSender,
        SendersPhone: SENDER_PHONE,
        Recipient: recipientRef,
        ContactRecipient: contactRecipient, // ref контакта контрагента
        CityRecipient: address.city.ref, // ref міста -- довідник міст компанії
        RecipientAddress: address.department.ref, // довідник відділень або адрес доставки (ref відділення або адреси)
        RecipientsPhone: phone,
        OptionsSeat: [
          {
            volumetricVolume: '0.027', // об'єм одного місця в кубічних метрах;
            volumetricWidth: '30', // ширина одного місця в см;
            volumetricLength: '30', // ширина одного місця в см;
            volumetricHeight: '30', // ширина одного місця в см;
            weight: '1', // вага місця в кілограмах
          },
        ],
      };

      if (!paymentId) {
        params.AfterpaymentOnGoodsCost = cost;
      }

      const createWaybill: ItrfCreateWaybill = await axios({
        method: 'post',
        url: NOVAPOSHTA_URL,
        data: {
          apiKey: NOVAPOSHTA_API_KEY,
          modelName: 'InternetDocument',
          calledMethod: 'save',
          methodProperties: params,
        } as ItrfWaybillBody,
      });

      if (!createWaybill.data.success) {
        throw new Error(`createWaybill "${createWaybill.data.errors}"`);
      }
      // console.log(
      //   'createWaybill',
      //   createWaybill.data.success,
      //   '\n',
      //   createWaybill.data,
      // );

      return createWaybill.data.data[0].IntDocNumber;
    } catch (error) {
      throw new Error(error);
    }
  }

  private async getSenderAndRecipientRefs() {
    try {
      /* "Контрагенти" ==> "Завантажити список контрагентів відправників/одержувачів/третя особа" */
      const senderData: ItrfGetCounterparties = await axios({
        method: 'get',
        url: NOVAPOSHTA_URL,
        data: {
          apiKey: NOVAPOSHTA_API_KEY,
          modelName: 'Counterparty',
          calledMethod: 'getCounterparties',
          methodProperties: {
            CounterpartyProperty: 'Sender',
          },
        },
      });

      const recipientData: ItrfGetCounterparties = await axios({
        method: 'get',
        url: NOVAPOSHTA_URL,
        data: {
          apiKey: NOVAPOSHTA_API_KEY,
          modelName: 'Counterparty',
          calledMethod: 'getCounterparties',
          methodProperties: {
            CounterpartyProperty: 'Recipient',
          },
        },
      });

      if (!senderData.data.success && !recipientData.data.success) {
        throw new Error(
          `error with getSenderAndRecipientData, ${senderData.data.errors}`,
        );
      }

      return {
        senderRef: senderData.data.data[0].Ref,
        recipientRef: recipientData.data.data[0].Ref,
      };
    } catch (error) {
      throw new Error(`getSenderAndRecipientRefs ${error}`);
    }
  }

  private async getContactSender(senderRef: string) {
    try {
      let contactSender = '';

      /* "Завантажити список контактних осіб Контрагента відправника" */
      const contactsSenderData: ItrfCounterpartyContactPersons = await axios({
        method: 'post',
        url: NOVAPOSHTA_URL,
        data: {
          apiKey: NOVAPOSHTA_API_KEY,
          modelName: 'Counterparty',
          calledMethod: 'getCounterpartyContactPersons',
          methodProperties: {
            Ref: senderRef,
          },
        },
      });

      if (contactsSenderData) {
        contactSender = contactsSenderData.data.data[0].Ref;
      }

      return contactSender;
    } catch (error) {
      throw new Error(`getContactSender ${error}`);
    }
  }

  private async getContactRecipient(
    recipientRef: string,
    delivery: ItrfDeliveryInformation,
  ) {
    try {
      const phone = this.normalizePhoneNumber(delivery.phone);
      let contactRecipient: string | null = null;
      let page = 1;
      let stop = false;

      while (!stop) {
        /* 
        "Контрагенти" ==> "Завантажити список контактних осіб Контрагента"
        отримуєму {}[] контактних осіб на одній сторінці 100 контактів
        */
        const contactsRecipient: ItrfCounterpartyContactPersons = await axios({
          method: 'post',
          url: NOVAPOSHTA_URL,
          data: {
            apiKey: NOVAPOSHTA_API_KEY,
            modelName: 'Counterparty',
            calledMethod: 'getCounterpartyContactPersons',
            methodProperties: {
              Ref: recipientRef,
              Page: page.toString(),
            },
          },
        });

        const contactPerson = contactsRecipient.data.data.find(
          ({ Phones, LastName, FirstName, MiddleName }) => {
            if (
              Phones === phone &&
              LastName === delivery.lastName &&
              FirstName === delivery.firstName &&
              MiddleName === delivery.middleName
            ) {
              return true;
            }
          },
        );
        // console.log('page', page);

        /* якщо данний кліент існує використовуємо його ref з "contactPerson" */
        if (contactPerson) {
          contactRecipient = contactPerson.Ref;
          stop = true;
        }
        if (contactsRecipient.data.data.length < 100) {
          stop = true;
        }
        page += 1;
      }

      if (contactRecipient) {
        return contactRecipient;
      } else {
        /* 
        якщо ні то створюємо новий контакт ( у доках це створення нового контрагента)
        "Контрагенти" ==> "Створити Контрагента" 
        */
        const counterpartyData: ItrfCounterpartyData = await axios({
          method: 'post',
          url: NOVAPOSHTA_URL,
          data: {
            apiKey: NOVAPOSHTA_API_KEY,
            modelName: 'Counterparty',
            calledMethod: 'save',
            methodProperties: {
              FirstName: delivery.firstName,
              MiddleName: delivery.middleName || '',
              LastName: delivery.lastName,
              Phone: delivery.phone, // формат телефону '380ххххххххх',
              Email: delivery.email,
              CounterpartyType: 'PrivatePerson',
              CounterpartyProperty: 'Recipient',
            },
          },
        });

        // console.log('*** counterpartyData.data:', counterpartyData.data);
        contactRecipient =
          counterpartyData.data.data[0].ContactPerson.data[0].Ref;
      }

      return contactRecipient;
    } catch (error) {
      throw new Error(`getContactRecipient\n ${error}`);
    }
  }

  private async getAddressRecipient(
    recipientRef: string,
    delivery: ItrfDeliveryInformation,
  ) {
    try {
      let results: string;

      const counterpartyAddresses: ItrfCounterpartyAddresses = await axios({
        method: 'post',
        url: NOVAPOSHTA_URL,
        data: {
          apiKey: NOVAPOSHTA_API_KEY,
          modelName: 'Counterparty',
          calledMethod: 'getCounterpartyAddresses',
          methodProperties: {
            Ref: recipientRef,
            CounterpartyProperty: 'Recipient',
          },
        },
      });

      const address = delivery.address as ItrfAddressInfo;
      const counterpartyAddress = counterpartyAddresses.data.data.find(
        ({ Description, CityRef, StreetRef, BuildingDescription }) => {
          if (
            CityRef === address.city.ref &&
            StreetRef === address.address.street.ref &&
            BuildingDescription === address.address.houseNumber &&
            Description.includes(`кв. ${address.address.flatNumber.trim()}`) // кв. + " " + 25 ==> кв. 25
          ) {
            return true;
          }
        },
      );

      if (counterpartyAddress) {
        // console.log('counterpartyAddress', counterpartyAddress);

        results = counterpartyAddress.Ref;
      } else {
        const newCounterpartyAddress: ItrfNewCounterpartyAddress = await axios({
          method: 'post',
          url: NOVAPOSHTA_URL,
          data: {
            apiKey: NOVAPOSHTA_API_KEY,
            modelName: 'Address',
            calledMethod: 'save',
            methodProperties: {
              CounterpartyRef: recipientRef,
              StreetRef: address.address.street.ref,
              BuildingNumber: address.address.houseNumber,
              Flat: address.address.flatNumber,
              // Note: ' ',
            },
          },
        });

        results = newCounterpartyAddress.data.data[0].Ref;
      }

      return results;
    } catch (error) {
      throw new Error(`getAddressRecipient\n ${error}`);
    }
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
    return null;
  }

  private getCurrentDate() {
    const date = new Date();

    const day = date.getDate();
    const month = date.getMonth() + 1; // Months start with 0, so we add 1
    const year = date.getFullYear();

    const formattedDate = `${day < 10 ? '0' : ''}${day}.${
      month < 10 ? '0' : ''
    }${month}.${year}`;

    return formattedDate;
  }

  private calcWeight(products: ItrfProductsInformation[]) {
    const weight = products.reduce((acc: number, el) => {
      acc += el.weight / 1000; // gr to kg
      return acc;
    }, 0);

    return weight.toString();
  }
}
