export type EmploymentType = 'salaried' | 'self-employed' | 'business';
export type TenureUnit = 'years' | 'months';
export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';
export type EligibilityStatus = 'high' | 'moderate' | 'low';
export type FactorImpact = 'positive' | 'moderate' | 'negative';

export interface LoanFormValues {
  monthlyIncome: string;
  coApplicantIncome: string;
  existingDebt: string;
  creditScore: number;
  meetsCreditHistory: boolean;
  employmentType: EmploymentType;
  employmentTenureYears: string;
  loanAmount: string;
  interestRate: string;
  loanTenure: string;
  tenureUnit: TenureUnit;
}

export interface ParsedLoanInputs {
  monthlyIncome: number;
  coApplicantIncome: number;
  totalIncome: number;
  existingDebt: number;
  creditScore: number;
  meetsCreditHistory: boolean;
  employmentType: EmploymentType;
  employmentTenureYears: number;
  loanAmount: number;
  interestRate: number;
  loanTenureMonths: number;
}

export interface ValidationErrors {
  monthlyIncome?: string;
  coApplicantIncome?: string;
  existingDebt?: string;
  creditScore?: string;
  employmentTenureYears?: string;
  loanAmount?: string;
  interestRate?: string;
  loanTenure?: string;
}

export interface FactorItem {
  id: string;
  title: string;
  metric: string;
  impact: FactorImpact;
  detail: string;
  actionTip?: string;
}

export interface AmortizationYearRow {
  year: number;
  principalPaid: number;
  interestPaid: number;
  endingBalance: number;
}

export interface LoanAssessmentResult {
  inputs: ParsedLoanInputs;
  estimatedEmi: number;
  totalPayment: number;
  totalInterest: number;
  currentDtiPercent: number;
  postLoanDtiPercent: number;
  disposableIncome: number;
  maxAllowedDtiPercent: number;
  availableEmiCapacity: number;
  maxEligibleLoan: number;
  eligibilityScore: number;
  status: EligibilityStatus;
  statusLabel: string;
  statusDescription: string;
  factors: FactorItem[];
  yearlySchedule: AmortizationYearRow[];
}

export interface CurrencySliderConfig {
  symbol: string;
  locale: string;
  label: string;
  incomeMin: number;
  incomeMax: number;
  incomeStep: number;
  debtMax: number;
  debtStep: number;
  loanMin: number;
  loanMax: number;
  loanStep: number;
  emiReductionStep: number;
}

export const CURRENCY_CONFIG: Record<CurrencyCode, CurrencySliderConfig> = {
  INR: {
    symbol: '₹',
    locale: 'en-IN',
    label: 'INR (₹)',
    incomeMin: 15000,
    incomeMax: 500000,
    incomeStep: 2500,
    debtMax: 200000,
    debtStep: 1000,
    loanMin: 100000,
    loanMax: 20000000,
    loanStep: 50000,
    emiReductionStep: 5000,
  },
  USD: {
    symbol: '$',
    locale: 'en-US',
    label: 'USD ($)',
    incomeMin: 1500,
    incomeMax: 35000,
    incomeStep: 250,
    debtMax: 12000,
    debtStep: 100,
    loanMin: 5000,
    loanMax: 1500000,
    loanStep: 5000,
    emiReductionStep: 250,
  },
  EUR: {
    symbol: '€',
    locale: 'en-IE',
    label: 'EUR (€)',
    incomeMin: 1500,
    incomeMax: 35000,
    incomeStep: 250,
    debtMax: 12000,
    debtStep: 100,
    loanMin: 5000,
    loanMax: 1500000,
    loanStep: 5000,
    emiReductionStep: 250,
  },
  GBP: {
    symbol: '£',
    locale: 'en-GB',
    label: 'GBP (£)',
    incomeMin: 1500,
    incomeMax: 30000,
    incomeStep: 250,
    debtMax: 10000,
    debtStep: 100,
    loanMin: 5000,
    loanMax: 1200000,
    loanStep: 5000,
    emiReductionStep: 250,
  },
};

export function formatCurrency(
  amount: number,
  currency: CurrencyCode = 'INR',
  maximumFractionDigits = 0
): string {
  const cfg = CURRENCY_CONFIG[currency];
  if (!Number.isFinite(amount)) return `${cfg.symbol}0`;
  return new Intl.NumberFormat(cfg.locale, {
    style: 'currency',
    currency,
    maximumFractionDigits,
    minimumFractionDigits: 0,
  }).format(amount);
}

