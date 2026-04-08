# 微信群二维码动态管理工具 - 项目指南

## 📋 项目概述

**核心价值**: 一次嵌入,永久有效 - 解决微信群二维码7天过期需要频繁更新网页的问题

**技术架构**:
- **后端**: Express.js + TypeScript + SQLite (轻量级,无需外部数据库)
- **前端**: 原生 HTML/CSS/JavaScript (零依赖,快速加载)
- **部署**: Vercel Serverless Functions (已配置,零成本)

**关键文件**:
- `backend/src/index.ts:1` - 应用入口
- `backend/src/routes/` - API 路由
- `backend/src/services/` - 业务逻辑
- `frontend/public/` - 静态前端文件
- `vercel.json:1` - Vercel 部署配置

---

## 🚀 云端部署指南

### 方案一: Vercel 部署 (推荐,免费)

**优势**:
- ✅ 完全免费 (Serverless 架构)
- ✅ 自动 HTTPS
- ✅ 全球 CDN 加速
- ✅ 零运维成本
- ✅ 项目已配置好 `vercel.json`

**限制**:
- ⚠️ Serverless 环境,无持久化存储 (需要适配存储方案)
- ⚠️ 函数执行时间限制 (免费版 10秒)

#### 步骤 1: 准备 GitHub 仓库

```bash
# 1. 初始化 Git 仓库 (如果还没有)
git init

# 2. 添加所有文件
git add .

# 3. 提交代码
git commit -m "feat: 初始化微信群二维码管理工具"

# 4. 在 GitHub 创建新仓库后,关联远程仓库
git remote add origin https://github.com/你的用户名/wechat-qrcode-manager.git

# 5. 推送到 GitHub
git push -u origin main
```

#### 步骤 2: 在 Vercel 导入项目

1. **访问 Vercel**: https://vercel.com
2. **注册/登录** (推荐使用 GitHub 账号登录)
3. **导入项目**:
   - 点击 "New Project"
   - 选择你的 GitHub 仓库
   - Vercel 会自动检测到 `vercel.json` 配置

#### 步骤 3: 配置环境变量

在 Vercel Dashboard 中配置环境变量:

**必需配置**:
```
JWT_SECRET=生成一个32位随机字符串
ADMIN_USER=你的管理员用户名
ADMIN_PASS=你的管理员密码
```

**可选配置** (过期提醒):
```
EXPIRE_REMIND_DAYS=1
SMTP_HOST=smtp.qq.com
SMTP_PORT=465
SMTP_USER=your-email@qq.com
SMTP_PASS=你的SMTP授权码
NOTIFY_EMAIL=接收通知的邮箱
```

**操作路径**:
1. 进入项目 Dashboard
2. 点击 "Settings"
3. 点击 "Environment Variables"
4. 逐个添加上述变量
5. 选择环境: Production, Preview, Development (全选)

#### 步骤 4: 部署

1. **自动部署**: 每次推送到 GitHub,Vercel 会自动部署
2. **手动部署**: 在 Vercel Dashboard 点击 "Redeploy"

#### 步骤 5: 测试

部署完成后,访问:
- 首页: `https://你的域名.vercel.app/`
- 管理后台: `https://你的域名.vercel.app/admin/`
- 二维码: `https://你的域名.vercel.app/q/{群组ID}`

#### ⚠️ 重要: Serverless 存储问题

**问题**: Vercel Serverless 环境下,本地文件 (SQLite 数据库和上传的图片) 会丢失

**解决方案** (需要你选择一个):

**选项 A: 使用 Vercel KV (推荐)**
- 将 SQLite 替换为 Vercel KV (Redis)
- 将上传的图片存储到 Vercel Blob
- 需要修改代码适配

**选项 B: 使用云存储服务**
- 数据库: 使用 PlanetScale / Supabase / MongoDB Atlas
- 图片: 使用 Cloudinary / AWS S3 / 阿里云 OSS
- 需要修改代码适配

**选项 C: 使用 Vercel 持久化存储 (实验性)**
- 使用 Vercel 的文件系统持久化功能 (有大小限制)

---

### 方案二: Render 部署 (免费,适合持久化存储)

**优势**:
- ✅ 免费套餐
- ✅ 支持持久化存储 (SQLite 可用)
- ✅ 自动部署
- ✅ 支持 Cron 定时任务

**限制**:
- ⚠️ 免费版会在 15 分钟无访问后休眠 (首次访问较慢)

