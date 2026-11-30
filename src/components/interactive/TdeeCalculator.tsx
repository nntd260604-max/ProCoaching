'use client';

import React, { useMemo, useState } from 'react';
import { ArrowRight, Flame, Footprints } from 'lucide-react';
import {
  ActivityMultiplier,
  AudienceMode,
  calculateScientificTdee,
  FitnessGoal,
  Gender,
} from '@/lib/fitness-math';
import { useFunnel } from '@/context/FunnelContext';
import { DepthLayer, Scroll3DSection, Tilt3DCard } from '@/components/motion/Motion3D';

interface TdeeCalculatorProps {
  defaultAudienceMode?: AudienceMode;
}

const DAILY_STEPS_OPTIONS: {
  value: ActivityMultiplier;
  stepsRange: string;
  hint: string;
}[] = [
  {
    value: 1.2,
    stepsRange: 'Dưới 4.000 bước/ngày',
    hint: 'Ít đi lại • Ngồi bàn giấy / Lớp học',
  },
  {
    value: 1.375,
    stepsRange: '4.000 – 7.500 bước/ngày',
    hint: 'Đi lại sinh hoạt bình thường',
  },
  {
    value: 1.55,
    stepsRange: '7.500 – 10.000 bước/ngày',
    hint: 'Năng động • Đi bộ khá nhiều',
  },
  {
    value: 1.725,
    stepsRange: 'Trên 10.000 bước/ngày',
    hint: 'Di chuyển liên tục trong ngày',
  },
];

