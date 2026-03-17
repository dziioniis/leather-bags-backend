import axios from 'axios';
import {
  ICitiesResponse,
  IWarehousesResponse,
  IStreetResponse,
  ISearchSettlementsResponse,
} from '../../interfaces/novaposhta/ICheckRefs';

const { NOVAPOSHTA_URL, NOVAPOSHTA_API_KEY } = process.env;

interface IResult {
  name: null | string;
}
interface IResultCity {
  name: null | string;
  mainDescription: null | string;
}

export class NovaposhtaChekAddress {
  async getAreas(refArea: string) {
    try {
      const requestData = {
        apiKey: NOVAPOSHTA_API_KEY,
        modelName: 'Address',
        calledMethod: 'getAreas',
        methodProperties: {},
      };

      const { data } = await axios({
        method: 'post',
        url: NOVAPOSHTA_URL,
        data: requestData,
      });

      const result = data.data.reduce((acc: boolean, el) => {
        if (el.Ref === refArea) {
          acc = true;
        }

        return acc;
      }, false) as boolean;

      return result;
    } catch (error) {
      throw new Error(`getAreas: ${error}`);
    }
  }

  async getCities(cityRef: string, mainDescription: string | null) {
    try {
      let shortCityName = mainDescription;

      if (!shortCityName) {
        const requestData = {
          apiKey: NOVAPOSHTA_API_KEY,
          modelName: 'Address',
          calledMethod: 'getCities',
          methodProperties: {
            Ref: cityRef,
          },
        };

        const res = await axios({
          method: 'post',
          url: NOVAPOSHTA_URL,
          data: requestData,
        });
        const resData: ICitiesResponse = res.data;

        const result = resData.data.reduce((acc: string, el) => {
          if (el.Ref === cityRef) {
            acc = el.Description;
          }

          return acc;
        }, ``);
        // result = 'Гребінка (Полтавська обл.)' but "shortCityName" should be 'Гребінка'
        const cityName = result.split(' ')[0];

        shortCityName = cityName;
      }

      const requestSettlementsData = {
        apiKey: NOVAPOSHTA_API_KEY,
        modelName: 'Address',
        calledMethod: 'searchSettlements',
        methodProperties: {
          CityName: shortCityName,
          Limit: 500,
          Page: 1,
        },
      };

      const resSettlements = await axios({
        method: 'post',
        url: NOVAPOSHTA_URL,
        data: requestSettlementsData,
      });
      const resSettlementsData: ISearchSettlementsResponse =
        resSettlements.data;

      const result = resSettlementsData.data.reduce(
        (cityData: IResultCity, el) => {
          const foundAddress = el.Addresses.find(
            item => item.DeliveryCity === cityRef,
          );

          if (foundAddress) {
            cityData.name = foundAddress.Present;
            cityData.mainDescription = foundAddress.MainDescription;
          }

          return cityData;
        },
        { name: null, mainDescription: null },
      );

      return result;
    } catch (error) {
      throw new Error(`getCities: ${error}`);
    }
  }

  async getWarehouses(
    cityRef: string,
    warehouseId: string,
    departmentRef: string,
  ) {
    try {
      const requestData = {
        apiKey: NOVAPOSHTA_API_KEY,
        modelName: 'Address',
        calledMethod: 'getWarehouses',
        methodProperties: {
          CityRef: cityRef,
          WarehouseId: warehouseId,
        },
      };

      const res = await axios({
        method: 'post',
        url: NOVAPOSHTA_URL,
        data: requestData,
      });
      const resData: IWarehousesResponse = res.data;

      const result = resData.data.reduce(
        (acc: IResult, el) => {
          if (el.Ref === departmentRef) {
            acc.name = el.Description;
          }

          return acc;
        },
        { name: null },
      );

      return result;
    } catch (error) {
      throw new Error(`getWarehouses: ${error}`);
    }
  }

  async getStreet(cityRef: string, street: string, streetRef: string) {
    try {
      const normalizeStreet = street.split(' ').slice(1).join(' ');
      const requestData = {
        apiKey: NOVAPOSHTA_API_KEY,
        modelName: 'Address',
        calledMethod: 'getStreet',
        methodProperties: {
          CityRef: cityRef,
          FindByString: normalizeStreet,
        },
      };

      const res = await axios({
        method: 'post',
        url: NOVAPOSHTA_URL,
        data: requestData,
      });
      const resData: IStreetResponse = res.data;

      const result = resData.data.reduce(
        (acc: IResult, el) => {
          if (el.Ref === streetRef) {
            acc.name = el.StreetsType + ' ' + el.Description;
          }

          return acc;
        },
        { name: null },
      );

      return result;
    } catch (error) {
      throw new Error(`getStreet: ${error}`);
    }
  }
}
