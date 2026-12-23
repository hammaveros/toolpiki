'use client';

import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { FileUpload } from '@/components/ui/FileUpload';
import { FaqSection } from '@/components/ui/FaqItem';

export function ImageResizeEn() {
  const [image, setImage] = useState<string | null>(null);
  const [originalSize, setOriginalSize] = useState<{ width: number; height: number } | null>(null);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [keepAspectRatio, setKeepAspectRatio] = useState(true);
  const [resizedImage, setResizedImage] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleImageUpload = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        setOriginalSize({ width: img.width, height: img.height });
        setWidth(img.width);
        setHeight(img.height);
        setImage(e.target?.result as string);
        setResizedImage(null);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }, []);

  const handleWidthChange = (newWidth: number) => {
    setWidth(newWidth);
    if (keepAspectRatio && originalSize) {
      const ratio = originalSize.height / originalSize.width;
      setHeight(Math.round(newWidth * ratio));
    }
  };

  const handleHeightChange = (newHeight: number) => {
    setHeight(newHeight);
    if (keepAspectRatio && originalSize) {
      const ratio = originalSize.width / originalSize.height;
      setWidth(Math.round(newHeight * ratio));
    }
  };

  const handleResize = () => {
    if (!image || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      setResizedImage(canvas.toDataURL('image/png'));
    };
    img.src = image;
  };

  const handleDownload = () => {
    if (!resizedImage) return;

    const link = document.createElement('a');
    link.download = `resized_${width}x${height}.png`;
    link.href = resizedImage;
    link.click();
  };

  const presetSizes = [
    { label: '50%', factor: 0.5 },
    { label: '75%', factor: 0.75 },
    { label: '150%', factor: 1.5 },
    { label: '200%', factor: 2 },
  ];

  const commonSizes = [
    { label: 'HD (1280x720)', width: 1280, height: 720 },
    { label: 'Full HD (1920x1080)', width: 1920, height: 1080 },
    { label: 'Instagram (1080x1080)', width: 1080, height: 1080 },
    { label: 'Twitter (1200x675)', width: 1200, height: 675 },
  ];

  return (
    <div className="space-y-2">
      <FileUpload
        accept="image/*"
        onFileSelect={handleImageUpload}
        label="Upload Image"
        description="Supports JPG, PNG, GIF, WebP"
      />

      {image && originalSize && (
        <>
          <Card variant="bordered" className="p-4">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Original size: {originalSize.width} x {originalSize.height}px
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Width (px)
                </label>
                <Input
                  type="number"
                  value={width}
                  onChange={(e) => handleWidthChange(Number(e.target.value))}
                  min={1}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Height (px)
                </label>
                <Input
                  type="number"
                  value={height}
                  onChange={(e) => handleHeightChange(Number(e.target.value))}
                  min={1}
                />
              </div>
            </div>

            <label className="flex items-center gap-2 mb-4 cursor-pointer">
              <input
                type="checkbox"
                checked={keepAspectRatio}
                onChange={(e) => setKeepAspectRatio(e.target.checked)}
                className="rounded"
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Keep aspect ratio
              </span>
            </label>

            <div className="flex flex-wrap gap-2 mb-4">
              {presetSizes.map(({ label, factor }) => (
                <Button
                  key={label}
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setWidth(Math.round(originalSize.width * factor));
                    setHeight(Math.round(originalSize.height * factor));
                  }}
                >
                  {label}
                </Button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {commonSizes.map(({ label, width: w, height: h }) => (
                <Button
                  key={label}
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setWidth(w);
                    setHeight(h);
                    setKeepAspectRatio(false);
                  }}
                >
                  {label}
                </Button>
              ))}
            </div>
          </Card>

          <div className="flex gap-2">
            <Button onClick={handleResize}>Resize</Button>
            {resizedImage && (
              <Button variant="secondary" onClick={handleDownload}>
                Download
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card variant="bordered" className="p-4">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Original</p>
              <img
                src={image}
                alt="Original"
                className="max-w-full h-auto rounded"
                style={{ maxHeight: '300px', objectFit: 'contain' }}
              />
            </Card>

            {resizedImage && (
              <Card variant="bordered" className="p-4">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Result ({width} x {height}px)
                </p>
                <img
                  src={resizedImage}
                  alt="Resized"
                  className="max-w-full h-auto rounded"
                  style={{ maxHeight: '300px', objectFit: 'contain' }}
                />
              </Card>
            )}
          </div>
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
          🖼️ What is Image Resizer?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Change image resolution (width × height in pixels).</strong>{' '}
          Scale while <strong>maintaining aspect ratio</strong> or adjust to specific dimensions for <strong>social media</strong>.
          Common uses: <strong>faster website loading, social formatting, thumbnails, and email attachments</strong>.
          All processing happens in your browser — images never sent to a server.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Upload an image</strong> — pick a JPG, PNG, GIF, or WebP file. The original dimensions (width × height in px) are shown right away.</li>
          <li><strong>Enter a size</strong> — type a pixel value into Width or Height. With &quot;Keep aspect ratio&quot; checked, the other side is calculated automatically from the original proportions.</li>
          <li><strong>Use a preset</strong> — the 50%, 75%, 150%, and 200% buttons scale from the original size. The HD, Full HD, Instagram, and Twitter buttons fill in fixed dimensions and switch aspect ratio lock off.</li>
          <li><strong>Click Resize</strong> — the original and the result appear side by side so you can compare them.</li>
          <li><strong>Download</strong> — the result is saved as a PNG named <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">resized_WIDTHxHEIGHT.png</code>.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          Turning aspect ratio lock off lets you set width and height independently, but if the new proportions differ from
          the original, the picture will look stretched or squeezed. For example, applying the 1280×720 (16:9) preset to a
          4:3 photo makes it look slightly wider than it should. If you need a 16:9 image without distortion, crop it to
          16:9 first and then resize.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🗂️ Common Use Cases
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Blogs and online stores</strong> — shrink phone photos (often around 4000px wide) to fit your content column so pages load faster.</li>
          <li><strong>Upload limits</strong> — meet requirements such as &quot;max 800px wide&quot; on forms, forums, or marketplaces.</li>
          <li><strong>Consistent thumbnails</strong> — enter the same numbers for each product photo so grid layouts line up neatly.</li>
          <li><strong>Slides and documents</strong> — reduce images before inserting them so presentations and reports stay lightweight.</li>
          <li><strong>Social posts</strong> — use the Instagram (1080×1080) or Twitter (1200×675) presets to match platform specs quickly.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📐 Dimensions vs. File Size
        </h2>
        <p className="text-sm leading-relaxed">
          File size grows roughly with the total pixel count (width × height). Halving both width and height leaves
          one quarter of the pixels, so the file typically ends up around a quarter of its former size. Going from
          4000×3000 (12 megapixels) to 1920×1440 (about 2.8 megapixels) removes more than three quarters of the pixel
          data. The exact result depends on image content: flat areas like sky or plain backgrounds compress very well,
          while detailed scenes such as foliage or crowds stay larger.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 Resize vs. Crop vs. Compress
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Method</th>
                <th className="text-left py-2 px-2">What changes</th>
                <th className="text-left py-2 px-2">Best for</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Resize</td><td>Pixel count; the whole frame is kept</td><td>Fitting a target size</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Crop</td><td>Framing; unwanted edges are removed</td><td>Changing aspect ratio cleanly</td></tr>
              <tr><td className="py-2 px-2 font-medium">Compress</td><td>Encoding quality; dimensions stay the same</td><td>Cutting file size further</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          When you need a much smaller file, resize first and compress afterwards. Compressing first and then resizing
          means you are scaling an image that has already lost detail.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 Recommended Image Sizes by Platform
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Platform</th>
                <th className="text-left py-2 px-2">Use Case</th>
                <th className="text-left py-2 px-2">Recommended</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">Instagram</td><td>Square Feed</td><td className="font-mono">1080×1080</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">Instagram</td><td>Story</td><td className="font-mono">1080×1920</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">Twitter/X</td><td>Post Image</td><td className="font-mono">1200×675</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">Facebook</td><td>Shared Image</td><td className="font-mono">1200×630</td></tr>
              <tr><td className="py-2 px-2">YouTube</td><td>Thumbnail</td><td className="font-mono">1280×720</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Resizing Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Keep aspect ratio</strong> — prevents image distortion</li>
          <li><strong>Avoid upscaling</strong> — enlarging beyond original <strong>reduces quality</strong></li>
          <li><strong>File size savings</strong> — <strong>50% smaller dimensions</strong> = <strong>~75% smaller file</strong></li>
          <li><strong>Consistent specs</strong> — to match several images, enter the same values and process them one at a time</li>
        </ul>
        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Recommended sizes</p>
          <p className="text-blue-800 dark:text-blue-300">
            Web body images: <code className="px-1 py-0.5 rounded bg-blue-100 dark:bg-blue-900/50 text-xs font-mono">1920px</code> max,
            Instagram feed: <code className="px-1 py-0.5 rounded bg-blue-100 dark:bg-blue-900/50 text-xs font-mono">1080×1080</code>,
            YouTube thumbnail: <code className="px-1 py-0.5 rounded bg-blue-100 dark:bg-blue-900/50 text-xs font-mono">1280×720</code>.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ How Resizing Works
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          The tool draws your image onto an HTML Canvas at the width and height you choose, then exports the result as
          a PNG. Because the new pixels no longer line up one-to-one with the original ones, the browser estimates each
          new pixel by blending nearby source pixels. This step is called <strong>interpolation</strong>.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Downscaling</strong> merges several pixels into one, so information is reduced but visible degradation is usually small.</li>
          <li><strong>Upscaling</strong> fills in missing pixels by estimation. No new detail is created, so edges look softer.</li>
          <li><strong>Browser differences</strong> — the exact interpolation method and sharpness can vary slightly between browsers.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Limitations to Know
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Output is always PNG</strong> — even a JPG source is saved as PNG. PNG is lossless, so a resized photo can end up larger than the original JPG. If file size matters, run the result through a compression or format conversion tool afterwards.</li>
          <li><strong>Animated GIFs</strong> — a canvas holds a single frame, so only the first frame is saved as a still image.</li>
          <li><strong>Pixel art</strong> — smoothing is applied during scaling, so crisp pixel edges may blur when enlarged.</li>
          <li><strong>Very large dimensions</strong> — extreme values can run into device memory or browser canvas size limits, making processing slow or causing it to fail.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Does resizing reduce image quality?',
            answer: 'Downscaling has minimal quality loss. However, upscaling (enlarging beyond original) interpolates pixels and reduces sharpness. Keep dimensions at or below original size when possible.',
          },
          {
            question: 'What is the difference between keeping aspect ratio and free adjust?',
            answer: 'Keeping aspect ratio automatically adjusts height when you change width, preventing distortion. Free adjust lets you set any dimensions but may stretch or squeeze the image.',
          },
          {
            question: 'Are images uploaded to a server?',
            answer: 'No, all processing uses the browser Canvas API locally. Your image data never leaves your device, ensuring complete privacy.',
          },
          {
            question: 'Is EXIF data (camera, location) kept after resizing?',
            answer: 'No. Because the image is redrawn on a canvas, metadata such as camera model and GPS location is not included in the downloaded file. This also makes the tool handy for stripping personal details before sharing a photo.',
          },
          {
            question: 'Does a transparent PNG stay transparent?',
            answer: 'Yes. The result is saved as PNG, which supports transparency, so transparent areas are preserved. If you later convert it to JPEG elsewhere, those areas will be filled with a solid color.',
          },
        ]}
      />
    </div>
  );
}
