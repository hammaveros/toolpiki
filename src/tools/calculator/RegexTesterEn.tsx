'use client';

import { useState, useMemo } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

interface MatchResult {
  match: string;
  index: number;
  groups: string[];
}

export function RegexTesterEn() {
  const [pattern, setPattern] = useState('');
  const [flags, setFlags] = useState('g');
  const [testString, setTestString] = useState('');
  const [replaceWith, setReplaceWith] = useState('');

  const flagOptions = [
    { flag: 'g', label: 'global', desc: 'Match all occurrences' },
    { flag: 'i', label: 'ignoreCase', desc: 'Case insensitive' },
    { flag: 'm', label: 'multiline', desc: 'Multiline mode' },
    { flag: 's', label: 'dotAll', desc: '. matches newlines' },
  ];

  const toggleFlag = (flag: string) => {
    if (flags.includes(flag)) {
      setFlags(flags.replace(flag, ''));
    } else {
      setFlags(flags + flag);
    }
  };

  const { error, matches, highlighted, replaced } = useMemo(() => {
    if (!pattern) {
      return { regex: null, error: null, matches: [], highlighted: testString, replaced: '' };
    }

    try {
      const re = new RegExp(pattern, flags);
      const matchResults: MatchResult[] = [];
      let match;

      if (flags.includes('g')) {
        while ((match = re.exec(testString)) !== null) {
          matchResults.push({
            match: match[0],
            index: match.index,
            groups: match.slice(1),
          });
          if (match[0].length === 0) re.lastIndex++;
        }
      } else {
        match = re.exec(testString);
        if (match) {
          matchResults.push({
            match: match[0],
            index: match.index,
            groups: match.slice(1),
          });
        }
      }

      // Highlight matches
      let hl = testString;
      if (matchResults.length > 0) {
        const parts: { text: string; isMatch: boolean }[] = [];
        let lastIndex = 0;

        matchResults.forEach((m) => {
          if (m.index > lastIndex) {
            parts.push({ text: testString.slice(lastIndex, m.index), isMatch: false });
          }
          parts.push({ text: m.match, isMatch: true });
          lastIndex = m.index + m.match.length;
        });

        if (lastIndex < testString.length) {
          parts.push({ text: testString.slice(lastIndex), isMatch: false });
        }

        hl = parts
          .map((p) => (p.isMatch ? `<mark class="bg-yellow-300 dark:bg-yellow-700">${escapeHtml(p.text)}</mark>` : escapeHtml(p.text)))
          .join('');
      }

      // Replace result
      const rep = replaceWith ? testString.replace(re, replaceWith) : '';

      return { regex: re, error: null, matches: matchResults, highlighted: hl, replaced: rep };
    } catch (e) {
      return { regex: null, error: (e as Error).message, matches: [], highlighted: testString, replaced: '' };
    }
  }, [pattern, flags, testString, replaceWith]);

  const escapeHtml = (text: string): string => {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  };

  const commonPatterns = [
    { label: 'Email', pattern: '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}' },
    { label: 'URL', pattern: 'https?:\\/\\/[^\\s]+' },
    { label: 'Phone (US)', pattern: '\\(?\\d{3}\\)?[-.\\s]?\\d{3}[-.\\s]?\\d{4}' },
    { label: 'Numbers Only', pattern: '\\d+' },
    { label: 'Letters Only', pattern: '[a-zA-Z]+' },
    { label: 'HTML Tags', pattern: '<[^>]+>' },
  ];

  return (
    <div className="space-y-4">
      <Card variant="bordered" className="p-4">
        <div className="flex gap-2 items-start flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Regex Pattern
            </label>
            <Input
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="[a-z]+"
              className="font-mono"
            />
          </div>
          <div className="flex gap-2 flex-wrap items-end">
            {flagOptions.map(({ flag, label, desc }) => (
              <Button
                key={flag}
                variant={flags.includes(flag) ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => toggleFlag(flag)}
                title={desc}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>

        {error && (
          <p className="mt-2 text-red-500 text-sm">{error}</p>
        )}

        <div className="flex gap-2 flex-wrap mt-3">
          {commonPatterns.map(({ label, pattern: p }) => (
            <Button
              key={label}
              variant="secondary"
              size="sm"
              onClick={() => setPattern(p)}
            >
              {label}
            </Button>
          ))}
        </div>
      </Card>

      <Textarea
        label="Test String"
        value={testString}
        onChange={(e) => setTestString(e.target.value)}
        placeholder="Enter the string to test against the regex..."
        rows={5}
      />

      {testString && pattern && !error && (
        <>
          <Card variant="bordered" className="p-4">
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Match Results ({matches.length})
              </label>
            </div>
            <div
              className="p-3 bg-gray-50 dark:bg-gray-800 rounded font-mono text-sm whitespace-pre-wrap"
              dangerouslySetInnerHTML={{ __html: highlighted }}
            />
          </Card>

          {matches.length > 0 && (
            <Card variant="bordered" className="p-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Matches
              </label>
              <div className="max-h-48 overflow-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left border-b dark:border-gray-700">
                      <th className="pb-2">#</th>
                      <th className="pb-2">Match</th>
                      <th className="pb-2">Index</th>
                      {matches[0]?.groups.length > 0 && <th className="pb-2">Groups</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {matches.map((m, i) => (
                      <tr key={i} className="border-b dark:border-gray-700">
                        <td className="py-2 text-gray-500">{i + 1}</td>
                        <td className="py-2 font-mono">{m.match}</td>
                        <td className="py-2 text-gray-500">{m.index}</td>
                        {m.groups.length > 0 && (
                          <td className="py-2 font-mono text-xs">
                            {m.groups.map((g, gi) => (
                              <span key={gi} className="mr-2 px-1 bg-gray-200 dark:bg-gray-700 rounded">
                                ${gi + 1}: {g}
                              </span>
                            ))}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          <Card variant="bordered" className="p-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Replace
            </label>
            <Input
              value={replaceWith}
              onChange={(e) => setReplaceWith(e.target.value)}
              placeholder="Replacement string ($1, $2 for capture groups)"
              className="font-mono mb-3"
            />
            {replaced && (
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-gray-500">Replace Result</span>
                  <CopyButton text={replaced} size="sm" />
                </div>
                <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded font-mono text-sm whitespace-pre-wrap">
                  {replaced}
                </div>
              </div>
            )}
          </Card>
        </>
      )}

      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg text-xs text-gray-600 dark:text-gray-400">
        <p className="font-medium mb-1">Common Patterns</p>
        <ul className="space-y-1">
          <li><code>\d</code> - digit, <code>\w</code> - word char, <code>\s</code> - whitespace</li>
          <li><code>+</code> - one or more, <code>*</code> - zero or more, <code>?</code> - zero or one</li>
          <li><code>^</code> - start, <code>$</code> - end</li>
          <li><code>()</code> - capture group, <code>(?:)</code> - non-capture group</li>
        </ul>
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
          🔍 What is Regex Tester?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Regular Expressions (Regex) are powerful tools for finding and manipulating patterns in text.</strong>{' '}
          This tester validates regex patterns in <strong>real-time</strong> with <strong>highlighted match visualization</strong>.
          Test <strong>capture groups, flags, and string replacement</strong> all in one place.
          Includes presets for <strong>email, URL, and phone number</strong> patterns to get started quickly.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Key Point</p>
          <p className="text-blue-800 dark:text-blue-300">Always <strong>test regex before deploying</strong>—a single mistake can silently mishandle every input.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>
            <strong>Enter a pattern</strong> — type the pattern without surrounding slashes, for example{' '}
            <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'\\d{3}-\\d{4}'}</code>.
            If you would rather not start from scratch, click one of the presets: Email, URL, Phone (US), Numbers Only, Letters Only, or HTML Tags.
          </li>
          <li>
            <strong>Pick your flags</strong> — the global, ignoreCase, multiline, and dotAll buttons toggle the g, i, m, and s flags.
            Only g is enabled by default.
          </li>
          <li>
            <strong>Paste test text</strong> — every match is highlighted in yellow and the total match count appears above the preview.
            If the pattern has a syntax error, the error message reported by your browser is shown in red under the input.
          </li>
          <li>
            <strong>Inspect the matches</strong> — the table lists each matched string, its zero-based start index, and any capture group values ($1, $2, and so on).
          </li>
          <li>
            <strong>Try a replacement</strong> — type into the Replace field to see the transformed text instantly, then copy it with one click.
          </li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ Practical Use Cases
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>
            <strong>Previewing form validation</strong> — before adding a username or ZIP code rule to your code, paste a mix of valid and invalid samples
            and confirm that only the intended ones match.
          </li>
          <li>
            <strong>Pulling values out of logs</strong> — paste server logs and use a group such as{' '}
            <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'status=(\\d{3})'}</code> to collect
            just the status codes in the match table.
          </li>
          <li>
            <strong>Reformatting data</strong> — match dates with{' '}
            <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'(\\d{4})-(\\d{2})-(\\d{2})'}</code> and
            replace with <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">$2/$3/$1</code> to turn
            2026-01-05 into 01/05/2026.
          </li>
          <li>
            <strong>Cleaning up text</strong> — use the HTML Tags preset to find markup and replace it with a single space, or collapse runs of
            whitespace with{' '}
            <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'\\s{2,}'}</code>.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Common Regex Patterns
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Purpose</th>
                <th className="text-left py-2 px-2">Pattern</th>
                <th className="text-left py-2 px-2">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Email</td><td className="font-mono text-xs">{'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}'}</td><td>Basic email format</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">URL</td><td className="font-mono text-xs">{'https?://[^\\s]+'}</td><td>http/https URLs</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Numbers</td><td className="font-mono">{'\\d+'}</td><td>One or more digits</td></tr>
              <tr><td className="py-2 px-2 font-medium">Trim spaces</td><td className="font-mono">{'^\\s+|\\s+$'}</td><td>Leading/trailing whitespace</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📖 Regex Syntax Cheat Sheet
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Regex is mostly a handful of symbols. Once these tables feel familiar, you can read and write the majority of everyday patterns.
        </p>
        <div className="overflow-x-auto text-sm mb-4">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Character class</th>
                <th className="text-left py-2 px-2">Meaning</th>
                <th className="text-left py-2 px-2">Example</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">.</td><td>Any character except a line break</td><td className="font-mono">a.c → abc, a1c</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">{'\\d'}</td><td>Digit (0-9)</td><td className="font-mono">{'\\d\\d → 42'}</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">{'\\w'}</td><td>Letter, digit, or underscore</td><td className="font-mono">{'\\w+ → user_1'}</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">{'\\s'}</td><td>Space, tab, or line break</td><td className="font-mono">{'a\\sb → a b'}</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">[abc]</td><td>One of a, b, or c</td><td className="font-mono">[aeiou] → vowels</td></tr>
              <tr><td className="py-1.5 px-2 font-mono">[^abc]</td><td>Any character except a, b, or c</td><td className="font-mono">{'[^0-9] → non-digit'}</td></tr>
            </tbody>
          </table>
        </div>
        <div className="overflow-x-auto text-sm mb-4">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Quantifier / anchor</th>
                <th className="text-left py-2 px-2">Meaning</th>
                <th className="text-left py-2 px-2">Example</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">*</td><td>Zero or more</td><td className="font-mono">ab*c → ac, abbc</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">+</td><td>One or more</td><td className="font-mono">ab+c → abc (not ac)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">?</td><td>Zero or one</td><td className="font-mono">colou?r</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">{'{2,4}'}</td><td>Between 2 and 4 times</td><td className="font-mono">{'\\d{2,4} → 12, 1234'}</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">^</td><td>Start of string (or line)</td><td className="font-mono">^Hello</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">$</td><td>End of string (or line)</td><td className="font-mono">{'\\.com$'}</td></tr>
              <tr><td className="py-1.5 px-2 font-mono">|</td><td>Alternation (or)</td><td className="font-mono">cat|dog</td></tr>
            </tbody>
          </table>
        </div>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Flag</th>
                <th className="text-left py-2 px-2">Meaning</th>
                <th className="text-left py-2 px-2">What happens without it</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">g</td><td>Global search</td><td>Only the first match is found</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">i</td><td>Ignore case</td><td>Apple and apple are treated as different</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">m</td><td>Multiline</td><td>^ and $ apply only to the whole string</td></tr>
              <tr><td className="py-1.5 px-2 font-mono">s</td><td>dotAll</td><td>. skips line breaks</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔁 Replacement Tokens
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Replacement works the same way as JavaScript&apos;s String.replace, so the Replace field understands the special tokens below.
          With the g flag turned off, only the first match is replaced; keep g on to replace every occurrence.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Token</th>
                <th className="text-left py-2 px-2">Inserts</th>
                <th className="text-left py-2 px-2">Example</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">$1, $2</td><td>The nth capture group</td><td className="font-mono">{'(\\w+) (\\w+) → $2 $1'}</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">$&amp;</td><td>The entire match</td><td className="font-mono">{'\\d+ → [$&]'}</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">{'$<name>'}</td><td>A named group</td><td className="font-mono">{'(?<year>\\d{4}) → FY$<year>'}</td></tr>
              <tr><td className="py-1.5 px-2 font-mono">$$</td><td>A literal dollar sign</td><td className="font-mono">{'\\d+ → $$$&'}</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Common Regex Pitfalls
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>
            <strong>Greedy matching</strong> —{' '}
            <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'<.+>'}</code> grabs all of{' '}
            <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'<b>text</b>'}</code> as a single match.
            To match one tag at a time, use the lazy form{' '}
            <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'<.+?>'}</code>.
          </li>
          <li>
            <strong>Different rules inside brackets</strong> — inside a character class,{' '}
            <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">.</code> is just a literal period, while{' '}
            <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">-</code> becomes a range operator depending on where it sits.
          </li>
          <li>
            <strong>Stateful global regexes</strong> — in JavaScript, a RegExp object with the g flag remembers where its last search ended
            (lastIndex). Reusing the same object across different strings can produce inconsistent results.
          </li>
          <li>
            <strong>Over-trusting email validation</strong> — a regex cannot fully validate an email address. Use it as a rough format check
            and confirm real addresses with a verification email.
          </li>
          <li>
            <strong>Catastrophic backtracking</strong> — nested quantifiers such as{' '}
            <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'(a+)+b'}</code> can take dramatically
            longer as the input grows, which can freeze a page or server.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Regex Writing Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>g flag</strong>: Global search, find all matches</li>
          <li><strong>i flag</strong>: Case-insensitive matching</li>
          <li><strong>Capture groups ()</strong>: Extract matched portions, reference with $1, $2</li>
          <li><strong>Non-greedy *?</strong>: Match as few characters as possible</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'How do I match special characters?',
            answer: 'Escape them with \\. Examples: \\. (period), \\? (question mark), \\[ (bracket). Backslash itself needs \\\\ (double).',
          },
          {
            question: 'Capture vs non-capture groups?',
            answer: 'Capture groups () store the match for backreference ($1, $2). Non-capture groups (?:) only group without storing.',
          },
          {
            question: 'Can I copy a pattern from here into Python or Java?',
            answer: 'This tool runs on your browser\'s JavaScript regex engine. Core syntax is largely shared, but named group syntax (Python uses (?P<name>...)), available flags, and backslash escaping inside string literals differ between languages, so re-test after porting.',
          },
          {
            question: 'Why does the Letters Only preset skip accented letters?',
            answer: 'That preset uses [a-zA-Z], which covers only the basic Latin alphabet. Characters such as é or ñ fall outside that range, and \\w does not include them either, so add them to the class explicitly if you need them.',
          },
          {
            question: 'Is my text sent to a server?',
            answer: 'No. Matching, highlighting, and replacement all run in your browser, so neither the pattern nor the test string is uploaded.',
          },
        ]}
      />
    </div>
  );
}
