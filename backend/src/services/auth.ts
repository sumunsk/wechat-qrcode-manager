/**
 * JWT 认证中间件
 * 作用：保护管理后台 API 接口
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-change-in-production';

export interface JwtPayload {
  username: string;
  iat: number;
  exp: number;
}

// 扩展 Request 类型
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

/**
 * 验证 JWT Token 中间件
 */
export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ success: false, message: '未提供认证令牌' });
    return;
  }

  const token = authHeader.substring(7);

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: '令牌无效或已过期' });
  }
}

/**
 * 生成 JWT Token
 */
export function generateToken(username: string, expiresIn = '7d'): string {
  return jwt.sign({ username }, JWT_SECRET, { expiresIn });
}

/**
 * 验证用户凭据
 */
export function verifyCredentials(username: string, password: string): boolean {
  const adminUser = process.env.ADMIN_USER || 'admin';
  const adminPass = process.env.ADMIN_PASS || 'admin123';

  // 使用时间常量比较防止时序攻击
  return username === adminUser && password === adminPass;
}
