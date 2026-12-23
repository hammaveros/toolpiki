'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

const MORSE_CODE: Record<string, string> = {
  'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.',
  'G': '--.', 'H': '....', 'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..',
  'M': '--', 'N': '-.', 'O': '---', 'P': '.--.', 'Q': '--.-', 'R': '.-.',
  'S': '...', 'T': '-', 'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-',
  'Y': '-.--', 'Z': '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-',
  '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.', '!': '-.-.--',
  '/': '-..-.', '(': '-.--.', ')': '-.--.-', '&': '.-...', ':': '---...',
  ';': '-.-.-.', '=': '-...-', '+': '.-.-.', '-': '-....-', '_': '..--.-',
  '"': '.-..-.', '$': '...-..-', '@': '.--.-.',
  ' ': '/',
};

const REVERSE_MORSE: Record<string, string> = {};
for (const [char, morse] of Object.entries(MORSE_CODE)) {
  REVERSE_MORSE[morse] = char;
}

export function MorseCodeEn() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [isPlaying, setIsPlaying] = useState(false);

  const textToMorse = (text: string): string => {
    return text
      .toUpperCase()
      .split('')
      .map((char) => MORSE_CODE[char] || char)
      .join(' ');
  };

  const morseToText = (morse: string): string => {
    return morse
      .split(' ')
      .map((code) => {
        if (code === '/') return ' ';
        return REVERSE_MORSE[code] || code;
      })
      .join('');
  };

  const handleConvert = () => {
    if (mode === 'encode') {
      setOutput(textToMorse(input));
    } else {
      setOutput(morseToText(input));
    }
  };

  const handleSwap = () => {
    setMode(mode === 'encode' ? 'decode' : 'encode');
    setInput(output);
    setOutput('');
  };

  const playMorse = () => {
    if (isPlaying) return;

    const morseOutput = mode === 'encode' ? textToMorse(input) : input;
    if (!morseOutput.trim()) return;

    setIsPlaying(true);
    const audioContext = new AudioContext();
    const gainNode = audioContext.createGain();
    gainNode.gain.value = 0.5;
    gainNode.connect(audioContext.destination);

    const dotDuration = 0.1;
    let currentTime = audioContext.currentTime;

    for (const symbol of morseOutput) {
      if (symbol === '.') {
        const oscillator = audioContext.createOscillator();
        oscillator.frequency.value = 600;
        oscillator.connect(gainNode);
        oscillator.start(currentTime);
        oscillator.stop(currentTime + dotDuration);
        currentTime += dotDuration + 0.05;
      } else if (symbol === '-') {
        const oscillator = audioContext.createOscillator();
        oscillator.frequency.value = 600;
        oscillator.connect(gainNode);
        oscillator.start(currentTime);
        oscillator.stop(currentTime + dotDuration * 3);
        currentTime += dotDuration * 3 + 0.05;
      } else if (symbol === ' ') {
        currentTime += dotDuration * 2;
      } else if (symbol === '/') {
        currentTime += dotDuration * 4;
      }
    }

    const totalDuration = (currentTime - audioContext.currentTime) * 1000;
    setTimeout(() => {
      setIsPlaying(false);
      audioContext.close();
    }, totalDuration + 100);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <Button
          variant={mode === 'encode' ? 'primary' : 'secondary'}
          onClick={() => setMode('encode')}
        >
          Text → Morse
        </Button>
        <Button
          variant={mode === 'decode' ? 'primary' : 'secondary'}
          onClick={() => setMode('decode')}
        >
          Morse → Text
        </Button>
      </div>

      <Textarea
        label={mode === 'encode' ? 'Text' : 'Morse Code'}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={mode === 'encode' ? 'HELLO WORLD' : '.... . .-.. .-.. --- / .-- --- .-. .-.. -..'}
        rows={5}
      />

      <div className="flex gap-2 flex-wrap">
        <Button onClick={handleConvert}>Convert</Button>
        <Button variant="secondary" onClick={handleSwap}>
          ↔ Switch Mode
        </Button>
        <Button variant="secondary" onClick={playMorse} disabled={isPlaying}>
          {isPlaying ? 'Playing...' : '▶ Play Sound'}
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
          Morse Code Rules
        </h3>
        <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
          <li>• Dot (.) = Short signal (dit)</li>
          <li>• Dash (-) = Long signal (dah), 3x length of dot</li>
          <li>• Between letters = Single space</li>
          <li>• Between words = Slash (/) or 7 spaces</li>
        </ul>
      </div>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  const codeCls = 'px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono';
  const thCls = 'px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700';
  const tdCls = 'px-3 py-2 border-b border-gray-100 dark:border-gray-800';
  const signatures = [
    { format: 'PNG image', hex: '89 50 4E 47 0D 0A 1A 0A', ascii: '.PNG....', note: 'All 8 bytes are fixed' },
    { format: 'JPEG image', hex: 'FF D8 FF', ascii: '...', note: 'Fourth byte varies (E0, E1, and others)' },
    { format: 'GIF image', hex: '47 49 46 38 39 61', ascii: 'GIF89a', note: 'Older files use GIF87a' },
    { format: 'PDF document', hex: '25 50 44 46 2D', ascii: '%PDF-', note: 'Followed by a version string such as 1.7' },
    { format: 'ZIP archive', hex: '50 4B 03 04', ascii: 'PK..', note: 'Also DOCX, XLSX, PPTX, JAR, APK' },
    { format: 'GZIP data', hex: '1F 8B', ascii: '..', note: '.gz, .tgz' },
    { format: '7-Zip archive', hex: '37 7A BC AF 27 1C', ascii: "7z..'.", note: '.7z' },
    { format: 'RIFF container', hex: '52 49 46 46', ascii: 'RIFF', note: 'WAV, AVI, WebP (type stored at offset 8)' },
    { format: 'Windows executable', hex: '4D 5A', ascii: 'MZ', note: 'EXE, DLL (PE format)' },
    { format: 'ELF executable', hex: '7F 45 4C 46', ascii: '.ELF', note: 'Linux binaries, .so libraries' },
  ];

  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔍 What is Hex Viewer?</h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Hex Viewer breaks a file apart byte by byte alongside an ASCII preview.</strong>{' '}
          Every file on disk — image, video, executable, archive — is ultimately a <strong>sequence of integers between 0 and 255</strong>, so reading the first few bytes is often enough to identify the real format regardless of the filename extension.
          The page can show <strong>8, 16, or 32 bytes per row</strong> and paginates in <strong>1 KB chunks</strong> so even larger files stay responsive.
          Uploads are handled with the browser&apos;s <strong>FileReader API</strong>; <strong>nothing leaves your device</strong>.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🧭 How to Use It</h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal pl-5">
          <li><strong>Pick a file</strong>: drag it onto the dashed area or click to browse. There is no format restriction — images, documents, archives, and executables all work.</li>
          <li><strong>Check the basics</strong>: the file name and size (in bytes and KB) appear at the top. If the size is not what you expected, the file may have been truncated during transfer or it may be a different file altogether.</li>
          <li><strong>Choose a view</strong>: <strong>HEX</strong> shows each byte as two hexadecimal digits, while <strong>Binary</strong> shows each byte as eight bits. Binary is handy when you need to inspect individual flag bits.</li>
          <li><strong>Set bytes per row</strong>: choose 8, 16, or 32. Sixteen is the classic dump layout; 8 suits narrow screens, and 32 lets you see more at once on a wide monitor.</li>
          <li><strong>Page through the file</strong>: 1,024 bytes are shown at a time. Use <strong>Prev</strong> and <strong>Next</strong> to move, and watch the offset range (prefixed with 0x) to know exactly which slice you are looking at.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📖 How to Read a Hex Dump</h2>
        <p className="text-sm leading-relaxed mb-3">
          The output table has three columns. Here is the first row of a PNG file viewed at 16 bytes per row:
        </p>
        <pre className="text-xs font-mono bg-gray-50 dark:bg-gray-800/50 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-lg p-3 overflow-x-auto mb-3">
00000000  89 50 4E 47 0D 0A 1A 0A 00 00 00 0D 49 48 44 52  .PNG........IHDR
        </pre>
        <ul className="text-sm leading-relaxed space-y-2 list-disc pl-5">
          <li><strong>Offset column</strong>: the position of the first byte in that row, counted from the start of the file and written as eight hex digits. At 16 bytes per row the next rows begin at <code className={codeCls}>00000010</code> (decimal 16) and <code className={codeCls}>00000020</code> (decimal 32). To find the exact position of any byte, add its zero-based column index to the row offset.</li>
          <li><strong>Hexadecimal column</strong>: each byte as a value from 00 to FF. Bytes equal to <code className={codeCls}>00</code> are dimmed in gray, which makes empty regions and padding easy to spot at a glance.</li>
          <li><strong>ASCII column</strong>: bytes in the printable range (0x20 to 0x7E) are shown as their character; everything else becomes a dot. That is why <code className={codeCls}>89</code> and <code className={codeCls}>0D 0A</code> turn into dots in the example. Scanning this column first is the fastest way to find embedded strings, chunk names, and version tags.</li>
          <li><strong>Multi-byte numbers</strong>: 2-byte and 4-byte integers are stored in different byte orders depending on the format. PNG is big-endian, so <code className={codeCls}>00 00 00 0D</code> means 13, while many Windows formats are little-endian and must be read in reverse order.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📋 Common File Signatures (Magic Numbers)</h2>
        <p className="text-sm leading-relaxed mb-3">
          Most binary formats place a fixed byte pattern at the very start of the file to identify themselves. PNG, for instance, always begins with the eight bytes <code className={codeCls}>89 50 4E 47 0D 0A 1A 0A</code>; if they do not match, image viewers refuse to open the file. Compare the beginning of the row at offset 00000000 against the table below.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className={thCls}>Format</th>
                <th className={thCls}>Leading bytes (HEX)</th>
                <th className={thCls}>ASCII column</th>
                <th className={thCls}>Notes</th>
              </tr>
            </thead>
            <tbody>
              {signatures.map((s) => (
                <tr key={s.format} className="bg-white dark:bg-gray-900">
                  <td className={tdCls}>{s.format}</td>
                  <td className={`${tdCls} font-mono text-xs text-gray-900 dark:text-white`}>{s.hex}</td>
                  <td className={`${tdCls} font-mono text-xs`}>{s.ascii}</td>
                  <td className={`${tdCls} text-xs`}>{s.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs leading-relaxed mt-2 text-gray-500 dark:text-gray-400">
          Some formats, such as MP4 and MOV, place their signature at offset 4 instead of 0 (<code className={codeCls}>66 74 79 70</code>, which reads ftyp), and plain text files have no signature at all.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🛠️ Practical Things You Can Do Here</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc pl-5">
          <li><strong>Spot a renamed file</strong>: a leading <code className={codeCls}>50 4B 03 04</code> betrays ZIP, while real JPEGs start with <code className={codeCls}>FF D8 FF</code>.</li>
          <li><strong>Check for BOM bytes</strong>: <code className={codeCls}>EF BB BF</code> carries a <strong>UTF-8 BOM</strong>; <code className={codeCls}>FF FE</code> indicates <strong>UTF-16 LE</strong>. Stray BOMs are a frequent culprit behind encoding errors, such as a garbled first column header in a CSV file.</li>
          <li><strong>Check line endings</strong>: see directly whether a text file uses <code className={codeCls}>0D 0A</code> (CRLF, Windows), <code className={codeCls}>0A</code> (LF, Linux and macOS), or a mix of both.</li>
          <li><strong>Locate metadata blocks</strong>: scan for JPEG&apos;s <code className={codeCls}>FF E1</code> EXIF marker or PNG&apos;s <code className={codeCls}>tEXt</code> / <code className={codeCls}>eXIf</code> chunk.</li>
          <li><strong>Diagnose broken files</strong>: compare the header of a corrupted PDF or ZIP against a <strong>known-good copy</strong> to find exactly which bytes differ. A file whose tail is nothing but zeros may point to an interrupted download.</li>
          <li><strong>Learn binary formats</strong>: ELF (<code className={codeCls}>7F 45 4C 46</code>), Mach-O, and PE headers all reveal themselves clearly — a popular starting point for <strong>CTF and reverse-engineering</strong>.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
        <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Good to Know</p>
        <p className="text-blue-800 dark:text-blue-300">Files are <strong>not uploaded to a server</strong>. The browser <strong>FileReader API</strong> loads the file into a local ArrayBuffer and display logic runs entirely on the same page — safe under corporate policies forbidding external uploads.</p>
      </div>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          { question: 'Can I edit the bytes?', answer: 'No. This tool is read-only. Use it to inspect values and locate offsets; if you need to patch a file, jump to the offset you found in a hex editor such as HxD and make the change there.' },
          { question: 'How does non-English text appear in the ASCII column?', answer: 'Characters outside basic ASCII are encoded in UTF-8 as two to four bytes, each 0x80 or higher, so they show up as dots in the ASCII column. In the hex column you can still recognize them as repeating multi-byte groups, for example the letter é is stored as C3 A9.' },
          { question: 'Are files uploaded to a server?', answer: 'No. The browser FileReader API loads the file into a local ArrayBuffer and the display logic runs entirely on the same page. That makes the tool safe to use under corporate policies that forbid uploading files to external services.' },
          { question: 'Can I open large files?', answer: 'The current implementation pulls the entire file into memory, so anything past a few hundred megabytes will noticeably slow the browser. Pagination keeps navigation efficient, but for multi-gigabyte memory dumps you will likely want a desktop tool such as 010 Editor or HxD alongside.' },
        ]}
      />
    </div>
  );
}
