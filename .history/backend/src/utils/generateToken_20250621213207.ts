
import jwt from 'jsonwebtoken';
import config from '../config';

export const generateToken = (userId: string): string => {
  return jwt.sign({ id: userId }, config.JWT_SECRET as string, {
    expiresIn: config.JWT_EXPIRES_IN as string,
  });
};
