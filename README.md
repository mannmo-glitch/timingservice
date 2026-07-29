# Timing Service

天时钟表珠宝网站及业务管理系统。

## Project structure

- `website/` — 客户网站（React + Vite）
- `admin/` — 后台管理界面（React + Vite）
- `server/` — API、权限、业务逻辑及 SQLite 开发数据库（Express + Prisma）

## Frontend development

```bash
cd website
npm install
npm run dev
```

## Validation

```bash
cd website
npm run build
npm run test:sites
```

## Admin development

先启动 API：

```bash
cd server
npm install
npm run db:migrate
npm run db:generate
npm run db:seed
npm run dev
```

再启动管理界面：

```bash
cd admin
npm install
npm run dev
```

本地管理界面：`http://localhost:4174`

示范管理员电邮：`admin@timingservice.hk`。开发密码保存在被 Git 忽略的
`server/.env`；正式部署必须设置独立的 `JWT_SECRET` 和管理员密码。
