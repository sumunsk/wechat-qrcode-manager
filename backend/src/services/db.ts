/**
 * JSON 文件存储服务
 * 作用：管理群组、二维码、统计数据的持久化存储（纯 JS，无需编译）
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 数据目录
const DATA_DIR = process.env.VERCEL
  ? '/tmp'
  : path.join(__dirname, '../../data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

// 确保数据目录存在
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// 数据结构
interface Database {
  groups: Group[];
  qrcodes: QRCode[];
  stats: Stat[];
}

interface Group {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
}

interface QRCode {
  id: number;
  group_id: string;
  image_path: string;
  uploaded_at: string;
  expires_at: string;
  is_active: boolean;
}

interface Stat {
  id: number;
  group_id: string;
  qrcode_id: number;
  accessed_at: string;
  ip_address: string | null;
  user_agent: string | null;
}

interface GroupWithStats extends Group {
  total_views: number;
  current_expires_at: string | null;
  days_until_expire: number | null;
}

// 默认数据
const defaultData: Database = {
  groups: [],
  qrcodes: [],
  stats: []
};

// 读取数据库
function readDB(): Database {
  try {
    if (fs.existsSync(DB_PATH)) {
      const data = fs.readFileSync(DB_PATH, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('读取数据库失败:', error);
  }
  return { ...defaultData };
}

// 写入数据库
function writeDB(data: Database): void {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('写入数据库失败:', error);
  }
}

// 生成唯一 ID
let qrcodeIdCounter = 1;
let statIdCounter = 1;

/**
 * 初始化数据库
 */
export function initDatabase(): void {
  const data = readDB();
  if (data.qrcodes.length > 0) {
    qrcodeIdCounter = Math.max(...data.qrcodes.map(q => q.id)) + 1;
  }
  if (data.stats.length > 0) {
    statIdCounter = Math.max(...data.stats.map(s => s.id)) + 1;
  }
  console.log('✅ 数据库初始化完成');
}

// ============ 群组操作 ============

export function createGroup(id: string, name: string, description?: string): Group {
  const db = readDB();
  const group: Group = {
    id,
    name,
    description: description || null,
    created_at: new Date().toISOString()
  };
  db.groups.push(group);
  writeDB(db);
  return group;
}

export function getGroupById(id: string): Group | undefined {
  const db = readDB();
  return db.groups.find(g => g.id === id);
}

export function getAllGroups(): Group[] {
  const db = readDB();
  return db.groups.sort((a, b) =>
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export function getAllGroupsWithStats(): GroupWithStats[] {
  const db = readDB();
  return db.groups.map(group => {
    const totalViews = db.stats.filter(s => s.group_id === group.id).length;
    const activeQR = db.qrcodes.find(q => q.group_id === group.id && q.is_active);

    let daysUntilExpire: number | null = null;
    if (activeQR?.expires_at) {
      const expiresAt = new Date(activeQR.expires_at);
      const now = new Date();
      daysUntilExpire = Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    }

    return {
      ...group,
      total_views: totalViews,
      current_expires_at: activeQR?.expires_at || null,
      days_until_expire: daysUntilExpire
    };
  }).sort((a, b) =>
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export function updateGroup(id: string, name: string, description?: string): Group | undefined {
  const db = readDB();
  const index = db.groups.findIndex(g => g.id === id);
  if (index === -1) return undefined;

  db.groups[index] = {
    ...db.groups[index],
    name,
    description: description || null
  };
  writeDB(db);
  return db.groups[index];
}

export function deleteGroup(id: string): boolean {
  const db = readDB();
  const index = db.groups.findIndex(g => g.id === id);
  if (index === -1) return false;

  // 删除相关数据
  db.groups.splice(index, 1);
  db.qrcodes = db.qrcodes.filter(q => q.group_id !== id);
  db.stats = db.stats.filter(s => s.group_id !== id);
  writeDB(db);
  return true;
}

// ============ 二维码操作 ============

export function createQRCode(groupId: string, imagePath: string, expiresAt: Date): QRCode {
  const db = readDB();

  // 将该群组的其他二维码设为非活跃
  db.qrcodes.forEach(q => {
    if (q.group_id === groupId) {
      q.is_active = false;
    }
  });

  const qrcode: QRCode = {
    id: qrcodeIdCounter++,
    group_id: groupId,
    image_path: imagePath,
    uploaded_at: new Date().toISOString(),
    expires_at: expiresAt.toISOString(),
    is_active: true
  };

  db.qrcodes.push(qrcode);
  writeDB(db);
  return qrcode;
}

export function getQRCodeById(id: number): QRCode | undefined {
  const db = readDB();
  return db.qrcodes.find(q => q.id === id);
}

export function getActiveQRCodeByGroupId(groupId: string): QRCode | undefined {
  const db = readDB();
  return db.qrcodes
    .filter(q => q.group_id === groupId && q.is_active)
    .sort((a, b) => new Date(b.uploaded_at).getTime() - new Date(a.uploaded_at).getTime())[0];
}

export function getQRCodeHistoryByGroupId(groupId: string, limit = 10): QRCode[] {
  const db = readDB();
  return db.qrcodes
    .filter(q => q.group_id === groupId)
    .sort((a, b) => new Date(b.uploaded_at).getTime() - new Date(a.uploaded_at).getTime())
    .slice(0, limit);
}

export function getExpiringQRCodes(daysThreshold: number): QRCode[] {
  const db = readDB();
  const now = new Date();
  const threshold = new Date(now.getTime() + daysThreshold * 24 * 60 * 60 * 1000);

  return db.qrcodes.filter(q => {
    if (!q.is_active) return false;
    const expiresAt = new Date(q.expires_at);
    return expiresAt > now && expiresAt <= threshold;
  });
}

// ============ 统计操作 ============

export function recordView(groupId: string, qrcodeId: number, ipAddress?: string, userAgent?: string): void {
  const db = readDB();
  const stat: Stat = {
    id: statIdCounter++,
    group_id: groupId,
    qrcode_id: qrcodeId,
    accessed_at: new Date().toISOString(),
    ip_address: ipAddress || null,
    user_agent: userAgent || null
  };
  db.stats.push(stat);
  writeDB(db);
}

export function getStatsByGroupId(groupId: string, days = 30): { date: string; count: number }[] {
  const db = readDB();
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  const stats = db.stats.filter(s =>
    s.group_id === groupId && new Date(s.accessed_at) >= cutoff
  );

  // 按日期分组统计
  const dateMap = new Map<string, number>();
  stats.forEach(s => {
    const date = s.accessed_at.split('T')[0];
    dateMap.set(date, (dateMap.get(date) || 0) + 1);
  });

  return Array.from(dateMap.entries())
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getTotalViewsByGroupId(groupId: string): number {
  const db = readDB();
  return db.stats.filter(s => s.group_id === groupId).length;
}

export function getRecentViewsByGroupId(groupId: string, hours = 24): number {
  const db = readDB();
  const cutoff = new Date();
  cutoff.setHours(cutoff.getHours() - hours);

  return db.stats.filter(s =>
    s.group_id === groupId && new Date(s.accessed_at) >= cutoff
  ).length;
}

// 初始化数据库
initDatabase();

export type { Group, QRCode, Stat, GroupWithStats };
