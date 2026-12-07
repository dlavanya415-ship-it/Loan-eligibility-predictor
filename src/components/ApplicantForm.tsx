import React from 'react';
import {
  AlertCircle,
  Briefcase,
  Building2,
  Check,
  UserCheck,
  Plus,
  Minus,
} from 'lucide-react';
import {
  CURRENCY_CONFIG,
  CurrencyCode,
  EmploymentType,
  LoanFormValues,
  TenureUnit,
  ValidationErrors,
  formatCompactCurrency,
  formatCurrency,
} from '../lib/loanEngine';

interface ApplicantFormProps {
  values: LoanFormValues;
  errors: ValidationErrors;
  currency: CurrencyCode;
  onChange: (updated: Partial<LoanFormValues>) => void;
}

const CREDIT_TIERS = [
  { id: 'poor', label: 'Poor', range: '300–629', score: 560 },
  { id: 'fair', label: 'Fair', range: '630–689', score: 660 },
  { id: 'good', label: 'Good', range: '690–749', score: 725 },
  { id: 'excellent', label: 'Excellent', range: '750–900', score: 800 },
];

const EMPLOYMENT_CARDS: {
  value: EmploymentType;
  label: string;
  hint: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { value: 'salaried', label: 'Salaried', hint: 'Fixed payroll', Icon: UserCheck },
  { value: 'self-employed', label: 'Self-Employed', hint: 'Freelance / Pro', Icon: Briefcase },
  { value: 'business', label: 'Business', hint: 'Owner / Enterprise', Icon: Building2 },
];

function getCreditTierBadge(score: number): {
  label: string;
  classes: string;
} {
  if (score >= 750) {
    return {
      label: 'Excellent',
      classes: 'bg-[#ECFDF5] text-[#047857] border-[#10B981]/30',
    };
  }
  if (score >= 690) {
    return {
      label: 'Good',
      classes: 'bg-[#ECFDF5] text-[#047857] border-[#10B981]/30',
    };
  }
  if (score >= 630) {
    return {
      label: 'Fair',
      classes: 'bg-[#FFFBEB] text-[#B45309] border-[#F59E0B]/30',
    };
  }
  return {
    label: 'Poor',
    classes: 'bg-[#FEF2F2] text-[#B91C1C] border-[#EF4444]/30',
  };
}

function clampPercent(val: number, min: number, max: number): number {
  if (max <= min) return 0;
  return Math.min(100, Math.max(0, ((val - min) / (max - min)) * 100));
}

