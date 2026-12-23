'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

const presets = [
  { name: 'Every minute', cron: '* * * * *' },
  { name: 'Every hour', cron: '0 * * * *' },
  { name: 'Daily midnight', cron: '0 0 * * *' },
  { name: 'Daily 9 AM', cron: '0 9 * * *' },
  { name: 'Every Monday', cron: '0 0 * * 1' },
  { name: 'Monthly 1st', cron: '0 0 1 * *' },
  { name: 'Weekdays 9 AM', cron: '0 9 * * 1-5' },
  { name: 'Every 5 min', cron: '*/5 * * * *' },
  { name: 'Every 30 min', cron: '*/30 * * * *' },
  { name: 'At 15 past', cron: '15 * * * *' },
];

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const monthNames = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function CronParserEn() {
  const [cronExpression, setCronExpression] = useState('0 9 * * 1-5');
  const [description, setDescription] = useState('');
  const [nextRuns, setNextRuns] = useState<string[]>([]);
  const [error, setError] = useState('');
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const parseCronField = (field: string, min: number, max: number): number[] => {
    const values: number[] = [];

    if (field === '*') {
      for (let i = min; i <= max; i++) values.push(i);
      return values;
    }

    const parts = field.split(',');
    for (const part of parts) {
      if (part.includes('/')) {
        const [range, step] = part.split('/');
        const stepNum = parseInt(step);
        let start = min;
        let end = max;
        if (range !== '*') {
          if (range.includes('-')) {
            [start, end] = range.split('-').map(Number);
          } else {
            start = parseInt(range);
          }
        }
        for (let i = start; i <= end; i += stepNum) {
          values.push(i);
        }
      } else if (part.includes('-')) {
        const [start, end] = part.split('-').map(Number);
        for (let i = start; i <= end; i++) values.push(i);
      } else {
        values.push(parseInt(part));
      }
    }
    return [...new Set(values)].sort((a, b) => a - b);
  };

  const describeCron = (cron: string): string => {
    const parts = cron.trim().split(/\s+/);
    if (parts.length !== 5) return 'Format: minute hour day month weekday (5 fields)';

    const [minute, hour, dayOfMonth, month, dayOfWeek] = parts;
    const descriptions: string[] = [];

    // Minute
    if (minute === '*') descriptions.push('every minute');
    else if (minute.startsWith('*/')) descriptions.push(`every ${minute.slice(2)} minutes`);
    else descriptions.push(`at minute ${minute}`);

    // Hour
    if (hour === '*') descriptions.push('of every hour');
    else if (hour.startsWith('*/')) descriptions.push(`every ${hour.slice(2)} hours`);
    else descriptions.push(`at ${hour}:00`);

    // Day
    if (dayOfMonth !== '*') {
      if (dayOfMonth.includes('-')) {
        const [start, end] = dayOfMonth.split('-');
        descriptions.push(`on days ${start}-${end}`);
      } else {
        descriptions.push(`on day ${dayOfMonth}`);
      }
    }

    // Month
    if (month !== '*') {
      const months = parseCronField(month, 1, 12);
      descriptions.push(`in ${months.map(m => monthNames[m]).join(', ')}`);
    }

    // Day of week
    if (dayOfWeek !== '*') {
      if (dayOfWeek === '1-5') descriptions.push('on weekdays');
      else if (dayOfWeek === '0,6' || dayOfWeek === '6,0') descriptions.push('on weekends');
      else {
        const days = parseCronField(dayOfWeek, 0, 6);
        descriptions.push(`on ${days.map(d => dayNames[d]).join(', ')}`);
      }
    }

    return descriptions.join(' ');
  };

  const calculateNextRuns = (cron: string, count: number = 5): Date[] => {
    const parts = cron.trim().split(/\s+/);
    if (parts.length !== 5) return [];

    const [minute, hour, dayOfMonth, month, dayOfWeek] = parts;
    const minutes = parseCronField(minute, 0, 59);
    const hours = parseCronField(hour, 0, 23);
    const days = parseCronField(dayOfMonth, 1, 31);
    const months = parseCronField(month, 1, 12);
    const daysOfWeek = parseCronField(dayOfWeek, 0, 6);

    const monthSet = new Set(months);
    const daySet = new Set(days);
    // 7 is an alias for Sunday (0)
    const dowSet = new Set(daysOfWeek.map((d) => (d === 7 ? 0 : d)));
    // Vixie cron: if both day-of-month and day-of-week are restricted (not starting with '*'),
    // a day matches when EITHER field matches (OR). Otherwise both must match (AND).
    const domRestricted = !dayOfMonth.startsWith('*');
    const dowRestricted = !dayOfWeek.startsWith('*');

    const results: Date[] = [];
    const now = new Date();
    const startDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Iterate day by day, then by matching hour/minute. ~4 years cap covers Feb 29 schedules.
    const maxDays = 366 * 4 + 1;

    for (let i = 0; i < maxDays && results.length < count; i++) {
      const day = new Date(startDay.getFullYear(), startDay.getMonth(), startDay.getDate() + i);
      if (!monthSet.has(day.getMonth() + 1)) continue;

      const domMatch = daySet.has(day.getDate());
      const dowMatch = dowSet.has(day.getDay());
      const dayMatches = domRestricted && dowRestricted ? domMatch || dowMatch : domMatch && dowMatch;
      if (!dayMatches) continue;

      for (const h of hours) {
        for (const m of minutes) {
          const run = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
          // Skip times that do not exist locally (e.g. DST gaps)
          if (run.getHours() !== h || run.getMinutes() !== m) continue;
          if (run.getTime() <= now.getTime()) continue;
          results.push(run);
          if (results.length >= count) return results;
        }
      }
    }

    return results;
  };

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      try {
        const desc = describeCron(cronExpression);
        setDescription(desc);

        const runs = calculateNextRuns(cronExpression, 5);
        setNextRuns(runs.map(d =>
          d.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: '2-digit',
            weekday: 'short',
            hour: '2-digit',
            minute: '2-digit',
          })
        ));
        setError('');
      } catch {
        setError('Invalid cron expression');
        setDescription('');
        setNextRuns([]);
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [cronExpression]);

  return (
    <div className="space-y-4">
      <Card variant="bordered" className="p-4">
        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Cron Expression
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={cronExpression}
                onChange={(e) => setCronExpression(e.target.value)}
                className="flex-1 px-3 py-2 font-mono text-lg border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                placeholder="* * * * *"
              />
              <CopyButton text={cronExpression} />
            </div>
          </div>
        </div>
        <div className="mt-2 grid grid-cols-5 gap-2 text-xs text-center text-gray-500">
          <span>Min (0-59)</span>
          <span>Hour (0-23)</span>
          <span>Day (1-31)</span>
          <span>Month (1-12)</span>
          <span>Weekday (0-6)</span>
        </div>
      </Card>

      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => (
          <Button
            key={preset.cron}
            variant={cronExpression === preset.cron ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setCronExpression(preset.cron)}
          >
            {preset.name}
          </Button>
        ))}
      </div>

      {error ? (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg">
          {error}
        </div>
      ) : (
        <>
          {description && (
            <Card variant="bordered" className="p-4">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description</h3>
              <p className="text-lg font-medium">{description}</p>
            </Card>
          )}

          {nextRuns.length > 0 && (
            <Card variant="bordered" className="p-4">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Next Run Times
              </h3>
              <div className="space-y-2">
                {nextRuns.map((run, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 py-2 border-b border-gray-100 dark:border-gray-800 last:border-0"
                  >
                    <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center text-xs">
                      {idx + 1}
                    </span>
                    <span className="font-mono">{run}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}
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
          ⏰ Decode That Cryptic Cron String
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Translate any cron expression into plain English and preview the next 5 run times.</strong>{' '}
          No more guessing what <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">0 9 * * 1-5</code> means.
          Works for <strong>AWS EventBridge</strong>, <strong>GitHub Actions schedule</strong>, <strong>Kubernetes CronJobs</strong>, classic <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">/etc/crontab</code>, and Spring <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">@Scheduled</code> (5-field).
          Everything happens in the browser, so <strong>internal schedules never leave your machine</strong>.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ How to Use It
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Type an expression</strong>: enter five space-separated fields in the order minute, hour, day of month, month, day of week. The box starts with <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'0 9 * * 1-5'}</code> as an example.</li>
          <li><strong>Or start from a preset</strong>: ten buttons cover the usual suspects, such as every minute, every hour, daily midnight, weekdays at 9 AM, and every 5 minutes. Picking the closest preset and tweaking one number is less error-prone than writing from scratch.</li>
          <li><strong>Read the description</strong>: pause typing for a moment and the tool spells out each field in plain English, for example &quot;at minute 0 at 9:00 on weekdays&quot;.</li>
          <li><strong>Check the next runs</strong>: up to five upcoming run times are listed with date and weekday. Confirm that the days and hours match what you actually intended.</li>
          <li><strong>Copy it</strong>: use the copy button next to the input to grab the expression for your crontab, workflow file, or manifest.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 The Five Fields at a Glance
        </h2>
        <div className="text-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b dark:border-gray-700">
                  <th className="text-left py-2 px-2">Field</th>
                  <th className="text-left py-2 px-2">Range</th>
                  <th className="text-left py-2 px-2">Special</th>
                  <th className="text-left py-2 px-2">Example</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">Minute</td><td>0-59</td><td>* , - /</td><td>0, 30, */5</td></tr>
                <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">Hour</td><td>0-23</td><td>* , - /</td><td>9, 0-8, */2</td></tr>
                <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">Day</td><td>1-31</td><td>* , - /</td><td>1, 15, 1-7</td></tr>
                <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">Month</td><td>1-12</td><td>* , - /</td><td>1, 6-8, */3</td></tr>
                <tr><td className="py-2 px-2">Weekday</td><td>0-6</td><td>* , - /</td><td>0(Sun), 1-5</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔣 How the Four Operators Work
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Once a minute, cron compares the current time against all five fields and runs the job only if every field matches. Each field is really just a list of allowed numbers, and the special characters are shorthand for building that list.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong className="text-gray-900 dark:text-white">* (asterisk)</strong>: every value in the field. In the minute field it means minutes 0 through 59.</li>
          <li><strong className="text-gray-900 dark:text-white">, (comma)</strong>: a list of values. <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'0 9,18 * * *'}</code> runs at 9:00 and 18:00 every day.</li>
          <li><strong className="text-gray-900 dark:text-white">- (hyphen)</strong>: an inclusive range. 9-18 in the hour field means every hour from 9 through 18.</li>
          <li><strong className="text-gray-900 dark:text-white">/ (slash)</strong>: a step. */10 gives minutes 0, 10, 20 and so on; combined with a range, 5-59/15 gives 5, 20, 35, and 50.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          A step that does not divide evenly into the field range produces uneven gaps. With */7 the job runs at minute 56 and then again at minute 0 of the next hour, only four minutes later. The slash means &quot;multiples of N within the field&quot;, not &quot;N minutes after the last run&quot;.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Patterns You Will Reach For
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
          <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded font-mono text-xs">
            <span className="text-blue-600 dark:text-blue-400">0 9 * * 1-5</span>
            <span className="ml-2 text-gray-500">Weekdays 9 AM (daily standup)</span>
          </div>
          <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded font-mono text-xs">
            <span className="text-blue-600 dark:text-blue-400">0 0 1 * *</span>
            <span className="ml-2 text-gray-500">1st of month (monthly invoice)</span>
          </div>
          <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded font-mono text-xs">
            <span className="text-blue-600 dark:text-blue-400">*/15 * * * *</span>
            <span className="ml-2 text-gray-500">Every 15 min (health check)</span>
          </div>
          <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded font-mono text-xs">
            <span className="text-blue-600 dark:text-blue-400">0 */2 * * *</span>
            <span className="ml-2 text-gray-500">Every 2 hours (backup)</span>
          </div>
          <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded font-mono text-xs">
            <span className="text-blue-600 dark:text-blue-400">30 3 * * 0</span>
            <span className="ml-2 text-gray-500">Sun 3:30 AM (weekly purge)</span>
          </div>
          <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded font-mono text-xs">
            <span className="text-blue-600 dark:text-blue-400">0 0,12 * * *</span>
            <span className="ml-2 text-gray-500">Midnight &amp; noon</span>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Footguns to Watch For
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Both day-of-month and day-of-week set?</strong> Classic cron treats them as OR, not AND, so the job fires whenever either matches. This is the most common cron bug in production.</li>
          <li><strong>Impossible dates</strong> like <span className="font-mono">0 0 30 2 *</span> never run. If you want &quot;last day of the month&quot;, you need an L extension (Quartz/Spring), which standard cron does not support.</li>
          <li><strong>Sunday is 0 or 7</strong> depending on the implementation. Stick with 0 to stay portable across Linux, AWS, and Kubernetes.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 Syntax Differences Between Platforms
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          &quot;Cron&quot; is not one single format. Field counts and supported syntax vary by platform, and this tool reads the classic 5-field crontab form. For other dialects, paste only the five standard fields. The table below is a general reference; check each service&apos;s official documentation for the details.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">
                <th className="text-left py-2 px-2">Platform</th>
                <th className="text-left py-2 px-2">Fields</th>
                <th className="text-left py-2 px-2">Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">Linux crontab</td><td className="py-2 px-2">5</td><td className="py-2 px-2">Uses the host&apos;s system timezone</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">GitHub Actions</td><td className="py-2 px-2">5</td><td className="py-2 px-2">UTC, 5-minute minimum interval, runs may be delayed under load</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">Kubernetes CronJob</td><td className="py-2 px-2">5</td><td className="py-2 px-2">Timezone can be set with spec.timeZone</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">AWS EventBridge</td><td className="py-2 px-2">6 (adds year)</td><td className="py-2 px-2">Day of month or day of week must be ?</td></tr>
              <tr><td className="py-2 px-2">Spring / Quartz</td><td className="py-2 px-2">6 (seconds first)</td><td className="py-2 px-2">Supports extensions such as L, W, and #</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 Known Limitations of This Tool
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Preview window</strong>: next run times are searched within roughly four years from now, so monthly, yearly, and even leap-day (Feb 29) schedules are shown. Impossible dates such as 0 0 30 2 * simply produce an empty list.</li>
          <li><strong>Day of month plus day of week</strong>: when neither field is *, the preview follows classic (Vixie) cron and uses OR, so a day matches if either field matches. If one of them is *, only the other field decides.</li>
          <li><strong>No extended syntax</strong>: 6-field expressions, names like MON or JAN, and Quartz tokens such as L, W, #, and ? are not interpreted.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 p-4 text-sm">
        <p className="font-semibold text-amber-900 dark:text-amber-200 mb-1">⚠️ Timezone Checklist</p>
        <p className="text-amber-800 dark:text-amber-300">
          <strong>Cron follows the system timezone.</strong> For 9 AM EST on a UTC host, write <code className="px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-xs font-mono">0 14 * * *</code> (UTC-5).
          <strong> AWS EventBridge and GitHub Actions are UTC-only</strong> — always verify TZ per platform before shipping.
        </p>
      </div>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'What is the difference between cron and crontab?',
            answer: 'cron is the background daemon that wakes up every minute and runs whatever is due. crontab is the per-user file that lists those jobs; you edit it with "crontab -e" and inspect with "crontab -l". Each Linux user has an independent crontab.',
          },
          {
            question: 'How do I schedule something every few seconds?',
            answer: 'Standard cron has minute-level resolution, period. For sub-minute precision, switch to a scheduler that accepts a 6-field expression with seconds at the front: node-cron, Quartz, Spring @Scheduled, or APScheduler. Alternatively, run the job every minute and have the script sleep/loop internally.',
          },
          {
            question: 'My server is on UTC but I want jobs at 9 AM EST. What do I write?',
            answer: 'cron always uses the system timezone. With a UTC host, 9 AM EST (UTC-5) becomes 14:00 UTC, i.e. "0 14 * * *". Some managed services like AWS EventBridge are UTC-only regardless of region, so always verify TZ for each platform.',
          },
          {
            question: 'Whose timezone is used for the "next run" preview here?',
            answer: 'Your browser&apos;s local timezone. If you are previewing a cron that will deploy to a UTC server, mentally subtract your offset—or temporarily switch your OS clock to UTC for an exact match.',
          },
          {
            question: 'Does it understand shortcuts like @daily or @hourly?',
            answer: 'No. The parser only reads numeric 5-field expressions. @daily is equivalent to 0 0 * * *, @hourly to 0 * * * *, and @weekly to 0 0 * * 0, so enter the numeric form to preview those schedules.',
          },
        ]}
      />
    </div>
  );
}
