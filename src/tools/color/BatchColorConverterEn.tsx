'use client';

import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';
import { FaqSection } from '@/components/ui/FaqItem';

type OutputFormat = 'hex' | 'rgb' | 'hsl' | 'all';

interface ColorResult {
  original: string;
  hex: string;
  rgb: string;
  hsl: string;
  valid: boolean;
}

// HEX to RGB
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) {
    const short = /^#?([a-f\d])([a-f\d])([a-f\d])$/i.exec(hex);
    if (short) {
      return {
        r: parseInt(short[1] + short[1], 16),
        g: parseInt(short[2] + short[2], 16),
        b: parseInt(short[3] + short[3], 16),
      };
    }
    return null;
  }
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  };
}

// RGB to HSL
function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

// RGB to HEX
function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
}

// Parse RGB string
function parseRgb(str: string): { r: number; g: number; b: number } | null {
  const match = str.match(/rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (match) {
    return {
      r: parseInt(match[1]),
      g: parseInt(match[2]),
      b: parseInt(match[3]),
    };
  }
  return null;
}

// Parse HSL string
function parseHsl(str: string): { h: number; s: number; l: number } | null {
  const match = str.match(/hsla?\s*\(\s*(\d+)\s*,\s*(\d+)%?\s*,\s*(\d+)%?/i);
  if (match) {
    return {
      h: parseInt(match[1]),
      s: parseInt(match[2]),
      l: parseInt(match[3]),
    };
  }
  return null;
}

// HSL to RGB
function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  h /= 360;
  s /= 100;
  l /= 100;

  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  };
}

