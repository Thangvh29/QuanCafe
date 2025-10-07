import jwt, { SignOptions } from 'jsonwebtoken';
import config from '../config';

export const generateToken = (userId: string): string => {
  // Ensure JWT_SECRET is defined
  if (!config.JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined in configuration');
  }

  // Define the JWT options with proper typing
  const options: SignOptions = {
    expiresIn: config.JWT_EXPIRES_IN || '7d', // Default to 7 days if not set
  };

  return jwt.sign({ id: userId }, config.JWT_SECRET, options);
};