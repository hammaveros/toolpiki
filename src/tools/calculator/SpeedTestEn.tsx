'use client';

import { useState, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils/cn';
import { FaqSection } from '@/components/ui/FaqItem';

type TestState = 'idle' | 'testing' | 'complete';
type TestPhase = 'download' | 'upload' | 'ping';

interface TestResult {
  download: number; // Mbps
  upload: number; // Mbps
  ping: number; // ms
  jitter: number; // ms
}

const TEST_DOWNLOAD_URL = 'https://speed.cloudflare.com/__down?bytes=';
const TEST_UPLOAD_URL = 'https://speed.cloudflare.com/__up';

export function SpeedTestEn() {
  const [state, setState] = useState<TestState>('idle');
  const [phase, setPhase] = useState<TestPhase>('ping');
  const [progress, setProgress] = useState(0);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [result, setResult] = useState<TestResult | null>(null);
  const [history, setHistory] = useState<TestResult[]>([]);
  const abortControllerRef = useRef<AbortController | null>(null);

  const testPing = useCallback(async (): Promise<{ ping: number; jitter: number }> => {
    const pings: number[] = [];
    const testCount = 5;

    for (let i = 0; i < testCount; i++) {
      const start = performance.now();
      try {
        await fetch(`${TEST_DOWNLOAD_URL}1`, {
          cache: 'no-store',
          signal: abortControllerRef.current?.signal,
        });
        const end = performance.now();
        pings.push(end - start);
      } catch {
        // Ignore errors
      }
      setProgress((i + 1) / testCount * 30);
    }

    if (pings.length === 0) return { ping: 0, jitter: 0 };

    const avgPing = pings.reduce((a, b) => a + b, 0) / pings.length;
    const jitter = pings.length > 1
      ? Math.sqrt(pings.map(p => Math.pow(p - avgPing, 2)).reduce((a, b) => a + b, 0) / pings.length)
      : 0;

    return { ping: Math.round(avgPing), jitter: Math.round(jitter) };
  }, []);

  const downloadChunk = useCallback(async (size: number): Promise<{ bytes: number; time: number }> => {
    const start = performance.now();
    try {
      const response = await fetch(`${TEST_DOWNLOAD_URL}${size}&_=${Date.now()}${Math.random()}`, {
        cache: 'no-store',
        signal: abortControllerRef.current?.signal,
      });
      const blob = await response.blob();
      const end = performance.now();
      return { bytes: blob.size, time: (end - start) / 1000 };
    } catch {
      return { bytes: 0, time: 0 };
    }
  }, []);

  const testDownload = useCallback(async (): Promise<number> => {
    // Warm-up (establish TCP, pass slow start)
    await Promise.all([downloadChunk(100000), downloadChunk(100000)]);
    setProgress(35);

    // Main test: 4 parallel connections × 3 rounds
    const rounds = [10000000, 10000000, 25000000];
    const samples: number[] = [];

    for (let r = 0; r < rounds.length; r++) {
      const size = rounds[r];
      const results = await Promise.all(
        Array.from({ length: 4 }, () => downloadChunk(size))
      );
      const valid = results.filter(x => x.time > 0);
      if (valid.length > 0) {
        const totalBytes = valid.reduce((s, x) => s + x.bytes, 0);
        const maxTime = Math.max(...valid.map(x => x.time));
        const mbps = (totalBytes * 8) / (maxTime * 1000000);
        samples.push(mbps);
        setCurrentSpeed(mbps);
      }
      setProgress(35 + ((r + 1) / rounds.length * 30));
    }

    if (samples.length === 0) return 0;
    samples.sort((a, b) => a - b);
    const trimmed = samples.length > 1 ? samples.slice(1) : samples;
    return trimmed.reduce((a, b) => a + b, 0) / trimmed.length;
  }, [downloadChunk]);

  const uploadChunk = useCallback(async (size: number): Promise<{ bytes: number; time: number }> => {
    const data = new Blob([new ArrayBuffer(size)]);
    const start = performance.now();
    try {
      await fetch(TEST_UPLOAD_URL, {
        method: 'POST',
        body: data,
        signal: abortControllerRef.current?.signal,
      });
      const end = performance.now();
      return { bytes: size, time: (end - start) / 1000 };
    } catch {
      return { bytes: 0, time: 0 };
    }
  }, []);

  const testUpload = useCallback(async (): Promise<number> => {
    await Promise.all([uploadChunk(100000), uploadChunk(100000)]);
    setProgress(70);

    const rounds = [2000000, 5000000, 5000000];
    const samples: number[] = [];

    for (let r = 0; r < rounds.length; r++) {
      const size = rounds[r];
      const results = await Promise.all(
        Array.from({ length: 3 }, () => uploadChunk(size))
      );
      const valid = results.filter(x => x.time > 0);
      if (valid.length > 0) {
        const totalBytes = valid.reduce((s, x) => s + x.bytes, 0);
        const maxTime = Math.max(...valid.map(x => x.time));
        const mbps = (totalBytes * 8) / (maxTime * 1000000);
        samples.push(mbps);
        setCurrentSpeed(mbps);
      }
      setProgress(70 + ((r + 1) / rounds.length * 30));
    }

    if (samples.length === 0) return 0;
    samples.sort((a, b) => a - b);
    const trimmed = samples.length > 1 ? samples.slice(1) : samples;
    return trimmed.reduce((a, b) => a + b, 0) / trimmed.length;
  }, [uploadChunk]);

  const runTest = useCallback(async () => {
    abortControllerRef.current = new AbortController();
    setState('testing');
    setProgress(0);
    setCurrentSpeed(0);
    setResult(null);

    try {
      setPhase('ping');
      const { ping, jitter } = await testPing();

      setPhase('download');
      const download = await testDownload();

      setPhase('upload');
      const upload = await testUpload();

      const newResult: TestResult = {
        download: Math.round(download * 100) / 100,
        upload: Math.round(upload * 100) / 100,
        ping,
        jitter,
      };

      setResult(newResult);
      setHistory(prev => [newResult, ...prev.slice(0, 4)]);
      setState('complete');
    } catch {
      setState('idle');
    }
  }, [testPing, testDownload, testUpload]);

  const stopTest = useCallback(() => {
    abortControllerRef.current?.abort();
    setState('idle');
    setProgress(0);
    setCurrentSpeed(0);
  }, []);

  const getSpeedGrade = (download: number): { grade: string; color: string; description: string } => {
    if (download >= 100) return { grade: 'Excellent', color: 'text-green-500', description: 'Perfect for 4K streaming and large downloads' };
    if (download >= 50) return { grade: 'Great', color: 'text-blue-500', description: 'Great for HD streaming and video calls' };
    if (download >= 25) return { grade: 'Good', color: 'text-cyan-500', description: 'Good for streaming and gaming' };
    if (download >= 10) return { grade: 'Fair', color: 'text-yellow-500', description: 'Suitable for web browsing and SD streaming' };
    if (download >= 5) return { grade: 'Slow', color: 'text-orange-500', description: 'Basic web usage only' };
    return { grade: 'Poor', color: 'text-red-500', description: 'Slow connection, improvement needed' };
  };

  const phaseLabels: Record<TestPhase, string> = {
    ping: 'Measuring latency...',
    download: 'Testing download speed...',
    upload: 'Testing upload speed...',
  };

  return (
    <div className="space-y-4">
      <Card variant="bordered" className="p-6">
        {/* Main speedometer */}
        <div className="text-center mb-6">
          <div className="relative w-48 h-48 mx-auto mb-4">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-gray-200 dark:text-gray-700"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${progress * 2.83} 283`}
                className={cn(
                  'transition-all duration-300',
                  phase === 'ping' && 'text-purple-500',
                  phase === 'download' && 'text-blue-500',
                  phase === 'upload' && 'text-green-500',
                )}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {state === 'testing' ? (
                <>
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">
                    {currentSpeed.toFixed(1)}
                  </span>
                  <span className="text-sm text-gray-500">Mbps</span>
                </>
              ) : result ? (
                <>
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">
                    {result.download}
                  </span>
                  <span className="text-sm text-gray-500">Mbps</span>
                </>
              ) : (
                <span className="text-gray-400 dark:text-gray-500">Start</span>
              )}
            </div>
          </div>

          {state === 'testing' && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              {phaseLabels[phase]}
            </p>
          )}

          {state === 'idle' && (
            <Button onClick={runTest} size="lg">
              Start Speed Test
            </Button>
          )}
          {state === 'testing' && (
            <Button onClick={stopTest} variant="secondary" size="lg">
              Stop Test
            </Button>
          )}
          {state === 'complete' && (
            <Button onClick={runTest} size="lg">
              Test Again
            </Button>
          )}
        </div>

        {result && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {result.download}
                </div>
                <div className="text-xs text-gray-500">Download (Mbps)</div>
              </div>
              <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {result.upload}
                </div>
                <div className="text-xs text-gray-500">Upload (Mbps)</div>
              </div>
              <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                  {result.ping}
                </div>
                <div className="text-xs text-gray-500">Ping (ms)</div>
              </div>
              <div className="text-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                  {result.jitter}
                </div>
                <div className="text-xs text-gray-500">Jitter (ms)</div>
              </div>
            </div>

            <div className="text-center p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
              <div className={cn('text-lg font-bold', getSpeedGrade(result.download).color)}>
                Speed Rating: {getSpeedGrade(result.download).grade}
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {getSpeedGrade(result.download).description}
              </p>
            </div>
          </div>
        )}
      </Card>

      {history.length > 0 && (
        <Card variant="bordered" className="p-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Test History
          </h3>
          <div className="space-y-2">
            {history.map((h, idx) => (
              <div
                key={idx}
                className="flex justify-between items-center text-sm p-2 bg-gray-50 dark:bg-gray-800/50 rounded"
              >
                <span className="text-gray-500">#{history.length - idx}</span>
                <span>↓ {h.download} Mbps</span>
                <span>↑ {h.upload} Mbps</span>
                <span>{h.ping} ms</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Metric Definitions
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-600 dark:text-gray-400">
          <div>
            <strong className="text-blue-600 dark:text-blue-400">Download Speed</strong>
            <p>How fast you receive data. Affects streaming and downloads.</p>
          </div>
          <div>
            <strong className="text-green-600 dark:text-green-400">Upload Speed</strong>
            <p>How fast you send data. Affects video calls and uploads.</p>
          </div>
          <div>
            <strong className="text-purple-600 dark:text-purple-400">Ping</strong>
            <p>Server response time. Lower is better for gaming and calls.</p>
          </div>
          <div>
            <strong className="text-orange-600 dark:text-orange-400">Jitter</strong>
            <p>Ping variation. Lower means more stable connection.</p>
          </div>
        </div>
      </Card>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📶 What is Internet Speed Test?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Internet Speed Test measures your connection&apos;s download, upload, and latency (ping).</strong>{' '}
          It exchanges real data with <strong>Cloudflare&apos;s speed test servers</strong> and calculates speed from how long each transfer takes.
          Downloads use chunks of up to <strong>25MB</strong> and uploads up to <strong>5MB</strong>, sent over several connections at once, so results are close to real-world usage.
          Nothing to install and no sign-up required: it runs right in your browser.
          Check if your speed is suitable for <strong>gaming, streaming, or video calls</strong>.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Key Point</p>
          <p className="text-blue-800 dark:text-blue-300"><strong>Ping</strong> matters most for gaming; <strong>download bandwidth</strong> matters most for streaming.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>Click <strong>Start Speed Test</strong>. For a cleaner result, pause videos or downloads running in other tabs first.</li>
          <li>The test runs automatically in three stages: ping, then download, then upload. The ring changes color (purple, blue, green) to show the current stage.</li>
          <li>While a stage is running, the number in the center shows the speed of the latest round. Click <strong>Stop Test</strong> at any time to cancel.</li>
          <li>When finished, you get four values (download and upload in Mbps, ping and jitter in ms) plus a rating based on download speed.</li>
          <li>Click <strong>Test Again</strong> to compare runs. Up to the last 5 results are listed in Test History. History is kept in memory only and is cleared when you reload the page.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ How This Tool Measures Speed
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Ping</strong>: five tiny requests are sent and the average round-trip time is reported. <strong>Jitter</strong> is the standard deviation of those five values, i.e. how much they spread around the average.</li>
          <li><strong>Download</strong>: two 100KB requests warm up the connection first. Then 4 parallel connections download 10MB, 10MB, and 25MB in three rounds. Each round&apos;s speed is the total data received divided by the time of the slowest connection.</li>
          <li><strong>Upload</strong>: after the same warm-up, 3 parallel connections send 2MB, 5MB, and 5MB in three rounds.</li>
          <li><strong>Final value</strong>: the slowest of the three rounds is dropped and the remaining two are averaged, so a single momentary hiccup does not drag down the whole result.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          Multiple connections are used because a single connection often cannot fill a fast line on its own.
          For reference, one full test transfers roughly 180MB of download and 36MB of upload data.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📖 What Each Result Tells You
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Download</strong>: low values show up as lower video quality and buffering.</li>
          <li><strong>Upload</strong>: low values make your own video look blocky on calls and slow down file and photo uploads.</li>
          <li><strong>Ping</strong>: high values cause delayed controls in games and awkward pauses in conversations.</li>
          <li><strong>Jitter</strong>: high values cause choppy audio and sudden lag spikes, even when the average ping looks fine.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔢 Mbps vs MB/s
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Internet plans and speed tests use <strong>Mbps (megabits per second)</strong>, while browsers and game launchers usually show downloads in <strong>MB/s (megabytes per second)</strong>.
          One byte is 8 bits, so <strong>MB/s = Mbps / 8</strong>.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Test result</th>
                <th className="text-left py-2 px-2">Theoretical max download</th>
                <th className="text-left py-2 px-2">1GB file (theoretical)</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">100 Mbps</td><td className="font-mono">12.5 MB/s</td><td>About 80 seconds</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">500 Mbps</td><td className="font-mono">62.5 MB/s</td><td>About 16 seconds</td></tr>
              <tr><td className="py-1.5 px-2 font-mono">1,000 Mbps</td><td className="font-mono">125 MB/s</td><td>About 8 seconds</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          Real downloads are often slower than this because the remote server and your disk write speed also play a role.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🏷️ How the Speed Rating Works
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          The rating on the result screen is based on download speed only. Upload and ping are not factored in, so check them separately for calls and gaming.
        </p>
        <ul className="text-sm leading-relaxed space-y-1 list-disc list-inside">
          <li><strong>Excellent</strong>: 100 Mbps or more</li>
          <li><strong>Great</strong>: 50 to 100 Mbps</li>
          <li><strong>Good</strong>: 25 to 50 Mbps</li>
          <li><strong>Fair</strong>: 10 to 25 Mbps</li>
          <li><strong>Slow</strong>: 5 to 10 Mbps</li>
          <li><strong>Poor</strong>: under 5 Mbps</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Recommended Speeds by Usage
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Usage</th>
                <th className="text-left py-2 px-2">Download</th>
                <th className="text-left py-2 px-2">Ping</th>
                <th className="text-left py-2 px-2">Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Web Browsing</td><td className="font-mono">5+ Mbps</td><td>Under 100ms</td><td>General use</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">HD Streaming</td><td className="font-mono">25+ Mbps</td><td>Under 50ms</td><td>Netflix 1080p</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">4K Streaming</td><td className="font-mono">50+ Mbps</td><td>Under 50ms</td><td>YouTube 4K</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Online Gaming</td><td className="font-mono">10+ Mbps</td><td>Under 30ms</td><td>Ping matters more</td></tr>
              <tr><td className="py-2 px-2 font-medium">Video Calls</td><td className="font-mono">10+ Mbps</td><td>Under 50ms</td><td>Upload also important</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          These figures are general guidelines for a single device, and individual services may have different requirements, so treat them as a reference only.
          In a household where several people are online at once, add up the needs of each active device.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Speed Improvement Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Wired connection</strong>: Ethernet is faster and more stable than WiFi</li>
          <li><strong>Router placement</strong>: Place centrally without obstacles, elevated position recommended</li>
          <li><strong>Channel change</strong>: Use 5GHz WiFi or switch to less congested channel</li>
          <li><strong>Test timing</strong>: Avoid peak hours (evening) for more accurate results</li>
          <li><strong>Close background traffic</strong>: Cloud backups, game updates, and other devices streaming video all share the same bandwidth</li>
          <li><strong>Test more than once</strong>: Run the test a few times and at different times of day before drawing conclusions</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Limitations
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Ping may read higher than in games</strong>: this tool measures the round trip of an HTTP request from your browser, which includes request handling time. Use it to compare runs over time rather than matching it against a command-line ping or an in-game number.</li>
          <li><strong>It measures the path to Cloudflare</strong>: speeds to a specific game server or an overseas website take a different route and may differ.</li>
          <li><strong>Device limits</strong>: an older phone or a browser with many busy tabs can become the bottleneck before your connection does.</li>
          <li><strong>VPNs and security software</strong>: VPNs, proxies, and web-scanning features in some antivirus tools add an extra hop and usually lower the result.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Why is download speed different from upload speed?',
            answer: 'Most home internet uses asymmetric connections (ADSL, cable) that allocate more bandwidth to downloads. Unless you have symmetric fiber, slower upload is normal.',
          },
          {
            question: 'What is the difference between Ping and Jitter?',
            answer: 'Ping is the average server response time, while jitter is the variation in ping. For gaming and video calls, both ping AND jitter should be low to avoid lag.',
          },
          {
            question: 'My result is lower than my advertised speed',
            answer: 'Advertised speeds are theoretical maximums. WiFi loss, router performance, server distance, and network congestion typically result in 70-90% of advertised speeds. Try testing with a wired connection.',
          },
          {
            question: 'I pay for gigabit internet but only get around 100 Mbps. Why?',
            answer: 'The most common cause is a router port or Ethernet cable limited to 100 Mbps. Gigabit speeds need a router with gigabit ports and a Cat5e or better cable. On Wi-Fi, try a 5GHz connection close to the router.',
          },
          {
            question: 'Can I run the test on mobile data?',
            answer: 'Yes, but a single test uses more than 200MB of data. If your data plan is limited, test on Wi-Fi or run the test less often.',
          },
        ]}
      />
    </div>
  );
}
