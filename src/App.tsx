import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  CheckCircle2,
  Landmark,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { ApplicantForm } from './components/ApplicantForm';
import { EligibilityResults } from './components/EligibilityResults';
import { useAnimatedNumber } from './hooks/useAnimatedNumber';
import {
  CURRENCY_CONFIG,
  CurrencyCode,
  LoanFormValues,
  SAMPLE_PROFILES,
  evaluateLoanEligibility,
  formatCurrency,
  getDefaultFormValues,
  validateLoanForm,
} from './lib/loanEngine';

const CURRENCIES: CurrencyCode[] = ['INR', 'USD', 'EUR', 'GBP'];

export default function App() {
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [formValues, setFormValues] = useState<LoanFormValues>(() =>
    getDefaultFormValues('INR')
  );
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);

  const handleFieldChange = (updated: Partial<LoanFormValues>) => {
    setActiveProfileId(null);
    setFormValues((prev) => ({ ...prev, ...updated }));
  };

  const handleReset = () => {
    setActiveProfileId(null);
    setFormValues(getDefaultFormValues(currency));
  };

  const handleLoadProfile = (profileId: 'strong' | 'borderline' | 'high-debt') => {
    const profile = SAMPLE_PROFILES.find((p) => p.id === profileId);
    if (!profile) return;
    setActiveProfileId(profileId);
    setFormValues(profile.getValues(currency));
  };

  const handleCurrencyChange = (nextCurrency: CurrencyCode) => {
    if (nextCurrency === currency) return;
    setCurrency(nextCurrency);
    if (activeProfileId) {
      const profile = SAMPLE_PROFILES.find((p) => p.id === activeProfileId);
      if (profile) {
        setFormValues(profile.getValues(nextCurrency));
        return;
      }
    }
    setFormValues(getDefaultFormValues(nextCurrency));
  };

  const validation = useMemo(() => validateLoanForm(formValues), [formValues]);

  const assessmentResult = useMemo(() => {
    if (!validation.isValid || !validation.parsed) return null;
    return evaluateLoanEligibility(validation.parsed, currency);
  }, [validation, currency]);

  const mobileAnimatedEmi = useAnimatedNumber(assessmentResult?.estimatedEmi ?? 0, 180);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Minimal Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* App Logo */}
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-lg bg-[#0F172A] text-white flex items-center justify-center shrink-0">
              <Landmark className="w-4 h-4 text-teal-400" aria-hidden="true" />
            </span>
            <span>ClearLend</span>
          </a>

          {/* Sample Profiles Quick-Fill (Desktop) */}
          <div className="hidden md:flex items-center gap-2">
            <span className="text-xs font-medium text-slate-400 mr-1 whitespace-nowrap">
              Sample Profiles:
            </span>
            {SAMPLE_PROFILES.map((profile) => {
              const active = activeProfileId === profile.id;
              return (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => handleLoadProfile(profile.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                    active
                      ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {profile.name}
                </button>
              );
            })}
          </div>

          {/* Currency & Subtle Reset Icon Button */}
          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="currency-select" className="sr-only">
              Select Currency
            </label>
            <select
              id="currency-select"
              value={currency}
              onChange={(e) => handleCurrencyChange(e.target.value as CurrencyCode)}
              className="px-2.5 py-1.5 text-xs font-mono font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600 cursor-pointer"
            >
              {CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {CURRENCY_CONFIG[code].label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset form to defaults"
              title="Reset form"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>
      </header>

      <main
        id="top"
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:pb-10 space-y-5"
      >
        {/* Title & Mobile Sample Profile Pills */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] text-balance">
              Loan Eligibility Predictor
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Estimate your approval likelihood, monthly EMI, and borrowing capacity in real time.
            </p>
          </div>

          <div className="flex md:hidden flex-wrap items-center gap-1.5">
            {SAMPLE_PROFILES.map((profile) => {
              const active = activeProfileId === profile.id;
              return (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => handleLoadProfile(profile.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {profile.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric 2-Column Split Layout: 60% Input Studio / 40% Sticky Live Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            <ApplicantForm
              values={formValues}
              errors={validation.errors}
              currency={currency}
              onChange={handleFieldChange}
            />
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-20">
            <EligibilityResults
              result={assessmentResult}
              currency={currency}
              onRestoreDefaults={handleReset}
            />
          </div>
        </div>
      </main>

      {/* Subtle Footer Disclaimer */}
      <footer className="border-t border-slate-200 bg-white pb-20 lg:pb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>ClearLend Financial Estimator</span>
          <span>
            Disclaimer: Eligibility estimates and EMI figures are indicative only and subject to formal lender verification and credit underwriting.
          </span>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Summary Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2.5 shadow-[0_-4px_16px_rgba(15,23,42,0.06)]">
        <div className="flex items-center justify-between gap-3">
          {assessmentResult ? (
            <>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-medium text-slate-500">Est. EMI</span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                      assessmentResult.status === 'high'
                        ? 'text-[#047857]'
                        : assessmentResult.status === 'moderate'
                          ? 'text-[#B45309]'
                          : 'text-[#B91C1C]'
                    }`}
                  >
                    {assessmentResult.status === 'high' ? (
                      <CheckCircle2 className="w-3 h-3 text-[#10B981]" aria-hidden="true" />
                    ) : assessmentResult.status === 'moderate' ? (
                      <AlertTriangle className="w-3 h-3 text-[#F59E0B]" aria-hidden="true" />
                    ) : (
                      <XCircle className="w-3 h-3 text-[#EF4444]" aria-hidden="true" />
                    )}
                    <span className="truncate">{assessmentResult.statusLabel}</span>
                  </span>
                </div>
                <div className="text-base font-bold font-mono tabular-nums text-[#0F172A]">
                  {formatCurrency(Math.round(mobileAnimatedEmi), currency)}
                  <span className="text-xs font-normal text-slate-500">/mo</span>
                </div>
              </div>

              <a
                href="#eligibility-dashboard"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0D9488] hover:bg-teal-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>{assessmentResult.eligibilityScore}% Score</span>
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </>
          ) : (
            <div className="w-full flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#B91C1C]">
                Fix highlighted fields to calculate EMI
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0F172A] rounded-lg whitespace-nowrap shrink-0"
              >
                Reset
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
