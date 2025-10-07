import jwt from 'jsonwebtoken';
import config from '../config';

export const generateToken = (userId: string): string => {
  return jwt.sign(
    { id: userId }, 
    config.JWT_SECRET!, // Using non-null assertion
    {
      expiresIn: config.JWT_EXPIRES_IN!,
    } as jwt.SignOptions
  );
};