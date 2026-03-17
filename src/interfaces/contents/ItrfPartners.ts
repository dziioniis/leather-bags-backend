export type ItrfPartners = {
  [city: string]: Partner;
};

export type Partner = {
  id: number;
  city: string;
  name: string;
  address: string;
  logo: string;
};
