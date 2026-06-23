# Next.js Todo App

Next.js App Router, PostgreSQL, Prisma 7, 서버 액션으로 만든 풀스택 Todo 앱입니다. 단순 CRUD를 넘어서 현업에서 자주 만나는 마이그레이션, 시드 데이터, 검색, 상태 필터, 서버 검증 흐름을 빠르게 연습하도록 구성했습니다.

## 기술 스택

- Next.js 16 App Router
- React 19
- PostgreSQL 16
- Prisma 7
- TypeScript
- Zod

## 시작하기

```bash
npm install
docker compose up -d db
npm run db:migrate
npm run db:seed
npm run dev
```

앱은 기본적으로 [http://localhost:3000](http://localhost:3000)에서 실행됩니다.

## 환경 변수

로컬 개발 기본값은 `.env`에 들어 있습니다. 새 환경에서는 `.env.example`을 복사해서 사용하세요.

```bash
DATABASE_URL="postgresql://todo:todo@localhost:5432/nextjs_todo_app?schema=public"
```

## 주요 흐름

- `prisma/schema.prisma`: Todo 모델, 상태 enum, 우선순위 enum 정의
- `src/app/actions.ts`: 서버 액션 기반 생성, 상태 변경, 삭제
- `src/app/page.tsx`: Prisma 조회, 검색, 상태 필터, 통계 렌더링
- `src/components/create-todo-form.tsx`: `useActionState`를 사용한 생성 폼 검증 UX
- `docker-compose.yml`: 로컬 PostgreSQL 개발 DB

## 자주 쓰는 명령

```bash
npm run dev        # Prisma Client 생성 후 개발 서버 실행
npm run build      # Prisma Client 생성 후 프로덕션 빌드
npm run lint       # ESLint 실행
npm run db:studio  # Prisma Studio 실행
```
