'use client';

import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FileUpload } from '@/components/ui/FileUpload';
import { FaqSection } from '@/components/ui/FaqItem';

const FAVICON_SIZES = [16, 32, 48, 64, 128, 180, 192, 512];

interface GeneratedFavicon {
  size: number;
  dataUrl: string;
}

export function FaviconGeneratorEn() {
  const [image, setImage] = useState<string | null>(null);
  const [favicons, setFavicons] = useState<GeneratedFavicon[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleImageUpload = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setImage(e.target?.result as string);
      setFavicons([]);
    };
    reader.readAsDataURL(file);
  }, []);

  const generateFavicons = () => {
    if (!image || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      const generated: GeneratedFavicon[] = [];

      FAVICON_SIZES.forEach((size) => {
        canvas.width = size;
        canvas.height = size;

        const scale = Math.max(size / img.width, size / img.height);
        const scaledWidth = img.width * scale;
        const scaledHeight = img.height * scale;
        const x = (size - scaledWidth) / 2;
        const y = (size - scaledHeight) / 2;

        ctx.clearRect(0, 0, size, size);
        ctx.drawImage(img, x, y, scaledWidth, scaledHeight);

        generated.push({
          size,
          dataUrl: canvas.toDataURL('image/png'),
        });
      });

      setFavicons(generated);
    };
    img.src = image;
  };

  const downloadFavicon = (favicon: GeneratedFavicon) => {
    const link = document.createElement('a');
    link.download = `favicon-${favicon.size}x${favicon.size}.png`;
    link.href = favicon.dataUrl;
    link.click();
  };

  const downloadAll = () => {
    favicons.forEach((favicon, index) => {
      setTimeout(() => {
        downloadFavicon(favicon);
      }, index * 200);
    });
  };

  const generateHtmlCode = (): string => {
    return `<!-- Basic favicon -->
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">

<!-- Apple Touch Icon -->
<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">

<!-- Android Chrome -->
<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192x192.png">
<link rel="icon" type="image/png" sizes="512x512" href="/favicon-512x512.png">

<!-- MS Tile -->
<meta name="msapplication-TileImage" content="/favicon-128x128.png">`;
  };

  return (
    <div className="space-y-2">
      <FileUpload
        accept="image/*"
        onFileSelect={handleImageUpload}
        label="Upload Image"
        description="Square image recommended (512x512 or larger)"
      />

      {image && (
        <>
          <Card variant="bordered" className="p-4">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Original Image
            </p>
            <img
              src={image}
              alt="Original"
              className="max-w-32 h-auto rounded"
            />
          </Card>

          <div className="flex gap-2">
            <Button onClick={generateFavicons}>Generate Favicons</Button>
            {favicons.length > 0 && (
              <Button variant="secondary" onClick={downloadAll}>
                Download All
              </Button>
            )}
          </div>

          {favicons.length > 0 && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-4">
                {favicons.map((favicon) => (
                  <Card
                    key={favicon.size}
                    variant="bordered"
                    className="p-2 text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800"
                    onClick={() => downloadFavicon(favicon)}
                  >
                    <div className="flex justify-center mb-2">
                      <img
                        src={favicon.dataUrl}
                        alt={`${favicon.size}x${favicon.size}`}
                        style={{
                          width: Math.min(favicon.size, 64),
                          height: Math.min(favicon.size, 64),
                          imageRendering: favicon.size < 32 ? 'pixelated' : 'auto',
                        }}
                        className="rounded"
                      />
                    </div>
                    <p className="text-xs text-gray-500">
                      {favicon.size}x{favicon.size}
                    </p>
                  </Card>
                ))}
              </div>

              <Card variant="bordered" className="p-4">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  HTML Code
                </p>
                <pre className="text-xs bg-gray-50 dark:bg-gray-800 p-3 rounded overflow-x-auto">
                  {generateHtmlCode()}
                </pre>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-2"
                  onClick={() => navigator.clipboard.writeText(generateHtmlCode())}
                >
                  Copy Code
                </Button>
              </Card>

              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Size Guide
                </h3>
                <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                  <li><strong>16x16:</strong> Browser tab</li>
                  <li><strong>32x32:</strong> Browser tab (high-res)</li>
                  <li><strong>48x48:</strong> Windows site icon</li>
                  <li><strong>64x64:</strong> Windows desktop shortcut</li>
                  <li><strong>128x128:</strong> Chrome Web Store</li>
                  <li><strong>180x180:</strong> Apple Touch Icon (iOS)</li>
                  <li><strong>192x192:</strong> Android Chrome</li>
                  <li><strong>512x512:</strong> PWA splash screen</li>
                </ul>
              </div>
            </>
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
          ⭐ What is Favicon Generator?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Creates website favicons in all required sizes from a single source image.</strong>{' '}
          Upload once and auto-generate icons for <strong>browser tabs, bookmarks, iOS/Android home screens, and PWA splash screens</strong>.
          Download icons individually or all at once, with ready-to-use <strong>HTML code</strong> included.
        </p>
        <p className="text-sm leading-relaxed mt-3">
          The word favicon is short for &quot;favorite icon&quot;. It originally meant the tiny image shown next to a page in a
          bookmarks list, but today it appears in browser tabs, history, bookmarks, mobile home screen shortcuts, and next to
          your site name in search results. When someone has a dozen tabs open, the favicon is often the only thing that tells
          them which tab is yours, so a clear icon is a small detail that has a real effect on recognition.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Upload an image</strong> — pick your logo or symbol. A square image of 512x512 or larger gives the cleanest result.</li>
          <li><strong>Click Generate Favicons</strong> — eight PNG files are created at once: 16, 32, 48, 64, 128, 180, 192, and 512 pixels.</li>
          <li><strong>Check the previews</strong> — look closely at 16x16 and 32x32 to make sure the design is still readable.</li>
          <li><strong>Download</strong> — click any size card to save that single file, or use Download All to save all eight one after another. Some browsers will ask you to allow multiple downloads.</li>
          <li><strong>Copy the HTML</strong> — press Copy Code and paste the link tags into the head section of your pages.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ✂️ What Happens to Non-Square Images?
        </h2>
        <p className="text-sm leading-relaxed">
          Every favicon size is square. If you upload a wide or tall image, the tool keeps the original aspect ratio, scales the
          image until the shorter side fills the square, and then <strong>crops from the center</strong>. This means a wide wordmark
          logo will lose the letters on its left and right edges. If you want the whole logo visible, add padding in an image editor
          to make it square before uploading. Transparent PNG sources keep their transparency, and every output is saved as PNG.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 Favicon Size Guide
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Size</th>
                <th className="text-left py-2 px-2">Purpose</th>
                <th className="text-left py-2 px-2">Required</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">16x16</td><td>Browser tab (standard)</td><td>Essential</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">32x32</td><td>Browser tab (high-res)</td><td>Essential</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">180x180</td><td>Apple Touch Icon (iOS)</td><td>Recommended</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">192x192</td><td>Android Chrome</td><td>Recommended</td></tr>
              <tr><td className="py-2 px-2 font-medium">512x512</td><td>PWA splash screen</td><td>PWA Required</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          The tool also outputs 48x48, 64x64, and 128x128. These are handy for Windows shortcuts, browser extension listings,
          and search results: Google requires a square favicon and recommends one larger than 48x48 pixels.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧩 Adding Favicons to Your HTML
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Upload the files to your site, then add link tags inside{' '}
          <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'<head>'}</code>.
          The browser picks the size that best fits each context, so listing several sizes is normal.
        </p>
        <pre className="p-3 rounded bg-gray-900 text-gray-100 text-xs font-mono overflow-x-auto">
{`<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">`}
        </pre>
        <p className="text-sm leading-relaxed mt-3">
          The downloaded files are named with their size, such as{' '}
          <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">favicon-192x192.png</code>.
          If you rename them, update each href to match. To make a site installable as a PWA, you also need a web app manifest
          that lists the 192x192 and 512x512 icons; this tool does not create the manifest file itself.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔁 When the Old Favicon Will Not Go Away
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Browsers cache favicons aggressively. If you replaced the file but still see the old icon, it is usually a cache issue
          rather than a code issue. Try these steps in order:
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Hard refresh</strong> — <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">Ctrl+Shift+R</code> (or <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">Cmd+Shift+R</code> on Mac).</li>
          <li><strong>Open the icon URL directly</strong> — confirm the new file is actually deployed.</li>
          <li><strong>Add a version query</strong> — for example <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">favicon-32x32.png?v=2</code> so the browser treats it as a new file.</li>
          <li><strong>Use a private window</strong> — it starts with an empty cache.</li>
          <li><strong>Purge your CDN</strong> — edge servers may still hold the old file after a deploy.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Tips for Great Favicons
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Square source</strong> — use <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">512x512</code> or larger</li>
          <li><strong>Simple design</strong> — recognizable at small sizes</li>
          <li><strong>Transparent background</strong> — <strong>PNG</strong> supports transparency</li>
          <li><strong>Brand colors</strong> — use core logo colors for recognition</li>
          <li><strong>Test small</strong> — make sure it works at <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">16x16</code></li>
        </ul>
        <div className="mt-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900 p-4 text-sm">
          <p className="font-semibold text-emerald-900 dark:text-emerald-200 mb-1">💡 Design tip</p>
          <p className="text-emerald-800 dark:text-emerald-300">
            <strong>Use a symbol, not text</strong>. Letters disappear at <code className="px-1 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/50 text-xs font-mono">16x16</code>,
            but simple shapes or a single initial stay legible.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Limitations to Know
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>PNG output only</strong> — the tool does not create .ico, SVG, or manifest files.</li>
          <li><strong>Small sources get blurry</strong> — generating 512x512 from a 200px image means upscaling, which softens edges.</li>
          <li><strong>iOS home screen icons</strong> — iOS may fill transparent areas of an apple-touch-icon with a solid color, so a 180x180 image with its own background is the safer choice.</li>
          <li><strong>Android maskable icons</strong> — some launchers crop icons into circles or other shapes. No extra safe-zone padding is added here, so give edge-to-edge logos some margin first.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'What size should the source image be?',
            answer: 'Use a square image at least 512x512 pixels. Scaling down from larger images maintains better quality.',
          },
          {
            question: 'Where do I place the generated favicons?',
            answer: 'Usually in your website root directory. Add the provided HTML code inside your <head> tag.',
          },
          {
            question: 'Do I still need an ICO file?',
            answer: 'Modern browsers support PNG favicons well. ICO files are only needed for legacy IE compatibility.',
          },
          {
            question: 'My icon is hard to see in dark mode. What can I do?',
            answer: 'A dark logo on a transparent background disappears on dark browser tabs. Add a solid brand-colored background or a light outline so the icon stays visible in both light and dark themes.',
          },
          {
            question: 'Is my image uploaded to a server?',
            answer: 'No. Resizing is done with the Canvas API in your browser, and the image never leaves your device, so unreleased logos are safe to use.',
          },
        ]}
      />
    </div>
  );
}
