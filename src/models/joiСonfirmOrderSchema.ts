import Joi, { Schema } from 'joi';

const addressInfoSchema: Schema = Joi.object().keys({
  country: Joi.string().optional(),
  city: Joi.object()
    .keys({
      name: Joi.string().required(),
      ref: Joi.string().required(),
    })
    .optional(),
  area: Joi.object()
    .keys({
      name: Joi.string().required(),
      ref: Joi.string().required(),
    })
    .optional(),
  department: Joi.object()
    .keys({
      name: Joi.string().required(),
      ref: Joi.string().required(),
      warehouseIndex: Joi.string().required(),
      warehouseId: Joi.string().required(),
    })
    .optional(),
  address: Joi.alternatives()
    .try(
      Joi.object().keys({
        street: Joi.object()
          .keys({
            name: Joi.string().required(),
            ref: Joi.string().required(),
          })
          .required(),
        houseNumber: Joi.string().required(),
        flatNumber: Joi.string().allow('').optional(),
      }),
      Joi.string(),
    )
    .optional(),
});

const deliveryInfoSchema: Schema = Joi.object({
  firstName: Joi.string().required(),
  lastName: Joi.string().required(),
  middleName: Joi.string().allow(null).optional(),
  phone: Joi.string().required(),
  email: Joi.string().required(),
  address: Joi.alternatives().try(addressInfoSchema, Joi.string()).required(),
  notes: Joi.string().allow('').optional(),
});

const productsInfoSchema: Schema = Joi.object()
  .keys({
    id: Joi.alternatives()
      .try(Joi.string(), Joi.number(), Joi.valid(''))
      .required(),
    name: Joi.string().required(),
    price: Joi.string().required(),
    discount: Joi.number().allow(null).optional(),
    promoCode: Joi.string().allow(null).optional(),
    quantity: Joi.alternatives().try(Joi.string(), Joi.number()).required(),
    details: Joi.string().allow('').optional(),
    weight: Joi.number().required(),
    type: Joi.string()
      .valid('coffee', 'accessory', 'merch', 'black_fox')
      .required(),
    stockQuantity: Joi.number().optional(),
    sizeAndQuantity: Joi.object()
      .pattern(Joi.string(), Joi.number())
      .optional(),
    image: Joi.string().allow(null).optional(),
    drinks: Joi.array().items(Joi.link('#productsInfoSchema')).optional(),
  })
  .id('productsInfoSchema')
  .unknown(true);

export const bodySchema: Schema = Joi.object({
  amount: Joi.string().required(),
  deliveryInformation: deliveryInfoSchema.required(),
  productsInformation: Joi.array().items(productsInfoSchema).required(),
  clientId: Joi.number().allow(null).optional(),
  paymentMethod: Joi.string().valid('', 'mono').required(),
});
