# Blog 前端

Vue 3 + TypeScript 实现的博客前端应用。

## 技术栈

- Vue 3.3 (Composition API)
- TypeScript 5.2
- Vite 4.4 构建工具
- Pinia 状态管理
- Vue Router 4 路由
- Arco Design Vue UI 组件库
- Axios HTTP 客户端
- md-editor-v3 Markdown 编辑器
- ECharts 图表库
- Sass 样式预处理
- Swiper 轮播组件

## 项目结构

```
blog-webapp/
├── index.html              # HTML 入口
├── vite.config.ts          # Vite 配置
├── tsconfig.json           # TypeScript 配置
├── src/
│   ├── main.ts            # 应用入口
│   ├── App.vue            # 根组件
│   ├── api/               # API 接口定义
│   │   ├── index.ts       # Axios 实例配置
│   │   ├── article_api.ts # 文章接口
│   │   ├── user_api.ts    # 用户接口
│   │   ├── comment_api.ts # 评论接口
│   │   ├── message_api.ts # 消息接口
│   │   ├── image_api.ts   # 图片接口
│   │   ├── chat_api.ts    # 聊天接口
│   │   ├── big_model_api.ts # AI 大模型接口
│   │   ├── menu_api.ts    # 菜单接口
│   │   ├── settings_api.ts # 设置接口
│   │   └── ...            # 其他接口
│   ├── views/             # 页面视图
│   │   ├── web/           # 前台页面
│   │   ├── admin/         # 后台管理页面
│   │   └── login/         # 登录页面
│   ├── components/        # 公共组件
│   ├── router/            # 路由配置
│   ├── stores/            # Pinia 状态管理
│   ├── types/             # TypeScript 类型定义
│   ├── utils/             # 工具函数
│   ├── service/           # 业务服务
│   ├── assets/            # 静态资源
│   ├── global/            # 全局配置
│   ├── lib/               # 第三方库封装
│   ├── js/                # JavaScript 工具
│   └── test/              # 测试文件
├── public/                # 公共静态资源
└── dist/                  # 构建输出
```

## 常用命令

```bash
# 安装依赖
npm install

# 开发服务器
npm run dev

# 生产构建
npm run build

# 仅构建（跳过类型检查）
npm run build-only

# TypeScript 类型检查
npm run type-check

# 预览构建结果
npm run preview
```

## 配置文件

- `.env` - 环境变量
- `vite.config.ts` - Vite 构建配置
- `tsconfig.json` - TypeScript 主配置
- `tsconfig.app.json` - 应用 TypeScript 配置
- `tsconfig.node.json` - Node 环境 TypeScript 配置

## 代码规范

- 组件使用 Composition API + `<script setup>` 语法
- 使用 TypeScript 进行类型约束
- 样式使用 Sass 编写，支持 scoped
- API 请求统一放在 api/ 目录
- 状态管理使用 Pinia stores

## Git 工作流

### 分支规范

- `master` - 主分支，保持稳定可发布状态
- `feat/xxx` - 新功能分支
- `fix/xxx` - Bug 修复分支
- `refactor/xxx` - 重构分支

### 开发流程

1. **创建分支** - 从最新 master 创建功能分支
   ```bash
   git checkout master
   git pull origin master
   git checkout -b feat/功能名称
   ```

2. **开发提交** - 每次提交需要有清晰的描述
   ```bash
   git add <files>
   git commit -m "类型: 简短描述"
   ```

3. **完成开发** - 测试通过后，压缩提交并 rebase master
   ```bash
   git fetch origin master
   git rebase -i origin/master  # 压缩多个提交为一个
   git rebase origin/master     # 确保基于最新 master
   ```

4. **合并主分支**
   ```bash
   git checkout master
   git merge feat/功能名称
   git push origin master
   ```

### Commit Message 规范

格式: `类型: 描述`

类型:
- `feat` - 新功能
- `fix` - Bug 修复
- `refactor` - 重构
- `docs` - 文档更新
- `style` - 代码格式调整
- `test` - 测试相关
- `chore` - 构建/工具相关

示例:
```
feat: 添加文章标签筛选组件
fix: 修复移动端菜单显示问题
refactor: 重构用户状态管理
```

## 启动调试

前后端需要同时运行才能正常使用。

```bash
# 1. 先启动后端（在 blog 目录）
cd ../blog
go run main.go web
# 后端运行在 http://127.0.0.1:8888

# 2. 再启动前端（在 blog-webapp 目录）
cd ../blog-webapp
npm run dev
# 前端运行在 http://localhost:8080
```

## 页面路由

前台页面 (`/`):
- `/` - 首页
- `/news` - 新闻热搜
- `/search` - 搜索
- `/chat` - 聊天
- `/bigModel/square` - AI 角色广场
- `/bigModel/session` - AI 会话（需登录）
- `/article/:id` - 文章详情
- `/aboutme` - 关于我
- `/changelog` - 开发进程时间线

后台管理 (`/admin`，需登录):
- `/admin` - 管理首页
- `/admin/user_center/*` - 个人中心
- `/admin/article/*` - 文章管理
- `/admin/users/*` - 用户管理
- `/admin/big_model/*` - 大模型管理
- `/admin/system/*` - 系统管理
