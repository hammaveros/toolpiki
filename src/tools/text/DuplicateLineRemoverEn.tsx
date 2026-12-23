'use client';

import { useState, useMemo } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

export function DuplicateLineRemoverEn() {
  const [input, setInput] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(true);
  const [trimLines, setTrimLines] = useState(true);

  const result = useMemo(() => {
    if (!input) return { output: '', originalCount: 0, uniqueCount: 0, removedCount: 0 };

    let lines = input.split('\n');
    const originalCount = lines.length;

    if (trimLines) {
      lines = lines.map((line) => line.trim());
    }

    const seen = new Set<string>();
    const uniqueLines: string[] = [];

    for (const line of lines) {
      const key = caseSensitive ? line : line.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        uniqueLines.push(line);
      }
    }

    return {
      output: uniqueLines.join('\n'),
      originalCount,
      uniqueCount: uniqueLines.length,
      removedCount: originalCount - uniqueLines.length,
    };
  }, [input, caseSensitive, trimLines]);

  return (
    <div className="space-y-2">
      {/* Input */}
      <div>
        <Textarea
          label="Enter Text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter text with duplicate lines to remove..."
          rows={8}
        />
      </div>

      {/* Options */}
      <div className="flex flex-wrap gap-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={caseSensitive}
            onChange={(e) => setCaseSensitive(e.target.checked)}
            className="w-4 h-4"
          />
          <span className="text-sm text-gray-700 dark:text-gray-300">
            Case Sensitive
          </span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={trimLines}
            onChange={(e) => setTrimLines(e.target.checked)}
            className="w-4 h-4"
          />
          <span className="text-sm text-gray-700 dark:text-gray-300">
            Trim Whitespace
          </span>
        </label>
      </div>

      {/* Stats */}
      {input && (
        <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
          <span>Original: {result.originalCount} lines</span>
          <span>Result: {result.uniqueCount} lines</span>
          <span className="text-red-500">Removed: {result.removedCount} lines</span>
        </div>
      )}

      {/* Output */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Result
          </label>
          {result.output && <CopyButton text={result.output} />}
        </div>
        <Textarea
          value={result.output}
          readOnly
          placeholder="Deduplicated text will appear here."
          rows={8}
          className="bg-gray-50 dark:bg-gray-800/50"
        />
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
          What is Duplicate Line Remover?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">The Duplicate Line Remover scans text line by line and automatically removes repeated lines, keeping only the first occurrence.</strong>{' '}
          Instead of manually comparing and deleting duplicates, simply <strong>paste your text</strong> and get
          a clean, deduplicated result instantly. It is widely used for <strong>server logs</strong>, refining datasets, removing
          duplicate email addresses, tidying up code, and many other text processing tasks.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Paste your text:</strong> Drop your list or log into the input box. Each line is treated as one unit of comparison.</li>
          <li><strong>Pick your options:</strong> Toggle &quot;Case Sensitive&quot; and &quot;Trim Whitespace&quot; to match your data. Both are turned on by default.</li>
          <li><strong>Check the stats:</strong> The original line count, result line count, and number of removed lines appear as soon as you type. If the numbers look off, revisit the options.</li>
          <li><strong>Copy the result:</strong> Use the copy button at the top right of the result area to send the cleaned text to your clipboard.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          There is no run button. The result is recalculated instantly whenever you edit the input or change an option.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ How Duplicates Are Detected
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          The tool splits your text at every line break and reads the lines from top to bottom. It keeps a set of lines it has already seen:
          if a line is new, it goes into the result; if it is already in the set, it is skipped. That is why <strong>the first occurrence always wins</strong> and
          the remaining lines keep their original relative order.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Whole-line matching only:</strong> Two lines must match exactly (after the selected options are applied). Lines that merely share a few words are kept.</li>
          <li><strong>With case sensitivity off:</strong> Lines are lowercased only for comparison. The output keeps the original spelling of the first occurrence, so if <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">Apple</code> appears before <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">apple</code>, you get <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">Apple</code>.</li>
          <li><strong>With trimming on:</strong> Leading and trailing whitespace is removed from the output lines too, not just during comparison. Turn it off if you need to keep code indentation intact.</li>
          <li><strong>Line counting:</strong> The original count is the number of pieces after splitting on line breaks, so a trailing line break at the end of your text adds one empty line to the count.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔎 How the Options Change the Result
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          The same input can produce different results depending on the two options. Take these five lines as an example:
        </p>
        <pre className="p-3 rounded bg-gray-900 text-gray-100 text-xs font-mono overflow-x-auto">
{`john@example.com
JOHN@example.com
  john@example.com
mary@example.com
mary@example.com`}
        </pre>
        <div className="overflow-x-auto text-sm mt-3">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Case Sensitive</th>
                <th className="text-left py-2 px-2">Trim Whitespace</th>
                <th className="text-left py-2 px-2">Lines Kept</th>
                <th className="text-left py-2 px-2">What Happens</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">On</td><td>Off</td><td className="font-mono">4</td><td>Capitalization and indentation both count as differences</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">On</td><td>On</td><td className="font-mono">3</td><td>Only the indentation difference is merged</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">Off</td><td>Off</td><td className="font-mono">3</td><td>Only the capitalization difference is merged</td></tr>
              <tr><td className="py-2 px-2">Off</td><td>On</td><td className="font-mono">2</td><td>Most aggressive merging</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          Email addresses are generally treated as case-insensitive in practice, so for mailing lists the last setting usually works best.
          For code, IDs, or tokens where capitalization matters, keep case sensitivity on.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          Common Use Cases
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Server Log Cleanup:</strong> When the same error messages or request logs repeat, removing duplicates helps you quickly identify core issues.</li>
          <li><strong>Email and Contact Lists:</strong> After merging contacts from multiple sources, eliminate duplicate email addresses or phone numbers in one step.</li>
          <li><strong>Data Cleaning:</strong> Extract <strong>only unique entries</strong> from CSV or plain text data to create a clean dataset ready for analysis.</li>
          <li><strong>Code Cleanup:</strong> Quickly find and remove duplicated import statements, configuration values, or list items.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          Options Explained
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Case Sensitive:</strong> When enabled, <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">Hello</code> and <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">hello</code> are treated as different lines. When disabled, capitalization variations are considered duplicates.</li>
          <li><strong>Trim Whitespace:</strong> Strips leading and trailing whitespace before comparison, so lines that <strong>differ only in indentation</strong> are treated as duplicates.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Things to Check Before You Deduplicate
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Invisible characters:</strong> Trailing spaces or Windows line endings (CRLF) can make lines look identical while being different. Turning on Trim Whitespace handles most of these cases.</li>
          <li><strong>When repetition is information:</strong> If you need to know how many times an error occurred in a log, count the occurrences before removing duplicates.</li>
          <li><strong>Merged CSV files:</strong> Combining several files can leave header rows scattered through the data. Only one header will remain, but it may not end up at the top.</li>
          <li><strong>No sorting:</strong> The tool keeps the original order. If you need alphabetical order, sort the result separately.</li>
          <li><strong>Duplicates within a line:</strong> Repeated values inside a single line, such as a comma-separated list, are not touched. Put one item per line first.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 p-4 text-sm">
        <p className="font-semibold text-indigo-900 dark:text-indigo-200 mb-1">💡 Quick tip</p>
        <p className="text-indigo-800 dark:text-indigo-300">
          Turn <strong>case-sensitive off</strong> for emails and usernames, but keep it <strong>on for code or identifiers</strong> where capitalization carries meaning.
        </p>
      </div>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Are blank lines also removed as duplicates?',
            answer: 'Yes, if there are multiple blank lines, only the first one is kept and the rest are removed. If you need to preserve all blank lines, you should process only the non-empty lines separately.',
          },
          {
            question: 'Is the original order of lines preserved?',
            answer: 'Yes, the original order is maintained after deduplication. The tool keeps the first occurrence of each line and removes any subsequent duplicates while preserving the sequence.',
          },
          {
            question: 'Are lines with only whitespace differences treated as duplicates?',
            answer: 'If the "Trim Whitespace" option is enabled, leading and trailing spaces and tabs are removed before comparison, so lines that differ only in indentation are treated as duplicates. If disabled, whitespace differences are preserved.',
          },
          {
            question: 'Lines look identical, so why are they not removed?',
            answer: 'This is usually caused by trailing spaces or Windows line endings (CRLF). Turning on "Trim Whitespace" fixes most cases. If the lines differ only in capitalization, turn off "Case Sensitive".',
          },
          {
            question: 'Is my text sent to a server?',
            answer: 'No. All processing happens inside your browser, and the text you enter is not uploaded or stored. You can clean up sensitive lists such as customer emails without sending them anywhere.',
          },
        ]}
      />
    </div>
  );
}
