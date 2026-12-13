import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FOREX_101_CHAPTERS,
  FOREX_101_FAQS,
  FOREX_101_OUTCOMES,
  FOREX_101_QUIZ,
} from '../data/course';
import { ArticleVisual } from '../components/Visuals';

const STORAGE_KEY = 'sinvest-forex101-done';

export const CoursePage: React.FC = () => {
  const [doneSlugs, setDoneSlugs] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [openChapters, setOpenChapters] = useState<Record<string, boolean>>(() => ({
    'chuong-1': true,
    'chuong-2': true,
  }));

  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(doneSlugs));
    } catch {}
  }, [doneSlugs]);

  const allLessons = useMemo(
    () => FOREX_101_CHAPTERS.flatMap((c) => c.lessons.filter((l) => !l.comingSoon)),
    []
  );

  const nextLesson = useMemo(
    () => allLessons.find((l) => !doneSlugs.includes(l.slug)) ?? allLessons[0],
    [allLessons, doneSlugs]
  );

  const completedCount = doneSlugs.filter((s) => allLessons.some((l) => l.slug === s)).length;
  const pct = Math.round((completedCount / allLessons.length) * 100);

  const toggleLessonDone = (slug: string) => {
    setDoneSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const allOpen = FOREX_101_CHAPTERS.every((c) => openChapters[c.id]);
  const toggleExpandAll = () => {
    const nextState: Record<string, boolean> = {};
    FOREX_101_CHAPTERS.forEach((c) => {
      nextState[c.id] = !allOpen;
    });
    setOpenChapters(nextState);
  };

  const quizScore = FOREX_101_QUIZ.filter((q) => quizAnswers[q.id] === q.correctIndex).length;

  return (
    <div className="relative isolate">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[48rem] overflow-hidden [mask-image:linear-gradient(to_bottom,#000_40%,transparent)]"
        aria-hidden="true"
      >
        <div className="aurora aurora-soft" />
      </div>

      <div className="mx-auto max-w-[1240px] px-5 pt-24 sm:px-8 sm:pt-28">
        {/* Breadcrumb */}
        <nav aria-label="Đường dẫn" className="text-[0.84rem] text-muted">
          <ol className="flex items-center gap-1.5">
            <li>
              <Link to="/" className="transition-colors hover:text-strong hover:underline">
                Trang chủ
              </Link>
            </li>
            <li className="opacity-60">›</li>
            <li>
              <Link
                to="/chuyen-muc/khoa-hoc-forex-cho-nguoi-moi-bat-dau"
                className="transition-colors hover:text-strong hover:underline"
              >
                Khóa học
              </Link>
            </li>
            <li className="opacity-60">›</li>
            <li className="font-medium text-soft">Forex 101</li>
          </ol>
        </nav>

        {/* Course Overview Hero Panel */}
        <section className="glass mt-5 p-6 sm:p-8">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_25rem] lg:items-center">
            <div>
              <p className="num flex flex-wrap items-center gap-2 text-[0.8125rem] text-muted">
                <span className="font-semibold text-accent">Khóa học miễn phí</span>
                <span>·</span>
                <span>Cập nhật 07/12/2026</span>
              </p>
              <h1 className="mt-2.5 font-display text-3xl font-bold text-strong sm:text-5xl">
                Forex 101
              </h1>
              <p className="mt-4 max-w-[38rem] text-[1.05rem] leading-relaxed text-soft">
                Khóa nhập môn cho người chưa từng giao dịch forex. Bạn học cách tính pip, lot, ký quỹ và chi phí một lệnh, tập đặt lệnh có dừng lỗ trên tài khoản demo, tự kiểm giấy phép sàn, rồi mới tính tới tài khoản thật nhỏ.
              </p>
              <p className="mt-3 max-w-[38rem] text-[0.92rem] text-muted">
                <b className="font-semibold text-soft">Dành cho:</b> Người chưa từng giao dịch forex, hoặc đã thử tài khoản demo nhưng muốn học lại từ phần gốc có hệ thống.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-5">
                <Link to={`/${nextLesson.slug}`} className="btn btn-primary max-sm:w-full">
                  <span>
                    {completedCount === 0
                      ? 'Bắt đầu học Bài 1'
                      : `Học tiếp Bài ${nextLesson.number}`}
                  </span>
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </Link>

                <div className="min-w-52 flex-1 sm:max-w-80">
                  <div className="flex items-center justify-between text-[0.8125rem]">
                    <span className="num text-muted">
                      Đã hoàn thành <b className="text-strong">{completedCount}</b>/{allLessons.length} bài ({pct}%)
                    </span>
                    {completedCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setDoneSlugs([])}
                        className="cursor-pointer text-xs text-faint hover:text-rose"
                      >
                        Đặt lại
                      </button>
                    )}
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-tint/10">
                    <div
                      className="h-full rounded-full bg-success transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Stats 2x2 */}
            <dl className="grid grid-cols-2 border-t border-line pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <div className="border-b border-r border-line pb-4 pr-4">
                <dt className="text-xs text-muted">Trình độ</dt>
                <dd className="mt-1 font-display text-xl font-semibold text-strong">Nhập môn</dd>
              </div>
              <div className="border-b border-line pb-4 pl-4">
                <dt className="text-xs text-muted">Thời lượng ước tính</dt>
                <dd className="num mt-1 font-display text-xl font-semibold text-strong">9 giờ 25 phút</dd>
              </div>
              <div className="border-r border-line pr-4 pt-4">
                <dt className="text-xs text-muted">Chương</dt>
                <dd className="num mt-1 font-display text-xl font-semibold text-strong">9</dd>
              </div>
              <div className="pl-4 pt-4">
                <dt className="text-xs text-muted">Bài học</dt>
                <dd className="num mt-1 font-display text-xl font-semibold text-strong">
                  {allLessons.length}{' '}
                  <span className="font-sans text-xs font-normal text-muted">(+1 sắp có)</span>
                </dd>
              </div>
            </dl>
          </div>

          {/* Learning Outcomes */}
          <div className="mt-7 border-t border-line pt-6">
            <h2 className="font-display text-[1.0625rem] font-semibold text-strong">
              Học xong khóa này, bạn sẽ
            </h2>
            <ul className="mt-3.5 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
              {FOREX_101_OUTCOMES.map((item) => (
                <li key={item} className="flex gap-2.5 text-[0.92rem] leading-snug text-soft">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z"
                    />
                  </svg>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Main Curriculum + Sticky Chapter Rail */}
        <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
          {/* Left: Chapters, Quiz, FAQ */}
          <div>
            <div className="flex items-center justify-between">
              <h2 id="giao-trinh" className="font-display text-2xl font-bold text-strong sm:text-3xl">
                Giáo trình chi tiết
              </h2>
              <button
                type="button"
                onClick={toggleExpandAll}
                className="cursor-pointer font-display text-sm font-semibold text-accent hover:underline"
              >
                {allOpen ? 'Thu gọn tất cả' : 'Mở tất cả 9 chương'}
              </button>
            </div>

            <ol className="mt-4 divide-y divide-line border-y border-line">
              {FOREX_101_CHAPTERS.map((ch) => {
                const isOpen = !!openChapters[ch.id];
                const chActiveLessons = ch.lessons.filter((l) => !l.comingSoon);
                const chDone = chActiveLessons.filter((l) => doneSlugs.includes(l.slug)).length;
                const isComplete = chDone === chActiveLessons.length && chActiveLessons.length > 0;

                return (
                  <li key={ch.id} id={ch.id} className="scroll-mt-24">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenChapters((prev) => ({ ...prev, [ch.id]: !prev[ch.id] }))
                      }
                      className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left transition-colors hover:text-accent"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="num block text-[0.8125rem] text-muted">
                          <span className="font-semibold text-accent">Chương {ch.number}</span> ·{' '}
                          <span className={isComplete ? 'font-semibold text-success' : ''}>
                            {chDone}/{ch.lessons.length} bài
                          </span>{' '}
                          · {ch.durationText}
                        </span>
                        <span className="mt-1 block font-display text-[1.1rem] font-semibold text-strong">
                          {ch.title}
                        </span>
                      </span>
                      <svg
                        className={`h-5 w-5 shrink-0 text-soft transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                      </svg>
                    </button>

                    {isOpen && (
                      <ol className="space-y-3 pb-6 pt-1">
                        {ch.lessons.map((lesson) => {
                          const isDone = doneSlugs.includes(lesson.slug);
                          const isNext = !lesson.comingSoon && nextLesson.slug === lesson.slug && !isDone;
                          const visualMap: Record<string, string> = {
                            chart: 'smc',
                            clock: 'gold',
                            shield: 'regulator',
                            calc: 'backtest',
                            terminal: 'demo',
                            risk: 'propfirm',
                            plan: 'plan',
                          };

                          return (
                            <li key={lesson.number} className="flex items-center gap-3 sm:gap-4">
                              {/* Number / Check Node */}
                              <button
                                type="button"
                                disabled={lesson.comingSoon}
                                onClick={() => toggleLessonDone(lesson.slug)}
                                title={isDone ? 'Bỏ đánh dấu đã học' : 'Đánh dấu đã học'}
                                className={`hidden h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full border font-display text-sm font-bold transition-all sm:inline-grid ${
                                  lesson.comingSoon
                                    ? 'border-dashed border-line-strong text-muted cursor-not-allowed'
                                    : isDone
                                    ? 'border-success bg-success text-on-brand'
                                    : isNext
                                    ? 'border-accent bg-brand/20 text-accent ring-4 ring-brand/15'
                                    : 'border-accent/35 bg-brand/10 text-accent hover:border-accent'
                                }`}
                              >
                                {isDone ? '✓' : lesson.number}
                              </button>

                              {/* Lesson Card */}
                              <div
                                className={`glass glass-hover flex flex-1 items-center gap-3.5 !rounded-2xl p-3 sm:gap-4 ${
                                  isNext ? 'ring-1 ring-accent/50' : ''
                                }`}
                              >
                                <Link
                                  to={lesson.comingSoon ? '#' : `/${lesson.slug}`}
                                  className="thumb relative aspect-[3/2] w-20 shrink-0 overflow-hidden rounded-xl border border-line bg-card-2 sm:w-32"
                                >
                                  <ArticleVisual type={visualMap[lesson.visualTheme] ?? 'backtest'} />
                                </Link>

                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-2 text-xs">
                                    <span className="num text-muted">
                                      <b className="font-semibold text-accent">Bài {lesson.number}</b> ·{' '}
                                      {lesson.readMinutes} phút đọc
                                    </span>
                                    {isDone && (
                                      <span className="rounded-full bg-success/15 px-2 py-0.5 font-semibold text-success">
                                        ✓ Đã học
                                      </span>
                                    )}
                                    {isNext && (
                                      <span className="rounded-full bg-brand/20 px-2 py-0.5 font-semibold text-accent">
                                        Học tiếp
                                      </span>
                                    )}
                                    {lesson.comingSoon && (
                                      <span className="rounded-full bg-tint/10 px-2 py-0.5 font-semibold text-muted">
                                        Sắp có
                                      </span>
                                    )}
                                  </div>

                                  {lesson.comingSoon ? (
                                    <p className="mt-1 font-display text-[1rem] font-semibold text-muted">
                                      {lesson.title}
                                    </p>
                                  ) : (
                                    <Link
                                      to={`/${lesson.slug}`}
                                      className="mt-1 block font-display text-[1rem] font-semibold leading-snug text-strong transition-colors hover:text-accent sm:text-[1.06rem]"
                                    >
                                      {lesson.title}
                                    </Link>
                                  )}
                                </div>

                                {!lesson.comingSoon && (
                                  <button
                                    type="button"
                                    onClick={() => toggleLessonDone(lesson.slug)}
                                    className={`shrink-0 cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                                      isDone
                                        ? 'border-success/40 bg-success/15 text-success'
                                        : 'border-tint/12 bg-tint/[0.04] text-muted hover:border-tint/30 hover:text-strong'
                                    }`}
                                  >
                                    {isDone ? 'Đã xong' : 'Đánh dấu'}
                                  </button>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ol>
                    )}
                  </li>
                );
              })}
            </ol>

            {/* Interactive Self-Check Quiz */}
            <section id="trac-nghiem" className="glass mt-14 p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="tag">Tự kiểm tra nhanh</p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-strong">
                    Trắc nghiệm nền tảng Forex 101
                  </h2>
                </div>
                {quizSubmitted && (
                  <span className="rounded-full bg-brand/20 px-3.5 py-1 font-display text-sm font-bold text-accent">
                    Kết quả: {quizScore}/{FOREX_101_QUIZ.length} câu đúng
                  </span>
                )}
              </div>

              <div className="mt-6 space-y-6">
                {FOREX_101_QUIZ.map((q, qIdx) => {
                  const picked = quizAnswers[q.id];
                  return (
                    <div key={q.id} className="rounded-2xl border border-line bg-tint/[0.02] p-4 sm:p-5">
                      <p className="font-display text-[1.02rem] font-semibold text-strong">
                        Câu {qIdx + 1}: {q.question}
                      </p>
                      <div className="mt-3.5 space-y-2">
                        {q.options.map((opt, oIdx) => {
                          const isSelected = picked === oIdx;
                          const isRight = quizSubmitted && oIdx === q.correctIndex;
                          const isWrong = quizSubmitted && isSelected && oIdx !== q.correctIndex;

                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={quizSubmitted}
                              onClick={() =>
                                setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                              }
                              className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-[0.94rem] transition-colors ${
                                isRight
                                  ? 'border-success/50 bg-success/15 text-strong'
                                  : isWrong
                                  ? 'border-rose/50 bg-rose/15 text-strong'
                                  : isSelected
                                  ? 'border-accent bg-brand/15 text-strong'
                                  : 'border-tint/12 bg-tint/[0.03] text-soft hover:border-tint/25'
                              }`}
                            >
                              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-current text-xs font-bold">
                                {String.fromCharCode(65 + oIdx)}
                              </span>
                              <span className="flex-1">{opt}</span>
                              {isRight && <span className="text-xs font-bold text-success">Đúng</span>}
                              {isWrong && <span className="text-xs font-bold text-rose">Sai</span>}
                            </button>
                          );
                        })}
                      </div>
                      {quizSubmitted && (
                        <p className="mt-3 rounded-xl bg-tint/[0.04] p-3 text-sm leading-relaxed text-soft">
                          <strong className="text-accent">Giải thích:</strong> {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                {!quizSubmitted ? (
                  <button
                    type="button"
                    onClick={() => setQuizSubmitted(true)}
                    className="btn btn-primary"
                  >
                    Chấm điểm bài làm
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setQuizAnswers({});
                      setQuizSubmitted(false);
                    }}
                    className="btn btn-ghost"
                  >
                    Làm lại trắc nghiệm
                  </button>
                )}
              </div>
            </section>

            {/* FAQs */}
            <section className="mt-14">
              <h2 className="font-display text-2xl font-bold text-strong">Câu hỏi thường gặp</h2>
              <div className="mt-4 divide-y divide-line border-y border-line">
                {FOREX_101_FAQS.map((f) => (
                  <details key={f.q} className="group py-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-[1.05rem] font-semibold text-strong hover:text-accent">
                      <span>{f.q}</span>
                      <span className="text-muted transition-transform group-open:rotate-180">⌄</span>
                    </summary>
                    <p className="mt-3 leading-relaxed text-soft">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>

            {/* Risk Notice */}
            <section className="mt-10 rounded-2xl border border-accent/25 bg-card p-5 text-sm leading-relaxed text-soft">
              <p className="font-display font-semibold text-strong">
                ⚠ Lưu ý rủi ro khi giao dịch Forex và CFD
              </p>
              <p className="mt-1.5 text-muted">
                Giao dịch ký quỹ ngoại hối và CFD sử dụng đòn bẩy cao tiềm ẩn nguy cơ mất toàn bộ số vốn đầu tư. Chỉ giao dịch bằng khoản tiền nhàn rỗi mà bạn hoàn toàn chấp nhận được rủi ro.
              </p>
            </section>
          </div>

          {/* Right Sticky Progress Sidebar */}
          <aside className="glass sticky top-24 hidden p-5 lg:block">
            <p className="font-display text-sm font-semibold text-strong">Tiến độ theo chương</p>
            <p className="num mt-1 text-xs text-muted">
              {completedCount}/{allLessons.length} bài hoàn thành
            </p>

            {/* Segmented Bar */}
            <div className="mt-3 flex gap-1">
              {FOREX_101_CHAPTERS.map((ch) => {
                const active = ch.lessons.filter((l) => !l.comingSoon);
                const done = active.filter((l) => doneSlugs.includes(l.slug)).length;
                const full = done === active.length && active.length > 0;
                return (
                  <span
                    key={ch.id}
                    className={`h-1.5 flex-1 rounded-full ${
                      full ? 'bg-success' : done > 0 ? 'bg-accent' : 'bg-tint/10'
                    }`}
                  />
                );
              })}
            </div>

            <ol className="mt-5 space-y-1.5 text-sm">
              {FOREX_101_CHAPTERS.map((ch) => {
                const active = ch.lessons.filter((l) => !l.comingSoon);
                const done = active.filter((l) => doneSlugs.includes(l.slug)).length;
                return (
                  <li key={ch.id}>
                    <a
                      href={`#${ch.id}`}
                      onClick={() =>
                        setOpenChapters((prev) => ({ ...prev, [ch.id]: true }))
                      }
                      className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-soft transition-colors hover:bg-tint/[0.05] hover:text-strong"
                    >
                      <span className="truncate">
                        <b className="num text-xs text-accent">C{ch.number}.</b> {ch.title}
                      </span>
                      <span className="num shrink-0 text-xs text-faint">
                        {done}/{active.length}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ol>

            <a
              href="#trac-nghiem"
              className="mt-4 block rounded-xl border border-tint/10 bg-tint/[0.03] px-3 py-2.5 text-center font-display text-xs font-semibold text-accent hover:border-accent/40"
            >
              Làm trắc nghiệm kiểm tra →
            </a>
          </aside>
        </div>
      </div>
    </div>
  );
};
