/**
 * 统计路由
 * 作用：提供访问统计数据
 */

import { Router, Request, Response } from 'express';
import { authMiddleware } from '../services/auth.js';
import {
  getStatsByGroupId,
  getTotalViewsByGroupId,
  getRecentViewsByGroupId,
  getGroupById
} from '../services/db.js';

const router = Router();

/**
 * GET /api/stats/:id
 * 获取群组的统计数据 - 需要认证
 */
router.get('/:id', authMiddleware, (req: Request, res: Response): void => {
  try {
    const groupId = req.params.id;
    const days = parseInt(req.query.days as string) || 30;

    // 检查群组是否存在
    const group = getGroupById(groupId);
    if (!group) {
      res.status(404).json({ success: false, message: '群组不存在' });
      return;
    }

    const dailyStats = getStatsByGroupId(groupId, days);
    const totalViews = getTotalViewsByGroupId(groupId);
    const todayViews = getRecentViewsByGroupId(groupId, 24);

    res.json({
      success: true,
      data: {
        groupId,
        groupName: group.name,
        totalViews,
        todayViews,
        dailyStats
      }
    });
  } catch (error) {
    console.error('获取统计数据失败:', error);
    res.status(500).json({ success: false, message: '获取统计数据失败' });
  }
});

/**
 * GET /api/stats/:id/summary
 * 获取群组的统计摘要 - 需要认证
 */
router.get('/:id/summary', authMiddleware, (req: Request, res: Response): void => {
  try {
    const groupId = req.params.id;

    const group = getGroupById(groupId);
    if (!group) {
      res.status(404).json({ success: false, message: '群组不存在' });
      return;
    }

    const totalViews = getTotalViewsByGroupId(groupId);
    const todayViews = getRecentViewsByGroupId(groupId, 24);
    const weekViews = getRecentViewsByGroupId(groupId, 24 * 7);
    const monthViews = getRecentViewsByGroupId(groupId, 24 * 30);

    res.json({
      success: true,
      data: {
        groupId,
        groupName: group.name,
        totalViews,
        todayViews,
        weekViews,
        monthViews
      }
    });
  } catch (error) {
    console.error('获取统计摘要失败:', error);
    res.status(500).json({ success: false, message: '获取统计摘要失败' });
  }
});

export default router;
