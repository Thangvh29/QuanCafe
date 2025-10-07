import jwt from 'jsonwebtoken';
import config from '../config';

export const generateToken = (userId: string): string => {
  // Validate required configuration
  if (!config.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }

  if (!config.JWT_EXPIRES_IN) {
    throw new Error('JWT_EXPIRES_IN is not configured');
  }

  try {
    const token = jwt.sign(
      { id: userId },
      config.JWT_SECRET,
      { expiresIn: config.JWT_EXPIRES_IN }
    );
    
    return token;
  } catch (error) {
    console.error('JWT token generation failed:', error);
    throw new Error('Failed to generate authentication token');
  }
};