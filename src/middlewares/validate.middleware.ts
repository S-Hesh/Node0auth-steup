// src/middlewares/validate.middleware.ts
import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';

export default function validate(schema: z.ZodType<unknown>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.flatten();
      return next({ status: 400, message: 'Validation failed', errors });
    }
    // assign parsed value
    (req as any).body = result.data;
    next();
  };
}
