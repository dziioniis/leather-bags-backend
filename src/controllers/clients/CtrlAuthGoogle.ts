import axios from 'axios';
import { NextFunction, Request, Response } from 'express';
import { BadRequest } from 'http-errors';

import { RpsrClients } from '../../data/repositories/RpsrClients';
import { TokenService } from '../../service/TokenService';

import { ItrfUserInfoDataGoogle } from '../../interfaces/clients/ItrfAuth';
import { TypedDataResponse } from '../../interfaces/ItrfCtrl';

const clients = new RpsrClients();
const tokenService = new TokenService();

export class CtrlAuthGoogle {
  async authClientByGoogle(req: Request, res: Response, next: NextFunction) {
    try {
      const { token } = req.body;
      if (!token) {
        throw new BadRequest('token not found');
      }
      const userInfo = await axios.get(
        'https://www.googleapis.com/userinfo/v2/me',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      const { email } = userInfo.data as ItrfUserInfoDataGoogle;
      const checkEmail = await clients.checkEmail(email);

      let results = {} as {
        id: number;
        email: string;
        accessToken: string;
      };

      if (checkEmail.length === 0) {
        // registration new user
        const { id } = userInfo.data as ItrfUserInfoDataGoogle;
        const { accessToken, refreshToken } = tokenService.generateTokens({
          id: +id,
          email,
        });
        const clientId = await clients.insertNewClientByGoogle(
          email,
          accessToken,
          refreshToken,
        );

        results = {
          id: clientId,
          email,
          accessToken,
        };
        res.cookie('refreshToken', refreshToken, {
          maxAge: 30 * 24 * 60 * 60 * 1000, // => 30 days
          httpOnly: true,
          sameSite: 'none',
          secure: true,
        });
      } else {
        // restore tokens
        const { id, email } = checkEmail[0];
        const { accessToken, refreshToken } = tokenService.generateTokens({
          id,
          email,
        });
        await clients.saveTokens(id, accessToken, refreshToken);

        results = {
          id: +id,
          email,
          accessToken,
        };
        res.cookie('refreshToken', refreshToken, {
          maxAge: 30 * 24 * 60 * 60 * 1000, // => 30 days
          httpOnly: true,
          sameSite: 'none',
          secure: true,
        });
      }

      const typedDataResponse: TypedDataResponse<any> = {
        results,
      };
      res.status(200).json({
        status: 'success',
        data: typedDataResponse,
      });
    } catch (error) {
      next(error);
    }
  }
}