#### 步骤 1: 创建 Render 账号

1. 访问 https://render.com
2. 使用 GitHub 账号登录

#### 步骤 2: 创建 Web Service

1. 点击 "New" → "Web Service"
2. 选择你的 GitHub 仓库
3. 配置服务:

**基本配置**:
```
Name: wechat-qrcode-manager
Region: Singapore (离中国最近)
Branch: main
Root Directory: . (留空)
Runtime: Node
Build Command: npm install
Start Command: npm run start
Instance Type: Free
```

#### 步骤 3: 配置环境变量

在 "Environment Variables" 部分添加:
```
NODE_VERSION=18
JWT_SECRET=你的随机密钥
ADMIN_USER=管理员用户名
ADMIN_PASS=管理员密码
PORT=3000
```

#### 步骤 4: 添加持久化存储

1. 在服务页面,点击 "Disks"
2. 点击 "Add Disk"
3. 配置:
```
Name: data
Mount Path: /opt/render/project/backend/data
Size: 1 GB (免费)
```

4. 添加第二个磁盘用于上传文件:
```
Name: uploads
Mount Path: /opt/render/project/backend/uploads
Size: 1 GB (免费)
```

#### 步骤 5: 部署

点击 "Create Web Service",Render 会自动部署。

#### 步骤 6: 配置定时任务 (可选)

如果需要过期提醒功能:

1. 在服务页面,点击 "Cron Jobs"
2. 点击 "Add Cron Job"
3. 配置:
```
Name: 检查过期二维码
Schedule: 0 9 * * * (每天早上9点)
Command: npm run check-expire
```

**注意**: 需要在 `package.json` 中添加脚本:
```json
"scripts": {
  "check-expire": "tsx backend/src/jobs/checkExpire.ts"
}
```

---

### 方案三: Railway 部署 (有免费额度)

**优势**:
- ✅ 每月 $5 免费额度
- ✅ 支持持久化存储
- ✅ 部署简单
- ✅ 支持 Cron

**限制**:
- ⚠️ 免费额度有限 (需要监控使用量)

#### 步骤 1: 创建 Railway 账号

1. 访问 https://railway.app
2. 使用 GitHub 登录

#### 步骤 2: 部署项目

1. 点击 "New Project"
2. 选择 "Deploy from GitHub repo"
3. 选择你的仓库
4. Railway 会自动检测 Node.js 项目

#### 步骤 3: 配置环境变量

在 "Variables" 标签页添加:
```
JWT_SECRET=你的随机密钥
ADMIN_USER=管理员用户名
ADMIN_PASS=管理员密码
```

#### 步骤 4: 配置持久化存储

Railway 默认提供持久化存储,SQLite 数据库和上传文件会自动保存。

#### 步骤 5: 生成域名

1. 在 "Settings" 标签页
2. 点击 "Generate Domain"
3. 获得免费域名

---

### 方案四: 传统云服务器 (阿里云/腾讯云)

**优势**:
- ✅ 完全控制
- ✅ 无 Serverless 限制
- ✅ 数据完全私有

**限制**:
- ⚠️ 需要付费 (最低配置约 ¥50/月)
- ⚠️ 需要运维知识

#### 步骤 1: 购买云服务器

**推荐配置**:
- CPU: 1核
- 内存: 1GB
- 硬盘: 20GB
- 带宽: 1Mbps
- 系统: Ubuntu 22.04 LTS

**服务商选择**:
- 阿里云: https://www.aliyun.com
- 腾讯云: https://cloud.tencent.com
- 华为云: https://www.huaweicloud.com

#### 步骤 2: 连接服务器

```bash
# 使用 SSH 连接 (Windows 用 PowerShell 或 Git Bash)
ssh root@你的服务器IP
```

#### 步骤 3: 安装 Node.js

```bash
# 更新包管理器
apt update

# 安装 Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
apt install -y nodejs

# 验证安装
node -v
npm -v
```

#### 步骤 4: 安装 PM2 (进程管理器)

```bash
npm install -g pm2
```

#### 步骤 5: 上传代码

**方式 A: 使用 Git (推荐)**
```bash
# 在服务器上
cd /opt
git clone https://github.com/你的用户名/wechat-qrcode-manager.git
cd wechat-qrcode-manager
npm install
```

**方式 B: 使用 SCP 上传**
```bash
# 在本地电脑执行
scp -r D:\ForkProject\Working\Sumunsk\weichat-code-auto-update root@你的服务器IP:/opt/
```

