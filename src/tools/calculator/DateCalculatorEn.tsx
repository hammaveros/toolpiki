'use client';

import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';

// new Date('YYYY-MM-DD') parses as UTC and can shift a day in some time zones, so parse into local parts instead
type YMD = { y: number; m: number; d: number }; // m: 0-11

function daysInMonth(y: number, m: number): number {
  const date = new Date(0);
  date.setUTCFullYear(y, m + 1, 0);
  return date.getUTCDate();
}

function parseYMD(str: string): YMD | null {
  const match = /^(\d{4,})-(\d{2})-(\d{2})$/.exec(str);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const d = Number(match[3]);
  if (m < 0 || m > 11 || d < 1 || d > daysInMonth(y, m)) return null;
  return { y, m, d };
}

function toLocalDate({ y, m, d }: YMD): Date {
  const date = new Date(2000, 0, 1);
  date.setFullYear(y, m, d); // setFullYear keeps years 0-99 from mapping to 19xx
  return date;
}

function formatYMD(date: Date): string {
  const y = String(date.getFullYear()).padStart(4, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function todayString(): string {
  return formatYMD(new Date());
}

// Day serial number, unaffected by daylight saving time
function dayNumber({ y, m, d }: YMD): number {
  const date = new Date(0);
  date.setUTCFullYear(y, m, d);
  return Math.round(date.getTime() / 86400000);
}

// Same day n months later, clamped to the last day of the target month
function addMonthsClamped({ y, m, d }: YMD, n: number): YMD {
  const total = y * 12 + m + n;
  const ty = Math.floor(total / 12);
  const tm = total - ty * 12;
  return { y: ty, m: tm, d: Math.min(d, daysInMonth(ty, tm)) };
}

// Calendar difference in years/months/days (from <= to)
function calendarDiff(from: YMD, to: YMD): { years: number; months: number; days: number } {
  let totalMonths = (to.y - from.y) * 12 + (to.m - from.m);
  if (totalMonths > 0 && dayNumber(addMonthsClamped(from, totalMonths)) > dayNumber(to)) {
    totalMonths -= 1;
  }
  if (totalMonths < 0) totalMonths = 0;
  const anchor = addMonthsClamped(from, totalMonths);
  return {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
    days: dayNumber(to) - dayNumber(anchor),
  };
}

export function DateCalculatorEn() {
  const [startDate, setStartDate] = useState(todayString);
  const [endDate, setEndDate] = useState('');
  const [addDays, setAddDays] = useState('');
  const [mode, setMode] = useState<'diff' | 'add'>('diff');

  const dateDiff = useMemo(() => {
    const start = parseYMD(startDate);
    const end = parseYMD(endDate);
    if (!start || !end) return null;

    const diffDays = dayNumber(end) - dayNumber(start);
    const absDays = Math.abs(diffDays);
    const { years, months, days } =
      diffDays >= 0 ? calendarDiff(start, end) : calendarDiff(end, start);
    const weeks = Math.floor(absDays / 7);

    return {
      days: diffDays,
      absDays,
      years,
      months,
      remainingDays: days,
      weeks,
      hours: absDays * 24,
      isPast: diffDays < 0,
    };
  }, [startDate, endDate]);

  const addResult = useMemo(() => {
    const base = parseYMD(startDate);
    if (!base) return null;

    const days = addDays === '' ? 0 : parseInt(addDays, 10);
    if (isNaN(days)) return null;

    const date = toLocalDate(base);
    date.setDate(date.getDate() + days);
    if (isNaN(date.getTime())) return null;

    return {
      date: formatYMD(date),
      formatted: date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long',
      }),
      days,
    };
  }, [startDate, addDays]);

  const setToday = () => {
    setStartDate(todayString());
  };

  return (
    <div className="space-y-2">
      {/* Mode selection */}
      <div className="flex gap-2">
        <Button
          variant={mode === 'diff' ? 'primary' : 'secondary'}
          onClick={() => setMode('diff')}
        >
          Date Difference
        </Button>
        <Button
          variant={mode === 'add' ? 'primary' : 'secondary'}
          onClick={() => setMode('add')}
        >
          Add/Subtract Days
        </Button>
      </div>

      {mode === 'diff' ? (
        <>
          {/* Date difference */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Start Date
                </label>
                <Button variant="ghost" size="sm" onClick={setToday}>
                  Today
                </Button>
              </div>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  End Date
                </label>
              </div>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          {/* Results */}
          {dateDiff && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <ResultCard
                label="Total Days"
                value={`${dateDiff.absDays} days`}
                highlight
              />
              <ResultCard label="Total Weeks" value={`${dateDiff.weeks} weeks`} />
              <ResultCard label="Total Hours" value={`${dateDiff.hours} hours`} />
              <ResultCard
                label="Breakdown"
                value={`${dateDiff.years}y ${dateDiff.months}m ${dateDiff.remainingDays}d`}
              />
            </div>
          )}

          {dateDiff && (
            <p className="text-center text-gray-600 dark:text-gray-400">
              {dateDiff.isPast ? (
                <>
                  End date is{' '}
                  <strong className="text-red-500">{dateDiff.absDays} days before</strong>{' '}
                  the start date.
                </>
              ) : dateDiff.days === 0 ? (
                'Same date.'
              ) : (
                <>
                  End date is{' '}
                  <strong className="text-blue-600 dark:text-blue-400">
                    {dateDiff.absDays} days after
                  </strong>{' '}
                  the start date.
                </>
              )}
            </p>
          )}
        </>
      ) : (
        <>
          {/* Add/subtract days */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Base Date
                </label>
                <Button variant="ghost" size="sm" onClick={setToday}>
                  Today
                </Button>
              </div>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Days to Add/Subtract
                </label>
              </div>
              <Input
                type="number"
                value={addDays}
                onChange={(e) => setAddDays(e.target.value)}
                placeholder="Positive: add, Negative: subtract"
              />
            </div>
          </div>

          {/* Quick buttons */}
          <div className="flex flex-wrap gap-2">
            {[7, 30, 90, 180, 365, -7, -30].map((days) => (
              <Button
                key={days}
                variant="secondary"
                size="sm"
                onClick={() => setAddDays(String(days))}
              >
                {days > 0 ? `+${days}` : days} days
              </Button>
            ))}
          </div>

          {/* Result */}
          {addResult && (
            <Card variant="bordered" className="p-4 text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                Result Date
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {addResult.formatted}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {addResult.date}
              </p>
            </Card>
          )}
        </>
      )}

      <SeoContent />
    </div>
  );
}

function ResultCard({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <Card
      variant="bordered"
      className={`p-4 text-center ${
        highlight ? 'border-blue-500 dark:border-blue-400' : ''
      }`}
    >
      <div
        className={`text-xl font-bold ${
          highlight
            ? 'text-blue-600 dark:text-blue-400'
            : 'text-gray-900 dark:text-white'
        }`}
      >
        {value}
      </div>
      <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
        {label}
      </div>
    </Card>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📅 What is Date Calculator?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Date Calculator computes the duration between two dates or adds/subtracts days from a specific date.</strong>{' '}
          Use it for <strong>event countdowns, project deadlines, contract periods, and travel planning</strong>.
          Results are shown in multiple formats: <strong>days, weeks, hours, and years/months/days</strong> breakdown.
          <strong>Quick buttons</strong> let you apply common intervals (7, 30, 90 days) with one click.
          Everything runs directly in your browser, and the dates you enter are not stored or sent anywhere.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Key Point</p>
          <p className="text-blue-800 dark:text-blue-300">
            <strong>Total days, weeks, and hours</strong> are based on the real calendar, so leap years and months of different lengths are counted correctly.
            The <strong>years/months/days breakdown</strong> is also calendar-based: it steps through real months, so March 1 to June 1 shows exactly &quot;0y 3m 0d&quot;.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use
        </h2>
        <p className="text-sm leading-relaxed mb-2 font-semibold text-gray-900 dark:text-white">Date Difference</p>
        <ol className="text-sm leading-relaxed space-y-1 list-decimal list-inside mb-4">
          <li>Select the <strong>Date Difference</strong> mode at the top.</li>
          <li>Pick a start date. It defaults to today, and the <strong>Today</strong> button resets it at any time.</li>
          <li>Pick an end date. Total days, total weeks, total hours, and the breakdown appear instantly.</li>
          <li>Read the line below the results to see whether the end date falls after or before the start date, and by how many days.</li>
        </ol>
        <p className="text-sm leading-relaxed mb-2 font-semibold text-gray-900 dark:text-white">Add/Subtract Days</p>
        <ol className="text-sm leading-relaxed space-y-1 list-decimal list-inside">
          <li>Switch to <strong>Add/Subtract Days</strong> and choose a base date.</li>
          <li>Type a positive number to move forward or a negative number to move back. Quick buttons cover +7, +30, +90, +180, +365, -7, and -30 days.</li>
          <li>The result date appears with its weekday (for example, Monday, March 2, 2026), plus the same date in YYYY-MM-DD format.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 Understanding the Results
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Take a start date of 2026-03-01 and an end date of 2026-06-01. March (31) + April (30) + May (31) gives 92 days. Here is how each result is produced:
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Result</th>
                <th className="text-left py-2 px-2">How it is calculated</th>
                <th className="text-left py-2 px-2">Example</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Total Days</td><td className="py-2 px-2">End date minus start date (calendar-based)</td><td className="py-2 px-2">92 days</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Total Weeks</td><td className="py-2 px-2">Total days divided by 7, rounded down</td><td className="py-2 px-2">13 weeks</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Total Hours</td><td className="py-2 px-2">Total days times 24</td><td className="py-2 px-2">2208 hours</td></tr>
              <tr><td className="py-2 px-2 font-medium">Breakdown</td><td className="py-2 px-2">Whole calendar years and months stepped from the start date, plus the remaining days</td><td className="py-2 px-2">0y 3m 0d</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          If the start day does not exist in a later month (for example, January 31 plus one month), it is clamped to that month&apos;s last day. So January 31 to March 1 in a non-leap year shows &quot;0y 1m 1d&quot;.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Date Calculation Use Cases
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Scenario</th>
                <th className="text-left py-2 px-2">Mode</th>
                <th className="text-left py-2 px-2">Example</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Event countdown</td><td>Date Difference</td><td>Days until exam/wedding?</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Contract expiry</td><td>Add Days</td><td>365 days from today?</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Employment period</td><td>Date Difference</td><td>Days since start date</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Return window</td><td>Add Days</td><td>Which weekday is 30 days after delivery?</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Free trial end</td><td>Add Days</td><td>When does a 90-day trial run out?</td></tr>
              <tr><td className="py-2 px-2 font-medium">Backward planning</td><td>Subtract Days</td><td>When to book 30 days before trip?</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧮 Difference vs. Inclusive Counting
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          The date difference shown here is simply <strong>the end date minus the start date</strong>. The start date counts and the end date does not, so March 1 to March 10 returns 9 days.
          Many real-world situations count both the first and the last day instead (inclusive counting). In that case, add 1 to the result.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Situation</th>
                <th className="text-left py-2 px-2">How to count</th>
                <th className="text-left py-2 px-2">Mar 1 to Mar 10</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Countdown, time remaining</td><td className="py-2 px-2">Use result as is</td><td className="py-2 px-2">9 days</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Hotel stay (nights)</td><td className="py-2 px-2">Use result as is</td><td className="py-2 px-2">9 nights</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Festival or event length</td><td className="py-2 px-2">Result + 1</td><td className="py-2 px-2">10 days</td></tr>
              <tr><td className="py-2 px-2 font-medium">Anniversary (day 1 = first day)</td><td className="py-2 px-2">Result + 1</td><td className="py-2 px-2">Day 10</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          Note: Whether a legal or contractual period includes the first day depends on the contract or the applicable rules. Treat these results as a reference and check the original document for important deadlines.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Date Calculation Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Business days</strong>: Subtract about 2/7 from total days for weekday estimate</li>
          <li><strong>Leap years</strong>: Periods including Feb 29 have 366 days per year</li>
          <li><strong>Time zones</strong>: For international dates, consider time zone differences</li>
          <li><strong>Inclusive counting</strong>: Add 1 to include both start and end dates</li>
          <li><strong>Find a weekday</strong>: Enter 0 in Add/Subtract mode to see which day of the week the base date falls on</li>        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Limitations
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>No holiday or weekend handling</strong>: Every day counts the same, so adjust manually if you need working days.</li>
          <li><strong>Month-end clamping</strong>: When the start date falls on the 29th to 31st, shorter months are clamped to their last day, so the breakdown may differ by a day from other counting conventions.</li>
          <li><strong>Whole days only</strong>: There is no time-of-day input. Total hours is total days times 24 and ignores daylight saving time changes.</li>
          <li><strong>Gregorian calendar only</strong>: Lunar or other calendar systems are not supported.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'How do I calculate a 100-day anniversary?',
            answer: 'In "Add Days" mode, add 99 days to your start date (the day you met). Day 1 is the starting day, so day 100 is 99 days later.',
          },
          {
            question: 'Can I calculate past dates?',
            answer: 'Yes, in "Add/Subtract Days" mode, enter a negative number to calculate past dates. For example, -30 gives you the date 30 days ago.',
          },
          {
            question: 'What happens if the end date is earlier than the start date?',
            answer: 'The calculator still works. Total days is shown as a positive number, and the message below the results states in red that the end date is that many days before the start date.',
          },
          {
            question: 'How is the years/months/days breakdown calculated?',
            answer: 'It steps forward from the start date one calendar month at a time, finds the largest number of whole months that does not pass the end date, and shows what is left as days. Leap years and month lengths are fully accounted for, and a day that does not exist in a month (such as the 31st) is clamped to that month\'s last day.',
          },
          {
            question: 'Can I calculate dates many years ahead?',
            answer: 'Yes. Any date the date picker accepts works, and typing a large number such as 3650 in the days field returns a date roughly ten years later.',
          },
        ]}
      />
    </div>
  );
}