export function formatCompactCurrency(amount: number, currency: CurrencyCode = 'INR'): string {
  const cfg = CURRENCY_CONFIG[currency];
  if (!Number.isFinite(amount)) return `${cfg.symbol}0`;
  if (currency === 'INR') {
    if (amount >= 10_000_000) {
      return `${cfg.symbol}${(amount / 10_000_000).toFixed(2).replace(/\.00$/, '')}Cr`;
    }
    if (amount >= 100_000) {
      return `${cfg.symbol}${(amount / 100_000).toFixed(1).replace(/\.0$/, '')}L`;
    }
    if (amount >= 1000) {
      return `${cfg.symbol}${(amount / 1000).toFixed(0)}K`;
    }
    return formatCurrency(amount, currency);
  }

  if (amount >= 1_000_000) {
    return `${cfg.symbol}${(amount / 1_000_000).toFixed(2).replace(/\.00$/, '')}M`;
  }
  if (amount >= 1000) {
    return `${cfg.symbol}${(amount / 1000).toFixed(0)}K`;
  }
  return formatCurrency(amount, currency);
}

export interface SampleProfile {
  id: 'strong' | 'borderline' | 'high-debt';
  name: string;
  getValues: (currency: CurrencyCode) => LoanFormValues;
}

export function getDefaultFormValues(currency: CurrencyCode = 'INR'): LoanFormValues {
  if (currency === 'INR') {
    return {
      monthlyIncome: '125000',
      coApplicantIncome: '35000',
      existingDebt: '12000',
      creditScore: 765,
      meetsCreditHistory: true,
      employmentType: 'salaried',
      employmentTenureYears: '4.5',
      loanAmount: '4200000',
      interestRate: '8.5',
      loanTenure: '20',
      tenureUnit: 'years',
    };
  }
  return {
    monthlyIncome: '7500',
    coApplicantIncome: '2000',
    existingDebt: '750',
    creditScore: 765,
    meetsCreditHistory: true,
    employmentType: 'salaried',
    employmentTenureYears: '4.5',
    loanAmount: '240000',
    interestRate: '6.6',
    loanTenure: '20',
    tenureUnit: 'years',
  };
}

