'use client';

import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FileUpload } from '@/components/ui/FileUpload';
import { FaqSection } from '@/components/ui/FaqItem';

type ImageFormat = 'png' | 'jpeg' | 'webp';

interface ConvertedImage {
  id: string;
  originalFile: File;
  originalPreview: string;
  converted: string | null;
  convertedSize: number;
  convertedFormat: ImageFormat | null;
}

const FORMAT_INFO: Record<ImageFormat, { mime: string; ext: string; label: string }> = {
  png: { mime: 'image/png', ext: 'png', label: 'PNG (Lossless)' },
  jpeg: { mime: 'image/jpeg', ext: 'jpg', label: 'JPEG (Lossy)' },
  webp: { mime: 'image/webp', ext: 'webp', label: 'WebP (Modern)' },
};

export function ImageConvertEn() {
  const [images, setImages] = useState<ConvertedImage[]>([]);
  const [targetFormat, setTargetFormat] = useState<ImageFormat>('png');
  const [quality, setQuality] = useState(90);
  const [bgColor, setBgColor] = useState<string>('transparent');
  const [isConverting, setIsConverting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Bumped whenever settings change so in-flight conversions are discarded
  const settingsVersionRef = useRef(0);

  const resetResults = useCallback(() => {
    settingsVersionRef.current += 1;
    setImages((prev) =>
      prev.some((img) => img.converted)
        ? prev.map((img) => ({ ...img, converted: null, convertedSize: 0, convertedFormat: null }))
        : prev
    );
  }, []);

  const changeFormat = (format: ImageFormat) => {
    if (format === targetFormat) return;
    setTargetFormat(format);
    resetResults();
  };

  const changeQuality = (value: number) => {
    setQuality(value);
    resetResults();
  };

  const changeBgColor = (color: string) => {
    if (color === bgColor) return;
    setBgColor(color);
    resetResults();
  };

  const handleImagesUpload = useCallback((files: File[]) => {
    const newImages: ConvertedImage[] = [];
    let loaded = 0;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        newImages.push({
          id: `${Date.now()}-${Math.random()}`,
          originalFile: file,
          originalPreview: e.target?.result as string,
          converted: null,
          convertedSize: 0,
          convertedFormat: null,
        });
        loaded++;
        if (loaded === files.length) {
          setImages((prev) => [...prev, ...newImages]);
        }
      };
      reader.readAsDataURL(file);
    });
  }, []);

  const convertSingle = (
    imageData: ConvertedImage,
    format: ImageFormat,
    qualityPct: number,
    background: string
  ): Promise<ConvertedImage> => {
    return new Promise((resolve) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        resolve(imageData);
        return;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(imageData);
        return;
      }

      const img = new Image();
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;

        // Fill transparent areas (JPEG has no alpha → fill white)
        const supportsAlpha = format !== 'jpeg';
        const fillColor =
          background === 'transparent' ? (supportsAlpha ? null : '#ffffff') : background;
        if (fillColor) {
          ctx.fillStyle = fillColor;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        ctx.drawImage(img, 0, 0);

        const formatInfo = FORMAT_INFO[format];
        const qualityValue = format === 'png' ? 1 : qualityPct / 100;
        const converted = canvas.toDataURL(formatInfo.mime, qualityValue);

        const base64Length = converted.split(',')[1].length;
        const convertedSize = Math.round((base64Length * 3) / 4);

        resolve({
          ...imageData,
          converted,
          convertedSize,
          convertedFormat: format,
        });
      };
      img.src = imageData.originalPreview;
    });
  };

  const handleConvertAll = async () => {
    if (images.length === 0) return;

    setIsConverting(true);

    const version = settingsVersionRef.current;
    const format = targetFormat;
    const results = new Map<string, ConvertedImage>();
    for (const image of images) {
      const converted = await convertSingle(image, format, quality, bgColor);
      results.set(image.id, converted);
    }

    // Settings changed mid-conversion: drop stale results
    if (version === settingsVersionRef.current) {
      setImages((prev) => prev.map((img) => results.get(img.id) ?? img));
    }
    setIsConverting(false);
  };

  const handleDownloadAll = async () => {
    const convertedImages = images.filter((img) => img.converted && img.convertedFormat);
    if (convertedImages.length === 0) return;

    // Single file: direct download
    if (convertedImages.length === 1) {
      const img = convertedImages[0];
      const originalName = img.originalFile.name.replace(/\.[^/.]+$/, '');
      const link = document.createElement('a');
      link.download = `${originalName}.${FORMAT_INFO[img.convertedFormat!].ext}`;
      link.href = img.converted!;
      link.click();
      return;
    }

    // Multiple files: ZIP download
    const { default: JSZip } = await import('jszip');
    const zip = new JSZip();

    convertedImages.forEach((img) => {
      const originalName = img.originalFile.name.replace(/\.[^/.]+$/, '');
      const base64Data = img.converted!.split(',')[1];
      zip.file(`${originalName}.${FORMAT_INFO[img.convertedFormat!].ext}`, base64Data, { base64: true });
    });

    const blob = await zip.generateAsync({ type: 'blob' });
    const link = document.createElement('a');
    link.download = `converted_images.zip`;
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadSingle = (img: ConvertedImage) => {
    if (!img.converted || !img.convertedFormat) return;
    const formatInfo = FORMAT_INFO[img.convertedFormat];
    const originalName = img.originalFile.name.replace(/\.[^/.]+$/, '');
    const link = document.createElement('a');
    link.download = `${originalName}.${formatInfo.ext}`;
    link.href = img.converted;
    link.click();
  };

  const handleRemove = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleClear = () => {
    setImages([]);
  };

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const getOriginalFormat = (file: File): string => {
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const formatMap: Record<string, string> = {
      jpg: 'JPEG', jpeg: 'JPEG', png: 'PNG', gif: 'GIF', webp: 'WebP', bmp: 'BMP',
    };
    return formatMap[ext] || ext.toUpperCase();
  };

  const allConverted = images.length > 0 && images.every((img) => img.converted);
  const resultFormat = images.find((img) => img.convertedFormat)?.convertedFormat ?? targetFormat;

  return (
    <div className="space-y-2">
      <FileUpload
        accept="image/*"
        multiple
        onUpload={handleImagesUpload}
        label="Upload Images (multiple selection)"
        description="Supports JPG, PNG, GIF, WebP, BMP"
      />

      {images.length > 0 && (
        <>
          {/* Settings */}
          <Card variant="bordered" className="p-4">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium">
                {images.length} image{images.length > 1 ? 's' : ''} selected
              </p>
              <Button variant="ghost" size="sm" onClick={handleClear}>
                Clear All
              </Button>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Output Format
              </label>
              <div className="flex gap-2 flex-wrap">
                {(Object.keys(FORMAT_INFO) as ImageFormat[]).map((format) => (
                  <Button
                    key={format}
                    variant={targetFormat === format ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => changeFormat(format)}
                  >
                    {FORMAT_INFO[format].label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Background (fill transparent areas)
              </label>
              <div className="flex gap-2 flex-wrap items-center">
                <Button
                  variant={bgColor === 'transparent' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => changeBgColor('transparent')}
                >
                  Keep transparent
                </Button>
                <Button
                  variant={bgColor === '#ffffff' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => changeBgColor('#ffffff')}
                >
                  White
                </Button>
                <Button
                  variant={bgColor === '#000000' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => changeBgColor('#000000')}
                >
                  Black
                </Button>
                <label
                  className={`inline-flex items-center gap-1.5 h-8 px-2 rounded-md border cursor-pointer text-sm font-medium transition-colors ${
                    bgColor !== 'transparent' && bgColor !== '#ffffff' && bgColor !== '#000000'
                      ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <input
                    type="color"
                    value={bgColor === 'transparent' ? '#ffffff' : bgColor}
                    onChange={(e) => changeBgColor(e.target.value)}
                    className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
                  />
                  Custom
                </label>
              </div>
              {targetFormat === 'jpeg' && bgColor === 'transparent' && (
                <p className="text-xs text-amber-600 dark:text-amber-400 mt-2">
                  JPEG does not support transparency, so a white background is used.
                </p>
              )}
            </div>

            {targetFormat !== 'png' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Quality: {quality}%
                </label>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={quality}
                  onChange={(e) => changeQuality(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            )}
          </Card>

          {/* Buttons */}
          <div className="flex gap-2 flex-wrap">
            <Button onClick={handleConvertAll} disabled={isConverting}>
              {isConverting ? 'Converting...' : `Convert All (${images.length})`}
            </Button>
            {allConverted && (
              <Button variant="secondary" onClick={handleDownloadAll}>
                Download All (.{FORMAT_INFO[resultFormat].ext})
              </Button>
            )}
          </div>

          {/* Image List */}
          <div className="space-y-3">
            {images.map((img) => (
              <Card key={img.id} variant="bordered" className="p-3">
                <div className="flex items-center gap-4">
                  {/* Thumbnail */}
                  <img
                    src={img.originalPreview}
                    alt={img.originalFile.name}
                    className="w-16 h-16 object-cover rounded"
                  />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{img.originalFile.name}</p>
                    <p className="text-xs text-gray-500">
                      {getOriginalFormat(img.originalFile)} • {formatSize(img.originalFile.size)}
                      {img.converted && img.convertedFormat && (
                        <span className="text-green-600 dark:text-green-400">
                          {' → '}{FORMAT_INFO[img.convertedFormat].ext.toUpperCase()} • {formatSize(img.convertedSize)}
                        </span>
                      )}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    {img.converted && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleDownloadSingle(img)}
                      >
                        Download
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemove(img.id)}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      <canvas ref={canvasRef} className="hidden" />

      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Format Comparison
        </h3>
        <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
          <li><strong>PNG:</strong> Lossless compression, supports transparency, larger file size</li>
          <li><strong>JPEG:</strong> Lossy compression, best for photos, no transparency</li>
          <li><strong>WebP:</strong> Smaller than PNG/JPEG, modern browser support</li>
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
          🔄 What is Image Format Converter?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Convert images between JPG, PNG, and WebP online.</strong>{' '}
          Use <strong>WebP</strong> for web optimization, <strong>PNG</strong> for transparency, or <strong>JPEG</strong> for smaller files.
          Select multiple images for batch conversion and download as a single <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">ZIP</code>.
          All processing happens in your browser — no server uploads, complete privacy.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Add your images</strong> — Drag files onto the upload area or click to browse. You can pick several at once and add more later.</li>
          <li><strong>Choose an output format</strong> — Select PNG, JPEG, or WebP. The chosen format applies to every image in the list.</li>
          <li><strong>Pick a background</strong> — For images with transparent areas, choose Keep transparent, White, Black, or a custom color. JPEG always gets a white fill when Keep transparent is selected.</li>
          <li><strong>Adjust quality</strong> — The quality slider (10-100%) only appears for JPEG and WebP. Lower values produce smaller files with more visible compression.</li>
          <li><strong>Convert and download</strong> — Click Convert All. Each item then shows its original size next to the converted size. Download files one by one, or use Download All to get every image bundled in a single ZIP. File names stay the same; only the extension changes.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ How Does the Conversion Work?
        </h2>
        <p className="text-sm leading-relaxed">
          The converter uses the Canvas feature built into your browser. Each image is drawn onto a canvas with exactly the same pixel
          width and height as the original, then re-encoded in the format you selected. That means the resolution does not change; only
          the way the pixels are compressed and stored is different. Input can be almost any image your browser can open, while output is
          always PNG, JPEG, or WebP. Because the actual encoding is done by your browser, the same quality setting may produce slightly
          different file sizes in different browsers. Nothing is sent to a server at any point, so the tool also works for images you
          would rather not upload anywhere.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ Common Use Cases
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Lighter images for blogs and stores</strong> — Turn heavy PNG photos into JPEG or WebP so pages load faster.</li>
          <li><strong>Meeting upload requirements</strong> — Some forms and apps only accept JPG; convert before uploading.</li>
          <li><strong>Editing downloaded WebP files</strong> — If your editing software will not open a WebP image, convert it to PNG or JPEG first.</li>
          <li><strong>Flattening transparent logos</strong> — Fill a transparent PNG logo with white or a brand color before placing it in documents or slides.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 Image Format Comparison
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Format</th>
                <th className="text-left py-2 px-2">Compression</th>
                <th className="text-left py-2 px-2">Transparency</th>
                <th className="text-left py-2 px-2">Best For</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">PNG</td><td>Lossless</td><td>Supported</td><td>Logos, icons, screenshots</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">JPEG</td><td>Lossy</td><td>Not supported</td><td>Photos, complex images</td></tr>
              <tr><td className="py-2 px-2 font-medium">WebP</td><td>Both</td><td>Supported</td><td>Web optimization (all uses)</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Same Photo, Different File Sizes
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Approximate sizes for one 1920×1080 landscape photo saved in each format. Actual results vary with image content and browser,
          but the pattern explains why switching formats alone can noticeably change page load times.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Format</th>
                <th className="text-left py-2 px-2">Approx. Size</th>
                <th className="text-left py-2 px-2">vs PNG</th>
                <th className="text-left py-2 px-2">Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">PNG</td><td>~2.5 MB</td><td>100%</td><td>Inefficient for photos</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">JPEG 90</td><td>~600 KB</td><td>~24%</td><td>Hard to tell apart visually</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">JPEG 80</td><td>~350 KB</td><td>~14%</td><td>Typical web quality</td></tr>
              <tr><td className="py-2 px-2 font-medium">WebP 80</td><td>~250 KB</td><td>~10%</td><td>Smallest at similar quality</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          The reverse is true for <strong>logos, icons, and screenshots</strong> with few colors and sharp edges: PNG is usually smaller there,
          and saving them as JPEG creates blotchy halos around text (ringing artifacts).
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Things to Keep in Mind
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Lossy to lossy loses more detail</strong> — Converting a JPEG to WebP cannot bring back detail that was already discarded. Convert from the original whenever possible.</li>
          <li><strong>Transparency is filled for JPEG</strong> — Transparent areas become the background color you choose (white by default). Use PNG or WebP to keep transparency.</li>
          <li><strong>Animated GIFs become a single frame</strong> — Only the first frame is converted, so the animation is lost.</li>
          <li><strong>Metadata is not kept</strong> — EXIF data such as camera details and location is removed during conversion. Keep the original if you need it.</li>
          <li><strong>No resizing</strong> — The pixel dimensions stay the same. Use a resize tool first if you need smaller dimensions.</li>
          <li><strong>Very large batches can be slow</strong> — Everything runs in your device memory, so many high-resolution images at once may take a while. Converting in smaller groups is more reliable.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Format Selection Guide
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Web performance</strong> — <strong>WebP</strong> cuts file size <strong>25-35%</strong> vs JPEG/PNG</li>
          <li><strong>Need transparency</strong> — <strong>PNG</strong> or <strong>WebP</strong> (JPEG lacks transparency)</li>
          <li><strong>Maximum quality</strong> — PNG (lossless) or JPEG at <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">100%</code></li>
          <li><strong>File size priority</strong> — JPEG at <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">70-80%</code> or WebP</li>
          <li><strong>Compatibility first</strong> — JPEG/PNG for legacy browsers</li>
        </ul>
        <div className="mt-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900 p-4 text-sm">
          <p className="font-semibold text-emerald-900 dark:text-emerald-200 mb-1">💡 Quick pick</p>
          <p className="text-emerald-800 dark:text-emerald-300">
            When in doubt, pick <strong>WebP</strong>. Smallest size at equal quality, supports transparency and animation.
          </p>
        </div>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Can I convert multiple images at once?',
            answer: 'Yes, select multiple images when uploading. After conversion, download them all as a ZIP file.',
          },
          {
            question: 'How do I set JPEG quality?',
            answer: 'A quality slider appears when selecting JPEG or WebP. 80-90% is recommended for balancing quality and file size.',
          },
          {
            question: 'Why is there no quality setting for PNG?',
            answer: 'PNG uses lossless compression with no quality loss. It always maintains original quality without a quality setting.',
          },
          {
            question: 'Do I need to convert again after changing settings?',
            answer: 'Yes. After changing the output format, quality, or background color, click Convert All again so the new settings are applied to the results.',
          },
          {
            question: 'Can converting make a file larger?',
            answer: 'Yes. Converting a photo to PNG stores it losslessly, which can make it several times larger than the original JPEG. Photos usually fit JPEG or WebP better, while logos and icons fit PNG.',
          },
        ]}
      />
    </div>
  );
}
