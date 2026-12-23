'use client';

import { useState, useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

type EscapeType = 'json' | 'javascript' | 'html' | 'url' | 'regex' | 'sql';

const escapeTypes: { value: EscapeType; label: string }[] = [
  { value: 'json', label: 'JSON' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'html', label: 'HTML' },
  { value: 'url', label: 'URL' },
  { value: 'regex', label: 'Regex' },
  { value: 'sql', label: 'SQL' },
];

export function StringEscapeEn() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [escapeType, setEscapeType] = useState<EscapeType>('json');
  const [mode, setMode] = useState<'escape' | 'unescape'>('escape');
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const escapeString = (text: string, type: EscapeType): string => {
    switch (type) {
      case 'json':
        return text
          .replace(/\\/g, '\\\\')
          .replace(/"/g, '\\"')
          .replace(/\n/g, '\\n')
          .replace(/\r/g, '\\r')
          .replace(/\t/g, '\\t');
      case 'javascript':
        return text
          .replace(/\\/g, '\\\\')
          .replace(/'/g, "\\'")
          .replace(/"/g, '\\"')
          .replace(/\n/g, '\\n')
          .replace(/\r/g, '\\r')
          .replace(/\t/g, '\\t')
          .replace(/\0/g, '\\0');
      case 'html':
        return text
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      case 'url':
        return encodeURIComponent(text);
      case 'regex':
        return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      case 'sql':
        return text.replace(/'/g, "''");
      default:
        return text;
    }
  };

  const unescapeString = (text: string, type: EscapeType): string => {
    switch (type) {
      case 'json':
      case 'javascript':
        return text
          .replace(/\\n/g, '\n')
          .replace(/\\r/g, '\r')
          .replace(/\\t/g, '\t')
          .replace(/\\"/g, '"')
          .replace(/\\'/g, "'")
          .replace(/\\0/g, '\0')
          .replace(/\\\\/g, '\\');
      case 'html':
        const textarea = document.createElement('textarea');
        textarea.innerHTML = text;
        return textarea.value;
      case 'url':
        try {
          return decodeURIComponent(text);
        } catch {
          return text;
        }
      case 'regex':
        return text.replace(/\\([.*+?^${}()|[\]\\])/g, '$1');
      case 'sql':
        return text.replace(/''/g, "'");
      default:
        return text;
    }
  };

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      if (!input.trim()) {
        setOutput('');
        return;
      }
      if (mode === 'escape') {
        setOutput(escapeString(input, escapeType));
      } else {
        setOutput(unescapeString(input, escapeType));
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [input, escapeType, mode]);

  const handleSwap = () => {
    setInput(output);
    setOutput('');
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <Button
          variant={mode === 'escape' ? 'primary' : 'secondary'}
          onClick={() => setMode('escape')}
        >
          Escape
        </Button>
        <Button
          variant={mode === 'unescape' ? 'primary' : 'secondary'}
          onClick={() => setMode('unescape')}
        >
          Unescape
        </Button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {escapeTypes.map((type) => (
          <Button
            key={type.value}
            variant={escapeType === type.value ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setEscapeType(type.value)}
          >
            {type.label}
          </Button>
        ))}
      </div>

      <Textarea
        label={mode === 'escape' ? 'Original String' : 'Escaped String'}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Enter string to convert..."
        rows={6}
        className="font-mono"
      />

      <div className="flex gap-2">
        <Button variant="secondary" onClick={handleSwap} disabled={!output}>
          ↕ Use Result as Input
        </Button>
        <Button variant="secondary" onClick={() => { setInput(''); setOutput(''); }}>
          Clear
        </Button>
      </div>

      {output && (
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Result
            </label>
            <CopyButton text={output} />
          </div>
          <Textarea
            value={output}
            readOnly
            rows={6}
            className="font-mono bg-gray-50 dark:bg-gray-800/50"
          />
        </div>
      )}

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  const codeCls = 'px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono';
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔤 What is String Escape?</h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Escaping marks special characters as &quot;just a character, please&quot;.</strong>{' '}
          Whenever data travels between two grammars — say, from raw user text into a JSON document, an SQL query, or a regex pattern — <strong>characters that belong to the destination grammar can hijack the parse</strong>.
          For instance, an embedded double quote in JSON has to become <code className={codeCls}>{'\\"'}</code>, and a single quote inside a SQL literal has to be doubled to <code className={codeCls}>{"''"}</code> to <strong>block injection</strong>.
          This tool covers <strong>six common contexts — JSON, JavaScript, HTML, URL, Regex, SQL</strong> — and runs after a <strong>300 ms debounce</strong>.
          It also works in reverse: <strong>Unescape</strong> mode turns escaped text from logs, API responses, or query strings back into something a human can read.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🧭 How to Use It</h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal pl-5">
          <li><strong>Pick a direction</strong>: choose <strong>Escape</strong> to make raw text safe for a target format, or <strong>Unescape</strong> to restore text that has already been escaped.</li>
          <li><strong>Pick a format</strong>: select JSON, JavaScript, HTML, URL, Regex, or SQL. The rule of thumb is to choose based on <strong>where the text is going</strong>, not where it came from.</li>
          <li><strong>Paste your text</strong>: the result appears shortly after you stop typing. Input that contains only whitespace is ignored.</li>
          <li><strong>Copy or chain</strong>: use the copy button to grab the output, or press <strong>Use Result as Input</strong> to move the output back into the input box and convert it again with a different format. <strong>Clear</strong> empties both boxes.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📋 Format-Specific Rules</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <h3 className="font-semibold mb-1">JSON / JavaScript</h3>
            <p>Escapes <strong>backslash (\), double quote (&quot;), newline ({'\\n'}), carriage return ({'\\r'}), and tab ({'\\t'})</strong> with a backslash prefix. JavaScript mode additionally escapes single quotes (&apos;) and the null character ({'\\0'}).</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <h3 className="font-semibold mb-1">HTML</h3>
            <p>Converts the five characters <strong>&amp;, &lt;, &gt;, &quot;, &apos;</strong> to <code className={codeCls}>{'&amp; &lt; &gt; &quot; &#39;'}</code> respectively.</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <h3 className="font-semibold mb-1">URL</h3>
            <p>Uses the standard browser function <strong>encodeURIComponent</strong>. Non-ASCII characters are first converted to UTF-8 bytes, and each byte becomes a %XX sequence.</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <h3 className="font-semibold mb-1">Regex</h3>
            <p>Prefixes the regex meta characters <strong>{'. * + ? ^ $ { } ( ) | [ ] \\'}</strong> with a backslash so they match literally.</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg sm:col-span-2">
            <h3 className="font-semibold mb-1">SQL</h3>
            <p><strong>Doubles single quotes</strong> (&apos; → &apos;&apos;), which is how standard SQL represents a quote inside a string literal. This keeps the literal from ending early and <strong>reduces the risk of SQL injection</strong>.</p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔍 Examples at a Glance</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-white">
              <tr>
                <th className="px-3 py-2 text-left border-b border-gray-200 dark:border-gray-700">Format</th>
                <th className="px-3 py-2 text-left border-b border-gray-200 dark:border-gray-700">Input</th>
                <th className="px-3 py-2 text-left border-b border-gray-200 dark:border-gray-700">Escaped Output</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-sans">JSON</td>
                <td className="px-3 py-2">{'say "hi" + line break'}</td>
                <td className="px-3 py-2">{'say \\"hi\\"\\n'}</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-sans">JavaScript</td>
                <td className="px-3 py-2">{"It's"}</td>
                <td className="px-3 py-2">{"It\\'s"}</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-sans">HTML</td>
                <td className="px-3 py-2">{'<b>A&B</b>'}</td>
                <td className="px-3 py-2">{'&lt;b&gt;A&amp;B&lt;/b&gt;'}</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-sans">URL</td>
                <td className="px-3 py-2">{'a b&c=caf\u00e9'}</td>
                <td className="px-3 py-2">{'a%20b%26c%3Dcaf%C3%A9'}</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-sans">Regex</td>
                <td className="px-3 py-2">{'1+1=2?'}</td>
                <td className="px-3 py-2">{'1\\+1=2\\?'}</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-sans">SQL</td>
                <td className="px-3 py-2">{"O'Brien"}</td>
                <td className="px-3 py-2">{"O''Brien"}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🧪 Quick Real-World Scenarios</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc pl-5">
          <li><strong>Pasting a JSON sample into source code</strong>: line breaks and inner quotes immediately trip your editor. Run it through <strong>JSON mode</strong> and the result drops straight into a string literal.</li>
          <li><strong>Hot-fixing a query</strong>: parameter binding is always preferable, but when you must inline a value, <strong>SQL mode</strong> doubles single quotes the way ANSI SQL expects, neutralising the classic <code className={codeCls}>{"' OR 1=1 --"}</code> trick inside a quoted literal.</li>
          <li><strong>Matching a Windows path with regex</strong>: a path like <code className={codeCls}>{'C:\\Users\\name'}</code> contains backslashes that regex treats as escape openers. <strong>Regex mode</strong> turns it into <code className={codeCls}>{'C:\\\\Users\\\\name'}</code>, a pattern that matches the path literally.</li>
          <li><strong>Embedding code samples in Markdown or HTML</strong>: <strong>HTML mode</strong> keeps angle brackets from collapsing into stray tags.</li>
          <li><strong>Reading garbled API output</strong>: a query string such as <code className={codeCls}>{'caf%C3%A9%20menu'}</code> becomes readable with <strong>URL unescape</strong>, and entities such as <code className={codeCls}>{'&lt;div&gt;'}</code> decode with <strong>HTML unescape</strong>. HTML unescape relies on the browser, so named entities like &amp;copy; and numeric ones like &amp;#169; are decoded too.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚠️ Limitations Worth Knowing</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc pl-5">
          <li><strong>JSON mode handles the common characters only.</strong> Other control characters such as backspace ({'\\b'}) and form feed ({'\\f'}) are not escaped, and {'\\uXXXX'} sequences are neither produced nor decoded. For full JSON serialization, use your language&apos;s JSON library.</li>
          <li><strong>JSON/JavaScript unescape uses simple sequential replacement.</strong> A string like <code className={codeCls}>{'\\\\n'}</code> (an escaped backslash followed by n) can end up as a backslash plus a real line break. Double-check results when backslashes are stacked.</li>
          <li><strong>HTML escaping is meant for text content and quoted attribute values.</strong> Values placed inside script blocks, event handler attributes such as onclick, or URL attributes need additional, context-specific handling.</li>
          <li><strong>SQL mode only doubles single quotes.</strong> Databases configured to treat backslash as an escape character, and LIKE wildcards (% and _), require separate handling.</li>
          <li><strong>Malformed percent-encoding</strong> (for example, a lone % sign) cannot be decoded; in that case the input is shown unchanged as the result.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900 p-4 text-sm">
        <p className="font-semibold text-red-900 dark:text-red-200 mb-1">🔒 Security Note</p>
        <p className="text-red-800 dark:text-red-300">Skipping escaping leads to <strong>XSS and SQL injection</strong> — injection has stayed near the top of the <strong>OWASP Top 10 for over a decade</strong>. Prefer <strong>parameter binding</strong> for SQL and your framework&apos;s built-in output escaping for HTML; treat this tool as a helper for inspection and debugging.</p>
      </div>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          { question: 'What happens if I skip escaping?', answer: 'Outcomes range from harmless syntax errors to data corruption and serious vulnerabilities like XSS and SQL injection. Injection has stayed near the top of the OWASP Top 10 for over a decade precisely because output-context escaping gets skipped under deadline pressure.' },
          { question: 'JSON vs JavaScript escaping — what is the difference?', answer: 'JSON (RFC 8259) only treats double quotes as string delimiters, so single quotes need no special handling. JavaScript allows both quote styles and recognises extra escape sequences such as \\0 (null) and \\v (vertical tab). The JavaScript mode in this tool additionally escapes single quotes and \\0.' },
          { question: 'How does the live conversion work?', answer: 'A 300 ms debounce waits until you stop typing before running the conversion, so the UI stays smooth even on long inputs. Switching the mode or format button re-runs the conversion instantly against the current input.' },
          { question: 'Why does URL mode encode spaces as %20 instead of +?', answer: 'encodeURIComponent always encodes a space as %20. Using + for spaces is a convention of HTML form submissions (application/x-www-form-urlencoded), so when unescaping, a + sign is left as a literal plus rather than turned into a space.' },
          { question: 'Is my text sent to a server?', answer: 'No. Every conversion runs in JavaScript inside your browser, and the input is not uploaded anywhere. Even so, it is a good habit not to paste passwords, API keys, or tokens into any online tool.' },
        ]}
      />
    </div>
  );
}