export const SAMPLE_PROFILES: SampleProfile[] = [
  {
    id: 'strong',
    name: 'Strong Profile',
    getValues: (currency) =>
      currency === 'INR'
        ? {
            monthlyIncome: '165000',
            coApplicantIncome: '50000',
            existingDebt: '10000',
            creditScore: 805,
            meetsCreditHistory: true,
            employmentType: 'salaried',
            employmentTenureYears: '6',
            loanAmount: '4500000',
            interestRate: '8.4',
            loanTenure: '20',
            tenureUnit: 'years',
          }
        : {
            monthlyIncome: '9500',
            coApplicantIncome: '2800',
            existingDebt: '600',
            creditScore: 805,
            meetsCreditHistory: true,
            employmentType: 'salaried',
            employmentTenureYears: '6',
            loanAmount: '250000',
            interestRate: '6.2',
            loanTenure: '20',
            tenureUnit: 'years',
          },
  },
  {
    id: 'borderline',
    name: 'Borderline Case',
    getValues: (currency) =>
      currency === 'INR'
        ? {
            monthlyIncome: '82000',
            coApplicantIncome: '0',
            existingDebt: '14000',
            creditScore: 672,
            meetsCreditHistory: true,
            employmentType: 'self-employed',
            employmentTenureYears: '2.5',
            loanAmount: '2600000',
            interestRate: '9.8',
            loanTenure: '15',
            tenureUnit: 'years',
          }
        : {
            monthlyIncome: '5600',
            coApplicantIncome: '0',
            existingDebt: '1050',
            creditScore: 672,
            meetsCreditHistory: true,
            employmentType: 'self-employed',
            employmentTenureYears: '2.5',
            loanAmount: '165000',
            interestRate: '8.4',
            loanTenure: '15',
            tenureUnit: 'years',
          },
  },
  {
    id: 'high-debt',
    name: 'High Debt',
    getValues: (currency) =>
      currency === 'INR'
        ? {
            monthlyIncome: '65000',
            coApplicantIncome: '0',
            existingDebt: '27000',
            creditScore: 575,
            meetsCreditHistory: false,
            employmentType: 'business',
            employmentTenureYears: '1',
            loanAmount: '2400000',
            interestRate: '12.5',
            loanTenure: '10',
            tenureUnit: 'years',
          }
        : {
            monthlyIncome: '4200',
            coApplicantIncome: '0',
            existingDebt: '1750',
            creditScore: 575,
            meetsCreditHistory: false,
            employmentType: 'business',
            employmentTenureYears: '1',
            loanAmount: '140000',
            interestRate: '11.8',
            loanTenure: '10',
            tenureUnit: 'years',
          },
  },
];

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function validateLoanForm(values: LoanFormValues): {
  isValid: boolean;
  errors: ValidationErrors;
  parsed: ParsedLoanInputs | null;
} {
  const errors: ValidationErrors = {};

  const monthlyIncome = Number(values.monthlyIncome);
  if (values.monthlyIncome.trim() === '' || Number.isNaN(monthlyIncome)) {
    errors.monthlyIncome = 'Enter monthly applicant income.';
  } else if (monthlyIncome <= 0) {
    errors.monthlyIncome = 'Monthly income must be greater than 0.';
  } else if (monthlyIncome > 100_000_000) {
    errors.monthlyIncome = 'Income exceeds supported calculator range.';
  }

  const coIncomeRaw = values.coApplicantIncome.trim();
  const coApplicantIncome = coIncomeRaw === '' ? 0 : Number(coIncomeRaw);
  if (coIncomeRaw !== '' && (Number.isNaN(coApplicantIncome) || coApplicantIncome < 0)) {
    errors.coApplicantIncome = 'Co-applicant income cannot be negative.';
  }

  const existingDebtRaw = values.existingDebt.trim();
  const existingDebt = existingDebtRaw === '' ? 0 : Number(existingDebtRaw);
  if (existingDebtRaw !== '' && (Number.isNaN(existingDebt) || existingDebt < 0)) {
    errors.existingDebt = 'Existing monthly EMIs cannot be negative.';
  } else if (
    !errors.monthlyIncome &&
    !errors.coApplicantIncome &&
    existingDebt > monthlyIncome + coApplicantIncome
  ) {
    errors.existingDebt =
      'Existing monthly EMIs exceed combined monthly income, leaving no repayment capacity.';
  }

  if (
    Number.isNaN(values.creditScore) ||
    values.creditScore < 300 ||
    values.creditScore > 900
  ) {
    errors.creditScore = 'Credit score must be between 300 and 900.';
  }

  const employmentTenureYears = Number(values.employmentTenureYears);
  if (
    values.employmentTenureYears.trim() === '' ||
    Number.isNaN(employmentTenureYears)
  ) {
    errors.employmentTenureYears = 'Enter years of employment or business tenure.';
  } else if (employmentTenureYears < 0 || employmentTenureYears > 60) {
    errors.employmentTenureYears = 'Tenure must be between 0 and 60 years.';
  }

  const loanAmount = Number(values.loanAmount);
  if (values.loanAmount.trim() === '' || Number.isNaN(loanAmount)) {
    errors.loanAmount = 'Enter requested loan amount.';
  } else if (loanAmount < 500) {
    errors.loanAmount = 'Loan amount must be at least 500.';
  } else if (loanAmount > 500_000_000) {
    errors.loanAmount = 'Loan amount exceeds calculator limit.';
  }

  const interestRate = Number(values.interestRate);
  if (values.interestRate.trim() === '' || Number.isNaN(interestRate)) {
    errors.interestRate = 'Enter annual interest rate (% p.a.).';
  } else if (interestRate <= 0 || interestRate > 40) {
    errors.interestRate = 'Interest rate must be between 0.1% and 40% p.a.';
  }

  const tenureRaw = Number(values.loanTenure);
  if (values.loanTenure.trim() === '' || Number.isNaN(tenureRaw)) {
    errors.loanTenure = 'Enter loan tenure.';
  } else if (tenureRaw <= 0) {
    errors.loanTenure = 'Loan tenure must be greater than 0.';
  } else {
    const months =
      values.tenureUnit === 'years' ? Math.round(tenureRaw * 12) : Math.round(tenureRaw);
    if (months < 3 || months > 480) {
      errors.loanTenure =
        values.tenureUnit === 'years'
          ? 'Tenure must be between 0.25 and 40 years.'
          : 'Tenure must be between 3 and 480 months.';
    }
  }

  const isValid = Object.keys(errors).length === 0;
  if (!isValid) {
    return { isValid: false, errors, parsed: null };
  }

  const loanTenureMonths =
    values.tenureUnit === 'years'
      ? Math.round(Number(values.loanTenure) * 12)
      : Math.round(Number(values.loanTenure));

  return {
    isValid: true,
    errors,
    parsed: {
      monthlyIncome,
      coApplicantIncome,
      totalIncome: monthlyIncome + coApplicantIncome,
      existingDebt,
      creditScore: Math.round(values.creditScore),
      meetsCreditHistory: values.meetsCreditHistory,
      employmentType: values.employmentType,
      employmentTenureYears,
      loanAmount,
      interestRate,
      loanTenureMonths,
    },
  };
}

