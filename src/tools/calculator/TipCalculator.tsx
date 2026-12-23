'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { FaqSection } from '@/components/ui/FaqItem';

const TIP_PRESETS = [
  { label: '15%', value: 15 },
  { label: '18%', value: 18 },
  { label: '20%', value: 20 },
  { label: '25%', value: 25 },
];

export function TipCalculator() {
  const [billAmount, setBillAmount] = useState('');
  const [tipPercent, setTipPercent] = useState(20);
  const [customTip, setCustomTip] = useState('');
  const [splitCount, setSplitCount] = useState(1);
  const [isCustom, setIsCustom] = useState(false);

  const bill = parseFloat(billAmount) || 0;
  const tip = isCustom ? (parseFloat(customTip) || 0) : tipPercent;

  const calculations = useMemo(() => {
    const tipAmount = bill * (tip / 100);
    const total = bill + tipAmount;
    const perPerson = splitCount > 0 ? total / splitCount : total;
    const tipPerPerson = splitCount > 0 ? tipAmount / splitCount : tipAmount;

    return {
      tipAmount,
      total,
      perPerson,
      tipPerPerson,
    };
  }, [bill, tip, splitCount]);

  const handlePresetClick = (value: number) => {
    setTipPercent(value);
    setIsCustom(false);
    setCustomTip('');
  };

  const handleCustomTipChange = (value: string) => {
    setCustomTip(value);
    setIsCustom(true);
  };

  const handleReset = () => {
    setBillAmount('');
    setTipPercent(20);
    setCustomTip('');
    setSplitCount(1);
    setIsCustom(false);
  };

  return (
    <div className="space-y-2">
      {/* Bill Amount */}
      <Card variant="bordered" className="p-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Bill Amount
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-lg">$</span>
          <input
            type="number"
            value={billAmount}
            onChange={(e) => setBillAmount(e.target.value)}
            placeholder="0.00"
            className="w-full pl-8 pr-4 py-3 text-2xl font-semibold border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </Card>

      {/* Tip Selection */}
      <Card variant="bordered" className="p-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          Tip Percentage
        </label>

        <div className="grid grid-cols-4 gap-2 mb-4">
          {TIP_PRESETS.map((preset) => (
            <button
              key={preset.value}
              onClick={() => handlePresetClick(preset.value)}
              className={`py-3 rounded-lg font-medium transition-all ${
                !isCustom && tipPercent === preset.value
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-sm text-gray-500 dark:text-gray-400 mb-2">
            Custom Tip %
          </label>
          <div className="relative">
            <input
              type="number"
              value={customTip}
              onChange={(e) => handleCustomTipChange(e.target.value)}
              placeholder="Custom"
              className={`w-full px-4 py-3 border rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                isCustom
                  ? 'border-blue-500 ring-2 ring-blue-500'
                  : 'border-gray-300 dark:border-gray-600'
              }`}
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">%</span>
          </div>
        </div>
      </Card>

      {/* Split */}
      <Card variant="bordered" className="p-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          Split Between
        </label>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSplitCount(Math.max(1, splitCount - 1))}
            className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-700 text-xl font-bold hover:bg-gray-200 dark:hover:bg-gray-600"
          >
            -
          </button>
          <span className="text-3xl font-bold text-gray-900 dark:text-white w-12 text-center">
            {splitCount}
          </span>
          <button
            onClick={() => setSplitCount(splitCount + 1)}
            className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-700 text-xl font-bold hover:bg-gray-200 dark:hover:bg-gray-600"
          >
            +
          </button>
          <span className="text-gray-500 dark:text-gray-400">
            {splitCount === 1 ? 'person' : 'people'}
          </span>
        </div>
      </Card>

      {/* Results */}
      <Card variant="bordered" className="p-6">
        <div className="space-y-4">
          <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-700">
            <span className="text-gray-600 dark:text-gray-400">Tip Amount</span>
            <span className="text-lg font-semibold text-gray-900 dark:text-white">
              ${calculations.tipAmount.toFixed(2)}
            </span>
          </div>

          <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-700">
            <span className="text-gray-600 dark:text-gray-400">Total</span>
            <span className="text-lg font-semibold text-gray-900 dark:text-white">
              ${calculations.total.toFixed(2)}
            </span>
          </div>

          {splitCount > 1 && (
            <>
              <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">Tip per Person</span>
                <span className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                  ${calculations.tipPerPerson.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between items-center py-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg px-4 -mx-4">
                <span className="font-medium text-gray-900 dark:text-white">Per Person</span>
                <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  ${calculations.perPerson.toFixed(2)}
                </span>
              </div>
            </>
          )}
        </div>

        <Button
          variant="secondary"
          onClick={handleReset}
          className="w-full mt-4"
        >
          Reset
        </Button>
      </Card>

      <div className="text-xs text-gray-400 dark:text-gray-500 space-y-1">
        <p>💡 In the US, 15-20% tip is standard for good service</p>
        <p>💡 25%+ is for exceptional service</p>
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
          💵 What is Tip Calculator?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Tip Calculator is an essential tool for calculating gratuity at restaurants, cafes, and service establishments.</strong>{' '}
          Enter your <strong>bill amount and tip percentage</strong> to instantly see the tip amount and total.
          <strong>Bill split feature</strong> divides costs evenly among multiple people—perfect for group dining.
          <strong>Preset buttons</strong> for common US rates (15%, 18%, 20%, 25%) make quick selections easy.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Key Point</p>
          <p className="text-blue-800 dark:text-blue-300">In the US, <strong>18-20%</strong> is the standard restaurant tip. Higher percentages signal exceptional service.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use the Calculator
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Enter the bill amount</strong> in dollars. Use the pre-tax subtotal or the full total, depending on how you prefer to tip (see below).</li>
          <li><strong>Pick a tip rate</strong>: tap 15%, 18%, 20%, or 25%. The calculator starts at 20% by default.</li>
          <li><strong>Need a different rate?</strong> Type any number into the Custom Tip % field, including decimals such as 12.5. Choosing a preset again clears the custom value.</li>
          <li><strong>Set the number of people</strong> with the minus and plus buttons. When more than one person is selected, the tip per person and the amount each person pays appear.</li>
          <li><strong>Read the results</strong>: Tip Amount and Total are shown to the cent. Press Reset to clear everything and start over.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          Results update as you type, so you can quickly compare how much 18% versus 20% adds before signing the receipt.
          The math is simple: tip = bill × rate ÷ 100, total = bill + tip, and the per-person share is the total divided by the number of people.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 US Tipping Guidelines by Service
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Service Type</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Standard</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Excellent</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Restaurant</td><td>15-20%</td><td>20-25%</td><td>Based on pre-tax amount</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Bar/Bartender</td><td>$1-2/drink</td><td>15-20%</td><td>Per drink or tab total</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Delivery</td><td>15-20%</td><td>20%+</td><td>Consider weather/distance</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Taxi/Rideshare</td><td>15-20%</td><td>20%+</td><td>Round up for short rides</td></tr>
              <tr><td className="py-2 px-2 font-medium">Hair Salon</td><td>15-20%</td><td>20-25%</td><td>Per individual stylist</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          These ranges are general customs, not rules. Expectations vary by city, type of venue, and personal judgment, and tipping remains voluntary unless a service charge is printed on the bill.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧾 Pre-Tax vs Post-Tax Tipping
        </h2>
        <p className="text-sm leading-relaxed">
          Traditionally, tips are calculated on the pre-tax subtotal, since sales tax goes to the government rather than the restaurant.
          However, many people tip on the total including tax for convenience, and either approach is widely accepted. The difference is usually small.
        </p>
        <div className="mt-3 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 p-4 text-sm space-y-1">
          <p>Example: subtotal <strong>$50.00</strong>, sales tax 8% = $4.00, receipt total $54.00</p>
          <p>20% on the subtotal: $50.00 × 0.20 = <strong>$10.00</strong></p>
          <p>20% on the total: $54.00 × 0.20 = <strong>$10.80</strong> (80 cents more)</p>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          Note that this calculator adds the tip to whatever amount you enter. If you type the pre-tax subtotal, the Total it shows does not include tax, so add the tax from your receipt to know the final amount you will pay.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          👥 Splitting the Bill: A Worked Example
        </h2>
        <p className="text-sm leading-relaxed">
          Four friends share a dinner with a bill of <strong>$84.60</strong> and agree on a 20% tip. Here is what the calculator shows:
        </p>
        <ul className="text-sm leading-relaxed space-y-1 list-disc list-inside mt-2">
          <li>Tip Amount: $84.60 × 0.20 = <strong>$16.92</strong></li>
          <li>Total: $84.60 + $16.92 = <strong>$101.52</strong></li>
          <li>Tip per Person: $16.92 ÷ 4 = <strong>$4.23</strong></li>
          <li>Per Person: $101.52 ÷ 4 = <strong>$25.38</strong></li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          The split is always even. When the total does not divide cleanly, the per-person figure is shown rounded to the nearest cent. For example, $100.00 split three ways displays $33.33 each, which adds up to $99.99, so one person should cover the extra cent.
          If people ordered very different amounts, it may be fairer to calculate each person&apos;s share separately by entering their own items as the bill.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Tipping Etiquette Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Calculate on pre-tax amount</strong>: Tip should be based on subtotal, not the tax-included total</li>
          <li><strong>Round up for convenience</strong>: $18.50 tip can be rounded to $19 or $20</li>
          <li><strong>Consider service quality</strong>: 15% for adequate, 20%+ for exceptional service</li>
          <li><strong>Large parties</strong>: Many restaurants auto-add 18-20% gratuity for groups of 6+</li>
          <li><strong>Check the receipt first</strong>: If a service charge or gratuity line is already included, an additional tip is optional</li>
          <li><strong>Discounts and coupons</strong>: Many people tip on the original price before the discount, since the service provided was the same</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🌍 Tipping Outside the US
        </h2>
        <p className="text-sm leading-relaxed">
          Tipping customs differ a lot between countries, so the US percentages above should not be assumed everywhere.
          In Canada, restaurant tipping is broadly similar to the US. In the UK and much of Europe, a service charge is often added to the bill, and where it is not, leaving around 10% or simply rounding up is common.
          In Japan, tipping is generally not expected and can even cause confusion. In Australia and New Zealand, wages are not built around tips, so tipping is optional and usually modest.
          When traveling, check the receipt for a service charge and follow local practice; the custom tip field lets you enter any rate you need.
        </p>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'How much should I tip for takeout orders?',
            answer: 'Takeout tipping is optional but increasingly common. 10-15% is typical if you want to show appreciation for the staff preparing your order.',
          },
          {
            question: 'Is tipping mandatory in the United States?',
            answer: 'While not legally required, tipping is a strong social expectation in the US. Service workers often rely on tips as a significant portion of their income, as base wages are lower for tipped positions.',
          },
          {
            question: 'Does the calculator support currencies other than dollars?',
            answer: 'The display uses a dollar sign, but the math is the same for any currency. Enter the bill in euros, pounds, or another currency and read the results in that same currency.',
          },
          {
            question: 'Is the bill amount I enter saved or sent anywhere?',
            answer: 'No. All calculations run in your browser as you type, and nothing is stored. Pressing Reset or leaving the page clears the values.',
          },
        ]}
      />
    </div>
  );
}
