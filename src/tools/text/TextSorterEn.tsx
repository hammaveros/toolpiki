'use client';

import { useState, useMemo } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

type SortType = 'asc' | 'desc' | 'length-asc' | 'length-desc' | 'random' | 'reverse';

export function TextSorterEn() {
  const [input, setInput] = useState('');
  const [sortType, setSortType] = useState<SortType>('asc');
  const [caseSensitive, setCaseSensitive] = useState(false);

  const output = useMemo(() => {
    if (!input) return '';

    let lines = input.split('\n');

    switch (sortType) {
      case 'asc':
        lines.sort((a, b) => {
          const compareA = caseSensitive ? a : a.toLowerCase();
          const compareB = caseSensitive ? b : b.toLowerCase();
          return compareA.localeCompare(compareB, 'en');
        });
        break;
      case 'desc':
        lines.sort((a, b) => {
          const compareA = caseSensitive ? a : a.toLowerCase();
          const compareB = caseSensitive ? b : b.toLowerCase();
          return compareB.localeCompare(compareA, 'en');
        });
        break;
      case 'length-asc':
        lines.sort((a, b) => a.length - b.length);
        break;
      case 'length-desc':
        lines.sort((a, b) => b.length - a.length);
        break;
      case 'random':
        lines = lines.sort(() => Math.random() - 0.5);
        break;
      case 'reverse':
        lines = lines.reverse();
        break;
    }

    return lines.join('\n');
  }, [input, sortType, caseSensitive]);

  const sortOptions: { value: SortType; label: string }[] = [
    { value: 'asc', label: 'Ascending (A→Z)' },
    { value: 'desc', label: 'Descending (Z→A)' },
    { value: 'length-asc', label: 'By Length (Short→Long)' },
    { value: 'length-desc', label: 'By Length (Long→Short)' },
    { value: 'random', label: 'Random' },
    { value: 'reverse', label: 'Reverse' },
  ];

  return (
    <div className="space-y-2">
      {/* Input */}
      <div>
        <Textarea
          label="Enter Text (sorted by line)"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter text to sort, one item per line..."
          rows={8}
        />
      </div>

      {/* Sort options */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {sortOptions.map((option) => (
            <Button
              key={option.value}
              variant={sortType === option.value ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setSortType(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>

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
          placeholder="Sorted text will appear here."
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
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📋 What is a Text Sorter?</h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">A text sorter rearranges multiple lines of text based on a specific sorting criterion.</strong>{' '}
          Whether you need to <strong>alphabetize names</strong>, organize keywords, sort entries <strong>by length</strong>, or <strong>shuffle randomly</strong>, this tool handles it instantly.
          Instead of manually cutting, pasting, and reordering, you can sort <strong>hundreds of lines in a single click</strong> with consistent results.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔄 Available Sort Types</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Ascending (A to Z)</strong> — Sorts lines in alphabetical order. Perfect for organizing name lists, glossaries, bibliographies, and reference materials.</li>
          <li><strong>Descending (Z to A)</strong> — Sorts lines in reverse alphabetical order. Useful for reverse indexes or when you need the opposite of standard alphabetical sorting.</li>
          <li><strong>By Length (Short to Long / Long to Short)</strong> — Sorts lines based on character count. Great for data analysis, identifying outliers, or reviewing UI string lengths.</li>
          <li><strong>Random Shuffle</strong> — Randomizes the order of all lines. Ideal for creating random sequences, shuffling quiz questions, assigning presentation order, or drawing names for a giveaway.</li>
          <li><strong>Reverse</strong> — Flips the current order of lines without any alphabetical sorting. Handy when you want to read a list from bottom to top.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">💡 Common Use Cases</h2>
        <ul className="text-sm leading-relaxed space-y-1 list-disc list-inside">
          <li>Alphabetize student rosters, attendee lists, or membership directories</li>
          <li>Quickly sort data copied from spreadsheets or CSV files</li>
          <li>Organize blog tags, SEO keywords, or metadata lists</li>
          <li>Sort import statements, variable names, or config entries in code</li>
          <li>Randomly shuffle items for team assignments or giveaway draws</li>
          <li>Use case-sensitive mode for precise sorting control</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🧭 How to Use the Text Sorter</h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Paste your list</strong> — Type one item per line, or paste a column copied from a spreadsheet, a text editor, or a document. Each line break marks a new item.</li>
          <li><strong>Pick a sort type</strong> — Click Ascending, Descending, one of the two length options, Random, or Reverse. There is no separate run button: the result updates as soon as you change the text or an option.</li>
          <li><strong>Set case sensitivity</strong> — Tick the Case Sensitive box if capitalization should matter. It only affects the alphabetical options.</li>
          <li><strong>Copy the result</strong> — Use the copy button above the result box to send the sorted text to your clipboard, then paste it wherever you need it.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔍 How the Sorting Works</h2>
        <p className="text-sm leading-relaxed mb-3">
          Alphabetical sorting does not simply compare raw character codes. It uses your browser&apos;s built-in <strong>English locale comparison rules</strong>, which order letters the way a dictionary would.
          With Case Sensitive turned off, every line is converted to lowercase before comparing, so &quot;Apple&quot; and &quot;apple&quot; are treated as the same word and keep their original relative order.
        </p>
        <p className="text-sm leading-relaxed">
          Length sorting counts the characters in each line, including spaces and any trailing whitespace. Reverse ignores content entirely and just flips the order you entered.
          Random mixes the lines so you get a different arrangement each time the option is applied.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📊 Example Results</h2>
        <p className="text-sm leading-relaxed mb-3">
          Suppose the input is five lines: banana, Kiwi, apple, Cherry, fig. Here is what each sort type produces.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">Sort type</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">Result</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2">Ascending</td>
                <td className="px-3 py-2">apple, banana, Cherry, fig, Kiwi</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2">Descending</td>
                <td className="px-3 py-2">Kiwi, fig, Cherry, banana, apple</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2">Short to Long</td>
                <td className="px-3 py-2">fig, Kiwi, apple, banana, Cherry</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2">Reverse</td>
                <td className="px-3 py-2">fig, Cherry, apple, Kiwi, banana</td>
              </tr>
              <tr>
                <td className="px-3 py-2">Random</td>
                <td className="px-3 py-2">Different every time</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs leading-relaxed mt-2 text-gray-500 dark:text-gray-400">
          Lines of equal length (banana and Cherry are both six characters) keep the order in which they were entered.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚠️ Limitations to Keep in Mind</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Numbers are compared as text</strong> — &quot;10&quot; comes before &quot;2&quot; because the comparison goes character by character, not by numeric value. Pad numbers with leading zeros (01, 02, 10) if numeric order matters.</li>
          <li><strong>Whitespace is preserved</strong> — Leading spaces can change where a line lands, and spaces count toward length. Trim your lines first if that is not what you want.</li>
          <li><strong>Duplicates are kept</strong> — The sorter does not remove repeated lines. Use a dedicated duplicate remover if you need a unique list.</li>
          <li><strong>Emoji and some symbols</strong> may be counted as two or more characters internally, so length sorting can look slightly off for those lines.</li>
          <li><strong>Random is for casual use</strong> — It is fine for picking a presentation order or shuffling quiz questions, but formal prize draws that require provable fairness should use an audited method.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 p-4 text-sm">
        <p className="font-semibold text-indigo-900 dark:text-indigo-200 mb-1">💡 Sorting tip</p>
        <p className="text-indigo-800 dark:text-indigo-300">
          Keep <strong>case-sensitive OFF</strong> for natural human-readable lists. Turn it <strong>ON</strong> only when matching code identifiers or constants where case carries meaning.
        </p>
      </div>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          { question: 'How does the tool handle mixed-case text?', answer: 'By default, sorting is case-insensitive, meaning "Apple" and "apple" are treated equally. With Case Sensitive enabled, words are still grouped alphabetically, but capitalization is used to order words that are otherwise spelled the same.' },
          { question: 'Are blank lines included in the sort?', answer: 'Yes, blank lines are treated as valid lines and included in the sorting process. Since blank lines have zero length, they will appear at the top when sorting by length in ascending order.' },
          { question: 'Is there a limit to how many lines I can sort?', answer: 'There is no hard limit since all processing happens in your browser. However, extremely large texts with tens of thousands of lines may take a moment to process. For typical use cases, sorting is nearly instantaneous.' },
          { question: 'Is my text sent to a server?', answer: 'No. All sorting happens locally in your browser, and the list you paste is not uploaded anywhere. That makes it suitable for tidying rosters or other lists you would rather keep private.' },
        ]}
      />
    </div>
  );
}
