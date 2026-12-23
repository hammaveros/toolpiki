'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { Input } from '@/components/ui/Input';
import { FaqSection } from '@/components/ui/FaqItem';

export function UnixTimestampEn() {
  const [currentTimestamp, setCurrentTimestamp] = useState(Math.floor(Date.now() / 1000));
  const [inputTimestamp, setInputTimestamp] = useState('');
  const [inputDate, setInputDate] = useState('');
  const [inputTime, setInputTime] = useState('');
  const [convertedDate, setConvertedDate] = useState<Date | null>(null);
  const [convertedTimestamp, setConvertedTimestamp] = useState<number | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTimestamp(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const now = new Date();
    setInputDate(now.toISOString().split('T')[0]);
    setInputTime(now.toTimeString().slice(0, 5));
  }, []);

  const timestampToDate = () => {
    const ts = parseInt(inputTimestamp);
    if (isNaN(ts)) return;

    const timestamp = inputTimestamp.length > 10 ? ts : ts * 1000;
    setConvertedDate(new Date(timestamp));
  };

  const dateToTimestamp = () => {
    const dateTime = new Date(`${inputDate}T${inputTime}`);
    if (isNaN(dateTime.getTime())) return;

    setConvertedTimestamp(Math.floor(dateTime.getTime() / 1000));
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      weekday: 'long',
    });
  };

  const formatIso = (date: Date): string => {
    return date.toISOString();
  };

  const formatUtc = (date: Date): string => {
    return date.toUTCString();
  };

  const commonTimestamps = [
    { label: 'Now', getValue: () => Math.floor(Date.now() / 1000) },
    { label: 'Today Start', getValue: () => {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      return Math.floor(d.getTime() / 1000);
    }},
    { label: 'Tomorrow', getValue: () => {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      d.setHours(0, 0, 0, 0);
      return Math.floor(d.getTime() / 1000);
    }},
    { label: '1 Week', getValue: () => Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60 },
    { label: '1 Month', getValue: () => Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60 },
  ];

  return (
    <div className="space-y-2">
      {/* Current timestamp */}
      <Card variant="bordered" className="p-6 text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Current Unix Timestamp</p>
        <div className="flex justify-center items-center gap-4">
          <p className="text-4xl font-mono font-bold text-blue-600 dark:text-blue-400">
            {currentTimestamp}
          </p>
          <CopyButton text={currentTimestamp.toString()} />
        </div>
        <p className="text-sm text-gray-500 mt-2">
          {formatDate(new Date())}
        </p>
      </Card>

      {/* Timestamp → Date */}
      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          Timestamp → Date
        </h3>
        <div className="flex gap-2 mb-3">
          <Input
            type="number"
            value={inputTimestamp}
            onChange={(e) => setInputTimestamp(e.target.value)}
            placeholder="1704067200 or 1704067200000"
            className="font-mono"
          />
          <Button onClick={timestampToDate}>Convert</Button>
        </div>

        <div className="flex gap-1 flex-wrap">
          {commonTimestamps.map(({ label, getValue }) => (
            <Button
              key={label}
              variant="secondary"
              size="sm"
              onClick={() => {
                const ts = getValue();
                setInputTimestamp(ts.toString());
                setConvertedDate(new Date(ts * 1000));
              }}
            >
              {label}
            </Button>
          ))}
        </div>

        {convertedDate && (
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
              <span className="text-gray-500">Local</span>
              <span className="font-mono">{formatDate(convertedDate)}</span>
              <CopyButton text={formatDate(convertedDate)} size="sm" />
            </div>
            <div className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
              <span className="text-gray-500">ISO 8601</span>
              <span className="font-mono">{formatIso(convertedDate)}</span>
              <CopyButton text={formatIso(convertedDate)} size="sm" />
            </div>
            <div className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
              <span className="text-gray-500">UTC</span>
              <span className="font-mono">{formatUtc(convertedDate)}</span>
              <CopyButton text={formatUtc(convertedDate)} size="sm" />
            </div>
          </div>
        )}
      </Card>

      {/* Date → Timestamp */}
      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          Date → Timestamp
        </h3>
        <div className="flex gap-2 mb-3 flex-wrap">
          <Input
            type="date"
            value={inputDate}
            onChange={(e) => setInputDate(e.target.value)}
            className="w-auto"
          />
          <Input
            type="time"
            value={inputTime}
            onChange={(e) => setInputTime(e.target.value)}
            className="w-auto"
          />
          <Button onClick={dateToTimestamp}>Convert</Button>
        </div>

        {convertedTimestamp !== null && (
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
              <span className="text-gray-500">Seconds (s)</span>
              <span className="font-mono">{convertedTimestamp}</span>
              <CopyButton text={convertedTimestamp.toString()} size="sm" />
            </div>
            <div className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
              <span className="text-gray-500">Milliseconds (ms)</span>
              <span className="font-mono">{convertedTimestamp * 1000}</span>
              <CopyButton text={(convertedTimestamp * 1000).toString()} size="sm" />
            </div>
          </div>
        )}
      </Card>

      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg text-xs text-gray-600 dark:text-gray-400">
        <p><strong>Unix Timestamp</strong>: Seconds elapsed since January 1, 1970 00:00:00 UTC</p>
        <p>10 digits = seconds (s), 13 digits = milliseconds (ms)</p>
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
          🕐 What is Unix Timestamp?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Unix timestamp is the number of seconds elapsed since January 1, 1970 00:00:00 UTC (Unix Epoch).</strong>{' '}
          It's a <strong>timezone-independent</strong> way to represent any moment in time, making it the standard for cross-system time exchange.
          Converts between timestamps and human-readable dates, auto-detecting <strong>seconds (10 digits) and milliseconds (13 digits)</strong>.
          View and copy the <strong>current timestamp in real-time</strong>.
        </p>

        <div className="mt-4 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 p-4 text-sm">
          <p className="font-semibold text-amber-900 dark:text-amber-200 mb-1">⚠️ Warning</p>
          <p className="text-amber-800 dark:text-amber-300">On <strong>January 19, 2038</strong>, 32-bit timestamps overflow (the Y2K38 problem). Modern systems now use 64-bit timestamps.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Copy the current value</strong>: The top card shows the current timestamp in seconds, refreshed every second. Use the copy button to grab it.</li>
          <li><strong>Timestamp to date</strong>: Enter a number and press Convert. The result is shown in three formats: your local time (with weekday), ISO 8601, and UTC. Inputs longer than 10 digits are treated as milliseconds; anything shorter is treated as seconds.</li>
          <li><strong>Quick buttons</strong>: Now, Today Start, Tomorrow, 1 Week and 1 Month fill in the matching timestamp and convert it instantly. Today Start and Tomorrow mean local midnight in your browser&apos;s timezone.</li>
          <li><strong>Date to timestamp</strong>: Pick a date and a time (hours and minutes), then press Convert to get the value in both seconds and milliseconds.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Key Timestamp References
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Date</th>
                <th className="text-left py-2 px-2">Timestamp (s)</th>
                <th className="text-left py-2 px-2">Significance</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">1970-01-01</td><td className="font-mono">0</td><td>Unix Epoch (origin)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">2000-01-01</td><td className="font-mono">946684800</td><td>Y2K</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">2038-01-19</td><td className="font-mono">2147483647</td><td>32-bit limit (Y2K38)</td></tr>
              <tr><td className="py-2 px-2 font-medium">2100-01-01</td><td className="font-mono">4102444800</td><td>64-bit compatible</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🌍 One Timestamp, Many Local Times
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          A timestamp has no timezone of its own. It always marks an absolute moment, and a timezone is applied only when the value is displayed.
          The same number therefore reads differently depending on where you are:
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Timestamp 1735689600 shown in</th>
                <th className="text-left py-2 px-2">Local time</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">UTC / London (GMT)</td><td>2025-01-01 00:00</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">New York (EST, UTC-5)</td><td>2024-12-31 19:00</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">Los Angeles (PST, UTC-8)</td><td>2024-12-31 16:00</td></tr>
              <tr><td className="py-2 px-2">Tokyo (JST, UTC+9)</td><td>2025-01-01 09:00</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          Because daylight saving time shifts local offsets during the year, the safest practice is to <strong>store UTC timestamps and convert only for display</strong>.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧮 Handy Durations in Seconds
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          These values come up constantly when setting token lifetimes, cache TTLs and cookie expiry.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Duration</th>
                <th className="text-left py-2 px-2">Seconds</th>
                <th className="text-left py-2 px-2">Typical use</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">1 minute</td><td className="font-mono">60</td><td>Short polling interval</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">1 hour</td><td className="font-mono">3,600</td><td>Access token expiry</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">1 day</td><td className="font-mono">86,400</td><td>Session length, daily cache</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">1 week</td><td className="font-mono">604,800</td><td>Refresh token</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">30 days</td><td className="font-mono">2,592,000</td><td>Static asset cache</td></tr>
              <tr><td className="py-1.5 px-2">1 year (365 days)</td><td className="font-mono">31,536,000</td><td>Long-lived cookie</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💻 Seconds or Milliseconds? It Depends on the Language
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Mixing up seconds and milliseconds is the most common timestamp bug. Treat a millisecond value as seconds and you land tens of thousands of years in the future;
          treat seconds as milliseconds and you get a date in January 1970.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Environment</th>
                <th className="text-left py-2 px-2">Get current time</th>
                <th className="text-left py-2 px-2">Unit</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">JavaScript</td><td className="font-mono">Date.now()</td><td>Milliseconds</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">Java</td><td className="font-mono">System.currentTimeMillis()</td><td>Milliseconds</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">Python</td><td className="font-mono">time.time()</td><td>Seconds (float)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">Go</td><td className="font-mono">time.Now().Unix()</td><td>Seconds</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">MySQL</td><td className="font-mono">UNIX_TIMESTAMP()</td><td>Seconds</td></tr>
              <tr><td className="py-1.5 px-2">Linux shell</td><td className="font-mono">date +%s</td><td>Seconds</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Limitations to Keep in Mind
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Detection by length</strong>: The unit is chosen by digit count. Microsecond (16-digit) or nanosecond (19-digit) values would be misread as milliseconds, so divide them by 1,000 or 1,000,000 first.</li>
          <li><strong>Date input uses your local timezone</strong>: Date-to-timestamp conversion interprets the date and time in your browser&apos;s timezone. To get the value for a specific UTC time, add your UTC offset to it (in UTC-5, for example, enter 19:00 on the previous day to get 00:00 UTC).</li>
          <li><strong>Minute precision</strong>: The time field accepts hours and minutes only, so the seconds part of a date-to-timestamp result is always 0.</li>
          <li><strong>1 Month means 30 days</strong>: The quick button adds exactly 2,592,000 seconds rather than one calendar month, so the day of month can drift.</li>
          <li><strong>Values after 2038</strong>: Your browser calculates with a 64-bit range, so dates after 2038 convert correctly. Storing the same value in a 32-bit integer column or an older system can still wrap it to a negative number.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Timestamp Usage Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Debugging</strong>: Convert log timestamps to dates to identify issue timing</li>
          <li><strong>API validation</strong>: Check token expiration times, cache validity periods</li>
          <li><strong>Data analysis</strong>: Convert CSV/JSON timestamps to human-readable format</li>
          <li><strong>Timezone awareness</strong>: Timestamps are always UTC, differ from local time</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'How do I distinguish seconds from milliseconds?',
            answer: '10-digit numbers are seconds, 13-digit numbers are milliseconds. This tool auto-detects the format based on digit count.',
          },
          {
            question: 'What is the Y2K38 problem?',
            answer: '32-bit systems storing seconds will overflow on January 19, 2038. Dates after this require 64-bit systems.',
          },
          {
            question: 'Can timestamps be negative?',
            answer: 'Yes, dates before 1970 are represented as negative timestamps. Example: 1969-12-31 23:59:59 UTC is -1.',
          },
          {
            question: 'Why is my converted time off by several hours?',
            answer: 'The Local row uses your device timezone, while the ISO 8601 and UTC rows show UTC. The gap between them is your UTC offset, which may also change with daylight saving time. Check which row you are reading.',
          },
          {
            question: 'Does Unix time count leap seconds?',
            answer: 'No. Unix time assumes every day has exactly 86,400 seconds and ignores leap seconds, which keeps date arithmetic simple. The difference from atomic time rarely matters outside of scientific or high-precision timing work.',
          },
        ]}
      />
    </div>
  );
}
