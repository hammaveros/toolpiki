'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { Input } from '@/components/ui/Input';
import { TwoColumnLayout } from '@/components/ui/TwoColumnLayout';
import { FaqSection } from '@/components/ui/FaqItem';

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📄 What is XML Formatter?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Format, minify, and validate XML in one step.</strong>{' '}
          Indent with <strong>1-8 spaces</strong> for readability, or strip whitespace to shrink files.
          Used for <strong>API response analysis</strong>, config editing (<code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">pom.xml</code>, <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">web.xml</code>),
          <strong> SOAP debugging</strong>, and RSS/Atom feed inspection.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔧 Key Features
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium mb-1">Format (Prettify)</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Visualize hierarchy with 1-8 space indentation
            </p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium mb-1">Minify</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Remove whitespace and line breaks to minimize size
            </p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium mb-1">Validation</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Auto-check if XML is well-formed
            </p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium mb-1">Copy Function</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Copy result to clipboard instantly
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🪜 How to Use It
        </h2>
        <ol className="list-decimal pl-5 space-y-1 text-sm leading-relaxed">
          <li>Paste your XML into the <strong>XML Input</strong> box on the left. It can be a single compressed line or an already-indented document.</li>
          <li>Set the <strong>Indent</strong> value (1 to 8 spaces). Two spaces is a common choice; four spaces is easier to scan for deeply nested files.</li>
          <li>Click <strong>Format</strong>. The input is parsed first, and if it is not well-formed you will see an &quot;Invalid XML.&quot; message instead of a result.</li>
          <li>Or click <strong>Minify</strong> to collapse whitespace between tags into a compact single line.</li>
          <li>Use the copy button above the <strong>Result</strong> panel to grab the output, or <strong>Clear</strong> to reset both panels.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 Before and After Example
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          A typical API response arrives as one long line. Formatting with 2-space indentation puts every element on its own line,
          with child elements indented one level deeper than their parent. Note that text content is also placed on its own line.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Input</p>
            <pre className="p-3 rounded bg-gray-50 dark:bg-gray-800/50 text-xs font-mono overflow-x-auto text-gray-800 dark:text-gray-200">{`<order id="7"><item><sku>A1</sku></item></order>`}</pre>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Formatted (2 spaces)</p>
            <pre className="p-3 rounded bg-gray-50 dark:bg-gray-800/50 text-xs font-mono overflow-x-auto text-gray-800 dark:text-gray-200">{`<order id="7">
  <item>
    <sku>
      A1
    </sku>
  </item>
</order>`}</pre>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ How Formatting Works
        </h2>
        <p className="text-sm leading-relaxed">
          When you click Format, the tool first hands your input to the browser&apos;s built-in XML parser. If the parser reports an error,
          such as an unclosed tag, mismatched case, or an unescaped ampersand, formatting stops. If the document parses cleanly, the
          tool removes whitespace between tags, splits the text into individual tags and text pieces, and writes each one on a new line.
          An opening tag increases the indent level, a closing tag decreases it, and self-closing tags like{' '}
          <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'<br/>'}</code> keep the current level.
          The XML declaration line is kept at the top without indentation. Everything runs locally in your browser, so the XML you paste
          is not uploaded anywhere.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💼 Practical Use Cases
        </h2>
        <ul className="list-disc pl-5 space-y-1 text-sm leading-relaxed">
          <li><strong>Reading SOAP envelopes:</strong> nested Header and Body elements become easy to follow once indented.</li>
          <li><strong>Reviewing build files:</strong> quickly check dependency blocks in a Maven pom.xml or Android manifest.</li>
          <li><strong>Inspecting feeds:</strong> see the structure of RSS items or Atom entries, including titles, links, and dates.</li>
          <li><strong>Checking syntax before deploy:</strong> a failed Format tells you the file is not well-formed before it breaks a config loader.</li>
          <li><strong>Shrinking payloads:</strong> minify XML before embedding it in a test fixture, a log line, or a string constant.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 XML vs JSON Comparison
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Aspect</th>
                <th className="text-left py-2 px-2">XML</th>
                <th className="text-left py-2 px-2">JSON</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">Readability</td><td>Clear with tags</td><td>Concise</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">Size</td><td>Larger</td><td>Smaller</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">Attributes</td><td>Supported</td><td>Not supported</td></tr>
              <tr><td className="py-2 px-2">Comments</td><td>Supported</td><td>Not supported</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 p-4 text-sm">
        <p className="font-semibold text-amber-900 dark:text-amber-200 mb-1">⚠️ Common Mistake</p>
        <p className="text-amber-800 dark:text-amber-300">
          XML is <strong>case-sensitive</strong>. <code className="px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-xs font-mono">{`<Item>`}</code> and <code className="px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-xs font-mono">{`</item>`}</code> are <strong>different tags</strong> and will fail to parse.
          Also remember to escape <code className="px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-xs font-mono">{`<`}</code> and <code className="px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-xs font-mono">{`&`}</code> as <code className="px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-xs font-mono">&amp;lt;</code> and <code className="px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-xs font-mono">&amp;amp;</code>.
        </p>
      </div>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🚧 Limitations to Keep in Mind
        </h2>
        <ul className="list-disc pl-5 space-y-1 text-sm leading-relaxed">
          <li>The error message only says the XML is invalid; it does not point to the exact line or column of the problem.</li>
          <li>Comments, CDATA sections, and DOCTYPE lines are indented like opening tags, so lines after them may appear one level too deep.</li>
          <li>Minify does not validate the input, and it collapses repeated whitespace everywhere, including inside text content and attribute values.</li>
          <li>Text between tags is moved onto its own line when formatting, which is fine for reading but changes whitespace in mixed-content documents.</li>
          <li>Schema validation against a DTD or XSD is not performed.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'What is the difference between well-formed and valid XML?',
            answer: 'Well-formed XML follows syntax rules (matching tags, case sensitivity, etc.). Valid XML conforms to a DTD or XSD schema. This tool checks well-formedness.',
          },
          {
            question: 'Is the XML declaration (<?xml ...?>) required?',
            answer: 'Not required but recommended. Without it, UTF-8 encoding is assumed. Other encodings must be declared explicitly.',
          },
          {
            question: 'When should I use CDATA sections?',
            answer: 'Use <![CDATA[ ... ]]> when including HTML or special characters (<, >, &) as text without escaping them.',
          },
          {
            question: 'Does formatting change the meaning of my XML?',
            answer: 'Element names, attributes, and their order stay the same. Only whitespace and line breaks change. Because text values gain surrounding line breaks and spaces, use the formatted output for reading and keep the original if exact text values matter.',
          },
          {
            question: 'Why does Minify work on XML that Format rejects?',
            answer: 'Minify only strips whitespace and does not parse the document. Run Format first if you want to confirm the XML is well-formed.',
          },
        ]}
      />
    </div>
  );
}

