'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

export function LineBreakRemoverEn() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');

  const removeLineBreaks = () => {
    setOutput(input.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim());
  };

  const removeAllWhitespace = () => {
    setOutput(input.replace(/\s+/g, ''));
  };

  const normalizeWhitespace = () => {
    setOutput(input.replace(/[ \t]+/g, ' ').replace(/\n\s*\n/g, '\n\n').trim());
  };

  const removeEmptyLines = () => {
    setOutput(
      input
        .split('\n')
        .filter((line) => line.trim())
        .join('\n')
    );
  };

  return (
    <div className="space-y-2">
      {/* Input */}
      <div>
        <Textarea
          label="Enter Text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter text to remove line breaks..."
          rows={6}
        />
      </div>

      {/* Buttons */}
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" onClick={removeLineBreaks}>
          Line Breaks to Spaces
        </Button>
        <Button variant="secondary" onClick={removeAllWhitespace}>
          Remove All Whitespace
        </Button>
        <Button variant="secondary" onClick={normalizeWhitespace}>
          Normalize Whitespace
        </Button>
        <Button variant="secondary" onClick={removeEmptyLines}>
          Remove Empty Lines
        </Button>
      </div>

      {/* Output */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Result
          </label>
          {output && <CopyButton text={output} />}
        </div>
        <Textarea
          value={output}
          readOnly
          placeholder="Result will appear here."
          rows={6}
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
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔧 What Is a Line Break Remover?</h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">A line break remover strips or converts newline characters from text, turning multi-line content into clean, single-line or properly formatted output.</strong>{' '}
          When you copy text from <strong>PDFs, emails, or web pages</strong>, unwanted line breaks can disrupt the flow of your content.
          These stray line breaks cause formatting issues in documents, code editors, spreadsheets, and messaging apps.
          This tool offers <strong>four distinct modes</strong> — line breaks to spaces, remove all whitespace, normalize whitespace, and remove empty lines.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">💡 Common Use Cases</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Cleaning PDF-Copied Text</strong> — PDFs insert hard line breaks at the end of every visual line. Removing them restores the text into natural, flowing paragraphs.</li>
          <li><strong>Email Formatting</strong> — When pasting email content into documents or forms, stray line breaks can create messy layouts. This tool cleans them up instantly.</li>
          <li><strong>One-Lining Code Snippets</strong> — Merge multi-line SQL queries, JSON payloads, or CSV rows into a single line for use in command-line tools, API calls, or config files.</li>
          <li><strong>Social Media Posts</strong> — Convert drafts written in text editors into properly formatted posts by removing unnecessary line breaks while preserving intentional paragraph spacing.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📋 Types of Line Break Characters</h2>
        <p className="text-sm leading-relaxed mb-2">
          Different operating systems use different characters to represent line breaks. This tool automatically detects and handles all formats.
        </p>
        <ul className="text-sm leading-relaxed space-y-1 list-disc list-inside">
          <li><code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">\n</code> (LF) — Used by Unix, Linux, and macOS</li>
          <li><code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">\r\n</code> (CRLF) — Used by Windows</li>
          <li><code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">\r</code> (CR) — Used by legacy Mac OS (pre-OS X)</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🧭 How to Use</h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Paste your text</strong> — Drop the text you want to clean into the input box at the top. Short snippets and long documents work the same way.</li>
          <li><strong>Pick a mode</strong> — Click Line Breaks to Spaces, Remove All Whitespace, Normalize Whitespace, or Remove Empty Lines. The result appears in the output box as soon as you click.</li>
          <li><strong>Copy the result</strong> — Use the copy button above the output box to send the cleaned text to your clipboard, then paste it wherever you need it.</li>
          <li><strong>Compare modes</strong> — Every button works on the original text in the input box, so you can click different modes one after another to see which output fits best.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚙️ How Each Mode Works</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Line Breaks to Spaces</strong> — Replaces every line break with a single space, then collapses tabs and runs of spaces into one space and trims both ends. The output is always a single line with words still separated.</li>
          <li><strong>Remove All Whitespace</strong> — Deletes every whitespace character, including line breaks, regular spaces, and tabs. Because the spaces between words disappear too, this mode suits code, numbers, IDs, and hashes more than normal sentences.</li>
          <li><strong>Normalize Whitespace</strong> — Collapses runs of spaces and tabs into a single space and reduces two or more consecutive blank lines to one blank line. Ordinary line breaks are kept, so the paragraph layout survives.</li>
          <li><strong>Remove Empty Lines</strong> — Drops every line that is empty or contains only whitespace and keeps the remaining lines in their original order. The content of each kept line is left untouched.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📊 Same Input, Different Results</h2>
        <p className="text-sm leading-relaxed mb-3">
          The table below shows what happens to a short text made of the lines &quot;Hello&quot;, &quot;world&quot;, two blank lines, and &quot;Have a nice day&quot;. The <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">↵</code> symbol marks where a line break remains.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">Mode</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">Output</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              <tr>
                <td className="px-3 py-2 whitespace-nowrap">Line Breaks to Spaces</td>
                <td className="px-3 py-2"><code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">Hello world Have a nice day</code></td>
                <td className="px-3 py-2">One line, words separated</td>
              </tr>
              <tr>
                <td className="px-3 py-2 whitespace-nowrap">Remove All Whitespace</td>
                <td className="px-3 py-2"><code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">HelloworldHaveaniceday</code></td>
                <td className="px-3 py-2">Spaces between words are gone too</td>
              </tr>
              <tr>
                <td className="px-3 py-2 whitespace-nowrap">Normalize Whitespace</td>
                <td className="px-3 py-2"><code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">Hello↵world↵↵Have a nice day</code></td>
                <td className="px-3 py-2">Lines kept, blank lines reduced to one</td>
              </tr>
              <tr>
                <td className="px-3 py-2 whitespace-nowrap">Remove Empty Lines</td>
                <td className="px-3 py-2"><code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">Hello↵world↵Have a nice day</code></td>
                <td className="px-3 py-2">Lines kept, all blank lines removed</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div className="rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 p-4 text-sm">
        <p className="font-semibold text-indigo-900 dark:text-indigo-200 mb-1">💡 Which mode to pick</p>
        <p className="text-indigo-800 dark:text-indigo-300">
          Use <strong>Line Breaks to Spaces</strong> to keep words separated, <strong>Remove All Whitespace</strong> to glue everything together, or <strong>Normalize Whitespace</strong> to preserve paragraph breaks.
        </p>
      </div>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚠️ Limitations to Keep in Mind</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Paragraph breaks are lost</strong> — Line Breaks to Spaces merges intentional paragraph breaks along with the unwanted ones. If you need to keep several paragraphs, process them one at a time or try Normalize Whitespace first.</li>
          <li><strong>Hyphenated words</strong> — Text from PDFs and books often splits words with a hyphen at the end of a line. After conversion you will see something like &quot;infor- mation&quot;, which needs a manual fix.</li>
          <li><strong>Lists and tables</strong> — Content where each line carries meaning, such as bullet lists, addresses, or tabular data, becomes hard to read once flattened. Keep a copy of the original before you clean it.</li>
          <li><strong>Indentation</strong> — Normalize Whitespace collapses leading spaces and tabs to a single space, so indentation in code or poetry will not be preserved.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          { question: 'Will removing line breaks merge words together?', answer: 'Not if you use the "Line Breaks to Spaces" mode. It replaces each line break with a space so words stay separated naturally. If you want everything joined without spaces, use "Remove All Whitespace" instead.' },
          { question: 'Can I clean up text copied from a PDF?', answer: 'Absolutely. PDFs typically insert a hard line break at the end of every displayed line. Use "Line Breaks to Spaces" to convert them into a clean, continuous paragraph in one click.' },
          { question: 'What is the difference between "Normalize Whitespace" and "Line Breaks to Spaces"?', answer: '"Line Breaks to Spaces" converts all line breaks into spaces and collapses everything into a single line. "Normalize Whitespace" reduces consecutive spaces to one and trims excess blank lines, but preserves paragraph breaks (single blank lines) for readability.' },
          { question: 'Can I apply several modes in a row?', answer: 'Each button always processes the original text in the input box, so modes do not stack automatically. To chain them, copy the result, paste it back into the input box, and then click the next mode.' },
        ]}
      />
    </div>
  );
}
