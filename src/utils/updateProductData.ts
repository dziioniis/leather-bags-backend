import { RpsrProducts } from '../data/repositories/products/RpsrProducts';
import { RpsrDetails } from '../data/repositories/products/RpsrDetails';

import { ItrfProductsInformation } from '../interfaces/orders/ItrfOrder';
import { RpsrBlackFox } from '../data/repositories/information/RpsrBlackFox';

const rpsrProducts = new RpsrProducts();
const rpsrDetails = new RpsrDetails();
const rpsrBlackFox = new RpsrBlackFox();

const { DIRECTUS_URL } = process.env;

export interface IBlackFoxData {
  title: string;
  description: string;
  quantityDrinks: number;
}

async function processBlackFoxProduct(
  product: ItrfProductsInformation,
  blackFoxData: IBlackFoxData,
  ukrLang: boolean,
): Promise<ItrfProductsInformation> {
  // перевіряємо кількість напоїв у замовленні з кількістю напоїв у Блек Фоксі
  const quantityDrinks = product.drinks.reduce((drinks, el) => {
    drinks += Math.ceil(Math.abs(+el.quantity));
    return drinks;
  }, 0);

  if (quantityDrinks !== +blackFoxData.quantityDrinks) {
    return null;
  }

  const updatedDrinks = await updateProductData(product.drinks, ukrLang);
  const { price, weight } = updatedDrinks.reduce(
    (acc, el) => {
      acc.price +=
        +el.price.replace(',', '.') * Math.ceil(Math.abs(+el.quantity));
      acc.weight += +el.weight * Math.ceil(Math.abs(+el.quantity));
      return acc;
    },
    { price: 0.0, weight: 0 },
  );

  // після перевірки напоїв, можливо змінилась їх кількість, тому перевіряємо знову
  const updatedQuantityDrinks = updatedDrinks.reduce((drinks, el) => {
    drinks += Math.ceil(Math.abs(+el.quantity));
    return drinks;
  }, 0);

  if (updatedQuantityDrinks !== +blackFoxData.quantityDrinks) {
    return null;
  }

  return {
    ...product,
    drinks: updatedDrinks,
    price: price.toString(),
    quantity: Math.ceil(Math.abs(+product.quantity)).toString(),
    weight,
  };
}

async function processRegularProduct(
  product: ItrfProductsInformation,
  ukrLang: boolean,
): Promise<ItrfProductsInformation> {
  const [productByDb] = await rpsrProducts.getProductById(+product.id, ukrLang);

  if (!productByDb) {
    return null;
  }

  if (product.type === 'merch') {
    const [data] = await rpsrDetails.getSizeAndQuantityMerchById(+product.id);
    if (data?.sizeAndQuantity) {
      product.sizeAndQuantity = data.sizeAndQuantity;
    }
  }

  return {
    ...product,
    name: productByDb.name,
    price: productByDb.discountPrice || productByDb.price,
    quantity: Math.ceil(Math.abs(+product.quantity)).toString(),
    weight: productByDb.weight,
    stockQuantity: productByDb.stockQuantity,
    participateInPromotion: productByDb.participateInPromotion,
    image:
      product.id && product.image
        ? `${DIRECTUS_URL}assets/${productByDb.image}?format=webp`
        : null,
    freeShipping: ukrLang
      ? productByDb.freeShipping
      : false /* for delivery abroad, always "false" */,
  };
}

async function updateProductData(
  products: ItrfProductsInformation[],
  ukrLang: boolean,
) {
  const [blackFoxData] = await rpsrBlackFox.getBlackFoxDescription(ukrLang);
  const updatedProducts: ItrfProductsInformation[] = [];

  for (const product of products) {
    if (+product.quantity === 0) {
      continue;
    }

    let updatedProduct: ItrfProductsInformation | null = null;

    if (!product.id && product.name === 'Black Fox') {
      updatedProduct = await processBlackFoxProduct(
        product,
        blackFoxData,
        ukrLang,
      );
    } else {
      updatedProduct = await processRegularProduct(product, ukrLang);
    }

    if (updatedProduct) {
      updatedProducts.push(updatedProduct);
    }
  }

  return updatedProducts;
}

export default updateProductData;
