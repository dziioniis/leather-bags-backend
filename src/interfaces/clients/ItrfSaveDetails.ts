import { ItrfProductType } from '../products/ItrfProducts';

export type ItrfOrderDetailsBody = {
  clientId: string;
  type: ItrfProductType;
  details: {
    [key: string]: any;
  };
};

export type ItrfCustomDetails = {
  [type: string]: {
    [key: string]: any;
  };
};
