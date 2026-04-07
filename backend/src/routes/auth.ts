/**
 * 认证路由
 * 作用：处理管理员登录
 */

import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { generateToken, verifyCredentials } from '../services/auth.js';

const router = Router();

/**
 * POST /api/auth/login
 * 管理员登录
 */
router.post('/login', (req: Request, res: Response): void => {
  const { username, password } = req.body;

  if (!username || !password) {
    res.status(400).json({ success: false, message: '用户名和密码不能为空' });
    return;
  }

  if (verifyCredentials(username, password)) {
    const token = generateToken(username);
    res.json({
      success: true,
      token,
      message: '登录成功'
    });
  } else {
    res.status(401).json({ success: false, message: '用户名或密码错误' });
  }
});

/**
 * POST /api/auth/verify
 * 验证 Token 是否有效
 */
router.post('/verify', (req: Request, res: Response): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.json({ valid: false });
    return;
  }

  const token = authHeader.substring(7);
  const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-change-in-production';

  try {
    jwt.verify(token, JWT_SECRET);
    res.json({ valid: true });
  } catch {
    res.json({ valid: false });
  }
});

export default router;
