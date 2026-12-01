import React from 'react';
import { PT_PROFILE } from '@/data/pt-profile';

interface HorizontalSloganBannerProps {
  direction?: 'left' | 'right';
  variant?: 'dark' | 'emerald';
}

const ITEMS = Array.from({ length: 10 });

/**
 * Banner chạy NGANG — chỉ hiển thị duy nhất câu Slogan "No Excuses - Just Lift"
 */
export function HorizontalSloganBanner({
  direction = 'left',
  variant = 'dark',
}: HorizontalSloganBannerProps) {
  const isDark = variant === 'dark';

  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden select-none py-3.5 border-y ${
        isDark
          ? 'bg-slate-950 text-white border-slate-800'
          : 'bg-emerald-500 text-slate-950 border-emerald-600/30'
      }`}
    >
      <div className={direction === 'left' ? 'animate-marquee-left' : 'animate-marquee-right'}>
        {[0, 1].map((group) => (
          <div key={group} className="flex items-center shrink-0">
            {ITEMS.map((_, idx) => (
              <span
                key={idx}
                className="font-mono text-xs sm:text-sm font-extrabold uppercase tracking-[0.24em] px-10 shrink-0"
              >
                {PT_PROFILE.slogan}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Hai dải Banner chạy DỌC hai bên mép Trái & Phải — chỉ hiển thị duy nhất "No Excuses - Just Lift"
 * Lưu ý CSS writing-mode: vertical-rl khiến trục block là trục ngang -> phải dùng paddingTop/Bottom vật lý
 * để tránh dính chữ giữa các vòng lặp (BUG-03).
 */
export function VerticalSloganRails() {
  const verticalItems = Array.from({ length: 12 });

  return (
    <>
      {/* Dải chạy dọc bên TRÁI (chạy từ dưới lên trên) */}
      <aside
        aria-hidden="true"
        className="hidden md:flex fixed top-16 bottom-0 left-0 w-9 z-30 pointer-events-none select-none overflow-hidden bg-slate-950 text-white border-r border-slate-800 items-center justify-center"
      >
        <div className="animate-marquee-up">
          {[0, 1].map((group) => (
            <div key={group} className="flex flex-col items-center shrink-0">
              {verticalItems.map((_, idx) => (
                <span
                  key={idx}
                  style={{
                    writingMode: 'vertical-rl',
                    paddingTop: '2.25rem',
                    paddingBottom: '2.25rem',
                  }}
                  className="rotate-180 block font-mono text-[11px] font-extrabold uppercase tracking-[0.25em] text-white shrink-0 whitespace-nowrap"
                >
                  {PT_PROFILE.slogan}
                </span>
              ))}
            </div>
          ))}
        </div>
      </aside>

      {/* Dải chạy dọc bên PHẢI (chạy từ trên xuống dưới) */}
      <aside
        aria-hidden="true"
        className="hidden md:flex fixed top-16 bottom-0 right-0 w-9 z-30 pointer-events-none select-none overflow-hidden bg-slate-950 text-white border-l border-slate-800 items-center justify-center"
      >
        <div className="animate-marquee-down">
          {[0, 1].map((group) => (
            <div key={group} className="flex flex-col items-center shrink-0">
              {verticalItems.map((_, idx) => (
                <span
                  key={idx}
                  style={{
                    writingMode: 'vertical-rl',
                    paddingTop: '2.25rem',
                    paddingBottom: '2.25rem',
                  }}
                  className="block font-mono text-[11px] font-extrabold uppercase tracking-[0.25em] text-white shrink-0 whitespace-nowrap"
                >
                  {PT_PROFILE.slogan}
                </span>
              ))}
            </div>
          ))}
        </div>
      </aside>
    </>
  );
}
