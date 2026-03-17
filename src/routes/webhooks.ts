import express from 'express';
const router = express.Router();

import { CtrlWebhook } from '../controllers/CtrlWebhook';

const ctrlWebhook = new CtrlWebhook();

router.post('/orderDone', (req, res, next) =>
  ctrlWebhook.sendMessageOrderDone(req, res, next),
);

router.post('/orderInProcessing', (req, res, next) =>
  ctrlWebhook.sendMessageOrderInProcessing(req, res, next),
);

router.post(
  '/callback',
  express.urlencoded({ extended: true }),
  (req, res, next) => ctrlWebhook.callbackFromMonoBank(req, res, next),
);

router.post(
  '/mono/checkout',
  express.urlencoded({ extended: true }),
  (req, res, next) => ctrlWebhook.callbackFromMonoCheckout(req, res, next),
);
router.post('/google/product', (req, res, next) =>
  ctrlWebhook.productCallbackFromDirectus(req, res, next),
);
router.post('/google/product/details', (req, res, next) =>
  ctrlWebhook.productDetailsCallbackFromDirectus(req, res, next),
);
export default router;
