'use client';

import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FaqSection } from '@/components/ui/FaqItem';

type CalcMode = 'percent-of' | 'what-percent' | 'increase' | 'decrease';

export function PercentageCalculatorEn() {
  const [mode, setMode] = useState<CalcMode>('percent-of');
  const [value1, setValue1] = useState('');
  const [value2, setValue2] = useState('');

  const result = useMemo(() => {
    const v1 = parseFloat(value1);
    const v2 = parseFloat(value2);

    if (isNaN(v1) || isNaN(v2)) return null;

    switch (mode) {
      case 'percent-of':
        return {
          value: (v1 / 100) * v2,
          formula: `${v1}% × ${v2} = ${((v1 / 100) * v2).toFixed(2)}`,
        };
      case 'what-percent':
        return {
          value: (v1 / v2) * 100,
          formula: `${v1} ÷ ${v2} × 100 = ${((v1 / v2) * 100).toFixed(2)}%`,
        };
      case 'increase':
        return {
          value: v1 * (1 + v2 / 100),
          formula: `${v1} × (1 + ${v2}%) = ${(v1 * (1 + v2 / 100)).toFixed(2)}`,
        };
      case 'decrease':
        return {
          value: v1 * (1 - v2 / 100),
          formula: `${v1} × (1 - ${v2}%) = ${(v1 * (1 - v2 / 100)).toFixed(2)}`,
        };
      default:
        return null;
    }
  }, [mode, value1, value2]);

  const modeOptions: { value: CalcMode; label: string; desc: string }[] = [
    { value: 'percent-of', label: 'A% of B', desc: 'A% × B' },
    { value: 'what-percent', label: 'A is what % of B?', desc: 'A ÷ B × 100' },
    { value: 'increase', label: 'A + B% increase', desc: 'A × (1 + B%)' },
    { value: 'decrease', label: 'A - B% decrease', desc: 'A × (1 - B%)' },
  ];

  const getLabels = () => {
    switch (mode) {
      case 'percent-of':
        return { label1: 'Percentage (%)', label2: 'Base Value' };
      case 'what-percent':
        return { label1: 'Part Value', label2: 'Whole Value' };
      case 'increase':
        return { label1: 'Original Value', label2: 'Increase Rate (%)' };
      case 'decrease':
        return { label1: 'Original Value', label2: 'Decrease Rate (%)' };
    }
  };

  const labels = getLabels();

  return (
    <div className="space-y-2">
      {/* Mode selection */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {modeOptions.map((option) => (
          <Button
            key={option.value}
            variant={mode === option.value ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setMode(option.value)}
            className="flex flex-col h-auto py-2"
          >
            <span>{option.label}</span>
            <span className="text-xs opacity-70">{option.desc}</span>
          </Button>
        ))}
      </div>

      {/* Input */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label={labels.label1}
          type="number"
          value={value1}
          onChange={(e) => setValue1(e.target.value)}
          placeholder="Enter a number"
        />
        <Input
          label={labels.label2}
          type="number"
          value={value2}
          onChange={(e) => setValue2(e.target.value)}
          placeholder="Enter a number"
        />
      </div>

      {/* Result */}
      {result && (
        <Card variant="bordered" className="p-6 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Result</p>
          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
            {result.value.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            {mode === 'what-percent' && '%'}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 font-mono">
            {result.formula}
          </p>
        </Card>
      )}

      {/* Examples */}
      <div className="text-sm text-gray-500 dark:text-gray-400">
        <p className="font-medium mb-2">Examples:</p>
        <ul className="space-y-1 list-disc list-inside">
          <li>20% discount on $500 → Mode: "A% of B"</li>
          <li>$30 is what % of $100? → Mode: "A is what % of B?"</li>
          <li>$50,000 salary with 10% raise → Mode: "A + B% increase"</li>
        </ul>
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
          🔢 What is Percentage Calculator?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Percentage Calculator solves various percentage problems with four easy modes.</strong>{' '}
          Calculate <strong>discounts, ratios, increases, and decreases</strong>—all common percentage operations you need daily.
          The <strong>formula is displayed alongside results</strong> so you can understand how the calculation works.
          Perfect for <strong>shopping discounts, tax, growth analysis, and grade conversion</strong>.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Key Point</p>
          <p className="text-blue-800 dark:text-blue-300"><strong>Four modes</strong> (value / ratio / increase / decrease) cover almost every everyday percentage problem.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use the Percentage Calculator
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Pick a mode</strong>: Choose one of the four buttons at the top based on the value you want to find. Each button shows its formula in small text underneath.</li>
          <li><strong>Enter the first value</strong>: The label changes with the mode (Percentage, Part Value, or Original Value). Type a plain number.</li>
          <li><strong>Enter the second value</strong>: This is the Base Value, Whole Value, Increase Rate, or Decrease Rate. Do not type the % sign; just the number.</li>
          <li><strong>Read the result</strong>: As soon as both fields are filled, the answer appears instantly along with the exact formula using your numbers. There is no calculate button to press.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          Results are rounded to two decimal places and large numbers are shown with thousands separators. Because the answer updates live, you can tweak either input to compare scenarios side by side, such as different discount levels or raise amounts.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Percentage Calculation Types
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Mode</th>
                <th className="text-left py-2 px-2">Formula</th>
                <th className="text-left py-2 px-2">Example Use</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">A% of B</td><td className="font-mono">A/100 × B</td><td>20% discount on $500</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">A is what % of B?</td><td className="font-mono">A/B × 100</td><td>30 is what % of 100?</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">A + B% increase</td><td className="font-mono">A × (1 + B/100)</td><td>$50,000 salary + 10% raise</td></tr>
              <tr><td className="py-2 px-2 font-medium">A - B% decrease</td><td className="font-mono">A × (1 - B/100)</td><td>Stock $100 down 15%</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧮 How Percentages Work, With Worked Examples
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          &quot;Percent&quot; literally means &quot;per hundred.&quot; 20% is the same as 0.2 and 3% is the same as 0.03, so every percentage problem comes down to <strong>turning the percent into a decimal and then multiplying or dividing</strong>. For an increase you multiply by 1 plus the rate (1.1, 1.25), and for a decrease you multiply by 1 minus the rate (0.9, 0.85). Keep that rule in mind and most everyday questions become one-step calculations.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Situation</th>
                <th className="text-left py-2 px-2">Mode and inputs</th>
                <th className="text-left py-2 px-2">Result</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">15% tip on a $64 bill</td><td className="py-2 px-2">A% of B (15, 64)</td><td className="py-2 px-2">$9.60 tip</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">42 correct answers out of 60</td><td className="py-2 px-2">A is what % of B? (42, 60)</td><td className="py-2 px-2">70% score</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">$250 item with 7% sales tax</td><td className="py-2 px-2">A + B% increase (250, 7)</td><td className="py-2 px-2">$267.50 total</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Monthly sales $8,000 to $9,200</td><td className="py-2 px-2">A is what % of B? (9200, 8000)</td><td className="py-2 px-2">115%, so +15%</td></tr>
              <tr><td className="py-2 px-2 font-medium">$100 item, 10% off then 20% off</td><td className="py-2 px-2">Decrease twice (100, 10) then (90, 20)</td><td className="py-2 px-2">$72 (28% off in total)</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          The calculator has no dedicated &quot;percent change&quot; mode, but the fourth example shows the workaround: divide the new value by the old value, then subtract 100%. A result below 100% means a decrease; for example, 85% means the value dropped by 15%.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Percentage Calculation Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Discounted price</strong>: Original × (1 - discount rate) = final price</li>
          <li><strong>Tax included</strong>: Price × 1.0825 for 8.25% sales tax</li>
          <li><strong>Sequential changes</strong>: 10% up then 10% down ≠ original (actually 99%)</li>
          <li><strong>Reverse calculation</strong>: If 30% is $150, total is $150 ÷ 0.3 = $500</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📐 Common Percentage Formulas
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          <strong>A quick reference</strong> to formulas you will run into in everyday work and study.
        </p>

        <div className="mb-4 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 p-4 text-sm">
          <p className="font-semibold text-amber-900 dark:text-amber-200 mb-1">⚠️ Warning</p>
          <p className="text-amber-800 dark:text-amber-300"><strong>Percent (%)</strong> and <strong>percentage point (pp)</strong> are different. A move from 3% to 5% is "+2 pp" or "+66.7%".</p>
        </div>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Concept</th>
                <th className="text-left py-2 px-2">Formula</th>
                <th className="text-left py-2 px-2">Example</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Percent change</td><td className="font-mono">(new - old) ÷ old × 100</td><td>$100 → $120 = +20%</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Discount rate</td><td className="font-mono">(list - sale) ÷ list × 100</td><td>$50 → $40 = 20% off</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Markup (on cost)</td><td className="font-mono">(price - cost) ÷ cost × 100</td><td>Cost $10, price $15 = 50%</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Margin (on revenue)</td><td className="font-mono">(price - cost) ÷ price × 100</td><td>Cost $10, price $15 ≈ 33.3%</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Achievement rate</td><td className="font-mono">actual ÷ target × 100</td><td>Target 100, actual 85 = 85%</td></tr>
              <tr><td className="py-2 px-2 font-medium">Growth rate (1 period)</td><td className="font-mono">(end ÷ start) - 1</td><td>100 → 121 over a year = 21%</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛒 Real-world Use Cases
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Percentage math shows up everywhere. Here are situations where this calculator comes in handy.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Shopping / Retail</strong>: Final price after discounts, stacking coupons, reward point conversion</li>
          <li><strong>Accounting / Tax</strong>: Adding or removing sales tax, take-home pay after withholding</li>
          <li><strong>Marketing</strong>: Conversion rate (CVR), click-through rate (CTR), bounce rate</li>
          <li><strong>HR / Payroll</strong>: Salary raises, bonus percentages, deductions from gross pay</li>
          <li><strong>Academics</strong>: Score conversion, attendance rate, accuracy, percentile ranking</li>
          <li><strong>Health</strong>: Body fat percentage change, progress toward a weight goal</li>
          <li><strong>Investing</strong>: Return on investment, drawdown, percent change versus purchase price</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Common Mistakes to Avoid
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Using the wrong base</strong>: A percentage is always a percentage of something. The same $20 difference is 25% of $80 but 20% of $100, so check which number belongs in the denominator.</li>
          <li><strong>Entering zero as the whole</strong>: In the &quot;A is what % of B?&quot; mode, a whole value of 0 means dividing by zero, which never gives a meaningful answer.</li>
          <li><strong>Decreasing by more than 100%</strong>: A decrease rate above 100 produces a negative result. If the quantity cannot go below zero, such as a price, double-check the input.</li>
          <li><strong>Rounding drift</strong>: The display rounds to two decimals. If you feed a rounded result into another calculation, tiny differences can build up, so for money it is best to round only once at the final step.</li>
          <li><strong>Assuming tax and fee rates</strong>: The sales tax and tip rates on this page are examples. Actual rates vary by state, city, and situation, so confirm the current rate before relying on a figure.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'How do I find the original price from a discounted price?',
            answer: 'Divide the discounted price by (1 - discount rate). Example: If $80 is the price after 20% off, original is $80 ÷ 0.8 = $100.',
          },
          {
            question: 'Is two 50% discounts the same as free?',
            answer: 'No. The second 50% applies to the already-discounted price. Two 50% discounts result in 25% of the original price (75% total discount).',
          },
          {
            question: 'Why does 20% up then 20% down not equal the original?',
            answer: 'The decrease applies to the larger increased amount. Starting at 100: +20% = 120, then -20% of 120 = 96. You lose 4%.',
          },
          {
            question: 'What is the difference between markup and margin?',
            answer: 'They share the same profit but use different denominators. With cost $10 and price $15, markup on cost is $5 / $10 = 50% while margin on revenue is $5 / $15 ≈ 33.3%. Retailers usually quote margin on revenue.',
          },
          {
            question: 'What is the difference between percent (%) and percentage point (pp)?',
            answer: 'Percent is a relative change, percentage point is an absolute change. If a rate moves from 3% to 5%, it is a 2 pp increase or roughly a 66.7% increase. Mixing the two changes the meaning entirely, so be careful when reporting numbers.',
          },
        ]}
      />
    </div>
  );
}
