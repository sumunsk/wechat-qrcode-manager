# OpenSpace 使用指南

> AI Agent 自我进化引擎 - 让你的 Agent 更聪明、更省钱、能自我进化

---

## 目录

- [项目简介](#项目简介)
- [核心功能](#核心功能)
- [安装流程](#安装流程)
- [使用方式](#使用方式)
- [配置说明](#配置说明)
- [常用命令](#常用命令)
- [最佳实践](#最佳实践)

---

## 项目简介

**OpenSpace** 是由香港大学数据科学研究院 (HKUDS) 开发的 AI Agent 自我进化引擎。

### 解决的问题

| 问题 | 说明 |
|------|------|
| Token 浪费 | 每次从零开始推理，无法复用成功模式 |
| 重复失败 | 不同 Agent 重复犯同样的错误 |
| 技能退化 | 工具和 API 更新后，技能无法自动维护 |

### 核心优势

- **46% 更少 Token 消耗**
- **4.2× 更高收入** (GDPVal 基准测试)
- **自动修复、自动改进、自动学习**

---

## 核心功能

### 1. 自我进化 (Self-Evolution)

| 模式 | 说明 |
|------|------|
| **AUTO-FIX** | 技能损坏时自动修复 |
| **AUTO-IMPROVE** | 成功模式自动变成更好的技能版本 |
| **AUTO-LEARN** | 从实际使用中捕获工作流程 |
| **质量监控** | 追踪技能性能、错误率和执行成功率 |

### 2. 集体智能 (Collective Intelligence)

- 一个 Agent 的改进 = 所有 Agent 的升级
- 支持公开/私有/团队共享
- 一键上传下载技能

### 3. Token 效率

- 复用成功解决方案，不从零开始
- 随着技能改进，类似任务成本降低
- 只修复损坏部分，不重建全部

---

## 安装流程

### 环境要求

- Python 3.12+
- Node.js 20+ (用于本地仪表板)
- Git

### 快速安装

```bash
# 克隆仓库
git clone https://github.com/HKUDS/OpenSpace.git && cd OpenSpace

# 安装
pip install -e .

# 验证安装
openspace-mcp --help
```

### 轻量级安装 (跳过资源文件)

```bash
# 如果克隆速度慢，使用轻量级方式
git clone --filter=blob:none --sparse https://github.com/HKUDS/OpenSpace.git
cd OpenSpace
git sparse-checkout set '/*' '!assets/'
pip install -e .
```

---

## 使用方式

OpenSpace 提供两种使用路径：

### 方式 A：集成到你的 Agent

适用于：Claude Code、Codex、OpenClaw、nanobot 等

#### 步骤 1：添加 MCP 配置

在你的 Agent 配置文件中添加：

```json
{
  "mcpServers": {
    "openspace": {
      "command": "openspace-mcp",
      "toolTimeout": 600,
      "env": {
        "OPENSPACE_HOST_SKILL_DIRS": "/path/to/your/agent/skills",
        "OPENSPACE_WORKSPACE": "/path/to/OpenSpace",
        "OPENSPACE_API_KEY": "sk-xxx"
      }
    }
  }
}
```

#### 步骤 2：复制技能到 Agent 目录

```bash
# 复制核心技能
cp -r OpenSpace/openspace/host_skills/delegate-task/ /path/to/your/agent/skills/
cp -r OpenSpace/openspace/host_skills/skill-discovery/ /path/to/your/agent/skills/
```

#### 步骤 3：(可选) 注册云社区

1. 访问 https://open-space.cloud 注册账号
2. 获取 API Key
3. 添加到配置的 `OPENSPACE_API_KEY`

### 方式 B：作为独立 AI 助手使用

#### 创建环境配置

```bash
# 创建 .env 文件
cp openspace/.env.example .env

# 编辑 .env，添加你的 LLM API Key
# OPENAI_API_KEY=sk-xxx
# 或
# ANTHROPIC_API_KEY=sk-xxx
```

#### 交互模式

```bash
# 启动交互模式
openspace

# 直接执行任务
openspace --model "anthropic/claude-sonnet-4-5" --query "创建一个 Docker 容器监控仪表板"
```

#### Python API

```python
import asyncio
from openspace import OpenSpace

async def main():
    async with OpenSpace() as cs:
        result = await cs.execute("分析 GitHub 热门仓库并创建报告")
        print(result["response"])

        for skill in result.get("evolved_skills", []):
            print(f"  进化: {skill['name']} ({skill['origin']})")

asyncio.run(main())
```

---

## 配置说明

### MCP 启动模式

OpenSpace 支持三种启动模式：

| 模式 | 命令 | 说明 |
|------|------|------|
| **stdio** | `openspace-mcp` | 最简单，推荐使用 |
| **SSE** | `openspace-mcp --transport sse --host 127.0.0.1 --port 8080` | 远程连接 |
| **HTTP** | `openspace-mcp --transport streamable-http --host 127.0.0.1 --port 8081` | 远程连接 |

### 环境变量

| 变量 | 说明 |
|------|------|
| `OPENSPACE_API_KEY` | 云社区 API Key (可选) |
| `OPENSPACE_MODEL` | 默认使用的模型 |
| `OPENSPACE_HOST_SKILL_DIRS` | Agent 技能目录路径 |
| `OPENSPACE_WORKSPACE` | OpenSpace 工作目录 |
| `OPENSPACE_LLM_*` | 其他 LLM 配置 |

---

## 常用命令

### CLI 命令

```bash
# 交互模式
openspace

# 执行任务
openspace --model "anthropic/claude-sonnet-4-5" --query "你的任务"

# 验证安装
openspace-mcp --help

# 启动 MCP 服务器
openspace-mcp

# 启动仪表板后端
openspace-dashboard --port 7788
```

### 云端技能管理

```bash
# 从云端下载技能
openspace-download-skill <skill_id>

# 上传技能到云端
openspace-upload-skill /path/to/skill/dir
```

### 本地仪表板

```bash
# 终端 1: 启动后端
openspace-dashboard --port 7788

# 终端 2: 启动前端
cd frontend
npm install
npm run dev
```

---

## 最佳实践

### 1. 技能组织

- 将技能按功能分类存放
- 使用清晰的命名规范
- 定期清理过时技能

### 2. 进化策略

- 让 Agent 自动进化，减少手动干预
- 关注质量监控报告
- 及时上传有价值的技能到社区

### 3. 成本优化

- 优先使用已进化的技能
- 利用云社区共享技能
- 定期检查 Token 使用情况

### 4. 团队协作

- 创建团队共享组
- 设置适当的访问权限
- 建立技能审核流程

---

## 进化模式详解

| 模式 | 触发条件 | 结果 |
|------|----------|------|
| **FIX** | 技能执行失败 | 原地修复，同一技能新版本 |
| **DERIVED** | 成功执行后分析 | 创建增强版本，新技能目录 |
| **CAPTURED** | 发现新模式 | 提取为全新技能 |

### 进化触发器

1. **执行后分析** - 每次任务后运行
2. **工具降级检测** - 工具成功率下降时
3. **指标监控** - 定期扫描技能健康度

---

## 相关链接

- **GitHub**: https://github.com/HKUDS/OpenSpace
- **云社区**: https://open-space.cloud/
- **许可证**: MIT

---

## 常见问题

### Q: 不注册云社区能用吗？

A: 可以。本地功能（任务执行、进化、本地技能搜索）完全正常工作。云社区只用于跨 Agent 共享技能。

### Q: 支持哪些 LLM？

A: 支持所有 LiteLLM 兼容的模型，包括：
- OpenAI (GPT-4, GPT-3.5)
- Anthropic (Claude 系列)
- 阿里云 (Qwen 系列)
- 其他兼容模型

### Q: 如何查看技能进化历史？

A: 使用本地仪表板，或直接查看 `.openspace/openspace.db` SQLite 数据库。

---

*文档生成日期: 2026-04-08*
