/**
 * 微信群二维码动态管理工具
 * 主入口文件
 */

import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

// 导入路由
import authRoutes from './routes/auth.js';
import groupsRoutes from './routes/groups.js';
import qrcodeRoutes from './routes/qrcode.js';
import statsRoutes from './routes/stats.js';

// 导入服务
import { startScheduler } from './jobs/scheduler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// ============ 中间件配置 ============

// CORS 配置
app.use(cors({
  origin: true,
  credentials: true
}));

// JSON 解析
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 请求日志
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// ============ 静态文件服务 ============

// 前端静态文件目录
const PUBLIC_DIR = path.join(__dirname, '../../frontend/public');
app.use(express.static(PUBLIC_DIR));

// ============ API 路由 ============

app.use('/api/auth', authRoutes);
app.use('/api/groups', groupsRoutes);
app.use('/api/qrcode', qrcodeRoutes);
app.use('/api/stats', statsRoutes);

// API 健康检查
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// 手动触发过期检查（测试用）
app.get('/api/admin/check-expiry', async (req: Request, res: Response) => {
  const { checkAndSendReminders } = await import('./services/reminder.js');
  await checkAndSendReminders();
  res.json({ success: true, message: '过期检查已触发' });
});

// ============ 前端路由 ============

// 管理后台路由
app.get('/admin/*', (req: Request, res: Response) => {
  res.sendFile(path.join(PUBLIC_DIR, 'admin/index.html'));
});

// 二维码展示页（短链接）
app.get('/q/:id', (req: Request, res: Response) => {
  res.sendFile(path.join(PUBLIC_DIR, 'q.html'));
});

// 404 处理
app.use((req: Request, res: Response) => {
  res.status(404).sendFile(path.join(PUBLIC_DIR, '404.html'));
});

// ============ 错误处理 ============

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('服务器错误:', err);
  res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' ? '服务器内部错误' : err.message
  });
});

// ============ 启动服务器 ============

// 仅在非 Vercel 环境下启动服务器
// Vercel 会作为 serverless function 处理
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════╗
║   微信群二维码动态管理工具 v1.0.0          ║
╠════════════════════════════════════════════╣
║  访问地址: http://localhost:${PORT}          ║
║  管理后台: http://localhost:${PORT}/admin    ║
╚════════════════════════════════════════════╝
    `);

    // 启动定时任务
    startScheduler();
  });
}

// 导出给 Vercel Serverless
export default app;
