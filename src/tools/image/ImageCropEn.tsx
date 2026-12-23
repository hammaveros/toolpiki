'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FileUpload } from '@/components/ui/FileUpload';
import { Input } from '@/components/ui/Input';
import { FaqSection } from '@/components/ui/FaqItem';

interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function ImageCropEn() {
  const [image, setImage] = useState<string | null>(null);
  const [imageSize, setImageSize] = useState<{ width: number; height: number } | null>(null);
  const [cropArea, setCropArea] = useState<CropArea>({ x: 0, y: 0, width: 100, height: 100 });
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleImageUpload = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        setImageSize({ width: img.width, height: img.height });
        setCropArea({
          x: 0,
          y: 0,
          width: Math.min(img.width, 300),
          height: Math.min(img.height, 300),
        });
        setImage(e.target?.result as string);
        setCroppedImage(null);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setDragStart({
      x: e.clientX - rect.left - cropArea.x,
      y: e.clientY - rect.top - cropArea.y,
    });
    setIsDragging(true);
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || !containerRef.current || !imageSize) return;

    const rect = containerRef.current.getBoundingClientRect();
    const scale = rect.width / imageSize.width;

    let newX = (e.clientX - rect.left - dragStart.x) / scale;
    let newY = (e.clientY - rect.top - dragStart.y) / scale;

    newX = Math.max(0, Math.min(newX, imageSize.width - cropArea.width));
    newY = Math.max(0, Math.min(newY, imageSize.height - cropArea.height));

    setCropArea((prev) => ({ ...prev, x: newX, y: newY }));
  }, [isDragging, dragStart, imageSize, cropArea.width, cropArea.height]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const handleCrop = () => {
    if (!image || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = cropArea.width;
      canvas.height = cropArea.height;
      ctx.drawImage(
        img,
        cropArea.x, cropArea.y, cropArea.width, cropArea.height,
        0, 0, cropArea.width, cropArea.height
      );
      setCroppedImage(canvas.toDataURL('image/png'));
    };
    img.src = image;
  };

  const handleDownload = () => {
    if (!croppedImage) return;

    const link = document.createElement('a');
    link.download = `cropped_${cropArea.width}x${cropArea.height}.png`;
    link.href = croppedImage;
    link.click();
  };

  const aspectRatios = [
    { label: 'Free', value: null },
    { label: '1:1', value: 1 },
    { label: '4:3', value: 4/3 },
    { label: '16:9', value: 16/9 },
    { label: '3:2', value: 3/2 },
  ];

  const setAspectRatio = (ratio: number | null) => {
    if (!ratio || !imageSize) return;

    const newWidth = Math.min(cropArea.width, imageSize.width);
    const newHeight = Math.round(newWidth / ratio);

    if (newHeight <= imageSize.height) {
      setCropArea((prev) => ({
        ...prev,
        width: newWidth,
        height: newHeight,
        y: Math.min(prev.y, imageSize.height - newHeight),
      }));
    } else {
      const adjustedHeight = imageSize.height;
      const adjustedWidth = Math.round(adjustedHeight * ratio);
      setCropArea((prev) => ({
        ...prev,
        width: adjustedWidth,
        height: adjustedHeight,
        x: Math.min(prev.x, imageSize.width - adjustedWidth),
      }));
    }
  };

  return (
    <div className="space-y-2">
      <FileUpload
        accept="image/*"
        onFileSelect={handleImageUpload}
        label="Upload Image"
        description="Supports JPG, PNG, GIF, WebP"
      />

      {image && imageSize && (
        <>
          <Card variant="bordered" className="p-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1">X</label>
                <Input
                  type="number"
                  value={Math.round(cropArea.x)}
                  onChange={(e) => setCropArea((prev) => ({ ...prev, x: Number(e.target.value) }))}
                  min={0}
                  max={imageSize.width - cropArea.width}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Y</label>
                <Input
                  type="number"
                  value={Math.round(cropArea.y)}
                  onChange={(e) => setCropArea((prev) => ({ ...prev, y: Number(e.target.value) }))}
                  min={0}
                  max={imageSize.height - cropArea.height}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Width</label>
                <Input
                  type="number"
                  value={Math.round(cropArea.width)}
                  onChange={(e) => setCropArea((prev) => ({ ...prev, width: Number(e.target.value) }))}
                  min={1}
                  max={imageSize.width - cropArea.x}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Height</label>
                <Input
                  type="number"
                  value={Math.round(cropArea.height)}
                  onChange={(e) => setCropArea((prev) => ({ ...prev, height: Number(e.target.value) }))}
                  min={1}
                  max={imageSize.height - cropArea.y}
                />
              </div>
            </div>

            <div className="flex gap-2 flex-wrap">
              {aspectRatios.map(({ label, value }) => (
                <Button
                  key={label}
                  variant="secondary"
                  size="sm"
                  onClick={() => setAspectRatio(value)}
                >
                  {label}
                </Button>
              ))}
            </div>
          </Card>

          <div
            ref={containerRef}
            className="relative inline-block max-w-full overflow-hidden cursor-crosshair"
            style={{ userSelect: 'none' }}
          >
            <img
              src={image}
              alt="Original"
              className="max-w-full h-auto"
              style={{ maxHeight: '400px' }}
              draggable={false}
            />
            <div
              className="absolute inset-0 bg-black/50 pointer-events-none"
              style={{
                clipPath: `polygon(
                  0 0, 100% 0, 100% 100%, 0 100%, 0 0,
                  ${(cropArea.x / imageSize.width) * 100}% ${(cropArea.y / imageSize.height) * 100}%,
                  ${(cropArea.x / imageSize.width) * 100}% ${((cropArea.y + cropArea.height) / imageSize.height) * 100}%,
                  ${((cropArea.x + cropArea.width) / imageSize.width) * 100}% ${((cropArea.y + cropArea.height) / imageSize.height) * 100}%,
                  ${((cropArea.x + cropArea.width) / imageSize.width) * 100}% ${(cropArea.y / imageSize.height) * 100}%,
                  ${(cropArea.x / imageSize.width) * 100}% ${(cropArea.y / imageSize.height) * 100}%
                )`,
              }}
            />
            <div
              className="absolute border-2 border-white shadow-lg cursor-move"
              style={{
                left: `${(cropArea.x / imageSize.width) * 100}%`,
                top: `${(cropArea.y / imageSize.height) * 100}%`,
                width: `${(cropArea.width / imageSize.width) * 100}%`,
                height: `${(cropArea.height / imageSize.height) * 100}%`,
              }}
              onMouseDown={handleMouseDown}
            >
              <div className="absolute -top-1 -left-1 w-3 h-3 bg-white border border-gray-400" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-white border border-gray-400" />
              <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-white border border-gray-400" />
              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-white border border-gray-400" />
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={handleCrop}>Crop</Button>
            {croppedImage && (
              <Button variant="secondary" onClick={handleDownload}>
                Download
              </Button>
            )}
          </div>

          {croppedImage && (
            <Card variant="bordered" className="p-4">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Result ({Math.round(cropArea.width)} x {Math.round(cropArea.height)}px)
              </p>
              <img
                src={croppedImage}
                alt="Cropped"
                className="max-w-full h-auto rounded"
                style={{ maxHeight: '300px' }}
              />
            </Card>
          )}
        </>
      )}

      <canvas ref={canvasRef} className="hidden" />

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ✂️ What is Image Cropper?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Select and extract specific areas from photos online.</strong>{' '}
          Choose your crop area by <strong>dragging</strong>, or enter precise <strong>pixel coordinates</strong> for exact control.
          Perfect for <strong>profile pictures, trimming unwanted edges, and social media thumbnails</strong>.
          No install needed — runs in your browser with <strong>local processing</strong> for privacy.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🪜 How to Crop an Image (Step by Step)
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Upload an image</strong> — pick a JPG, PNG, GIF, or WebP file. A default crop box (up to 300×300px) appears over the original.</li>
          <li><strong>Pick a ratio (optional)</strong> — the 1:1, 4:3, 16:9, and 3:2 buttons keep the current width and recalculate the height. If that height would exceed the image, the box uses the full image height and adjusts the width instead.</li>
          <li><strong>Position the box</strong> — drag the white-bordered box with your mouse. It is clamped so it never moves outside the image.</li>
          <li><strong>Fine-tune with numbers</strong> — type X and Y (the top-left starting point) plus width and height in pixels to hit an exact size.</li>
          <li><strong>Crop, then download</strong> — click Crop to preview the result, then Download to save it as <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">cropped_WIDTHxHEIGHT.png</code>.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ How It Works
        </h2>
        <p className="text-sm leading-relaxed">
          Crop coordinates are measured in the <strong>original image&apos;s real pixels</strong>, not in the scaled-down preview you see on screen.
          If you enter X = 100 and width = 500, the tool takes 500 pixels starting from pixel 100 of the source file, no matter how small the preview looks.
          When you click Crop, the browser&apos;s Canvas API copies only that rectangle onto a new canvas at a 1:1 scale, so no resizing or resampling happens
          and the kept pixels are identical to the original. The result is always saved as <strong>PNG</strong>, a lossless format: there is no extra
          compression loss, but a cropped photo may end up larger in file size than the JPG it came from.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📐 Aspect Ratio Presets
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Ratio</th>
                <th className="text-left py-2 px-2">Purpose</th>
                <th className="text-left py-2 px-2">Recommended For</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">1:1</td><td>Square</td><td>Instagram, profile pictures</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">4:3</td><td>Traditional photo</td><td>Print, presentations</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">16:9</td><td>Widescreen</td><td>YouTube thumbnails, banners</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">3:2</td><td>DSLR standard</td><td>Photo prints, photobooks</td></tr>
              <tr><td className="py-2 px-2 font-medium">Free</td><td>Custom ratio</td><td>Special uses, banners</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧮 How Much Resolution Is Left After Cropping?
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Cropping throws pixels away, so resolution shrinks by exactly the area you remove.
          Here is what remains when you take the largest possible crop at each ratio from a 4000×3000 photo.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Ratio</th>
                <th className="text-left py-2 px-2">Remaining size</th>
                <th className="text-left py-2 px-2">Of original width/height</th>
                <th className="text-left py-2 px-2">Good enough for</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">1:1</td><td className="font-mono">3000×3000</td><td>75% width</td><td>Instagram feed, avatars</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">4:3</td><td className="font-mono">4000×3000</td><td>100%</td><td>No loss (native ratio)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">16:9</td><td className="font-mono">4000×2250</td><td>75% height</td><td>Up to 4K-wide thumbnails</td></tr>
              <tr><td className="py-2 px-2 font-medium">3:2</td><td className="font-mono">4000×2667</td><td>89% height</td><td>Common print sizes</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          The real risk is a <strong>tight crop that acts like a zoom</strong>. Keep only a quarter of the frame and the
          result drops to 2000×1500. That still covers a 1280×720 YouTube thumbnail, but it may look soft in a large print.
          Decide the <strong>final size you need</strong> before you crop and you will rarely have to redo it.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          👤 Common Use Cases and Target Sizes
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Use case</th>
                <th className="text-left py-2 px-2">Ratio</th>
                <th className="text-left py-2 px-2">Typical pixels</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">Social media avatar</td><td className="font-mono">1:1</td><td className="font-mono">400×400 or more</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">YouTube thumbnail</td><td className="font-mono">16:9</td><td className="font-mono">1280×720</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">Blog / link preview image</td><td className="font-mono">1.91:1</td><td className="font-mono">1200×630</td></tr>
              <tr><td className="py-2 px-2">Online store product photo</td><td className="font-mono">1:1</td><td className="font-mono">1000×1000 or more</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          Ratios without a preset button, such as 1.91:1, can be set by typing the width and height directly (for example, 1200 and 630).
          Platform requirements change from time to time, so treat these numbers as general guidance and check the current
          specs of the site you are uploading to. Passport and ID photos in particular follow strict, country-specific rules.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Image Cropping Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Center your subject</strong> — balanced composition for people/products</li>
          <li><strong>Leave margins</strong> — keep <strong>top/bottom space</strong> for text overlays</li>
          <li><strong>Platform specs</strong> — each social media uses different ratios, <strong>use presets</strong></li>
          <li><strong>Maintain resolution</strong> — cropping too small reduces output quality</li>
          <li><strong>Precise cropping</strong> — pixel input for exact dimensions</li>
        </ul>
        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Quick ratio pick</p>
          <p className="text-blue-800 dark:text-blue-300">
            Instagram feed: <code className="px-1 py-0.5 rounded bg-blue-100 dark:bg-blue-900/50 text-xs font-mono">1:1</code>,
            YouTube thumbnail: <code className="px-1 py-0.5 rounded bg-blue-100 dark:bg-blue-900/50 text-xs font-mono">16:9</code>,
            photo print: <code className="px-1 py-0.5 rounded bg-blue-100 dark:bg-blue-900/50 text-xs font-mono">3:2</code>.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Limitations to Know
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Resize with numbers</strong> — the small corner squares are visual markers only. Dragging moves the box; change width and height in the input fields.</li>
          <li><strong>Dragging is mouse-based</strong> — on touch screens dragging may not respond, so typing X and Y values is the reliable option.</li>
          <li><strong>PNG output only</strong> — if you need JPG or WebP, convert the downloaded file with an image converter.</li>
          <li><strong>Animated GIFs</strong> — Canvas draws a single frame, so the result is one still image.</li>
          <li><strong>No rotate or scale</strong> — the tool cuts original pixels as they are; straightening a tilted photo or changing its size needs a separate tool.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Does cropping damage the original image?',
            answer: 'No, the original image remains untouched. Cropped results download as new files, leaving your original safe.',
          },
          {
            question: 'Can I set exact crop dimensions?',
            answer: 'Yes, you can directly input X, Y coordinates and width, height in pixels for precise area selection.',
          },
          {
            question: 'How do I create square Instagram photos?',
            answer: 'Select the 1:1 ratio preset to automatically set a square crop area. Then drag to position and crop.',
          },
          {
            question: 'Is my image uploaded to a server?',
            answer: 'No. Everything happens in your browser with the Canvas API, and the file never leaves your device. That makes it suitable for sensitive images such as IDs or contracts.',
          },
          {
            question: 'Can I crop several images with the same area at once?',
            answer: 'Not at the moment; images are processed one at a time. If you only need matching dimensions, a resize tool can bring them to the same size first, and you can then crop each one individually.',
          },
        ]}
      />
    </div>
  );
}
