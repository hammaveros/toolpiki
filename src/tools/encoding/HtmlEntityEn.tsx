'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

export function HtmlEntityEn() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const encode = useCallback((text: string): string => {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/\//g, '&#x2F;')
      .replace(/`/g, '&#x60;')
      .replace(/=/g, '&#x3D;');
  }, []);

  const decode = useCallback((text: string): string => {
    const textarea = document.createElement('textarea');
    textarea.innerHTML = text;
    return textarea.value;
  }, []);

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
      if (mode === 'encode') {
        setOutput(encode(input));
      } else {
        setOutput(decode(input));
      }
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [input, mode, encode, decode]);

  const handleConvert = () => {
    if (mode === 'encode') {
      setOutput(encode(input));
    } else {
      setOutput(decode(input));
    }
  };

  const handleSwap = () => {
    setMode(mode === 'encode' ? 'decode' : 'encode');
    setInput(output);
    setOutput('');
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <Button
          variant={mode === 'encode' ? 'primary' : 'secondary'}
          onClick={() => setMode('encode')}
        >
          Encode
        </Button>
        <Button
          variant={mode === 'decode' ? 'primary' : 'secondary'}
          onClick={() => setMode('decode')}
        >
          Decode
        </Button>
      </div>

      <Textarea
        label={mode === 'encode' ? 'Plain Text' : 'HTML Entities'}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={mode === 'encode' ? '<div class="test">' : '&lt;div class=&quot;test&quot;&gt;'}
        rows={6}
      />

      <div className="flex gap-2">
        <Button onClick={handleConvert}>
          {mode === 'encode' ? 'Encode' : 'Decode'}
        </Button>
        <Button variant="secondary" onClick={handleSwap}>
          ↔ Switch Mode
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
          <Textarea value={output} readOnly rows={6} />
        </div>
      )}

      <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Common HTML Entities
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
          <div>&lt; → &amp;lt;</div>
          <div>&gt; → &amp;gt;</div>
          <div>&amp; → &amp;amp;</div>
          <div>&quot; → &amp;quot;</div>
          <div>&apos; → &amp;#39;</div>
          <div>&nbsp; → &amp;nbsp;</div>
          <div>&copy; → &amp;copy;</div>
          <div>&reg; → &amp;reg;</div>
        </div>
      </div>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🏷️ What is HTML Entity Encoding?</h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">HTML entities tell the browser parser to render symbols literally instead of as markup.</strong>{' '}
          The classic case is a user comment like <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">&lt;script&gt;alert(1)&lt;/script&gt;</code>: rendered raw, <strong>the script actually runs</strong>.
          Encoded as <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">&amp;lt;script&amp;gt;</code>, it appears as plain text.
          This tool replaces <strong>eight characters in one pass — &amp;, &lt;, &gt;, &quot;, &apos;, /, `, and =</strong> — covering the vectors listed in the <strong>OWASP XSS Prevention Cheat Sheet</strong>.
          Decode mode does the reverse: it turns entity-encoded strings back into the readable characters they stand for.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🧭 How to Use This Tool</h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside text-gray-600 dark:text-gray-400">
          <li><strong className="text-gray-900 dark:text-white">Pick a mode</strong> — choose Encode to turn special characters into entities, or Decode to turn entities back into plain characters.</li>
          <li><strong className="text-gray-900 dark:text-white">Paste or type your text</strong> — the result updates automatically about 0.3 seconds after you stop typing. You can also press the Encode/Decode button to convert immediately.</li>
          <li><strong className="text-gray-900 dark:text-white">Copy the result</strong> — use the copy button next to the Result box to put the converted string on your clipboard.</li>
          <li><strong className="text-gray-900 dark:text-white">Round-trip with Switch Mode</strong> — the ↔ Switch Mode button moves the current result into the input box and flips the mode. Encode something, switch, and you can immediately confirm that decoding gives back the original text.</li>
          <li><strong className="text-gray-900 dark:text-white">Clear</strong> — wipes both the input and the result so you can start on something new.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          All conversion runs in your browser with JavaScript; the text you enter is not sent to a server for processing.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚙️ The Eight Characters Encode Mode Replaces</h2>
        <p className="text-sm leading-relaxed mb-3">
          Encode mode touches only the characters below and leaves everything else as is. The ampersand is processed first, so the
          <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'&'}</code> at the start of each newly created entity is never encoded a second time.
        </p>
        <div className="text-sm overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">
                <th className="text-left py-2 px-2">Input</th>
                <th className="text-left py-2 px-2">Output</th>
                <th className="text-left py-2 px-2">Why it is replaced</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1 px-2 font-mono">{'&'}</td><td className="py-1 px-2 font-mono">{'&amp;'}</td><td className="py-1 px-2">Starts every entity, so a raw one can be misread</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1 px-2 font-mono">{'<'} {'>'}</td><td className="py-1 px-2 font-mono">{'&lt;'} {'&gt;'}</td><td className="py-1 px-2">Prevents text from being parsed as the start or end of a tag</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1 px-2 font-mono">{'"'} {"'"}</td><td className="py-1 px-2 font-mono">{'&quot;'} {'&#39;'}</td><td className="py-1 px-2">Stops input from closing a quoted attribute value early</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1 px-2 font-mono">{'/'}</td><td className="py-1 px-2 font-mono">{'&#x2F;'}</td><td className="py-1 px-2">Conservative extra step that breaks up closing-tag sequences</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1 px-2 font-mono">{'`'}</td><td className="py-1 px-2 font-mono">{'&#x60;'}</td><td className="py-1 px-2">Some legacy browsers treated it as an attribute delimiter</td></tr>
              <tr><td className="py-1 px-2 font-mono">{'='}</td><td className="py-1 px-2 font-mono">{'&#x3D;'}</td><td className="py-1 px-2">Makes it harder to inject a new attribute into unquoted values</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔍 How Decoding Works</h2>
        <p className="text-sm leading-relaxed">
          Decode mode hands your text to the browser&apos;s built-in HTML parser. That means it understands far more than the eight entities this tool produces:
          named entities such as <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'&copy;'}</code>,
          decimal references such as <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'&#169;'}</code>,
          and hexadecimal references such as <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'&#xA9;'}</code> all
          come back as the same character (© in this example), as long as the browser recognizes the format. Ordinary characters and line breaks are left untouched.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📌 Common HTML Entities</h2>
        <div className="text-sm">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2">Character</th>
                <th className="text-left py-2 px-2">Named Entity</th>
                <th className="text-left py-2 px-2">Numeric Entity</th>
                <th className="text-left py-2 px-2">Description</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs">
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1 px-2">&lt;</td><td className="py-1 px-2">&amp;lt;</td><td className="py-1 px-2">&amp;#60;</td><td className="py-1 px-2 font-sans">Less than</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1 px-2">&gt;</td><td className="py-1 px-2">&amp;gt;</td><td className="py-1 px-2">&amp;#62;</td><td className="py-1 px-2 font-sans">Greater than</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1 px-2">&amp;</td><td className="py-1 px-2">&amp;amp;</td><td className="py-1 px-2">&amp;#38;</td><td className="py-1 px-2 font-sans">Ampersand</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1 px-2">&quot;</td><td className="py-1 px-2">&amp;quot;</td><td className="py-1 px-2">&amp;#34;</td><td className="py-1 px-2 font-sans">Double quote</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1 px-2">&apos;</td><td className="py-1 px-2">&amp;#39;</td><td className="py-1 px-2">&amp;#39;</td><td className="py-1 px-2 font-sans">Single quote</td></tr>
              <tr><td className="py-1 px-2">&nbsp;</td><td className="py-1 px-2">&amp;nbsp;</td><td className="py-1 px-2">&amp;#160;</td><td className="py-1 px-2 font-sans">Non-breaking space</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🚨 Context Changes Everything</h2>
        <p className="text-sm leading-relaxed mb-3">
          <strong className="text-gray-900 dark:text-white">Sanitizing user data once and reusing it everywhere is a common mistake.</strong> OWASP separates output contexts into at least five categories.
        </p>
        <ul className="text-sm space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li><strong className="text-gray-900 dark:text-white">Body text</strong> — safe with the basic six-character entity swap.</li>
          <li><strong className="text-gray-900 dark:text-white">HTML attribute values</strong> — need both quote characters escaped, or an attacker breaks out with a stray <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">&quot;</code>.</li>
          <li><strong className="text-gray-900 dark:text-white">Inside &lt;script&gt; blocks</strong> — needs <strong>JavaScript string escaping</strong> (e.g. backslash-uXXXX); HTML entities will not run there.</li>
          <li><strong className="text-gray-900 dark:text-white">Inline style values</strong> — need CSS escaping.</li>
          <li><strong className="text-gray-900 dark:text-white">URL attributes</strong> (href, src) — additionally require blocking the <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">javascript:</code> scheme.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900 p-4 text-sm">
        <p className="font-semibold text-red-900 dark:text-red-200 mb-1">🔒 Security Note</p>
        <p className="text-red-800 dark:text-red-300">React&apos;s <code className="px-1 py-0.5 rounded bg-red-100 dark:bg-red-900/40 text-xs font-mono">dangerouslySetInnerHTML</code> and Vue&apos;s <code className="px-1 py-0.5 rounded bg-red-100 dark:bg-red-900/40 text-xs font-mono">v-html</code> <strong>bypass auto-escaping</strong>. Always run such content through an entity encoder or a sanitizer like <strong>DOMPurify</strong> first.</p>
      </div>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">💼 Practical Use Cases</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li><strong className="text-gray-900 dark:text-white">Showing HTML snippets in a blog post or docs</strong> — editors without proper code blocks will swallow raw tags or break the layout. Encoded markup shows up as readable text instead.</li>
          <li><strong className="text-gray-900 dark:text-white">Cleaning up API responses and scraped data</strong> — when JSON or CSV fields are full of {'&quot;'}, {'&#39;'}, and {'&amp;'}, decoding gives you the original sentence at a glance.</li>
          <li><strong className="text-gray-900 dark:text-white">Debugging email templates and CMS output</strong> — if a page literally prints {'&amp;'} or {'&lt;'}, the content was usually encoded twice somewhere. Decoding one step at a time shows how many layers were applied.</li>
          <li><strong className="text-gray-900 dark:text-white">Writing XML or RSS feeds</strong> — {'<'} and {'&'} are not allowed as raw characters in XML text either, so titles and descriptions with symbols need to be escaped first.</li>
          <li><strong className="text-gray-900 dark:text-white">Checking security test results</strong> — generate the expected escaped output and compare it with what your application actually renders.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚠️ Caveats and Limitations</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li><strong className="text-gray-900 dark:text-white">Double encoding</strong> — encoding text that is already encoded turns {'&lt;'} into {'&amp;lt;'}, and the entity itself ends up visible on the page. Check what state your source text is in before converting.</li>
          <li><strong className="text-gray-900 dark:text-white">Decoded output is not safe output</strong> — decoding brings neutralized tags back to life. Never insert decoded text from an unknown source straight into a page.</li>
          <li><strong className="text-gray-900 dark:text-white">Whitespace is preserved as is</strong> — encode mode does not turn repeated spaces into {'&nbsp;'} or line breaks into {'<br>'}. If you need that visual spacing in HTML, handle it separately.</li>
          <li><strong className="text-gray-900 dark:text-white">Use a vetted library in production</strong> — this tool is meant for inspection, learning, and one-off conversions. In application code, rely on your framework&apos;s built-in escaping or a well-maintained library.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          { question: 'What happens if I skip HTML entity encoding?', answer: 'Untrusted markup can execute as code: stolen session cookies, defaced pages, and CSRF bypasses are all classic outcomes. That is why XSS has appeared in every edition of the OWASP Top 10 (grouped under Injection since 2021).' },
          { question: 'Named vs numeric entities — does it matter?', answer: 'Functionally they render identically. Named forms (&lt;) are more readable for humans, while numeric forms (&#60;) parse reliably in very old browsers and stricter XML tooling. For pure HTML5 use either; for legacy XML/SVG pipelines numeric is the safer default.' },
          { question: 'Are non-ASCII characters like emoji or © converted?', answer: 'No. Encode mode only replaces the eight characters that affect HTML syntax and leaves letters from any language, emoji, ©, ® and similar symbols unchanged. If your page is saved and served as UTF-8, those characters display correctly without entities.' },
          { question: 'Does React or Vue handle this automatically?', answer: 'Yes for default interpolation: React JSX expressions and Vue mustache bindings escape strings by default. The trap is opt-out APIs — React dangerouslySetInnerHTML and Vue v-html assign raw markup directly and bypass that protection, so always run such content through an entity encoder or a sanitizer like DOMPurify first.' },
        ]}
      />
    </div>
  );
}