#### 步骤 6: 配置环境变量

```bash
# 在服务器上
cd /opt/wechat-qrcode-manager
cp .env.example .env
nano .env
```

修改配置:
```env
PORT=3000
JWT_SECRET=你的随机密钥32位
ADMIN_USER=admin
ADMIN_PASS=你的强密码
```

保存: `Ctrl+O` → 回车 → `Ctrl+X`

#### 步骤 7: 使用 PM2 启动

```bash
# 启动应用
pm2 start npm --name "wechat-qr" -- run start

# 设置开机自启
pm2 startup
pm2 save

# 查看状态
pm2 status
pm2 logs wechat-qr
```

#### 步骤 8: 配置 Nginx 反向代理

```bash
# 安装 Nginx
apt install -y nginx

# 创建配置文件
nano /etc/nginx/sites-available/wechat-qr
```

粘贴以下内容:
```nginx
server {
    listen 80;
    server_name 你的域名.com;  # 或者使用服务器IP

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

启用配置:
```bash
# 创建软链接
ln -s /etc/nginx/sites-available/wechat-qr /etc/nginx/sites-enabled/

# 测试配置
nginx -t

# 重启 Nginx
systemctl restart nginx
```

#### 步骤 9: 配置 HTTPS (推荐)

使用免费的 Let's Encrypt 证书:

```bash
# 安装 Certbot
apt install -y certbot python3-certbot-nginx

# 申请证书 (需要域名)
certbot --nginx -d 你的域名.com

# 自动续期
certbot renew --dry-run
```

#### 步骤 10: 配置防火墙

```bash
# 开放 HTTP 和 HTTPS
ufw allow 'Nginx Full'

# 开放 SSH
ufw allow ssh

# 启用防火墙
ufw enable
```

---

## 🔧 部署后配置

### 1. 修改管理员密码

首次部署后,**立即**登录管理后台修改密码:
1. 访问 `https://你的域名/admin/`
2. 使用 `.env` 中配置的账号密码登录
3. 在设置中修改密码

### 2. 测试功能

**检查清单**:
- [ ] 管理后台可以登录
- [ ] 可以创建群组
- [ ] 可以上传二维码图片
- [ ] 访问 `/q/{群组ID}` 可以看到二维码
- [ ] 二维码图片可以正常显示

### 3. 配置定时备份 (传统服务器)

```bash
# 创建备份脚本
nano /opt/backup.sh
```

内容:
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/opt/backups"
PROJECT_DIR="/opt/wechat-qrcode-manager"

mkdir -p $BACKUP_DIR

# 备份数据库和上传文件
tar -czf $BACKUP_DIR/backup_$DATE.tar.gz \
  $PROJECT_DIR/backend/data \
  $PROJECT_DIR/backend/uploads

# 删除7天前的备份
find $BACKUP_DIR -name "backup_*.tar.gz" -mtime +7 -delete

echo "Backup completed: $BACKUP_DIR/backup_$DATE.tar.gz"
```

设置定时任务:
```bash
# 添加执行权限
chmod +x /opt/backup.sh

# 编辑 crontab
crontab -e

# 每天凌晨2点备份
0 2 * * * /opt/backup.sh >> /var/log/backup.log 2>&1
```

---

## 🌍 域名配置 (可选)

### 使用免费域名

**Freenom** (免费):
1. 访问 https://www.freenom.com
2. 注册账号
3. 搜索免费域名 (.tk, .ml, .ga, .cf, .gq)
4. 配置 DNS 指向你的服务器

**DuckDNS** (免费动态DNS):
1. 访问 https://www.duckdns.org
2. 创建免费子域名
3. 配置 IP 地址

### 购买域名

**推荐注册商**:
- 阿里云: https://wanwang.aliyun.com
- 腾讯云: https://dnspod.cloud.tencent.com
- Namecheap: https://www.namecheap.com (国际域名)
- Cloudflare: https://www.cloudflare.com (成本价域名)

### 配置 DNS 解析

在域名服务商控制台添加 A 记录:
```
类型: A
主机记录: @
记录值: 你的服务器IP
TTL: 600
```

---

## 📊 监控与维护

### Vercel 监控

在 Vercel Dashboard 查看:
- 访问日志
- 函数执行时间
- 错误率
- 带宽使用

### Render 监控

在 Render Dashboard 查看:
- 服务状态
- CPU/内存使用
- 日志输出

### 传统服务器监控

使用 PM2 监控:
```bash
# 查看实时状态
pm2 monit

