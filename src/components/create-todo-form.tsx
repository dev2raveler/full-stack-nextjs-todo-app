"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";

import { createTodo, type CreateTodoState } from "@/app/actions";

const initialState: CreateTodoState = {
  ok: false,
  message: "",
};

export function CreateTodoForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction] = useActionState(createTodo, initialState);

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
    }
  }, [state.ok, state.submittedAt]);

  return (
    <form ref={formRef} action={formAction} className="todo-form">
      <div className="form-grid">
        <label className="field title-field">
          <span>할 일</span>
          <input name="title" placeholder="예: 결제 실패 케이스 재현하고 원인 기록" maxLength={120} />
          {state.fieldErrors?.title ? <small>{state.fieldErrors.title[0]}</small> : null}
        </label>

        <label className="field">
          <span>우선순위</span>
          <select name="priority" defaultValue="MEDIUM">
            <option value="HIGH">높음</option>
            <option value="MEDIUM">보통</option>
            <option value="LOW">낮음</option>
          </select>
        </label>

        <label className="field">
          <span>마감일</span>
          <input name="dueDate" type="date" />
        </label>

        <label className="field note-field">
          <span>메모</span>
          <textarea
            name="note"
            placeholder="맥락, 의사결정, 다음 액션을 짧게 남겨보세요."
            rows={3}
            maxLength={500}
          />
          {state.fieldErrors?.note ? <small>{state.fieldErrors.note[0]}</small> : null}
        </label>
      </div>

      <div className="form-footer">
        <p aria-live="polite" className={state.ok ? "form-message success" : "form-message"}>
          {state.message}
        </p>
        <SubmitButton />
      </div>
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" className="primary-button" disabled={pending}>
      {pending ? "추가 중..." : "Todo 추가"}
    </button>
  );
}
