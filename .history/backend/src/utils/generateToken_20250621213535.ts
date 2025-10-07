import jwt, { SignOptions } from 'jsonwebtoken';
import config from '../config';

export const generateToken = (userId: string): string => {
  try {
    // Validate required configuration
    if (!config.JWT_SECRET) {
      throw new Error('JWT_SECRET is required but not provided');
    }

    if (!config.JWT_EXPIRES_IN) {
      throw new Error('JWT_EXPIRES_IN is required but not provided');
    }

    // Create JWT options
    const jwtOptions: SignOptions = {
      expiresIn: config.JWT_EXPIRES_IN,
    };

    // Generate and return token
    return jwt.sign(
      { id: userId },
      config.JWT_SECRET,
      jwtOptions
    );
  } catch (error) {
    console.error('Error generating JWT token:', error);
    throw new Error('Failed to generate authentication token');
  }
};