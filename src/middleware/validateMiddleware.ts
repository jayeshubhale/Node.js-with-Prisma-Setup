import { Request, Response, NextFunction } from 'express';
import { ZodTypeAny, ZodError } from 'zod';
import { sendError } from '../utils/responseHelper';
import { z } from 'zod';
import AESHelper from '../utils/aesHelper';

export const validate = (schemaOrFn: ZodTypeAny | ((req: Request) => ZodTypeAny), options?: { decrypt?: boolean } | "decrypt") => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {

      let rawBody: any = req.body ?? {};
      const shouldDecrypt = options === "decrypt" || (options as any)?.decrypt;

      if (shouldDecrypt) {
        if (req.files || req.file) {
          // 📂 File upload route → expect encrypted payload in req.body.data
          if (typeof rawBody?.data === "string") {
            try {
              const decrypted = AESHelper.decrypt(rawBody.data);
              rawBody = { ...rawBody, ...JSON.parse(decrypted || "{}") };
              delete rawBody.data;
            } catch {
              return sendError(res, "Invalid encrypted data", {}, 400);
            }
          } else {
            return sendError(
              res,
              "This route requires encrypted 'data' field when uploading files",
              {},
              400
            );
          }
        } else {
          // 📝 Non-file routes → accept body as raw string or { data: string }
          if (typeof rawBody === "string") {
            try {
              const decrypted = AESHelper.decrypt(rawBody);
              rawBody = JSON.parse(decrypted || "{}");
            } catch {
              const shouldEncrypt = options === "decrypt" || (options as any)?.decrypt;
              return sendError(res, "Invalid encrypted data", {}, 400, shouldEncrypt);
            }
          } else if (typeof rawBody?.data === "string") {
            try {
              const decrypted = AESHelper.decrypt(rawBody.data);
              rawBody = JSON.parse(decrypted || "{}");
            } catch {
              const shouldEncrypt = options === "decrypt" || (options as any)?.decrypt;
              return sendError(res, "Invalid encrypted data", {}, 400, shouldEncrypt);
            }
          } else {
            const shouldEncrypt = options === "decrypt" || (options as any)?.decrypt;
            return sendError(res, "This route requires encrypted data", {}, 400, shouldEncrypt);
          }
        }
      }

      // ✅ Validate against schema
      const schema = typeof schemaOrFn === "function" ? schemaOrFn(req) : schemaOrFn;
      const parsed = schema.parse(rawBody);
      req.body = parsed;


      next();
    } catch (error) {
      const shouldEncrypt = options === "decrypt" || (options as any)?.decrypt;
      if (error instanceof ZodError) {
        const formattedErrors: Record<string, string> = {};

        for (const issue of error.issues) {
          const field = (issue.path[0] ?? 'unknown') as string;

          switch (issue.code) {
            case 'invalid_type':
              formattedErrors[field] = `${capitalize(field)} is required`;
              break;

            case 'invalid_union':
              formattedErrors[field] = `${capitalize(field)} is invalid`;
              break;

            case 'too_small':
              formattedErrors[field] = issue.message;
              break;

            default:
              formattedErrors[field] = issue.message;
              break;
          }
        }

        return sendError(res, 'Validation Error', formattedErrors, 422, shouldEncrypt);
      }

      return next(error);
    }
  };
};

const capitalize = (str: string) =>
  str.charAt(0).toUpperCase() + str.slice(1);



export const numericField = (fieldName: string, isRequired = true) => {
  const base = z.union([z.string(), z.number()])
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val), { message: `${fieldName} is required` });

  return isRequired ? base : base.optional();
};

export const stringField = (fieldName: string, isRequired = true) => {
  return isRequired ? z.string().min(1, `${fieldName} is required`) : z.string().optional();
};