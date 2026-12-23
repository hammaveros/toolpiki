'use client';

import { useState, useCallback } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { Card } from '@/components/ui/Card';
import { FileUpload } from '@/components/ui/FileUpload';
import { FaqSection } from '@/components/ui/FaqItem';

const MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/pjpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
  'image/bmp': 'bmp',
  'image/x-ms-bmp': 'bmp',
  'image/x-icon': 'ico',
  'image/vnd.microsoft.icon': 'ico',
};

function sniffBase64Extension(base64: string): string {
  const b64 = base64.replace(/\s/g, '');
  if (b64.startsWith('iVBOR')) return 'png';
  if (b64.startsWith('/9j/')) return 'jpg';
  if (b64.startsWith('R0lGOD')) return 'gif';
  // RIFF....WEBP
  if (b64.startsWith('UklGR')) {
    try {
      const head = atob(b64.slice(0, 16));
      if (head.slice(8, 12) === 'WEBP') return 'webp';
    } catch {
      // ignore
    }
  }
  return 'png';
}

function getExtensionFromDataUrl(dataUrl: string): string {
  const match = /^data:([^;,]+)[^,]*,([\s\S]*)$/.exec(dataUrl.trim());
  if (!match) return sniffBase64Extension(dataUrl.trim());
  const mime = match[1].toLowerCase();
  return MIME_EXTENSIONS[mime] ?? sniffBase64Extension(match[2]);
}

