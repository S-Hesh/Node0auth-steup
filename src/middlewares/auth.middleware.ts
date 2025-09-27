import { Request, Response, NextFunction } from 'express';
import { verifyAccess } from '../utils/jwt';

export default function auth(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies['learnova_access'] || (req.headers.authorization?.split(' ')[1]);
  if (!token) return next({ status: 401, message: 'Unauthorized' });
  try {
    const payload = verifyAccess(token);
    (req as any).user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    next({ status: 401, message: 'Unauthorized' });
  }
}
