import express from 'express';
const router = express.Router();

import { CtrlPopups } from '../controllers/information/CtrlPopups';
import { CtrlClientOrders } from '../controllers/clients/CtrlClientOrders';

const ctrlPopups = new CtrlPopups();
const ctrlClientOrders = new CtrlClientOrders();

router.get('/', (req, res, next) => ctrlPopups.getPopupInfo(req, res, next));

router.get('/latestOrder', (req, res, next) =>
  ctrlClientOrders.getLatestOrder(req, res, next),
);

export default router;