export function Base64ImageEn() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [image, setImage] = useState<string | null>(null);
  const [base64Input, setBase64Input] = useState('');
  const [base64Output, setBase64Output] = useState('');
  const [decodedImage, setDecodedImage] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [includePrefix, setIncludePrefix] = useState(true);

  const handleImageUpload = useCallback((file: File) => {
    setError('');
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setImage(dataUrl);

      if (includePrefix) {
        setBase64Output(dataUrl);
      } else {
        setBase64Output(dataUrl.split(',')[1]);
      }
    };
    reader.readAsDataURL(file);
  }, [includePrefix]);

  const handleDecode = () => {
    setError('');
    try {
      let dataUrl = base64Input.trim();

      if (!dataUrl.startsWith('data:')) {
        if (dataUrl.startsWith('/9j/')) {
          dataUrl = `data:image/jpeg;base64,${dataUrl}`;
        } else if (dataUrl.startsWith('iVBOR')) {
          dataUrl = `data:image/png;base64,${dataUrl}`;
        } else if (dataUrl.startsWith('R0lGOD')) {
          dataUrl = `data:image/gif;base64,${dataUrl}`;
        } else if (dataUrl.startsWith('UklGR')) {
          dataUrl = `data:image/webp;base64,${dataUrl}`;
        } else {
          dataUrl = `data:image/png;base64,${dataUrl}`;
        }
      }

      const img = new Image();
      img.onload = () => {
        setDecodedImage(dataUrl);
        setError('');
      };
      img.onerror = () => {
        setError('Invalid image data.');
        setDecodedImage(null);
      };
      img.src = dataUrl;
    } catch {
      setError('Error decoding Base64.');
      setDecodedImage(null);
    }
  };

  const handleDownload = () => {
    if (!decodedImage) return;

    const link = document.createElement('a');
    link.download = `decoded_image.${getExtensionFromDataUrl(decodedImage)}`;
    link.href = decodedImage;
    link.click();
  };

  const formatSize = (str: string): string => {
    const bytes = new Blob([str]).size;
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <Button
          variant={mode === 'encode' ? 'primary' : 'secondary'}
          onClick={() => setMode('encode')}
        >
          Image → Base64
        </Button>
        <Button
          variant={mode === 'decode' ? 'primary' : 'secondary'}
          onClick={() => setMode('decode')}
        >
          Base64 → Image
        </Button>
      </div>

      {mode === 'encode' ? (
        <>
          <FileUpload
            accept="image/*"
            onFileSelect={handleImageUpload}
            label="Upload Image"
            description="Supports JPG, PNG, GIF, WebP"
          />

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={includePrefix}
              onChange={(e) => {
                setIncludePrefix(e.target.checked);
                if (image) {
                  if (e.target.checked) {
                    setBase64Output(image);
                  } else {
                    setBase64Output(image.split(',')[1]);
                  }
                }
              }}
              className="rounded"
            />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Include Data URL prefix (data:image/...)
            </span>
          </label>

          {image && (
            <>
              <Card variant="bordered" className="p-4">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Uploaded Image
                </p>
                <img
                  src={image}
                  alt="Uploaded"
                  className="max-w-full h-auto rounded"
                  style={{ maxHeight: '200px' }}
                />
              </Card>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Base64 Output ({formatSize(base64Output)})
                  </label>
                  <CopyButton text={base64Output} />
                </div>
                <Textarea
                  value={base64Output}
                  readOnly
                  rows={6}
                  className="font-mono text-xs"
                />
              </div>
            </>
          )}
        </>
      ) : (
        <>
          <Textarea
            label="Base64 Input"
            value={base64Input}
            onChange={(e) => setBase64Input(e.target.value)}
            placeholder="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA... or iVBORw0KGgoAAAANSUhEUgAA..."
            rows={6}
            className="font-mono text-xs"
          />

          {error && (
            <p className="text-red-500 text-sm">{error}</p>
          )}

          <div className="flex gap-2">
            <Button onClick={handleDecode}>Convert</Button>
            {decodedImage && (
              <Button variant="secondary" onClick={handleDownload}>
                Download
              </Button>
            )}
            <Button variant="secondary" onClick={() => { setBase64Input(''); setDecodedImage(null); setError(''); }}>
              Clear
            </Button>
          </div>

          {decodedImage && (
            <Card variant="bordered" className="p-4">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Converted Image
              </p>
              <img
                src={decodedImage}
                alt="Decoded"
                className="max-w-full h-auto rounded"
                style={{ maxHeight: '300px' }}
              />
            </Card>
          )}
        </>
      )}

      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Usage Examples
        </h3>
        <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
          <li>• CSS: background-image: url(data:image/png;base64,...);</li>
          <li>• HTML: &lt;img src=&quot;data:image/png;base64,...&quot; /&gt;</li>
          <li>• JSON: Store/transmit images as text</li>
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
          🖼️ What is Base64 Image Converter?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Encode images to text strings or decode Base64 back to images.</strong>{' '}
          <strong>Base64</strong>-encoded images embed directly in <strong>HTML/CSS/JavaScript</strong>, removing external file dependencies.
          Widely used for email templates, single-file HTML distribution, and <strong>API data transmission</strong>.
          All processing happens in your browser — images never leave your device.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use
        </h2>
        <p className="text-sm leading-relaxed mb-2">
          Switch between the two modes with the buttons at the top.
        </p>
        <div className="space-y-3 text-sm leading-relaxed">
          <div>
            <p className="font-semibold text-gray-900 dark:text-white mb-1">Image → Base64 (encode)</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Drop an image file onto the upload area or click it to pick a file.</li>
              <li>A preview of the uploaded image appears, and the Base64 string is generated right away.</li>
              <li>Use the <strong>Include Data URL prefix</strong> checkbox to add or remove the leading <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">data:image/png;base64,</code> part. Toggling it updates the output instantly.</li>
              <li>Check the size shown next to the output (B/KB/MB), then grab the result with the copy button.</li>
            </ol>
          </div>
          <div>
            <p className="font-semibold text-gray-900 dark:text-white mb-1">Base64 → Image (decode)</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Paste a Base64 string into the input box. It works with or without the Data URL prefix.</li>
              <li>Click <strong>Convert</strong>. The tool guesses the format from the leading characters, loads the image, and shows a preview.</li>
              <li>If the image renders correctly, save it with <strong>Download</strong>. Use <strong>Clear</strong> to start over with a new value.</li>
            </ol>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ How Base64 Encoding Works
        </h2>
        <p className="text-sm leading-relaxed mb-2">
          An image file is binary data, so it cannot be dropped as-is into text formats such as HTML, CSS, or JSON.
          Base64 takes the binary input <strong>3 bytes (24 bits) at a time</strong>, splits each group into
          <strong> four 6-bit chunks</strong>, and maps every chunk to one of 64 characters: A-Z, a-z, 0-9, + and /.
          When the last group is shorter than 3 bytes, one or two <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">=</code> padding characters are added at the end.
        </p>
        <p className="text-sm leading-relaxed">
          Because every 3 bytes become 4 characters, the output is roughly 4/3 the size of the original.
          The table below shows approximate sizes calculated from that ratio (prefix not included).
        </p>
        <div className="overflow-x-auto mt-3">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Original</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Base64 (approx.)</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Inline?</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">3KB icon</td><td className="py-2 px-2">4KB</td><td className="py-2 px-2">Good fit</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">30KB banner</td><td className="py-2 px-2">40KB</td><td className="py-2 px-2">Depends on the case</td></tr>
              <tr><td className="py-2 px-2">300KB photo</td><td className="py-2 px-2">400KB</td><td className="py-2 px-2">Keep as external file</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ Real-World Use Cases
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Inline icons in CSS</strong> — put tiny icons straight into a stylesheet to save separate image requests.</li>
          <li><strong>Self-contained reports</strong> — bundle charts or logos into a single HTML file you can share without attachments.</li>
          <li><strong>API request bodies</strong> — many APIs that accept images in a JSON field expect raw Base64 without the prefix.</li>
          <li><strong>Debugging</strong> — when a log line or API response contains a Base64 blob, paste it into decode mode to see what image it actually is.</li>
          <li><strong>Test fixtures</strong> — keep small sample images as string constants in unit tests or mock data.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 Image Format Base64 Signatures
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Format</th>
                <th className="text-left py-2 px-2">MIME Type</th>
                <th className="text-left py-2 px-2">Base64 Start</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">JPEG</td><td>image/jpeg</td><td className="font-mono">/9j/</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">PNG</td><td>image/png</td><td className="font-mono">iVBOR</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">GIF</td><td>image/gif</td><td className="font-mono">R0lGOD</td></tr>
              <tr><td className="py-2 px-2 font-medium">WebP</td><td>image/webp</td><td className="font-mono">UklGR</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Base64 Image Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Best for small images</strong> — icons/logos under <strong>10KB</strong></li>
          <li><strong>Data URL prefix</strong> — <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">data:image/...</code> format required for CSS/HTML</li>
          <li><strong>Size increase</strong> — encoding adds <strong>~33%</strong> to original</li>
          <li><strong>No caching</strong> — inline images <strong>cannot be cached</strong>, repeated downloads</li>
          <li><strong>Email embedding</strong> — useful for direct HTML email insertion</li>
        </ul>
        <div className="mt-4 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 p-4 text-sm">
          <p className="font-semibold text-amber-900 dark:text-amber-200 mb-1">⚠️ Warning</p>
          <p className="text-amber-800 dark:text-amber-300">
            For <strong>large images</strong>, keep them as external files. Inline Base64 skips caching, slowing page loads.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 Limitations to Know
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Detection scope</strong> — input without a prefix is matched against JPEG, PNG, GIF, and WebP signatures only; anything else is assumed to be PNG. For SVG, BMP, or other formats, paste the full Data URL with its prefix.</li>
          <li><strong>What the size means</strong> — the size next to the output is the byte count of the generated string (with or without the prefix), not the original file size.</li>
          <li><strong>No image editing</strong> — the file is encoded exactly as uploaded, with no resizing or compression. Compress the image first if you need a shorter string.</li>
          <li><strong>Not a security measure</strong> — Base64 is an encoding, not encryption. Anyone can turn the string back into the original image.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Does Base64 encoding make images larger?',
            answer: 'Yes, Base64 converts binary to text, increasing size by about 33%. Best suited for small images.',
          },
          {
            question: 'When is the Data URL prefix needed?',
            answer: 'For HTML img src or CSS background-image, you need the data:image/...;base64, prefix. API transmission may use pure Base64.',
          },
          {
            question: 'Can you detect image format from Base64?',
            answer: 'Yes, the starting characters indicate the format. This tool auto-detects signatures like /9j/ (JPEG) and iVBOR (PNG).',
          },
          {
            question: 'Why do I get an "Invalid image data" error?',
            answer: 'Common causes are a truncated string or extra text picked up while copying, such as quotes or a variable name. Remove anything before or after the value and paste the complete string again. It also helps to check that the MIME type in the prefix matches the real format.',
          },
          {
            question: 'How is the downloaded file extension chosen?',
            answer: 'The extension is taken from the Data URL MIME type (image/jpeg, image/webp, image/svg+xml, etc.) and saved as jpg, png, gif, webp, svg, bmp or ico. Without a prefix, the leading bytes are checked to detect PNG, JPEG, GIF or WebP; anything unrecognized is saved as png.',
          },
        ]}
      />
    </div>
  );
}
