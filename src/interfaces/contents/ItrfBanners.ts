export type ItrfBannersQuery = {
  type: ImgType;
  width: ImgWidth;
};

export type ImgType =
  | 'main'
  | 'coffee'
  | 'accessory'
  | 'blackFox'
  | 'merch'
  | 'FuntCoffee'
  | 'TBB'
  | 'Pusk'
  | 'BrewBag'
  | 'CoffeeCaps'
  | 'ExtraLot';

export type ItrfBanner = {
  id: number;
  mobile: string;
  tablet: string;
  laptop: string;
  bigLaptop: string;
  type: ImgType;
};

export type ItrfBannerResults = {
  [banner: string]: ItrfBanner;
};

export type ImgWidth = 'mobile' | 'tablet' | 'laptop' | 'bigLaptop';
