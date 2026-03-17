import express from 'express';
const router = express.Router();
import { Request, Response, NextFunction } from 'express';

import { CtrlStatistics } from '../controllers/CtrlStatistics';
import { protectStatisticsRoute } from '../middlewares/protectStatisticsRoute';

const ctrlStatistics = new CtrlStatistics();

router.get('/orders', protectStatisticsRoute, (req, res, next) =>
  ctrlStatistics.getOrdersForStatistics(req, res, next),
);

router.get('/clients', protectStatisticsRoute, (req, res, next) =>
  ctrlStatistics.getClientsForStatistics(req, res, next),
);

router.get('/general', protectStatisticsRoute, (req, res, next) =>
  ctrlStatistics.getGeneralData(req, res, next),
);

router.get('/productsByCategory', protectStatisticsRoute, (req, res, next) =>
  ctrlStatistics.getProductsByCategory(req, res, next),
);

router.get(
  '/products/:category',
  protectStatisticsRoute,
  (
    req: Request<{ category: string }, {}, {}, Record<string, any>>,
    res: Response,
    next: NextFunction,
  ) => ctrlStatistics.getProductsInCategory(req, res, next),
);

router.get("/promoCodes", protectStatisticsRoute, (
  req: Request<{ category: string }, {}, {}, Record<string, any>>,
  res: Response,
  next: NextFunction,
) => ctrlStatistics.getPromoCodes(req, res, next))
export default router;
