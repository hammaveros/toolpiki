'use client';

import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';
import { FaqSection } from '@/components/ui/FaqItem';

interface BmiRange {
  min: number;
  max: number;
  label: string;
  color: string;
  bgColor: string;
}

const BMI_RANGES: BmiRange[] = [
  { min: 0, max: 18.5, label: 'Underweight', color: 'text-blue-600 dark:text-blue-400', bgColor: 'bg-blue-100 dark:bg-blue-900/30' },
  { min: 18.5, max: 25, label: 'Normal', color: 'text-green-600 dark:text-green-400', bgColor: 'bg-green-100 dark:bg-green-900/30' },
  { min: 25, max: 30, label: 'Overweight', color: 'text-yellow-600 dark:text-yellow-400', bgColor: 'bg-yellow-100 dark:bg-yellow-900/30' },
  { min: 30, max: 35, label: 'Obese', color: 'text-orange-600 dark:text-orange-400', bgColor: 'bg-orange-100 dark:bg-orange-900/30' },
  { min: 35, max: 100, label: 'Severely Obese', color: 'text-red-600 dark:text-red-400', bgColor: 'bg-red-100 dark:bg-red-900/30' },
];

function getBmiRange(bmi: number): BmiRange {
  return BMI_RANGES.find((r) => bmi >= r.min && bmi < r.max) || BMI_RANGES[BMI_RANGES.length - 1];
}