export function XmlFormatterEn() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [indentSize, setIndentSize] = useState(2);
  const [error, setError] = useState('');

  const formatXml = (xml: string, indent: number): string => {
    const PADDING = ' '.repeat(indent);
    let formatted = '';
    let pad = 0;

    const nodes = xml
      .replace(/>\s*</g, '><')
      .replace(/</g, '~<')
      .replace(/>/g, '>~')
      .split('~')
      .filter((n) => n.trim());

    nodes.forEach((node) => {
      if (node.match(/^<\?/)) {
        formatted += node + '\n';
      } else if (node.match(/^<\//)) {
        pad--;
        formatted += PADDING.repeat(pad) + node + '\n';
      } else if (node.match(/\/>$/)) {
        formatted += PADDING.repeat(pad) + node + '\n';
      } else if (node.match(/^</)) {
        formatted += PADDING.repeat(pad) + node + '\n';
        pad++;
      } else {
        formatted += PADDING.repeat(pad) + node + '\n';
      }
    });

    return formatted.trim();
  };

  const minifyXml = (xml: string): string => {
    return xml
      .replace(/>\s+</g, '><')
      .replace(/\s+/g, ' ')
      .trim();
  };

  const handleFormat = () => {
    setError('');
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(input, 'application/xml');
      const parseError = doc.querySelector('parsererror');
      if (parseError) {
        throw new Error('Invalid XML.');
      }
      setOutput(formatXml(input, indentSize));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An error occurred during formatting.');
    }
  };

  const handleMinify = () => {
    setError('');
    try {
      setOutput(minifyXml(input));
    } catch {
      setError('An error occurred during minification.');
    }
  };

  return (
    <div className="space-y-2">
      {/* Options and buttons */}
      <div className="flex gap-4 items-center flex-wrap">
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600 dark:text-gray-400">Indent:</label>
          <Input
            type="number"
            min={1}
            max={8}
            value={indentSize}
            onChange={(e) => setIndentSize(Number(e.target.value))}
            className="w-16"
          />
          <span className="text-sm text-gray-500">spaces</span>
        </div>
        <Button onClick={handleFormat}>Format</Button>
        <Button variant="secondary" onClick={handleMinify}>
          Minify
        </Button>
        <Button variant="secondary" onClick={() => { setInput(''); setOutput(''); setError(''); }}>
          Clear
        </Button>
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      {/* Two column layout */}
      <TwoColumnLayout
        leftLabel="XML Input"
        rightLabel="Result"
        rightHeader={output ? <CopyButton text={output} /> : undefined}
        left={
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='<root><item id="1"><name>Test</name></item></root>'
            rows={16}
            className="font-mono text-sm h-[400px]"
          />
        }
        right={
          <Textarea
            value={output}
            readOnly
            placeholder="Formatted XML will appear here."
            rows={16}
            className="font-mono text-sm h-[400px] bg-gray-50 dark:bg-gray-800/50"
          />
        }
      />

      <SeoContent />
    </div>
  );
}
