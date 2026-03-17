import { ItrfAddressInfo } from '../orders/ItrfOrder';

export type ItrfAutocompleteData = {
  firstName: string;
  lastName: string;
  middleName: string | null;
  phone: string;
  address?: ItrfAddressInfo | string | null;
};
