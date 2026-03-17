import { NextFunction, Request, Response } from 'express';

import { RpsrFaq } from '../../data/repositories/contents/RpsrFaq';

import { ItrfFaq, ItrfQuestion } from '../../interfaces/contents/ItrfFaq';
import { TypedDataResponse } from '../../interfaces/ItrfCtrl';

const faq = new RpsrFaq();

export class CtrlFaq {
  async getFaq(req: Request, res: Response, next: NextFunction) {
    try {
      const ukrLang = /^(true|1)$/i.test(req.query.ukrLang as string); // true = 1 | true | True | TRUE
      const data = await faq.getFaq(ukrLang);

      const results: ItrfFaq = data.reduce(
        (acc, el) => {
          if (el.type === 'question' && el.text) {
            acc.question.push({
              id: el.id,
              sort: el.sort,
              title: el.title,
              text: el.text,
            });
          } else if (el.type === 'contact' && el.text) {
            acc.contact = el.text;
          }

          return acc;
        },
        { question: [], contact: '' },
      );
      const copySortQuestion: ItrfQuestion[] = JSON.parse(
        JSON.stringify(results.question),
      ).sort(({ sort: a }, { sort: b }) => a - b);

      const questionWithNumber = copySortQuestion.reduce(
        (acc: ItrfQuestion[], el, i) => {
          acc.push({
            id: el.id,
            questionNumber: i + 1,
            title: el.title,
            text: el.text,
          });
          return acc;
        },
        [],
      );

      results.question = questionWithNumber;

      const typedDataResponse: TypedDataResponse<ItrfFaq> = {
        results,
      };
      res.status(200).json({
        status: 'success',
        auth: req.body.auth,
        data: typedDataResponse,
      });
    } catch (error) {
      next(error);
    }
  }
}
