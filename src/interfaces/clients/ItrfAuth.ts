export type ItrfUserInfoDataGoogle = {
  id: string;
  email: string;
  verified_email: boolean;
  name: string;
  given_name: string;
  family_name: string;
  picture: string;
  locale: string;
};

export type ItrfUserInfoDataFacebook = {
  id: string;
  email: string;
};

export type ItrfAuthBody = {
  email: string;
  password: string | number;
  refresh?: boolean;
};
