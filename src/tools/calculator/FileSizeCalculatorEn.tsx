'use client';

import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
const speeds = [
  { label: '10 Mbps (Standard)', mbps: 10 },
  { label: '100 Mbps (Fast)', mbps: 100 },
  { label: '1 Gbps (Gigabit)', mbps: 1000 },
  { label: '5G Average (200 Mbps)', mbps: 200 },
  { label: 'USB 2.0 (480 Mbps)', mbps: 480 },
  { label: 'USB 3.0 (5 Gbps)', mbps: 5000 },
];

export function FileSizeCalculatorEn() {
  const [inputValue, setInputValue] = useState('1');
  const [inputUnit, setInputUnit] = useState('GB');
  const [results, setResults] = useState<{ unit: string; value: string }[]>([]);
  const [downloadTimes, setDownloadTimes] = useState<{ speed: string; time: string }[]>([]);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const convertToBytes = (value: number, unit: string): number => {
    const index = units.indexOf(unit);
    return value * Math.pow(1024, index);
  };

  const formatTime = (seconds: number): string => {
    if (seconds < 1) return `${Math.round(seconds * 1000)} ms`;
    if (seconds < 60) return `${seconds.toFixed(1)} sec`;
    if (seconds < 3600) {
      const mins = Math.floor(seconds / 60);
      const secs = Math.round(seconds % 60);
      return `${mins}m ${secs}s`;
    }
    const hours = Math.floor(seconds / 3600);
    const mins = Math.round((seconds % 3600) / 60);
    return `${hours}h ${mins}m`;
  };

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      const value = parseFloat(inputValue);
      if (isNaN(value) || value < 0) {
        setResults([]);
        setDownloadTimes([]);
        return;
      }

      const bytes = convertToBytes(value, inputUnit);

      // Unit conversion results
      const newResults = units.map((unit) => {
        const index = units.indexOf(unit);
        const converted = bytes / Math.pow(1024, index);
        let formatted: string;
        if (converted >= 1000000) {
          formatted = converted.toExponential(2);
        } else if (converted < 0.01 && converted > 0) {
          formatted = converted.toExponential(2);
        } else {
          formatted = converted.toLocaleString('en-US', { maximumFractionDigits: 2 });
        }
        return { unit, value: formatted };
      });
      setResults(newResults);

      // Download time calculation
      const newDownloadTimes = speeds.map(({ label, mbps }) => {
        const bytesPerSecond = (mbps * 1000000) / 8;
        const seconds = bytes / bytesPerSecond;
        return { speed: label, time: formatTime(seconds) };
      });
      setDownloadTimes(newDownloadTimes);
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [inputValue, inputUnit]);

  return (
    <div className="space-y-4">
      <Card variant="bordered" className="p-4">
        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              File Size
            </label>
            <input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
              min="0"
              step="any"
            />
          </div>
          <div className="w-24">
            <select
              value={inputUnit}
              onChange={(e) => setInputUnit(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
            >
              {units.map((unit) => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {results.length > 0 && (
        <>
          <Card variant="bordered" className="p-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Unit Conversion
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {results.map(({ unit, value }) => (
                <div
                  key={unit}
                  className={`p-3 rounded-lg ${inputUnit === unit ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800' : 'bg-gray-50 dark:bg-gray-800'}`}
                >
                  <div className="text-xs text-gray-500 dark:text-gray-400">{unit}</div>
                  <div className="font-mono font-medium flex items-center gap-1">
                    {value}
                    <CopyButton text={value} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card variant="bordered" className="p-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Estimated Download Time
            </h3>
            <div className="space-y-2">
              {downloadTimes.map(({ speed, time }) => (
                <div key={speed} className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
                  <span className="text-sm text-gray-600 dark:text-gray-400">{speed}</span>
                  <span className="font-mono font-medium">{time}</span>
                </div>
              ))}
            </div>
          </Card>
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
          💾 What is File Size Calculator?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">File Size Calculator converts between B, KB, MB, GB, TB, and PB units and estimates download times.</strong>{' '}
          Uses <strong>binary units (1024-based)</strong>, matching how operating systems count storage.
          Essential for <strong>large file transfers, storage capacity planning, and cloud storage management</strong>.
          Supports speeds from standard internet to <strong>gigabit and USB transfer rates</strong>.
        </p>

        <div className="mt-4 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 p-4 text-sm">
          <p className="font-semibold text-amber-900 dark:text-amber-200 mb-1">⚠️ Warning</p>
          <p className="text-amber-800 dark:text-amber-300"><strong>1 KB = 1024 B</strong> (binary) ≠ <strong>1 KB = 1000 B</strong> (decimal). HDD manufacturers use decimal; OSes use binary.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 File Size Unit Reference
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Unit</th>
                <th className="text-left py-2 px-2">Size (Binary)</th>
                <th className="text-left py-2 px-2">Example</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">KB</td><td className="font-mono">1,024 B</td><td>Small text document</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">MB</td><td className="font-mono">1,024 KB</td><td>High-res photo, MP3</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">GB</td><td className="font-mono">1,024 MB</td><td>Movie, game install</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">TB</td><td className="font-mono">1,024 GB</td><td>External drive, backup</td></tr>
              <tr><td className="py-2 px-2 font-medium">PB</td><td className="font-mono">1,024 TB</td><td>Data center, cloud</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Enter a size</strong>: Type a number into the File Size field. Decimals such as 1.5 are accepted.</li>
          <li><strong>Pick the unit</strong>: Choose B, KB, MB, GB, TB, or PB from the dropdown to match the value you typed.</li>
          <li><strong>Read the conversions</strong>: A moment after you stop typing, the value appears in all six units at once, with your selected unit highlighted in blue.</li>
          <li><strong>Copy a value</strong>: Use the copy button next to any result to paste it elsewhere.</li>
          <li><strong>Compare transfer times</strong>: The lower card estimates how long the file takes over 10 Mbps, 100 Mbps, 1 Gbps, 5G average (200 Mbps), USB 2.0, and USB 3.0.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📏 Why a 1TB Drive Shows About 931GB
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          The same label, &quot;GB&quot;, is used for two different sizes. Drive makers count in powers of 1,000 (decimal),
          while Windows counts in powers of 1,024 (binary). The bytes are identical; only the way they are divided changes,
          and the gap grows with every step up in unit.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Advertised</th>
                <th className="text-left py-2 px-2">Actual Bytes</th>
                <th className="text-left py-2 px-2">Shown by Windows</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">128 GB</td><td className="font-mono">128,000,000,000</td><td className="font-mono">~119 GB</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">512 GB</td><td className="font-mono">512,000,000,000</td><td className="font-mono">~477 GB</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">1 TB</td><td className="font-mono">1,000,000,000,000</td><td className="font-mono">~931 GB</td></tr>
              <tr><td className="py-1.5 px-2 font-mono">4 TB</td><td className="font-mono">4,000,000,000,000</td><td className="font-mono">~3,725 GB</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          To avoid this confusion, the IEC defined separate binary names: <strong>KiB, MiB, GiB, TiB</strong> (kibibyte, mebibyte, gibibyte, tebibyte).
          Strictly speaking, 1 GiB = 1,073,741,824 bytes and 1 GB = 1,000,000,000 bytes. In everyday use, though, most software still writes
          &quot;GB&quot; for both, so you have to judge from context. Note that macOS has reported storage in decimal units since 2009, so a 1TB drive
          appears as 1TB there.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📐 Exact Byte Counts: Binary vs Decimal
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Unit</th>
                <th className="text-left py-2 px-2">Binary (1024)</th>
                <th className="text-left py-2 px-2">Decimal (1000)</th>
                <th className="text-left py-2 px-2">Gap</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-medium">KB</td><td className="font-mono">1,024 B</td><td className="font-mono">1,000 B</td><td>~2.4%</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-medium">MB</td><td className="font-mono">1,048,576 B</td><td className="font-mono">1,000,000 B</td><td>~4.9%</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-medium">GB</td><td className="font-mono">1,073,741,824 B</td><td className="font-mono">1,000,000,000 B</td><td>~7.4%</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-medium">TB</td><td className="font-mono">1,099,511,627,776 B</td><td className="font-mono">1,000,000,000,000 B</td><td>~10.0%</td></tr>
              <tr><td className="py-1.5 px-2 font-medium">PB</td><td className="font-mono">1,125,899,906,842,624 B</td><td className="font-mono">1,000,000,000,000,000 B</td><td>~12.6%</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          This calculator uses the binary column, so entering 1 GB means 1,073,741,824 bytes. If you want to check a decimal figure
          from a product label, enter the raw byte count with the B unit and read the result.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🌐 Mbps vs MB/s: The Factor of 8
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Connection speeds are quoted in <strong>bits</strong> per second, while file sizes are measured in <strong>bytes</strong>.
          One byte is eight bits, so divide a line speed by 8 to get the best-case download rate.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Line Speed</th>
                <th className="text-left py-2 px-2">Max Throughput</th>
                <th className="text-left py-2 px-2">1 GB in This Tool (Theoretical)</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">10 Mbps</td><td className="font-mono">1.25 MB/s</td><td>~14m 19s</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">100 Mbps</td><td className="font-mono">12.5 MB/s</td><td>~1m 26s</td></tr>
              <tr><td className="py-1.5 px-2 font-mono">1 Gbps</td><td className="font-mono">125 MB/s</td><td>~8.6 sec</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          In practice, protocol overhead, server load, Wi-Fi conditions, router capacity, and the write speed of your drive all slow things down.
          If a gigabit plan never gets close to gigabit speeds, the bottleneck is often the router or an old cable rather than the line itself.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🗂️ Common Use Cases
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Before sending large files</strong>: Get a rough idea of how long a video export or archive will take on different connections.</li>
          <li><strong>Planning a USB backup</strong>: See the roughly tenfold theoretical difference between USB 2.0 and USB 3.0 for the same amount of data.</li>
          <li><strong>Choosing storage</strong>: Convert a photo or video library into GB or TB to check whether a drive or cloud plan is big enough.</li>
          <li><strong>Development and server work</strong>: Turn raw byte counts from logs or API responses into readable MB or GB, or convert an upload limit into bytes.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Things to Keep in Mind
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>Transfer times assume 100% of the rated speed, so treat them as a <strong>best-case minimum</strong>.</li>
          <li>Speeds are calculated with 1 Mbps = 1,000,000 bits per second, because network rates are always quoted in decimal units.</li>
          <li>Times under one second are shown in milliseconds. Very small or very large values switch to scientific notation, for example 9.31e-10 when you view 1 B in GB.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 File Size Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Binary vs Decimal</strong>: 1TB drive shows ~931GB in Windows (1024 vs 1000 base)</li>
          <li><strong>Mbps vs MB/s</strong>: 100Mbps = 12.5MB/s (8 bits = 1 byte)</li>
          <li><strong>Real speed</strong>: Actual download is typically 70-80% of rated speed</li>
          <li><strong>5G note</strong>: Theoretical 10Gbps, real-world average 100-200Mbps</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Why is my download slower than my internet speed?',
            answer: 'Internet speed is measured in Mbps (bits), downloads show MB/s (bytes). Since 8 bits = 1 byte, 100Mbps internet means max 12.5MB/s download speed.',
          },
          {
            question: 'Why is USB 3.0 slower than expected?',
            answer: 'USB 3.0\'s 5Gbps is the theoretical maximum. Real-world speeds depend on controller, drive speed, and file count—typically achieving 200-400MB/s.',
          },
          {
            question: 'Why do many small files copy slower than one large file?',
            answer: 'Each file has to be opened, closed, and recorded in the file system, and that work repeats for every file. With the same total size, thousands of small files take much longer. Zipping them into one archive first usually speeds things up.',
          },
          {
            question: 'Can I use these results for upload times?',
            answer: 'The math is the same (file size divided by bytes per second). Many home plans have slower upload than download speeds, so use the preset closest to your actual upload speed. The tool does not let you type a custom speed.',
          },
        ]}
      />
    </div>
  );
}
