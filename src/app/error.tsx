"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="page-shell">
      <section className="empty-state">
        <p className="eyebrow">오류</p>
        <h1>Todo 앱을 불러오지 못했습니다.</h1>
        <p>{error.message || "데이터베이스 연결과 환경 변수를 확인해 주세요."}</p>
        <button className="primary-button" onClick={reset}>
          다시 시도
        </button>
      </section>
    </main>
  );
}
