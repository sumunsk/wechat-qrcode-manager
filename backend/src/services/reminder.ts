/**
 * 过期提醒服务
 * 作用：检查即将过期的二维码并发送提醒通知
 */

import { getExpiringQRCodes, getGroupById } from './db.js';
import nodemailer from 'nodemailer';

// 提醒配置
const REMIND_DAYS = parseInt(process.env.EXPIRE_REMIND_DAYS || '1');
const NOTIFY_EMAIL = process.env.NOTIFY_EMAIL;
const NOTIFY_WEBHOOK = process.env.NOTIFY_WEBHOOK;

// 邮件传输器（懒加载）
let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
  if (transporter) return transporter;

  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = parseInt(process.env.SMTP_PORT || '465');
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (!smtpHost || !smtpUser || !smtpPass) {
    return null;
  }

  transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: true,
    auth: {
      user: smtpUser,
      pass: smtpPass
    }
  });

  return transporter;
}

/**
 * 发送邮件通知
 */
async function sendEmailNotification(
  subject: string,
  content: string
): Promise<boolean> {
  if (!NOTIFY_EMAIL) {
    console.log('📧 未配置通知邮箱，跳过邮件发送');
    return false;
  }

  const transport = getTransporter();
  if (!transport) {
    console.log('📧 SMTP 未配置，跳过邮件发送');
    return false;
  }

  try {
    await transport.sendMail({
      from: process.env.SMTP_USER,
      to: NOTIFY_EMAIL,
      subject,
      html: content
    });
    console.log(`📧 邮件已发送: ${subject}`);
    return true;
  } catch (error) {
    console.error('📧 邮件发送失败:', error);
    return false;
  }
}

/**
 * 发送 Webhook 通知
 */
async function sendWebhookNotification(
  data: Record<string, unknown>
): Promise<boolean> {
  if (!NOTIFY_WEBHOOK) {
    console.log('🔔 未配置 Webhook，跳过通知');
    return false;
  }

  try {
    const response = await fetch(NOTIFY_WEBHOOK, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });

    if (response.ok) {
      console.log('🔔 Webhook 通知已发送');
      return true;
    } else {
      console.error('🔔 Webhook 通知失败:', response.status);
      return false;
    }
  } catch (error) {
    console.error('🔔 Webhook 通知发送失败:', error);
    return false;
  }
}

/**
 * 检查并发送过期提醒
 */
export async function checkAndSendReminders(): Promise<void> {
  console.log(`⏰ 检查即将过期的二维码（${REMIND_DAYS}天内）...`);

  const expiringQRCodes = getExpiringQRCodes(REMIND_DAYS);

  if (expiringQRCodes.length === 0) {
    console.log('✅ 没有即将过期的二维码');
    return;
  }

  console.log(`⚠️ 发现 ${expiringQRCodes.length} 个即将过期的二维码`);

  for (const qrcode of expiringQRCodes) {
    const group = getGroupById(qrcode.group_id);
    if (!group) continue;

    const expiresAt = new Date(qrcode.expires_at);
    const now = new Date();
    const daysLeft = Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    const message = `群组「${group.name}」的二维码将在 ${daysLeft} 天后过期（${expiresAt.toLocaleDateString('zh-CN')}），请及时更新。`;

    console.log(`⚠️ ${message}`);

    // 发送邮件通知
    await sendEmailNotification(
      `【提醒】微信群二维码即将过期 - ${group.name}`,
      `
        <h2>微信群二维码过期提醒</h2>
        <p>${message}</p>
        <p>请登录管理后台及时更新二维码。</p>
        <hr />
        <p style="color: #999; font-size: 12px;">此邮件由系统自动发送</p>
      `
    );

    // 发送 Webhook 通知
    await sendWebhookNotification({
      type: 'qrcode_expiring',
      groupId: group.id,
      groupName: group.name,
      expiresAt: qrcode.expires_at,
      daysLeft,
      message
    });
  }
}

export default {
  checkAndSendReminders
};