// Parse any color format
function parseColor(input: string): { r: number; g: number; b: number } | null {
  const trimmed = input.trim();

  // HEX
  if (trimmed.match(/^#?[a-f\d]{3}$/i) || trimmed.match(/^#?[a-f\d]{6}$/i)) {
    return hexToRgb(trimmed);
  }

  // RGB
  const rgb = parseRgb(trimmed);
  if (rgb) return rgb;

  // HSL
  const hsl = parseHsl(trimmed);
  if (hsl) return hslToRgb(hsl.h, hsl.s, hsl.l);

  return null;
}

export function BatchColorConverterEn() {
  const [input, setInput] = useState('');
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('all');
  const [copied, setCopied] = useState(false);

  const results = useMemo<ColorResult[]>(() => {
    const lines = input.split('\n').filter(line => line.trim());
    return lines.map(line => {
      const rgb = parseColor(line);
      if (rgb) {
        const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
        const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
        return {
          original: line.trim(),
          hex,
          rgb: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
          hsl: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
          valid: true,
        };
      }
      return {
        original: line.trim(),
        hex: '-',
        rgb: '-',
        hsl: '-',
        valid: false,
      };
    });
  }, [input]);

  const validResults = results.filter(r => r.valid);

  const getOutput = () => {
    return validResults.map(r => {
      switch (outputFormat) {
        case 'hex': return r.hex;
        case 'rgb': return r.rgb;
        case 'hsl': return r.hsl;
        case 'all': return `${r.hex} | ${r.rgb} | ${r.hsl}`;
      }
    }).join('\n');
  };

  const handleCopy = async () => {
    const output = getOutput();
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-2">
      <Card variant="bordered" className="p-5">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Enter color codes (one per line)
            </label>
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={"#FF5733\nrgb(255, 87, 51)\nhsl(14, 100%, 60%)\n#3498db\nrgba(52, 152, 219, 1)"}
              rows={6}
              className="font-mono text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Output Format
            </label>
            <div className="flex flex-wrap gap-2">
              {([
                { value: 'all', label: 'All' },
                { value: 'hex', label: 'HEX' },
                { value: 'rgb', label: 'RGB' },
                { value: 'hsl', label: 'HSL' },
              ] as { value: OutputFormat; label: string }[]).map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setOutputFormat(opt.value)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                    outputFormat === opt.value
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Results */}
      {results.length > 0 && (
        <Card variant="bordered" className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Results ({validResults.length}/{results.length})
            </h3>
            <Button
              onClick={handleCopy}
              variant="secondary"
              className="text-sm"
              disabled={validResults.length === 0}
            >
              {copied ? 'Copied!' : 'Copy Results'}
            </Button>
          </div>

          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {results.map((result, idx) => (
              <div
                key={idx}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-lg',
                  result.valid
                    ? 'bg-gray-50 dark:bg-gray-800/50'
                    : 'bg-red-50 dark:bg-red-900/20'
                )}
              >
                {result.valid ? (
                  <>
                    <div
                      className="w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 flex-shrink-0"
                      style={{ backgroundColor: result.hex }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                        {result.original}
                      </div>
                      <div className="font-mono text-sm text-gray-900 dark:text-white space-y-0.5">
                        {(outputFormat === 'all' || outputFormat === 'hex') && (
                          <div>{result.hex}</div>
                        )}
                        {(outputFormat === 'all' || outputFormat === 'rgb') && (
                          <div>{result.rgb}</div>
                        )}
                        {(outputFormat === 'all' || outputFormat === 'hsl') && (
                          <div>{result.hsl}</div>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-sm text-red-600 dark:text-red-400">
                    {result.original} - Unrecognized format
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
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
          🔄 What is Batch Color Converter?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Batch Color Converter transforms multiple color codes to <strong>HEX</strong>, <strong>RGB</strong>, or <strong>HSL</strong> simultaneously.</strong>{' '}
          It automatically recognizes various input formats including <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">#FF5733</code>, <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">rgb(255,87,51)</code>, RGBA, HSL, and HSLA.
          Process <strong>dozens of colors</strong> at once by separating them with line breaks, making bulk operations efficient.
          Perfect for design system development, CSS migration, and color documentation tasks.
        </p>

        <div className="mt-4 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900 p-4 text-sm">
          <p className="font-semibold text-purple-900 dark:text-purple-200 mb-1">🎨 Usage Tip</p>
          <p className="text-purple-800 dark:text-purple-300">
            Paste an entire Figma color style export to convert all values into <strong>RGB / HEX / HSL</strong> at once, speeding up design handoff.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>Paste your color codes into the input box, <strong>one color per line</strong>. You can mix HEX, RGB, and HSL freely; each line is detected on its own, and empty lines are skipped automatically.</li>
          <li>Choose an output format: <strong>All, HEX, RGB, or HSL</strong>. Both the on-screen result list and the copied text follow this choice.</li>
          <li>Review the results. Each row shows a color swatch, the original input, and the converted values. The counter next to the heading (successful/total) tells you at a glance how many lines were recognized.</li>
          <li>Click <strong>Copy Results</strong>. Only recognized colors are copied, as newline-separated text. With the All format, each line is written as <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">HEX | RGB | HSL</code>.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Supported Color Formats
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Format</th>
                <th className="text-left py-2 px-2">Example</th>
                <th className="text-left py-2 px-2">Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">HEX (6-digit)</td><td className="font-mono">#FF5733</td><td>Most common, widely used on web</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">HEX (3-digit)</td><td className="font-mono">#F53</td><td>Shorthand, auto-expanded to 6 digits</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">RGB</td><td className="font-mono">rgb(255, 87, 51)</td><td>0-255 integers, useful in code</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">RGBA</td><td className="font-mono">rgba(255, 87, 51, 0.5)</td><td>With transparency, alpha ignored</td></tr>
              <tr><td className="py-2 px-2 font-medium">HSL</td><td className="font-mono">hsl(14, 100%, 60%)</td><td>Hue/saturation/lightness, intuitive</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📐 HEX vs RGB vs HSL
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          The table below writes the same color in all three formats. They are simply different notations for the same sRGB color space, so they can describe exactly the same range of colors. Pick whichever one fits the task in front of you.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Format</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Notation</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Best for</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Output from this tool</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">HEX</td><td className="py-2 px-2">Red, green, and blue as two hexadecimal digits each</td><td className="py-2 px-2">Passing values between design tools and CSS, compact copy and paste</td><td className="py-2 px-2 font-mono">#FF5733</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">RGB</td><td className="py-2 px-2">Each channel as an integer from 0 to 255</td><td className="py-2 px-2">Calculating channel values in code, canvas drawing, image processing</td><td className="py-2 px-2 font-mono">rgb(255, 87, 51)</td></tr>
              <tr><td className="py-2 px-2 font-medium">HSL</td><td className="py-2 px-2">Hue angle 0 to 360, saturation and lightness in percent</td><td className="py-2 px-2">Building lighter and darker shades of one hue, adjusting themes</td><td className="py-2 px-2 font-mono">hsl(11, 100%, 60%)</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          HEX output is always normalized to <strong>six uppercase digits</strong>, and every HSL value is <strong>rounded to a whole number</strong>. Because of that rounding, converting HEX to HSL and then back to HEX can shift a channel by one or two units. For brand colors that must stay exact, keep the HEX or RGB value as your source of truth.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📝 Input Examples: What Works and What Does Not
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Input line</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Result</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Why</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">ff5733</td><td className="py-2 px-2 text-green-700 dark:text-green-400">Recognized</td><td className="py-2 px-2">The # sign is optional for HEX</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">#f53</td><td className="py-2 px-2 text-green-700 dark:text-green-400">Recognized</td><td className="py-2 px-2">Three-digit shorthand expands to #FF5533</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">background: rgb(52, 152, 219);</td><td className="py-2 px-2 text-green-700 dark:text-green-400">Recognized</td><td className="py-2 px-2">RGB and HSL functions are found anywhere in the line</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">--brand: #FF5733;</td><td className="py-2 px-2 text-red-600 dark:text-red-400">Not recognized</td><td className="py-2 px-2">A HEX code must be the only thing on its line</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">rgb(255 87 51)</td><td className="py-2 px-2 text-red-600 dark:text-red-400">Not recognized</td><td className="py-2 px-2">Space-separated syntax without commas is not supported</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">hsl(14.5, 100%, 60%)</td><td className="py-2 px-2 text-red-600 dark:text-red-400">Not recognized</td><td className="py-2 px-2">Decimal values cannot be parsed</td></tr>
              <tr><td className="py-2 px-2 font-mono">rgb(100%, 0%, 0%)</td><td className="py-2 px-2 text-red-600 dark:text-red-400">Not recognized</td><td className="py-2 px-2">RGB accepts only integers from 0 to 255</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Usage Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>CSS migration</strong>: Batch convert HEX to HSL for theme system setup</li>
          <li><strong>Design handoff</strong>: Convert Figma/Sketch colors to developer formats</li>
          <li><strong>Documentation</strong>: Include all formats in brand guidelines</li>
          <li><strong>Debugging</strong>: Compare colors from different sources in unified format</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🗂️ Real-World Workflows
        </h2>
        <div className="space-y-3 text-sm leading-relaxed">
          <p>
            <strong className="text-gray-900 dark:text-white">Design token migration</strong>: Pull just the color values out of your token file, paste them one per line, and switch the output to HSL. Because hue and lightness appear as plain numbers, it becomes easy to spot tokens with different names that are really the same color family, or a palette whose lightness steps are uneven. Once the cleanup is done, switch back to HEX and copy the values into your new tokens.
          </p>
          <p>
            <strong className="text-gray-900 dark:text-white">CSS variable cleanup</strong>: rgb() and hsl() declarations are recognized even when the property name is still on the line, so you can paste search results from your stylesheet as they are. HEX declarations, on the other hand, need to be reduced to the bare value first. Normalizing everything to HEX makes duplicate colors obvious, which helps when merging them into a single variable.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Things to Watch For
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>One color per line</strong>: If you list several colors on one line, such as <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">#fff, #000</code>, HEX values are not recognized and only the first RGB or HSL value is converted.</li>
          <li><strong>Out-of-range values</strong>: Values outside the normal ranges (RGB 0 to 255, hue 0 to 360, saturation and lightness 0 to 100%) are not flagged as errors, so they can produce unexpected results. Check your source values first.</li>
          <li><strong>Named colors</strong>: CSS keywords like tomato or slategray are not recognized. Replace them with HEX before pasting.</li>
          <li><strong>Letter case</strong>: Input can be uppercase or lowercase, but HEX output is always uppercase. Lowercase it in your editor if your code style requires it.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'How is RGBA transparency handled?',
            answer: 'The current version ignores alpha (transparency) values and converts only the RGB portion. If you need transparency, manage it separately.',
          },
          {
            question: 'How are unrecognized colors displayed?',
            answer: 'They appear with a red background and show "Unrecognized format". Check for typos or unsupported formats (like CSS color names).',
          },
          {
            question: 'What format is copied to clipboard?',
            answer: 'Results are copied as newline-separated text in your selected output format (HEX, RGB, HSL, or All). Ready to paste into spreadsheets or code.',
          },
          {
            question: 'How many colors can I convert at once?',
            answer: 'It depends on your browser, but a few hundred lines typically convert instantly, which is enough to migrate an entire set of design tokens in one pass.',
          },
          {
            question: 'Are my color values sent to a server?',
            answer: 'No. All conversion happens inside your browser, and nothing you paste is uploaded or stored. You can safely work with unreleased brand or internal design system colors.',
          },
        ]}
      />
    </div>
  );
}
