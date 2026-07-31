import "dotenv/config";
import { prisma } from "../src/lib/prisma";
import { supabaseAdmin, supabaseConfigured } from "../src/lib/supabase";

if (!supabaseConfigured || !supabaseAdmin) throw new Error("Supabase Auth 尚未完成环境设置。");

const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@timingservice.hk").toLowerCase();
const adminPassword = process.env.SEED_ADMIN_PASSWORD;
if (!adminPassword || adminPassword.includes("replace")) {
  throw new Error("请先设置安全的 SEED_ADMIN_PASSWORD，才可建立 Supabase 管理员。");
}

const users = await prisma.user.findMany({ where: { deletedAt: null, active: true }, orderBy: { createdAt: "asc" } });
const listed = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 });
if (listed.error) throw listed.error;

for (const user of users) {
  if (user.authUserId) continue;
  let authUser = listed.data.users.find((candidate) => candidate.email?.toLowerCase() === user.email.toLowerCase());
  if (!authUser && user.email.toLowerCase() === adminEmail) {
    const created = await supabaseAdmin.auth.admin.createUser({
      email: user.email,
      password: adminPassword,
      email_confirm: true,
      user_metadata: { name: user.name }
    });
    if (created.error || !created.data.user) throw created.error || new Error("管理员建立失败");
    authUser = created.data.user;
  }
  if (!authUser) {
    console.log(`Skipped viewer without Supabase Auth account: ${user.email}`);
    continue;
  }
  await prisma.user.update({ where: { id: user.id }, data: { authUserId: authUser.id } });
  console.log(`Linked Supabase Auth: ${user.email}`);
}

await prisma.$disconnect();
console.log("Supabase Auth synchronization complete.");
