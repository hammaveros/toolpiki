'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FileUpload } from '@/components/ui/FileUpload';
import { FaqSection } from '@/components/ui/FaqItem';

export function VideoGifConverterEn() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [resultSize, setResultSize] = useState(0);

  // Video to GIF options
  const [fps, setFps] = useState(10);
  const [width, setWidth] = useState(320);
  const [startTime, setStartTime] = useState(0);
  const [duration, setDuration] = useState(3);
  const [videoDuration, setVideoDuration] = useState(0);
  const [quality, setQuality] = useState(10);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gifRef = useRef<any>(null);

  // Load GIF.js dynamically (client-side only)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      import('gif.js').then((GIF) => {
        gifRef.current = GIF.default || GIF;
      });
    }
  }, []);

  const handleFileUpload = useCallback((uploadedFile: File) => {
    setFile(uploadedFile);
    setResult(null);
    setError(null);
    setProgress(0);
    setResultSize(0);

    const url = URL.createObjectURL(uploadedFile);
    setPreview(url);

    if (uploadedFile.type.startsWith('video/')) {
      const video = document.createElement('video');
      video.src = url;
      video.onloadedmetadata = () => {
        setVideoDuration(video.duration);
        setDuration(Math.min(3, video.duration));
      };
    }
  }, []);

  const convertVideoToGif = async () => {
    if (!file || !videoRef.current || !canvasRef.current || !gifRef.current) {
      setError('GIF library is loading. Please try again in a moment.');
      return;
    }

    setIsConverting(true);
    setError(null);
    setProgress(0);
    setResult(null);

    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context not available');

      // Wait for video to be ready
      await new Promise<void>((resolve) => {
        if (video.readyState >= 2) {
          resolve();
        } else {
          video.onloadeddata = () => resolve();
        }
      });

      // Calculate dimensions
      const aspectRatio = video.videoHeight / video.videoWidth;
      const height = Math.round(width * aspectRatio);
      canvas.width = width;
      canvas.height = height;

      // Create GIF encoder
      const GIF = gifRef.current;
      const gif = new GIF({
        workers: 2,
        quality: quality,
        width: width,
        height: height,
        workerScript: '/gif.worker.js',
      });

      const frameInterval = 1 / fps;
      const totalFrames = Math.min(Math.floor(duration * fps), 60);
      const delay = Math.round(1000 / fps);

      // Extract frames
      for (let i = 0; i < totalFrames; i++) {
        const currentTime = startTime + (i * frameInterval);
        if (currentTime > video.duration) break;

        video.currentTime = currentTime;

        await new Promise<void>((resolve) => {
          const onSeeked = () => {
            video.removeEventListener('seeked', onSeeked);
            resolve();
          };
          video.addEventListener('seeked', onSeeked);
        });

        ctx.drawImage(video, 0, 0, width, height);
        gif.addFrame(ctx, { copy: true, delay });
        setProgress(Math.round(((i + 1) / totalFrames) * 50));
      }

      // Render GIF
      gif.on('progress', (p: number) => {
        setProgress(50 + Math.round(p * 50));
      });

      gif.on('finished', (blob: Blob) => {
        const url = URL.createObjectURL(blob);
        setResult(url);
        setResultSize(blob.size);
        setIsConverting(false);
        setProgress(100);
      });

      gif.render();

    } catch (err) {
      setError('Conversion error: ' + (err instanceof Error ? err.message : 'Unknown error'));
      setIsConverting(false);
    }
  };

  const handleConvert = () => {
    convertVideoToGif();
  };

  const handleDownload = () => {
    if (!result) return;

    const link = document.createElement('a');
    const fileName = file?.name.replace(/\.[^/.]+$/, '') || 'converted';
    link.download = `${fileName}.gif`;
    link.href = result;
    link.click();
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <div className="space-y-2">
      <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
        MP4 → GIF Converter
      </h2>

      {/* File Upload */}
      <FileUpload
        accept="video/mp4,video/webm,video/quicktime"
        onFileSelect={handleFileUpload}
        label="Upload Video"
        description="Supports MP4, WebM files (short videos recommended)"
      />

      {/* Video Preview & Options */}
      {preview && file && (
        <>
          <Card variant="bordered" className="p-4">
            <video
              ref={videoRef}
              src={preview}
              controls
              className="w-full max-h-64 rounded mb-4"
              crossOrigin="anonymous"
            />

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Start Time: {formatTime(startTime)} / {formatTime(videoDuration)}
                </label>
                <input
                  type="range"
                  min="0"
                  max={Math.max(0, videoDuration - duration)}
                  step="0.1"
                  value={startTime}
                  onChange={(e) => setStartTime(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Duration: {duration}s (max {Math.min(5, videoDuration).toFixed(1)}s)
                </label>
                <input
                  type="range"
                  min="0.5"
                  max={Math.min(5, videoDuration - startTime)}
                  step="0.5"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    FPS: {fps}
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="15"
                    value={fps}
                    onChange={(e) => setFps(Number(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Width: {width}px
                  </label>
                  <input
                    type="range"
                    min="160"
                    max="480"
                    step="40"
                    value={width}
                    onChange={(e) => setWidth(Number(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Quality: {quality}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="20"
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>

              <p className="text-xs text-gray-500">
                Estimated frames: {Math.min(Math.floor(duration * fps), 60)} | Lower quality = faster & smaller
              </p>
            </div>
          </Card>

          {/* Progress */}
          {isConverting && (
            <Card variant="bordered" className="p-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{progress < 50 ? 'Extracting frames...' : 'Creating GIF...'}</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button onClick={handleConvert} disabled={isConverting}>
              {isConverting ? 'Creating GIF...' : 'Create GIF'}
            </Button>
            {result && (
              <Button variant="secondary" onClick={handleDownload}>
                Download ({formatSize(resultSize)})
              </Button>
            )}
          </div>
        </>
      )}

      {/* Result Preview */}
      {result && (
        <Card variant="bordered" className="p-4">
          <p className="text-sm font-medium mb-3">Generated GIF</p>
          <img
            src={result}
            alt="Generated GIF"
            className="max-w-full max-h-64 mx-auto rounded"
          />
        </Card>
      )}

      {/* Error */}
      {error && (
        <Card variant="bordered" className="p-4 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
        </Card>
      )}

      {/* Hidden Canvas */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Info */}
      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Tips
        </h3>
        <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
          <li>• Works best with short videos (under 3 seconds)</li>
          <li>• Lower FPS and width = smaller file size</li>
          <li>• Quality 1 = best, 20 = fastest (smaller file)</li>
          <li>• GIFs are limited to 256 colors, complex videos may lose quality</li>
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
          🎬 What is Video to GIF Converter?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Transforms video files into animated GIFs online.</strong>{' '}
          Perfect for sharing short clips on <strong>social media, messaging apps, blogs, and emails</strong>.
          Fine-tune <strong>start time, duration, resolution, FPS, and quality</strong> to get exactly what you need.
          All processing happens in your browser — no server uploads, complete privacy.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Upload a video</strong> — pick an MP4 or WebM file. MOV (QuickTime) files can be selected too, but they only convert if your browser can play the codec inside them.</li>
          <li><strong>Find your clip</strong> — use the preview player to locate the moment you want, then set the <strong>Start Time</strong> slider (0.1-second steps).</li>
          <li><strong>Set the duration</strong> — choose anywhere from 0.5 to 5 seconds in 0.5-second steps. The <strong>Estimated frames</strong> line updates as you go.</li>
          <li><strong>Adjust FPS, width, and quality</strong> — FPS ranges from 5 to 15, width from 160 to 480px (40px steps), and quality from 1 to 20. Height is calculated automatically to keep the original aspect ratio.</li>
          <li><strong>Click Create GIF</strong> — the first half of the progress bar is frame extraction, the second half is GIF encoding.</li>
          <li><strong>Review and download</strong> — check the preview, then download. The file keeps your original file name with a .gif extension, and the button shows the final file size.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ How the Conversion Works
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          The tool builds the GIF using only standard browser features, with no software to install. Under the hood it runs three steps:
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Frame capture</strong> — starting at your chosen time, the video is stepped forward every 1/FPS seconds and each frame is drawn onto a canvas at the width you selected.</li>
          <li><strong>Color reduction (quantization)</strong> — every frame is reduced to a palette of at most 256 colors, the maximum the GIF format allows. The <strong>Quality</strong> value is the pixel sampling interval used during this analysis: lower numbers sample more pixels, giving more accurate colors at the cost of speed.</li>
          <li><strong>Encoding</strong> — frames are assembled into one animated GIF with a delay of roughly 1000 / FPS milliseconds between them. Encoding runs in web workers, so the page stays responsive while it works.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          Because your video never leaves your device, this is a reasonable option for personal footage or screen recordings of work you would rather not upload to a third-party server.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 Settings Guide
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Setting</th>
                <th className="text-left py-2 px-2">Recommended</th>
                <th className="text-left py-2 px-2">Effect</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Duration</td><td>1-3 seconds</td><td>Shorter = smaller file</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">FPS</td><td>10-15</td><td>Lower = smaller file</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Width</td><td>320px</td><td>Good for social media</td></tr>
              <tr><td className="py-2 px-2 font-medium">Quality</td><td>10</td><td>1 (best) to 20 (fastest)</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📦 How Settings Affect File Size
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          GIF size is driven mainly by <strong>number of frames × pixels per frame</strong>. Cutting duration, FPS, or width each helps, and cutting two of them together shrinks the file multiplicatively. The figures below are rough estimates only.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Settings</th>
                <th className="text-left py-2 px-2">Frames</th>
                <th className="text-left py-2 px-2">Typical size</th>
                <th className="text-left py-2 px-2">Good for</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">2s · 10fps · 240px</td><td>20</td><td>~0.5-1MB</td><td>Chat apps, reactions</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">3s · 12fps · 320px</td><td>36</td><td>~2-4MB</td><td>Blogs, social posts</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">3s · 15fps · 480px</td><td>45</td><td>~5-10MB</td><td>Watch upload limits</td></tr>
              <tr><td className="py-1.5 px-2 font-mono">4s · 15fps · 480px</td><td>60 (max)</td><td>Often 10MB+</td><td>Consider video instead</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          Content matters as much as settings. A <strong>static background</strong> compresses well because little changes between frames, while <strong>camera shake, pans, or scene cuts</strong> make every frame look like a brand-new image and can multiply the size. Picking a steady section of your video is often the easiest way to get a lighter GIF.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎨 Why GIFs Can Look Grainy
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          GIF dates back to 1987 and stores <strong>at most 256 colors per frame</strong>. Squeezing millions of video colors into that palette causes a few predictable artifacts:
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Banding</strong> — smooth gradients such as skies or sunsets turn into visible stripes.</li>
          <li><strong>Dithering noise</strong> — missing colors are imitated with patterns of dots, which can shimmer when the image moves.</li>
          <li><strong>Blotchy skin tones</strong> — subtle color differences in faces run out of palette entries.</li>
          <li><strong>Crushed shadows</strong> — dark scenes lose detail near black.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          Scenes with <strong>flat colors and clear motion</strong>, like screen recordings or simple animations, convert best.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 GIF Conversion Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Reduce file size</strong> — lower <strong>duration/FPS/width</strong> for much smaller files</li>
          <li><strong>256 color limit</strong> — GIFs support only <strong>256 colors</strong>, simpler videos work better</li>
          <li><strong>Loop effect</strong> — choose clips where start and end connect naturally</li>
          <li><strong>Reaction GIFs</strong> — pick short, impactful moments</li>
          <li><strong>Size limits</strong> — most platforms prefer <strong>under 15MB</strong>, Twitter <strong>under 5MB</strong></li>
        </ul>
        <div className="mt-4 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 p-4 text-sm">
          <p className="font-semibold text-amber-900 dark:text-amber-200 mb-1">⚠️ Size warning</p>
          <p className="text-amber-800 dark:text-amber-300">
            <code className="px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/50 text-xs font-mono">3s × 15fps × 480px</code> usually hits <strong>5-10MB</strong>.
            For larger clips, <strong>MP4 is more efficient</strong> than GIF.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎯 Common Use Cases
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Documentation and READMEs</strong> — a short screen recording of a click or menu change shows the behavior inline, right where readers need it.</li>
          <li><strong>Bug reports</strong> — attach a 3-4 second GIF of the reproduction steps; it plays directly in most issue trackers and chat tools without a video player.</li>
          <li><strong>Blogs and forums</strong> — GIFs embed like ordinary images, even on platforms where video attachments are awkward or unsupported.</li>
          <li><strong>Reaction GIFs</strong> — trim a 1-2 second expression or gesture from your own footage into a looping clip.</li>
          <li><strong>Design and product previews</strong> — show an animation or UI transition in emails or slide decks where embedded video may not play.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Limitations to Know
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>60-frame cap</strong> — if duration × FPS exceeds 60, only the first 60 frames are used. At 5 seconds and 15 FPS, you get roughly the first 4 seconds. To capture a full 5 seconds, set FPS to 12 or lower.</li>
          <li><strong>No audio</strong> — the GIF format has no sound track, so audio is always dropped.</li>
          <li><strong>480px maximum width</strong> — a deliberate limit to keep file size and processing time manageable.</li>
          <li><strong>Depends on browser codecs</strong> — videos your browser cannot play (some HEVC or MOV files, for example) may not preview or convert. Re-exporting as H.264 MP4 usually fixes this.</li>
          <li><strong>Device performance</strong> — since everything runs locally, older phones and low-end laptops will convert more slowly.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'The GIF file is too large. How do I reduce it?',
            answer: 'Shorten duration (under 2s), lower FPS (under 10), and reduce width (under 320px) to significantly decrease file size.',
          },
          {
            question: 'Why does my GIF look low quality?',
            answer: 'GIFs are limited to 256 colors, so videos with many colors may lose quality. Simpler scenes or animations produce better results.',
          },
          {
            question: 'Conversion takes too long.',
            answer: 'More frames (duration × FPS) and higher resolution increase processing time. Set quality closer to 20 for faster conversion.',
          },
          {
            question: 'Is my video uploaded to a server?',
            answer: 'No. Conversion happens entirely inside your browser and the video is never sent anywhere. Very large source files can still be slow because they use your device memory.',
          },
          {
            question: 'When should I share a video instead of a GIF?',
            answer: 'When the clip is longer than a few seconds or image quality matters. The same scene as an MP4 is usually sharper and much smaller, and many platforms autoplay short muted videos much like GIFs.',
          },
        ]}
      />
    </div>
  );
}
