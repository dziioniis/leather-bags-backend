import { Request, Response, NextFunction } from 'express';

export const validation = schema => {
  const validFunc = (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        message: error.message,
      });
    }
    next();
  };

  return validFunc;
};
