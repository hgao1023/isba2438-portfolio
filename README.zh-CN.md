[English](./README.md) | 简体中文

# Heliang Gao (Tony) — 个人作品集

我的个人作品集网站，使用 [Next.js](https://nextjs.org)（App Router）和
TypeScript 构建。支持英文和中文、明暗两种主题。

## 网站内容

| 路由 | 显示内容 |
| --- | --- |
| `/` | 首页：简短介绍、我在做什么、精选项目 |
| `/about-me` | 个人简介：教育、经历、技能、简历（PDF） |
| `/projects`、`/projects/[slug]` | 项目列表和详情页 |
| `/blogs`、`/blogs/[slug]` | 博客列表（浏览器端通过 API 加载）和文章页 |
| `/schedule` | 我的日程：访客可以预约的空闲时间段（姓名、邮箱、主题） |
| `/questions` | 我的问题：访客记录想问我的问题的私密列表（保存在你的浏览器里） |
| `/admin` | 管理后台入口，链接到下面的五个管理页面 |
| `/admin/blogs` | 撰写并发布新博客文章，编辑或删除已有文章 |
| `/admin/schedule` | 管理"我的日程"页显示的时间段，并查看每个时间段的预约人 |
| `/admin/bookings` | 所有预约及其访客信息；取消预约会释放时间段 |
| `/admin/projects` | 管理项目（英文必填，中文可选） |
| `/admin/contacts` | 查看、更新、删除联系表单提交的留言 |
| `/contact-me-server-form` | 通过 Server Action 提交的联系表单 |
| `/contact-me` | 同样的联系表单，通过 `fetch` 提交到 API |

功能包括：语言切换（英文 / 中文，存在 cookie 里）、明暗模式切换、未知项目
和博客文章的友好 not-found 页面，以及两种提交联系表单的方式 —— Server
Action 对比 API。我的问题列表完全保存在你的浏览器里：问题存在 localStorage
中，刷新后仍在，但永远不会发送到服务器。所有 API 的校验错误信息都会跟随语言
切换。注意：管理页面**和管理 API**（例如 `GET /api/bookings`）都没有登录
功能 —— 知道网址的人都可以读取或修改内容。这套设置只适合本地演示，不适合
公开部署。

## 技术栈

- Next.js（App Router）+ React + TypeScript
- Tailwind CSS
- Server Actions 和 Route Handlers
- PostgreSQL + Prisma 管理日程时间段、访客和预约；其余数据用 JSON 文件
- Docker Compose：一条命令同时启动数据库和应用

## API 路由

| 方法 | 路由 | 成功码 | 说明 |
| --- | --- | --- | --- |
| `GET` | `/api/blogs` | 200 | 返回所有博客文章 |
| `POST` | `/api/blogs` | 201 | 创建文章（`title`、`content`）；slug 由标题生成 |
| `GET` | `/api/blogs/[slug]` | 200 | 返回单篇文章 |
| `PUT` | `/api/blogs/[slug]` | 200 | 更新文章 |
| `DELETE` | `/api/blogs/[slug]` | 200 | 删除文章 |
| `GET` | `/api/schedule` | 200 | 返回所有时间段 |
| `POST` | `/api/schedule` | 201 | 创建时间段（`date`、`startTime`、`endTime`、`title`） |
| `GET` | `/api/schedule/[id]` | 200 | 返回单个时间段 |
| `PUT` | `/api/schedule/[id]` | 200 | 更新时间段 |
| `DELETE` | `/api/schedule/[id]` | 200 | 删除时间段（如已有预约则返回 409） |
| `GET` | `/api/schedule/availability` | 200 | 只返回已预约时间段的 id —— 不含访客数据 |
| `GET` | `/api/bookings` | 200 | 返回所有预约及其访客和时间段 |
| `POST` | `/api/bookings` | 201 | 预约时间段（`slotId`、`name`、`email`、`topic`）；访客按邮箱匹配 |
| `GET` | `/api/projects` | 200 | 返回所有项目 |
| `POST` | `/api/projects` | 201 | 创建项目；英文必填，中文可选 |
| `GET` | `/api/projects/[slug]` | 200 | 返回单个项目 |
| `PUT` | `/api/projects/[slug]` | 200 | 更新项目；未提供的字段保持原值 |
| `DELETE` | `/api/projects/[slug]` | 200 | 删除项目 |
| `GET` | `/api/contacts` | 200 | 返回所有联系留言 |
| `POST` | `/api/contacts` | 201 | 校验并保存一条联系留言 |
| `GET` | `/api/contacts/[id]` | 200 | 返回单条联系留言 |
| `PUT` | `/api/contacts/[id]` | 200 | 更新联系留言 |
| `DELETE` | `/api/contacts/[id]` | 200 | 删除联系留言 |
| `GET` | `/api/bookings/[id]` | 200 | 返回单个预约及其访客和时间段 |
| `DELETE` | `/api/bookings/[id]` | 200 | 取消预约并释放时间段 |

无效请求返回 `400`，并带有访客语言的字段级错误信息；未知的 id 或 slug 返回
`404`；预约已被占用或已过去的时间段会得到 `400`/`409` 和清晰的提示。

## 项目结构

```
app/                        页面、布局和 not-found 页面（路由）
  api/                      Route Handlers：contacts、blogs、schedule、bookings、projects
  admin/                    管理后台入口 + 博客、日程、预约、项目、留言的编辑页
  blogs/[slug]/             博客文章页 + 友好的 not-found
components/                 可复用 UI（NavBar、卡片、表单、切换开关）
lib/                        内容/i18n、校验、Server Actions、存储
prisma/                     schema、迁移和种子脚本
prompts/                    AI 提示词日志和代码评审
public/                     静态文件（Resume.pdf、profile.jpg）
data/                       博客、项目、留言的 JSON 存储（见下文）
```

## 数据存储

日程时间段、访客和预约存在 PostgreSQL 数据库里（通过
[Prisma](https://www.prisma.io)）；博客、项目和留言以 JSON 文件形式存放在
`data/` 下，只由服务端读写：

| 数据 | 存储 | 是否在仓库中？ |
| --- | --- | --- |
| 日程时间段 | PostgreSQL 表 `schedule_slots` | 否 |
| 访客和预约 | PostgreSQL 表 `visitors`、`bookings` | 否 |
| 博客文章 | `data/blogs.json` | 是，随代码入库 |
| 项目 | `data/projects.json` | 是，随代码入库 |
| 联系留言 | `data/contact-submissions.json` | 否，已 git-ignore |

联系留言**不**进入仓库，因为其中包含个人信息（姓名、邮箱、留言内容）。
文件在第一次有人提交联系表单时由服务端创建。我的问题（`/questions`）只存在
浏览器的 localStorage 里 —— 永远不会到达服务器。

## 数据模型

三张表，定义在 `prisma/schema.prisma` 中，通过迁移管理：

- **ScheduleSlot** — 一个可预约的时间：`date`（`YYYY-MM-DD`）、`startTime`、
  `endTime`（`HH:MM`）和 `title`。
- **Visitor** — 预约过的人：`name` 和唯一的 `email`，同一个人预约多次仍然是
  一条记录。
- **Booking** — 把一个 Visitor 和一个 ScheduleSlot 关联起来，并带有一个
  `topic`。`slotId` 在数据库层唯一，所以一个时间段只能被预约一次（第二次
  预约会得到 `409`）。删除已有预约的时间段会被拒绝（`409`），预约不会无声
  消失；取消预约只是删除预约记录并释放时间段。

## 环境变量

把 `.env.example` 复制为 `.env`（在 Docker 中运行时不需要 —— compose 会为
容器设置该变量）。`.env` 已被 git 忽略；`.env.example` 是可提交的模板。

| 变量 | 示例值 | 用途 |
| --- | --- | --- |
| `DATABASE_URL` | `postgresql://portfolio:portfolio@localhost:5433/portfolio` | Prisma 和应用使用的 PostgreSQL 连接串 |

示例值仅适合本地使用：用户 `portfolio`，密码 `portfolio`，数据库
`portfolio`。需要知道的地址：

- 网站：http://localhost:3000
- 从宿主机访问数据库：`localhost:5433`（端口绑定在 `127.0.0.1`，局域网其他
  机器无法访问）
- 在 Docker 网络内部访问数据库：`db:5432`

## 用 Docker 运行

一条命令启动 PostgreSQL 和应用（迁移在服务器启动之前执行，应用会等待数据库
变为 healthy）：

```bash
docker compose up -d
```

然后加载示例数据 —— 日程时间段、两个已预约的访客，以及可预约的空闲时间段
—— 只需一条命令（在应用容器内执行，宿主机不需要 `npm install` 或 `.env`）：

```bash
docker compose exec app npx prisma db seed
```

打开 http://localhost:3000。种子脚本是幂等的：重复运行不会产生重复数据，
并且会把示例时间段保持在接下来几天内，保证仍然可预约。数据库和 `data/`
目录都放在命名卷里，重建之后数据依然存在。

`docker compose down` 会停止并删除两个容器，但保留命名卷 —— 下次 `up` 时
数据原样恢复。使用 `docker compose down -v` 会连命名卷一起删除，清空数据库
和 JSON 数据，得到全新状态。

## 不用 Docker 运行

只启动数据库（使用 compose 文件，发布在 127.0.0.1:5433），然后：

```bash
docker compose up -d db
npm install
cp .env.example .env
npx prisma migrate dev
npx prisma db seed
npm run dev
```

打开 http://localhost:3000。生产构建：

```bash
npm run build
npm start
```

## 试一次预约

1. 打开 [/schedule](http://localhost:3000/schedule)，在没有 "Booked"
   （已预约）标记的时间段上点击 **Book**。
2. 先试一个无效的情况：邮箱填 `nope` 之类再提交。API 返回 `400`，表单会在
   邮箱字段旁显示 "Email must be a valid email address." ——
   什么都不会保存。
3. 然后填上姓名、有效邮箱和主题并确认。时间段变为 "Booked"，并出现一条
   包含姓名、邮箱、时间段和主题的确认信息 —— 它是通过
   `GET /api/bookings/[id]` 从数据库读回来的，而不是来自表单。
4. 在服务端用 `curl http://localhost:3000/api/bookings` 验证 —— 预约会连同
   访客和时间段一起返回。它也会出现在 `/admin/bookings` 里，那里的
   **Cancel booking** 按钮可以取消预约并释放时间段。

## 关于这个项目

这个网站最初是圣塔克拉拉大学 **ISBA 2438（AI 辅助软件开发）** 课程的作业，
现在是我的个人作品集。它由 **Viber 编程助手** 构建 —— 逐条提示词的历史和
代码评审都在 [`prompts/`](./prompts/) 目录里。

## 许可证

[MIT](./LICENSE) © 2026 Heliang Gao
