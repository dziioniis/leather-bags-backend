import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';
import generator from 'generate-password';

import { RpsrClients } from '../../data/repositories/RpsrClients';
import { MailService } from '../../service/mailer/MailerService';
import { TokenService } from '../../service/TokenService';

import { ItrfAuthBody } from '../../interfaces/clients/ItrfAuth';
import { TypedDataResponse } from '../../interfaces/ItrfCtrl';

const clients = new RpsrClients();
const tokenService = new TokenService();
const mailService = new MailService();

const { PASS_SALT } = process.env;

export class CtrlAuth {
  async registration(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body as ItrfAuthBody;
      const checkEmail = await clients.checkEmail(email);
      if (checkEmail.length > 0) {
        res.status(409).json({ message: 'Email in use' });
        return;
      }

      const hashPassword = crypto
        .pbkdf2Sync(password.toString(), PASS_SALT, 1000, 64, 'sha512')
        .toString('hex');

      await clients.insertNewClient(email, hashPassword);

      const typedDataResponse: TypedDataResponse<string> = {
        message: 'Registration successful',
      };
      res.status(201).json({
        status: 'success',
        data: typedDataResponse,
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password, refresh } = req.body as ItrfAuthBody;
      const clientData = await clients.checkEmail(email);
      if (clientData.length === 0) {
        res.status(400).json({ message: 'Bad Request' });
        return;
      }
      const { id, password: hashPassword } = clientData[0];

      const newHashPassword = crypto
        .pbkdf2Sync(password.toString(), PASS_SALT, 1000, 64, 'sha512')
        .toString('hex');

      const compareResult = newHashPassword === hashPassword;

      if (!compareResult) {
        res.status(401).json({ message: 'Email or password is wrong' });
        return;
      }

      const payload = {
        id,
        email,
      };
      const { accessToken, refreshToken } =
        tokenService.generateTokens(payload);
      if (refresh) {
        await clients.saveTokens(id, accessToken, refreshToken);

        res.cookie('refreshToken', refreshToken, {
          maxAge: 30 * 24 * 60 * 60 * 1000, // => 30 days
          httpOnly: true,
          sameSite: 'none',
          secure: true,
        });
      } else {
        await clients.saveTokens(id, accessToken);
      }

      const typedDataResponse: TypedDataResponse<any> = {
        results: {
          id,
          email,
          accessToken,
          // refreshToken,
        },
      };
      res.status(200).json({
        status: 'success',
        data: typedDataResponse,
      });
    } catch (error) {
      next(error);
    }
  }

  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.cookies;
      if (!refreshToken) {
        res.status(401).json({ message: 'refreshToken error' });
        return;
      }
      const validateToken = await tokenService.validateRefreshToken(
        refreshToken,
      );
      const [{ id, email }] = await clients.getClientByRefreshToken(
        refreshToken,
      );
      if (!validateToken || !id) {
        res
          .status(401)
          .json({ message: 'validateToken || clientData - error' });
        return;
      }

      const payload = {
        id,
        email,
      };
      const tokens = tokenService.generateTokens(payload);
      await clients.saveTokens(id, tokens.accessToken, tokens.refreshToken);

      res.cookie('refreshToken', tokens.refreshToken, {
        maxAge: 30 * 24 * 60 * 60 * 1000, // => 30 days
        httpOnly: true,
        sameSite: 'none',
        secure: true,
      });
      const typedDataResponse: TypedDataResponse<any> = {
        results: {
          id,
          email,
          accessToken: tokens.accessToken,
          // refreshToken: tokens.refreshToken,
        },
      };
      res.status(200).json({
        status: 'success',
        data: typedDataResponse,
      });
    } catch (error) {
      next(error);
    }
  }

  async sendRestoreMail(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body as { email: string };

      const checkEmail = await clients.checkEmail(email.toString());
      if (checkEmail.length === 0) {
        res.status(409).json({ message: 'Email error' });
        return;
      }

      const id = checkEmail[0].id;
      const restoreId = generator.generate({
        length: 10,
        numbers: true,
      });

      await clients.updateRestoreId(id, restoreId);
      await mailService.sendRestoreMail(email, restoreId);

      const typedDataResponse: TypedDataResponse<any> = {
        message: 'Link has been sent to your email',
      };
      res.status(200).json({
        status: 'success',
        data: typedDataResponse,
      });
    } catch (error) {
      next(error);
    }
  }

  async restorePassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { restoreId, password } = req.body;
      if (restoreId === 'NULL' || restoreId === 'null' || restoreId === null) {
        res.status(400).json({ message: `restoreId can't be null` });
        return;
      }

      const hashPassword = crypto
        .pbkdf2Sync(password.toString(), PASS_SALT, 1000, 64, 'sha512')
        .toString('hex');

      await clients.updatePassword(restoreId.toString(), hashPassword);

      const typedDataResponse: TypedDataResponse<any> = {
        message: 'Password has been recovered',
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
