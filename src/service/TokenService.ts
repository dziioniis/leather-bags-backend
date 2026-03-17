import jwt, { JwtPayload } from 'jsonwebtoken';

export interface jwtData {
  id: number;
  email: string;
}
export class TokenService {
  generateTokens(payload: jwtData) {
    const { SEKRET_KEY, SEKRET_KEY_REFRESH } = process.env;
    const accessToken = jwt.sign(payload, SEKRET_KEY, {
      expiresIn: '1d',
    });
    const refreshToken = jwt.sign(payload, SEKRET_KEY_REFRESH, {
      expiresIn: '14d',
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  validateAccessToken(token: string): jwtData | null {
    try {
      const { SEKRET_KEY } = process.env;
      const userData = jwt.verify(token, SEKRET_KEY) as jwtData;
      return userData;
    } catch (error) {
      return null;
    }
  }

  async validateRefreshToken(token: string) {
    try {
      const { SEKRET_KEY_REFRESH } = process.env;
      const userData = jwt.verify(token, SEKRET_KEY_REFRESH) as jwtData;
      return userData;
    } catch (error) {
      return null;
    }
  }
}
