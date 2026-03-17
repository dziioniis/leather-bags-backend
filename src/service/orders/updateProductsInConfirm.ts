import { ItrfProductsInformation } from '../../interfaces/orders/ItrfOrder';
import updateProductData from '../../utils/updateProductData';

import { RpsrPromotionRules } from '../../data/repositories/promotions/RpsrPromotionRules';
import { RpsrPromoCodes } from '../../data/repositories/promotions/RpsrPromoCodes';

const rpsrPromotionRules = new RpsrPromotionRules();
const rpsrPromoCodes = new RpsrPromoCodes();

export async function updateProductsInConfirm(
  productsInformation: ItrfProductsInformation[],
  ukrLang: boolean,
  promoCode: string,
) {
  let updatedProductsData: ItrfProductsInformation[] = await updateProductData(
    productsInformation,
    ukrLang,
  );

  const [discountRulesData] = await rpsrPromotionRules.getDiscountRules();
  const discountedItems = getDiscountedItemsCount(updatedProductsData);

  let discount = 0;
  if (discountRulesData?.discountRules) {
    if (discountedItems >= discountRulesData.discountRules.level2_limit) {
      discount = discountRulesData.discountRules.level2_discount;
    } else if (
      discountedItems >= discountRulesData.discountRules.level1_limit
    ) {
      discount = discountRulesData.discountRules.level1_discount;
    }
  }

  let promoCodeDiscount: number = 0;
  if (promoCode) {
    const promoCodeData = await rpsrPromoCodes.getCode(promoCode);
    if (promoCodeData.length > 0) {
      promoCodeDiscount = promoCodeData[0].discount;
    }
  }

  const appliedDiscountToProducts = updatedProductsData.map(el => {
    el.discount = '';
    el.promoCode = '';
    if (el.participateInPromotion) {
      if (discount >= promoCodeDiscount) {
        el.discount = discount.toString();
      }
      if (promoCodeDiscount >= discount) {
        el.discount = promoCodeDiscount.toString();
        el.promoCode = promoCode;
      }
    }
    if (!el.participateInPromotion && promoCodeDiscount > 0) {
      el.discount = promoCodeDiscount.toString();
      el.promoCode = promoCode;
    }
    return el;
  });

  const totalSum = calculateTotalSum(appliedDiscountToProducts).toFixed(2);
  return { totalSum, productsInformation: appliedDiscountToProducts };
}

function getDiscountedItemsCount(cart: ItrfProductsInformation[]) {
  if (cart.length === 0) {
    return 0;
  }
  const count = cart.reduce((acc, cartItem) => {
    if (cartItem.participateInPromotion) {
      acc += +cartItem.quantity;
    }

    return acc;
  }, 0);

  return count;
}

function calculateTotalSum(cart: ItrfProductsInformation[]) {
  const totalSum = cart.reduce((acc, el) => {
    const price = el.discount
      ? (+el.price * (100 - +el.discount)) / 100
      : +el.price;
    acc += price * +el.quantity;

    return acc;
  }, 0);

  return totalSum;
}
