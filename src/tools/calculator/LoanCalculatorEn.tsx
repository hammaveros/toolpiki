'use client';

import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';

type RepaymentType = 'equal-payment' | 'equal-principal' | 'bullet';

interface ScheduleRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

export function LoanCalculatorEn() {
  const [principal, setPrincipal] = useState<string>('100000');
  const [rate, setRate] = useState<string>('6.5');
  const [termValue, setTermValue] = useState<string>('30');
  const [termUnit, setTermUnit] = useState<'months' | 'years'>('years');
  const [repaymentType, setRepaymentType] = useState<RepaymentType>('equal-payment');
  const [gracePeriod, setGracePeriod] = useState<string>('0');
  const [showSchedule, setShowSchedule] = useState(false);

  const result = useMemo(() => {
    const P = parseFloat(principal.replace(/,/g, '')) || 0;
    const annualRate = parseFloat(rate) || 0;
    const monthlyRate = annualRate / 100 / 12;
    const termMonths = termUnit === 'years' ? (parseInt(termValue) || 0) * 12 : (parseInt(termValue) || 0);
    const grace = parseInt(gracePeriod) || 0;
    const repaymentMonths = termMonths - grace;

    if (P <= 0 || annualRate <= 0 || termMonths <= 0 || repaymentMonths <= 0) {
      return null;
    }

    const schedule: ScheduleRow[] = [];
    let totalInterest = 0;
    let balance = P;

    // Grace period
    for (let i = 1; i <= grace; i++) {
      const interest = balance * monthlyRate;
      totalInterest += interest;
      schedule.push({
        month: i,
        payment: Math.round(interest * 100) / 100,
        principal: 0,
        interest: Math.round(interest * 100) / 100,
        balance: Math.round(balance * 100) / 100,
      });
    }

    // Repayment period
    if (repaymentType === 'equal-payment') {
      const n = repaymentMonths;
      const r = monthlyRate;
      const monthlyPayment = balance * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);

      for (let i = grace + 1; i <= termMonths; i++) {
        const interest = balance * monthlyRate;
        const principalPayment = monthlyPayment - interest;
        balance = Math.max(0, balance - principalPayment);
        totalInterest += interest;

        schedule.push({
          month: i,
          payment: Math.round((i === termMonths ? principalPayment + interest + balance : monthlyPayment) * 100) / 100,
          principal: Math.round((i === termMonths ? principalPayment + balance : principalPayment) * 100) / 100,
          interest: Math.round(interest * 100) / 100,
          balance: i === termMonths ? 0 : Math.round(balance * 100) / 100,
        });
      }
    } else if (repaymentType === 'equal-principal') {
      const monthlyPrincipal = balance / repaymentMonths;

      for (let i = grace + 1; i <= termMonths; i++) {
        const interest = balance * monthlyRate;
        const isLast = i === termMonths;
        const principalPayment = isLast ? balance : monthlyPrincipal;
        balance = Math.max(0, balance - principalPayment);
        totalInterest += interest;

        schedule.push({
          month: i,
          payment: Math.round((principalPayment + interest) * 100) / 100,
          principal: Math.round(principalPayment * 100) / 100,
          interest: Math.round(interest * 100) / 100,
          balance: Math.round(balance * 100) / 100,
        });
      }
    } else {
      for (let i = grace + 1; i < termMonths; i++) {
        const interest = balance * monthlyRate;
        totalInterest += interest;

        schedule.push({
          month: i,
          payment: Math.round(interest * 100) / 100,
          principal: 0,
          interest: Math.round(interest * 100) / 100,
          balance: Math.round(balance * 100) / 100,
        });
      }

      const lastInterest = balance * monthlyRate;
      totalInterest += lastInterest;
      schedule.push({
        month: termMonths,
        payment: Math.round((balance + lastInterest) * 100) / 100,
        principal: Math.round(balance * 100) / 100,
        interest: Math.round(lastInterest * 100) / 100,
        balance: 0,
      });
    }

    const firstPayment = schedule[grace]?.payment || 0;
    const totalPayment = P + totalInterest;

    return {
      firstPayment: Math.round(firstPayment * 100) / 100,
      totalInterest: Math.round(totalInterest * 100) / 100,
      totalPayment: Math.round(totalPayment * 100) / 100,
      schedule,
      termMonths,
    };
  }, [principal, rate, termValue, termUnit, repaymentType, gracePeriod]);

  const formatCurrency = (num: number) => num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const handlePrincipalChange = (value: string) => {
    const num = value.replace(/[^0-9.]/g, '');
    setPrincipal(num);
  };

  const downloadCSV = () => {
    if (!result) return;

    const headers = ['Month', 'Payment', 'Principal', 'Interest', 'Balance'];
    const rows = result.schedule.map(row => [
      row.month,
      row.payment,
      row.principal,
      row.interest,
      row.balance,
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'loan-schedule.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const repaymentTypes: { value: RepaymentType; label: string; desc: string }[] = [
    { value: 'equal-payment', label: 'Fixed Payment', desc: 'Same payment each month' },
    { value: 'equal-principal', label: 'Fixed Principal', desc: 'Principal fixed, interest decreases' },
    { value: 'bullet', label: 'Interest Only', desc: 'Pay principal at maturity' },
  ];

  return (
    <div className="space-y-2">
      <Card variant="bordered" className="p-6">
        <h2 className="text-lg font-semibold mb-4">Loan Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Loan Amount
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">$</span>
              <Input
                type="text"
                value={formatCurrency(parseFloat(principal) || 0)}
                onChange={(e) => handlePrincipalChange(e.target.value)}
                placeholder="100,000"
                className="pl-7"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Annual Interest Rate
            </label>
            <div className="relative">
              <Input
                type="number"
                step="0.1"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                placeholder="6.5"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">%</span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Loan Term
            </label>
            <div className="flex gap-2">
              <Input
                type="number"
                value={termValue}
                onChange={(e) => setTermValue(e.target.value)}
                placeholder="30"
                className="flex-1"
              />
              <select
                value={termUnit}
                onChange={(e) => setTermUnit(e.target.value as 'months' | 'years')}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800"
              >
                <option value="years">Years</option>
                <option value="months">Months</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Grace Period (months)
            </label>
            <Input
              type="number"
              value={gracePeriod}
              onChange={(e) => setGracePeriod(e.target.value)}
              placeholder="0"
            />
            <p className="text-xs text-gray-500 mt-1">Interest-only period</p>
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Repayment Type
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {repaymentTypes.map((type) => (
              <button
                key={type.value}
                onClick={() => setRepaymentType(type.value)}
                className={`p-3 rounded-lg border text-left transition-colors ${
                  repaymentType === type.value
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                <p className="font-medium text-sm">{type.label}</p>
                <p className="text-xs text-gray-500">{type.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </Card>

      {result && (
        <Card variant="bordered" className="p-6">
          <h2 className="text-lg font-semibold mb-4">Payment Summary</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p className="text-sm text-gray-500">Monthly Payment</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                ${formatCurrency(result.firstPayment)}
              </p>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-sm text-gray-500">Total Interest</p>
              <p className="text-2xl font-bold text-red-500">
                ${formatCurrency(result.totalInterest)}
              </p>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-sm text-gray-500">Total Payment</p>
              <p className="text-2xl font-bold">
                ${formatCurrency(result.totalPayment)}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => setShowSchedule(!showSchedule)}
            >
              {showSchedule ? 'Hide Schedule' : 'View Schedule'}
            </Button>
            <Button variant="secondary" onClick={downloadCSV}>
              Download CSV
            </Button>
          </div>

          {showSchedule && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="py-2 px-2 text-left">Month</th>
                    <th className="py-2 px-2 text-right">Payment</th>
                    <th className="py-2 px-2 text-right">Principal</th>
                    <th className="py-2 px-2 text-right">Interest</th>
                    <th className="py-2 px-2 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {result.schedule.map((row) => (
                    <tr key={row.month} className="border-b border-gray-100 dark:border-gray-800">
                      <td className="py-2 px-2">{row.month}</td>
                      <td className="py-2 px-2 text-right">${formatCurrency(row.payment)}</td>
                      <td className="py-2 px-2 text-right">${formatCurrency(row.principal)}</td>
                      <td className="py-2 px-2 text-right text-red-500">${formatCurrency(row.interest)}</td>
                      <td className="py-2 px-2 text-right">${formatCurrency(row.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      <div className="text-xs text-gray-400 dark:text-gray-500 space-y-1">
        <p>• Fixed Payment: Same amount each month, most common for mortgages</p>
        <p>• Fixed Principal: Less total interest, higher initial payments</p>
        <p>• Interest Only: Lowest monthly payment, highest total interest</p>
        <p className="text-yellow-600 dark:text-yellow-500 mt-2">
          Note: Actual loans may include fees, prepayment penalties, and other charges.
        </p>
      </div>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💰 What is Loan Calculator?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Loan Calculator estimates monthly payments and total interest from principal, interest rate, and term.</strong>{' '}
          Works for all types of loans including <strong>mortgages, auto loans, personal loans, and student loans</strong>.
          Compare three methods—<strong>fixed payment (amortization), fixed principal, and interest-only</strong>—to find the best option.
          View the monthly amortization schedule and <strong>download it as CSV</strong> for your financial planning.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Key Point</p>
          <p className="text-blue-800 dark:text-blue-300"><strong>Fixed payment</strong> keeps every month the same; <strong>fixed principal</strong> shrinks over time. Fixed-principal pays less total interest.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Enter the loan amount</strong>: Type the amount you plan to borrow. Thousands separators are added automatically.</li>
          <li><strong>Enter the annual interest rate</strong>: Use the yearly rate in percent. The calculator divides it by 12 and applies that monthly rate to the remaining balance each month. A rate of 0% or less is not calculated.</li>
          <li><strong>Set the loan term</strong>: Enter a number and choose either Years or Months.</li>
          <li><strong>Add a grace period (optional)</strong>: Enter the number of interest-only months. The grace period counts toward the total term, so it must be shorter than the term.</li>
          <li><strong>Pick a repayment type</strong>: Fixed Payment, Fixed Principal, or Interest Only. Results update instantly.</li>
          <li><strong>Review the results</strong>: Check the monthly payment, total interest, and total payment, then open the schedule to see principal, interest, and balance for every month, or download it as a CSV file.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          When a grace period is set, the Monthly Payment card shows the first payment after the grace period ends, when principal repayment begins. The interest-only payments made during the grace period are listed at the top of the schedule.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Repayment Method Comparison
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Method</th>
                <th className="text-left py-2 px-2">Characteristics</th>
                <th className="text-left py-2 px-2">Total Interest</th>
                <th className="text-left py-2 px-2">Best For</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Fixed Payment</td><td>Same payment each month</td><td className="text-yellow-600">Medium</td><td>Stable monthly budget</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Fixed Principal</td><td>Principal equal, interest decreases</td><td className="text-green-600">Lowest</td><td>Higher initial capacity</td></tr>
              <tr><td className="py-2 px-2 font-medium">Interest Only</td><td>Interest only, principal at maturity</td><td className="text-red-600">Highest</td><td>Short-term, investment</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Loan Planning Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>DTI Ratio</strong>: Keep debt-to-income ratio under 36-43% for approval</li>
          <li><strong>Interest Type</strong>: Understand fixed vs variable rate pros and cons</li>
          <li><strong>Prepayment Penalties</strong>: Check if early payoff incurs fees</li>
          <li><strong>Grace Period</strong>: Reduces initial burden but increases total interest</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧮 Worked Example: $10,000 at 6% for 12 Months
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          A 6% annual rate equals 0.5% per month. Here is the same loan, with no grace period, under each repayment type. The calculator rounds each month to the cent, so on-screen values may differ by a few cents (approximate figures).
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Method</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">First Payment</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Last Payment</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Total Interest</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">Fixed Payment</td><td className="py-2 px-2">about $860.66</td><td className="py-2 px-2">about $860.66</td><td className="py-2 px-2">about $327.97</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">Fixed Principal</td><td className="py-2 px-2">about $883.33</td><td className="py-2 px-2">about $837.50</td><td className="py-2 px-2">$325.00</td></tr>
              <tr><td className="py-2 px-2 font-medium">Interest Only</td><td className="py-2 px-2">$50.00</td><td className="py-2 px-2">$10,050.00</td><td className="py-2 px-2">$600.00</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          You can check the fixed-principal figure by hand: principal × monthly rate × (months + 1) ÷ 2, or $10,000 × 0.005 × 13 ÷ 2 = $325. Interest-only charges interest on the full balance every month, so $50 × 12 = $600. Over one year the gap between methods is small, but it widens quickly on longer terms. For example, $100,000 at 5% over 20 years costs roughly $58,390 in interest with fixed payments versus roughly $50,210 with fixed principal.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 General Ways to Pay Less Interest
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Shorter term</strong>: At the same rate, a shorter term means the balance shrinks faster, so total interest drops noticeably, at the cost of a higher monthly payment.</li>
          <li><strong>Keep the grace period short</strong>: During interest-only months the balance does not go down at all, so every extra month adds interest without reducing what you owe.</li>
          <li><strong>Extra principal payments</strong>: Paying down principal early lowers the balance that future interest is charged on. Check your contract for prepayment penalties first.</li>
          <li><strong>Shop around for rates</strong>: Even a small rate difference adds up over many years. Try a few rates in this calculator to see the effect on total interest.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Things to Keep in Mind
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Estimates only</strong>: Results assume the rate you enter stays the same for the whole term. This tool is for reference and is not financial advice.</li>
          <li><strong>Lenders calculate differently</strong>: Real loans may use daily interest accrual, different rounding rules, or adjusted payment dates, so actual amounts can vary slightly.</li>
          <li><strong>Fees are not included</strong>: Origination fees, closing costs, insurance, taxes held in escrow, and prepayment penalties are not part of the calculation.</li>
          <li><strong>Not an approval</strong>: A result here does not mean you qualify for that loan. Lenders set limits and rates based on income, credit, collateral, and regulations.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Which is better: fixed payment or fixed principal?',
            answer: 'Fixed principal results in less total interest, but has higher initial payments. Choose fixed payment for stable budgeting, fixed principal if you can afford higher early payments.',
          },
          {
            question: 'Why might actual loan payments differ from calculated results?',
            answer: 'Real loans may include additional costs like origination fees, closing costs, PMI, and prepayment penalties. Contact your lender for exact figures.',
          },
          {
            question: 'Can I calculate adjustable-rate mortgages (ARM)?',
            answer: 'This calculator uses fixed rates. ARMs require recalculation at each rate adjustment period. For ARM simulations, specialized tools are needed.',
          },
          {
            question: 'How much is due in the final month of an interest-only loan?',
            answer: 'The last payment includes the entire principal plus that month\'s interest. The exact amount appears in the final row of the schedule.',
          },
          {
            question: 'What is in the CSV download?',
            answer: 'Each row lists the month number, payment, principal, interest, and remaining balance, so you can open it in Excel or Google Sheets to track payments or total the interest by year.',
          },
        ]}
      />
    </div>
  );
}
