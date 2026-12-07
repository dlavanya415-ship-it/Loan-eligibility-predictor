# Loan Eligibility Predictor

An interactive, modern fintech web application that evaluates loan approval readiness in real time. Users can adjust financial parameters—including income, existing debt obligations, credit score, employment type, loan amount, interest rate, and tenure—to instantly view their estimated monthly EMI, Debt-to-Income (DTI) ratio, maximum eligible loan amount, and personalized approval insights.

---

## Features

- **Real-Time Eligibility Engine:** Instant updates as sliders or numeric inputs change, with zero page reloads.
- **Synchronized Dual Controls:** Interactive range sliders paired with direct numeric input fields for precise adjustments.
- **Comprehensive Financial Metrics:**
  - **Eligibility Score & Status:** Color-coded approval readiness gauge (*High Approval Chance*, *Moderate / Needs Review*, or *Low Eligibility*).
  - **Monthly EMI Calculation:** Standard reducing-balance amortization formula.
  - **Debt-to-Income (DTI) Ratio:** Evaluates existing obligations plus new EMI against monthly income with safe-threshold indicators.
  - **Maximum Eligible Loan Estimator:** Calculates borrowing capacity based on income, existing EMIs, and credit tier.
- **Visual Breakdown & Actionable Insights:**
  - Principal vs. Total Interest stacked breakdown bar.
  - Factor-by-factor checklist highlighting approval strengths and specific recommendations to improve eligibility.
- **Quick-Test Sample Profiles:** One-click presets (*Strong Profile*, *Borderline Case*, *High Debt*) for instant scenario testing.
- **Responsive Fintech UI:** Asymmetric 2-column split dashboard on desktop and a mobile-friendly stacked layout with a sticky live summary bar.

---

## Tech Stack

- **Frontend:** React.js / HTML5, CSS3, JavaScript (ES6+)
- **Styling:** Tailwind CSS
- **Icons:** Lucide Icons

---

## Financial Formulas Used

### 1. Monthly EMI
$$\text{EMI} = \frac{P \times r \times (1 + r)^n}{(1 + r)^n - 1}$$

Where:
- $P$ = Requested Loan Principal
- $r$ = Monthly Interest Rate ($\text{Annual Rate} / 12 / 100$)
- $n$ = Loan Tenure in Months

### 2. Debt-to-Income (DTI) Ratio
$$\text{DTI (\%)} = \left( \frac{\text{Existing Monthly EMIs} + \text{Estimated New EMI}}{\text{Total Monthly Income}} \right) \times 100$$

---

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/your-username/loan-eligibility-predictor.git](https://github.com/your-username/loan-eligibility-predictor.git)
   cd loan-eligibility-predictor
