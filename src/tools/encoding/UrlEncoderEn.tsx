'use client';

import { useState, useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

export function UrlEncoderEn() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [encodeType, setEncodeType] = useState<'component' | 'full'>('component');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Auto convert
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (!input.trim()) {
      setOutput('');
      return;
    }

    debounceRef.current = setTimeout(() => {
      try {
        if (mode === 'encode') {
          if (encodeType === 'component') {
            setOutput(encodeURIComponent(input));
          } else {
            setOutput(encodeURI(input));
          }
        } else {
          if (encodeType === 'component') {
            setOutput(decodeURIComponent(input));
          } else {
            setOutput(decodeURI(input));
          }
        }
      } catch {
        // Don't show error while typing
        setOutput('');
      }
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [input, encodeType, mode]);

  const handleEncode = () => {
    setMode('encode');
    if (encodeType === 'component') {
      setOutput(encodeURIComponent(input));
    } else {
      setOutput(encodeURI(input));
    }
  };

  const handleDecode = () => {
    setMode('decode');
    try {
      if (encodeType === 'component') {
        setOutput(decodeURIComponent(input));
      } else {
        setOutput(decodeURI(input));
      }
    } catch {
      setOutput('❌ Invalid URL encoding.\n\nHint: Check the %XX format. Example: %20 (space), %2F (/)');
    }
  };

  const handleExample = () => {
    setInput('Hello World! param=value&name=test');
    setOutput('');
  };

  const handleSwap = () => {
    setInput(output);
    setOutput('');
  };

  return (
    <div className="space-y-2">
      {/* Input */}
      <div>
        <Textarea
          label="Input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter text to encode or decode..."
          rows={5}
        />
      </div>

      {/* Encoding type selection */}
      <div className="flex flex-wrap gap-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="encodeType"
            checked={encodeType === 'component'}
            onChange={() => setEncodeType('component')}
            className="w-4 h-4"
          />
          <span className="text-sm text-gray-700 dark:text-gray-300">
            encodeURIComponent (Recommended)
          </span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name="encodeType"
            checked={encodeType === 'full'}
            onChange={() => setEncodeType('full')}
            className="w-4 h-4"
          />
          <span className="text-sm text-gray-700 dark:text-gray-300">
            encodeURI (Full URL)
          </span>
        </label>
      </div>

      {/* Buttons */}
      <div className="flex flex-wrap gap-3">
        <Button variant="primary" onClick={handleEncode}>
          Encode
        </Button>
        <Button variant="secondary" onClick={handleDecode}>
          Decode
        </Button>
        <Button variant="secondary" onClick={handleExample}>
          Example
        </Button>
        {output && (
          <Button variant="ghost" onClick={handleSwap}>
            ↕ Swap Input/Output
          </Button>
        )}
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
          rows={5}
          className="bg-gray-50 dark:bg-gray-800/50 font-mono"
        />
      </div>

      {/* Help */}
      <div className="text-sm text-gray-500 dark:text-gray-400 space-y-1">
        <p>
          • <strong>encodeURIComponent</strong>: Best for query parameter values
        </p>
        <p>
          • <strong>encodeURI</strong>: Full URL encoding (preserves :/? etc.)
        </p>
      </div>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  const codeCls = 'px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono';
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔗 What is URL Encoding?</h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">URL encoding (Percent-encoding) converts unsafe characters into %XX format.</strong>{' '}
          It&apos;s essential for safely transmitting URLs containing <strong>spaces, special characters, or non-ASCII characters</strong>.
          Following <strong>RFC 3986</strong>, reserved characters and non-ASCII characters are first converted to <strong>UTF-8 byte sequences</strong>, then each byte is represented as <code className={codeCls}>%HH</code>.
          It is one of the most commonly used encoding techniques in web development.
        </p>
        <p className="text-sm leading-relaxed mt-3">
          The scheme was first defined in RFC 1738 (1994) and later consolidated in RFC 3986 (2005). The idea is simple: characters such as <code className={codeCls}>?</code>, <code className={codeCls}>&amp;</code>, <code className={codeCls}>=</code> and <code className={codeCls}>#</code> have structural meaning inside a URL, so when they appear as part of a value they must be escaped. Otherwise a browser or server will read them as delimiters and split your data in the wrong place.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🧭 How to Use This Tool</h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong className="text-gray-900 dark:text-white">Paste your text</strong> — Enter plain text to encode, or an encoded string full of %XX sequences to decode. Click <strong>Example</strong> to load a sample containing spaces, an ampersand and an equals sign.</li>
          <li><strong className="text-gray-900 dark:text-white">Pick a method</strong> — Choose <code className={codeCls}>encodeURIComponent</code> for a single parameter value, or <code className={codeCls}>encodeURI</code> for a complete address.</li>
          <li><strong className="text-gray-900 dark:text-white">Click Encode or Decode</strong> — The selected mode stays active, so if you keep editing the input, the result refreshes automatically about 0.3 seconds after you stop typing.</li>
          <li><strong className="text-gray-900 dark:text-white">Use the result</strong> — Copy it with the copy button, or press <strong>Swap Input/Output</strong> to move the result back into the input and run the reverse conversion as a round-trip check.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          All conversions run in your browser using built-in JavaScript functions, so your text is not sent to a server. If you try to decode a malformed sequence (for example a lone % with no hex digits after it), the tool shows an error hint instead of a result.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚙️ encodeURI vs encodeURIComponent</h2>
        <div className="text-sm space-y-3">
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <h3 className="font-semibold mb-1"><code className={codeCls}>encodeURIComponent</code> (Recommended)</h3>
            <p>Use for <strong>query parameter values</strong>. Encodes all URL delimiters including =, &amp;, ?, /, : so <strong>special characters in parameter values</strong> are handled safely.</p>
            <code className="text-xs bg-gray-100 dark:bg-gray-700 px-1 rounded mt-1 inline-block">?name=encodeURIComponent(&quot;John&amp;Jane&quot;)</code>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <h3 className="font-semibold mb-1"><code className={codeCls}>encodeURI</code> (Full URL)</h3>
            <p>Use for <strong>complete URLs</strong>. <strong>Preserves URL structure characters</strong> like :, /, ?, #, &amp; while encoding everything else.</p>
            <code className="text-xs bg-gray-100 dark:bg-gray-700 px-1 rounded mt-1 inline-block">encodeURI(&quot;https://example.com/search?q=hello world&quot;)</code>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📊 Same Input, Different Output</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">Input</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">encodeURIComponent</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">encodeURI</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2">space</td>
                <td className="px-3 py-2">%20</td>
                <td className="px-3 py-2">%20</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2">é</td>
                <td className="px-3 py-2">%C3%A9</td>
                <td className="px-3 py-2">%C3%A9</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2">&amp;</td>
                <td className="px-3 py-2">%26</td>
                <td className="px-3 py-2">&amp; (kept)</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2">/</td>
                <td className="px-3 py-2">%2F</td>
                <td className="px-3 py-2">/ (kept)</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2">?</td>
                <td className="px-3 py-2">%3F</td>
                <td className="px-3 py-2">? (kept)</td>
              </tr>
              <tr>
                <td className="px-3 py-2">#</td>
                <td className="px-3 py-2">%23</td>
                <td className="px-3 py-2"># (kept)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          Both functions leave letters, digits and <code className={codeCls}>- _ . ! ~ * &apos; ( )</code> untouched. The difference is how they treat delimiters: encodeURI keeps them so the overall address still works, while encodeURIComponent escapes them so a value can never be mistaken for URL structure.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">💼 Real-World Use Cases</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong className="text-gray-900 dark:text-white">Building search and share links</strong> — When a search term or product name goes into a query string, encode just the value so the link does not break at the first ampersand.</li>
          <li><strong className="text-gray-900 dark:text-white">Passing redirect URLs</strong> — A return address sent as <code className={codeCls}>?redirect=</code> contains its own ? and &amp;. Encoding it as a component keeps those characters from merging with the outer URL&apos;s parameters.</li>
          <li><strong className="text-gray-900 dark:text-white">Reading logs and analytics</strong> — Server logs often record paths in percent-encoded form. Decoding them shows the actual text a visitor typed or clicked.</li>
          <li><strong className="text-gray-900 dark:text-white">Testing APIs</strong> — Pre-encoding parameter values before sending them with Postman or curl makes it easier to confirm that the request arrives exactly as intended.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚡ Common Pitfalls</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong className="text-gray-900 dark:text-white">Forgetting to encode &amp;</strong> — An unescaped ampersand inside a value starts a new parameter, so everything after it is lost or misread.</li>
          <li><strong className="text-gray-900 dark:text-white">Double encoding</strong> — Encoding an already encoded string turns <code className={codeCls}>%20</code> into <code className={codeCls}>%2520</code>, and the server receives the literal text &quot;%20&quot; instead of a space.</li>
          <li><strong className="text-gray-900 dark:text-white">The plus sign</strong> — In form-encoded query strings, + means a space. If you need a real plus sign in a value, make sure it is sent as <code className={codeCls}>%2B</code>.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
        <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Good to Know</p>
        <p className="text-blue-800 dark:text-blue-300">Long encoded URLs are normal. <strong>Non-ASCII characters expand to 2 to 4 bytes</strong> in UTF-8 (e.g. é → %C3%A9, one CJK character → %XX%XX%XX). Most chat apps automatically re-decode them for preview display.</p>
      </div>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          { question: 'Why is URL encoding necessary?', answer: 'URLs only allow ASCII characters. Spaces, special characters, and non-ASCII text must be converted to %XX format so browsers and servers can interpret them correctly.' },
          { question: 'Should spaces be encoded as + or %20?', answer: 'encodeURIComponent encodes spaces as %20. The + sign is only used in application/x-www-form-urlencoded format (HTML forms).' },
          { question: 'Why do encoded URLs look so long?', answer: 'Non-ASCII characters like CJK text are first converted to UTF-8 bytes, where a single character can take 2 to 4 bytes; most CJK characters take 3 bytes (%XX%XX%XX). This is normal and ensures cross-platform compatibility.' },
          { question: 'Why does + stay as + after decoding?', answer: 'decodeURIComponent and decodeURI only convert %XX sequences back into characters; they leave + unchanged. If your data came from an HTML form where + stands for a space, replace + with a space (or %20) before decoding.' },
          { question: 'Why do %2F or %26 remain after decoding in encodeURI mode?', answer: 'decodeURI deliberately skips escape sequences for reserved characters such as /, ?, &, = and #, so the structure of the address does not change. To restore every character in a value, select encodeURIComponent and decode again.' },
        ]}
      />
    </div>
  );
}
