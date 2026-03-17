import { NextFunction, Request, Response } from 'express';

import { RpsrClients } from '../../data/repositories/RpsrClients';

import { TypedDataResponse } from '../../interfaces/ItrfCtrl';
import {
    ItrfCustomDetails,
    ItrfOrderDetailsBody,
} from '../../interfaces/clients/ItrfSaveDetails';

const rpsrClients = new RpsrClients();

export class CtrlCustomDetails {
  async saveCustomDetails(req: Request, res: Response, next: NextFunction) {
    try {
      const { clientId, type, details } = req.body as ItrfOrderDetailsBody;

      const [{ customDetails }] = await rpsrClients.getCustomDetails(+clientId);

      if (!customDetails) {
        const newCustomDetails: ItrfCustomDetails = {
          [type]: details,
        };
        await this.updateCustomDetails(+clientId, newCustomDetails);
      } else {
        customDetails[type] = details;
        await this.updateCustomDetails(+clientId, customDetails);
      }

      const typedDataResponse: TypedDataResponse<string> = {
        message: `Update ${type} details successful`,
      };
      res.status(200).json({
        status: 'success',
        data: typedDataResponse,
      });
    } catch (error) {
      next(error);
    }
  }

  private async updateCustomDetails(
    clientId: number,
    customDetails: ItrfCustomDetails,
  ) {
    try {
      await rpsrClients.updateCustomDetails(clientId, customDetails);
    } catch (error) {
      throw new Error(error);
    }
  }
}
