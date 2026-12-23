'use client';

import { useState, useMemo } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';
import { Button } from '@/components/ui/Button';

type MessageType = 'email' | 'slack' | 'sms' | 'twitter';

interface LengthGuide {
  optimal: number;
  max: number;
  label: string;
}

const guides: Record<MessageType, LengthGuide> = {
  email: { optimal: 150, max: 500, label: 'Email' },
  slack: { optimal: 100, max: 300, label: 'Slack/Teams' },
  sms: { optimal: 140, max: 160, label: 'SMS' },
  twitter: { optimal: 200, max: 280, label: 'Twitter/X' },
};

export function MessageLengthCheckerEn() {
  const [text, setText] = useState('');
  const [type, setType] = useState<MessageType>('email');

  const analysis = useMemo(() => {
    const charCount = text.length;
    const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
    const lineCount = text ? text.split('\n').length : 0;
    const guide = guides[type];

    // Status determination
    let status: 'short' | 'optimal' | 'long' | 'too-long';
    let statusText: string;
    let statusColor: string;

    if (charCount === 0) {
      status = 'short';
      statusText = 'Enter text';
      statusColor = 'text-gray-400';
    } else if (charCount < guide.optimal * 0.3) {
      status = 'short';
      statusText = 'Short';
      statusColor = 'text-yellow-600 dark:text-yellow-400';
    } else if (charCount <= guide.optimal) {
      status = 'optimal';
      statusText = 'Optimal';
      statusColor = 'text-green-600 dark:text-green-400';
    } else if (charCount <= guide.max) {
      status = 'long';
      statusText = 'Slightly Long';
      statusColor = 'text-orange-600 dark:text-orange-400';
    } else {
      status = 'too-long';
      statusText = 'Too Long';
      statusColor = 'text-red-600 dark:text-red-400';
    }

    // Progress (based on max)
    const progress = Math.min((charCount / guide.max) * 100, 100);
    const optimalProgress = (guide.optimal / guide.max) * 100;

    return {
      charCount,
      wordCount,
      lineCount,
      status,
      statusText,
      statusColor,
      progress,
      optimalProgress,
      guide,
    };
  }, [text, type]);

  const typeOptions: { value: MessageType; label: string }[] = [
    { value: 'email', label: 'Email' },
    { value: 'slack', label: 'Slack/Teams' },
    { value: 'sms', label: 'SMS' },
    { value: 'twitter', label: 'Twitter/X' },
  ];

  return (
    <div className="space-y-2">
      {/* Message type selection */}
      <div className="flex gap-2">
        {typeOptions.map((option) => (
          <Button
            key={option.value}
            variant={type === option.value ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setType(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>

      {/* Text input */}
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Enter your message..."
        rows={6}
      />

      {/* Result */}
      <Card variant="bordered" className="p-4">
        {/* Status display */}
        <div className="flex items-center justify-between mb-4">
          <span className={`text-2xl font-bold ${analysis.statusColor}`}>
            {analysis.statusText}
          </span>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {analysis.charCount} / {analysis.guide.max} chars
          </span>
        </div>

        {/* Progress bar */}
        <div className="relative h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          {/* Optimal zone indicator */}
          <div
            className="absolute top-0 h-full bg-green-200 dark:bg-green-900"
            style={{ width: `${analysis.optimalProgress}%` }}
          />
          {/* Current progress */}
          <div
            className={`absolute top-0 h-full transition-all duration-200 ${
              analysis.status === 'too-long'
                ? 'bg-red-500'
                : analysis.status === 'long'
                ? 'bg-orange-500'
                : analysis.status === 'optimal'
                ? 'bg-green-500'
                : 'bg-blue-500'
            }`}
            style={{ width: `${analysis.progress}%` }}
          />
        </div>

        {/* Guidelines */}
        <div className="flex justify-between text-xs text-gray-400 dark:text-gray-500 mt-1">
          <span>0</span>
          <span>Optimal {analysis.guide.optimal}</span>
          <span>Max {analysis.guide.max}</span>
        </div>

        {/* Detailed info */}
        <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 text-center">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Characters</p>
            <p className="font-medium">{analysis.charCount}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Words</p>
            <p className="font-medium">{analysis.wordCount}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Lines</p>
            <p className="font-medium">{analysis.lineCount}</p>
          </div>
        </div>
      </Card>

      {/* Tips */}
      <div className="text-xs text-gray-400 dark:text-gray-500 space-y-1">
        <p>• Email: Keep summary under 150 chars, then elaborate</p>
        <p>• Slack/Teams: Keep readable without scrolling</p>
        <p>• SMS: Over 160 chars may split into multiple messages</p>
        <p>• Twitter/X: Maximum 280 characters</p>
      </div>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <section className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700 space-y-6">
      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">What is a Message Length Checker?</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          <strong className="text-gray-900 dark:text-white">A message length checker ensures your messages fit within the recommended character limits for different communication platforms.</strong>{' '}
          Emails with subject lines under <strong>50 characters</strong> and body summaries under <strong>150 characters</strong> tend to have higher open and response rates.
          Slack and Teams messages are most effective under <strong>100 characters</strong> so recipients read them without scrolling.
          Standard SMS messages are limited to <strong>160 characters</strong> for Latin-based text — exceeding this causes message segmentation and increased costs.
          Twitter/X enforces a <strong>280-character cap</strong> for standard posts.
        </p>
      </div>

      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">How to Use</h2>
        <ol className="list-decimal pl-5 space-y-1.5 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          <li>Pick a channel with the buttons at the top: <strong>Email, Slack/Teams, SMS, or Twitter/X</strong>. Each channel has its own optimal and maximum length.</li>
          <li>Type or paste your message into the text box. Results update as you type.</li>
          <li>Read the status label (Short, Optimal, Slightly Long, Too Long) and the &quot;current / max chars&quot; counter next to it.</li>
          <li>Check the progress bar. The light green zone marks the optimal range; when the bar turns orange or red, it is time to trim.</li>
          <li>Use the character, word, and line counts below the bar to spot long paragraphs or too many line breaks.</li>
        </ol>
      </div>

      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">How the Status Is Calculated</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 mb-3">
          The status is based on character count only. Under 30% of the optimal length shows &quot;Short&quot;, up to the optimal length shows &quot;Optimal&quot;, up to the maximum shows &quot;Slightly Long&quot;, and anything beyond the maximum shows &quot;Too Long&quot;.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700 text-gray-900 dark:text-white">
                <th className="text-left py-2 px-2">Channel</th>
                <th className="text-left py-2 px-2">Short</th>
                <th className="text-left py-2 px-2">Optimal</th>
                <th className="text-left py-2 px-2">Slightly Long</th>
                <th className="text-left py-2 px-2">Too Long</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 dark:text-gray-400">
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">Email</td><td>under 45</td><td>up to 150</td><td>up to 500</td><td>over 500</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">Slack/Teams</td><td>under 30</td><td>up to 100</td><td>up to 300</td><td>over 300</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">SMS</td><td>under 42</td><td>up to 140</td><td>up to 160</td><td>over 160</td></tr>
              <tr><td className="py-1.5 px-2">Twitter/X</td><td>under 60</td><td>up to 200</td><td>up to 280</td><td>over 280</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 mt-3">
          &quot;Short&quot; is not an error. A quick &quot;Got it, thanks&quot; is perfectly fine. Treat it as a prompt to double-check that a request or announcement still includes the essentials, such as the date, place, or owner.
        </p>
      </div>

      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Platform Limits at a Glance</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          SMS using <strong>GSM-7 encoding</strong> supports up to 160 characters per segment, while <strong>Unicode messages</strong> (non-Latin scripts or special characters) are limited to 70 characters per segment.
          iOS push notifications typically display around <strong>110 characters</strong> on the lock screen, though this varies by device and settings.
          Many email clients show only a short preview line, so keeping preview text under roughly <strong>90 characters</strong> helps it display in full.
          The tool provides real-time visual feedback with a <strong>progress bar and status indicators</strong> (Short, Optimal, Slightly Long, Too Long).
        </p>
      </div>

      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">How SMS Segments Work</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 mb-3">
          When a text goes over the single-message limit, phones send it as several linked segments and reassemble them on arrival. Each segment reserves a few characters for the linking header, so the usable space per segment shrinks.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700 text-gray-900 dark:text-white">
                <th className="text-left py-2 px-2">Encoding</th>
                <th className="text-left py-2 px-2">Single message</th>
                <th className="text-left py-2 px-2">Per segment when split</th>
                <th className="text-left py-2 px-2">Triggered by</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 dark:text-gray-400">
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">GSM-7</td><td>160 chars</td><td>153 chars</td><td>Basic Latin letters, digits, common punctuation</td></tr>
              <tr><td className="py-1.5 px-2">UCS-2 (Unicode)</td><td>70 chars</td><td>67 chars</td><td>Emoji, accented or non-Latin characters</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 mt-3">
          For example, a 200-character plain-English text is sent as two segments (153 + 47). Add a single emoji and the whole message switches to Unicode, so the same text needs three segments. Smart quotes pasted from a word processor can have the same effect.
        </p>
      </div>

      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Practical Use Cases</h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          <li><strong>Appointment and delivery texts</strong>: confirm a template stays within one segment before sending it to a large list.</li>
          <li><strong>Team announcements</strong>: trim a Slack or Teams update to around 100 characters and move the details into a thread or linked doc.</li>
          <li><strong>Work emails</strong>: put the request and deadline in the first 150 characters, then add background below.</li>
          <li><strong>Social posts</strong>: draft a Twitter/X post and see how much room is left before the 280 mark.</li>
        </ul>
      </div>

      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Limitations to Keep in Mind</h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          <li>The thresholds are general readability guidelines, not official platform rules or carrier pricing.</li>
          <li>Spaces and line breaks count as one character each. The line count equals the number of line breaks plus one.</li>
          <li>Counts use the browser&apos;s string length, so some emoji are counted as two or more characters.</li>
          <li>The tool does not detect SMS encoding or segment count; use the table above to estimate segments.</li>
          <li>Twitter/X weighs some content differently (for example, links are counted at a fixed length), so the platform&apos;s own counter is the final word.</li>
        </ul>
      </div>

      <div className="rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 p-4 text-sm">
        <p className="font-semibold text-indigo-900 dark:text-indigo-200 mb-1">💡 Cost tip</p>
        <p className="text-indigo-800 dark:text-indigo-300">
          For bulk SMS campaigns, every extra segment multiplies cost. Stay under <strong>160 characters per message</strong> to keep sending fees minimal.
        </p>
      </div>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          { question: 'What happens if my SMS exceeds 160 characters?', answer: 'SMS messages over 160 characters are automatically split into multiple segments. Each segment is billed separately, and the maximum per-segment length drops to 153 characters due to concatenation headers.' },
          { question: 'What is the ideal email subject line length?', answer: 'A common guideline is 30 to 50 characters. Mobile mail apps often show only the first part of a subject line, so front-loading the key words is recommended.' },
          { question: 'Does the character count include spaces?', answer: 'Yes, spaces are counted as characters on all platforms. This is important because SMS and Twitter/X limits include spaces in their character count calculations.' },
          { question: 'Can I set my own limits for another channel?', answer: 'Not at the moment. The tool offers four fixed presets: Email, Slack/Teams, SMS, and Twitter/X. For other channels, pick the closest preset and compare the raw character count with the limit you need.' },
          { question: 'Is my message sent to a server?', answer: 'No. All counting happens in your browser, and the text you enter is not uploaded or stored, so you can safely check drafts that contain customer details.' },
        ]}
      />

      <div className="flex gap-4 text-sm">
        <a href="/en" className="text-blue-600 hover:underline">&larr; Home</a>
        <a href="/en/tools/character-counter-en" className="text-blue-600 hover:underline">Character Counter &rarr;</a>
      </div>
    </section>
  );
}
