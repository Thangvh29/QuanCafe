import jwt from 'jsonwebtoken';
import config from '../config';

export const generateToken = (userId: string, role?: string) => {
  return jwt.sign(
    { 
      userId,
      role: role || 'user' // Include role in JWT payload
    },
    config.JWT_SECRET,
    { expiresIn: '7d' }
  );
};