export const ApplicantForm: React.FC<ApplicantFormProps> = ({
  values,
  errors,
  currency,
  onChange,
}) => {
  const cfg = CURRENCY_CONFIG[currency];
  const [showCoApplicant, setShowCoApplicant] = React.useState(
    () => Number(values.coApplicantIncome) > 0
  );

  React.useEffect(() => {
    if (Number(values.coApplicantIncome) > 0) {
      setShowCoApplicant(true);
    }
  }, [values.coApplicantIncome]);

  const numericIncome = Number(values.monthlyIncome) || 0;
  const numericCoIncome = Number(values.coApplicantIncome) || 0;
  const numericDebt = Number(values.existingDebt) || 0;
  const numericLoan = Number(values.loanAmount) || 0;
  const numericRate = Number(values.interestRate) || 0;
  const numericTenure = Number(values.loanTenure) || 0;
  const numericExp = Number(values.employmentTenureYears) || 0;

  const totalIncome = numericIncome + numericCoIncome;
  const preLoanDti = totalIncome > 0 ? (numericDebt / totalIncome) * 100 : 0;

  const creditTier = getCreditTierBadge(values.creditScore);
  const creditPercent = clampPercent(values.creditScore, 300, 900);

  const tenureMin = values.tenureUnit === 'years' ? 1 : 12;
  const tenureMax = values.tenureUnit === 'years' ? 30 : 360;
  const tenureStep = values.tenureUnit === 'years' ? 1 : 6;

  const handleTenureUnitSwitch = (nextUnit: TenureUnit) => {
    if (nextUnit === values.tenureUnit) return;
    const raw = Number(values.loanTenure);
    if (!Number.isNaN(raw) && raw > 0) {
      const converted =
        nextUnit === 'months'
          ? String(Math.round(raw * 12))
          : String(Number((raw / 12).toFixed(1).replace(/\.0$/, '')));
      onChange({ tenureUnit: nextUnit, loanTenure: converted });
    } else {
      onChange({ tenureUnit: nextUnit });
    }
  };

  const errorCount = Object.keys(errors).length;

  return (
    <section
      aria-labelledby="studio-heading"
      className="fintech-card rounded-2xl overflow-hidden divide-y divide-slate-200"
    >
      {/* Card Header */}
      <div className="px-5 py-4 sm:px-6 flex items-center justify-between gap-4">
        <div>
          <h2 id="studio-heading" className="text-base font-semibold text-slate-900">
            Interactive Input Studio
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Drag sliders or type exact figures — eligibility updates live
          </p>
        </div>
        {totalIncome > 0 && (
          <div className="text-right hidden sm:block">
            <span className="block text-[11px] text-slate-500">Combined Income</span>
            <span className="text-xs font-semibold font-mono tabular-nums text-slate-900">
              {formatCurrency(totalIncome, currency)}/mo
            </span>
          </div>
        )}
      </div>

      {errorCount > 0 && (
        <div
          role="alert"
          className="px-5 py-3 sm:px-6 bg-[#FEF2F2] border-b border-[#EF4444]/25 flex items-start gap-2.5 text-xs text-[#B91C1C]"
        >
          <AlertCircle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Please resolve {errorCount} {errorCount === 1 ? 'validation issue' : 'validation issues'} below to compute your live assessment.
          </span>
        </div>
      )}

      <form onSubmit={(e) => e.preventDefault()} noValidate className="divide-y divide-slate-200">
        {/* 1. Loan Amount, Rate & Tenure */}
        <div className="p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">1. Loan Parameters</h3>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {numericLoan > 0 ? formatCompactCurrency(numericLoan, currency) : '—'}
            </span>
          </div>

          {/* Requested Loan Amount (Dual Input) */}
          <div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <label htmlFor="loanAmount" className="text-xs font-medium text-slate-700">
                Requested Loan Amount
              </label>
              <div
                className={`flex items-center rounded-lg border bg-white px-2.5 py-1.5 transition-colors ${
                  errors.loanAmount
                    ? 'border-[#EF4444] ring-2 ring-[#EF4444]/15'
                    : 'border-slate-300 focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-600/15'
                }`}
              >
                <span className="text-xs font-mono text-slate-400 mr-1.5 select-none">
                  {cfg.symbol}
                </span>
                <input
                  id="loanAmount"
                  type="number"
                  min={500}
                  step={cfg.loanStep}
                  inputMode="decimal"
                  value={values.loanAmount}
                  onChange={(e) => onChange({ loanAmount: e.target.value })}
                  aria-invalid={Boolean(errors.loanAmount)}
                  className="w-28 text-right text-sm font-semibold font-mono tabular-nums text-slate-900 focus:outline-none no-spinner"
                />
              </div>
            </div>
            <input
              type="range"
              aria-label="Requested loan amount slider"
              min={cfg.loanMin}
              max={cfg.loanMax}
              step={cfg.loanStep}
              value={Math.min(cfg.loanMax, Math.max(cfg.loanMin, numericLoan || cfg.loanMin))}
              onChange={(e) => onChange({ loanAmount: e.target.value })}
              style={{
                background: `linear-gradient(to right, #0D9488 0%, #0D9488 ${clampPercent(
                  numericLoan,
                  cfg.loanMin,
                  cfg.loanMax
                )}%, #E2E8F0 ${clampPercent(numericLoan, cfg.loanMin, cfg.loanMax)}%, #E2E8F0 100%)`,
              }}
              className="w-full fintech-slider"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
              <span>{formatCompactCurrency(cfg.loanMin, currency)}</span>
              <span>{formatCompactCurrency(cfg.loanMax / 2, currency)}</span>
              <span>{formatCompactCurrency(cfg.loanMax, currency)}</span>
            </div>
            {errors.loanAmount && (
              <p className="mt-1.5 text-xs text-[#DC2626]">{errors.loanAmount}</p>
            )}
          </div>

          {/* Interest Rate & Tenure Dual Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
            {/* Interest Rate */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <label htmlFor="interestRate" className="text-xs font-medium text-slate-700">
                  Interest Rate (% p.a.)
                </label>
                <div
                  className={`flex items-center rounded-lg border bg-white px-2.5 py-1 transition-colors ${
                    errors.interestRate
                      ? 'border-[#EF4444] ring-2 ring-[#EF4444]/15'
                      : 'border-slate-300 focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-600/15'
                  }`}
                >
                  <input
                    id="interestRate"
                    type="number"
                    min={0.1}
                    max={40}
                    step="0.1"
                    inputMode="decimal"
                    value={values.interestRate}
                    onChange={(e) => onChange({ interestRate: e.target.value })}
                    aria-invalid={Boolean(errors.interestRate)}
                    className="w-14 text-right text-sm font-semibold font-mono tabular-nums text-slate-900 focus:outline-none no-spinner"
                  />
                  <span className="text-xs font-mono text-slate-400 ml-1 select-none">%</span>
                </div>
              </div>
              <input
                type="range"
                aria-label="Interest rate slider"
                min={5}
                max={24}
                step={0.1}
                value={Math.min(24, Math.max(5, numericRate || 8.5))}
                onChange={(e) => onChange({ interestRate: e.target.value })}
                style={{
                  background: `linear-gradient(to right, #0D9488 0%, #0D9488 ${clampPercent(
                    numericRate,
                    5,
                    24
                  )}%, #E2E8F0 ${clampPercent(numericRate, 5, 24)}%, #E2E8F0 100%)`,
                }}
                className="w-full fintech-slider"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
                <span>5%</span>
                <span>14.5%</span>
                <span>24%</span>
              </div>
              {errors.interestRate && (
                <p className="mt-1.5 text-xs text-[#DC2626]">{errors.interestRate}</p>
              )}
            </div>

            {/* Loan Tenure */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <label htmlFor="loanTenure" className="text-xs font-medium text-slate-700">
                    Tenure
                  </label>
                  <div className="inline-flex rounded-md bg-slate-100 p-0.5 border border-slate-200">
                    <button
                      type="button"
                      onClick={() => handleTenureUnitSwitch('years')}
                      className={`px-1.5 py-0.5 text-[10px] font-semibold rounded transition-colors ${
                        values.tenureUnit === 'years'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      Yrs
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTenureUnitSwitch('months')}
                      className={`px-1.5 py-0.5 text-[10px] font-semibold rounded transition-colors ${
                        values.tenureUnit === 'months'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      Mos
                    </button>
                  </div>
                </div>
                <div
                  className={`flex items-center rounded-lg border bg-white px-2.5 py-1 transition-colors ${
                    errors.loanTenure
                      ? 'border-[#EF4444] ring-2 ring-[#EF4444]/15'
                      : 'border-slate-300 focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-600/15'
                  }`}
                >
                  <input
                    id="loanTenure"
                    type="number"
                    min={1}
                    step={tenureStep}
                    inputMode="decimal"
                    value={values.loanTenure}
                    onChange={(e) => onChange({ loanTenure: e.target.value })}
                    aria-invalid={Boolean(errors.loanTenure)}
                    className="w-12 text-right text-sm font-semibold font-mono tabular-nums text-slate-900 focus:outline-none no-spinner"
                  />
                  <span className="text-xs text-slate-400 ml-1 select-none">
                    {values.tenureUnit === 'years' ? 'yr' : 'mo'}
                  </span>
                </div>
              </div>
              <input
                type="range"
                aria-label="Loan tenure slider"
                min={tenureMin}
                max={tenureMax}
                step={tenureStep}
                value={Math.min(tenureMax, Math.max(tenureMin, numericTenure || tenureMin))}
                onChange={(e) => onChange({ loanTenure: e.target.value })}
                style={{
                  background: `linear-gradient(to right, #0D9488 0%, #0D9488 ${clampPercent(
                    numericTenure,
                    tenureMin,
                    tenureMax
                  )}%, #E2E8F0 ${clampPercent(numericTenure, tenureMin, tenureMax)}%, #E2E8F0 100%)`,
                }}
                className="w-full fintech-slider"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
                <span>
                  {tenureMin} {values.tenureUnit === 'years' ? 'yr' : 'mo'}
                </span>
                <span>
                  {Math.round((tenureMin + tenureMax) / 2)}{' '}
                  {values.tenureUnit === 'years' ? 'yrs' : 'mos'}
                </span>
                <span>
                  {tenureMax} {values.tenureUnit === 'years' ? 'yrs' : 'mos'}
                </span>
              </div>
              {errors.loanTenure && (
                <p className="mt-1.5 text-xs text-[#DC2626]">{errors.loanTenure}</p>
              )}
            </div>
          </div>
        </div>

        {/* 2. Income & Existing EMIs */}
        <div className="p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">2. Monthly Cash Flow</h3>
            <button
              type="button"
              onClick={() => {
                if (showCoApplicant) {
                  setShowCoApplicant(false);
                  onChange({ coApplicantIncome: '0' });
                } else {
                  setShowCoApplicant(true);
                }
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800 transition-colors whitespace-nowrap shrink-0"
            >
              {showCoApplicant ? (
                <>
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Remove co-applicant</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add co-applicant income</span>
                </>
              )}
            </button>
          </div>

          {/* Monthly Income (Dual Input) */}
          <div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <label htmlFor="monthlyIncome" className="text-xs font-medium text-slate-700">
                Monthly Applicant Income
              </label>
              <div
                className={`flex items-center rounded-lg border bg-white px-2.5 py-1.5 transition-colors ${
                  errors.monthlyIncome
                    ? 'border-[#EF4444] ring-2 ring-[#EF4444]/15'
                    : 'border-slate-300 focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-600/15'
                }`}
              >
                <span className="text-xs font-mono text-slate-400 mr-1.5 select-none">
                  {cfg.symbol}
                </span>
                <input
                  id="monthlyIncome"
                  type="number"
                  min={0}
                  step={cfg.incomeStep}
                  inputMode="decimal"
                  value={values.monthlyIncome}
                  onChange={(e) => onChange({ monthlyIncome: e.target.value })}
                  aria-invalid={Boolean(errors.monthlyIncome)}
                  className="w-28 text-right text-sm font-semibold font-mono tabular-nums text-slate-900 focus:outline-none no-spinner"
                />
              </div>
            </div>
            <input
              type="range"
              aria-label="Monthly applicant income slider"
              min={cfg.incomeMin}
              max={cfg.incomeMax}
              step={cfg.incomeStep}
              value={Math.min(
                cfg.incomeMax,
                Math.max(cfg.incomeMin, numericIncome || cfg.incomeMin)
              )}
              onChange={(e) => onChange({ monthlyIncome: e.target.value })}
              style={{
                background: `linear-gradient(to right, #0D9488 0%, #0D9488 ${clampPercent(
                  numericIncome,
                  cfg.incomeMin,
                  cfg.incomeMax
                )}%, #E2E8F0 ${clampPercent(
                  numericIncome,
                  cfg.incomeMin,
                  cfg.incomeMax
                )}%, #E2E8F0 100%)`,
              }}
              className="w-full fintech-slider"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
              <span>{formatCompactCurrency(cfg.incomeMin, currency)}</span>
              <span>{formatCompactCurrency(cfg.incomeMax / 2, currency)}</span>
              <span>{formatCompactCurrency(cfg.incomeMax, currency)}</span>
            </div>
            {errors.monthlyIncome && (
              <p className="mt-1.5 text-xs text-[#DC2626]">{errors.monthlyIncome}</p>
            )}
          </div>

          {/* Optional Co-applicant Income */}
          {showCoApplicant && (
            <div>
              <div className="flex items-center justify-between gap-3 mb-2">
                <label htmlFor="coApplicantIncome" className="text-xs font-medium text-slate-700">
                  Monthly Co-applicant Income
                </label>
                <div
                  className={`flex items-center rounded-lg border bg-white px-2.5 py-1.5 transition-colors ${
                    errors.coApplicantIncome
                      ? 'border-[#EF4444] ring-2 ring-[#EF4444]/15'
                      : 'border-slate-300 focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-600/15'
                  }`}
                >
                  <span className="text-xs font-mono text-slate-400 mr-1.5 select-none">
                    {cfg.symbol}
                  </span>
                  <input
                    id="coApplicantIncome"
                    type="number"
                    min={0}
                    step={cfg.incomeStep}
                    inputMode="decimal"
                    value={values.coApplicantIncome}
                    onChange={(e) => onChange({ coApplicantIncome: e.target.value })}
                    aria-invalid={Boolean(errors.coApplicantIncome)}
                    className="w-28 text-right text-sm font-semibold font-mono tabular-nums text-slate-900 focus:outline-none no-spinner"
                  />
                </div>
              </div>
              <input
                type="range"
                aria-label="Co-applicant monthly income slider"
                min={0}
                max={cfg.incomeMax}
                step={cfg.incomeStep}
                value={Math.min(cfg.incomeMax, Math.max(0, numericCoIncome))}
                onChange={(e) => onChange({ coApplicantIncome: e.target.value })}
                style={{
                  background: `linear-gradient(to right, #0D9488 0%, #0D9488 ${clampPercent(
                    numericCoIncome,
                    0,
                    cfg.incomeMax
                  )}%, #E2E8F0 ${clampPercent(numericCoIncome, 0, cfg.incomeMax)}%, #E2E8F0 100%)`,
                }}
                className="w-full fintech-slider"
              />
              {errors.coApplicantIncome && (
                <p className="mt-1.5 text-xs text-[#DC2626]">{errors.coApplicantIncome}</p>
              )}
            </div>
          )}

          {/* Existing Monthly EMIs (Dual Input) */}
          <div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <div>
                <label htmlFor="existingDebt" className="text-xs font-medium text-slate-700">
                  Existing Monthly EMIs / Obligations
                </label>
                {totalIncome > 0 && (
                  <span className="ml-2 text-[11px] font-mono tabular-nums text-slate-500">
                    ({preLoanDti.toFixed(1)}% of income)
                  </span>
                )}
              </div>
              <div
                className={`flex items-center rounded-lg border bg-white px-2.5 py-1.5 transition-colors ${
                  errors.existingDebt
                    ? 'border-[#EF4444] ring-2 ring-[#EF4444]/15'
                    : 'border-slate-300 focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-600/15'
                }`}
              >
                <span className="text-xs font-mono text-slate-400 mr-1.5 select-none">
                  {cfg.symbol}
                </span>
                <input
                  id="existingDebt"
                  type="number"
                  min={0}
                  step={cfg.debtStep}
                  inputMode="decimal"
                  value={values.existingDebt}
                  onChange={(e) => onChange({ existingDebt: e.target.value })}
                  aria-invalid={Boolean(errors.existingDebt)}
                  className="w-28 text-right text-sm font-semibold font-mono tabular-nums text-slate-900 focus:outline-none no-spinner"
                />
              </div>
            </div>
            <input
              type="range"
              aria-label="Existing monthly EMIs slider"
              min={0}
              max={cfg.debtMax}
              step={cfg.debtStep}
              value={Math.min(cfg.debtMax, Math.max(0, numericDebt))}
              onChange={(e) => onChange({ existingDebt: e.target.value })}
              style={{
                background: `linear-gradient(to right, #0D9488 0%, #0D9488 ${clampPercent(
                  numericDebt,
                  0,
                  cfg.debtMax
                )}%, #E2E8F0 ${clampPercent(numericDebt, 0, cfg.debtMax)}%, #E2E8F0 100%)`,
              }}
              className="w-full fintech-slider"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
              <span>{formatCompactCurrency(0, currency)}</span>
              <span>{formatCompactCurrency(cfg.debtMax / 2, currency)}</span>
              <span>{formatCompactCurrency(cfg.debtMax, currency)}</span>
            </div>
            {errors.existingDebt && (
              <p className="mt-1.5 text-xs text-[#DC2626]">{errors.existingDebt}</p>
            )}
          </div>
        </div>

        {/* 3. Credit Score & Employment Stability */}
        <div className="p-5 sm:p-6 space-y-5">
          <h3 className="text-sm font-semibold text-slate-900">
            3. Credit Score & Employment Stability
          </h3>

          {/* Visual Credit Score Selector */}
          <div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                <label htmlFor="creditScore" className="text-xs font-medium text-slate-700">
                  Credit Score (300–900)
                </label>
                <span
                  className={`px-2 py-0.5 text-[11px] font-semibold rounded border ${creditTier.classes}`}
                >
                  {creditTier.label}
                </span>
              </div>
              <input
                type="number"
                aria-label="Credit score numeric input"
                min={300}
                max={900}
                value={values.creditScore}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (!Number.isNaN(val)) {
                    onChange({ creditScore: Math.min(900, Math.max(300, val)) });
                  }
                }}
                className="w-16 px-2.5 py-1 text-right text-sm font-semibold font-mono tabular-nums border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 no-spinner"
              />
            </div>

            <input
              id="creditScore"
              type="range"
              min={300}
              max={900}
              step={5}
              value={values.creditScore}
              onChange={(e) => onChange({ creditScore: Number(e.target.value) })}
              style={{
                background: `linear-gradient(to right, #EF4444 0%, #F59E0B 45%, #10B981 78%, #0D9488 ${creditPercent}%, #E2E8F0 ${creditPercent}%)`,
              }}
              className="w-full fintech-slider"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1 mb-3">
              <span>300</span>
              <span>630</span>
              <span>750</span>
              <span>900</span>
            </div>

            {/* Segmented Tier Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CREDIT_TIERS.map((tier) => {
                const isActive =
                  (tier.id === 'poor' && values.creditScore < 630) ||
                  (tier.id === 'fair' && values.creditScore >= 630 && values.creditScore < 690) ||
                  (tier.id === 'good' && values.creditScore >= 690 && values.creditScore < 750) ||
                  (tier.id === 'excellent' && values.creditScore >= 750);

                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => onChange({ creditScore: tier.score })}
                    className={`px-2.5 py-2 rounded-lg border text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                      isActive
                        ? 'border-[#0F172A] bg-[#0F172A] text-white shadow-xs'
                        : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="block text-xs font-semibold">{tier.label}</span>
                    <span
                      className={`block text-[11px] font-mono tabular-nums ${
                        isActive ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {tier.range}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Credit History Toggle */}
          <div className="flex items-center justify-between gap-4 pt-1">
            <div>
              <span id="credit-history-label" className="block text-xs font-medium text-slate-800">
                Clean 24-Month Credit History
              </span>
              <span className="block text-xs text-slate-500 mt-0.5">
                No recent loan defaults, write-offs, or missed EMI cycles
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={values.meetsCreditHistory}
              aria-labelledby="credit-history-label"
              onClick={() => onChange({ meetsCreditHistory: !values.meetsCreditHistory })}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 ${
                values.meetsCreditHistory ? 'bg-[#0D9488]' : 'bg-slate-300'
              }`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-150 ${
                  values.meetsCreditHistory ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Employment & Stability Chips */}
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">
              Employment Type
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {EMPLOYMENT_CARDS.map(({ value, label, hint, Icon }) => {
                const active = values.employmentType === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onChange({ employmentType: value })}
                    className={`relative flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                      active
                        ? 'border-teal-600 bg-teal-50/50 text-slate-900 shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        active ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold truncate">{label}</span>
                      <span className="block text-[11px] text-slate-500 truncate">{hint}</span>
                    </div>
                    {active && (
                      <Check
                        className="w-4 h-4 text-teal-600 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Work / Business Tenure Dual Input */}
          <div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <label htmlFor="employmentTenureYears" className="text-xs font-medium text-slate-700">
                Work / Business Stability (Years)
              </label>
              <div
                className={`flex items-center rounded-lg border bg-white px-2.5 py-1 transition-colors ${
                  errors.employmentTenureYears
                    ? 'border-[#EF4444] ring-2 ring-[#EF4444]/15'
                    : 'border-slate-300 focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-600/15'
                }`}
              >
                <input
                  id="employmentTenureYears"
                  type="number"
                  min={0}
                  max={45}
                  step="0.5"
                  inputMode="decimal"
                  value={values.employmentTenureYears}
                  onChange={(e) => onChange({ employmentTenureYears: e.target.value })}
                  aria-invalid={Boolean(errors.employmentTenureYears)}
                  className="w-14 text-right text-sm font-semibold font-mono tabular-nums text-slate-900 focus:outline-none no-spinner"
                />
                <span className="text-xs text-slate-400 ml-1 select-none">yrs</span>
              </div>
            </div>
            <input
              type="range"
              aria-label="Employment stability years slider"
              min={0}
              max={25}
              step={0.5}
              value={Math.min(25, Math.max(0, numericExp))}
              onChange={(e) => onChange({ employmentTenureYears: e.target.value })}
              style={{
                background: `linear-gradient(to right, #0D9488 0%, #0D9488 ${clampPercent(
                  numericExp,
                  0,
                  25
                )}%, #E2E8F0 ${clampPercent(numericExp, 0, 25)}%, #E2E8F0 100%)`,
              }}
              className="w-full fintech-slider"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1">
              <span>0 yrs</span>
              <span>12 yrs</span>
              <span>25+ yrs</span>
            </div>
            {errors.employmentTenureYears && (
              <p className="mt-1.5 text-xs text-[#DC2626]">{errors.employmentTenureYears}</p>
            )}
          </div>
        </div>
      </form>
    </section>
  );
};
