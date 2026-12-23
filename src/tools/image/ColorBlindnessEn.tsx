'use client';

import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';

type ColorBlindType = 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';

const colorBlindTypes: { type: ColorBlindType; name: string; description: string }[] = [
  { type: 'protanopia', name: 'Protanopia', description: 'Red-blind (no red cones)' },
  { type: 'deuteranopia', name: 'Deuteranopia', description: 'Green-blind (no green cones)' },
  { type: 'tritanopia', name: 'Tritanopia', description: 'Blue-blind (no blue cones)' },
  { type: 'achromatopsia', name: 'Achromatopsia', description: 'Total color blindness' },
];

const matrices: Record<ColorBlindType, number[][]> = {
  protanopia: [
    [0.567, 0.433, 0],
    [0.558, 0.442, 0],
    [0, 0.242, 0.758],
  ],
  deuteranopia: [
    [0.625, 0.375, 0],
    [0.7, 0.3, 0],
    [0, 0.3, 0.7],
  ],
  tritanopia: [
    [0.95, 0.05, 0],
    [0, 0.433, 0.567],
    [0, 0.475, 0.525],
  ],
  achromatopsia: [
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
  ],
};

function applyColorBlindness(imageData: ImageData, type: ColorBlindType): ImageData {
  const data = imageData.data;
  const matrix = matrices[type];

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    data[i] = Math.min(255, matrix[0][0] * r + matrix[0][1] * g + matrix[0][2] * b);
    data[i + 1] = Math.min(255, matrix[1][0] * r + matrix[1][1] * g + matrix[1][2] * b);
    data[i + 2] = Math.min(255, matrix[2][0] * r + matrix[2][1] * g + matrix[2][2] * b);
  }

  return imageData;
}

