'use client';

import { useState, useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

export function Base64ToolEn() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Auto convert
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (!input.trim()) {
      setOutput('');
      setError('');
      return;
    }

    debounceRef.current = setTimeout(() => {
      try {
        if (mode === 'encode') {
          const encoded = btoa(
            encodeURIComponent(input).replace(/%([0-9A-F]{2})/g, (_, p1) =>
              String.fromCharCode(parseInt(p1, 16))
            )
          );
          setOutput(encoded);
          setError('');
        } else {
          const decoded = decodeURIComponent(
            Array.prototype.map
              .call(atob(input.replace(/\s/g, '')), (c: string) =>
                '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
              )
              .join('')
          );
          setOutput(decoded);
          setError('');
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
  }, [input, mode]);

  const handleEncode = () => {
    setError('');
    try {
      // UTF-8 encoding support
      const encoded = btoa(
        encodeURIComponent(input).replace(/%([0-9A-F]{2})/g, (_, p1) =>
          String.fromCharCode(parseInt(p1, 16))
        )
      );
      setOutput(encoded);
      setMode('encode');
    } catch {
      setError('Failed to encode.');
    }
  };

  const handleDecode = () => {
    setError('');
    try {
      // UTF-8 decoding support
      const decoded = decodeURIComponent(
        Array.prototype.map
          .call(atob(input), (c: string) =>
            '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
          )
          .join('')
      );
      setOutput(decoded);
      setMode('decode');
    } catch {
      setError('Invalid Base64 string. Only A-Z, a-z, 0-9, +, /, = characters are allowed.');
    }
  };

  const handleExample = () => {
    if (mode === 'encode') {
      setInput('Hello, World! This is a test.');
    } else {
      setInput('SGVsbG8sIFdvcmxkISDslYjrhZXtlZjshLjsmpQh');
    }
    setOutput('');
    setError('');
  };

  const handleSwap = () => {
    setInput(output);
    setOutput('');
    setError('');
  };

  return (
    <div className="space-y-2">
      {/* Input */}
      <div>
        <Textarea
          label={mode === 'encode' ? 'Text to Encode' : 'Base64 to Decode'}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setError('');
          }}
          placeholder={
            mode === 'encode'
              ? 'Enter text to encode...'
              : 'Enter Base64 string to decode...'
          }
          rows={6}
          error={error}
        />
      </div>

      {/* Buttons */}
      <div className="flex flex-wrap gap-3">
        <Button variant="primary" onClick={handleEncode}>
          Encode (Text → Base64)
        </Button>
        <Button variant="secondary" onClick={handleDecode}>
          Decode (Base64 → Text)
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
            Result {mode === 'encode' ? '(Base64)' : '(Text)'}
          </label>
          {output && <CopyButton text={output} />}
        </div>
        <Textarea
          value={output}
          readOnly
          placeholder="Result will appear here."
          rows={6}
          className="bg-gray-50 dark:bg-gray-800/50 font-mono"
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
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔐 What is Base64 Encoding?</h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Base64 safely carries binary data across text-only channels.</strong>{' '}
          It first appeared in <strong>RFC 1421 (PEM)</strong> in 1987 and was formalised for general use in the <strong>MIME specification (RFC 2045)</strong>.
          It slices arbitrary binary data into <strong>6-bit chunks</strong> and maps each chunk to one of 64 printable ASCII characters — A–Z, a–z, 0–9, plus &quot;+&quot; and &quot;/&quot; — with <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">=</code> used as padding when the input length isn&apos;t a multiple of three bytes.
          The practical purpose is bridging text-only channels: SMTP, HTTP headers, JSON, and XML all tolerate ASCII but can mangle raw bytes.
          Base64 grows payloads by <strong>roughly 4/3 (about 33%)</strong>, the trade-off for safe transport through systems that might otherwise rewrite line endings or strip the high bit.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🛠️ How to Use This Tool</h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal pl-5">
          <li><strong>Encode:</strong> Type or paste plain text into the input box and click <strong>Encode (Text → Base64)</strong>. After that, the result refreshes automatically about 0.3 seconds after you stop typing.</li>
          <li><strong>Decode:</strong> Paste a Base64 string and click <strong>Decode (Base64 → Text)</strong> to restore the original text. If the string is not valid Base64, an error message appears under the input box.</li>
          <li><strong>Copy:</strong> Once a result exists, a copy button appears above the result box so you can send it to your clipboard in one click.</li>
          <li><strong>Swap:</strong> Moves the result back into the input. Encode some text, swap, then click Decode to confirm that the round trip returns exactly what you started with.</li>
          <li><strong>Example:</strong> Fills in a sample that matches the current mode, which is a quick way to see how the tool behaves.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          All conversion runs in your browser with JavaScript. The text you enter is not sent to a server.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔢 How the Conversion Works</h2>
        <p className="text-sm leading-relaxed mb-3">
          Base64 reads the input in groups of <strong>3 bytes (24 bits)</strong>, splits each group into <strong>four 6-bit values</strong> (0 to 63), and looks each value up in a 64-character alphabet.
          Take the word &quot;Man&quot;: its bytes are 01001101 01100001 01101110, regrouped as 010011 010110 000101 101110, which gives 19, 22, 5 and 46, or <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">TWFu</code>.
          When the last group has only one or two bytes, it is filled out with zero bits and the missing output positions are marked with &quot;=&quot;.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-white">
              <tr>
                <th className="px-3 py-2 text-left border-b border-gray-200 dark:border-gray-700">Input</th>
                <th className="px-3 py-2 text-left border-b border-gray-200 dark:border-gray-700">Bytes</th>
                <th className="px-3 py-2 text-left border-b border-gray-200 dark:border-gray-700">Base64 Output</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              <tr className="border-b border-gray-200 dark:border-gray-700"><td className="px-3 py-2">M</td><td className="px-3 py-2">1</td><td className="px-3 py-2">TQ==</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-700"><td className="px-3 py-2">Ma</td><td className="px-3 py-2">2</td><td className="px-3 py-2">TWE=</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-700"><td className="px-3 py-2">Man</td><td className="px-3 py-2">3</td><td className="px-3 py-2">TWFu</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-700"><td className="px-3 py-2">Hello</td><td className="px-3 py-2">5</td><td className="px-3 py-2">SGVsbG8=</td></tr>
              <tr><td className="px-3 py-2">café</td><td className="px-3 py-2">5 (UTF-8)</td><td className="px-3 py-2">Y2Fmw6k=</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          Notice the last row: &quot;é&quot; takes two bytes in UTF-8, so a four-letter word becomes five bytes. Base64 always works on bytes, not on visible characters, which is why text with accents, non-Latin scripts or emoji produces longer output than plain ASCII.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📋 Common Use Cases</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <h3 className="font-semibold mb-1">Email Attachments</h3>
            <p><strong>MIME standard</strong> encodes attachments in Base64 because email protocols only support <strong>7-bit ASCII</strong>.</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <h3 className="font-semibold mb-1">Data URLs (Inline Images)</h3>
            <p>Embed images directly in CSS or HTML using <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">data:image/png;base64,...</code> format.</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <h3 className="font-semibold mb-1">JWT Tokens</h3>
            <p>JSON Web Token <strong>Header and Payload</strong> are encoded using <strong>Base64url</strong> encoding.</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <h3 className="font-semibold mb-1">API Authentication</h3>
            <p>HTTP <strong>Basic Auth</strong> sends <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">username:password</code> encoded in Base64.</p>
          </div>
        </div>
      </section>

      <div className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900 p-4 text-sm">
        <p className="font-semibold text-red-900 dark:text-red-200 mb-1">🔒 Security Note</p>
        <p className="text-red-800 dark:text-red-300">Base64 is <strong>encoding, not encryption</strong>. Anyone can decode it in seconds. Use bcrypt/Argon2 for passwords and HTTPS/TLS for transport security.</p>
      </div>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚠️ Common Pitfalls</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc pl-5">
          <li><strong className="text-gray-900 dark:text-white">Unicode and btoa():</strong> The browser&apos;s built-in <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">btoa()</code> only accepts characters in the Latin-1 range, so passing it emoji or non-Latin text throws an InvalidCharacterError. This tool converts your text to UTF-8 bytes first, then applies Base64, so any Unicode text is handled correctly.</li>
          <li><strong className="text-gray-900 dark:text-white">Line breaks:</strong> MIME-style Base64 inserts a line break every 76 characters. That is fine in email, but remove the breaks before placing the value in JSON, an HTTP header or a URL.</li>
          <li><strong className="text-gray-900 dark:text-white">Size overhead:</strong> Inlining large images as data URLs bloats HTML and CSS, and the embedded data cannot be cached separately. It tends to pay off only for very small assets such as icons.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📌 What This Tool Does and Does Not Do</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc pl-5">
          <li><strong>Text only:</strong> It converts text typed or pasted into the input box, using UTF-8. There is no file upload, so it cannot turn an image or PDF into Base64 directly.</li>
          <li><strong>Standard alphabet:</strong> Decoding expects standard Base64 (A–Z, a–z, 0–9, +, /, =). For Base64url strings such as JWT segments, replace &quot;-&quot; with &quot;+&quot; and &quot;_&quot; with &quot;/&quot; before decoding.</li>
          <li><strong>Binary payloads:</strong> If the encoded data was originally an image, archive or other binary file, it cannot be shown as UTF-8 text, so decoding may produce no output or an error.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          { question: 'Why does decoding fail with an error?', answer: 'Usually the string contains characters outside the Base64 alphabet (for example "-" or "_" from Base64url), part of it was cut off while copying, or the original data was binary rather than text. Check that you copied the complete string first.' },
          { question: 'Can I remove the = padding at the end?', answer: 'Padding only fills out the final 4-character block when the input length is not a multiple of 3 bytes. Base64url (RFC 4648, section 5) allows it to be omitted, and JWT does so. For standard Base64, keep the padding unless you know the receiving system accepts unpadded input.' },
          { question: 'What is the difference between Base64 and Base64url?', answer: 'Base64url replaces + with - and / with _, and omits padding (=) to make it URL-safe. It is commonly used in JWT tokens.' },
          { question: 'Does the same text always produce the same Base64?', answer: 'Yes. Base64 uses no key or randomness, so identical bytes always give identical output. However, the same visible text saved in a different character encoding (for example Latin-1 instead of UTF-8) has different bytes and therefore a different result. This tool always uses UTF-8.' },
        ]}
      />
    </div>
  );
}
