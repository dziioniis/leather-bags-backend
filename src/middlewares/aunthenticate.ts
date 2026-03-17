import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { RpsrClients } from '../data/repositories/RpsrClients';

const rpsrClients = new RpsrClients();

export const aunthenticate = async (
  req: Request,
  _: Response,
  next: NextFunction,
) => {
  try {
    const [bearer, token] = req.headers.authorization.split(' ');
    if (bearer !== 'Bearer') {
      req.body.auth = false;
      next();
    }

    // const user = await rpsrClients.getClientByToken(token);
    // if (user.length === 0) {
    //   req.body.auth = false;
    //   next();
    // }

    const { SEKRET_KEY } = process.env;
    jwt.verify(token, SEKRET_KEY) as JwtPayload; // throw error if not verifi

    req.body.auth = true;
    next();
  } catch (error) {
    req.body.auth = false;
    next();
  }
};
