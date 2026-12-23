'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { FaqSection } from '@/components/ui/FaqItem';

type UnitCategory = 'length' | 'weight' | 'temperature' | 'area' | 'volume' | 'data';

interface UnitInfo {
  name: string;
  toBase: (value: number) => number;
  fromBase: (value: number) => number;
}

const UNITS: Record<UnitCategory, Record<string, UnitInfo>> = {
  length: {
    mm: { name: 'Millimeter (mm)', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
    cm: { name: 'Centimeter (cm)', toBase: (v) => v / 100, fromBase: (v) => v * 100 },
    m: { name: 'Meter (m)', toBase: (v) => v, fromBase: (v) => v },
    km: { name: 'Kilometer (km)', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
    in: { name: 'Inch (in)', toBase: (v) => v * 0.0254, fromBase: (v) => v / 0.0254 },
    ft: { name: 'Foot (ft)', toBase: (v) => v * 0.3048, fromBase: (v) => v / 0.3048 },
    yd: { name: 'Yard (yd)', toBase: (v) => v * 0.9144, fromBase: (v) => v / 0.9144 },
    mi: { name: 'Mile (mi)', toBase: (v) => v * 1609.344, fromBase: (v) => v / 1609.344 },
  },
  weight: {
    mg: { name: 'Milligram (mg)', toBase: (v) => v / 1000000, fromBase: (v) => v * 1000000 },
    g: { name: 'Gram (g)', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
    kg: { name: 'Kilogram (kg)', toBase: (v) => v, fromBase: (v) => v },
    t: { name: 'Ton (t)', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
    oz: { name: 'Ounce (oz)', toBase: (v) => v * 0.0283495, fromBase: (v) => v / 0.0283495 },
    lb: { name: 'Pound (lb)', toBase: (v) => v * 0.453592, fromBase: (v) => v / 0.453592 },
  },
  temperature: {
    c: { name: 'Celsius (°C)', toBase: (v) => v, fromBase: (v) => v },
    f: { name: 'Fahrenheit (°F)', toBase: (v) => (v - 32) * 5/9, fromBase: (v) => v * 9/5 + 32 },
    k: { name: 'Kelvin (K)', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
  },
  area: {
    mm2: { name: 'Square mm (mm²)', toBase: (v) => v / 1000000, fromBase: (v) => v * 1000000 },
    cm2: { name: 'Square cm (cm²)', toBase: (v) => v / 10000, fromBase: (v) => v * 10000 },
    m2: { name: 'Square m (m²)', toBase: (v) => v, fromBase: (v) => v },
    km2: { name: 'Square km (km²)', toBase: (v) => v * 1000000, fromBase: (v) => v / 1000000 },
    sqft: { name: 'Square ft (ft²)', toBase: (v) => v * 0.092903, fromBase: (v) => v / 0.092903 },
    ac: { name: 'Acre (ac)', toBase: (v) => v * 4046.86, fromBase: (v) => v / 4046.86 },
    ha: { name: 'Hectare (ha)', toBase: (v) => v * 10000, fromBase: (v) => v / 10000 },
  },
  volume: {
    ml: { name: 'Milliliter (ml)', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
    l: { name: 'Liter (L)', toBase: (v) => v, fromBase: (v) => v },
    m3: { name: 'Cubic meter (m³)', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
    gal: { name: 'Gallon (gal)', toBase: (v) => v * 3.78541, fromBase: (v) => v / 3.78541 },
    qt: { name: 'Quart (qt)', toBase: (v) => v * 0.946353, fromBase: (v) => v / 0.946353 },
    pt: { name: 'Pint (pt)', toBase: (v) => v * 0.473176, fromBase: (v) => v / 0.473176 },
    cup: { name: 'Cup', toBase: (v) => v * 0.24, fromBase: (v) => v / 0.24 },
    floz: { name: 'Fluid oz (fl oz)', toBase: (v) => v * 0.0295735, fromBase: (v) => v / 0.0295735 },
  },
  data: {
    b: { name: 'Byte (B)', toBase: (v) => v, fromBase: (v) => v },
    kb: { name: 'Kilobyte (KB)', toBase: (v) => v * 1024, fromBase: (v) => v / 1024 },
    mb: { name: 'Megabyte (MB)', toBase: (v) => v * 1024 ** 2, fromBase: (v) => v / 1024 ** 2 },
    gb: { name: 'Gigabyte (GB)', toBase: (v) => v * 1024 ** 3, fromBase: (v) => v / 1024 ** 3 },
    tb: { name: 'Terabyte (TB)', toBase: (v) => v * 1024 ** 4, fromBase: (v) => v / 1024 ** 4 },
    bit: { name: 'Bit (bit)', toBase: (v) => v / 8, fromBase: (v) => v * 8 },
    kbit: { name: 'Kilobit (Kbit)', toBase: (v) => v * 128, fromBase: (v) => v / 128 },
    mbit: { name: 'Megabit (Mbit)', toBase: (v) => v * 131072, fromBase: (v) => v / 131072 },
  },
};

const CATEGORY_NAMES: Record<UnitCategory, string> = {
  length: 'Length',
  weight: 'Weight',
  temperature: 'Temperature',
  area: 'Area',
  volume: 'Volume',
  data: 'Data',
};

export function UnitConverterEn() {
  const [category, setCategory] = useState<UnitCategory>('length');
  const [fromUnit, setFromUnit] = useState('cm');
  const [toUnit, setToUnit] = useState('in');
  const [inputValue, setInputValue] = useState('1');

  const units = UNITS[category];

  const result = useMemo(() => {
    const value = parseFloat(inputValue);
    if (isNaN(value)) return '';

    const baseValue = units[fromUnit].toBase(value);
    const converted = units[toUnit].fromBase(baseValue);

    if (Math.abs(converted) < 0.0001 || Math.abs(converted) > 10000000) {
      return converted.toExponential(6);
    }
    return Number(converted.toPrecision(10)).toString();
  }, [inputValue, fromUnit, toUnit, units]);

  const swapUnits = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const handleCategoryChange = (newCategory: UnitCategory) => {
    setCategory(newCategory);
    const unitKeys = Object.keys(UNITS[newCategory]);
    setFromUnit(unitKeys[0]);
    setToUnit(unitKeys[1]);
  };

  return (
    <div className="space-y-2">
      {/* Category selection */}
      <div className="flex gap-2 flex-wrap">
        {(Object.keys(UNITS) as UnitCategory[]).map((cat) => (
          <Button
            key={cat}
            variant={category === cat ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => handleCategoryChange(cat)}
          >
            {CATEGORY_NAMES[cat]}
          </Button>
        ))}
      </div>

      <Card variant="bordered" className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-[1fr,auto,1fr] gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Value to convert
            </label>
            <Input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="font-mono"
            />
            <Select
              options={Object.entries(units).map(([key, unit]) => ({
                value: key,
                label: unit.name,
              }))}
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="mt-2"
            />
          </div>

          <div className="flex justify-center">
            <Button variant="secondary" onClick={swapUnits}>
              ↔
            </Button>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Result
            </label>
            <Input
              type="text"
              value={result}
              readOnly
              className="font-mono bg-gray-50 dark:bg-gray-800"
            />
            <Select
              options={Object.entries(units).map(([key, unit]) => ({
                value: key,
                label: unit.name,
              }))}
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className="mt-2"
            />
          </div>
        </div>
      </Card>

      {/* Result text */}
      {inputValue && result && (
        <Card variant="bordered" className="p-4 text-center">
          <p className="text-lg">
            <span className="font-mono font-bold">{inputValue}</span>
            <span className="text-gray-500 mx-2">{units[fromUnit].name}</span>
            <span className="text-gray-400">=</span>
            <span className="font-mono font-bold text-blue-600 dark:text-blue-400 mx-2">{result}</span>
            <span className="text-gray-500">{units[toUnit].name}</span>
          </p>
        </Card>
      )}

      {/* Quick reference */}
      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Quick Conversion
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {Object.entries(units)
            .filter(([key]) => key !== fromUnit)
            .slice(0, 8)
            .map(([key, unit]) => {
              const value = parseFloat(inputValue);
              if (isNaN(value)) return null;
              const baseValue = units[fromUnit].toBase(value);
              const converted = unit.fromBase(baseValue);
              const display = Math.abs(converted) < 0.0001 || Math.abs(converted) > 10000000
                ? converted.toExponential(2)
                : converted.toPrecision(4);
              return (
                <div key={key} className="p-2 bg-gray-50 dark:bg-gray-800 rounded">
                  <span className="text-gray-500">{unit.name}</span>
                  <p className="font-mono font-medium">{display}</p>
                </div>
              );
            })}
        </div>
      </Card>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📐 What is Unit Converter?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Unit Converter transforms values between measurement units for length, weight, temperature, area, volume, and data.</strong>{' '}
          Supports both <strong>metric (SI)</strong> and <strong>imperial (US/UK)</strong> systems with <strong>instant real-time conversion</strong>.
          See all related unit conversions at once as you type, making comparisons easy.
          Essential for <strong>cooking, fitness, travel, real estate, and technical work</strong>.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Key Point</p>
          <p className="text-blue-800 dark:text-blue-300">Real-time multi-unit view—see <strong>meters, feet, yards</strong> simultaneously without switching back and forth.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Common Unit Conversion Reference
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Category</th>
                <th className="text-left py-2 px-2">Common Conversion</th>
                <th className="text-left py-2 px-2">Value</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Length</td><td>1 inch = ? cm</td><td className="font-mono">2.54 cm</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Length</td><td>1 mile = ? km</td><td className="font-mono">1.609 km</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Weight</td><td>1 pound = ? kg</td><td className="font-mono">0.454 kg</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Volume</td><td>1 gallon = ? liters</td><td className="font-mono">3.785 L</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Temperature</td><td>°F to °C formula</td><td className="font-mono">(°F - 32) × 5/9</td></tr>
              <tr><td className="py-2 px-2 font-medium">Data</td><td>1 GB = ? MB</td><td className="font-mono">1,024 MB</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>Pick a category at the top: <strong>Length, Weight, Temperature, Area, Volume, or Data</strong>. Switching categories preselects the first two units in that list.</li>
          <li>Type a number into <strong>Value to convert</strong> and choose the unit it is currently in from the dropdown below it.</li>
          <li>Choose the target unit on the right. The <strong>Result</strong> field updates instantly as you type; there is no convert button to press.</li>
          <li>Click the <strong>↔ button</strong> to swap the source and target units and check the conversion in the opposite direction.</li>
          <li>Use the <strong>Quick Conversion</strong> panel to see the same value expressed in every other unit of the category at once, rounded to four significant digits.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📏 Metric vs. Imperial: How the Systems Differ
        </h2>
        <p className="text-sm leading-relaxed">
          The <strong>metric system (SI)</strong> is built on powers of ten, so moving from millimeters to centimeters to meters to kilometers is just a matter of shifting the decimal point.
          The <strong>US customary and imperial systems</strong> use irregular steps instead: 12 inches make a foot, 3 feet make a yard, 1,760 yards make a mile, and 16 ounces make a pound.
          Since the 1959 international agreement, these units have been defined in metric terms, which is why 1 inch is exactly 2.54 cm, 1 mile is exactly 1,609.344 m, and 1 pound is exactly 0.45359237 kg.
          That fixed relationship means conversions between the two systems are precise rather than approximate, and the factors used here follow those definitions.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🗂️ Everyday Conversion Examples
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Situation</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Conversion</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">Height of 6 ft</td><td className="py-2 px-2 font-mono">182.88 cm</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">Half / full marathon</td><td className="py-2 px-2 font-mono">about 13.1 mi / about 26.2 mi</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">Body weight 70 kg</td><td className="py-2 px-2 font-mono">about 154.3 lb</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">1 pound</td><td className="py-2 px-2 font-mono">16 oz (about 453.6 g)</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">1,000 sq ft apartment</td><td className="py-2 px-2 font-mono">about 92.9 m²</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">1 acre / 1 hectare</td><td className="py-2 px-2 font-mono">43,560 sq ft / 10,000 m² (about 2.47 ac)</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">1 US fluid ounce</td><td className="py-2 px-2 font-mono">about 29.57 ml</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">Oven at 350°F</td><td className="py-2 px-2 font-mono">about 176.7°C</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">Water freezes / boils</td><td className="py-2 px-2 font-mono">0°C = 32°F = 273.15 K / 100°C = 212°F</td></tr>
              <tr><td className="py-2 px-2">100 Mbit internet plan</td><td className="py-2 px-2 font-mono">12.5 MB per second</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Unit Conversion Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Cooking</strong>: Cup, fluid ounce, and milliliter conversions (1 cup = 240ml)</li>
          <li><strong>Fitness</strong>: Miles to kilometers for running (5K = 3.1 miles)</li>
          <li><strong>Travel</strong>: Celsius to Fahrenheit for weather (20°C = 68°F)</li>
          <li><strong>Storage</strong>: GB/TB for drives (1TB = 1,024GB binary)</li>
          <li><strong>Shipping</strong>: Turn package weights listed in pounds and ounces into kilograms and grams when comparing international carriers.</li>
          <li><strong>Home projects</strong>: Convert room measurements between square feet and square meters when reading floor plans from another country.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Things to Watch Out For
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Gallons, quarts, and pints are US liquid measures.</strong> One US gallon is about 3.785 L, while a UK imperial gallon is about 4.546 L, roughly 20% larger.</li>
          <li><strong>The cup is set to 240 ml.</strong> This matches the US nutrition-label cup; a traditional US customary cup (8 fl oz) is about 236.6 ml, and metric cups used in Australia and elsewhere are 250 ml. Check which cup your recipe assumes.</li>
          <li><strong>Ounces and fluid ounces are different things.</strong> The ounce (oz) under Weight measures mass, while the fluid ounce (fl oz) under Volume measures space. They only line up for water-like liquids, and even then not exactly.</li>
          <li><strong>Bits and bytes differ by a factor of eight.</strong> Internet speeds are usually quoted in megabits per second, while file sizes are shown in megabytes, so convert before estimating download times.</li>
          <li><strong>Temperature scales have different zero points.</strong> They are not simple multiples of each other; Celsius and Fahrenheit happen to meet at −40, and Kelvin is always Celsius plus 273.15.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'How many feet are in a mile?',
            answer: 'There are 5,280 feet in a mile, or 1,760 yards. A mile is approximately 1.609 kilometers.',
          },
          {
            question: 'What temperature is 100°F in Celsius?',
            answer: '100°F is approximately 37.8°C. Normal body temperature (98.6°F) is 37°C, so 100°F indicates a slight fever.',
          },
          {
            question: 'Why is KB/MB/GB based on 1,024 instead of 1,000?',
            answer: 'Computers use binary (base 2), so 2^10=1,024 is the natural unit. However, storage manufacturers often use 1,000 (SI units), which is why drives appear smaller than advertised.',
          },
          {
            question: 'Why does the result sometimes look like 1.234567e-7?',
            answer: 'Values smaller than 0.0001 or larger than 10 million are shown in scientific notation. The e-7 part means multiply by 10 to the power of -7, so 1.234567e-7 equals 0.0000001234567. Values in between are shown as regular numbers with up to 10 significant digits.',
          },
          {
            question: 'Is the ton a US ton or a metric ton?',
            answer: 'It is the metric ton (tonne) of exactly 1,000 kg. A US short ton is 2,000 lb (about 907.2 kg) and a UK long ton is 2,240 lb (about 1,016 kg), so for those enter the weight in pounds instead.',
          },
        ]}
      />
    </div>
  );
}
