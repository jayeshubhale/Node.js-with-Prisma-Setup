// src/middlewares/notFound.ts
import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/responseHelper';
import { getAllowedMethodsForPath, isKnownPath } from '../utils/routeRegistry';

export const notFoundOrMethodHandler = (req: Request, res: Response, next: NextFunction) => {
  const path = req.path;
  const method = req.method as any;

  if (isKnownPath(path)) {
    const allowedMethods = getAllowedMethodsForPath(path);
    if (!allowedMethods.includes(method)) {
      return sendError(res, 'Method Not Allowed', {}, 405);
    }
  }

  return sendError(res, 'URL not found', {}, 404);
};
