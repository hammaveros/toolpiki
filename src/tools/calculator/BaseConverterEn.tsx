'use client';

import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { Select } from '@/components/ui/Select';
import { FaqSection } from '@/components/ui/FaqItem';

type Base = '2' | '8' | '10' | '16';

export function BaseConverterEn() {
  const [input, setInput] = useState('');
  const [inputBase, setInputBase] = useState<Base>('10');

  const results = useMemo(() => {
    if (!input) return null;

    let decimal: number;

    try {
      decimal = parseInt(input, parseInt(inputBase));
      if (isNaN(decimal)) return null;
    } catch {
      return null;
    }

    return {
      binary: decimal.toString(2),
      octal: decimal.toString(8),
      decimal: decimal.toString(10),
      hexadecimal: decimal.toString(16).toUpperCase(),
    };
  }, [input, inputBase]);

  const baseOptions = [
    { value: '2', label: 'Binary' },
    { value: '8', label: 'Octal' },
    { value: '10', label: 'Decimal' },
    { value: '16', label: 'Hexadecimal' },
  ];

  return (
    <div className="space-y-2">
      {/* Input */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <Input
            label="Number to Convert"
            value={input}
            onChange={(e) => setInput(e.target.value.toUpperCase())}
            placeholder={
              inputBase === '16'
                ? 'e.g., 1A2B'
                : inputBase === '2'
                ? 'e.g., 1010'
                : 'e.g., 255'
            }
          />
        </div>
        <Select
          label="Input Base"
          value={inputBase}
          onChange={(e) => setInputBase(e.target.value as Base)}
          options={baseOptions}
        />
      </div>

      {/* Results */}
      {results && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <ResultCard
            label="Binary (Base 2)"
            value={results.binary}
            prefix="0b"
          />
          <ResultCard
            label="Octal (Base 8)"
            value={results.octal}
            prefix="0o"
          />
          <ResultCard
            label="Decimal (Base 10)"
            value={results.decimal}
          />
          <ResultCard
            label="Hexadecimal (Base 16)"
            value={results.hexadecimal}
            prefix="0x"
          />
        </div>
      )}

      {/* Help */}
      <div className="text-sm text-gray-500 dark:text-gray-400 space-y-1">
        <p>• Binary: Uses 0 and 1 only (computer basic unit)</p>
        <p>• Octal: Uses 0-7 (Unix permissions, etc.)</p>
        <p>• Decimal: Uses 0-9 (standard numbers)</p>
        <p>• Hexadecimal: Uses 0-9, A-F (color codes, memory addresses, etc.)</p>
      </div>

      <SeoContent />
    </div>
  );
}

