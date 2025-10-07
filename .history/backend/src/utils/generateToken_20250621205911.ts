import jwt from 'jsonwebtoken';
import config from '../config';

export const generateToken = (userId: string) => {
  return jwt.sign({ id: userId }, config.JWT_SECRET, { expiresIn: config.JWT_EXPIRES_IN });
};