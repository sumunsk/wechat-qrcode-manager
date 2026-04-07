/**
 * 群组路由
 * 作用：管理微信群组信息
 */

import { Router, Request, Response } from 'express';
import { authMiddleware } from '../services/auth.js';
import {
  createGroup,
  getAllGroupsWithStats,
  getGroupById,
  updateGroup,
  deleteGroup
} from '../services/db.js';

const router = Router();

/**
 * GET /api/groups
 * 获取所有群组（带统计信息）- 需要认证
 */
router.get('/', authMiddleware, (req: Request, res: Response): void => {
  try {
    const groups = getAllGroupsWithStats();
    res.json({ success: true, data: groups });
  } catch (error) {
    console.error('获取群组列表失败:', error);
    res.status(500).json({ success: false, message: '获取群组列表失败' });
  }
});

/**
 * GET /api/groups/:id
 * 获取单个群组详情 - 需要认证
 */
router.get('/:id', authMiddleware, (req: Request, res: Response): void => {
  try {
    const group = getGroupById(req.params.id);
    if (!group) {
      res.status(404).json({ success: false, message: '群组不存在' });
      return;
    }
    res.json({ success: true, data: group });
  } catch (error) {
    console.error('获取群组详情失败:', error);
    res.status(500).json({ success: false, message: '获取群组详情失败' });
  }
});

/**
 * POST /api/groups
 * 创建新群组 - 需要认证
 */
router.post('/', authMiddleware, (req: Request, res: Response): void => {
  try {
    const { id, name, description } = req.body;

    if (!id || !name) {
      res.status(400).json({ success: false, message: '群组ID和名称不能为空' });
      return;
    }

    // 验证 ID 格式（只允许字母、数字、下划线、短横线）
    if (!/^[a-zA-Z0-9_-]+$/.test(id)) {
      res.status(400).json({ success: false, message: '群组ID只能包含字母、数字、下划线和短横线' });
      return;
    }

    // 检查 ID 是否已存在
    const existing = getGroupById(id);
    if (existing) {
      res.status(409).json({ success: false, message: '群组ID已存在' });
      return;
    }

    const group = createGroup(id, name, description);
    res.status(201).json({ success: true, data: group, message: '群组创建成功' });
  } catch (error) {
    console.error('创建群组失败:', error);
    res.status(500).json({ success: false, message: '创建群组失败' });
  }
});

/**
 * PUT /api/groups/:id
 * 更新群组信息 - 需要认证
 */
router.put('/:id', authMiddleware, (req: Request, res: Response): void => {
  try {
    const { name, description } = req.body;

    if (!name) {
      res.status(400).json({ success: false, message: '群组名称不能为空' });
      return;
    }

    const existing = getGroupById(req.params.id);
    if (!existing) {
      res.status(404).json({ success: false, message: '群组不存在' });
      return;
    }

    const group = updateGroup(req.params.id, name, description);
    res.json({ success: true, data: group, message: '群组更新成功' });
  } catch (error) {
    console.error('更新群组失败:', error);
    res.status(500).json({ success: false, message: '更新群组失败' });
  }
});

/**
 * DELETE /api/groups/:id
 * 删除群组 - 需要认证
 */
router.delete('/:id', authMiddleware, (req: Request, res: Response): void => {
  try {
    const existing = getGroupById(req.params.id);
    if (!existing) {
      res.status(404).json({ success: false, message: '群组不存在' });
      return;
    }

    deleteGroup(req.params.id);
    res.json({ success: true, message: '群组删除成功' });
  } catch (error) {
    console.error('删除群组失败:', error);
    res.status(500).json({ success: false, message: '删除群组失败' });
  }
});

export default router;
