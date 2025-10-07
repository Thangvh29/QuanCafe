import jwt, { SignOptions } from 'jsonwebtoken';
import config from '../config';

export const generateToken = (userId: string): string => {
  const payload = { id: userId };
  const secret = config.JWT_SECRET as string;
  const options: SignOptions = {
    expiresIn: config.JWT_EXPIRES_IN as string,
  };

  return jwt.sign(payload, secret, options);
};