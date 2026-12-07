import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import {
  CurrencyCode,
  FactorImpact,
  LoanAssessmentResult,
  formatCompactCurrency,
  formatCurrency,
} from '../lib/loanEngine';

interface EligibilityResultsProps {
  result: LoanAssessmentResult | null;
  currency: CurrencyCode;
  onRestoreDefaults: () => void;
}

function getStatusPalette(status: LoanAssessmentResult['status']) {
  if (status === 'high') {
    return {
      badgeClass: 'bg-[#ECFDF5] text-[#047857] border-[#10B981]/35',
      arcColor: '#10B981',
      trackColor: '#D1FAE5',
      Icon: CheckCircle2,
      iconColor: 'text-[#10B981]',
    };
  }
  if (status === 'moderate') {
    return {
      badgeClass: 'bg-[#FFFBEB] text-[#B45309] border-[#F59E0B]/35',
      arcColor: '#F59E0B',
      trackColor: '#FEF3C7',
      Icon: AlertTriangle,
      iconColor: 'text-[#F59E0B]',
    };
  }
  return {
    badgeClass: 'bg-[#FEF2F2] text-[#B91C1C] border-[#EF4444]/35',
    arcColor: '#EF4444',
    trackColor: '#FEE2E2',
    Icon: XCircle,
    iconColor: 'text-[#EF4444]',
  };
}

function getFactorStyle(impact: FactorImpact) {
  if (impact === 'positive') {
    return {
      Icon: CheckCircle2,
      iconClass: 'text-[#10B981]',
      rowBg: 'bg-white',
      tipBg: 'bg-[#ECFDF5] text-[#065F46]',
    };
  }
  if (impact === 'moderate') {
    return {
      Icon: AlertTriangle,
      iconClass: 'text-[#F59E0B]',
      rowBg: 'bg-white',
      tipBg: 'bg-[#FFFBEB] text-[#92400E]',
    };
  }
  return {
    Icon: XCircle,
    iconClass: 'text-[#EF4444]',
    rowBg: 'bg-white',
    tipBg: 'bg-[#FEF2F2] text-[#991B1B]',
  };
}

