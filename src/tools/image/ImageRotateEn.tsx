'use client';

import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FileUpload } from '@/components/ui/FileUpload';
import { FaqSection } from '@/components/ui/FaqItem';

export function ImageRotateEn() {
  const [image, setImage] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleImageUpload = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setImage(e.target?.result as string);
      setRotation(0);
      setFlipH(false);
      setFlipV(false);
      setProcessedImage(null);
    };
    reader.readAsDataURL(file);
  }, []);

  const processImage = useCallback(() => {
    if (!image || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      const isRotated = rotation === 90 || rotation === 270;
      canvas.width = isRotated ? img.height : img.width;
      canvas.height = isRotated ? img.width : img.height;

      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      ctx.restore();

      setProcessedImage(canvas.toDataURL('image/png'));
    };
    img.src = image;
  }, [image, rotation, flipH, flipV]);

  const handleRotateLeft = () => {
    setRotation((prev) => (prev - 90 + 360) % 360);
  };

  const handleRotateRight = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleDownload = () => {
    if (!processedImage) return;

    const link = document.createElement('a');
    link.download = `rotated_${rotation}deg.png`;
    link.href = processedImage;
    link.click();
  };

  const handleReset = () => {
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setProcessedImage(null);
  };

  return (
    <div className="space-y-2">
      <FileUpload
        accept="image/*"
        onFileSelect={handleImageUpload}
        label="Upload Image"
        description="Supports JPG, PNG, GIF, WebP"
      />

      {image && (
        <>
          <Card variant="bordered" className="p-4">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Rotate
                </label>
                <div className="flex gap-2 flex-wrap">
                  <Button variant="secondary" onClick={handleRotateLeft}>
                    ↺ 90° Left
                  </Button>
                  <Button variant="secondary" onClick={handleRotateRight}>
                    ↻ 90° Right
                  </Button>
                  <Button
                    variant={rotation === 180 ? 'primary' : 'secondary'}
                    onClick={() => setRotation(180)}
                  >
                    180°
                  </Button>
                </div>
                <p className="text-sm text-gray-500 mt-2">Current rotation: {rotation}°</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Flip
                </label>
                <div className="flex gap-2">
                  <Button
                    variant={flipH ? 'primary' : 'secondary'}
                    onClick={() => setFlipH(!flipH)}
                  >
                    ↔ Flip Horizontal
                  </Button>
                  <Button
                    variant={flipV ? 'primary' : 'secondary'}
                    onClick={() => setFlipV(!flipV)}
                  >
                    ↕ Flip Vertical
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          <div className="flex gap-2">
            <Button onClick={processImage}>Apply</Button>
            <Button variant="secondary" onClick={handleReset}>
              Reset
            </Button>
            {processedImage && (
              <Button variant="secondary" onClick={handleDownload}>
                Download
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card variant="bordered" className="p-4">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Original</p>
              <div className="flex justify-center">
                <img
                  src={image}
                  alt="Original"
                  className="max-w-full h-auto rounded"
                  style={{ maxHeight: '300px', objectFit: 'contain' }}
                />
              </div>
            </Card>

            <Card variant="bordered" className="p-4">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Preview</p>
              <div className="flex justify-center">
                <img
                  src={image}
                  alt="Preview"
                  className="max-w-full h-auto rounded transition-transform duration-200"
                  style={{
                    maxHeight: '300px',
                    objectFit: 'contain',
                    transform: `rotate(${rotation}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`,
                  }}
                />
              </div>
            </Card>
          </div>

          {processedImage && (
            <Card variant="bordered" className="p-4">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Result (Rotation: {rotation}°, H-Flip: {flipH ? 'Yes' : 'No'}, V-Flip: {flipV ? 'Yes' : 'No'})
              </p>
              <div className="flex justify-center">
                <img
                  src={processedImage}
                  alt="Processed"
                  className="max-w-full h-auto rounded"
                  style={{ maxHeight: '300px', objectFit: 'contain' }}
                />
              </div>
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
          🔄 What is Image Rotate/Flip?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Corrects photo orientation or applies mirror effects online.</strong>{' '}
          Easily fix <strong>smartphone photos</strong> saved rotated, or correct <strong>scanned documents</strong> with wrong orientation.
          No install required — runs in your browser with all processing done <strong>locally</strong> for privacy.
          <strong>Real-time preview</strong> shows the exact result before applying.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Upload an image</strong> — the original and a live preview appear side by side. Loading a new file resets all rotation and flip settings.</li>
          <li><strong>Choose a rotation</strong> — the 90° Left and 90° Right buttons add up each time you press them, while the 180° button jumps straight to 180°. The current angle is shown under the buttons.</li>
          <li><strong>Choose a flip</strong> — Flip Horizontal and Flip Vertical are toggles, so pressing one again turns it off.</li>
          <li><strong>Apply</strong> — once the preview looks right, press Apply to render a result image with the pixels actually transformed.</li>
          <li><strong>Download</strong> — the result is saved as a PNG named after the angle, such as <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">rotated_90deg.png</code>. Press Reset to start over with the same image.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📐 Rotation Options Guide
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Option</th>
                <th className="text-left py-2 px-2">Description</th>
                <th className="text-left py-2 px-2">Use Case</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">90° Left</td><td>Counter-clockwise 90°</td><td>Portrait to landscape</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">90° Right</td><td>Clockwise 90°</td><td>Landscape to portrait</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">180°</td><td>Upside down flip</td><td>Upside-down photos</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Flip Horizontal</td><td>Mirror left-right</td><td>Selfie flip, mirror effect</td></tr>
              <tr><td className="py-2 px-2 font-medium">Flip Vertical</td><td>Mirror top-bottom</td><td>Reflection effects</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📱 Why Photos Turn Sideways — EXIF Orientation
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          A portrait photo from your phone looks fine on the phone but shows up sideways on a computer or a website. This is common.
          Cameras usually do not rotate the pixels themselves; instead they write a small <strong>orientation flag (EXIF Orientation)</strong> into
          the file that says how the picture should be turned when displayed. Programs that read the flag show it upright, and programs that ignore it show it lying on its side.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Orientation value</th>
                <th className="text-left py-2 px-2">Meaning</th>
                <th className="text-left py-2 px-2">How to fix</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">1</td><td>Normal, no rotation</td><td>Use as is</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">3</td><td>Upside down</td><td>Rotate 180°</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">6</td><td>Needs 90° clockwise</td><td>90° Right</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">8</td><td>Needs 90° counter-clockwise</td><td>90° Left</td></tr>
              <tr><td className="py-2 px-2 font-mono">2 / 4 / 5 / 7</td><td>Includes a mirror flip</td><td>Combine flip and rotation</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          When you rotate and save with this tool, the <strong>pixels themselves are written in the new direction</strong>, so the image no longer depends on the orientation flag.
          It looks the same in every viewer, which stops uploads from flipping around unexpectedly.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🪞 Rotating vs. Flipping
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          The two are easy to mix up. The quickest test is whether <strong>text in the image is still readable</strong>.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium mb-1">Rotate</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Turns the whole image. If you tilt your head, text can still be read. Use it to fix sideways photos and scans.
            </p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium mb-1">Flip</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Mirrors the image left-right or top-bottom. Text appears reversed and cannot be read normally. Use it for selfies and reflection effects.
            </p>
          </div>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          Many front cameras save selfies mirrored. To get the version other people actually see, use <strong>Flip Horizontal</strong>.
          If there is a sign or any writing in the background, the direction where it reads correctly is the true one.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔀 What Happens When You Combine Options
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Rotation and flips can be stacked, and some combinations produce exactly the same result as a single option. Knowing these saves a few clicks.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Combination</th>
                <th className="text-left py-2 px-2">Result</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Flip Horizontal + Flip Vertical</td><td>Same as rotating 180°</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">180° + Flip Horizontal</td><td>Same as Flip Vertical</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">180° + Flip Vertical</td><td>Same as Flip Horizontal</td></tr>
              <tr><td className="py-2 px-2 font-medium">90° + either flip</td><td>Mirrored along a diagonal (used to fix EXIF types 5 and 7)</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🗂️ Common Use Cases
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Submitting documents and receipts</strong> — straighten phone photos of paperwork that upload sideways</li>
          <li><strong>Presentations</strong> — line up whiteboard shots and handwritten notes with your slide layout</li>
          <li><strong>Design assets</strong> — mirror an icon or decoration to create a symmetrical pair</li>
          <li><strong>Product listings</strong> — make photos for an online shop or marketplace face the same way</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Image Rotation Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>EXIF orientation</strong> — fix photos with incorrect camera metadata</li>
          <li><strong>Scanned documents</strong> — correct wrongly oriented scans</li>
          <li><strong>Selfie correction</strong> — <strong>horizontal flip</strong> restores original direction</li>
          <li><strong>Combine operations</strong> — rotation + flip for varied effects</li>
          <li><strong>Preserve original</strong> — preview first, downloads as new file</li>
        </ul>
        <div className="mt-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900 p-4 text-sm">
          <p className="font-semibold text-emerald-900 dark:text-emerald-200 mb-1">💡 Lossless rotation</p>
          <p className="text-emerald-800 dark:text-emerald-300">
            <code className="px-1 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/50 text-xs font-mono">90°</code> /
            <code className="px-1 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/50 text-xs font-mono">180°</code> /
            <code className="px-1 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/50 text-xs font-mono">270°</code> right-angle rotations have <strong>no quality loss</strong>. Saved as PNG.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Limitations and Things to Know
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Re-apply after changes</strong> — if you change the angle or flips after pressing Apply, only the preview updates. Press Apply again to update the result image.</li>
          <li><strong>Metadata is not kept</strong> — the PNG is redrawn on a browser canvas, so EXIF data such as capture date and GPS location is not included. That is good for privacy, but keep the original if you need that information.</li>
          <li><strong>Animated GIFs</strong> — a canvas draws a single frame, so an animated GIF is saved as a still image of its first frame.</li>
          <li><strong>Transparency</strong> — because the output is PNG, transparent areas stay transparent.</li>
          <li><strong>One image at a time</strong> — there is no batch mode. Very large, high-resolution images may process slowly depending on your device memory.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Does rotation reduce image quality?',
            answer: 'Right-angle rotations (90°, 180°, 270°) are processed without quality loss. Results are saved as PNG to maintain high quality.',
          },
          {
            question: 'Can I combine rotation and flip?',
            answer: 'Yes, you can freely combine rotation angles with horizontal/vertical flip. The preview shows the result instantly.',
          },
          {
            question: 'What image formats are supported?',
            answer: 'JPG, PNG, GIF, WebP and most browser-supported image formats can be used. Results are saved as PNG.',
          },
          {
            question: 'Will the PNG output be larger than my original file?',
            answer: 'PNG is lossless, so for photos it can be larger than the original JPEG. If file size matters, convert the rotated image to JPEG or WebP with an image format converter afterwards.',
          },
          {
            question: 'Can I rotate by an arbitrary angle like 45°?',
            answer: 'No. This tool supports rotation in 90° steps plus horizontal and vertical flips. Right-angle rotation keeps the image rectangular without adding empty corners.',
          },
        ]}
      />
    </div>
  );
}
