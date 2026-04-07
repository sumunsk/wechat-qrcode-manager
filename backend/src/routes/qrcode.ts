/**
 * 二维码路由
 * 作用：处理二维码的上传、获取和展示
 */

import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { authMiddleware } from '../services/auth.js';
import {
  createQRCode,
  getActiveQRCodeByGroupId,
  getQRCodeHistoryByGroupId,
  getGroupById,
  recordView
} from '../services/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = Router();

// 上传目录配置
const UPLOAD_DIR = process.env.VERCEL
  ? '/tmp/uploads'
  : path.join(__dirname, '../../uploads');

// 确保上传目录存在
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Multer 配置
const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (req, file, cb) => {
    const groupId = req.params.id;
    const ext = path.extname(file.originalname) || '.png';
    const filename = `${groupId}_${Date.now()}${ext}`;
    cb(null, filename);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB 限制
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('只支持 PNG、JPG、GIF、WEBP 格式的图片'));
    }
  }
});

/**
 * GET /api/qrcode/:id
 * 获取群组的当前二维码（公开访问，记录统计）
 */
router.get('/:id', (req: Request, res: Response): void => {
  try {
    const groupId = req.params.id;

    // 检查群组是否存在
    const group = getGroupById(groupId);
    if (!group) {
      res.status(404).json({ success: false, message: '群组不存在' });
      return;
    }

    // 获取当前活跃的二维码
    const qrcode = getActiveQRCodeByGroupId(groupId);
    if (!qrcode) {
      res.status(404).json({ success: false, message: '该群组暂无二维码' });
      return;
    }

    // 记录访问统计
    const ipAddress = (req.ip || req.headers['x-forwarded-for'] || null) as string | null;
    const userAgent = (req.headers['user-agent'] || null) as string | null;
    recordView(groupId, qrcode.id, ipAddress, userAgent);

    // 返回图片
    const imagePath = qrcode.image_path;

    if (!fs.existsSync(imagePath)) {
      res.status(404).json({ success: false, message: '二维码文件不存在' });
      return;
    }

    // 设置缓存控制（5分钟缓存，但允许重新验证）
    res.set({
      'Cache-Control': 'public, max-age=300, must-revalidate',
      'Content-Type': 'image/png'
    });

    res.sendFile(imagePath);
  } catch (error) {
    console.error('获取二维码失败:', error);
    res.status(500).json({ success: false, message: '获取二维码失败' });
  }
});

/**
 * GET /api/qrcode/:id/info
 * 获取二维码信息（是否有效、过期时间等）- 公开访问
 */
router.get('/:id/info', (req: Request, res: Response): void => {
  try {
    const groupId = req.params.id;
    const group = getGroupById(groupId);

    if (!group) {
      res.status(404).json({ success: false, message: '群组不存在' });
      return;
    }

    const qrcode = getActiveQRCodeByGroupId(groupId);

    res.json({
      success: true,
      data: {
        groupId: group.id,
        groupName: group.name,
        hasQRCode: !!qrcode,
        expiresAt: qrcode?.expires_at || null,
        isExpired: qrcode ? new Date(qrcode.expires_at) < new Date() : true
      }
    });
  } catch (error) {
    console.error('获取二维码信息失败:', error);
    res.status(500).json({ success: false, message: '获取二维码信息失败' });
  }
});

/**
 * POST /api/qrcode/:id/upload
 * 上传新的群组二维码 - 需要认证
 */
router.post('/:id/upload', authMiddleware, upload.single('qrcode'), (req: Request, res: Response): void => {
  try {
    const groupId = req.params.id;

    // 检查群组是否存在
    const group = getGroupById(groupId);
    if (!group) {
      res.status(404).json({ success: false, message: '群组不存在' });
      return;
    }

    if (!req.file) {
      res.status(400).json({ success: false, message: '请选择要上传的二维码图片' });
      return;
    }

    // 计算过期时间（默认7天后）
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // 创建二维码记录
    const qrcode = createQRCode(groupId, req.file.path, expiresAt);

    res.json({
      success: true,
      data: {
        id: qrcode.id,
        expiresAt: qrcode.expires_at,
        message: '二维码上传成功'
      }
    });
  } catch (error) {
    console.error('上传二维码失败:', error);
    res.status(500).json({ success: false, message: '上传二维码失败' });
  }
});

/**
 * GET /api/qrcode/:id/history
 * 获取二维码上传历史 - 需要认证
 */
router.get('/:id/history', authMiddleware, (req: Request, res: Response): void => {
  try {
    const groupId = req.params.id;
    const limit = parseInt(req.query.limit as string) || 10;

    const group = getGroupById(groupId);
    if (!group) {
      res.status(404).json({ success: false, message: '群组不存在' });
      return;
    }

    const history = getQRCodeHistoryByGroupId(groupId, limit);
    res.json({ success: true, data: history });
  } catch (error) {
    console.error('获取历史记录失败:', error);
    res.status(500).json({ success: false, message: '获取历史记录失败' });
  }
});

export default router;