export function calculateMonthlyEmi(
  principal: number,
  annualRatePercent: number,
  months: number
): number {
  if (principal <= 0 || months <= 0) return 0;
  const r = annualRatePercent / 100 / 12;
  if (r <= 0) {
    return principal / months;
  }
  const factor = Math.pow(1 + r, months);
  return (principal * r * factor) / (factor - 1);
}

export function calculateMaxLoanFromEmi(
  maxEmi: number,
  annualRatePercent: number,
  months: number
): number {
  if (maxEmi <= 0 || months <= 0) return 0;
  const r = annualRatePercent / 100 / 12;
  if (r <= 0) {
    return maxEmi * months;
  }
  const factor = Math.pow(1 + r, months);
  return (maxEmi * (factor - 1)) / (r * factor);
}

function buildYearlySchedule(
  principal: number,
  annualRatePercent: number,
  months: number,
  emi: number
): AmortizationYearRow[] {
  const rows: AmortizationYearRow[] = [];
  let balance = principal;
  const r = annualRatePercent / 100 / 12;
  const totalYears = Math.ceil(months / 12);

  for (let year = 1; year <= totalYears; year++) {
    let yearPrincipal = 0;
    let yearInterest = 0;
    const monthsInYear = year === totalYears && months % 12 !== 0 ? months % 12 : 12;

    for (let m = 0; m < monthsInYear; m++) {
      if (balance <= 0) break;
      const interest = balance * r;
      const principalPart = Math.min(balance, Math.max(0, emi - interest));
      balance = Math.max(0, balance - principalPart);
      yearPrincipal += principalPart;
      yearInterest += interest;
    }

    rows.push({
      year,
      principalPaid: yearPrincipal,
      interestPaid: yearInterest,
      endingBalance: balance,
    });
  }

  return rows;
}

