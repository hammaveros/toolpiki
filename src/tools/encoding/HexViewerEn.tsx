'use client';

import { useState, useCallback, useRef } from 'react';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';
import { Button } from '@/components/ui/Button';

export function HexViewerEn() {
  const [data, setData] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState(0);
  const [viewMode, setViewMode] = useState<'hex' | 'binary'>('hex');
  const [bytesPerRow, setBytesPerRow] = useState(16);
  const [offset, setOffset] = useState(0);
  const maxDisplay = 1024;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setFileSize(file.size);
    setOffset(0);

    const reader = new FileReader();
    reader.onload = (event) => {
      const buffer = event.target?.result as ArrayBuffer;
      setData(new Uint8Array(buffer));
    };
    reader.readAsArrayBuffer(file);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file) return;

    setFileName(file.name);
    setFileSize(file.size);
    setOffset(0);

    const reader = new FileReader();
    reader.onload = (event) => {
      const buffer = event.target?.result as ArrayBuffer;
      setData(new Uint8Array(buffer));
    };
    reader.readAsArrayBuffer(file);
  }, []);

  const formatByte = (byte: number): string => {
    if (viewMode === 'hex') {
      return byte.toString(16).padStart(2, '0').toUpperCase();
    }
    return byte.toString(2).padStart(8, '0');
  };

  const formatOffset = (off: number): string => {
    return off.toString(16).padStart(8, '0').toUpperCase();
  };

  const toAscii = (byte: number): string => {
    if (byte >= 32 && byte <= 126) {
      return String.fromCharCode(byte);
    }
    return '.';
  };

  const displayData = data?.slice(offset, offset + maxDisplay);
  const rows: number[][] = [];
  if (displayData) {
    for (let i = 0; i < displayData.length; i += bytesPerRow) {
      rows.push(Array.from(displayData.slice(i, i + bytesPerRow)));
    }
  }

  const canPrev = offset > 0;
  const canNext = data && offset + maxDisplay < data.length;

  return (
    <div className="space-y-6">
      {/* File Upload */}
      <Card variant="bordered" className="p-4">
        <div
          className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 transition-colors"
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileSelect}
            className="hidden"
          />
          <div className="text-4xl mb-3">📁</div>
          <p className="text-gray-600 dark:text-gray-400">
            Drag and drop a file or click to upload
          </p>
          <p className="text-xs text-gray-400 mt-2">
            All file types supported
          </p>
        </div>
      </Card>

      {data && (
        <>
          {/* File Info & Settings */}
          <Card variant="bordered" className="p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <span className="text-xs text-gray-500 dark:text-gray-400">File:</span>
                <span className="ml-2 text-sm font-medium">{fileName}</span>
              </div>
              <div>
                <span className="text-xs text-gray-500 dark:text-gray-400">Size:</span>
                <span className="ml-2 text-sm font-medium">
                  {fileSize.toLocaleString()} bytes ({(fileSize / 1024).toFixed(2)} KB)
                </span>
              </div>
              <div className="flex-1" />
              <div className="flex items-center gap-2">
                <Button
                  variant={viewMode === 'hex' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setViewMode('hex')}
                >
                  HEX
                </Button>
                <Button
                  variant={viewMode === 'binary' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setViewMode('binary')}
                >
                  Binary
                </Button>
              </div>
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400 mr-2">Bytes per row:</label>
                <select
                  value={bytesPerRow}
                  onChange={(e) => setBytesPerRow(Number(e.target.value))}
                  className="px-2 py-1 text-sm border rounded dark:bg-gray-800 dark:border-gray-700"
                >
                  <option value={8}>8</option>
                  <option value={16}>16</option>
                  <option value={32}>32</option>
                </select>
              </div>
            </div>
          </Card>

          {/* Hex/Binary View */}
          <Card variant="bordered" className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {viewMode === 'hex' ? 'Hex' : 'Binary'} View
              </h3>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span>Offset: 0x{formatOffset(offset)} - 0x{formatOffset(Math.min(offset + maxDisplay, data.length))}</span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setOffset(Math.max(0, offset - maxDisplay))}
                  disabled={!canPrev}
                >
                  Prev
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setOffset(offset + maxDisplay)}
                  disabled={!canNext}
                >
                  Next
                </Button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full font-mono text-xs">
                <thead>
                  <tr className="border-b dark:border-gray-700">
                    <th className="text-left py-2 pr-4 text-gray-500">Offset</th>
                    <th className="text-left py-2 text-gray-500">
                      {viewMode === 'hex' ? 'Hexadecimal' : 'Binary'}
                    </th>
                    <th className="text-left py-2 pl-4 text-gray-500">ASCII</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, rowIdx) => {
                    const rowOffset = offset + rowIdx * bytesPerRow;
                    return (
                      <tr key={rowIdx} className="border-b dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                        <td className="py-1 pr-4 text-blue-600 dark:text-blue-400">
                          {formatOffset(rowOffset)}
                        </td>
                        <td className="py-1">
                          <div className="flex flex-wrap gap-1">
                            {row.map((byte, byteIdx) => (
                              <span
                                key={byteIdx}
                                className={`${viewMode === 'hex' ? 'w-6' : 'w-[72px]'} text-center ${
                                  byte === 0 ? 'text-gray-400' : 'text-gray-900 dark:text-white'
                                }`}
                              >
                                {formatByte(byte)}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-1 pl-4 text-green-600 dark:text-green-400">
                          {row.map(toAscii).join('')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {data.length > maxDisplay && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-3 text-center">
                Showing {maxDisplay.toLocaleString()} / {data.length.toLocaleString()} bytes (use pagination)
              </p>
            )}
          </Card>
        </>
      )}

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
