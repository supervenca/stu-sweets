import { execSync } from "node:child_process";
import path from "node:path";
import dotenv from "dotenv";

const envPath = path.resolve(__dirname, "../.env.test");
dotenv.config({ path: envPath });

// Раз в весь тестовый прогон: применяем миграции к тестовой БД (не reset —
// не стираем данные между прогонами, фикстуры сами генерируют уникальные
// имена/email) и заводим ADMIN/SUPER_ADMIN, как в реальном деплое
// (см. DEPLOY.md → Pre-deploy checklist). Оба вызова идемпотентны.
export default async function globalSetup() {
  execSync("npx prisma migrate deploy", {
    stdio: "inherit",
    env: process.env,
  });

  execSync("npx prisma db seed", {
    stdio: "inherit",
    env: process.env,
  });
}
