'use client';

import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FaqSection } from '@/components/ui/FaqItem';

interface MeetingInput {
  participants: string;
  duration: string;
  avgSalary: string;
}

export function MeetingCostCalculatorEn() {
  const [input, setInput] = useState<MeetingInput>({
    participants: '',
    duration: '',
    avgSalary: '75000',
  });

  const result = useMemo(() => {
    const participants = parseInt(input.participants) || 0;
    const duration = parseInt(input.duration) || 0;
    const avgSalary = parseInt(input.avgSalary) || 0;

    if (participants === 0 || duration === 0 || avgSalary === 0) {
      return null;
    }

    // Annual salary → hourly rate (2080 work hours: 52 weeks × 40 hours)
    const hourlyRate = avgSalary / 2080;
    const minuteRate = hourlyRate / 60;

    // Meeting cost calculation
    const totalMinutes = participants * duration;
    const totalCost = totalMinutes * minuteRate;

    // Monthly cost (assuming 22 work days)
    const monthlyCost = totalCost * 22;

    return {
      totalCost: Math.round(totalCost),
      hourlyRate: Math.round(hourlyRate),
      totalManHours: (totalMinutes / 60).toFixed(1),
      monthlyCost: Math.round(monthlyCost),
    };
  }, [input]);

  const handleChange = (field: keyof MeetingInput) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const presetSalaries = [
    { label: '$50K', value: '50000' },
    { label: '$75K', value: '75000' },
    { label: '$100K', value: '100000' },
    { label: '$150K', value: '150000' },
  ];

  const presetDurations = [
    { label: '30 min', value: '30' },
    { label: '1 hour', value: '60' },
    { label: '1.5 hours', value: '90' },
    { label: '2 hours', value: '120' },
  ];

  return (
    <div className="space-y-2">
      {/* Participants */}
      <Input
        label="Number of Participants"
        type="number"
        min="1"
        value={input.participants}
        onChange={handleChange('participants')}
        placeholder="e.g., 5"
      />

      {/* Meeting Duration */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Meeting Duration (minutes)
        </label>
        <div className="flex gap-2 mb-2">
          {presetDurations.map((preset) => (
            <Button
              key={preset.value}
              variant={input.duration === preset.value ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setInput((prev) => ({ ...prev, duration: preset.value }))}
            >
              {preset.label}
            </Button>
          ))}
        </div>
        <Input
          type="number"
          min="1"
          value={input.duration}
          onChange={handleChange('duration')}
          placeholder="Enter custom"
        />
      </div>

      {/* Average Salary */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Average Annual Salary ($)
        </label>
        <div className="flex gap-2 mb-2">
          {presetSalaries.map((preset) => (
            <Button
              key={preset.value}
              variant={input.avgSalary === preset.value ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setInput((prev) => ({ ...prev, avgSalary: preset.value }))}
            >
              {preset.label}
            </Button>
          ))}
        </div>
        <Input
          type="number"
          min="1"
          value={input.avgSalary}
          onChange={handleChange('avgSalary')}
          placeholder="Enter custom"
        />
      </div>

      {/* Result */}
      {result && (
        <Card variant="bordered" className="p-6">
          <div className="text-center mb-4">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
              Meeting Cost
            </p>
            <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">
              ${result.totalCost.toLocaleString()}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm border-t border-gray-200 dark:border-gray-700 pt-4">
            <div className="text-center">
              <p className="text-gray-500 dark:text-gray-400">Total Man-Hours</p>
              <p className="font-medium text-lg">{result.totalManHours} hrs</p>
            </div>
            <div className="text-center">
              <p className="text-gray-500 dark:text-gray-400">Hourly Rate</p>
              <p className="font-medium text-lg">${result.hourlyRate.toLocaleString()}</p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 text-center">
            <p className="text-xs text-gray-400 dark:text-gray-500">
              If this meeting happens daily, monthly cost would be
            </p>
            <p className="text-xl font-semibold text-orange-600 dark:text-orange-400">
              ${result.monthlyCost.toLocaleString()}
            </p>
          </div>
        </Card>
      )}

      {/* Note */}
      <p className="text-xs text-gray-400 dark:text-gray-500">
        * Based on 2,080 annual work hours (40 hrs/week). Estimates only.
      </p>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💰 What is Meeting Cost Calculator?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Meeting Cost Calculator visualizes the hidden labor costs of meetings.</strong>{' '}
          Enter <strong>participants, duration, and average salary</strong> to calculate meeting costs in dollars.
          Uses the standard <strong>2,080 annual work hours</strong> (40 hours × 52 weeks) to derive hourly rates.
          Make better decisions about <strong>which meetings are truly necessary</strong> for productivity.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Key Point</p>
          <p className="text-blue-800 dark:text-blue-300">When a "quick sync" reveals a <strong>$500+</strong> price tag, it becomes a powerful argument for reshaping meeting culture.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📝 How to Use It
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>Enter the <strong>number of participants</strong>. Count everyone who actually sits in the meeting, including the presenter and the note-taker.</li>
          <li>Pick the <strong>meeting duration in minutes</strong>. Use the 30 min, 1 hour, 1.5 hours or 2 hours buttons, or type a custom value such as 45.</li>
          <li>Set the <strong>average annual salary</strong>. Presets cover $50K, $75K, $100K and $150K, and the default is $75K. You can also type any amount.</li>
          <li>As soon as all three fields are filled, the result appears: the <strong>cost of this meeting</strong>, <strong>total man-hours</strong> (people × time), the <strong>hourly rate</strong> per person, and the <strong>monthly cost</strong> if the same meeting happened every workday.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Meeting Cost Examples
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Scenario</th>
                <th className="text-left py-2 px-2">Setup</th>
                <th className="text-left py-2 px-2">Cost/Meeting</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Daily standup</td><td>5 people × 15min × $75K</td><td className="font-mono">~$45</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Team weekly</td><td>10 people × 60min × $75K</td><td className="font-mono">~$360</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Executive strategy</td><td>8 people × 120min × $150K</td><td className="font-mono">~$1,150</td></tr>
              <tr><td className="py-2 px-2 font-medium">Company all-hands</td><td>100 people × 60min × $75K</td><td className="font-mono">~$3,600</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧮 The Formula, Step by Step
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          The math is simple: <strong>annual salary ÷ 2,080 hours = hourly rate</strong>. Divide by 60 for a per-minute rate,
          then multiply by <strong>participants × minutes</strong> to get the labor cost of one meeting.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Salary</th>
                <th className="text-left py-2 px-2">Hourly (2,080h)</th>
                <th className="text-left py-2 px-2">Per minute</th>
                <th className="text-left py-2 px-2">5 people × 30 min</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">$50K</td><td className="font-mono">~$24.04</td><td className="font-mono">~$0.40</td><td className="font-mono">~$60</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">$75K</td><td className="font-mono">~$36.06</td><td className="font-mono">~$0.60</td><td className="font-mono">~$90</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">$100K</td><td className="font-mono">~$48.08</td><td className="font-mono">~$0.80</td><td className="font-mono">~$120</td></tr>
              <tr><td className="py-1.5 px-2 font-mono">$150K</td><td className="font-mono">~$72.12</td><td className="font-mono">~$1.20</td><td className="font-mono">~$180</td></tr>
            </tbody>
          </table>
        </div>

        <div className="mt-4 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 p-4 text-sm leading-relaxed">
          <p className="font-semibold text-gray-900 dark:text-white mb-2">✏️ Worked example</p>
          <p className="mb-2">Six people meet for 45 minutes, and the average salary is $90,000:</p>
          <ul className="space-y-1 list-disc list-inside">
            <li>Hourly rate: $90,000 ÷ 2,080 = about <strong>$43.27</strong></li>
            <li>Per minute: $43.27 ÷ 60 = about $0.72</li>
            <li>Total time: 6 × 45 min = 270 min = <strong>4.5 man-hours</strong></li>
            <li>Meeting cost: 270 × $0.7212 = about <strong>$195</strong></li>
            <li>If held every workday (22 days): about <strong>$4,284</strong> per month</li>
          </ul>
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">The calculator only rounds the final numbers, so a hand calculation with rounded steps may differ by a dollar or so.</p>
        </div>

        <p className="text-sm leading-relaxed mt-3">
          Keep in mind this is a <strong>salary-only floor</strong>. What an employer actually pays also includes payroll taxes, health insurance,
          retirement contributions, equipment and office space. A common rule of thumb is to treat the fully loaded cost as roughly
          1.2 to 1.4 times salary, so scale the results up if you want a more realistic figure.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔁 Think in Years for Recurring Meetings
        </h2>
        <p className="text-sm leading-relaxed">
          A single meeting rarely looks expensive. Recurring ones add a multiplier. The monthly figure in the result assumes the meeting
          runs <strong>every workday</strong>, so for a weekly meeting it is more useful to multiply the single cost by 52.
          The team weekly in the table above (10 people × 60 min × $75K, about $360.58 per session) adds up to roughly <strong>$18,750 a year</strong>.
          Trimming it to 45 minutes cuts each session by a quarter and saves about $4,690 a year, and dropping from 10 to 7 attendees
          saves about $5,625. If a meeting cannot be cancelled, shortening it or shrinking the invite list is the next best move.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⏳ Hidden Costs the Number Misses
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Preparation and follow-up</strong>: building slides, writing notes and sharing action items all happen outside the meeting slot.</li>
          <li><strong>Context switching</strong>: after leaving a meeting, it takes time to get back into deep work on the task you dropped.</li>
          <li><strong>Fragmented gaps</strong>: a 30-minute hole between two meetings is often too short to start anything substantial, so it gets lost.</li>
          <li><strong>Silent attendees</strong>: people who only listen cost exactly as much as people who speak. Shared notes may serve them better.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          Clustering meetings into one block of the day, for example the morning, leaves a longer uninterrupted stretch for focused work.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Tips to Reduce Meeting Costs
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Send an agenda first</strong>: list the topics and the decision you need in the invite. People arrive prepared and side discussions shrink. If you cannot write the goal in one line, the meeting may not be needed yet.</li>
          <li><strong>Timebox it</strong>: default to 30 or 45 minutes instead of an hour, and give each agenda item a slot. When time runs out, agree on next steps and owners and end on time.</li>
          <li><strong>Minimize attendees</strong>: invite only the people needed for the decision and send notes to everyone else. Because cost scales directly with headcount, this has the most immediate effect.</li>
          <li><strong>Async alternatives</strong>: use docs or chat for status updates that need no discussion.</li>
          <li><strong>Standing meetings</strong>: short check-ins naturally stay shorter when everyone stands.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Limitations
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>Only salary is used. Taxes, benefits and overhead are not included.</li>
          <li>Only time spent in the meeting is counted, not preparation or recovery time.</li>
          <li>The value a meeting creates, such as a fast decision or an avoided misunderstanding, is not measured. A high cost does not automatically mean a bad meeting.</li>
          <li>Results are estimates for decision-making, not figures for payroll or accounting.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Why does meeting cost matter?',
            answer: 'Meetings are invisible costs. A 5-person, 1-hour meeting consumes 5 hours of work time. Visualizing costs helps eliminate unnecessary meetings and enables better decision-making.',
          },
          {
            question: 'How is 2,080 hours calculated?',
            answer: 'It\'s the standard annual work hours: 40 hours/week × 52 weeks = 2,080 hours. Actual hours are less after holidays and PTO, so real hourly rates may be higher.',
          },
          {
            question: 'What if attendees have very different salaries?',
            answer: 'Enter the average salary of the group. Because the total is just the sum of each hourly rate, a correct average gives the same result. For example, two people at $150K and four at $75K average $100K, and a 60-minute meeting costs about $288.',
          },
          {
            question: 'What if some people join late or leave early?',
            answer: 'Split attendees into groups by how long they stayed, calculate each group separately, and add the results. For example, calculate 4 people × 60 min and 2 people × 20 min, then sum them.',
          },
          {
            question: 'Is my salary data stored anywhere?',
            answer: 'No. The calculation runs entirely in your browser, and nothing you enter is sent to a server or saved.',
          },
        ]}
      />
    </div>
  );
}
