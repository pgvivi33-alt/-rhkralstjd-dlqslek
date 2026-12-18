import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Calculator,
  CheckCircle2,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';

type JudgmentStatus = 'achieved' | 'near' | 'below';

interface EvaluationResult {
  targetRevenue: number;
  currentRevenue: number;
  additionalRevenue: number;
  expectedTotalRevenue: number;
  achievementRate: number;
  status: JudgmentStatus;
  statusLabel: string;
  shortfall: number;
}

const formatManwon = (value: number): string => {
  return value.toLocaleString('ko-KR', {
    maximumFractionDigits: 2,
  });
};

const roundPrecision = (value: number): number => {
  return Math.round(value * 1000) / 1000;
};

export default function App() {
  const [targetInput, setTargetInput] = useState<string>('');
  const [currentInput, setCurrentInput] = useState<string>('');
  const [additionalInput, setAdditionalInput] = useState<string>('');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<EvaluationResult | null>(null);

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedTarget = targetInput.trim();
    const trimmedCurrent = currentInput.trim();
    const trimmedAdditional = additionalInput.trim();

    if (
      trimmedTarget === '' ||
      trimmedCurrent === '' ||
      trimmedAdditional === ''
    ) {
      setErrorMessage('값을 확인해주세요');
      setResult(null);
      return;
    }

    const targetRevenue = Number(trimmedTarget);
    const currentRevenue = Number(trimmedCurrent);
    const additionalRevenue = Number(trimmedAdditional);

    if (
      !Number.isFinite(targetRevenue) ||
      !Number.isFinite(currentRevenue) ||
      !Number.isFinite(additionalRevenue) ||
      targetRevenue < 0 ||
      currentRevenue < 0 ||
      additionalRevenue < 0
    ) {
      setErrorMessage('값을 확인해주세요');
      setResult(null);
      return;
    }

    const expectedTotalRevenue = roundPrecision(
      currentRevenue + additionalRevenue
    );

    let status: JudgmentStatus;
    let statusLabel: string;

    if (expectedTotalRevenue >= targetRevenue) {
      status = 'achieved';
      statusLabel = '목표 달성';
    } else if (expectedTotalRevenue * 10 >= targetRevenue * 9) {
      status = 'near';
      statusLabel = '목표 근접';
    } else {
      status = 'below';
      statusLabel = '목표 미달';
    }

    const shortfall =
      status === 'achieved'
        ? 0
        : roundPrecision(targetRevenue - expectedTotalRevenue);

    const achievementRate =
      targetRevenue === 0
        ? 100
        : Math.round((expectedTotalRevenue / targetRevenue) * 1000) / 10;

    setErrorMessage(null);
    setResult({
      targetRevenue,
      currentRevenue,
      additionalRevenue,
      expectedTotalRevenue,
      achievementRate,
      status,
      statusLabel,
      shortfall,
    });
  };

  const handleReset = () => {
    setTargetInput('');
    setCurrentInput('');
    setAdditionalInput('');
    setErrorMessage(null);
    setResult(null);
  };

  const getStatusPresentation = (status: JudgmentStatus) => {
    switch (status) {
      case 'achieved':
        return {
          icon: CheckCircle2,
          textColor: 'text-emerald-700',
          surfaceBg: 'bg-emerald-50/70',
          surfaceBorder: 'border-emerald-200',
          barColor: 'bg-emerald-600',
          description: '예상 총매출이 월 목표 매출을 달성했습니다.',
        };
      case 'near':
        return {
          icon: TrendingUp,
          textColor: 'text-amber-700',
          surfaceBg: 'bg-amber-50/70',
          surfaceBorder: 'border-amber-200',
          barColor: 'bg-amber-500',
          description: '월 목표 매출의 90% 이상에 도달했습니다.',
        };
      case 'below':
        return {
          icon: AlertCircle,
          textColor: 'text-red-700',
          surfaceBg: 'bg-red-50/70',
          surfaceBorder: 'border-red-200',
          barColor: 'bg-red-600',
          description: '월 목표 매출의 90% 미만입니다.',
        };
    }
  };

  const currentBarPercent =
    result && result.targetRevenue > 0
      ? Math.min(100, (result.currentRevenue / result.targetRevenue) * 100)
      : result?.status === 'achieved'
        ? 100
        : 0;

  const additionalBarPercent =
    result && result.targetRevenue > 0
      ? Math.min(
          100 - currentBarPercent,
          (result.additionalRevenue / result.targetRevenue) * 100
        )
      : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar: App title & type on left, creator credit on right of the exact same line */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 truncate">
            월 목표 매출 달성 판정기(c형)
          </h1>
          <span className="text-xs sm:text-sm font-medium text-slate-600 whitespace-nowrap shrink-0">
            제작자: 곽민성
          </span>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <div className="mb-8">
          <p className="text-sm text-slate-600 leading-relaxed">
            월목표매출, 현재 달성 매출, 추가 계약 매출을 입력하면 예상 총매출과
            목표 달성 판정 결과를 계산합니다.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <span>판정 기준: 100% 이상 목표 달성</span>
            <span aria-hidden="true">·</span>
            <span>90% 이상 목표 근접</span>
            <span aria-hidden="true">·</span>
            <span>90% 미만 목표 미달</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column: 3 Inputs & Calculate Button */}
          <section
            aria-label="매출 입력"
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
          >
            <form onSubmit={handleCalculate} noValidate className="space-y-5">
              <div className="pb-4 border-b border-slate-100">
                <h2 className="text-base font-semibold text-slate-900">
                  매출 데이터 입력
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  모든 금액은 만원 단위로 입력해주세요.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="target-revenue"
                    className="block text-sm font-medium text-slate-800 mb-1.5"
                  >
                    월목표매출
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="target-revenue"
                      type="number"
                      step="any"
                      inputMode="decimal"
                      value={targetInput}
                      onChange={(e) => setTargetInput(e.target.value)}
                      placeholder="예: 1000"
                      className="w-full h-11 pl-3.5 pr-14 bg-white border border-slate-300 rounded-lg text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                    />
                    <span className="absolute right-3.5 text-xs font-medium text-slate-500 pointer-events-none select-none">
                      만원
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="current-revenue"
                    className="block text-sm font-medium text-slate-800 mb-1.5"
                  >
                    현재 달성 매출
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="current-revenue"
                      type="number"
                      step="any"
                      inputMode="decimal"
                      value={currentInput}
                      onChange={(e) => setCurrentInput(e.target.value)}
                      placeholder="예: 650"
                      className="w-full h-11 pl-3.5 pr-14 bg-white border border-slate-300 rounded-lg text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                    />
                    <span className="absolute right-3.5 text-xs font-medium text-slate-500 pointer-events-none select-none">
                      만원
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="additional-revenue"
                    className="block text-sm font-medium text-slate-800 mb-1.5"
                  >
                    추가 계약 매출
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="additional-revenue"
                      type="number"
                      step="any"
                      inputMode="decimal"
                      value={additionalInput}
                      onChange={(e) => setAdditionalInput(e.target.value)}
                      placeholder="예: 300"
                      className="w-full h-11 pl-3.5 pr-14 bg-white border border-slate-300 rounded-lg text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                    />
                    <span className="absolute right-3.5 text-xs font-medium text-slate-500 pointer-events-none select-none">
                      만원
                    </span>
                  </div>
                </div>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-center gap-2.5 px-3.5 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm font-medium"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="submit"
                  className="flex-1 h-11 px-5 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  <Calculator className="w-4 h-4 shrink-0" />
                  <span>계산하기</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="h-11 px-4 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" />
                  <span>초기화</span>
                </button>
              </div>
            </form>
          </section>

          {/* Right Column: Evaluation Result */}
          <section
            aria-label="판정 결과"
            aria-live="polite"
            className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col"
          >
            <div className="pb-4 border-b border-slate-100 flex items-center justify-between gap-4">
              <h2 className="text-base font-semibold text-slate-900">
                판정 결과
              </h2>
              {result && (
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  달성률 {result.achievementRate.toFixed(1)}%
                </span>
              )}
            </div>

            {!result && !errorMessage && (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4">
                <div className="w-11 h-11 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center mb-4">
                  <Calculator className="w-5 h-5" />
                </div>
                <p className="text-sm font-medium text-slate-800">
                  매출 금액을 입력하고 계산하기를 눌러주세요
                </p>
                <p className="mt-1.5 text-xs text-slate-500 max-w-sm leading-relaxed">
                  현재 달성 매출과 추가 계약 매출의 합계를 기준으로 목표 달성
                  여부와 부족 금액을 바로 확인할 수 있습니다.
                </p>
              </div>
            )}

            {!result && errorMessage && (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4">
                <div className="w-11 h-11 rounded-lg bg-red-50 text-red-600 flex items-center justify-center mb-4">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <p className="text-base font-semibold text-red-700">
                  {errorMessage}
                </p>
                <p className="mt-1.5 text-xs text-slate-500 max-w-sm leading-relaxed">
                  월목표매출, 현재 달성 매출, 추가 계약 매출이 비어 있거나
                  음수이면 계산할 수 없습니다.
                </p>
              </div>
            )}

            {result && (() => {
              const presentation = getStatusPresentation(result.status);
              const StatusIcon = presentation.icon;

              return (
                <div className="flex-1 flex flex-col justify-between pt-6 space-y-6">
                  {/* Primary Outcome: Judgment + Expected Total Revenue + Shortfall (when not achieved) */}
                  <div className="pb-6 border-b border-slate-100">
                    <div className="flex flex-wrap items-baseline justify-between gap-4">
                      <div>
                        <span className="block text-xs font-medium text-slate-500 mb-1.5">
                          최종 판정
                        </span>
                        <div
                          className={`inline-flex items-center gap-2 text-2xl sm:text-3xl font-bold tracking-tight ${presentation.textColor}`}
                        >
                          <StatusIcon className="w-6 h-6 shrink-0" />
                          <span>{result.statusLabel}</span>
                        </div>
                      </div>

                      <div className="text-left sm:text-right">
                        <span className="block text-xs font-medium text-slate-500 mb-1.5">
                          예상 총매출
                        </span>
                        <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900">
                          {formatManwon(result.expectedTotalRevenue)}만원
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="text-slate-600">
                        {presentation.description}
                      </span>
                      {result.status !== 'achieved' && (
                        <span
                          className={`font-semibold tabular-nums ${presentation.textColor}`}
                        >
                          목표까지 {formatManwon(result.shortfall)}만원 부족
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Progress Gauge toward Monthly Target */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span>목표 대비 진행률</span>
                      <span className="font-mono tabular-nums">
                        {formatManwon(result.expectedTotalRevenue)}만원 /{' '}
                        {formatManwon(result.targetRevenue)}만원
                      </span>
                    </div>
                    <div className="relative h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="absolute inset-y-0 left-0 bg-slate-800 transition-all duration-200"
                        style={{ width: `${currentBarPercent}%` }}
                      />
                      <div
                        className={`absolute inset-y-0 transition-all duration-200 ${presentation.barColor}`}
                        style={{
                          left: `${currentBarPercent}%`,
                          width: `${additionalBarPercent}%`,
                        }}
                      />
                      {/* 90% threshold tick */}
                      <div
                        aria-hidden="true"
                        title="목표 근접 기준 (90%)"
                        className="absolute inset-y-0 w-0.5 bg-slate-400/80"
                        style={{ left: '90%' }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-xs bg-slate-800 inline-block" />
                          현재 달성
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className={`w-2 h-2 rounded-xs inline-block ${presentation.barColor}`}
                          />
                          추가 계약
                        </span>
                      </div>
                      <span className="font-mono tabular-nums">
                        근접 기준 90%
                      </span>
                    </div>
                  </div>

                  {/* Structured Breakdown Table */}
                  <div className="border-t border-slate-100 pt-4">
                    <dl className="divide-y divide-slate-100 text-sm">
                      <div className="py-2.5 flex items-center justify-between">
                        <dt className="text-slate-600">월목표매출</dt>
                        <dd className="font-mono tabular-nums font-medium text-slate-900">
                          {formatManwon(result.targetRevenue)}만원
                        </dd>
                      </div>
                      <div className="py-2.5 flex items-center justify-between">
                        <dt className="text-slate-600">현재 달성 매출</dt>
                        <dd className="font-mono tabular-nums font-medium text-slate-900">
                          {formatManwon(result.currentRevenue)}만원
                        </dd>
                      </div>
                      <div className="py-2.5 flex items-center justify-between">
                        <dt className="text-slate-600">추가 계약 매출</dt>
                        <dd className="font-mono tabular-nums font-medium text-slate-900">
                          + {formatManwon(result.additionalRevenue)}만원
                        </dd>
                      </div>
                      <div className="py-2.5 flex items-center justify-between">
                        <dt className="font-semibold text-slate-900">
                          예상 총매출
                        </dt>
                        <dd className="font-mono tabular-nums font-bold text-slate-900">
                          {formatManwon(result.expectedTotalRevenue)}만원
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              );
            })()}
          </section>
        </div>
      </main>
    </div>
  );
}
