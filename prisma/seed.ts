import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL 환경 변수가 필요합니다.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg(databaseUrl),
});

async function main() {
  await prisma.todo.deleteMany();

  await prisma.todo.createMany({
    data: [
      {
        title: "Prisma 모델과 마이그레이션 흐름 익히기",
        note: "schema.prisma를 수정한 뒤 migrate dev와 generate의 역할을 비교합니다.",
        status: "DONE",
        priority: "HIGH",
        completedAt: new Date(),
      },
      {
        title: "서버 액션으로 Todo 생성/수정/삭제 구현하기",
        note: "클라이언트 API 호출 없이 FormData와 revalidatePath로 UX를 연결합니다.",
        status: "DOING",
        priority: "HIGH",
      },
      {
        title: "검색과 상태 필터를 업무 보드처럼 다듬기",
        status: "TODO",
        priority: "MEDIUM",
        dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3),
      },
    ],
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
