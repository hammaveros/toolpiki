'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { Input } from '@/components/ui/Input';
import { FaqSection } from '@/components/ui/FaqItem';

// #RGB / #RRGGBB (with or without '#', case-insensitive) -> '#RRGGBB', or null if invalid
const normalizeHex = (input: string): string | null => {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(input.trim());
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
  return `#${h}`;
};

interface Color {
  hex: string;
  rgb: { r: number; g: number; b: number };
}

type PaletteType = 'complementary' | 'analogous' | 'triadic' | 'tetradic' | 'monochromatic';

export function PaletteGeneratorEn() {
  const [baseColor, setBaseColor] = useState('#3b82f6');
  const [paletteType, setPaletteType] = useState<PaletteType>('complementary');
  const [palette, setPalette] = useState<Color[]>([]);

  const hexToHsl = (input: string): { h: number; s: number; l: number } | null => {
    const hex = normalizeHex(input);
    if (!hex) return null;
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        case b: h = ((r - g) / d + 4) / 6; break;
      }
    }

    return { h: h * 360, s: s * 100, l: l * 100 };
  };

  const hslToHex = (h: number, s: number, l: number): string => {
    h = ((h % 360) + 360) % 360;
    s = Math.max(0, Math.min(100, s)) / 100;
    l = Math.max(0, Math.min(100, l)) / 100;

    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;

    let r = 0, g = 0, b = 0;

    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }

    const toHex = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
  };

  const hexToRgb = (hex: string): { r: number; g: number; b: number } => ({
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16),
  });

  const generatePalette = useCallback(() => {
    const hsl = hexToHsl(baseColor);
    if (!hsl) return;
    const colors: Color[] = [];

    const addColor = (h: number, s: number, l: number) => {
      const hex = hslToHex(h, s, l);
      colors.push({ hex, rgb: hexToRgb(hex) });
    };

    switch (paletteType) {
      case 'complementary':
        addColor(hsl.h, hsl.s, hsl.l);
        addColor(hsl.h + 180, hsl.s, hsl.l);
        addColor(hsl.h, hsl.s, Math.max(hsl.l - 20, 10));
        addColor(hsl.h + 180, hsl.s, Math.min(hsl.l + 20, 90));
        addColor(hsl.h, hsl.s * 0.5, hsl.l);
        break;

      case 'analogous':
        addColor(hsl.h - 30, hsl.s, hsl.l);
        addColor(hsl.h - 15, hsl.s, hsl.l);
        addColor(hsl.h, hsl.s, hsl.l);
        addColor(hsl.h + 15, hsl.s, hsl.l);
        addColor(hsl.h + 30, hsl.s, hsl.l);
        break;

      case 'triadic':
        addColor(hsl.h, hsl.s, hsl.l);
        addColor(hsl.h + 120, hsl.s, hsl.l);
        addColor(hsl.h + 240, hsl.s, hsl.l);
        addColor(hsl.h, hsl.s, Math.max(hsl.l - 15, 10));
        addColor(hsl.h, hsl.s, Math.min(hsl.l + 15, 90));
        break;

      case 'tetradic':
        addColor(hsl.h, hsl.s, hsl.l);
        addColor(hsl.h + 90, hsl.s, hsl.l);
        addColor(hsl.h + 180, hsl.s, hsl.l);
        addColor(hsl.h + 270, hsl.s, hsl.l);
        break;

      case 'monochromatic':
        addColor(hsl.h, hsl.s, 90);
        addColor(hsl.h, hsl.s, 70);
        addColor(hsl.h, hsl.s, hsl.l);
        addColor(hsl.h, hsl.s, 30);
        addColor(hsl.h, hsl.s, 10);
        break;
    }

    setPalette(colors);
  }, [baseColor, paletteType]);

  const generateRandom = () => {
    const randomHex = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    setBaseColor(randomHex.toUpperCase());
  };

  const exportCss = (): string => {
    return palette.map((color, i) => `--color-${i + 1}: ${color.hex};`).join('\n');
  };

  const paletteTypes: { value: PaletteType; label: string; desc: string }[] = [
    { value: 'complementary', label: 'Complement', desc: 'Opposite colors' },
    { value: 'analogous', label: 'Analogous', desc: 'Adjacent colors' },
    { value: 'triadic', label: 'Triadic', desc: '120° spacing' },
    { value: 'tetradic', label: 'Tetradic', desc: '90° spacing' },
    { value: 'monochromatic', label: 'Mono', desc: 'Same hue' },
  ];

  return (
    <div className="space-y-2">
      <Card variant="bordered" className="p-4">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end">
          <div className="flex-1 w-full">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Base Color
            </label>
            <div className="flex gap-2">
              <input
                type="color"
                value={normalizeHex(baseColor) ?? '#000000'}
                onChange={(e) => setBaseColor(e.target.value.toUpperCase())}
                className="w-12 h-10 rounded cursor-pointer"
              />
              <Input
                value={baseColor}
                onChange={(e) => setBaseColor(e.target.value.toUpperCase())}
                className="font-mono flex-1"
              />
              <Button variant="secondary" onClick={generateRandom}>
                Random
              </Button>
              <Button onClick={generatePalette}>Generate</Button>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Palette Type
          </label>
          <div className="flex gap-1 flex-wrap">
            {paletteTypes.map(({ value, label, desc }) => (
              <Button
                key={value}
                variant={paletteType === value ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setPaletteType(value)}
                title={desc}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>
      </Card>

      {palette.length > 0 && (
        <>
          <div className="flex rounded-lg overflow-hidden h-24">
            {palette.map((color, i) => (
              <div
                key={i}
                className="flex-1 group relative cursor-pointer"
                style={{ backgroundColor: color.hex }}
                onClick={() => navigator.clipboard.writeText(color.hex)}
              >
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/30 transition-opacity">
                  <span className="text-white text-sm font-mono">{color.hex}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {palette.map((color, i) => (
              <Card key={i} variant="bordered" className="p-3">
                <div
                  className="w-full h-12 rounded mb-2"
                  style={{ backgroundColor: color.hex }}
                />
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-mono text-sm">{color.hex}</p>
                    <p className="text-xs text-gray-500">
                      rgb({color.rgb.r}, {color.rgb.g}, {color.rgb.b})
                    </p>
                  </div>
                  <CopyButton text={color.hex} size="sm" />
                </div>
              </Card>
            ))}
          </div>

          <Card variant="bordered" className="p-4">
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                CSS Variables
              </label>
              <CopyButton text={exportCss()} />
            </div>
            <pre className="text-xs bg-gray-50 dark:bg-gray-800 p-3 rounded font-mono">
              {exportCss()}
            </pre>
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
          🎨 What is Palette Generator?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Palette Generator automatically creates harmonious color palettes based on <strong>color theory</strong> from a single base color.</strong>{' '}
          It supports five harmony types: <strong>complementary</strong>, <strong>analogous</strong>, <strong>triadic</strong>, tetradic, and monochromatic, each based on relationships on the color wheel.
          Generated palettes are provided as <strong>HEX/RGB</strong> codes with direct CSS variable export capability.
          Perfect for web design, brand color systems, UI themes, and illustration work.
        </p>

        <div className="mt-4 rounded-lg bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900 p-4 text-sm">
          <p className="font-semibold text-purple-900 dark:text-purple-200 mb-1">🎨 Design Tip</p>
          <p className="text-purple-800 dark:text-purple-300">
            <strong>60-30-10 rule</strong>: primary 60% (background), secondary 30% (sections), accent 10% (CTA) creates a natural visual hierarchy.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Color Harmony Theory
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Harmony Type</th>
                <th className="text-left py-2 px-2">Color Wheel</th>
                <th className="text-left py-2 px-2">Characteristics</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Complementary</td><td>180° opposite</td><td>High contrast, eye-catching</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Analogous</td><td>30° adjacent</td><td>Natural and harmonious</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Triadic</td><td>120° apart</td><td>Balanced diversity</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Tetradic</td><td>90° apart</td><td>Rich and bold</td></tr>
              <tr><td className="py-2 px-2 font-medium">Monochromatic</td><td>Same hue</td><td>Unified, sophisticated</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Pick a base color</strong>: Use the color picker or type a six-digit HEX code including the hash, such as <code className="px-1 rounded bg-gray-100 dark:bg-gray-800 font-mono text-xs">#3B82F6</code>. No idea where to start? Press <strong>Random</strong> to get an arbitrary starting color.</li>
          <li><strong>Choose a palette type</strong>: Complement, Analogous, Triadic, Tetradic, or Mono.</li>
          <li><strong>Click Generate</strong>: The palette does not update on its own. After changing the base color or the type, press Generate again. The Random button only changes the base color, so the same applies there.</li>
          <li><strong>Copy colors</strong>: Click any segment of the color strip to copy its HEX code to the clipboard, or use the cards below, which show both HEX and RGB values with a copy button.</li>
          <li><strong>Export as CSS variables</strong>: The CSS Variables panel lists every color as --color-1, --color-2, and so on. One click copies the whole block.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 What Each Palette Type Actually Generates
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          The tool converts your base color to <strong>HSL (hue, saturation, lightness)</strong>, then rotates the hue angle or shifts lightness and saturation to calculate new colors.
          Here is exactly what each type produces.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Type</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Colors</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Rule</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2 font-medium">Complement</td><td className="py-2 px-2">5</td><td className="py-2 px-2">Base color, its 180° opposite, the base 20% darker, the opposite 20% lighter, and the base at half saturation</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2 font-medium">Analogous</td><td className="py-2 px-2">5</td><td className="py-2 px-2">Hue at -30°, -15°, base, +15°, +30° (saturation and lightness unchanged)</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2 font-medium">Triadic</td><td className="py-2 px-2">5</td><td className="py-2 px-2">Base color, +120°, +240°, plus a darker and a lighter version of the base (15% lightness each way)</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2 font-medium">Tetradic</td><td className="py-2 px-2">4</td><td className="py-2 px-2">Base color, +90°, +180°, +270°</td></tr>
              <tr><td className="py-2 px-2 font-medium">Mono</td><td className="py-2 px-2">5</td><td className="py-2 px-2">Hue and saturation fixed; lightness set to 90%, 70%, the base value, 30%, and 10%</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          Lightness adjustments are kept within a 10% to 90% range so variants never become pure white or pure black.
          For example, if your base color already sits at 85% lightness, the &quot;opposite 20% lighter&quot; swatch in the Complement palette stops at 90%.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧩 Practical Use Cases
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Blog or portfolio themes</strong>: Start from one favorite color and use the Mono palette to split background, card, and body text tones for a consistent look.</li>
          <li><strong>Slides and charts</strong>: When a chart has three or four data series, Triadic or Tetradic palettes give you hues that are easy to tell apart.</li>
          <li><strong>Early UI prototypes</strong>: Export the palette as CSS variables before a final design exists. Later you can swap the values in one place and every component updates.</li>
          <li><strong>Illustrations and thumbnails</strong>: Analogous colors sit close together on the wheel, which works well for gradients and soft background compositions.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Palette Usage Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>60-30-10 rule</strong>: Primary 60% (large areas and backgrounds), secondary 30% (sections and cards), accent 10% (buttons and icons).</li>
          <li><strong>Brand colors</strong>: Complementary or triadic combinations create strong contrast, which helps logos and key visuals stand out.</li>
          <li><strong>UI design</strong>: Dashboards with dense information often benefit from a monochromatic base, with a single contrasting color reserved for highlights.</li>
          <li><strong>Check contrast</strong>: Pair each color with your background and verify text contrast. WCAG recommends at least 4.5:1 for normal body text.</li>
          <li><strong>Consider context</strong>: Vivid sRGB colors on screen can look duller in CMYK print, so test on the medium you will actually use.</li>
          <li><strong>Add neutrals</strong>: Five colors rarely cover a full interface. Plan a separate set of three to five grays for borders, muted text, and surfaces.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Limitations to Keep in Mind
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>HSL lightness is not perceived brightness</strong>: At the same 50% lightness, yellow looks much brighter than blue. Palettes that only rotate the hue can therefore feel uneven in visual weight.</li>
          <li><strong>No automatic accessibility check</strong>: The tool calculates color relationships only. Use a dedicated contrast checker before using any of these colors for text.</li>
          <li><strong>HEX input format</strong>: The tool expects the full #RRGGBB format. Three-digit shorthand like #FFF or color names like red are not parsed correctly.</li>
          <li><strong>Gray base colors</strong>: White, gray, and black have zero saturation, so rotating the hue just returns the same gray. Start with a color that has at least some saturation.</li>
          <li><strong>Treat results as a starting point</strong>: A mathematically derived palette is not automatically a beautiful one. Apply it to a real layout and fine-tune saturation or lightness by eye.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Which palette type should I choose?',
            answer: 'It depends on your goal. For bold impressions use complementary, for soft natural feels use analogous, for balanced variety use triadic, and for sophisticated unity use monochromatic.',
          },
          {
            question: 'Why might generated colors differ slightly from the original?',
            answer: 'Rounding occurs when converting from HSL calculations to HEX values. Additionally, monitor color profiles can cause colors to appear differently.',
          },
          {
            question: 'How do I use the CSS variables?',
            answer: 'Declare variables in :root and use them as var(--color-1). In Tailwind, add them to extend colors and use classes like bg-color-1.',
          },
          {
            question: 'Why does the Tetradic palette only have four colors?',
            answer: 'Tetradic harmony divides the color wheel into four points spaced 90 degrees apart, so the base color plus three rotations gives four colors. Because all four hues differ strongly, it usually works best when one color dominates and the others are used in small areas.',
          },
          {
            question: 'Is one five-color palette enough for dark mode too?',
            answer: 'Usually not. Most design systems define separate light and dark variants of each color. Saturated colors that look fine on white can feel harsh on a dark background, so dark-mode versions are often slightly less saturated and lighter.',
          },
        ]}
      />
    </div>
  );
}
