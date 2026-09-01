import path from "node:path";
import dotenv from "dotenv";

// Подгружаем .env.test ДО того, как тестовые файлы импортируют src/app.ts —
// иначе src/config/env.ts успеет упасть/подхватить .env дев-окружения.
dotenv.config({ path: path.resolve(__dirname, "../.env.test") });
