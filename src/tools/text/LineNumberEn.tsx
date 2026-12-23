'use client';

import { useState, useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';
import { CopyButton } from '@/components/ui/CopyButton';

type Mode = 'add' | 'remove';

interface AddOptions {
  startNumber: number;
  separator: string;
  padding: boolean;
}

export function LineNumberEn() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState<Mode>('add');
  const [addOptions, setAddOptions] = useState<AddOptions>({
    startNumber: 1,
    separator: '. ',
    padding: true,
  });
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      if (!input.trim()) {
        setOutput('');
        return;
      }

      const lines = input.split('\n');

      if (mode === 'add') {
        const maxLineNum = addOptions.startNumber + lines.length - 1;
        const maxWidth = String(maxLineNum).length;

        const result = lines.map((line, idx) => {
          const lineNum = addOptions.startNumber + idx;
          const numStr = addOptions.padding
            ? String(lineNum).padStart(maxWidth, ' ')
            : String(lineNum);
          return `${numStr}${addOptions.separator}${line}`;
        });

        setOutput(result.join('\n'));
      } else {
        // Remove line numbers
        const result = lines.map((line) => {
          // Various line number patterns
          // 1. "123. text" or "123: text" or "123) text" or "123 text"
          // 2. "  123. text" (with leading spaces)
          return line.replace(/^\s*\d+[\.\:\)\]\s]\s*/, '');
        });

        setOutput(result.join('\n'));
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [input, mode, addOptions]);

  const separatorPresets = [
    { label: '. ', value: '. ' },
    { label: ': ', value: ': ' },
    { label: ') ', value: ') ' },
    { label: '] ', value: '] ' },
    { label: '| ', value: '| ' },
    { label: 'Tab', value: '\t' },
  ];

  return (
    <div className="space-y-4">
      <Card variant="bordered" className="p-4">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex gap-2">
            <Button
              variant={mode === 'add' ? 'primary' : 'secondary'}
              onClick={() => setMode('add')}
            >
              Add Line Numbers
            </Button>
            <Button
              variant={mode === 'remove' ? 'primary' : 'secondary'}
              onClick={() => setMode('remove')}
            >
              Remove Line Numbers
            </Button>
          </div>

          {mode === 'add' && (
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600 dark:text-gray-400">Start:</label>
                <input
                  type="number"
                  value={addOptions.startNumber}
                  onChange={(e) =>
                    setAddOptions({ ...addOptions, startNumber: parseInt(e.target.value) || 1 })
                  }
                  className="w-20 px-2 py-1 text-center border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                  min={0}
                />
              </div>

              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600 dark:text-gray-400">Separator:</label>
                <select
                  value={addOptions.separator}
                  onChange={(e) => setAddOptions({ ...addOptions, separator: e.target.value })}
                  className="px-2 py-1 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                >
                  {separatorPresets.map((preset) => (
                    <option key={preset.value} value={preset.value}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={addOptions.padding}
                  onChange={(e) => setAddOptions({ ...addOptions, padding: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-sm">Pad Numbers</span>
              </label>
            </div>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Textarea
          label="Input Text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            mode === 'add'
              ? 'Enter text to add line numbers...'
              : 'Enter text to remove line numbers...'
          }
          rows={15}
          className="font-mono text-sm"
        />

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Result</label>
            <CopyButton text={output} />
          </div>
          <Textarea
            value={output}
            readOnly
            rows={15}
            className="font-mono text-sm bg-gray-50 dark:bg-gray-800/50"
            placeholder="Result will appear here..."
          />
        </div>
      </div>

      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Statistics</h3>
        <div className="flex gap-6 text-sm text-gray-600 dark:text-gray-400">
          <span>Total Lines: {input ? input.split('\n').length : 0}</span>
          <span>Total Characters: {input.length}</span>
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
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📝 What Is the Line Number Tool?</h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">The Line Number tool automatically prepends sequential numbers to each line of your text.</strong>{' '}
          Whether you need to reference specific lines in a <strong>code snippet</strong>, annotate a document for peer review, or organize a numbered list, this tool handles it instantly.
          It also <strong>works in reverse</strong>, stripping existing line numbers to give you clean, unnumbered content back.
          Everything runs <strong>directly in your browser</strong> with real-time results.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">💡 Use Cases</h2>
        <ul className="text-sm space-y-2 list-disc list-inside">
          <li><strong>Code Reviews & Sharing</strong> — Add line numbers to code before pasting it into emails, chat messages, or tickets so reviewers can point to exact lines.</li>
          <li><strong>Document Proofreading</strong> — Number the lines of drafts, essays, or contracts to give precise, line-level feedback during editing rounds.</li>
          <li><strong>Education & Tutorials</strong> — Numbered example code or reading passages help students quickly locate the section being discussed.</li>
          <li><strong>List Organization</strong> — Bulk-add sequential numbers to to-do items, inventory lists, or meeting agendas, or remove unwanted numbering in one click.</li>
          <li><strong>Legal & Regulatory Documents</strong> — Many legal filings require line-numbered pages; this tool lets you prepare text before final formatting.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚙️ Format Options</h2>
        <div className="text-sm space-y-3">
          <div>
            <strong className="text-gray-900 dark:text-white">Start Number</strong>
            <p className="mt-1 leading-relaxed">Set the first line number to any value you like. The default is 1, and you can change it to any positive number such as 10 or 101. If the field is cleared or set to 0, numbering falls back to 1. This is especially handy when you are extracting a section from a larger document and want to preserve the original line references.</p>
          </div>
          <div>
            <strong className="text-gray-900 dark:text-white">Separator</strong>
            <p className="mt-1 leading-relaxed">Choose the character placed between the number and the text. Six presets are available: period (.), colon (:), parenthesis ()), bracket (]), pipe (|), and tab. Pick whichever style best fits your formatting needs.</p>
          </div>
          <div>
            <strong className="text-gray-900 dark:text-white">Number Padding</strong>
            <p className="mt-1 leading-relaxed">When enabled, shorter numbers are left-padded with spaces so all lines align neatly. For example, in a 100-line text, <strong>line 1 appears as <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">  1</code></strong> to match the width of <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">100</code>. Keeps code and structured text easy to read.</p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🧭 How to Use It</h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>Pick a mode at the top: <strong>Add Line Numbers</strong> or <strong>Remove Line Numbers</strong>.</li>
          <li>In add mode, choose the start number, the separator, and whether to pad numbers. You can change these later and the result updates right away.</li>
          <li>Paste your text into the input box on the left. About 0.3 seconds after you stop typing, the result box on the right refreshes automatically.</li>
          <li>Check the statistics card below for the total line count and character count of your input. It is a quick way to confirm that the last number matches what you expected.</li>
          <li>Click the copy button above the result box and paste the output wherever you need it.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📊 Separator Output Examples</h2>
        <p className="text-sm leading-relaxed mb-3">
          Here is the same three-line text numbered from 1 with padding enabled, changing only the separator.
          Choose the style that fits the place you are pasting into, such as a chat app, spreadsheet, or document.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">Separator</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">Sample Output</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">Good For</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-mono">{'. '}</td>
                <td className="px-3 py-2 font-mono">{'1. apple'}</td>
                <td className="px-3 py-2">Plain lists and document text</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-mono">{': '}</td>
                <td className="px-3 py-2 font-mono">{'1: apple'}</td>
                <td className="px-3 py-2">Sharing code or quoting log output</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-mono">{') '}</td>
                <td className="px-3 py-2 font-mono">{'1) apple'}</td>
                <td className="px-3 py-2">Survey questions and answer choices</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-mono">{'] '}</td>
                <td className="px-3 py-2 font-mono">{'1] apple'}</td>
                <td className="px-3 py-2">Short notes and chat messages</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-mono">{'| '}</td>
                <td className="px-3 py-2 font-mono">{'1| apple'}</td>
                <td className="px-3 py-2">An editor-style gutter look</td>
              </tr>
              <tr>
                <td className="px-3 py-2">Tab</td>
                <td className="px-3 py-2 font-mono">1→apple (→ is a tab)</td>
                <td className="px-3 py-2">Pasting into Excel or Google Sheets so numbers and text land in separate columns</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔍 How Line Number Removal Works</h2>
        <p className="text-sm leading-relaxed">
          Removal mode only looks at the <strong>very beginning of each line</strong>. Optional leading whitespace is allowed, followed by digits,
          followed immediately by a period, colon, closing parenthesis, closing bracket, or whitespace (including a tab). When that pattern matches,
          the number and any spaces after it are deleted. Digits in the middle or at the end of a line are never touched, and lines that do not start
          with a number are left exactly as they are. That means a mix of numbered and unnumbered lines can be cleaned up in a single pass.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚠️ Limitations to Keep in Mind</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Indentation can be lost</strong> — Because spaces after the number are removed too, indented code may lose its leading indentation after removal. Review the result if indentation matters.</li>
          <li><strong>Content that starts with digits</strong> — Lines such as &quot;2024. Annual plan&quot; or &quot;3.14&quot; begin with a number, so their opening digits can be mistaken for a line number and removed.</li>
          <li><strong>Pipe separator</strong> — Numbers added with the pipe (|) separator are not recognized by removal mode and stay in place. If you plan to strip numbers later, the period or colon separator is a safer choice.</li>
          <li><strong>Trailing blank line</strong> — If your text ends with an extra line break, that empty last line also gets a number. Delete the final line break if you do not want it.</li>
          <li><strong>One layer at a time</strong> — If a line has two stacked numbers (for example, 1. 1. text), only the first one is removed. Run the result through removal again if needed.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 p-4 text-sm">
        <p className="font-semibold text-indigo-900 dark:text-indigo-200 mb-1">💡 Quick tip</p>
        <p className="text-indigo-800 dark:text-indigo-300">
          For code review snippets, the cleanest combo is the <strong>colon separator with padding enabled</strong>. For plain numbered lists, the <strong>period separator</strong> feels most natural.
        </p>
      </div>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          { question: 'What line number formats can the removal mode detect?', answer: 'It recognizes common patterns such as "1. text", "1: text", "1) text", and "1] text", including lines with leading whitespace. Most standard numbering styles are handled automatically.' },
          { question: 'Do blank lines receive a number?', answer: 'Yes. Every line, including empty ones, is counted and numbered. This preserves the original structure of the text and ensures accurate line references.' },
          { question: 'Is there a maximum number of lines I can process?', answer: 'There is no hard limit since the tool runs entirely in your browser. However, extremely large texts (tens of thousands of lines) may slow down processing. For typical use cases, performance is instant.' },
          { question: 'Can I pad numbers with leading zeros, like 001?', answer: 'Not at the moment. The padding option fills the left side with spaces, not zeros, to keep numbers aligned. If you need zero-padded numbers, you can post-process the result in a spreadsheet or text editor.' },
          { question: 'Is my text sent to a server?', answer: 'No. Both adding and removing line numbers happen inside your browser, and the text you enter is not uploaded anywhere. On a shared computer, it is still a good habit to clear the input when you are done.' },
        ]}
      />
    </div>
  );
}
