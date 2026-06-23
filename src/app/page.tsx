import type { Prisma } from "../../generated/prisma/client";

import { createSearchParams } from "@/lib/search-params";
import { prisma } from "@/lib/prisma";
import { CreateTodoForm } from "@/components/create-todo-form";

import { deleteTodo, updateTodoStatus } from "./actions";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  q?: string;
  status?: string;
}>;

const statuses = [
  { value: undefined, label: "전체" },
  { value: "TODO", label: "할 일" },
  { value: "DOING", label: "진행 중" },
  { value: "DONE", label: "완료" },
] as const;

const statusLabels = {
  TODO: "할 일",
  DOING: "진행 중",
  DONE: "완료",
} as const;

const priorityLabels = {
  LOW: "낮음",
  MEDIUM: "보통",
  HIGH: "높음",
} as const;

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const selectedStatus = normalizeStatus(params.status);
  const where = buildWhere(q, selectedStatus);

  const [todos, totalCount, todoCount, doingCount, doneCount] = await Promise.all([
    prisma.todo.findMany({
      where,
      orderBy: [{ createdAt: "desc" }],
    }),
    prisma.todo.count(),
    prisma.todo.count({ where: { status: "TODO" } }),
    prisma.todo.count({ where: { status: "DOING" } }),
    prisma.todo.count({ where: { status: "DONE" } }),
  ]);

  const completionRate = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  return (
    <main className="page-shell">
      <section className="workspace-header">
        <div>
          <p className="eyebrow">Next.js + PostgreSQL + Prisma</p>
          <h1>풀스택 Todo 워크스페이스</h1>
          <p className="lede">
            서버 액션, Prisma ORM, PostgreSQL 마이그레이션, 검색/필터 UX를 한 화면에서 연습합니다.
          </p>
        </div>
        <div className="progress-card" aria-label="완료율">
          <span>{completionRate}%</span>
          <p>완료율</p>
        </div>
      </section>

      <section className="stats-grid" aria-label="Todo 현황">
        <Stat label="전체" value={totalCount} />
        <Stat label="할 일" value={todoCount} />
        <Stat label="진행 중" value={doingCount} />
        <Stat label="완료" value={doneCount} />
      </section>

      <section className="input-section">
        <CreateTodoForm />
      </section>

      <section className="toolbar" aria-label="검색과 필터">
        <form className="search-form" action="/" method="get">
          {selectedStatus ? <input type="hidden" name="status" value={selectedStatus} /> : null}
          <input name="q" defaultValue={q} placeholder="제목 또는 메모 검색" />
          <button type="submit">검색</button>
        </form>

        <nav className="status-tabs" aria-label="상태 필터">
          {statuses.map((status) => {
            const active = selectedStatus === status.value;
            const href = `/${createSearchParams({ q, status: status.value })}`;

            return (
              <a key={status.label} className={active ? "active" : undefined} href={href}>
                {status.label}
              </a>
            );
          })}
        </nav>
      </section>

      <section className="todo-list" aria-label="Todo 목록">
        {todos.length > 0 ? (
          todos.map((todo) => (
            <article key={todo.id} className={`todo-card status-${todo.status.toLowerCase()}`}>
              <div className="todo-main">
                <div>
                  <div className="todo-meta">
                    <span className={`status-pill ${todo.status.toLowerCase()}`}>
                      {statusLabels[todo.status]}
                    </span>
                    <span className={`priority-pill ${todo.priority.toLowerCase()}`}>
                      {priorityLabels[todo.priority]}
                    </span>
                    {todo.dueDate ? <span className="date-pill">{formatDate(todo.dueDate)}</span> : null}
                  </div>
                  <h2>{todo.title}</h2>
                  {todo.note ? <p>{todo.note}</p> : null}
                </div>

                <div className="todo-actions">
                  {todo.status !== "TODO" ? (
                    <StatusButton id={todo.id} status="TODO" label="할 일로" />
                  ) : null}
                  {todo.status !== "DOING" ? (
                    <StatusButton id={todo.id} status="DOING" label="진행" />
                  ) : null}
                  {todo.status !== "DONE" ? (
                    <StatusButton id={todo.id} status="DONE" label="완료" primary />
                  ) : null}
                  <form action={deleteTodo}>
                    <input type="hidden" name="id" value={todo.id} />
                    <button type="submit" className="ghost danger">
                      삭제
                    </button>
                  </form>
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="empty-state">
            <p className="eyebrow">빈 목록</p>
            <h2>조건에 맞는 Todo가 없습니다.</h2>
            <p>새 Todo를 추가하거나 검색어와 상태 필터를 조정해 보세요.</p>
          </div>
        )}
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="stat-card">
      <span>{value}</span>
      <p>{label}</p>
    </div>
  );
}

function StatusButton({
  id,
  status,
  label,
  primary = false,
}: {
  id: string;
  status: "TODO" | "DOING" | "DONE";
  label: string;
  primary?: boolean;
}) {
  return (
    <form action={updateTodoStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button type="submit" className={primary ? "solid" : "ghost"}>
        {label}
      </button>
    </form>
  );
}

function buildWhere(q: string, status: "TODO" | "DOING" | "DONE" | undefined): Prisma.TodoWhereInput {
  const where: Prisma.TodoWhereInput = {};

  if (status) {
    where.status = status;
  }

  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { note: { contains: q, mode: "insensitive" } },
    ];
  }

  return where;
}

function normalizeStatus(status: string | undefined) {
  if (status === "TODO" || status === "DOING" || status === "DONE") {
    return status;
  }

  return undefined;
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("ko-KR", {
    month: "short",
    day: "numeric",
    weekday: "short",
  }).format(date);
}
