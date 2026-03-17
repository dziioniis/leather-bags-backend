export type ItrfFaq = {
  question: ItrfQuestion[];
  contact: string;
};

export type ItrfQuestion = {
  id: number;
  sort?: number;
  title: string;
  text: string;
  questionNumber?: number;
};
