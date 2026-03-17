import express from 'express';
const router = express.Router();

import { CtrlOrders } from '../controllers/orders/CtrlOrders';
import { CtrlBasket } from '../controllers/orders/CtrlBasket';
import { CtrlWebhook } from '../controllers/CtrlWebhook';
import { CtrlNovaposhta } from '../controllers/orders/CtrlNovaposhta';
import { CtrlInvoice } from '../controllers/orders/CtrlInvoice';

import { validation } from '../middlewares/validation';
import { bodySchema } from '../models/joiСonfirmOrderSchema';

const validationConfirmOrderBody = validation(bodySchema);

const ctrlOrders = new CtrlOrders();
const ctrlBasket = new CtrlBasket();
const ctrlWebhook = new CtrlWebhook();
const ctrlNovaposhta = new CtrlNovaposhta();
const ctrlInvoice = new CtrlInvoice();

router.get('/status', (req, res, next) =>
  ctrlOrders.getPaymentStatus(req, res, next),
);

router.post('/confirmOrder', (req, res, next) =>
  ctrlOrders.confirmOrder(req, res, next),
);

router.get('/novaposhta', (req, res, next) =>
  ctrlNovaposhta.getWaybillNumber(req, res, next),
);

router.get('/getInvoice', (req, res, next) =>
  ctrlInvoice.getInvoice(req, res, next),
);

router.get('/basket', (req, res, next) => ctrlBasket.getBasket(req, res, next));
router.post('/basket', (req, res, next) =>
  ctrlBasket.updateBasket(req, res, next),
);
router.post('/updateDataInBasket', (req, res, next) =>
  ctrlBasket.updateDataInBasket(req, res, next),
);

export default router;
