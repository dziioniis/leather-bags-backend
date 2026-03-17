export type ItrfOurCoffeeShop = {
  [city: string]: CoffeeShop[];
};

export type CoffeeShop = {
  id: number;
  name: string;
  address: string;
  logo: string;
  image: string;
  city: string;
};
