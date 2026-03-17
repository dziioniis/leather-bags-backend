import express from 'express';
const router = express.Router();

import { CtrlClientOrders } from '../controllers/clients/CtrlClientOrders';
import { CtrlCustomDetails } from '../controllers/clients/CtrlCustomDetails';
import { CtrlAutocomplete } from '../controllers/clients/CtrlAutocomplete';

const ctrlClientOrders = new CtrlClientOrders()
const ctrlAutocomplete = new CtrlAutocomplete();
const ctrlCustomDetails = new CtrlCustomDetails();

router.get('/orders', (req, res, next) =>
  ctrlClientOrders.getOrders(req, res, next),
);

router.get('/autocomplete', (req, res, next) =>
  ctrlAutocomplete.getAutocompleteData(req, res, next),
);

router.post('/autocomplete', (req, res, next) =>
  ctrlAutocomplete.updateAutocompleteData(req, res, next),
);

router.post('/saveCustomDetails', (req, res, next) =>
  ctrlCustomDetails.saveCustomDetails(req, res, next),
);

export default router;
