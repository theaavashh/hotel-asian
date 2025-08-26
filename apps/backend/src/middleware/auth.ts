import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';

// Extend Express Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        email: string;
        role: string;
      };
    }
  }
}

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Access token required',
      });
    }

    const token = authHeader.substring(7);
    console.log('Token:', token);
    
    try {
      const decoded = jwt.verify(token, config.jwt.secret) as any;
      
      req.user = {
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role,
      };

      next();
    } catch (jwtError) {
      return res.status(401).json({
        error: 'Invalid or expired token',
      });
    }
  } catch (error) {
    return res.status(500).json({
      error: 'Internal server error',
    });
  }
};

export const authorize = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Insufficient permissions',
        required: roles,
        current: req.user.role,
      });
    }

    next();
  };
};

export const requireAdmin = authorize('ADMIN');
export const requireHotelManager = authorize('HOTEL_MANAGER', 'ADMIN');
export const requireUser = authorize('USER', 'HOTEL_MANAGER', 'ADMIN');
