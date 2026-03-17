import express from 'express';
const router = express.Router();

import { CtrlContacts } from '../controllers/information/CtrlContacts';
import { CtrlLocalization } from '../controllers/information/CtrlLocalization';
import { CtrlPaymentSetting } from '../controllers/information/CtrlPaymentSetting';
import { CtrlPolicyInfo } from '../controllers/information/CtrlPolicyInfo';

const ctrlContacts = new CtrlContacts();
const ctrlPaymentSetting = new CtrlPaymentSetting();
const ctrlLocalization = new CtrlLocalization();
const ctrlPolicyInfo = new CtrlPolicyInfo();

router.get('/contacts', (req, res, next) =>
  ctrlContacts.getContacts(req, res, next),
);

router.get('/cashOnDelivery', (req, res, next) =>
  ctrlPaymentSetting.getCashOnDelivery(req, res, next),
);

router.get('/dollarRate', (req, res, next) =>
  ctrlPaymentSetting.getDollarRate(req, res, next),
);

router.get('/localization', (req, res, next) =>
  ctrlLocalization.getLocalization(req, res, next),
);

router.get('/policy-info', (req, res, next) =>
  ctrlPolicyInfo.getPolicyInfo(req, res, next),
);

export default router;
