# 🎯 微信群二维码动态管理工具

**一次嵌入，永久有效** - 不再需要每7天更新网页上的微信群二维码

## ✨ 功能特性

- ✅ **动态二维码** - 网页嵌入一次，后台更新即可自动生效
- ✅ **多群组管理** - 支持管理多个微信群的二维码
- ✅ **访问统计** - 记录每次扫码访问，了解热度
- ✅ **过期提醒** - 自动检测即将过期的二维码并发送通知
- ✅ **免费部署** - 可部署到 Vercel/Render，零成本运行

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env` 并修改：

```bash
cp .env.example .env
```

**重要配置项：**

```env
# JWT 密钥（必须修改为随机字符串，至少32位）
JWT_SECRET=your-random-secret-key-change-this

# 管理员账号（必须修改）
ADMIN_USER=admin
ADMIN_PASS=your-secure-password
```

### 3. 本地运行

```bash
npm run dev
```

访问：
- 首页：http://localhost:3000
- 管理后台：http://localhost:3000/admin
- 二维码展示：http://localhost:3000/q/{群组ID}

## 📦 部署到 Vercel

### 方式一：一键部署

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-repo/wechat-qrcode-manager)

### 方式二：手动部署

1. 安装 Vercel CLI：
```bash
npm i -g vercel
```

2. 登录并部署：
```bash
vercel login
vercel
```

3. 配置环境变量（在 Vercel Dashboard 中）：
   - `JWT_SECRET` - 随机字符串
   - `ADMIN_USER` - 管理员用户名
   - `ADMIN_PASS` - 管理员密码
   - `NOTIFY_EMAIL`（可选）- 接收提醒的邮箱
   - `SMTP_*`（可选）- 邮件发送配置

## 🔗 在网页中嵌入

### 方式一：直接图片

```html
<img src="https://你的域名/api/qrcode/群组ID" alt="微信群二维码">
```

### 方式二：带自动刷新（推荐）

```html
<img id="wechat-qr" src="https://你的域名/api/qrcode/群组ID" alt="微信群二维码">
<script>
  // 每5分钟自动刷新，确保显示最新二维码
  setInterval(() => {
    document.getElementById('wechat-qr').src =
      'https://你的域名/api/qrcode/群组ID?t=' + Date.now();
  }, 5 * 60 * 1000);
</script>
```

### 方式三：使用短链接

直接分享链接：`https://你的域名/q/群组ID`

## 📧 配置过期提醒

### 邮件通知

```env
SMTP_HOST=smtp.qq.com
SMTP_PORT=465
SMTP_USER=your-email@qq.com
SMTP_PASS=your-smtp-authorization-code
NOTIFY_EMAIL=receiver@example.com
```

### Webhook 通知

```env
NOTIFY_WEBHOOK=https://your-webhook-url
```

支持企业微信、钉钉、飞书等机器人 Webhook。

## 📖 使用流程

1. **创建群组** - 登录管理后台，创建一个群组
2. **上传二维码** - 上传微信群的二维码图片
3. **嵌入网页** - 将动态链接嵌入到你的网页
4. **定期更新** - 每7天登录后台上传新的二维码

就这么简单！网页上的二维码会自动更新，无需修改代码。

## 🔒 安全建议

- 🔐 修改默认的管理员账号密码
- 🔐 使用强随机 JWT_SECRET（至少32位）
- 🔐 生产环境使用 HTTPS
- 🔐 定期更换管理员密码

## 📁 项目结构

```
wechat-qrcode-manager/
├── backend/
│   ├── src/
│   │   ├── routes/         # API 路由
│   │   ├── services/       # 业务逻辑
│   │   └── jobs/           # 定时任务
│   ├── uploads/            # 二维码存储
│   └── data/               # SQLite 数据库
├── frontend/
│   └── public/             # 静态页面
├── vercel.json             # Vercel 配置
└── package.json
```

## 🛠 技术栈

- **后端**: Express.js + TypeScript + SQLite
- **前端**: 原生 HTML/CSS/JavaScript（无框架，零依赖）
- **部署**: Vercel Serverless Functions

## 📄 License

MIT License
