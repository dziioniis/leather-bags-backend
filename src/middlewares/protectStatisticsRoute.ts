import { Request, Response, NextFunction } from 'express';

import { TokenService } from '../service/TokenService';

const tokenService = new TokenService();

export const protectStatisticsRoute = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const [bearer, token] = req.headers.authorization.split(' ');
    if (bearer !== 'Bearer') {
      res.status(401).send('Invalid token type');
      return;
    }

    const jwtData = tokenService.validateAccessToken(token);

    if (!jwtData) {
      res.status(401).send('Unauthorized');
      return;
    }

    if (
      jwtData.email === 'philipp@funtcoffee.com.ua' ||
      jwtData.email === 'yarovoyanatolij@gmail.com'
    ) {
      next();
    } else {
      res.status(401).send('Unauthorized');
      return;
    }
  } catch (error) {
    res.status(401).send('Invalid token');
    return;
  }
};