# 查看日志
pm2 logs wechat-qr

# 查看资源使用
pm2 show wechat-qr
```

---

## 🛡️ 安全加固

### 必做安全措施

1. **修改默认密码**: 登录后立即修改管理员密码
2. **强 JWT 密钥**: 使用 32 位以上随机字符串
3. **启用 HTTPS**: 生产环境必须使用 HTTPS
4. **定期备份**: 至少每周备份一次数据
5. **监控日志**: 定期检查异常访问

### 传统服务器额外安全

```bash
# 1. 禁用 root SSH 登录
nano /etc/ssh/sshd_config
# 设置: PermitRootLogin no

# 2. 创建普通用户
adduser deploy
usermod -aG sudo deploy

# 3. 配置 SSH 密钥登录 (禁用密码)
# 在本地生成密钥
ssh-keygen -t rsa -b 4096
# 复制公钥到服务器
ssh-copy-id deploy@你的服务器IP

# 4. 安装 Fail2Ban (防暴力破解)
apt install -y fail2ban
systemctl enable fail2ban
systemctl start fail2ban

# 5. 定期更新系统
apt update && apt upgrade -y
```

---

## 🔍 故障排查

### 常见问题

**问题 1: 访问显示 502 Bad Gateway**
- 检查应用是否运行: `pm2 status`
- 查看错误日志: `pm2 logs wechat-qr`
- 检查端口是否被占用: `netstat -tunlp | grep 3000`

**问题 2: 无法上传图片**
- 检查 `backend/uploads` 目录权限
- Render: 确认已添加持久化磁盘
- Vercel: Serverless 环境需要使用云存储

**问题 3: 数据丢失**
- Vercel: 正常现象,需要使用外部存储
- Render: 确认已配置持久化磁盘
- 传统服务器: 检查备份

**问题 4: 邮件发送失败**
- 检查 SMTP 配置是否正确
- 检查邮箱授权码 (不是密码)
- 查看邮件服务商是否有频率限制

**问题 5: 二维码不显示**
- 检查群组ID是否正确
- 确认已上传二维码图片
- 检查图片路径是否正确

### 日志查看

**Vercel**:
- Dashboard → Logs

**Render**:
- Dashboard → Logs

**传统服务器**:
```bash
# PM2 日志
pm2 logs wechat-qr

# Nginx 日志
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

---

## 📝 代码修改建议 (适配云部署)

### 如果选择 Vercel 部署

需要修改代码以支持云存储:

1. **数据库**: 将 SQLite 替换为 Vercel KV 或 PlanetScale
2. **文件存储**: 将本地上传替换为 Vercel Blob 或 Cloudinary

**修改位置**:
- `backend/src/services/qrcodeService.ts:1` - 修改数据库操作
- `backend/src/routes/upload.ts:1` - 修改文件上传逻辑

### 如果选择 Render/Railway 部署

**优点**: 无需修改代码,SQLite 和本地文件上传可以直接使用

---

## 📞 获取帮助

- **项目 Issues**: https://github.com/你的仓库/issues
- **Vercel 文档**: https://vercel.com/docs
- **Render 文档**: https://render.com/docs
- **Railway 文档**: https://docs.railway.app

---

## 📄 License

MIT License - 可自由使用、修改和分发

---

## 🎯 推荐部署方案总结

| 方案 | 成本 | 难度 | 持久化 | 推荐场景 |
|------|------|------|--------|----------|
| **Vercel** | 免费 | ⭐⭐ | ❌ 需改造 | 临时使用、演示 |
| **Render** | 免费 | ⭐ | ✅ 支持 | **生产环境推荐** |
| **Railway** | $5/月额度 | ⭐ | ✅ 支持 | 小流量生产环境 |
| **云服务器** | ¥50+/月 | ⭐⭐⭐ | ✅ 支持 | 需要完全控制 |

**建议**: 如果是生产环境使用,推荐 **Render** (免费+持久化+简单)

---

## 🚀 快速决策流程

```
是否需要持久化存储?
├─ 是 → 使用 Render (免费,推荐)
│        └─ https://render.com
│
└─ 否 → 使用 Vercel (免费,需要改造代码)
         └─ https://vercel.com
```

**下一步**: 选择一个方案,按照对应的步骤操作即可!
