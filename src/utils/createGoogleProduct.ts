import { content_v2_1 } from 'googleapis';
import { ProductWithDetails } from '../interfaces/products/ItrfDetails';
import { addDays, format } from 'date-fns';

export const createProductsForGoogleFeed = (
  product: ProductWithDetails,
): content_v2_1.Schema$Product[] | content_v2_1.Schema$Product => {
  const {
    type,
    id,
    name,
    price,
    stockQuantity,
    image,
    weight,
    discountPrice,
  } = product;
  let newProduct: content_v2_1.Schema$Product = {
    id: id.toString(),
    offerId: id.toString(),
    title: name,
    link: `https://funt.coffee/product/${id}`,
    mobileLink: `https://funt.coffee/product/${id}`,
    imageLink: `${process.env.DIRECTUS_URL}assets/${image}.jpeg`,
    contentLanguage: 'uk',
    targetCountry: 'UA',
    channel: 'online',
    availability: stockQuantity <= 0 ? 'out of stock' : 'in stock',
    price: {
      currency: 'UAH',
      value: price,
    },
    salePrice: {
      currency: 'UAH',
      value: discountPrice ? discountPrice : price,
    },
    productWeight: {
      unit: 'g',
      value: weight,
    },
    adult: false,
    expirationDate: format(
      addDays(new Date(), 30),
      "yyyy-MM-dd'T'HH:mmXXXXX",
    ),
  };
  switch (type) {
    case 'coffee':
      newProduct.description = product.description
        ? createDescription(product.description)
        : null;
      newProduct.productTypes = [`Кава`];
      newProduct.googleProductCategory = '1868';
      newProduct.brand = product.brand;
      return newProduct;
    case 'accessory':
      newProduct.description = product.description
        ? createDescription(product.description)
        : null;
      newProduct.productTypes = [
        'Аксесуари для заварювання кави',
        'Кавове обладнання',
        'Кавові інструменти',
      ];
      newProduct.googleProductCategory = '632';
      newProduct.brand = product.brand;
      return newProduct;
    case 'merch':
      const merchBrand = 'Funt Coffee';
      const { sizeAndQuantity } = product;
      newProduct.description = product.descriptionHeader
        ? createDescription(product.descriptionHeader)
        : null;
      newProduct.brand = merchBrand;
      newProduct.gender = 'unisex';
      newProduct.productTypes = ['Одяг і аксесуари'];
      if (sizeAndQuantity) {
        const sizes = Object.keys(sizeAndQuantity);
        const products = sizes.map(size => {
          let product = structuredClone(newProduct);
          product.id = `${id}:${size}`;
          product.offerId = `${id}:${size}`;
          product.sizes = [size];
          product.googleProductCategory = '1604';
          product.itemGroupId = id.toString();
          return product;
        });
        return products;
      }
      newProduct.googleProductCategory = '166';
      return newProduct;
    case 'black_fox':
      const blackFoxBrand = 'Black Fox';
      newProduct.brand = blackFoxBrand;
      newProduct.description = product.description
        ? createDescription(product.description)
        : null;
      newProduct.productTypes = [`Напої`];
      newProduct.googleProductCategory = '412';
      newProduct.title = `Напій ${name} `;
      return newProduct;
    default:
      throw new Error(`Incorrect type`);
  }
};

const createDescription = (description: string) => {
  const imageLinkPattern = /!\[\]\((https?:\/\/[^\s]+)\)/g;
  return description.replace(imageLinkPattern, '');
};
