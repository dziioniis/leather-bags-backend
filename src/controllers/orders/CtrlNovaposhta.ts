import { NextFunction, Request, Response } from 'express';

import { NovaposhtaService } from '../../service/novaposhta/NovaposhtaService';

import { RpsrOrders } from '../../data/repositories/RpsrOrders';

import { TypedDataResponse } from '../../interfaces/ItrfCtrl';

const novaposhtaService = new NovaposhtaService();
const rpsrOrders = new RpsrOrders();

export class CtrlNovaposhta {
  async getWaybillNumber(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.query;
      let results: string = 'WayBill not created';

      const [{ paymentId, delivery, products, cost }] =
        await rpsrOrders.getDataForNovaposhtaById(+id);

      if (typeof delivery.address === 'string') {
        // self-delivery
        results = 'Failed to create WayBill';
      } else if (
        delivery.address?.department?.ref &&
        delivery.address?.department?.name.toLowerCase().includes('поштомат')
      ) {
        // Delivery of the parcel to the mailbox
        const waybillNumber = await novaposhtaService.createWaybillToMailbox(
          paymentId,
          delivery,
          products,
          cost,
        );
        await rpsrOrders.updateWaybillNumber(+id, waybillNumber);
        results = waybillNumber;
      } else if (delivery.address?.department?.ref) {
        // Warehouse delivery
        const waybillNumber = await novaposhtaService.createWaybillToWarehouse(
          paymentId,
          delivery,
          products,
          cost,
        );
        await rpsrOrders.updateWaybillNumber(+id, waybillNumber);
        results = waybillNumber;
      } else if (delivery.address.address?.street?.ref) {
        // Doors delivery
        const waybillNumber = await novaposhtaService.createWaybillToDoors(
          paymentId,
          delivery,
          products,
          cost,
        );
        await rpsrOrders.updateWaybillNumber(+id, waybillNumber);
        results = waybillNumber;
      }

      const typedDataResponse: TypedDataResponse<any> = {
        results,
      };
      res.status(200).json({
        status: 'success',
        data: typedDataResponse,
      });
    } catch (error) {
      next(error);
    }
  }
}
