import { NextFunction, Request, Response } from 'express';

import { RpsrClients } from '../../data/repositories/RpsrClients';
import { NovaposhtaChekAddress } from '../../service/novaposhta/NovaposhtaChekAddress';

import { TypedDataResponse } from '../../interfaces/ItrfCtrl';
import { ItrfAutocompleteData } from '../../interfaces/clients/ItrfAutocomplete';
import { ItrfAddressInfo } from '../../interfaces/orders/ItrfOrder';

const rpsrClients = new RpsrClients();
const novaposhtaChekAddress = new NovaposhtaChekAddress();

export class CtrlAutocomplete {
  async getAutocompleteData(req: Request, res: Response, next: NextFunction) {
    try {
      const { clientId } = req.query;
      const [{ autocompleteData }] = await rpsrClients.getAutocompleteData(
        +clientId,
      );

      if (
        typeof autocompleteData?.address !== 'string' &&
        autocompleteData?.address?.city &&
        !autocompleteData?.address?.city?.ref
      ) {
        autocompleteData.address = null;
      }

      if (
        typeof autocompleteData?.address !== 'string' &&
        autocompleteData?.address?.city &&
        autocompleteData?.address?.city?.ref
      ) {
        autocompleteData.address = await this.chekRefNovaposhta(
          autocompleteData.address,
        );
      }

      const typedDataResponse: TypedDataResponse<ItrfAutocompleteData> = {
        results: autocompleteData,
      };
      res.status(200).json({
        status: 'success',
        data: typedDataResponse,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateAutocompleteData(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const {
        clientId,
        firstName,
        lastName,
        phone,
        middleName = null,
        address = null,
      } = req.body;

      const [{ autocompleteData: oldAutocompleteData }] =
        await rpsrClients.getAutocompleteData(+clientId);

      const newAutocompleteData: ItrfAutocompleteData = {
        firstName,
        lastName,
        middleName,
        phone,
        address,
      };

      let combineAutocompleteData: ItrfAutocompleteData = newAutocompleteData;
      if (oldAutocompleteData) {
        combineAutocompleteData = {
          ...oldAutocompleteData,
          ...newAutocompleteData,
        };

        if (
          typeof oldAutocompleteData.address !== 'string' &&
          typeof newAutocompleteData.address !== 'string'
        ) {
          combineAutocompleteData.address = {
            ...oldAutocompleteData.address,
            ...newAutocompleteData.address,
          };
        }

        if (
          typeof newAutocompleteData.address === 'string' &&
          typeof oldAutocompleteData.address !== 'string'
        ) {
          combineAutocompleteData.address = oldAutocompleteData.address;
        }
      }

      await rpsrClients.updateAutocompleteData(
        clientId,
        combineAutocompleteData,
      );

      const typedDataResponse: TypedDataResponse<string> = {
        message: `Updated autocompleteData successful`,
      };
      res.status(200).json({
        status: 'success',
        data: typedDataResponse,
      });
    } catch (error) {
      next(error);
    }
  }

  private async chekRefNovaposhta(
    address: ItrfAddressInfo,
  ): Promise<ItrfAddressInfo> {
    try {
      const newAddress: ItrfAddressInfo = JSON.parse(JSON.stringify(address));

      // const area = await novaposhtaChekAddress.getAreas(address.area.ref);
      // if (!area) {
      //   return null;
      // } else {
      //   newAddress.area = address.area;
      // }

      const city = await novaposhtaChekAddress.getCities(
        address?.city?.ref,
        address?.city?.mainDescription || null,
      );
      if (!city.name) {
        return null;
      } else {
        newAddress.city.name = city.name;
        newAddress.city.mainDescription = city.mainDescription;
      }

      if (address?.department?.ref) {
        const { ref, warehouseId } = address.department;

        const department = await novaposhtaChekAddress.getWarehouses(
          newAddress.city.ref,
          warehouseId,
          ref,
        );

        if (!department.name) {
          delete newAddress.department;
        } else {
          newAddress.department.name = department.name;
        }
      }

      if (address?.address?.street?.ref) {
        const { ref, name } = address.address.street;

        const street = await novaposhtaChekAddress.getStreet(
          newAddress.city.ref,
          name,
          ref,
        );

        if (!street.name) {
          delete newAddress.address;
        } else {
          newAddress.address.street.name = street.name;
        }
      }

      return newAddress;
    } catch (error) {
      throw new Error(`chekRefNovaposhta: ${error}`);
    }
  }
}
