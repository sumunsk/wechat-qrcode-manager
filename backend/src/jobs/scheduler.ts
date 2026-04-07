/**
 * 定时任务调度器
 * 作用：定期检查二维码过期情况并发送提醒
 */

import cron from 'node-cron';
import { checkAndSendReminders } from '../services/reminder.js';

let reminderJob: cron.ScheduledTask | null = null;

/**
 * 启动定时任务
 */
export function startScheduler(): void {
  // 每天上午 9:00 检查过期提醒
  reminderJob = cron.schedule('0 9 * * *', async () => {
    console.log('📅 定时任务触发：检查二维码过期');
    await checkAndSendReminders();
  }, {
    timezone: 'Asia/Shanghai'
  });

  console.log('⏰ 定时任务已启动：每天 09:00 检查过期提醒');
}

/**
 * 停止定时任务
 */
export function stopScheduler(): void {
  if (reminderJob) {
    reminderJob.stop();
    reminderJob = null;
    console.log('⏰ 定时任务已停止');
  }
}

/**
 * 手动触发检查（用于测试）
 */
export async function triggerManualCheck(): Promise<void> {
  console.log('🔄 手动触发过期检查');
  await checkAndSendReminders();
}

export default {
  startScheduler,
  stopScheduler,
  triggerManualCheck
};
