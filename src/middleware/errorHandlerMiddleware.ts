// src/middlewares/errorHandler.ts
import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/responseHelper';
import { isDev } from '..';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  let message = 'Something went wrong';
  let code = 500;
  let errorData = {};

  // Prisma error example
  if (err.code === 'P2002') {
    message = `Duplicate entry for field: ${err.meta?.target}`;
    code = 409;
  }

  if (err.name === 'ValidationError') {
    message = 'Validation Error';
    code = 422;
    errorData = err.errors;
  }

  if (isDev) {
    console.error('Dev Error:', err);
    errorData = {
      ...errorData,
      errorStack: err.stack,
      rawMessage: err.message,
    };
  }

  return sendError(res, err.message, errorData, code);
};
// import { Request, Response, NextFunction } from 'express';

// export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
//   console.error(err);
//   res.status(err.statusCode || 500).json({
//     success: false,
//     message: err.message || 'Internal Server Error',
//   });
// };