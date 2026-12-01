'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { POSTURE_QUIZ_QUESTIONS } from '@/data/office-funnel';
import { evaluatePostureQuiz } from '@/lib/fitness-math';
import { useFunnel } from '@/context/FunnelContext';
import { Scroll3DSection, Tilt3DCard } from '@/components/motion/Motion3D';

export function PostureQuiz() {
  const { attachDiagnosticAndScroll } = useFunnel();
  const [answers, setAnswers] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const lockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const total = POSTURE_QUIZ_QUESTIONS.length;
  const isFinished = answers.length >= total;
  const safeStepIdx = Math.min(answers.length, total - 1);
  const currentQuestion = POSTURE_QUIZ_QUESTIONS[safeStepIdx];

  useEffect(() => {
    return () => {
      if (lockTimerRef.current) {
        clearTimeout(lockTimerRef.current);
      }
    };
  }, []);

  const handleSelect = (optionIndex: number) => {
    if (locked || isFinished) return;
    setLocked(true);
    setAnswers((prev) => {
      if (prev.length >= total) return prev;
      return [...prev, optionIndex];
    });
    if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
    lockTimerRef.current = setTimeout(() => {
      setLocked(false);
    }, 240);
  };

  const handleReset = () => {
    if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
    setLocked(false);
    setAnswers([]);
  };

  const evaluation = isFinished
    ? evaluatePostureQuiz(
        POSTURE_QUIZ_QUESTIONS.map((q, idx) => q.options[answers[idx] ?? 0]?.score ?? 0),
        POSTURE_QUIZ_QUESTIONS.map((q, idx) => q.options[answers[idx] ?? 0]?.tag ?? ''),
      )
    : null;

  return (
    <Scroll3DSection id="test-tu-the" className="py-16 md:py-24 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <Tilt3DCard
          intensity={6}
          className="rounded-[2.25rem] bg-slate-950 text-white p-6 sm:p-10 border border-slate-800 shadow-2xl"
        >
          <div className="flex items-center justify-between gap-3 mb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
              Sàng Lọc Thói Quen Ngồi Văn Phòng 30s
            </span>
            <div className="flex items-center gap-3 shrink-0">
              {!isFinished ? (
                <span className="font-mono text-xs text-slate-400">
                  {safeStepIdx + 1} / {total}
                </span>
              ) : null}
              {answers.length > 0 ? (
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Làm lại
                </button>
              ) : null}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {!isFinished && currentQuestion ? (
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <h3 className="text-xl sm:text-2xl font-extrabold leading-snug">
                  {currentQuestion.question}
                </h3>

                <div className="grid grid-cols-1 gap-2.5">
                  {currentQuestion.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={locked}
                      onClick={() => handleSelect(idx)}
                      className="text-left p-4 rounded-2xl bg-white/5 hover:bg-emerald-500/20 disabled:opacity-60 border border-white/10 hover:border-emerald-400 text-sm text-slate-200 hover:text-white transition-all cursor-pointer disabled:cursor-wait"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : evaluation ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-4"
              >
                <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">
                  {evaluation.badgeLabel}
                </span>
                <h3 className="text-2xl font-extrabold text-white">{evaluation.headline}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{evaluation.explanation}</p>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  {evaluation.disclaimer}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    attachDiagnosticAndScroll({
                      type: 'posture',
                      summary: evaluation.summaryForPt,
                      recommendedPackageId: 'goi-cuu-non',
                      audience: 'office',
                    })
                  }
                  className="w-full py-4 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  Đính Kèm Kết Quả &amp; Tư Vấn Cùng Thành Đạt
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </Tilt3DCard>
      </div>
    </Scroll3DSection>
  );
}
