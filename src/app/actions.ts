"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

const prioritySchema = z.enum(["LOW", "MEDIUM", "HIGH"]);
const statusSchema = z.enum(["TODO", "DOING", "DONE"]);

const createTodoSchema = z.object({
  title: z.string().trim().min(1, "할 일을 입력하세요.").max(120, "제목은 120자 이하로 입력하세요."),
  note: z.string().trim().max(500, "메모는 500자 이하로 입력하세요.").optional(),
  priority: prioritySchema.default("MEDIUM"),
  dueDate: z.string().trim().optional(),
});

export type CreateTodoState = {
  ok: boolean;
  message: string;
  fieldErrors?: Partial<Record<keyof z.infer<typeof createTodoSchema>, string[]>>;
  submittedAt?: number;
};

export async function createTodo(
  _previousState: CreateTodoState,
  formData: FormData,
): Promise<CreateTodoState> {
  const parsed = createTodoSchema.safeParse({
    title: formData.get("title"),
    note: formData.get("note") || undefined,
    priority: formData.get("priority") || "MEDIUM",
    dueDate: formData.get("dueDate") || undefined,
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: "입력값을 다시 확인해 주세요.",
      fieldErrors: parsed.error.flatten().fieldErrors,
      submittedAt: Date.now(),
    };
  }

  const dueDate = parseDate(parsed.data.dueDate);

  await prisma.todo.create({
    data: {
      title: parsed.data.title,
      note: emptyToNull(parsed.data.note),
      priority: parsed.data.priority,
      dueDate,
    },
  });

  revalidatePath("/");

  return {
    ok: true,
    message: "할 일을 추가했습니다.",
    submittedAt: Date.now(),
  };
}

export async function updateTodoStatus(formData: FormData) {
  const id = z.string().cuid().parse(formData.get("id"));
  const status = statusSchema.parse(formData.get("status"));

  await prisma.todo.update({
    where: { id },
    data: {
      status,
      completedAt: status === "DONE" ? new Date() : null,
    },
  });

  revalidatePath("/");
}

export async function deleteTodo(formData: FormData) {
  const id = z.string().cuid().parse(formData.get("id"));

  await prisma.todo.delete({
    where: { id },
  });

  revalidatePath("/");
}

function emptyToNull(value: string | undefined) {
  return value && value.length > 0 ? value : null;
}

function parseDate(value: string | undefined) {
  if (!value) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return Number.isNaN(date.getTime()) ? null : date;
}