export function BmiCalculatorEn() {
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [showResult, setShowResult] = useState(false);

  const result = useMemo(() => {
    const h = parseFloat(height) / 100; // cm to m
    const w = parseFloat(weight);

    if (!h || !w || h <= 0 || w <= 0) return null;

    const bmi = w / (h * h);
    const range = getBmiRange(bmi);

    // Normal weight range
    const normalMin = 18.5 * h * h;
    const normalMax = 25 * h * h;

    // Ideal weight (BMI 22 based)
    const idealWeight = 22 * h * h;

    // Weight difference
    const weightDiff = w - idealWeight;

    return {
      bmi: bmi.toFixed(1),
      range,
      normalMin: normalMin.toFixed(1),
      normalMax: normalMax.toFixed(1),
      idealWeight: idealWeight.toFixed(1),
      weightDiff: weightDiff.toFixed(1),
      needToLose: weightDiff > 0,
    };
  }, [height, weight]);

  const handleCalculate = () => {
    if (height && weight) {
      setShowResult(true);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCalculate();
    }
  };

  return (
    <div className="space-y-2">
      <Card variant="bordered" className="p-5">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Height (cm)
            </label>
            <Input
              type="number"
              value={height}
              onChange={(e) => { setHeight(e.target.value); setShowResult(false); }}
              onKeyDown={handleKeyDown}
              placeholder="e.g., 170"
              min="100"
              max="250"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Weight (kg)
            </label>
            <Input
              type="number"
              value={weight}
              onChange={(e) => { setWeight(e.target.value); setShowResult(false); }}
              onKeyDown={handleKeyDown}
              placeholder="e.g., 65"
              min="20"
              max="300"
            />
          </div>
          <Button onClick={handleCalculate} className="w-full">
            Calculate
          </Button>
        </div>
      </Card>

      {showResult && result && (
        <>
          <Card variant="bordered" className={cn('p-6 text-center', result.range.bgColor)}>
            <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              BMI (Body Mass Index)
            </div>
            <div className={cn('text-5xl font-bold mb-2', result.range.color)}>
              {result.bmi}
            </div>
            <div className={cn('text-xl font-medium', result.range.color)}>
              {result.range.label}
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <Card variant="bordered" className="p-4 text-center">
              <div className="text-sm text-gray-500 dark:text-gray-400">Normal Weight Range</div>
              <div className="text-lg font-bold text-gray-900 dark:text-white">
                {result.normalMin} - {result.normalMax} kg
              </div>
            </Card>
            <Card variant="bordered" className="p-4 text-center">
              <div className="text-sm text-gray-500 dark:text-gray-400">Ideal Weight</div>
              <div className="text-lg font-bold text-gray-900 dark:text-white">
                {result.idealWeight} kg
              </div>
            </Card>
          </div>

          {parseFloat(result.weightDiff) !== 0 && (
            <Card variant="bordered" className="p-4 text-center">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                To reach ideal weight
              </div>
              <div className={cn(
                'text-2xl font-bold',
                result.needToLose
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-blue-600 dark:text-blue-400'
              )}>
                {result.needToLose ? '-' : '+'}{Math.abs(parseFloat(result.weightDiff))} kg
              </div>
            </Card>
          )}

          {/* BMI Range Visualization */}
          <Card variant="bordered" className="p-4">
            <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              BMI Range
            </div>
            <div className="relative h-8 rounded-full overflow-hidden flex">
              {BMI_RANGES.map((range, i) => (
                <div
                  key={i}
                  className={cn('flex-1 flex items-center justify-center text-xs font-medium', range.bgColor, range.color)}
                >
                  {range.label}
                </div>
              ))}
            </div>
            <div className="relative mt-2">
              <div
                className="absolute w-0 h-0 border-l-[6px] border-r-[6px] border-b-[8px] border-l-transparent border-r-transparent border-b-gray-900 dark:border-b-white"
                style={{
                  left: `${Math.min(Math.max((parseFloat(result.bmi) / 40) * 100, 2), 98)}%`,
                  transform: 'translateX(-50%)',
                }}
              />
            </div>
          </Card>
        </>
      )}

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚖️ What is BMI Calculator?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">BMI (Body Mass Index) is the international standard metric for body fat based on height and weight.</strong>{' '}
          The formula is <strong>weight (kg) ÷ height (m)²</strong>, recommended by the <strong>WHO</strong> as a screening tool.
          This calculator computes your BMI and shows your <strong>normal weight range and ideal weight</strong>.
          A visual <strong>BMI range chart</strong> helps you understand your current health status at a glance.
        </p>

        <div className="mt-4 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 p-4 text-sm">
          <p className="font-semibold text-amber-900 dark:text-amber-200 mb-1">⚠️ Warning</p>
          <p className="text-amber-800 dark:text-amber-300">BMI cannot distinguish between <strong>muscle mass</strong> and <strong>body fat</strong>. Athletes may register as overweight despite being healthy.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📝 How to Use This Calculator
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>Enter your <strong>height in centimeters</strong> (for example, 170). The calculator converts it to meters for you.</li>
          <li>Enter your <strong>weight in kilograms</strong> (for example, 65 or 65.5; decimals are accepted).</li>
          <li>Click <strong>Calculate</strong>, or press <strong>Enter</strong> in either field.</li>
          <li>Read the result cards: your <strong>BMI value and category</strong>, the <strong>normal weight range</strong> for your height, your <strong>ideal weight</strong>, and how many kilograms separate you from that ideal weight.</li>
          <li>Check the <strong>BMI range bar</strong> at the bottom, where a small arrow marks where your value falls.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          If you change either value, the previous result is hidden until you calculate again. Everything is computed
          directly in your browser; your height and weight are not sent to a server or saved.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧮 The BMI Formula with Worked Examples
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          BMI equals <strong>weight (kg) ÷ (height (m) × height (m))</strong>. Height must be in meters before it is squared,
          and the result is rounded to one decimal place. Along with BMI, this tool calculates three related numbers:
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside mb-3">
          <li><strong>Normal weight range</strong>: the weights that give a BMI from 18.5 to 25 at your height (18.5 × height² to 25 × height²)</li>
          <li><strong>Ideal weight</strong>: the weight that corresponds to a BMI of 22 (22 × height²)</li>
          <li><strong>To reach ideal weight</strong>: the difference between your current weight and that ideal weight</li>
        </ul>
        <div className="rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 p-4 text-sm leading-relaxed space-y-1">
          <p className="font-semibold text-gray-900 dark:text-white">Example 1: 180 cm, 70 kg</p>
          <p>Height² = 1.8 × 1.8 = 3.24</p>
          <p>BMI = 70 ÷ 3.24 ≈ <strong>21.6, Normal</strong></p>
          <p>Normal weight range = 18.5 × 3.24 to 25 × 3.24 ≈ <strong>59.9 to 81.0 kg</strong></p>
          <p>Ideal weight = 22 × 3.24 ≈ <strong>71.3 kg</strong> (about 1.3 kg above the current weight)</p>
        </div>
        <div className="mt-3 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 p-4 text-sm leading-relaxed space-y-1">
          <p className="font-semibold text-gray-900 dark:text-white">Example 2: 175 cm, 80 kg</p>
          <p>Height² = 1.75 × 1.75 = 3.0625</p>
          <p>BMI = 80 ÷ 3.0625 ≈ <strong>26.1, Overweight</strong></p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 WHO BMI Classification
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Category</th>
                <th className="text-left py-2 px-2">BMI Range</th>
                <th className="text-left py-2 px-2">Health Risk</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Underweight</td><td className="font-mono">Below 18.5</td><td>Nutritional deficiency risk</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Normal</td><td className="font-mono">18.5 - 24.9</td><td>Healthy weight range</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Overweight</td><td className="font-mono">25 - 29.9</td><td>Lifestyle changes recommended</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Obese Class I</td><td className="font-mono">30 - 34.9</td><td>Increased metabolic syndrome risk</td></tr>
              <tr><td className="py-2 px-2 font-medium">Obese Class II+</td><td className="font-mono">35 and above</td><td>High cardiovascular disease risk</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          This calculator uses the WHO adult cut-offs above. On the result screen, 30 to 34.9 is labeled <strong>Obese</strong> and
          35 or higher is labeled <strong>Severely Obese</strong>. Some Asian guidelines, such as the Asia-Pacific criteria used in
          Korea, set lower thresholds (normal up to 22.9, overweight from 23, obesity from 25). That means a BMI of 24 counts as
          Normal here but as Overweight under those regional standards, so always check which table a source is using.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 BMI Limitations and Complementary Metrics
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Muscle mass not reflected</strong>: Athletes may have high BMI but be healthy (check body fat percentage)</li>
          <li><strong>Fat distribution</strong>: Abdominal fat is more dangerous; measure waist circumference</li>
          <li><strong>Age/gender differences</strong>: Same BMI means different things for elderly vs young adults</li>
          <li><strong>Not applicable for pregnancy</strong>: BMI standards do not apply during pregnancy</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          Because of these gaps, BMI works best alongside other measurements. Waist circumference shows how much fat is
          stored around the abdomen, and a body composition scan estimates the share of fat versus lean mass. Looking at
          the trend of your numbers over several months usually tells you more than a single reading.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🩺 Reading Your Result Responsibly
        </h2>
        <p className="text-sm leading-relaxed">
          BMI was designed as a quick screening measure for populations, not as a diagnosis for individuals. The result from
          this calculator is <strong>for reference only</strong> and is not medical advice. Your actual health risk also depends on
          blood pressure, blood sugar, cholesterol, activity level, diet, and family history. If your BMI falls in the
          underweight or obese range, or your weight has changed quickly without an obvious reason, talk to a doctor or
          another qualified health professional.
        </p>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Why are Asian BMI standards different from Western ones?',
            answer: 'Asians have higher body fat percentage and more visceral fat at the same BMI, increasing cardiovascular disease risk. For this reason, some guidelines use 23 as the overweight threshold for Asian populations.',
          },
          {
            question: 'My BMI is normal but I have belly fat. Why?',
            answer: 'BMI only measures overall weight ratio and cannot detect "skinny fat." Check your waist circumference (men over 40 inches, women over 35 inches) or body fat percentage as well.',
          },
          {
            question: 'Can children and teenagers use these standards?',
            answer: 'No. During growth periods, BMI percentiles by age are used. Adult BMI standards only apply to those 18 years and older.',
          },
          {
            question: 'Can I enter my height in feet and inches or my weight in pounds?',
            answer: 'This calculator accepts centimeters and kilograms only. Convert first: 1 inch is 2.54 cm, 1 foot is 30.48 cm, and 1 pound is about 0.4536 kg. For example, 5 ft 10 in is 70 inches, or 177.8 cm.',
          },
          {
            question: 'Do I need to reach the exact ideal weight shown?',
            answer: 'Not necessarily. The ideal weight is simply the weight that matches a BMI of 22. Anywhere inside the normal weight range is classified as Normal, and a sensible personal target should also consider body composition and overall health.',
          },
        ]}
      />
    </div>
  );
}
