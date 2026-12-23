'use client';

import { useState, useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';

interface DiffLine {
  type: 'equal' | 'add' | 'remove';
  content: string;
  lineNum1?: number;
  lineNum2?: number;
}

const MAX_LINES = 50000;

// Myers diff algorithm (same as Git's O(ND) algorithm)
function computeDiff(text1: string, text2: string): DiffLine[] {
  const lines1 = text1.split('\n');
  const lines2 = text2.split('\n');
  const m = lines1.length;
  const n = lines2.length;

  if (m === 0 && n === 0) return [];
  if (m === 0) return lines2.map((l, i) => ({ type: 'add' as const, content: l, lineNum2: i + 1 }));
  if (n === 0) return lines1.map((l, i) => ({ type: 'remove' as const, content: l, lineNum1: i + 1 }));

  const max = m + n;
  const vSize = 2 * max + 1;
  const v = new Int32Array(vSize);
  v.fill(-1);
  const offset = max;
  v[offset + 1] = 0;

  const trace: Int32Array[] = [];

  let found = false;
  for (let d = 0; d <= max; d++) {
    const vCopy = new Int32Array(v);
    trace.push(vCopy);

    for (let k = -d; k <= d; k += 2) {
      let x: number;
      if (k === -d || (k !== d && v[offset + k - 1] < v[offset + k + 1])) {
        x = v[offset + k + 1];
      } else {
        x = v[offset + k - 1] + 1;
      }
      let y = x - k;

      while (x < m && y < n && lines1[x] === lines2[y]) {
        x++;
        y++;
      }

      v[offset + k] = x;

      if (x >= m && y >= n) {
        found = true;
        break;
      }
    }
    if (found) break;
  }

  type Edit = { type: 'equal' | 'add' | 'remove'; x: number; y: number };
  const edits: Edit[] = [];
  let cx = m, cy = n;

  for (let d = trace.length - 1; d >= 0; d--) {
    const vd = trace[d];
    const k = cx - cy;

    let prevK: number;
    if (k === -d || (k !== d && vd[offset + k - 1] < vd[offset + k + 1])) {
      prevK = k + 1;
    } else {
      prevK = k - 1;
    }

    const prevX = vd[offset + prevK];
    const prevY = prevX - prevK;

    while (cx > prevX && cy > prevY) {
      cx--;
      cy--;
      edits.push({ type: 'equal', x: cx, y: cy });
    }

    if (d > 0) {
      if (cx === prevX) {
        cy--;
        edits.push({ type: 'add', x: cx, y: cy });
      } else {
        cx--;
        edits.push({ type: 'remove', x: cx, y: cy });
      }
    }
  }

  edits.reverse();

  return edits.map((e) => {
    if (e.type === 'equal') {
      return { type: 'equal', content: lines1[e.x], lineNum1: e.x + 1, lineNum2: e.y + 1 };
    } else if (e.type === 'remove') {
      return { type: 'remove', content: lines1[e.x], lineNum1: e.x + 1 };
    } else {
      return { type: 'add', content: lines2[e.y], lineNum2: e.y + 1 };
    }
  });
}

export function CodeDiffEn() {
  const [code1, setCode1] = useState('');
  const [code2, setCode2] = useState('');
  const [diffResult, setDiffResult] = useState<DiffLine[]>([]);
  const [viewMode, setViewMode] = useState<'split' | 'unified'>('unified');
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const lines1Count = code1.split('\n').length;
  const lines2Count = code2.split('\n').length;
  const isTooLong = lines1Count > MAX_LINES || lines2Count > MAX_LINES;

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      if (isTooLong) {
        setError(`Text is too long (max ${MAX_LINES.toLocaleString()} lines)`);
        setDiffResult([]);
        return;
      }
      if (code1 || code2) {
        try {
          setError(null);
          setDiffResult(computeDiff(code1, code2));
        } catch {
          setError('Text is too long to compare.');
          setDiffResult([]);
        }
      } else {
        setError(null);
        setDiffResult([]);
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [code1, code2, isTooLong]);

  const stats = {
    added: diffResult.filter(d => d.type === 'add').length,
    removed: diffResult.filter(d => d.type === 'remove').length,
    unchanged: diffResult.filter(d => d.type === 'equal').length,
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Textarea
          label="Original Code"
          value={code1}
          onChange={(e) => setCode1(e.target.value)}
          placeholder="Enter original code..."
          rows={20}
          className="font-mono text-sm"
        />
        <Textarea
          label="Modified Code"
          value={code2}
          onChange={(e) => setCode2(e.target.value)}
          placeholder="Enter modified code..."
          rows={20}
          className="font-mono text-sm"
        />
      </div>

      <div className="flex gap-2 items-center">
        <Button
          variant={viewMode === 'unified' ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => setViewMode('unified')}
        >
          Unified View
        </Button>
        <Button
          variant={viewMode === 'split' ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => setViewMode('split')}
        >
          Split View
        </Button>
        {diffResult.length > 0 && !error && (
          <span className="ml-auto text-sm text-gray-500">
            <span className="text-green-600">+{stats.added}</span>
            {' / '}
            <span className="text-red-600">-{stats.removed}</span>
            {' / '}
            <span className="text-gray-400">{stats.unchanged} unchanged</span>
          </span>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-500 dark:text-red-400 text-center py-2">{error}</p>
      )}

      {diffResult.length > 0 && !error && (
        <Card variant="bordered" className="overflow-hidden">
          {viewMode === 'unified' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm font-mono">
                <tbody>
                  {diffResult.map((line, idx) => (
                    <tr
                      key={idx}
                      className={
                        line.type === 'add'
                          ? 'bg-green-50 dark:bg-green-900/20'
                          : line.type === 'remove'
                          ? 'bg-red-50 dark:bg-red-900/20'
                          : ''
                      }
                    >
                      <td className="w-12 px-2 py-0.5 text-right text-gray-400 select-none border-r border-gray-200 dark:border-gray-700">
                        {line.lineNum1 || ''}
                      </td>
                      <td className="w-12 px-2 py-0.5 text-right text-gray-400 select-none border-r border-gray-200 dark:border-gray-700">
                        {line.lineNum2 || ''}
                      </td>
                      <td className="w-6 px-2 py-0.5 text-center select-none">
                        {line.type === 'add' && <span className="text-green-600">+</span>}
                        {line.type === 'remove' && <span className="text-red-600">-</span>}
                      </td>
                      <td className="px-2 py-0.5 whitespace-pre">
                        {line.content || ' '}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-2 divide-x divide-gray-200 dark:divide-gray-700">
              <div className="overflow-x-auto">
                <table className="w-full text-sm font-mono">
                  <tbody>
                    {diffResult.filter(d => d.type !== 'add').map((line, idx) => (
                      <tr
                        key={idx}
                        className={line.type === 'remove' ? 'bg-red-50 dark:bg-red-900/20' : ''}
                      >
                        <td className="w-12 px-2 py-0.5 text-right text-gray-400 select-none border-r border-gray-200 dark:border-gray-700">
                          {line.lineNum1 || ''}
                        </td>
                        <td className="px-2 py-0.5 whitespace-pre">
                          {line.content || ' '}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm font-mono">
                  <tbody>
                    {diffResult.filter(d => d.type !== 'remove').map((line, idx) => (
                      <tr
                        key={idx}
                        className={line.type === 'add' ? 'bg-green-50 dark:bg-green-900/20' : ''}
                      >
                        <td className="w-12 px-2 py-0.5 text-right text-gray-400 select-none border-r border-gray-200 dark:border-gray-700">
                          {line.lineNum2 || ''}
                        </td>
                        <td className="px-2 py-0.5 whitespace-pre">
                          {line.content || ' '}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </Card>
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
          🔍 What is Code Diff?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Compare two versions of text line by line and spot every change instantly.</strong>{' '}
          Additions show in <strong>green</strong>, deletions in <strong>red</strong>. Powered by the <strong>Myers diff algorithm</strong> (same as Git),
          it handles up to <strong>50,000 lines</strong> in the browser. Code never leaves your machine, so it&apos;s safe for <strong>internal code and configs</strong>.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📝 How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>Paste the earlier version into the <strong>Original Code</strong> box on the left.</li>
          <li>Paste the newer version into the <strong>Modified Code</strong> box on the right.</li>
          <li>There is no compare button: about 0.3 seconds after you stop typing, the result appears automatically and refreshes whenever either side changes.</li>
          <li>Switch between <strong>Unified View</strong> and <strong>Split View</strong> to choose a layout.</li>
          <li>Check the summary in the top right (<span className="text-green-600 dark:text-green-400">+added</span> / <span className="text-red-600 dark:text-red-400">-removed</span> / unchanged line counts) to gauge the size of the change, then scan the highlighted rows for details.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 View Modes
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium mb-1">Unified View</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Shows all changes sequentially in one column. Best for understanding overall flow
            </p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium mb-1">Split View</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Shows original and modified side by side. Best for line-by-line comparison
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Use Cases
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>Preview changes before <strong>Pull Request</strong> review</li>
          <li>Compare config files <strong>before/after library updates</strong></li>
          <li>Compare text data like <strong>SQL queries, configs, API responses</strong></li>
          <li>Compare two versions when resolving <strong>merge conflicts</strong></li>
          <li>Review code that an <strong>AI assistant refactored</strong> against your original before accepting it</li>
          <li>Find what changed in a server config such as <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">nginx.conf</code> between yesterday and today during an incident</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧠 How the Myers Diff Algorithm Works
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          A diff algorithm looks for the <strong>shortest list of edits</strong> that turns the original into the modified version.
          Both inputs are split into lines, the longest run of lines the two sides share (the longest common subsequence) is kept as unchanged,
          and everything else is expressed as deletions and insertions. Eugene Myers published this approach in 1986, and its running time grows with
          the number of differences rather than only the file size, so a large file with a small change is still quick to compare.
        </p>
        <p className="text-sm leading-relaxed">
          This tool has no separate &quot;modified&quot; state. If only part of a line changes, that line appears as a <strong>removed original line plus an added new line</strong>.
          Editing three lines therefore usually shows up in the summary as something like +3 / -3.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔎 Reading the Result
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">Marker</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 text-green-600 dark:text-green-400 font-mono">+ green row</td>
                <td className="px-3 py-2">Line exists only in the modified version (added)</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 text-red-600 dark:text-red-400 font-mono">- red row</td>
                <td className="px-3 py-2">Line exists only in the original (removed)</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-mono">plain row</td>
                <td className="px-3 py-2">Line is identical on both sides</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-mono">two number columns</td>
                <td className="px-3 py-2">In Unified View, the original line number and the modified line number. A line that exists on only one side leaves the other number blank.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ Tips for Cleaner Diffs
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>Run <strong>JSON or YAML</strong> through the same formatter before comparing so indentation differences do not create noise.</li>
          <li>When comparing logs, strip <strong>timestamp columns</strong> first so only real content changes remain.</li>
          <li>Expand <strong>minified code</strong> with a formatter first. On a single very long line, a one-character change marks the whole line as changed.</li>
          <li>For inputs over <strong>50,000 lines</strong>, split them into smaller chunks or narrow down the affected files with <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">git diff --stat</code> first.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📌 Limitations to Know
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>No ignore-whitespace option.</strong> Different indentation width, tabs versus spaces, or trailing spaces make two lines count as different.</li>
          <li><strong>Comparison is case-sensitive.</strong> Changing only the case of SQL keywords still shows as a change.</li>
          <li>If only one side ends with a final newline, an empty line may appear as added or removed at the bottom.</li>
          <li>Split View renders the two sides as separate tables, so when added and removed counts differ, rows on the left and right can drift out of alignment. Use Unified View when exact positions matter.</li>
          <li>Results are shown on screen only. There is no syntax highlighting and no export to a patch file.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 p-4 text-sm">
        <p className="font-semibold text-amber-900 dark:text-amber-200 mb-1">⚠️ Watch for Fake Diffs</p>
        <p className="text-amber-800 dark:text-amber-300">
          Different line endings (<strong>CRLF vs LF</strong>) or a leading <strong>BOM</strong> mark every line as changed even when content matches.
          Normalize line endings in your editor before pasting.
        </p>
      </div>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'How is this different from Git diff?',
            answer: 'Git diff shows file changes in a Git repository, while this tool compares any two texts directly. Useful in non-Git environments or for comparing non-file data.',
          },
          {
            question: 'Can it handle large code files?',
            answer: 'Using the Myers diff algorithm, large files can be compared efficiently. Supports up to 50,000 lines.',
          },
          {
            question: 'Does it support character-level comparison?',
            answer: 'Currently only line-level comparison is supported. For character-level comparison, use the Text Diff tool.',
          },
          {
            question: 'Do I need to pick a programming language?',
            answer: 'No. The tool does not parse syntax; it compares plain lines of text, so JavaScript, Python, SQL, YAML, Markdown, or ordinary prose can all be pasted as they are.',
          },
          {
            question: 'Is my code uploaded anywhere?',
            answer: 'No. The comparison runs entirely in your browser and nothing is stored on a server. Closing or refreshing the page clears both inputs, so copy anything you want to keep first.',
          },
        ]}
      />
    </div>
  );
}