export function evaluateLoanEligibility(
  inputs: ParsedLoanInputs,
  currency: CurrencyCode = 'INR'
): LoanAssessmentResult {
  const {
    totalIncome,
    existingDebt,
    creditScore,
    meetsCreditHistory,
    employmentType,
    employmentTenureYears,
    loanAmount,
    interestRate,
    loanTenureMonths,
  } = inputs;

  const estimatedEmi = calculateMonthlyEmi(loanAmount, interestRate, loanTenureMonths);
  const totalPayment = estimatedEmi * loanTenureMonths;
  const totalInterest = Math.max(0, totalPayment - loanAmount);

  const currentDtiPercent = totalIncome > 0 ? (existingDebt / totalIncome) * 100 : 100;
  const postLoanDtiPercent =
    totalIncome > 0 ? ((existingDebt + estimatedEmi) / totalIncome) * 100 : 100;
  const disposableIncome = totalIncome - existingDebt - estimatedEmi;

  // Underwriting DTI cap based on credit score, employment & history
  let baseDtiCap = 0.28;
  if (creditScore >= 760) baseDtiCap = 0.5;
  else if (creditScore >= 720) baseDtiCap = 0.47;
  else if (creditScore >= 680) baseDtiCap = 0.43;
  else if (creditScore >= 640) baseDtiCap = 0.38;
  else if (creditScore >= 600) baseDtiCap = 0.33;

  if (employmentType === 'salaried') {
    baseDtiCap += employmentTenureYears >= 2 ? 0.02 : -0.02;
  } else if (employmentType === 'self-employed') {
    baseDtiCap += employmentTenureYears >= 3 ? -0.02 : -0.05;
  } else {
    baseDtiCap += employmentTenureYears >= 3 ? -0.01 : -0.04;
  }

  if (!meetsCreditHistory) {
    baseDtiCap = Math.min(baseDtiCap, 0.28);
  }

  const maxAllowedDtiRatio = clamp(baseDtiCap, 0.22, 0.55);
  const maxAllowedDtiPercent = maxAllowedDtiRatio * 100;

  const availableEmiCapacity = Math.max(0, totalIncome * maxAllowedDtiRatio - existingDebt);
  const rawMaxLoan = calculateMaxLoanFromEmi(
    availableEmiCapacity,
    interestRate,
    loanTenureMonths
  );
  const historyMultiplier = meetsCreditHistory ? 1 : 0.72;
  const maxEligibleLoan = Math.max(0, Math.floor((rawMaxLoan * historyMultiplier) / 100) * 100);

  // Scoring breakdown (0 - 100)
  let creditPoints = clamp((creditScore - 300) / 520, 0, 1) * 35;
  if (!meetsCreditHistory) {
    creditPoints *= 0.55;
  }

  let dtiPoints = 0;
  if (postLoanDtiPercent <= 28) {
    dtiPoints = 35;
  } else if (postLoanDtiPercent <= 38) {
    dtiPoints = 35 - ((postLoanDtiPercent - 28) / 10) * 7;
  } else if (postLoanDtiPercent <= 48) {
    dtiPoints = 28 - ((postLoanDtiPercent - 38) / 10) * 11;
  } else if (postLoanDtiPercent <= 58) {
    dtiPoints = 17 - ((postLoanDtiPercent - 48) / 10) * 11;
  } else {
    dtiPoints = Math.max(0, 6 - ((postLoanDtiPercent - 58) / 12) * 6);
  }

  let coveragePoints = 0;
  if (maxEligibleLoan > 0) {
    const coverageRatio = loanAmount / maxEligibleLoan;
    if (coverageRatio <= 0.8) {
      coveragePoints = 15;
    } else if (coverageRatio <= 1.0) {
      coveragePoints = 15 - ((coverageRatio - 0.8) / 0.2) * 3;
    } else if (coverageRatio <= 1.25) {
      coveragePoints = 12 - ((coverageRatio - 1.0) / 0.25) * 8;
    } else {
      coveragePoints = Math.max(0, 4 - ((coverageRatio - 1.25) / 0.5) * 4);
    }
  }

  let employmentPoints = 0;
  if (employmentType === 'salaried') {
    employmentPoints = 9 + clamp(employmentTenureYears / 3, 0, 1) * 6;
  } else if (employmentType === 'business') {
    employmentPoints = 7.5 + clamp(employmentTenureYears / 4, 0, 1) * 7.5;
  } else {
    employmentPoints = 7 + clamp(employmentTenureYears / 4, 0, 1) * 8;
  }

  const eligibilityScore = Math.round(
    clamp(creditPoints + dtiPoints + coveragePoints + employmentPoints, 5, 99)
  );

  // Determine Status
  let status: EligibilityStatus = 'moderate';
  if (
    eligibilityScore >= 72 &&
    creditScore >= 670 &&
    meetsCreditHistory &&
    postLoanDtiPercent <= Math.max(48, maxAllowedDtiPercent) &&
    loanAmount <= maxEligibleLoan * 1.02
  ) {
    status = 'high';
  } else if (
    eligibilityScore < 46 ||
    creditScore < 580 ||
    postLoanDtiPercent > 62 ||
    availableEmiCapacity <= 0
  ) {
    status = 'low';
  }

  const statusLabel =
    status === 'high'
      ? 'High Approval Chance'
      : status === 'moderate'
        ? 'Moderate — Needs Review'
        : 'Low Eligibility';

  const statusDescription =
    status === 'high'
      ? 'Income, debt service ratio, and credit profile fall comfortably within prime lending criteria.'
      : status === 'moderate'
        ? 'Core profile is viable, though tighter DTI margins or credit depth may require manual underwriting.'
        : 'Debt obligations, credit score, or requested amount exceed standard affordability guardrails.';

  // Smart Factor Checklist ("Why this score?")
  const factors: FactorItem[] = [];
  const cfg = CURRENCY_CONFIG[currency];

  // 1. DTI Factor
  if (postLoanDtiPercent <= 35) {
    factors.push({
      id: 'dti',
      title: `Healthy DTI under 35% (${postLoanDtiPercent.toFixed(1)}%)`,
      metric: `${postLoanDtiPercent.toFixed(1)}% DTI`,
      impact: 'positive',
      detail: `Combined obligations remain well below the 40% safe threshold and your ${maxAllowedDtiPercent.toFixed(0)}% cap.`,
    });
  } else if (postLoanDtiPercent <= 45) {
    const step = Math.min(existingDebt, cfg.emiReductionStep);
    const unlockedLoan =
      step > 0 ? calculateMaxLoanFromEmi(step, interestRate, loanTenureMonths) : 0;
    factors.push({
      id: 'dti',
      title: `Moderate DTI ratio at ${postLoanDtiPercent.toFixed(1)}%`,
      metric: `${postLoanDtiPercent.toFixed(1)}% DTI`,
      impact: 'moderate',
      detail: 'Obligations sit near the 40% comfort benchmark.',
      actionTip:
        step > 0 && unlockedLoan > 0
          ? `Reducing existing EMI by ${formatCurrency(step, currency)} unlocks ${formatCompactCurrency(unlockedLoan, currency)} more borrowing power.`
          : 'Extending loan tenure lowers monthly EMI and improves DTI headroom.',
    });
  } else {
    const step = Math.min(existingDebt, cfg.emiReductionStep);
    const unlockedLoan =
      step > 0 ? calculateMaxLoanFromEmi(step, interestRate, loanTenureMonths) : 0;
    const excessEmi = Math.max(0, existingDebt + estimatedEmi - totalIncome * 0.4);
    factors.push({
      id: 'dti',
      title: `High Debt-to-Income load (${postLoanDtiPercent.toFixed(1)}%)`,
      metric: `${postLoanDtiPercent.toFixed(1)}% DTI`,
      impact: 'negative',
      detail: 'Total EMIs exceed the 40% safe threshold, straining monthly cash flow.',
      actionTip:
        step > 0 && unlockedLoan > 0
          ? `Reducing existing EMI by ${formatCurrency(step, currency)} unlocks ${formatCompactCurrency(unlockedLoan, currency)} more capacity (target reduction: ${formatCurrency(Math.ceil(excessEmi), currency)}/mo).`
          : `Trimming monthly EMI by ${formatCurrency(Math.ceil(excessEmi), currency)} brings DTI back to 40%.`,
    });
  }

  // 2. Credit Score & History
  if (creditScore >= 740 && meetsCreditHistory) {
    factors.push({
      id: 'credit',
      title: `Strong credit profile (${creditScore})`,
      metric: `${creditScore} / 900`,
      impact: 'positive',
      detail: 'Clean credit history and prime score unlock maximum DTI allowances and competitive rates.',
    });
  } else if (creditScore >= 650 && meetsCreditHistory) {
    factors.push({
      id: 'credit',
      title: `Fair credit score (${creditScore})`,
      metric: `${creditScore} / 900`,
      impact: 'moderate',
      detail: 'Meets standard criteria, though scores below 740 restrict lender DTI flexibility.',
      actionTip: `Improving score to 740+ (+${740 - creditScore} pts) expands max DTI limits and lowers interest rates.`,
    });
  } else {
    factors.push({
      id: 'credit',
      title: !meetsCreditHistory
        ? `Credit history flag (${creditScore})`
        : `Low credit score (${creditScore})`,
      metric: `${creditScore} / 900`,
      impact: 'negative',
      detail: !meetsCreditHistory
        ? 'Recent delinquencies or defaults trigger strict underwriting caps.'
        : 'Score below 650 lowers approval likelihood and reduces maximum eligible principal.',
      actionTip: !meetsCreditHistory
        ? 'Maintain 12+ months of on-time payments to clear recent credit flags.'
        : 'Keep card utilization under 30% and pay all bills on time to cross 680+.',
    });
  }

  // 3. Requested Loan vs Max Eligible
  if (loanAmount <= maxEligibleLoan * 0.92) {
    factors.push({
      id: 'capacity',
      title: 'Loan request within borrowing capacity',
      metric: `${formatCompactCurrency(loanAmount, currency)} / ${formatCompactCurrency(maxEligibleLoan, currency)}`,
      impact: 'positive',
      detail: `You have ${formatCurrency(maxEligibleLoan - loanAmount, currency)} of additional borrowing headroom.`,
    });
  } else if (loanAmount <= maxEligibleLoan * 1.05) {
    factors.push({
      id: 'capacity',
      title: 'Loan request near maximum limit',
      metric: `${formatCompactCurrency(loanAmount, currency)} / ${formatCompactCurrency(maxEligibleLoan, currency)}`,
      impact: 'moderate',
      detail: 'Requested principal is right at your estimated maximum eligibility ceiling.',
      actionTip:
        inputs.coApplicantIncome === 0
          ? 'Adding a co-applicant with steady income increases your eligible principal.'
          : 'A slightly larger down payment creates safer approval margin.',
    });
  } else {
    const gap = Math.max(0, loanAmount - maxEligibleLoan);
    const extendedMonths = Math.min(360, loanTenureMonths + 60);
    const extendedMax =
      extendedMonths > loanTenureMonths
        ? calculateMaxLoanFromEmi(availableEmiCapacity, interestRate, extendedMonths) *
          historyMultiplier
        : maxEligibleLoan;
    factors.push({
      id: 'capacity',
      title: `Requested amount exceeds limit by ${formatCompactCurrency(gap, currency)}`,
      metric: `${formatCompactCurrency(loanAmount, currency)} / ${formatCompactCurrency(maxEligibleLoan, currency)}`,
      impact: 'negative',
      detail: 'Requested principal requires a higher monthly EMI than your current DTI cap supports.',
      actionTip:
        extendedMax > maxEligibleLoan + 1000
          ? `Lower request to ${formatCompactCurrency(maxEligibleLoan, currency)} or extend tenure to ${(extendedMonths / 12).toFixed(0)} yrs to unlock ${formatCompactCurrency(extendedMax - maxEligibleLoan, currency)} more.`
          : `Increase down payment by ${formatCompactCurrency(gap, currency)} to match your eligible limit.`,
    });
  }

  // 4. Employment & Tenure
  const empName =
    employmentType === 'salaried'
      ? 'Salaried'
      : employmentType === 'self-employed'
        ? 'Self-Employed'
        : 'Business';

  if (
    (employmentType === 'salaried' && employmentTenureYears >= 2) ||
    (employmentType !== 'salaried' && employmentTenureYears >= 3)
  ) {
    factors.push({
      id: 'employment',
      title: `Stable ${empName.toLowerCase()} tenure (${employmentTenureYears} yrs)`,
      metric: `${employmentTenureYears} yrs`,
      impact: 'positive',
      detail: 'Income continuity meets standard institutional underwriting guidelines.',
    });
  } else {
    factors.push({
      id: 'employment',
      title: `Short ${empName.toLowerCase()} tenure (${employmentTenureYears} yrs)`,
      metric: `${employmentTenureYears} yrs`,
      impact: employmentTenureYears >= 1 ? 'moderate' : 'negative',
      detail:
        employmentType === 'salaried'
          ? 'Lenders typically prefer 2+ years of stable employment history.'
          : 'Self-employed & business applicants typically need 3+ years of filed income history.',
      actionTip:
        inputs.coApplicantIncome === 0
          ? 'Adding a salaried co-applicant can offset shorter business/job tenure.'
          : undefined,
    });
  }

  const yearlySchedule = buildYearlySchedule(
    loanAmount,
    interestRate,
    loanTenureMonths,
    estimatedEmi
  );

  return {
    inputs,
    estimatedEmi,
    totalPayment,
    totalInterest,
    currentDtiPercent,
    postLoanDtiPercent,
    disposableIncome,
    maxAllowedDtiPercent,
    availableEmiCapacity,
    maxEligibleLoan,
    eligibilityScore,
    status,
    statusLabel,
    statusDescription,
    factors,
    yearlySchedule,
  };
}