export const EligibilityResults: React.FC<EligibilityResultsProps> = ({
  result,
  currency,
  onRestoreDefaults,
}) => {
  const [showSchedule, setShowSchedule] = useState(false);

  const animatedScore = useAnimatedNumber(result?.eligibilityScore ?? 0, 220);
  const animatedEmi = useAnimatedNumber(result?.estimatedEmi ?? 0, 200);
  const animatedMaxLoan = useAnimatedNumber(result?.maxEligibleLoan ?? 0, 220);
  const animatedDti = useAnimatedNumber(result?.postLoanDtiPercent ?? 0, 200);
  const animatedInterest = useAnimatedNumber(result?.totalInterest ?? 0, 220);

  if (!result) {
    return (
      <section
        id="eligibility-dashboard"
        aria-label="Validation notice"
        className="fintech-card rounded-2xl p-8 text-center"
      >
        <div className="mx-auto max-w-sm space-y-4">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-[#FEF2F2] text-[#EF4444] flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-semibold text-slate-900">
            Waiting for Valid Loan Inputs
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Adjust any highlighted fields in the Input Studio (such as ensuring monthly income
            exceeds existing EMIs) to see your live eligibility score and borrowing limit.
          </p>
          <button
            type="button"
            onClick={onRestoreDefaults}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Restore Default Values</span>
          </button>
        </div>
      </section>
    );
  }

  const palette = getStatusPalette(result.status);
  const StatusIcon = palette.Icon;

  // Semi-circular SVG Arc Geometry (180 degrees)
  const arcRadius = 78;
  const arcLength = Math.PI * arcRadius;
  const clampedScore = Math.min(100, Math.max(0, result.eligibilityScore));
  const arcOffset = arcLength - (clampedScore / 100) * arcLength;

  // DTI 40% Safe-Threshold Marker
  const dtiBarWidth = Math.min(100, Math.max(0, result.postLoanDtiPercent));
  const safeThresholdPos = 40;
  const dtiColor =
    result.postLoanDtiPercent <= 40
      ? 'bg-[#10B981]'
      : result.postLoanDtiPercent <= 50
        ? 'bg-[#F59E0B]'
        : 'bg-[#EF4444]';

  // Principal vs Interest split
  const principalAmount = result.inputs.loanAmount;
  const totalRepayment = Math.max(1, result.totalPayment);
  const principalPct = (principalAmount / totalRepayment) * 100;
  const interestPct = 100 - principalPct;

  const loanHeadroom = result.maxEligibleLoan - principalAmount;

  return (
    <section
      id="eligibility-dashboard"
      aria-labelledby="dashboard-heading"
      className="fintech-card rounded-2xl overflow-hidden divide-y divide-slate-200"
    >
      {/* 1. Hero Semi-Circular Eligibility Gauge */}
      <div className="p-5 sm:p-6 flex flex-col items-center text-center">
        <div className="w-full flex items-center justify-between gap-2 mb-3">
          <h2 id="dashboard-heading" className="text-xs font-semibold text-slate-500">
            Live Eligibility Score
          </h2>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold border rounded-md whitespace-nowrap ${palette.badgeClass}`}
          >
            <StatusIcon className={`w-3.5 h-3.5 ${palette.iconColor}`} aria-hidden="true" />
            <span>{result.statusLabel}</span>
          </span>
        </div>

        {/* Semi-circular Arc Meter */}
        <div className="relative w-52 h-28 flex items-end justify-center mt-1">
          <svg
            viewBox="0 0 190 105"
            className="w-full h-full overflow-visible"
            aria-hidden="true"
          >
            {/* Background track */}
            <path
              d="M 17 92 A 78 78 0 0 1 173 92"
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="12"
              strokeLinecap="round"
            />
            {/* Animated score arc */}
            <path
              d="M 17 92 A 78 78 0 0 1 173 92"
              fill="none"
              stroke={palette.arcColor}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={arcLength}
              strokeDashoffset={arcOffset}
              className="transition-[stroke-dashoffset,stroke] duration-300 ease-out"
            />
          </svg>
          <div className="absolute bottom-1 flex flex-col items-center">
            <span className="text-4xl font-bold font-mono tabular-nums tracking-tight text-[#0F172A]">
              {Math.round(animatedScore)}%
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              Approval Likelihood
            </span>
          </div>
        </div>

        <p className="mt-3 text-xs text-slate-600 leading-relaxed max-w-md">
          {result.statusDescription}
        </p>
      </div>

      {/* 2. Key Metric Tiles (Clean 2x2 Grid) */}
      <div className="grid grid-cols-2 divide-x divide-y divide-slate-200 bg-slate-50/40">
        {/* Tile 1: Estimated Monthly EMI */}
        <div className="p-4 sm:p-5 bg-white">
          <span className="block text-xs font-medium text-slate-500">
            Estimated Monthly EMI
          </span>
          <span className="mt-1.5 block text-lg sm:text-xl font-bold font-mono tabular-nums text-[#0F172A]">
            {formatCurrency(Math.round(animatedEmi), currency)}
          </span>
          <span className="mt-1 block text-[11px] font-mono tabular-nums text-slate-500">
            {result.inputs.loanTenureMonths} mos @ {result.inputs.interestRate}% p.a.
          </span>
        </div>

        {/* Tile 2: Max Eligible Loan */}
        <div className="p-4 sm:p-5 bg-white">
          <span className="block text-xs font-medium text-slate-500">
            Max Eligible Loan
          </span>
          <span className="mt-1.5 block text-lg sm:text-xl font-bold font-mono tabular-nums text-[#0D9488]">
            {formatCompactCurrency(Math.round(animatedMaxLoan), currency)}
          </span>
          <span
            className={`mt-1 block text-[11px] font-mono tabular-nums ${
              loanHeadroom >= 0 ? 'text-[#047857]' : 'text-[#B91C1C]'
            }`}
          >
            {loanHeadroom >= 0
              ? `+${formatCompactCurrency(loanHeadroom, currency)} headroom`
              : `${formatCompactCurrency(Math.abs(loanHeadroom), currency)} over limit`}
          </span>
        </div>

        {/* Tile 3: Debt-to-Income (DTI) Ratio with 40% Safe-Threshold Marker */}
        <div className="p-4 sm:p-5 bg-white">
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs font-medium text-slate-500">DTI Ratio</span>
            <span className="text-[10px] font-mono text-slate-400">40% Safe Cap</span>
          </div>
          <span
            className={`mt-1 block text-lg sm:text-xl font-bold font-mono tabular-nums ${
              result.postLoanDtiPercent <= 40
                ? 'text-[#047857]'
                : result.postLoanDtiPercent <= 50
                  ? 'text-[#B45309]'
                  : 'text-[#B91C1C]'
            }`}
          >
            {animatedDti.toFixed(1)}%
          </span>
          {/* Visual 40% Threshold Bar */}
          <div className="relative mt-2 h-2 w-full rounded-full bg-slate-100 overflow-visible">
            <div
              style={{ width: `${dtiBarWidth}%` }}
              className={`h-full rounded-full transition-all duration-200 ${dtiColor}`}
            />
            <div
              style={{ left: `${safeThresholdPos}%` }}
              title="40% Safe DTI Threshold"
              className="absolute -top-1 -bottom-1 w-0.5 bg-[#0F172A] rounded-full"
            />
          </div>
        </div>

        {/* Tile 4: Total Interest Payable */}
        <div className="p-4 sm:p-5 bg-white">
          <span className="block text-xs font-medium text-slate-500">
            Total Interest Payable
          </span>
          <span className="mt-1.5 block text-lg sm:text-xl font-bold font-mono tabular-nums text-[#0F172A]">
            {formatCompactCurrency(Math.round(animatedInterest), currency)}
          </span>
          <span className="mt-1 block text-[11px] font-mono tabular-nums text-slate-500">
            Total: {formatCompactCurrency(result.totalPayment, currency)}
          </span>
        </div>
      </div>

      {/* 3. Principal vs. Interest Breakdown Bar */}
      <div className="p-5 sm:p-6 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-slate-900">
            Principal vs. Interest Breakdown
          </h3>
          <span className="text-[11px] font-mono tabular-nums text-slate-500">
            {principalPct.toFixed(1)}% / {interestPct.toFixed(1)}%
          </span>
        </div>

        <div
          className="h-3 w-full rounded-full overflow-hidden flex bg-slate-100"
          role="img"
          aria-label={`Principal ${principalPct.toFixed(1)}%, Total Interest ${interestPct.toFixed(1)}%`}
        >
          <div
            style={{ width: `${principalPct}%` }}
            className="bg-[#0F172A] h-full transition-all duration-200"
          />
          <div
            style={{ width: `${interestPct}%` }}
            className="bg-[#0D9488] h-full transition-all duration-200"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0F172A] inline-block" aria-hidden="true" />
            Principal: {formatCurrency(principalAmount, currency)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0D9488] inline-block" aria-hidden="true" />
            Interest: {formatCurrency(result.totalInterest, currency)}
          </span>
        </div>
      </div>

      {/* 4. Smart Factor Checklist ("Why this score?") */}
      <div className="p-5 sm:p-6 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-slate-900">Why this score?</h3>
          <span className="text-[11px] text-slate-500">
            Underwriting DTI cap: <span className="font-mono font-medium">{result.maxAllowedDtiPercent.toFixed(0)}%</span>
          </span>
        </div>

        <ul className="space-y-3">
          {result.factors.map((factor) => {
            const style = getFactorStyle(factor.impact);
            const FactorIcon = style.Icon;
            return (
              <li key={factor.id} className="space-y-1.5">
                <div className="flex items-start gap-2.5">
                  <FactorIcon
                    className={`w-4 h-4 shrink-0 mt-0.5 ${style.iconClass}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">
                        {factor.title}
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-slate-500 shrink-0">
                        {factor.metric}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed mt-0.5">
                      {factor.detail}
                    </p>
                  </div>
                </div>

                {factor.actionTip && (
                  <div
                    className={`ml-6 px-3 py-2 rounded-lg text-xs flex items-start gap-2 ${style.tipBg}`}
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="leading-relaxed">{factor.actionTip}</span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* 5. Collapsible Amortization Table */}
      <div className="p-5 sm:p-6">
        <button
          type="button"
          onClick={() => setShowSchedule((prev) => !prev)}
          aria-expanded={showSchedule}
          className="w-full flex items-center justify-between gap-2 text-left text-xs font-semibold text-slate-800 hover:text-teal-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded"
        >
          <span>Year-by-Year Amortization ({result.yearlySchedule.length} yrs)</span>
          <span className="inline-flex items-center gap-1 text-teal-700">
            <span>{showSchedule ? 'Hide' : 'Expand'}</span>
            {showSchedule ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </span>
        </button>

        {showSchedule && (
          <div className="mt-3 max-h-64 overflow-y-auto border border-slate-200 rounded-xl">
            <table className="w-full text-xs border-collapse">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2 px-3 text-left font-semibold">Year</th>
                  <th className="py-2 px-3 text-right font-semibold">Principal</th>
                  <th className="py-2 px-3 text-right font-semibold">Interest</th>
                  <th className="py-2 px-3 text-right font-semibold">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums text-slate-800">
                {result.yearlySchedule.map((row) => (
                  <tr key={row.year} className="hover:bg-slate-50/70">
                    <td className="py-1.5 px-3 text-left font-medium">Yr {row.year}</td>
                    <td className="py-1.5 px-3 text-right">
                      {formatCompactCurrency(row.principalPaid, currency)}
                    </td>
                    <td className="py-1.5 px-3 text-right text-slate-500">
                      {formatCompactCurrency(row.interestPaid, currency)}
                    </td>
                    <td className="py-1.5 px-3 text-right font-medium">
                      {formatCompactCurrency(row.endingBalance, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
