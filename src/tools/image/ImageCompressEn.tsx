'use client';

import { useState, useCallback } from 'react';
import imageCompression from 'browser-image-compression';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { FaqSection } from '@/components/ui/FaqItem';

type OutputFormat = 'jpeg' | 'png' | 'webp';

interface ImageItem {
  id: string;
  originalFile: File;
  originalPreview: string;
  compressedBlob: Blob | null;
  compressedPreview: string | null;
  status: 'pending' | 'compressing' | 'done' | 'error';
}

export function ImageCompressEn() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [quality, setQuality] = useState(80);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('jpeg');
  const [maxSize, setMaxSize] = useState('4096');
  const [isCompressing, setIsCompressing] = useState(false);

  const handleFilesUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const newItem: ImageItem = {
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          originalFile: file,
          originalPreview: ev.target?.result as string,
          compressedBlob: null,
          compressedPreview: null,
          status: 'pending',
        };
        setImages((prev) => [...prev, newItem]);
      };
      reader.readAsDataURL(file);
    });

    e.target.value = '';
  }, []);

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const clearAll = () => {
    setImages([]);
  };

  const getMimeType = (format: OutputFormat): string => {
    switch (format) {
      case 'jpeg': return 'image/jpeg';
      case 'png': return 'image/png';
      case 'webp': return 'image/webp';
    }
  };

  const getExtension = (format: OutputFormat): string => {
    switch (format) {
      case 'jpeg': return 'jpg';
      case 'png': return 'png';
      case 'webp': return 'webp';
    }
  };

  const compressAll = async () => {
    if (images.length === 0) return;

    setIsCompressing(true);
    const maxDimension = parseInt(maxSize);

    for (const img of images) {
      if (img.status === 'done') continue;

      setImages((prev) =>
        prev.map((i) => (i.id === img.id ? { ...i, status: 'compressing' } : i))
      );

      try {
        const options = {
          maxSizeMB: 10,
          maxWidthOrHeight: maxDimension,
          useWebWorker: true,
          initialQuality: quality / 100,
          fileType: getMimeType(outputFormat) as 'image/jpeg' | 'image/png' | 'image/webp',
        };

        const compressedBlob = await imageCompression(img.originalFile, options);

        const reader = new FileReader();
        reader.onload = (ev) => {
          setImages((prev) =>
            prev.map((i) =>
              i.id === img.id
                ? {
                    ...i,
                    compressedBlob,
                    compressedPreview: ev.target?.result as string,
                    status: 'done',
                  }
                : i
            )
          );
        };
        reader.readAsDataURL(compressedBlob);
      } catch (error) {
        console.error('Compression failed:', error);
        setImages((prev) =>
          prev.map((i) => (i.id === img.id ? { ...i, status: 'error' } : i))
        );
      }
    }

    setIsCompressing(false);
  };

  const downloadOne = (img: ImageItem) => {
    if (!img.compressedBlob) return;

    const url = URL.createObjectURL(img.compressedBlob);
    const link = document.createElement('a');
    const baseName = img.originalFile.name.replace(/\.[^/.]+$/, '');
    link.download = `${baseName}_compressed.${getExtension(outputFormat)}`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadAll = async () => {
    const completed = images.filter((img) => img.status === 'done' && img.compressedBlob);
    if (completed.length === 0) return;

    if (completed.length === 1) {
      downloadOne(completed[0]);
      return;
    }

    completed.forEach((img, index) => {
      setTimeout(() => downloadOne(img), index * 200);
    });
  };

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const totalOriginal = images.reduce((sum, img) => sum + img.originalFile.size, 0);
  const totalCompressed = images.reduce(
    (sum, img) => sum + (img.compressedBlob?.size || 0),
    0
  );
  const completedCount = images.filter((img) => img.status === 'done').length;

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <Card variant="bordered" className="p-6">
        <label className="block cursor-pointer">
          <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center hover:border-gray-400 dark:hover:border-gray-500 transition-colors">
            <div className="text-4xl mb-2">📁</div>
            <p className="text-gray-600 dark:text-gray-400 mb-1">
              Click or drag files here
            </p>
            <p className="text-sm text-gray-500">
              Supports JPG, PNG, WebP, GIF • Multiple files allowed
            </p>
          </div>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFilesUpload}
            className="hidden"
          />
        </label>
      </Card>

      {images.length > 0 && (
        <>
          {/* Settings */}
          <Card variant="bordered" className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Quality */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Quality: {quality}%
                </label>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full"
                />
                <div className="flex gap-1 mt-2">
                  {[20, 40, 60, 80, 100].map((q) => (
                    <button
                      key={q}
                      onClick={() => setQuality(q)}
                      className={`flex-1 py-1 text-xs rounded ${
                        quality === q
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                      }`}
                    >
                      {q}%
                    </button>
                  ))}
                </div>
              </div>

              {/* Output Format */}
              <Select
                label="Output Format"
                value={outputFormat}
                onChange={(e) => setOutputFormat(e.target.value as OutputFormat)}
                options={[
                  { value: 'jpeg', label: 'JPEG (Best for photos)' },
                  { value: 'png', label: 'PNG (Transparent bg)' },
                  { value: 'webp', label: 'WebP (Web optimized)' },
                ]}
              />

              {/* Max Resolution */}
              <Select
                label="Max Resolution"
                value={maxSize}
                onChange={(e) => setMaxSize(e.target.value)}
                options={[
                  { value: '800', label: '800px (Social media)' },
                  { value: '1200', label: '1200px (Web use)' },
                  { value: '1920', label: '1920px (Full HD)' },
                  { value: '2560', label: '2560px (QHD)' },
                  { value: '4096', label: '4096px (Keep original)' },
                ]}
              />
            </div>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-2 flex-wrap">
            <Button onClick={compressAll} disabled={isCompressing}>
              {isCompressing ? 'Compressing...' : `Compress All (${images.length})`}
            </Button>
            {completedCount > 0 && (
              <Button variant="secondary" onClick={downloadAll}>
                {completedCount === 1 ? 'Download' : `Download All (${completedCount})`}
              </Button>
            )}
            <Button variant="ghost" onClick={clearAll}>
              Clear All
            </Button>
          </div>

          {/* Statistics */}
          {completedCount > 0 && (
            <Card variant="bordered" className="p-4">
              <div className="grid grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Images</p>
                  <p className="font-mono font-medium">{completedCount}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Original Total</p>
                  <p className="font-mono font-medium">{formatSize(totalOriginal)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Compressed</p>
                  <p className="font-mono font-medium">{formatSize(totalCompressed)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Saved</p>
                  <p className="font-mono font-medium text-green-600 dark:text-green-400">
                    {totalOriginal > 0
                      ? `${Math.round((1 - totalCompressed / totalOriginal) * 100)}%`
                      : '-'}
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Image List */}
          <div className="space-y-3">
            {images.map((img) => (
              <Card key={img.id} variant="bordered" className="p-4">
                <div className="flex gap-4">
                  {/* Thumbnail */}
                  <div className="w-20 h-20 flex-shrink-0">
                    <img
                      src={img.originalPreview}
                      alt="Original"
                      className="w-full h-full object-cover rounded"
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate text-sm">
                      {img.originalFile.name}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mt-1">
                      <span>Original: {formatSize(img.originalFile.size)}</span>
                      {img.compressedBlob && (
                        <>
                          <span>→</span>
                          <span className="text-green-600 dark:text-green-400">
                            {formatSize(img.compressedBlob.size)}
                          </span>
                          <span className="text-green-600 dark:text-green-400">
                            (-{Math.round((1 - img.compressedBlob.size / img.originalFile.size) * 100)}%)
                          </span>
                        </>
                      )}
                    </div>
                    <div className="mt-2">
                      {img.status === 'pending' && (
                        <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded">
                          Pending
                        </span>
                      )}
                      {img.status === 'compressing' && (
                        <span className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 rounded">
                          Compressing...
                        </span>
                      )}
                      {img.status === 'done' && (
                        <span className="text-xs px-2 py-1 bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400 rounded">
                          Done
                        </span>
                      )}
                      {img.status === 'error' && (
                        <span className="text-xs px-2 py-1 bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400 rounded">
                          Failed
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 items-start">
                    {img.status === 'done' && (
                      <Button size="sm" variant="secondary" onClick={() => downloadOne(img)}>
                        Download
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => removeImage(img.id)}>
                      Remove
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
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
          📦 What is Image Compressor?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Reduces file size while minimizing visible quality loss.</strong>{' '}
          Methods include <strong>lossy (JPEG)</strong> and <strong>lossless (PNG)</strong>, with modern <strong>WebP</strong> offering the best of both.
          Essential for faster website loading, saving cloud storage, and meeting email/messaging size limits. Supports <strong>batch compression</strong>.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Add images</strong> — Click the upload area and pick one or more files. You can add more later and they will be appended to the list.</li>
          <li><strong>Set the quality</strong> — Use the slider (10-100%) or the 20/40/60/80/100% shortcut buttons. The default is 80%.</li>
          <li><strong>Choose an output format</strong> — JPEG, PNG, or WebP. The result is saved in the selected format even if the original was different.</li>
          <li><strong>Pick a max resolution</strong> — 800px, 1200px, 1920px, 2560px, or 4096px. The longer side is scaled down to that limit while the aspect ratio is preserved.</li>
          <li><strong>Click Compress All</strong> — Images are processed one by one, and each item shows a Pending, Compressing, Done, or Failed status.</li>
          <li><strong>Review and download</strong> — Check the original size, compressed size, and percentage saved for each file plus the overall totals, then download files individually or all at once. Downloaded files get a <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">_compressed</code> suffix.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          Images that are already marked Done are skipped on the next run, so if you want to retry one with different settings, remove it and add it again.
          When downloading several files, they are saved one after another rather than bundled into a ZIP, and your browser may ask for permission to download multiple files.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ How Image Compression Reduces File Size
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          There are two main levers: <strong>reducing the resolution</strong> (fewer pixels) and <strong>encoding the same pixels more efficiently</strong>.
          Many smartphone photos are 4000px or wider. Scaling the longer side down to 1920px cuts the pixel count to roughly a quarter, so there is simply much less data to store.
        </p>
        <p className="text-sm leading-relaxed">
          The quality setting matters most for lossy formats (JPEG and WebP). Lossy compression discards fine color and detail information that the eye tends not to notice.
          Lower quality means smaller files, but you may start to see blurring around edges or blocky artifacts. PNG is lossless, so changing the quality value usually has a smaller effect
          than it does with JPEG or WebP. Saving a detailed photo as PNG often produces a larger file than the original JPEG.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📌 Common Use Cases
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Scenario</th>
                <th className="text-left py-2 px-2">Suggested starting settings</th>
                <th className="text-left py-2 px-2">Why</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">Blog posts and product pages</td><td className="py-2 px-2">WebP, 75-80%, 1200-1920px</td><td className="py-2 px-2">Balances page speed and visual quality</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">Email and chat attachments</td><td className="py-2 px-2">JPEG, 70-80%, 1920px</td><td className="py-2 px-2">Widest compatibility on the receiving side</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">Profile pictures and thumbnails</td><td className="py-2 px-2">JPEG or WebP, 60-80%, 800px</td><td className="py-2 px-2">Displayed small, so high resolution is wasted</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">Logos, icons, transparent graphics</td><td className="py-2 px-2">PNG or WebP</td><td className="py-2 px-2">Keeps transparent areas intact</td></tr>
              <tr><td className="py-2 px-2">Forms with upload size limits</td><td className="py-2 px-2">JPEG, 60-80%, 1200-1920px</td><td className="py-2 px-2">Lower step by step while checking text stays legible</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          These are general starting points only. Results depend on the image content, so always check the output before using it.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Limitations and Things to Watch
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Transparency</strong> — JPEG does not support transparency, so converting a transparent PNG to JPEG will not keep the transparent areas. Use PNG or WebP if you need them.</li>
          <li><strong>Already-compressed files</strong> — Images that were compressed before (for example, photos received through a messaging app) have little room left, so savings may be small.</li>
          <li><strong>Repeated compression</strong> — Quality loss accumulates each time you re-save with lossy compression. Start from the original file whenever possible.</li>
          <li><strong>No upscaling</strong> — The max resolution is only an upper limit. Images smaller than the limit are not enlarged.</li>
          <li><strong>Device performance</strong> — Everything runs in your browser, so very large batches of high-resolution images may take a while on low-end devices.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 Image Optimization and Page Speed
        </h2>
        <p className="text-sm leading-relaxed">
          Google uses <strong>Core Web Vitals</strong> as part of its page experience signals. One of them, <strong>LCP (Largest Contentful Paint)</strong>, measures how long it takes
          for the largest visible element to render, and on many pages that element is an image. An LCP of 2.5 seconds or less is rated &quot;good.&quot;
          Smaller, properly sized images download faster and can help improve LCP. If PageSpeed Insights suggests serving images in next-gen formats, converting to WebP is one way to address it.
        </p>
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
                <th className="text-left py-2 px-2">Features</th>
                <th className="text-left py-2 px-2">Best For</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">JPEG</td><td>Lossy, high compression</td><td>Photos, complex images</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">PNG</td><td>Lossless, transparency</td><td>Logos, icons, screenshots</td></tr>
              <tr><td className="py-2 px-2 font-mono">WebP</td><td>Efficient, transparency/anim</td><td>Web optimization (recommended)</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Quality Settings Guide
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>80-100%</strong> — high quality, print or important photos</li>
          <li><strong>60-80%</strong> — <strong>optimal for websites</strong> (quality/size balance)</li>
          <li><strong>40-60%</strong> — social media uploads, previews</li>
          <li><strong>20-40%</strong> — maximum compression, noticeable loss</li>
        </ul>
        <div className="mt-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900 p-4 text-sm">
          <p className="font-semibold text-emerald-900 dark:text-emerald-200 mb-1">💡 Compression tip</p>
          <p className="text-emerald-800 dark:text-emerald-300">
            Not sure? Try <strong>WebP at 75%</strong>. Best <strong>quality/size balance</strong> for most web photos.
          </p>
        </div>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Does compression modify my original image?',
            answer: 'No, your original file remains unchanged. A new compressed file is downloaded separately, and all processing happens in your browser without server uploads.',
          },
          {
            question: 'Should I choose JPEG or WebP?',
            answer: 'WebP provides 25-35% smaller files than JPEG at the same quality. Recommended for web use as modern browsers support it. Choose JPEG if compatibility with older software is needed.',
          },
          {
            question: 'Why is there a max resolution setting?',
            answer: 'High-resolution images (4000px+) are unnecessarily large for web use. Limiting to 1920px (Full HD) significantly reduces file size with no visible quality difference.',
          },
          {
            question: 'Can I compress animated GIFs?',
            answer: 'You can upload a GIF, but the result is saved as a still JPEG, PNG, or WebP image, so the animation is not preserved. For animated files, a dedicated GIF tool is a better choice.',
          },
          {
            question: 'What happens to photo metadata (EXIF)?',
            answer: 'Because the image is re-encoded, metadata such as camera model or location is generally not carried over to the output file. If privacy matters, it is still worth checking the file properties of the result.',
          },
        ]}
      />
    </div>
  );
}
