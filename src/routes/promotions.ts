import express from 'express';
const router = express.Router();

import { CtrlPromotions } from '../controllers/promotions/CtrlPromotions';

const ctrlPromotions = new CtrlPromotions();

router.get('/discountRules', (req, res, next) =>
  ctrlPromotions.getDiscountRules(req, res, next),
);
router.get('/promoCode', (req, res, next) =>
  ctrlPromotions.getPromoCode(req, res, next),
);

export default router;
