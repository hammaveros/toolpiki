'use client';

import { useState, useCallback } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';
import { FaqSection } from '@/components/ui/FaqItem';

type Mode = 'number' | 'list';

interface PickResult {
  values: (number | string)[];
  timestamp: Date;
}

function getSecureRandom(): number {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return array[0] / (0xffffffff + 1);
}

function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(getSecureRandom() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function RandomPickerEn() {
  const [mode, setMode] = useState<Mode>('number');

  // Number mode
  const [minNum, setMinNum] = useState('1');
  const [maxNum, setMaxNum] = useState('100');
  const [pickCount, setPickCount] = useState('6');
  const [allowDuplicates, setAllowDuplicates] = useState(false);

  // List mode
  const [listInput, setListInput] = useState('');
  const [listPickCount, setListPickCount] = useState('1');

  // Results
  const [results, setResults] = useState<PickResult[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);

  const pickNumbers = useCallback(() => {
    const min = parseInt(minNum) || 1;
    const max = parseInt(maxNum) || 100;
    const count = parseInt(pickCount) || 1;

    if (min > max) return;

    const range = max - min + 1;
    if (!allowDuplicates && count > range) return;

    setIsAnimating(true);

    setTimeout(() => {
      let picked: number[] = [];

      if (allowDuplicates) {
        for (let i = 0; i < count; i++) {
          picked.push(Math.floor(getSecureRandom() * range) + min);
        }
      } else {
        const pool = Array.from({ length: range }, (_, i) => i + min);
        const shuffled = shuffleArray(pool);
        picked = shuffled.slice(0, count).sort((a, b) => a - b);
      }

      setResults(prev => [{
        values: picked,
        timestamp: new Date()
      }, ...prev.slice(0, 9)]);

      setIsAnimating(false);
    }, 500);
  }, [minNum, maxNum, pickCount, allowDuplicates]);

  const pickFromList = useCallback(() => {
    const items = listInput
      .split('\n')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    if (items.length === 0) return;

    const count = Math.min(parseInt(listPickCount) || 1, items.length);

    setIsAnimating(true);

    setTimeout(() => {
      const shuffled = shuffleArray(items);
      const picked = shuffled.slice(0, count);

      setResults(prev => [{
        values: picked,
        timestamp: new Date()
      }, ...prev.slice(0, 9)]);

      setIsAnimating(false);
    }, 500);
  }, [listInput, listPickCount]);

  const clearResults = () => setResults([]);

  return (
    <div className="space-y-2">
      {/* Mode selection */}
      <div className="flex gap-2">
        {(['number', 'list'] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => { setMode(m); setResults([]); }}
            className={cn(
              'flex-1 py-2 px-4 rounded-lg font-medium transition-colors text-sm',
              mode === m
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            )}
          >
            {m === 'number' && 'Number Draw'}
            {m === 'list' && 'List Draw'}
          </button>
        ))}
      </div>

      {/* Number draw */}
      {mode === 'number' && (
        <Card variant="bordered" className="p-5">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Minimum
                </label>
                <Input
                  type="number"
                  value={minNum}
                  onChange={(e) => setMinNum(e.target.value)}
                  placeholder="1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Maximum
                </label>
                <Input
                  type="number"
                  value={maxNum}
                  onChange={(e) => setMaxNum(e.target.value)}
                  placeholder="100"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Count to Pick
              </label>
              <Input
                type="number"
                value={pickCount}
                onChange={(e) => setPickCount(e.target.value)}
                min="1"
                max="100"
                placeholder="6"
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={allowDuplicates}
                onChange={(e) => setAllowDuplicates(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">
                Allow duplicates
              </span>
            </label>

            <Button
              onClick={pickNumbers}
              className="w-full"
              disabled={isAnimating}
            >
              {isAnimating ? 'Drawing...' : 'Draw Numbers'}
            </Button>

            {/* Quick presets */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => { setMinNum('1'); setMaxNum('100'); setPickCount('6'); setAllowDuplicates(false); }}
                className="px-3 py-1 text-xs bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                1-100 (6 picks)
              </button>
              <button
                onClick={() => { setMinNum('1'); setMaxNum('10'); setPickCount('1'); setAllowDuplicates(false); }}
                className="px-3 py-1 text-xs bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                1-10
              </button>
              <button
                onClick={() => { setMinNum('1'); setMaxNum('50'); setPickCount('5'); setAllowDuplicates(false); }}
                className="px-3 py-1 text-xs bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                1-50 (5 picks)
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* List draw */}
      {mode === 'list' && (
        <Card variant="bordered" className="p-5">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Items (one per line)
              </label>
              <textarea
                value={listInput}
                onChange={(e) => setListInput(e.target.value)}
                placeholder={"John\nJane\nBob\nAlice"}
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Count to Pick
              </label>
              <Input
                type="number"
                value={listPickCount}
                onChange={(e) => setListPickCount(e.target.value)}
                min="1"
                placeholder="1"
              />
            </div>

            <Button
              onClick={pickFromList}
              className="w-full"
              disabled={isAnimating || listInput.trim().length === 0}
            >
              {isAnimating ? 'Drawing...' : 'Draw Items'}
            </Button>
          </div>
        </Card>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Results
            </h3>
            <button
              onClick={clearResults}
              className="text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            >
              Clear History
            </button>
          </div>

          {results.map((result, idx) => (
            <Card
              key={idx}
              variant="bordered"
              className={cn(
                'p-4',
                idx === 0 && 'ring-2 ring-blue-500'
              )}
            >
              <div className="flex flex-wrap gap-2 justify-center mb-2">
                {result.values.map((value, i) => (
                  <div
                    key={i}
                    className={cn(
                      'min-w-[48px] h-12 flex items-center justify-center rounded-full font-bold text-lg',
                      typeof value === 'number'
                        ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white'
                        : 'bg-gradient-to-br from-green-500 to-teal-600 text-white px-4'
                    )}
                  >
                    {value}
                  </div>
                ))}
              </div>
              <div className="text-xs text-center text-gray-400">
                {result.timestamp.toLocaleTimeString()}
              </div>
            </Card>
          ))}
        </div>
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
          🎲 What is Random Picker?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Random Picker generates random numbers within a range or selects items from a custom list.</strong>{' '}
          Perfect for <strong>lottery numbers, raffle draws, winner selection, and order determination</strong>.
          Uses <strong>crypto.getRandomValues</strong> for cryptographically secure, truly unpredictable results.
          Keeps a history of <strong>up to 10 previous draws</strong> for reference.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Key Point</p>
          <p className="text-blue-800 dark:text-blue-300">Uses <strong>cryptographic randomness</strong>—far more fair than <code>Math.random()</code> for raffles and contests.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Draw Mode Comparison
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Mode</th>
                <th className="text-left py-2 px-2">Input</th>
                <th className="text-left py-2 px-2">Use Case</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Number Draw</td><td>Min~Max range, count</td><td>Lottery numbers, random games</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">List Draw</td><td>Items (one per line)</td><td>Winner selection, order picking</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Allow Duplicates</td><td>Number mode option</td><td>Dice simulation</td></tr>
              <tr><td className="py-2 px-2 font-medium">No Duplicates</td><td>Number mode default</td><td>Lottery, unique winners</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use It
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Choose <strong>Number Draw</strong> or <strong>List Draw</strong> at the top, then follow the steps below.
          Switching modes clears the current draw history.
        </p>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Number Draw</strong>: enter a minimum and a maximum, then set how many numbers to pick. Tick &quot;Allow duplicates&quot; if the same number may come up more than once.</li>
          <li><strong>Quick presets</strong>: the 1-100 (6 picks), 1-10 and 1-50 (5 picks) buttons fill in the range and count for you in one click.</li>
          <li><strong>List Draw</strong>: paste names or items, one per line, and enter how many to pick. Leading and trailing spaces are trimmed and blank lines are ignored.</li>
          <li>Press <strong>Draw Numbers</strong> or <strong>Draw Items</strong>. The result appears after about half a second, and the newest draw is highlighted with a blue ring.</li>
          <li>Up to 10 previous draws stay listed below the newest one. Use <strong>Clear History</strong> to wipe them all at once.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ How the Random Draw Works
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Each random value starts as a 32-bit integer from the browser&apos;s{' '}
          <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">crypto.getRandomValues()</code>.
          That integer is divided by 2 to the power of 32, giving a number from 0 up to (but not including) 1, which is then scaled to the size of your range and rounded down.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>No duplicates</strong>: every number in the range is placed in a pool, the pool is shuffled with the <strong>Fisher-Yates algorithm</strong>, and the first N values are taken. They are then sorted from smallest to largest so they are easy to read.</li>
          <li><strong>Allow duplicates</strong>: each pick is an independent draw from the full range, so repeats are possible. Results are shown in the order they were drawn.</li>
          <li><strong>List Draw</strong>: your whole list is shuffled the same way and items are taken from the front. The output is not sorted, so the display order can be used directly as a random running order.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          Fisher-Yates produces every possible ordering with equal probability, so an entry&apos;s position in your list gives it no advantage or disadvantage.
          Unlike <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">Math.random()</code>, which is a formula-based pseudo-random generator, the Web Crypto source draws on entropy collected by the operating system, which makes the next value practically impossible to predict.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Usage Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Quick presets</strong>: Use preset buttons for common ranges like 1-100 or 1-10</li>
          <li><strong>Team order</strong>: Enter team member names and pick presentation order</li>
          <li><strong>Prize draws</strong>: Input participant list and select number of winners</li>
          <li><strong>Task assignment</strong>: Enter task list and randomly distribute</li>
          <li><strong>Full rotation</strong>: In List Draw, set the count to the total number of entries to get a complete random order in which everyone appears exactly once</li>
          <li><strong>Dice stand-in</strong>: Set 1 to 6, pick 1, with duplicates allowed, and each draw behaves like a single die roll</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎯 Running a Fair Giveaway
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Disputes over a draw rarely come from the random numbers themselves. They usually come from how the draw was run. Settle these points in advance:
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Lock the entry list first</strong> &mdash; editing the list after a draw undermines trust in the result. Publish the list before you draw.</li>
          <li><strong>Make names unique</strong> &mdash; if two people share a name, add a number or initial so the winner is unambiguous.</li>
          <li><strong>Announce redraw rules</strong> &mdash; state what happens if a winner does not respond, and when a redraw will take place.</li>
          <li><strong>Draw all winners at once</strong> &mdash; picking the full number of winners in a single draw is cleaner than running the tool repeatedly.</li>
          <li><strong>Show the process</strong> &mdash; screen-sharing or recording the draw makes the outcome far easier for participants to accept.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Things to Watch Out For
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Nothing happens when you click</strong> &mdash; this means the minimum is larger than the maximum, or duplicates are off and the count is larger than the range (for example, 11 picks from 1-10). Adjust the inputs and try again.</li>
          <li><strong>Decimals</strong> &mdash; number fields are read as whole numbers, so anything after the decimal point is dropped. An empty minimum is treated as 1 and an empty maximum as 100.</li>
          <li><strong>Very large ranges</strong> &mdash; with duplicates off, the tool builds a list of every number in the range before shuffling, so a range in the millions can make the browser slow.</li>
          <li><strong>Repeated list entries</strong> &mdash; a name entered on two lines counts as two separate entries and has twice the chance of winning. That is useful for weighting by number of entries, but remove accidental duplicates first.</li>
          <li><strong>Asking for more items than you have</strong> &mdash; in List Draw, the count is capped at the number of entries in the list.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Why are the numbers sorted in the result?',
            answer: 'With duplicates turned off, picked numbers are sorted in ascending order so they are easy to check, like lottery numbers. With duplicates allowed, and in List Draw, results are shown in the order they were drawn.',
          },
          {
            question: 'How do I draw again without picking the same winner?',
            answer: 'Every List Draw starts from the full list, so an earlier winner can come up again. Delete the winner from the list before drawing again, or pick all the winners you need in one draw, since a single draw never selects the same entry twice.',
          },
          {
            question: 'Where is the draw history stored?',
            answer: 'Draw history is stored only in browser memory. It clears when you refresh the page and is never sent to any server.',
          },
          {
            question: 'Is my participant list uploaded anywhere?',
            answer: 'No. The list you paste and the results are processed entirely inside your browser, so lists containing real names or contact details never leave your device.',
          },
          {
            question: 'How many entries can a list hold?',
            answer: 'There is no fixed limit; it depends on your browser memory, and lists of several thousand lines work fine. Very long lists may cause a brief pause right after pasting.',
          },
        ]}
      />
    </div>
  );
}