function ResultCard({
  label,
  value,
  prefix = '',
}: {
  label: string;
  value: string;
  prefix?: string;
}) {
  const displayValue = prefix + value;

  return (
    <Card variant="bordered" className="p-4">
      <div className="flex justify-between items-start mb-2">
        <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
        <CopyButton text={displayValue} size="sm" />
      </div>
      <code className="text-lg font-mono font-bold text-gray-900 dark:text-white break-all">
        <span className="text-gray-400">{prefix}</span>
        {value}
      </code>
    </Card>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔢 What is Base Converter?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Base Converter converts between binary, octal, decimal, and hexadecimal number systems.</strong>{' '}
          Computers process data as <strong>0s and 1s (binary)</strong>, but humans use different bases for readability.
          See <strong>real-time conversion</strong> as you type for quick, accurate results.
          Results include <strong>0b, 0o, 0x prefixes</strong> ready for direct use in programming languages.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Key Point</p>
          <p className="text-blue-800 dark:text-blue-300">4 binary digits = 1 hex digit. <strong>Hex</strong> is shorter and more intuitive for bitmasks and memory debugging.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Pick the input base</strong> — use the dropdown to tell the tool whether your number is binary, octal, decimal, or hexadecimal. Decimal is selected by default.</li>
          <li><strong>Type the number</strong> — hex letters a-f are converted to uppercase automatically, so you can type them either way.</li>
          <li><strong>Read the results</strong> — all four representations appear instantly as cards while you type. There is no convert button to press.</li>
          <li><strong>Copy</strong> — each card has a copy button that copies the value with its prefix (0b, 0o, or 0x). The decimal value is copied without a prefix.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Base System Overview
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Base</th>
                <th className="text-left py-2 px-2">Digits</th>
                <th className="text-left py-2 px-2">Prefix</th>
                <th className="text-left py-2 px-2">Common Uses</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Binary</td><td>0, 1</td><td className="font-mono">0b</td><td>Bit operations, flags</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Octal</td><td>0-7</td><td className="font-mono">0o</td><td>Unix file permissions</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Decimal</td><td>0-9</td><td>none</td><td>Everyday numbers</td></tr>
              <tr><td className="py-2 px-2 font-medium">Hexadecimal</td><td>0-9, A-F</td><td className="font-mono">0x</td><td>Color codes, memory</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧮 How Base Conversion Works
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Every number system follows the same rule: <strong>place value</strong>. Just as decimal 352 means
          3×100 + 5×10 + 2×1, each digit in base N carries a weight of N<sup>0</sup>, N<sup>1</sup>, N<sup>2</sup>, and so on,
          counting from the right. Converting between bases simply applies that rule in one direction or the other.
        </p>
        <ul className="text-sm leading-relaxed space-y-3 list-disc list-inside">
          <li>
            <strong>Base N to decimal (sum the place values)</strong>: multiply each digit by its weight and add everything up.
            Binary 101010 is 32 + 8 + 2 = 42, and hex 2A is 2×16 + 10 = 42.
          </li>
          <li>
            <strong>Decimal to base N (repeated division)</strong>: divide by N until the quotient reaches 0, then read the
            remainders from bottom to top. Dividing 42 by 2 gives remainders 0, 1, 0, 1, 0, 1; reversed, that is 101010.
          </li>
          <li>
            <strong>Binary to octal or hex (grouping)</strong>: no decimal step is needed. Group bits from the right in threes for
            octal or fours for hex. 101010 splits into 101|010, which is octal 52, and 10110110 splits into 1011|0110, which is hex B6.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 Common Values Reference
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          These are boundary values that show up again and again in code. 255 is the largest value one byte can hold,
          65535 is the largest unsigned 16-bit value, and powers of two such as 4096 are always a 1 followed by zeros in binary.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Decimal</th>
                <th className="text-left py-2 px-2">Binary</th>
                <th className="text-left py-2 px-2">Octal</th>
                <th className="text-left py-2 px-2">Hex</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">10</td><td>1010</td><td>12</td><td>A</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">15</td><td>1111</td><td>17</td><td>F</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">16</td><td>10000</td><td>20</td><td>10</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">42</td><td>101010</td><td>52</td><td>2A</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">100</td><td>1100100</td><td>144</td><td>64</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">255</td><td>11111111</td><td>377</td><td>FF</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">1000</td><td>1111101000</td><td>1750</td><td>3E8</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">4096</td><td>1000000000000</td><td>10000</td><td>1000</td></tr>
              <tr><td className="py-1.5 px-2">65535</td><td>1111111111111111</td><td>177777</td><td>FFFF</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ Where You Meet Number Bases in Practice
        </h2>
        <ul className="text-sm leading-relaxed space-y-3 list-disc list-inside">
          <li>
            <strong>File permission 755</strong> — this is octal. Expanding each digit into 3 bits gives{' '}
            <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">111 101 101</code>,
            meaning owner rwx, group r-x, others r-x. 644 becomes{' '}
            <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">110 100 100</code>, or rw- r-- r--.
          </li>
          <li>
            <strong>Color code #FF5733</strong> — each pair of hex digits is one RGB channel:{' '}
            <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">FF</code>=255,{' '}
            <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">57</code>=87,{' '}
            <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">33</code>=51.
            A channel ranges from 0 to 255, which fits exactly into two hex digits.
          </li>
          <li>
            <strong>Bit flags</strong> — defining options as powers of two (1, 2, 4, 8) lets you pack several of them into one
            integer. Read (1) + write (2) = 3, and adding execute (4) gives 7.
          </li>
          <li>
            <strong>Subnet mask 255.255.255.0</strong> — each of the four parts is 8 bits. Since 255 is 11111111 in binary,
            the first 24 bits are 1 and the last 8 are 0, which is a /24 network. The tool converts one number at a time,
            so enter each part separately.
          </li>
          <li>
            <strong>Character codes</strong> — uppercase A is decimal 65, hex 41, and binary 1000001. A Unicode code point
            like U+00E9 (the letter e with an acute accent) can be entered as hex E9 to get decimal 233.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Conversion Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Hex to Binary</strong>: Each digit becomes 4 bits (F → 1111)</li>
          <li><strong>Octal to Binary</strong>: Each digit becomes 3 bits (7 → 111)</li>
          <li><strong>Color codes</strong>: #FF5733 means R=255, G=87, B=51 (decimal)</li>
          <li><strong>Permission 755</strong>: 111-101-101 (owner rwx, group/others rx)</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Input Notes and Limitations
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Integers only</strong> — anything after a decimal point is dropped. Entering 3.75 in decimal mode is treated as 3.</li>
          <li><strong>Invalid digits stop the parse</strong> — the tool reads up to the first character that does not belong to the selected base. In binary mode, 1021 is read as 10, so the result is 2. Double-check the input base if a result looks wrong.</li>
          <li><strong>No spaces or separators</strong> — typing 1010 1010 with a space converts only the first 1010.</li>
          <li><strong>Very large numbers</strong> lose precision. Browser JavaScript represents integers exactly only up to 9,007,199,254,740,991 (2<sup>53</sup> − 1); beyond that, the lowest digits of the result may be off.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'What do A-F mean in hexadecimal?',
            answer: 'Hexadecimal uses A-F for values 10-15 after 0-9. A=10, B=11, C=12, D=13, E=14, F=15.',
          },
          {
            question: 'How are negative numbers converted?',
            answer: 'A negative input is shown with a minus sign in front of each result (for example, -5 becomes -101 in binary). The two\'s complement form that computers use internally depends on the bit width (8, 16, 32 bits, and so on), so this tool does not produce it.',
          },
          {
            question: 'Why use 0b, 0o, 0x prefixes?',
            answer: 'These prefixes identify the base in programming languages. 0b means binary, 0o means octal, 0x means hexadecimal.',
          },
          {
            question: 'Why is hexadecimal used so often?',
            answer: 'One hex digit maps exactly to four binary digits, so a full byte (8 bits) fits neatly into two hex digits. That makes hex a compact, readable way to write memory addresses, byte values, and color codes.',
          },
          {
            question: 'Can I include a prefix like 0x when typing?',
            answer: 'In hexadecimal mode, a 0x prefix such as 0x1A is recognized correctly. In binary and octal mode, the 0b and 0o prefixes are not recognized and the result will be 0, so enter only the digits.',
          },
        ]}
      />
    </div>
  );
}
