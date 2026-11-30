'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { GENERAL_FAQS } from '@/data/pt-profile';
import { Scroll3DSection } from '@/components/motion/Motion3D';

interface ProcessAndFaqProps {
  priorityCategory?: 'general' | 'office' | 'student';
}

export function ProcessAndFaq({ priorityCategory = 'general' }: ProcessAndFaqProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const sortedFaqs = [...GENERAL_FAQS].sort((a, b) => {
    if (a.category === priorityCategory && b.category !== priorityCategory) return -1;
    if (b.category === priorityCategory && a.category !== priorityCategory) return 1;
    return 0;
  });

  return (
    <Scroll3DSection className="py-16 md:py-24 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Giải đáp ngắn gọn
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5 tracking-tight">
            Câu Hỏi Thường Gặp
          </h2>
        </div>

        <div className="space-y-3">
          {sortedFaqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full text-left p-5 flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="font-bold text-slate-900 text-sm sm:text-base">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-emerald-600' : ''
                    }`}
                  />
                </button>
                {isOpen ? (
                  <div className="px-5 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3.5">
                    {faq.answer}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </Scroll3DSection>
  );
}