export function TdeeCalculator({ defaultAudienceMode = 'office' }: TdeeCalculatorProps) {
  const { attachDiagnosticAndScroll } = useFunnel();

  const [audienceMode, setAudienceMode] = useState<AudienceMode>(defaultAudienceMode);
  const [gender, setGender] = useState<Gender>('male');
  const [age, setAge] = useState<number>(defaultAudienceMode === 'student' ? 20 : 28);
  const [heightCm, setHeightCm] = useState<number>(168);
  const [weightKg, setWeightKg] = useState<number>(66);
  const [activity, setActivity] = useState<ActivityMultiplier>(1.375);
  const [goal, setGoal] = useState<FitnessGoal>('fat-loss');

  const activeStepsOption =
    DAILY_STEPS_OPTIONS.find((o) => o.value === activity) || DAILY_STEPS_OPTIONS[1];

  const result = useMemo(
    () =>
      calculateScientificTdee({
        gender,
        age,
        heightCm,
        weightKg,
        activityMultiplier: activity,
        stepsLabel: activeStepsOption.stepsRange,
        goal,
        audienceMode,
      }),
    [gender, age, heightCm, weightKg, activity, activeStepsOption.stepsRange, goal, audienceMode],
  );

  return (
    <Scroll3DSection id="cong-cu-tdee" className="py-16 md:py-24 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            ProCoaching • Công cụ tham khảo khoa học
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1.5 tracking-tight">
            Tính TDEE Theo Bước Chân Mỗi Ngày
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2">
            Ước tính mức tiêu hao dựa trên số bước đi bộ trung bình trên điện thoại của bạn.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-6 rounded-[2rem] bg-white border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-100">
              <button
                type="button"
                onClick={() => setAudienceMode('office')}
                className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  audienceMode === 'office' ? 'bg-slate-950 text-white' : 'text-slate-600'
                }`}
              >
                Dân Văn Phòng
              </button>
              <button
                type="button"
                onClick={() => setAudienceMode('student')}
                className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  audienceMode === 'student' ? 'bg-emerald-600 text-white' : 'text-slate-600'
                }`}
              >
                Sinh Viên
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {(['male', 'female'] as Gender[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={`py-2.5 rounded-xl border text-xs sm:text-sm font-bold cursor-pointer ${
                    gender === g
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  {g === 'male' ? 'Nam' : 'Nữ'}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <label htmlFor="tdee-age" className="block text-[11px] text-slate-500">
                  Tuổi
                </label>
                <div className="font-mono text-base font-extrabold text-slate-900 mb-1">{age}</div>
                <input
                  id="tdee-age"
                  type="range"
                  min={16}
                  max={55}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <label htmlFor="tdee-height" className="block text-[11px] text-slate-500">
                  Cao (cm)
                </label>
                <div className="font-mono text-base font-extrabold text-slate-900 mb-1">
                  {heightCm}
                </div>
                <input
                  id="tdee-height"
                  type="range"
                  min={145}
                  max={192}
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <label htmlFor="tdee-weight" className="block text-[11px] text-slate-500">
                  Nặng (kg)
                </label>
                <div className="font-mono text-base font-extrabold text-slate-900 mb-1">
                  {weightKg}
                </div>
                <input
                  id="tdee-weight"
                  type="range"
                  min={40}
                  max={120}
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-800 inline-flex items-center gap-1.5">
                  <Footprints className="w-4 h-4 text-emerald-600" />
                  Bước chân trung bình 1 ngày
                </span>
                <span className="text-[11px] text-slate-400">Xem trên app Sức khỏe ĐT</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {DAILY_STEPS_OPTIONS.map((opt) => {
                  const selected = activity === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setActivity(opt.value)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        selected
                          ? 'bg-slate-950 text-white border-slate-950'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="font-mono text-xs font-extrabold">{opt.stepsRange}</div>
                      <div
                        className={`text-[11px] mt-0.5 ${
                          selected ? 'text-emerald-300' : 'text-slate-400'
                        }`}
                      >
                        {opt.hint}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-800 mb-2">Mục tiêu của bạn</div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { val: 'fat-loss' as FitnessGoal, label: 'Giảm mỡ' },
                  { val: 'recomp' as FitnessGoal, label: 'Độ dáng nét' },
                  { val: 'muscle-gain' as FitnessGoal, label: 'Tăng cơ' },
                ].map((g) => (
                  <button
                    key={g.val}
                    type="button"
                    onClick={() => setGoal(g.val)}
                    className={`py-2.5 px-2 rounded-xl border text-xs font-bold cursor-pointer ${
                      goal === g.val
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <Tilt3DCard
              intensity={9}
              className="rounded-[2rem] bg-slate-950 text-white p-6 sm:p-8 border border-slate-800 shadow-2xl flex flex-col justify-between"
            >
              <DepthLayer depth={28} className="space-y-5">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10">
                  <div>
                    <div className="text-xs text-slate-400">BMI tham khảo Châu Á</div>
                    <div className="font-mono text-2xl font-extrabold text-emerald-400">
                      {result.bmi}
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-slate-200">
                    {result.bmiCategory}
                  </span>
                </div>

                <div className="p-5 rounded-3xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-emerald-300 font-semibold flex items-center gap-1.5">
                      <Flame className="w-4 h-4" /> Calo tham khảo mỗi ngày
                    </div>
                    <div className="font-mono text-3xl sm:text-4xl font-extrabold text-white mt-1">
                      {result.targetCalories.toLocaleString('vi-VN')}{' '}
                      <span className="text-sm font-normal text-emerald-300">kcal</span>
                    </div>
                  </div>
                  <div className="text-right text-xs text-slate-400">
                    <div>BMR: {result.bmr}</div>
                    <div className="mt-0.5">TDEE: {result.tdee}</div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-center">
                    <div className="text-[11px] text-slate-400">Đạm</div>
                    <div className="font-mono text-lg font-extrabold text-emerald-400 mt-0.5">
                      {result.macros.proteinG}g
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-center">
                    <div className="text-[11px] text-slate-400">Tinh bột</div>
                    <div className="font-mono text-lg font-extrabold text-sky-400 mt-0.5">
                      {result.macros.carbsG}g
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-center">
                    <div className="text-[11px] text-slate-400">Chất béo</div>
                    <div className="font-mono text-lg font-extrabold text-amber-400 mt-0.5">
                      {result.macros.fatG}g
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{result.calorieNote}</p>
                <p className="text-[11px] text-slate-500 leading-relaxed">{result.disclaimer}</p>
              </DepthLayer>

              <DepthLayer depth={32} className="mt-6">
                <button
                  type="button"
                  onClick={() =>
                    attachDiagnosticAndScroll({
                      type: 'tdee',
                      summary: result.recommendedSummary,
                      recommendedPackageId: result.recommendedPackageId,
                      audience: audienceMode,
                    })
                  }
                  className="w-full py-4 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  Đính Kèm Chỉ Số &amp; Tư Vấn 1:1
                  <ArrowRight className="w-4 h-4" />
                </button>
              </DepthLayer>
            </Tilt3DCard>
          </div>
        </div>
      </div>
    </Scroll3DSection>
  );
}
