export type ItrfBrewGuides = {
  classic: {
    id: number;
    link: string;
  }[];
  alternative: {
    id: number;
    link: string;
  }[];
};

export type ItrfBrewGuideById = {
  id: number;
  type: string;
  link: string;
  status: string;
};
