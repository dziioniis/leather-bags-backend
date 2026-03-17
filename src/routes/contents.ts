import express from 'express';
const router = express.Router();

import { CtrlBanners } from '../controllers/contents/CtrlBanners';
import { CtrlFaq } from '../controllers/contents/CtrlFaq';
import { CtrlAboutUs } from '../controllers/contents/CtrlAboutUs';
import { CtrlBrewGuides } from '../controllers/contents/CtrlBrewGuides';
import { CtrlOurCoffeeShops } from '../controllers/contents/CtrlOurCoffeeShops';
import { CtrlPartners } from '../controllers/contents/CtrlPartners';

import { controllerWrapper } from '../middlewares/controllerWrapper';
import { aunthenticate } from '../middlewares/aunthenticate';

const ctrlBanners = new CtrlBanners();
const ctrlFaq = new CtrlFaq();
const ctrlAboutUs = new CtrlAboutUs();
const ctrlBrewGuides = new CtrlBrewGuides();
const ctrlOurCoffeeShops = new CtrlOurCoffeeShops();
const ctrlPartners = new CtrlPartners();

router.get('/banners', controllerWrapper(aunthenticate), (req, res, next) =>
  ctrlBanners.getBanner(req, res, next),
);

router.get('/mainBanners', controllerWrapper(aunthenticate), (req, res, next) =>
  ctrlBanners.getMainBanners(req, res, next),
);

router.get('/faq', controllerWrapper(aunthenticate), (req, res, next) =>
  ctrlFaq.getFaq(req, res, next),
);

router.get('/aboutUs', controllerWrapper(aunthenticate), (req, res, next) =>
  ctrlAboutUs.getAboutUs(req, res, next),
);

router.get('/brewGuides', controllerWrapper(aunthenticate), (req, res, next) =>
  ctrlBrewGuides.getBrewGuides(req, res, next),
);

router.get(
  '/brewGuideById',
  controllerWrapper(aunthenticate),
  (req, res, next) => ctrlBrewGuides.getBrewGuideById(req, res, next),
);

router.get('/partners', controllerWrapper(aunthenticate), (req, res, next) =>
  ctrlPartners.getPartners(req, res, next),
);

router.get(
  '/ourCoffeeShops',
  controllerWrapper(aunthenticate),
  (req, res, next) => ctrlOurCoffeeShops.getOurCoffeeShops(req, res, next),
);

export default router;