export function ColorBlindnessEn() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<ColorBlindType>('deuteranopia');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const processImage = useCallback((imageSrc: string, type: ColorBlindType) => {
    setIsProcessing(true);

    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const processed = applyColorBlindness(imageData, type);
      ctx.putImageData(processed, 0, 0);

      setProcessedImage(canvas.toDataURL('image/png'));
      setIsProcessing(false);
    };
    img.src = imageSrc;
  }, []);

  const loadImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setOriginalImage(result);
      processImage(result, selectedType);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadImageFile(file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = Array.from(e.dataTransfer.files).find((f) => f.type.startsWith('image/'));
    if (file) loadImageFile(file);
  };

  const handleTypeChange = (type: ColorBlindType) => {
    setSelectedType(type);
    if (originalImage) {
      processImage(originalImage, type);
    }
  };

  const handleDownload = () => {
    if (!processedImage) return;

    const link = document.createElement('a');
    link.download = `colorblind-${selectedType}.png`;
    link.href = processedImage;
    link.click();
  };

  return (
    <div className="space-y-4">
      {/* Image Upload */}
      <Card variant="bordered" className="p-4">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragEnter={handleDragOver}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragging
              ? 'border-blue-500 bg-blue-50 dark:border-blue-400 dark:bg-blue-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-blue-500'
          }`}
        >
          {originalImage ? (
            <p className="text-sm text-gray-500">Click or drag to select another image</p>
          ) : (
            <>
              <p className="text-gray-500 mb-2">Click or drag image to upload</p>
              <p className="text-xs text-gray-400">Supports PNG, JPG, WebP</p>
            </>
          )}
        </div>
      </Card>

      {/* Color Blindness Type Selection */}
      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Select Color Blindness Type</h3>
        <div className="grid grid-cols-2 gap-2">
          {colorBlindTypes.map((item) => (
            <button
              key={item.type}
              onClick={() => handleTypeChange(item.type)}
              className={`p-3 rounded-lg border text-left transition-all ${
                selectedType === item.type
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="text-sm font-medium text-gray-800 dark:text-white">{item.name}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.description}</div>
            </button>
          ))}
        </div>
      </Card>

      {/* Image Comparison */}
      {originalImage && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card variant="bordered" className="p-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Original</h3>
            <img src={originalImage} alt="Original" className="w-full rounded-lg" />
          </Card>

          <Card variant="bordered" className="p-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {colorBlindTypes.find((t) => t.type === selectedType)?.name} Simulation
            </h3>
            {isProcessing ? (
              <div className="aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                <span className="text-gray-500">Processing...</span>
              </div>
            ) : processedImage ? (
              <img src={processedImage} alt="Simulated" className="w-full rounded-lg" />
            ) : null}
          </Card>
        </div>
      )}

      {/* Download Button */}
      {processedImage && (
        <Button onClick={handleDownload} className="w-full">
          Download Simulated Image
        </Button>
      )}

      {/* Hidden Canvas */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Info */}
      <div className="text-xs text-gray-400 dark:text-gray-500 space-y-1">
        <p>• Simulates how people with color blindness see images</p>
        <p>• Use for accessibility testing in web/app design</p>
        <p>• Images are processed locally and never sent to any server</p>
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
          👁️ What Is a Color Blindness Simulator?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Shows how people with color vision deficiency perceive images and designs.</strong>{' '}
          An essential <strong>accessibility</strong> tool for web designers, app developers, and graphic designers to ensure
          content is <strong>readable for everyone</strong>, regardless of color vision.
        </p>
        <p className="text-sm leading-relaxed mt-3">
          Unlike checkers that compare a handful of hex codes, this tool converts an <strong>entire finished image</strong>.
          Colors that look distinct in a palette can still blend together in a real layout, where thin lines, small text,
          and neighboring areas sit side by side. Those problems only show up when you look at the whole result, so the
          original and the simulated version are displayed next to each other for a direct comparison.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use It
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>Click the upload area and choose an image, or drag and drop one onto it. PNG, JPG, WebP, and other formats your browser can open will work.</li>
          <li>The <strong>Deuteranopia</strong> (green-blind) simulation is applied right away by default.</li>
          <li>Pick Protanopia, Tritanopia, or Achromatopsia to re-render the same image for that type.</li>
          <li>Compare the original on one side with the simulation on the other and check whether legends, status colors, and highlights are still distinguishable.</li>
          <li>Click <strong>Download Simulated Image</strong> to save the result as a PNG and share it with your team.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🖼️ When to Test With a Real Image
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Charts and dashboards</strong> — do bar or pie segments still match their legend, or do two series with similar brightness merge into one?</li>
          <li><strong>Maps and heatmaps</strong> — does the low-to-high color scale still read in order, and do region borders stay visible?</li>
          <li><strong>Infographics and slides</strong> — are color-coded groups and highlighted callouts still recognizable?</li>
          <li><strong>UI screenshots</strong> — can error and success messages, on/off toggles, and the active tab be told apart without relying on hue?</li>
          <li><strong>Product photos</strong> — can shoppers distinguish color variants, or do the options need written color names?</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔬 Types of Color Blindness
        </h2>
        <ul className="text-sm space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li><strong className="text-gray-900 dark:text-white">Red-Green</strong> — affects <strong>~8% of males</strong>, 0.5% females. Hard to distinguish red/green. Includes <strong>Protanopia</strong> and <strong>Deuteranopia</strong></li>
          <li><strong className="text-gray-900 dark:text-white">Blue-Yellow</strong> — <strong>Tritanopia</strong>. Hard to tell blue/yellow apart. Less common than red-green</li>
          <li><strong className="text-gray-900 dark:text-white">Complete</strong> — <strong>Achromatopsia</strong>. No color perception at all, everything in grayscale. Very rare</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          With protanopia, reds tend to look darker, so red text on a dark background can almost disappear. With
          deuteranopia, brightness is mostly preserved, but red, orange, and green shift toward similar brownish-yellow
          tones. Because the achromatopsia mode keeps only lightness, it also works as a quick test of whether your
          design has enough contrast without any color at all.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Common Problems in Real Designs
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Most issues come from <strong>putting meaning into color alone</strong>. These patterns are common and easy to fix:
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Element</th>
                <th className="text-left py-2 px-2">Problem</th>
                <th className="text-left py-2 px-2">Fix</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">Form errors</td><td>Only the border turns red</td><td>Add an icon and an error message</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">Status badges</td><td>Green = OK, red = down</td><td>Show a text label as well</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">Line charts</td><td>Series differ only by color</td><td>Solid/dashed lines and marker shapes</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">Price changes</td><td>Red and green arrows</td><td>Use up/down symbols plus the value</td></tr>
              <tr><td className="py-1.5 px-2">Required fields</td><td>A red asterisk only</td><td>Write &quot;Required&quot; in text</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎨 Accessible Design Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Never rely on color alone</strong> — use patterns, icons, or text labels</li>
          <li>Use <strong>blue-orange</strong> instead of red-green for better distinction</li>
          <li>Add <strong>dashed lines or markers</strong> in charts and graphs</li>
          <li>Ensure contrast ratio of <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">4.5:1</code> minimum (WCAG)</li>
          <li>Label data <strong>directly next to the lines or bars</strong> instead of relying on a separate color legend</li>
          <li>Give each step of a map or heatmap scale a <strong>different lightness</strong> so the order survives even in grayscale</li>
        </ul>
        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Accessibility check</p>
          <p className="text-blue-800 dark:text-blue-300">
            About <strong>4.5% of the world</strong> has some color vision deficiency. Always preview your designs in <strong>red-green</strong> mode before shipping.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📏 Limitations of the Simulation
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>Each pixel&apos;s RGB value is multiplied by a fixed conversion matrix. This is a <strong>simplified model</strong>, so the output is an approximation rather than an exact reproduction of perception.</li>
          <li>The modes represent complete loss of one cone type. People with milder <strong>anomalous trichromacy</strong> (weakened rather than missing cones) usually see something less extreme than the result.</li>
          <li>Monitor calibration, screen brightness, and room lighting all change how colors appear, even for the same viewer.</li>
          <li>Treat the result as a design review aid for spotting risky areas early. For important products, also gather feedback from real users with color vision deficiency.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Can this simulator diagnose color blindness?',
            answer: 'No, this tool simulates how color-blind individuals see images. For diagnosis, please consult an eye doctor who can perform tests like the Ishihara color test.',
          },
          {
            question: 'Are my uploaded images safe?',
            answer: 'Yes, all image processing is done locally in your browser. No images are uploaded to any server, ensuring complete privacy.',
          },
          {
            question: 'Which type should I check first?',
            answer: 'Start with Protanopia and Deuteranopia. Red-green deficiencies account for the large majority of cases, so a design that works in both modes covers most users.',
          },
          {
            question: 'What format is the downloaded file?',
            answer: 'The result is saved as a PNG at the same pixel dimensions as the original, with the selected type in the file name (for example colorblind-deuteranopia.png). Even a JPG input is exported as PNG.',
          },
          {
            question: 'Does it work with transparent PNGs?',
            answer: 'Yes. Only the color values are converted and the alpha channel is left untouched, so logos and icons with transparent backgrounds stay transparent in the result.',
          },
        ]}
      />
    </div>
  );
}
