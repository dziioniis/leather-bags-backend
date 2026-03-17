import express from 'express';
const router = express.Router();

import { CtrlAuth } from '../controllers/clients/CtrlAuth';
import { CtrlAuthGoogle } from '../controllers/clients/CtrlAuthGoogle';
import { CtrlAuthFacebook } from '../controllers/clients/CtrlAuthFacebook';
import { validation } from '../middlewares/validation';
import { joiClientSchema } from '../models/joiClientSchema';

const ctrlAuth = new CtrlAuth();
const ctrlAuthGoogle = new CtrlAuthGoogle();
const ctrlAuthFacebook = new CtrlAuthFacebook();
const validationMiddleware = validation(joiClientSchema);

router.post('/registration', validationMiddleware, (req, res, next) =>
  ctrlAuth.registration(req, res, next),
);

router.post('/login', validationMiddleware, (req, res, next) =>
  ctrlAuth.login(req, res, next),
);

router.post('/refresh', (req, res, next) => ctrlAuth.refresh(req, res, next));

router.post('/sendRestoreMail', (req, res, next) =>
  ctrlAuth.sendRestoreMail(req, res, next),
);

router.post('/restorePassword', (req, res, next) =>
  ctrlAuth.restorePassword(req, res, next),
);

router.post('/google', (req, res, next) =>
  ctrlAuthGoogle.authClientByGoogle(req, res, next),
);

router.post('/facebook', (req, res, next) =>
  ctrlAuthFacebook.authClientByFacebook(req, res, next),
);

export default router;
