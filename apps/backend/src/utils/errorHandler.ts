export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400);
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication failed') {
    super(message, 401);
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Insufficient privileges') {
    super(message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 404);
  }
}

export class ConflictError extends AppError {
  constructor(message: string = 'Resource conflict') {
    super(message, 409);
  }
}

export const handleError = (error: any) => {
  if (error instanceof AppError) {
    return {
      error: error.message,
      statusCode: error.statusCode,
      isOperational: error.isOperational,
    };
  }

  // Handle Prisma errors
  if (error.code === 'P2002') {
    return {
      error: 'Resource already exists',
      statusCode: 409,
      isOperational: true,
    };
  }

  if (error.code === 'P2025') {
    return {
      error: 'Resource not found',
      statusCode: 404,
      isOperational: true,
    };
  }

  // Handle unknown errors
  console.error('Unhandled error:', error);
  return {
    error: 'Internal server error',
    statusCode: 500,
    isOperational: false,
  };
};
