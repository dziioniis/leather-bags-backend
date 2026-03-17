import express from 'express';
const router = express.Router();

import { CtrlProducts } from '../controllers/products/CtrlProducts';
import { CtrlDetails } from '../controllers/products/CtrlDetails';

import { controllerWrapper } from '../middlewares/controllerWrapper';
import { aunthenticate } from '../middlewares/aunthenticate';

const ctrlProducts = new CtrlProducts();
const ctrlDetails = new CtrlDetails();

router.get('/', controllerWrapper(aunthenticate), (req, res, next) =>
  ctrlProducts.getProducts(req, res, next),
);

router.get('/names', controllerWrapper(aunthenticate), (req, res, next) =>
  ctrlProducts.searchNames(req, res, next),
);

router.get('/details', controllerWrapper(aunthenticate), (req, res, next) =>
  ctrlDetails.getDetails(req, res, next),
);

router.get(
  '/coffeeByBrand',
  controllerWrapper(aunthenticate),
  (req, res, next) => ctrlProducts.getProductsByBrand(req, res, next),
);

router.get('/proposeProducts', (req, res, next) =>
  ctrlProducts.getProposeProducts(req, res, next),
);

export default router;
