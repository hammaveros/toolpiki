'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

type OutputFormat = 'decimal' | 'hex' | 'binary';

export function AsciiConverterEn() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState<'text-to-ascii' | 'ascii-to-text'>('text-to-ascii');
  const [format, setFormat] = useState<OutputFormat>('decimal');

  const textToAscii = (text: string, fmt: OutputFormat): string => {
    return text
      .split('')
      .map((char) => {
        const code = char.charCodeAt(0);
        switch (fmt) {
          case 'decimal':
            return code.toString();
          case 'hex':
            return '0x' + code.toString(16).toUpperCase();
          case 'binary':
            return code.toString(2).padStart(8, '0');
        }
      })
      .join(' ');
  };

  const asciiToText = (ascii: string, fmt: OutputFormat): string => {
    try {
      const codes = ascii.trim().split(/\s+/);
      return codes
        .map((code) => {
          let num: number;
          switch (fmt) {
            case 'decimal':
              num = parseInt(code, 10);
              break;
            case 'hex':
              num = parseInt(code.replace('0x', ''), 16);
              break;
            case 'binary':
              num = parseInt(code, 2);
              break;
          }
          return String.fromCharCode(num);
        })
        .join('');
    } catch {
      return 'Conversion error: Invalid format.';
    }
  };

  const handleConvert = () => {
    if (mode === 'text-to-ascii') {
      setOutput(textToAscii(input, format));
    } else {
      setOutput(asciiToText(input, format));
    }
  };

  const handleSwap = () => {
    setMode(mode === 'text-to-ascii' ? 'ascii-to-text' : 'text-to-ascii');
    setInput(output);
    setOutput('');
  };

  const placeholders: Record<string, Record<OutputFormat, string>> = {
    'text-to-ascii': {
      decimal: 'Hello',
      hex: 'Hello',
      binary: 'Hello',
    },
    'ascii-to-text': {
      decimal: '72 101 108 108 111',
      hex: '0x48 0x65 0x6C 0x6C 0x6F',
      binary: '01001000 01100101 01101100 01101100 01101111',
    },
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <Button
          variant={mode === 'text-to-ascii' ? 'primary' : 'secondary'}
          onClick={() => setMode('text-to-ascii')}
        >
          Text → ASCII
        </Button>
        <Button
          variant={mode === 'ascii-to-text' ? 'primary' : 'secondary'}
          onClick={() => setMode('ascii-to-text')}
        >
          ASCII → Text
        </Button>
      </div>

      <div className="flex gap-2 flex-wrap">
        <label className="text-sm text-gray-600 dark:text-gray-400 self-center">Format:</label>
        <Button
          variant={format === 'decimal' ? 'primary' : 'secondary'}
          onClick={() => setFormat('decimal')}
          size="sm"
        >
          Decimal
        </Button>
        <Button
          variant={format === 'hex' ? 'primary' : 'secondary'}
          onClick={() => setFormat('hex')}
          size="sm"
        >
          Hexadecimal
        </Button>
        <Button
          variant={format === 'binary' ? 'primary' : 'secondary'}
          onClick={() => setFormat('binary')}
          size="sm"
        >
          Binary
        </Button>
      </div>

      <Textarea
        label={mode === 'text-to-ascii' ? 'Text' : 'ASCII Code'}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={placeholders[mode][format]}
        rows={5}
      />

      <div className="flex gap-2">
        <Button onClick={handleConvert}>Convert</Button>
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
          <Textarea value={output} readOnly rows={5} className="font-mono" />
        </div>
      )}

      <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Common ASCII Codes
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
          <div>A = 65</div>
          <div>Z = 90</div>
          <div>a = 97</div>
          <div>z = 122</div>
          <div>0 = 48</div>
          <div>9 = 57</div>
          <div>Space = 32</div>
          <div>Enter = 13</div>
        </div>
      </div>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  const codeCls = 'px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono';
  const thCls = 'px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700';
  const tdCls = 'px-3 py-2 border-b border-gray-100 dark:border-gray-800';
  const codeRows: { ch: string; dec: number; hex: string; bin: string; note: string }[] = [
    { ch: 'NUL', dec: 0, hex: '0x00', bin: '00000000', note: 'Null character, marks the end of a C string' },
    { ch: 'TAB', dec: 9, hex: '0x09', bin: '00001001', note: 'Horizontal tab (\\t)' },
    { ch: 'LF', dec: 10, hex: '0x0A', bin: '00001010', note: 'Line feed (\\n), line ending on Linux and macOS' },
    { ch: 'CR', dec: 13, hex: '0x0D', bin: '00001101', note: 'Carriage return (\\r), Windows ends lines with CR+LF' },
    { ch: 'ESC', dec: 27, hex: '0x1B', bin: '00011011', note: 'Starts terminal color and cursor escape sequences' },
    { ch: 'Space', dec: 32, hex: '0x20', bin: '00100000', note: 'First printable character' },
    { ch: '0', dec: 48, hex: '0x30', bin: '00110000', note: 'Digits 0-9 sit contiguously at 48-57' },
    { ch: '@', dec: 64, hex: '0x40', bin: '01000000', note: 'Directly before uppercase A' },
    { ch: 'A', dec: 65, hex: '0x41', bin: '01000001', note: 'Uppercase A-Z run from 65 to 90' },
    { ch: 'a', dec: 97, hex: '0x61', bin: '01100001', note: 'Lowercase a-z run from 97 to 122' },
    { ch: '~', dec: 126, hex: '0x7E', bin: '01111110', note: 'Last printable character' },
    { ch: 'DEL', dec: 127, hex: '0x7F', bin: '01111111', note: 'Delete control character, the 7-bit maximum' },
  ];

  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">💻 What is ASCII Converter?</h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">ASCII is a 7-bit code that maps integers 0–127 to English letters, digits, and punctuation.</strong>{' '}
          <strong>Standardised in 1963 by ANSI X3.4</strong>, its teletype origins are still visible today through <code className={codeCls}>\n</code> (LF, 10), <code className={codeCls}>\r</code> (CR, 13), and <code className={codeCls}>\t</code> (TAB, 9), which carry over into every modern programming language.
          This tool decomposes a string character by character and shows each code in <strong>decimal, hexadecimal, and binary</strong>, or rebuilds text from any of those forms.
          Everything runs locally in your browser, so the text you type is never sent to a server.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🛠️ How to Use</h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal pl-5">
          <li><strong>Pick a direction</strong>: choose &apos;Text → ASCII&apos; to turn characters into codes, or &apos;ASCII → Text&apos; to turn codes back into characters.</li>
          <li><strong>Pick a format</strong>: Decimal, Hexadecimal, or Binary. When decoding, select the same format your codes are written in, otherwise the values will be read in the wrong base.</li>
          <li><strong>Enter input and convert</strong>: type or paste your content and press &apos;Convert&apos;. The result appears below with a copy button.</li>
          <li><strong>Verify with Switch Mode</strong>: &apos;↔ Switch Mode&apos; moves the result into the input box and flips the direction, so one more click on Convert shows whether you get the original text back.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          As an example, <code className={codeCls}>Hello</code> becomes <code className={codeCls}>72 101 108 108 111</code> in decimal, <code className={codeCls}>0x48 0x65 0x6C 0x6C 0x6F</code> in hex, and <code className={codeCls}>01001000 01100101 …</code> in binary, where each value is padded to eight digits.
          When decoding, separate values with spaces or line breaks. Hex values work with or without the <code className={codeCls}>0x</code> prefix. Avoid commas as separators: they are not treated as delimiters, so the output can silently come out wrong.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📊 ASCII Code Structure</h2>
        <p className="text-sm leading-relaxed mb-3">
          The 128 ASCII codes split into <strong>33 control characters</strong> (0–31 plus 127) and <strong>95 printable characters</strong> (32–126).
          Control characters do not draw anything on screen; they tell a device to do something, such as start a new line, insert a tab, or signal the end of data.
          Printable characters are the space, digits, letters, and punctuation you can actually see. Because ASCII uses 7 bits, the largest value is binary 1111111, which is 127.
        </p>
        <div className="text-sm space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded"><strong>0-31</strong>: Control characters (newline, tab, etc.)</div>
            <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded"><strong>32-47</strong>: Special chars (space, !, &quot;, # etc.)</div>
            <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded"><strong>48-57</strong>: Digits (0-9)</div>
            <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded"><strong>65-90</strong>: Uppercase (A-Z)</div>
            <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded"><strong>97-122</strong>: Lowercase (a-z)</div>
            <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded"><strong>127</strong>: DEL (delete control character)</div>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            The remaining gaps (58–64, 91–96, 123–126) hold symbols such as <code className={codeCls}>:</code> <code className={codeCls}>@</code> <code className={codeCls}>[</code> <code className={codeCls}>_</code> <code className={codeCls}>{'{'}</code> <code className={codeCls}>~</code>.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📋 Common ASCII Code Table</h2>
        <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className={thCls}>Char</th>
                <th className={thCls}>Decimal</th>
                <th className={thCls}>Hex</th>
                <th className={thCls}>Binary</th>
                <th className={thCls}>Notes</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-900">
              {codeRows.map((row) => (
                <tr key={row.dec}>
                  <td className={`${tdCls} font-mono text-gray-900 dark:text-white`}>{row.ch}</td>
                  <td className={`${tdCls} font-mono`}>{row.dec}</td>
                  <td className={`${tdCls} font-mono`}>{row.hex}</td>
                  <td className={`${tdCls} font-mono`}>{row.bin}</td>
                  <td className={tdCls}>{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🧠 Handy ASCII Tricks</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc pl-5">
          <li><strong>Case toggle in one bit</strong>: &apos;A&apos; (65) and &apos;a&apos; (97) differ only at bit 5. Flipping that bit with <code className={codeCls}>code ^ 0x20</code> swaps case in a <strong>single CPU instruction</strong>.</li>
          <li><strong>Digit to integer</strong>: classic <code className={codeCls}>atoi</code> relies on <code className={codeCls}>&apos;9&apos; - &apos;0&apos; = 9</code>. The subtraction works because digits occupy a contiguous block from 48 to 57.</li>
          <li><strong>Alphabet test</strong>: range checks 65–90 and 97–122 <strong>outperform regex by an order of magnitude</strong> and dominate embedded firmware parsing.</li>
          <li><strong>HTTP parsing</strong>: every protocol delimiter — <code className={codeCls}>:</code> (58), space (32), CRLF (13, 10) — lives in ASCII, which is why <strong>byte-level HTTP/1.1 parsers stay simple</strong>.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🌐 ASCII, Unicode, and UTF-8</h2>
        <p className="text-sm leading-relaxed">
          <strong>The first 128 Unicode code points (U+0000 to U+007F) are identical to ASCII.</strong> UTF-8 stores each of them as a single byte whose top bit is 0, which means any pure ASCII file is already a valid UTF-8 file.
          That backward compatibility is a big reason UTF-8 became the default encoding of the web.
        </p>
        <p className="text-sm leading-relaxed mt-2">
          Characters above 127 take two to four bytes in UTF-8, and every one of those bytes is 0x80 or higher, so they can never be mistaken for an ASCII character.
          The so-called &apos;extended ASCII&apos; range (128–255) is not part of the ASCII standard at all. It refers to separate code pages such as ISO 8859-1 or Windows-1252, where the same byte value can mean different characters depending on the page.
          Note that this tool reports the character codes JavaScript exposes, so anything outside ASCII is shown as a UTF-16 code unit value rather than as UTF-8 bytes.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔍 Practical Uses</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc pl-5">
          <li><strong>Hunting invisible characters</strong>: when two strings look identical but refuse to match, convert them. A stray 13 (CR) at the end of a line, a tab (9) instead of a space (32), a non-breaking space (160), or a zero-width space (8203) shows up immediately as a number.</li>
          <li><strong>Catching smart quotes</strong>: quotes copied from word processors are often curly characters such as 8217 or 8220 instead of ASCII 39 (&apos;) or 34 (&quot;), and they break code, JSON, and config files.</li>
          <li><strong>Learning computer science basics</strong>: seeing exactly which number stores each letter makes number bases, character encoding, and bitwise operations much easier to grasp.</li>
          <li><strong>Puzzles and beginner CTF challenges</strong>: messages written as binary or hex can be decoded back into readable text in a single step.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          { question: 'ASCII vs Unicode — what is the difference?', answer: 'ASCII is a 7-bit table of 128 characters covering basic English letters, digits, and symbols. Unicode is a much larger catalogue of more than 150,000 characters that also covers other scripts, emoji, and mathematical symbols.' },
          { question: 'Can I convert non-English characters with this tool?', answer: 'Strictly speaking, no. Anything beyond U+007F is outside ASCII. If you paste, say, an accented letter or a CJK character the tool prints the underlying UTF-16 code unit JavaScript exposes, which is technically not an ASCII code. For those scripts, switch to the Unicode Converter instead.' },
          { question: 'Decimal, hex, or binary — when to use which?', answer: 'Decimal reads most naturally for humans. Hexadecimal is the standard for memory dumps, packet captures, and color codes because it groups four bits per digit. Binary is best when you really need to highlight bit-level structure, such as permission flags or protocol headers.' },
          { question: 'I pressed Enter in the input box. Why do I get 10 instead of 13?', answer: 'Browser text areas normalise every line break to a single LF (10). Even text saved with Windows CR+LF line endings (13 10) is shown as 10 once it is pasted into the input box.' },
          { question: 'Why does an emoji produce two numbers?', answer: 'Characters above U+FFFF, including most emoji, are stored in JavaScript as two UTF-16 code units called a surrogate pair, and this tool outputs one value per code unit. For example, the grinning face emoji (U+1F600) appears as 55357 56832.' },
        ]}
      />
    </div>
  );
}
