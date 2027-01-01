'use client';
// src/components/exam/ResultReview.tsx
// 채점 결과 목록 — O/X와 4지선다, '틀린 문제 다시 풀기' 결과가 함께 쓴다.
//   틀린 문제: 내 답 · 정답 · 해설을 바로 보여 주고, 긴 문제만 두 줄로 접는다.
//   맞힌 문제: '전체'에서만 보이고, 해설은 눌러야 펼쳐진다.
import { useEffect, useRef, useState } from 'react';
import { formatCorrectAnswer, isAnswerCorrect, Question } from '@/lib/examService';

interface Props {
  items: Question[];
  answers: Record<string, string>;
  numberOf: (id: string) => number;   // 시험지에서의 원래 문제 번호
}

function ReviewCard({ item, myAnswer, number }: { item: Question; myAnswer?: string; number: number }) {
  const [open, setOpen] = useState(false);
  const [isCut, setIsCut] = useState(false);
  const textRef = useRef<HTMLParagraphElement>(null);

  // 문제가 실제로 잘렸는지 잰다 (화면 너비가 바뀌면 다시 잰다)
  useEffect(() => {
    const el = textRef.current;
    if (!el || open) return;
    const measure = () => setIsCut(el.scrollHeight > el.clientHeight + 1);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, item.text]);

  const correct = isAnswerCorrect(myAnswer, item.answer);
  const options = item.type === 'multiple' ? item.options ?? [] : [];
  const hidesExplanation = correct && !!item.explanation;
  const canOpen = isCut || options.length > 0 || hidesExplanation;
  const openLabel = hidesExplanation
    ? '문제와 해설 보기'
    : options.length > 0 ? '문제와 보기 전체 보기' : '문제 전체 보기';

  return (
    <li className="bg-white border border-[#dfe4ec] rounded-xl p-4">
      <div className="flex gap-2 text-sm font-semibold mb-1">
        <span>{number}번</span>
        <span className={correct ? 'text-[#1f7a45]' : 'text-[#b42323]'}>{correct ? '정답' : '오답'}</span>
      </div>
      <p ref={textRef} className={`text-[15px] leading-relaxed ${open ? '' : 'line-clamp-2'}`}>{item.text}</p>

      {open && options.length > 0 && (
        <ol className="mt-2 text-[15px] text-[#4d586b]">
          {options.map((opt, i) => (
            <li key={i} className="flex gap-2 py-1">
              <span className="shrink-0">{i + 1}번</span>
              <span>{opt}</span>
            </li>
          ))}
        </ol>
      )}

      {canOpen && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(v => !v)}
          className="block min-h-[44px] text-left text-sm font-medium text-[#1d4fb8] hover:text-[#163f94]"
        >
          {open ? '접기' : openLabel}
        </button>
      )}

      {!correct && (
        <dl className={`grid grid-cols-[48px_1fr] gap-x-3 gap-y-1 border-t border-[#dfe4ec] pt-3 text-[15px] ${canOpen ? '' : 'mt-3'}`}>
          <dt className="text-[#667085]">내 답</dt>
          <dd className="font-semibold text-[#b42323]">
            {myAnswer ? formatCorrectAnswer({ ...item, answer: myAnswer }) : '고르지 않음'}
          </dd>
          <dt className="text-[#667085]">정답</dt>
          <dd className="font-semibold text-[#1f7a45]">{formatCorrectAnswer(item)}</dd>
        </dl>
      )}

      {item.explanation && (!correct || open) && (
        <p className="mt-2 rounded-lg bg-[#eef3fc] p-3 text-[15px] leading-relaxed">{item.explanation}</p>
      )}
    </li>
  );
}

export default function ResultReview({ items, answers, numberOf }: Props) {
  const wrong = items.filter(item => !isAnswerCorrect(answers[item.id], item.answer));
  const [showAll, setShowAll] = useState(wrong.length === 0);
  const shown = showAll ? items : wrong;

  const tab = (active: boolean) =>
    `flex-1 min-h-[44px] rounded-lg text-[15px] ${active ? 'bg-white text-[#163f94] font-semibold' : 'text-[#4d586b]'}`;

  return (
    <section className="text-[#1b2230] break-keep [overflow-wrap:anywhere]">
      {wrong.length > 0 ? (
        <div className="flex gap-1 p-1 mb-4 bg-[#e8ecf2] rounded-xl">
          <button type="button" aria-pressed={!showAll} onClick={() => setShowAll(false)} className={tab(!showAll)}>
            틀린 문제 {wrong.length}
          </button>
          <button type="button" aria-pressed={showAll} onClick={() => setShowAll(true)} className={tab(showAll)}>
            전체 {items.length}
          </button>
        </div>
      ) : (
        <p className="mb-4 rounded-xl bg-[#eef3fc] px-4 py-3 text-[15px] font-semibold text-[#163f94]">모두 맞혔어요</p>
      )}
      <ul className="space-y-3">
        {shown.map(item => (
          <ReviewCard key={item.id} item={item} myAnswer={answers[item.id]} number={numberOf(item.id)} />
        ))}
      </ul>
    </section>
  );
}
