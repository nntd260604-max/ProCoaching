'use client';

import React, { useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Calculator,
  CopyCheck,
  FolderOpen,
  Loader2,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { ClientWithDetails } from '@/db/operations-repository';
import {
  BUILTIN_PLAN_TEMPLATES,
  PlanTemplateItem,
  PlanTemplateKind,
  parseQuickMetricsFromHealthNotes,
} from '@/data/plan-templates';
import {
  ActivityMultiplier,
  FitnessGoal,
  Gender,
  calculateScientificTdee,
} from '@/lib/fitness-math';

interface AdminPlanBuilderProps {
  client: ClientWithDetails;
  allClients: ClientWithDetails[];
  customTemplates: PlanTemplateItem[];
  onTemplatesChange: (next: PlanTemplateItem[]) => void;
  onSaved: () => Promise<void>;
  onClose: () => void;
  onToast: (msg: string) => void;
}

const STEP_MULTIPLIERS: { value: ActivityMultiplier; label: string }[] = [
  { value: 1.2, label: '< 4.000 bước/ngày (Ngồi nhiều)' },
  { value: 1.375, label: '4.000 – 7.500 bước/ngày' },
  { value: 1.55, label: '7.500 – 10.000 bước/ngày' },
  { value: 1.725, label: '> 10.000 bước/ngày' },
];

export function AdminPlanBuilder({
  client,
  allClients,
  customTemplates,
  onTemplatesChange,
  onSaved,
  onClose,
  onToast,
}: AdminPlanBuilderProps) {
  const [tdeeTargetKcal, setTdeeTargetKcal] = useState(
    client.plan?.tdeeTargetKcal ? String(client.plan.tdeeTargetKcal) : '',
  );
  const [proteinG, setProteinG] = useState(
    client.plan?.proteinG ? String(client.plan.proteinG) : '',
  );
  const [carbsG, setCarbsG] = useState(client.plan?.carbsG ? String(client.plan.carbsG) : '');
  const [fatG, setFatG] = useState(client.plan?.fatG ? String(client.plan.fatG) : '');
  const [workoutPlanText, setWorkoutPlanText] = useState(client.plan?.workoutPlanText || '');
  const [nutritionPlanText, setNutritionPlanText] = useState(client.plan?.nutritionPlanText || '');
  const [busy, setBusy] = useState(false);

  // Giải pháp 2: Thanh tính nhanh TDEE/Macro (tự bóc tách số liệu từ healthNotes nếu có!)
  const parsedHints = useMemo(
    () => parseQuickMetricsFromHealthNotes(client.healthNotes),
    [client.healthNotes],
  );
  const [showCalc, setShowCalc] = useState(false);
  const [gender, setGender] = useState<Gender>(parsedHints.gender || 'male');
  const [age, setAge] = useState<number>(parsedHints.age || (client.isStudent ? 20 : 28));
  const [heightCm, setHeightCm] = useState<number>(parsedHints.heightCm || 168);
  const [weightKg, setWeightKg] = useState<number>(parsedHints.weightKg || 66);
  const [activity, setActivity] = useState<ActivityMultiplier>(1.375);
  const [goal, setGoal] = useState<FitnessGoal>('fat-loss');

  // Giải pháp 1: Lưu làm mẫu mới & quản lý mẫu của tôi
  const [showSaveTpl, setShowSaveTpl] = useState(false);
  const [showMyTemplates, setShowMyTemplates] = useState(false);
  const [tplName, setTplName] = useState('');
  const [tplKind, setTplKind] = useState<PlanTemplateKind>('both');
  const [savingTpl, setSavingTpl] = useState(false);

  // Giải pháp 3: Danh sách học viên khác đã có giáo án để Clone
  const cloneableClients = useMemo(
    () =>
      allClients.filter(
        (c) =>
          c.id !== client.id &&
          c.plan &&
          (c.plan.workoutPlanText || c.plan.nutritionPlanText || c.plan.tdeeTargetKcal),
      ),
    [allClients, client.id],
  );
  const [cloneClientId, setCloneClientId] = useState(cloneableClients[0]?.id || '');

  const allTemplates = useMemo(
    () => [...customTemplates, ...BUILTIN_PLAN_TEMPLATES],
    [customTemplates],
  );

  const workoutTemplates = useMemo(
    () => allTemplates.filter((t) => t.kind === 'workout' || t.kind === 'both'),
    [allTemplates],
  );

  const nutritionTemplates = useMemo(
    () => allTemplates.filter((t) => t.kind === 'nutrition' || t.kind === 'both'),
    [allTemplates],
  );

  const liveTdee = useMemo(
    () =>
      calculateScientificTdee({
        gender,
        age,
        heightCm,
        weightKg,
        activityMultiplier: activity,
        goal,
        audienceMode: client.isStudent ? 'student' : 'office',
      }),
    [gender, age, heightCm, weightKg, activity, goal, client.isStudent],
  );

  const handleApplyMacroCalc = () => {
    setTdeeTargetKcal(String(liveTdee.targetCalories));
    setProteinG(String(liveTdee.macros.proteinG));
    setCarbsG(String(liveTdee.macros.carbsG));
    setFatG(String(liveTdee.macros.fatG));
    onToast(
      `Đã tự điền Macro chuẩn khoa học: ${liveTdee.targetCalories} kcal (${liveTdee.macros.proteinG}P / ${liveTdee.macros.carbsG}C / ${liveTdee.macros.fatG}F)!`,
    );
  };

  const handleApplyTemplate = (tplId: string, target: 'workout' | 'nutrition' | 'both') => {
    const tpl = allTemplates.find((t) => t.id === tplId);
    if (!tpl) return;

    if ((target === 'workout' || target === 'both') && tpl.workoutPlanText) {
      setWorkoutPlanText(tpl.workoutPlanText);
    }
    if ((target === 'nutrition' || target === 'both') && tpl.nutritionPlanText) {
      setNutritionPlanText(tpl.nutritionPlanText);
    }
    if (target === 'both') {
      if (tpl.tdeeTargetKcal) setTdeeTargetKcal(String(tpl.tdeeTargetKcal));
      if (tpl.proteinG) setProteinG(String(tpl.proteinG));
      if (tpl.carbsG) setCarbsG(String(tpl.carbsG));
      if (tpl.fatG) setFatG(String(tpl.fatG));
    }
    onToast(`Đã nạp mẫu "${tpl.name}"! Bạn có thể chỉnh nhẹ rồi bấm Lưu.`);
  };

  const handleCloneFromClient = () => {
    const src = cloneableClients.find((c) => c.id === cloneClientId);
    if (!src || !src.plan) return;
    setTdeeTargetKcal(src.plan.tdeeTargetKcal ? String(src.plan.tdeeTargetKcal) : '');
    setProteinG(src.plan.proteinG ? String(src.plan.proteinG) : '');
    setCarbsG(src.plan.carbsG ? String(src.plan.carbsG) : '');
    setFatG(src.plan.fatG ? String(src.plan.fatG) : '');
    setWorkoutPlanText(src.plan.workoutPlanText || '');
    setNutritionPlanText(src.plan.nutritionPlanText || '');
    onToast(`Đã sao chép toàn bộ giáo án & Macro từ "${src.fullName}"!`);
  };

  const parseIntOrNull = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return null;
    const n = Number.parseInt(trimmed, 10);
    return Number.isFinite(n) ? n : null;
  };

  const handleSaveAsTemplate = async () => {
    if (tplName.trim().length < 2) {
      onToast('Vui lòng nhập tên mẫu giáo án (tối thiểu 2 ký tự).');
      return;
    }
    setSavingTpl(true);
    try {
      const res = await fetch('/api/admin/plan-templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: tplName.trim(),
          kind: tplKind,
          category: client.isStudent ? 'student' : 'office',
          tdeeTargetKcal: parseIntOrNull(tdeeTargetKcal),
          proteinG: parseIntOrNull(proteinG),
          carbsG: parseIntOrNull(carbsG),
          fatG: parseIntOrNull(fatG),
          workoutPlanText,
          nutritionPlanText,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok && data.template) {
        onTemplatesChange([data.template, ...customTemplates]);
        setTplName('');
        setShowSaveTpl(false);
        onToast(`Đã lưu mẫu "${data.template.name}" vào kho mẫu của bạn!`);
      } else {
        onToast(data.error || 'Không thể lưu mẫu giáo án.');
      }
    } finally {
      setSavingTpl(false);
    }
  };

  const handleDeleteTemplate = async (id: string, name: string) => {
    if (!window.confirm(`Xóa mẫu "${name}" khỏi thư viện của bạn?`)) return;
    const res = await fetch(`/api/admin/plan-templates/${id}`, { method: 'DELETE' });
    if (res.ok) {
      onTemplatesChange(customTemplates.filter((t) => t.id !== id));
      onToast(`Đã xóa mẫu "${name}".`);
    } else {
      onToast('Không thể xóa mẫu lúc này.');
    }
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/clients/${client.id}/plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tdeeTargetKcal: parseIntOrNull(tdeeTargetKcal),
          proteinG: parseIntOrNull(proteinG),
          carbsG: parseIntOrNull(carbsG),
          fatG: parseIntOrNull(fatG),
          workoutPlanText,
          nutritionPlanText,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        onToast(`Đã lưu Giáo án & Macro lên Cổng Học Viên cho ${client.fullName}!`);
        await onSaved();
        onClose();
      } else {
        onToast(data.error || 'Không thể lưu giáo án (kiểm tra lại chỉ số kcal/macro).');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={handleSavePlan}
      className="p-4 sm:p-5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-4"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs sm:text-sm font-extrabold text-indigo-950 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            Trình Soạn Nhanh Giáo Án &amp; Macro — {client.fullName}
          </div>
          <div className="text-[11px] text-indigo-700 mt-0.5">
            Nạp mẫu có sẵn, tự tính TDEE/Macro hoặc sao chép từ học viên khác chỉ trong 1 chạm.
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-500 hover:bg-white hover:text-slate-900 cursor-pointer"
          aria-label="Đóng trình soạn giáo án"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* BỘ 3 CÔNG CỤ TĂNG TỐC (1: THƯ VIỆN MẪU, 2: TÍNH TDEE, 3: CLONE HỌC VIÊN) */}
      <div className="p-3.5 rounded-2xl bg-white border border-indigo-200/80 space-y-3">
        {/* Hàng 1: Nạp mẫu có sẵn */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-extrabold text-slate-700 mb-1">
              1. Nạp Mẫu Lịch Tập (1 chạm)
            </label>
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  handleApplyTemplate(e.target.value, 'workout');
                  e.target.value = '';
                }
              }}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500"
            >
              <option value="">-- Chọn mẫu lịch tập để điền nhanh --</option>
              {workoutTemplates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.isBuiltIn ? '📘 ' : '★ [Mẫu của bạn] '}
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-extrabold text-slate-700 mb-1">
              2. Nạp Mẫu Thực Đơn (1 chạm)
            </label>
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  handleApplyTemplate(e.target.value, 'nutrition');
                  e.target.value = '';
                }
              }}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500"
            >
              <option value="">-- Chọn mẫu thực đơn để điền nhanh --</option>
              {nutritionTemplates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.isBuiltIn ? '🥗 ' : '★ [Mẫu của bạn] '}
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Hàng 2: Thanh công cụ Clone + Mở máy tính TDEE + Quản lý mẫu riêng */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setShowCalc((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
              showCalc
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            {showCalc ? 'Ẩn máy tính TDEE' : 'Tính nhanh TDEE & Macro'}
          </button>

          {cloneableClients.length > 0 ? (
            <div className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl p-1 pl-2.5">
              <CopyCheck className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <select
                value={cloneClientId}
                onChange={(e) => setCloneClientId(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-700 outline-none max-w-[190px]"
              >
                {cloneableClients.map((c) => (
                  <option key={c.id} value={c.id}>
                    Copy từ: {c.fullName}
                    {c.plan?.tdeeTargetKcal ? ` (${c.plan.tdeeTargetKcal} kcal)` : ''}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleCloneFromClient}
                className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-indigo-600 text-white text-[11px] font-bold cursor-pointer"
              >
                Sao chép
              </button>
            </div>
          ) : null}

          {customTemplates.length > 0 ? (
            <button
              type="button"
              onClick={() => setShowMyTemplates((v) => !v)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              Mẫu của tôi ({customTemplates.length})
            </button>
          ) : null}
        </div>

        {/* Ngăn kéo quản lý mẫu riêng đã lưu */}
        {showMyTemplates && customTemplates.length > 0 ? (
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="text-[11px] font-bold text-slate-600">
              Kho mẫu riêng bạn đã lưu trong Neon Postgres:
            </div>
            <div className="space-y-1.5">
              {customTemplates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="flex flex-wrap items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl border border-slate-200 text-xs"
                >
                  <div className="font-bold text-slate-800">
                    ★ {tpl.name}{' '}
                    <span className="text-[10px] font-mono text-slate-500">
                      ({tpl.kind === 'both' ? 'Cả 2' : tpl.kind === 'workout' ? 'Lịch tập' : 'Thực đơn'}
                      {tpl.tdeeTargetKcal ? ` • ${tpl.tdeeTargetKcal} kcal` : ''})
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleApplyTemplate(tpl.id, tpl.kind)}
                      className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-800 font-bold hover:bg-indigo-100 cursor-pointer"
                    >
                      Nạp mẫu
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTemplate(tpl.id, tpl.name)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                      title="Xóa mẫu này"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Giải pháp 2: Máy tính nhanh TDEE/Macro nhúng sẵn */}
        {showCalc ? (
          <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-emerald-950">
                Tính Nhanh Calo &amp; Macro Chuẩn Science-Based (Khóa sàn BMR)
              </div>
              {parsedHints.heightCm || parsedHints.weightKg ? (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  Đã tự đọc chỉ số từ ghi chú học viên
                </span>
              ) : null}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className="px-2.5 py-2 rounded-lg border border-emerald-200 bg-white text-xs font-bold outline-none"
              >
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
              </select>
              <input
                type="number"
                min={14}
                max={75}
                value={age}
                onChange={(e) => setAge(Number(e.target.value) || 25)}
                placeholder="Tuổi"
                title="Tuổi"
                className="px-2.5 py-2 rounded-lg border border-emerald-200 bg-white font-mono text-xs outline-none"
              />
              <input
                type="number"
                min={130}
                max={210}
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value) || 168)}
                placeholder="Cao (cm)"
                title="Chiều cao (cm)"
                className="px-2.5 py-2 rounded-lg border border-emerald-200 bg-white font-mono text-xs outline-none"
              />
              <input
                type="number"
                min={35}
                max={180}
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value) || 65)}
                placeholder="Nặng (kg)"
                title="Cân nặng (kg)"
                className="px-2.5 py-2 rounded-lg border border-emerald-200 bg-white font-mono text-xs outline-none"
              />
              <select
                value={activity}
                onChange={(e) => setActivity(Number(e.target.value) as ActivityMultiplier)}
                className="px-2.5 py-2 rounded-lg border border-emerald-200 bg-white text-xs font-semibold outline-none"
              >
                {STEP_MULTIPLIERS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value as FitnessGoal)}
                className="px-2.5 py-2 rounded-lg border border-emerald-200 bg-white text-xs font-bold outline-none"
              >
                <option value="fat-loss">Giảm mỡ</option>
                <option value="recomp">Độ dáng nét</option>
                <option value="muscle-gain">Tăng cơ</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              <div className="font-mono text-emerald-950">
                BMI <strong>{liveTdee.bmi}</strong> • BMR <strong>{liveTdee.bmr}</strong> • TDEE{' '}
                <strong>{liveTdee.tdee}</strong> → Đề xuất:{' '}
                <strong className="text-emerald-700">
                  {liveTdee.targetCalories} kcal ({liveTdee.macros.proteinG}P /{' '}
                  {liveTdee.macros.carbsG}C / {liveTdee.macros.fatG}F)
                </strong>
              </div>
              <button
                type="button"
                onClick={handleApplyMacroCalc}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer shrink-0"
              >
                Điền ngay vào 4 ô Macro
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* 4 Ô CHỈ SỐ MACRO */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div>
          <label className="block text-[11px] font-bold text-slate-700 mb-1">
            Mục tiêu Calo (kcal)
          </label>
          <input
            type="number"
            min={1000}
            max={6000}
            placeholder="VD: 1950"
            value={tdeeTargetKcal}
            onChange={(e) => setTdeeTargetKcal(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-indigo-200 bg-white font-mono text-xs outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-700 mb-1">Protein (g)</label>
          <input
            type="number"
            min={30}
            max={400}
            placeholder="VD: 145"
            value={proteinG}
            onChange={(e) => setProteinG(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-indigo-200 bg-white font-mono text-xs outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-700 mb-1">Carbs (g)</label>
          <input
            type="number"
            min={30}
            max={800}
            placeholder="VD: 200"
            value={carbsG}
            onChange={(e) => setCarbsG(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-indigo-200 bg-white font-mono text-xs outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-700 mb-1">Fat (g)</label>
          <input
            type="number"
            min={20}
            max={250}
            placeholder="VD: 60"
            value={fatG}
            onChange={(e) => setFatG(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-indigo-200 bg-white font-mono text-xs outline-none"
          />
        </div>
      </div>

      {/* 2 Ô NỘI DUNG GIÁO ÁN & THỰC ĐƠN */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-bold text-slate-700 mb-1">
            Lịch tập &amp; bài tập chi tiết
          </label>
          <textarea
            rows={8}
            placeholder="Chọn mẫu phía trên để tự điền nhanh, hoặc gõ tùy chỉnh..."
            value={workoutPlanText}
            onChange={(e) => setWorkoutPlanText(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-indigo-200 bg-white text-xs leading-relaxed outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-700 mb-1">
            Gợi ý thực đơn linh hoạt &amp; bước chân NEAT
          </label>
          <textarea
            rows={8}
            placeholder="Chọn mẫu thực đơn phía trên để tự điền nhanh, hoặc gõ tùy chỉnh..."
            value={nutritionPlanText}
            onChange={(e) => setNutritionPlanText(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-indigo-200 bg-white text-xs leading-relaxed outline-none"
          />
        </div>
      </div>

      {/* Form inline lưu nội dung hiện tại thành Mẫu riêng mới */}
      {showSaveTpl ? (
        <div className="p-3.5 rounded-xl bg-white border border-indigo-200 flex flex-wrap items-center gap-2">
          <input
            type="text"
            placeholder="Tên mẫu mới (VD: Nữ văn phòng giảm mỡ 1550kcal)"
            value={tplName}
            onChange={(e) => setTplName(e.target.value)}
            className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs outline-none"
          />
          <select
            value={tplKind}
            onChange={(e) => setTplKind(e.target.value as PlanTemplateKind)}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-bold outline-none"
          >
            <option value="both">Lưu cả Lịch tập + Thực đơn</option>
            <option value="workout">Chỉ lưu Lịch tập</option>
            <option value="nutrition">Chỉ lưu Thực đơn</option>
          </select>
          <button
            type="button"
            disabled={savingTpl}
            onClick={handleSaveAsTemplate}
            className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            {savingTpl ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
            Lưu vào Kho Mẫu
          </button>
          <button
            type="button"
            onClick={() => setShowSaveTpl(false)}
            className="px-2.5 py-2 rounded-lg text-xs text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            Hủy
          </button>
        </div>
      ) : null}

      {/* Nút hành động chính */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
          >
            {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            Lưu Giáo Án Lên Cổng HV
          </button>

          <button
            type="button"
            onClick={() => setShowSaveTpl((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-indigo-200 text-indigo-800 text-xs font-bold cursor-pointer"
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            Lưu làm Mẫu dùng lại
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
        >
          Đóng
        </button>
      </div>
    </form>
  );
}
