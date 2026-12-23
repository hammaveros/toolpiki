'use client';

import { useState, useCallback, useRef } from 'react';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';
import { Button } from '@/components/ui/Button';

export function HexViewer() {
  const [data, setData] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState(0);
  const [viewMode, setViewMode] = useState<'hex' | 'binary'>('hex');
  const [bytesPerRow, setBytesPerRow] = useState(16);
  const [offset, setOffset] = useState(0);
  const maxDisplay = 1024; // 최대 표시 바이트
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
      {/* 파일 업로드 */}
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
            파일을 드래그하거나 클릭하여 업로드
          </p>
          <p className="text-xs text-gray-400 mt-2">
            모든 파일 형식 지원
          </p>
        </div>
      </Card>

      {data && (
        <>
          {/* 파일 정보 및 설정 */}
          <Card variant="bordered" className="p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <span className="text-xs text-gray-500 dark:text-gray-400">파일명:</span>
                <span className="ml-2 text-sm font-medium">{fileName}</span>
              </div>
              <div>
                <span className="text-xs text-gray-500 dark:text-gray-400">크기:</span>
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
                <label className="text-xs text-gray-500 dark:text-gray-400 mr-2">행당 바이트:</label>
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

          {/* Hex/Binary 뷰 */}
          <Card variant="bordered" className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {viewMode === 'hex' ? 'Hex' : 'Binary'} 뷰
              </h3>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span>오프셋: 0x{formatOffset(offset)} - 0x{formatOffset(Math.min(offset + maxDisplay, data.length))}</span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setOffset(Math.max(0, offset - maxDisplay))}
                  disabled={!canPrev}
                >
                  이전
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setOffset(offset + maxDisplay)}
                  disabled={!canNext}
                >
                  다음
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
                {maxDisplay.toLocaleString()} / {data.length.toLocaleString()} bytes 표시 중 (페이지네이션 사용)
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
    { format: 'PNG 이미지', hex: '89 50 4E 47 0D 0A 1A 0A', ascii: '.PNG....', note: '8바이트 전체가 고정값' },
    { format: 'JPEG 이미지', hex: 'FF D8 FF', ascii: '...', note: '4번째 바이트는 E0, E1 등으로 달라짐' },
    { format: 'GIF 이미지', hex: '47 49 46 38 39 61', ascii: 'GIF89a', note: '구버전은 GIF87a' },
    { format: 'PDF 문서', hex: '25 50 44 46 2D', ascii: '%PDF-', note: '뒤에 1.7 같은 버전 문자열이 이어짐' },
    { format: 'ZIP 아카이브', hex: '50 4B 03 04', ascii: 'PK..', note: 'DOCX, XLSX, PPTX, JAR, APK도 동일' },
    { format: 'GZIP 압축', hex: '1F 8B', ascii: '..', note: '.gz, .tgz' },
    { format: '7-Zip 아카이브', hex: '37 7A BC AF 27 1C', ascii: "7z..'.", note: '.7z' },
    { format: 'RIFF 컨테이너', hex: '52 49 46 46', ascii: 'RIFF', note: 'WAV, AVI, WebP (8번 오프셋에서 종류 구분)' },
    { format: 'Windows 실행 파일', hex: '4D 5A', ascii: 'MZ', note: 'EXE, DLL (PE 포맷)' },
    { format: 'ELF 실행 파일', hex: '7F 45 4C 46', ascii: '.ELF', note: '리눅스 바이너리, .so' },
  ];

  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔍 Hex Viewer란?</h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Hex Viewer는 파일을 바이트 단위로 풀어서 16진수와 ASCII 미리보기를 나란히 보여줍니다.</strong>{' '}
          확장자가 무엇이든 디스크 위의 데이터는 결국 <strong>0~255 사이의 정수 시퀀스</strong>이므로, 헤더 몇 바이트만 읽으면 진짜 파일 형식을 가려낼 수 있습니다.
          이 페이지는 <strong>행당 8/16/32바이트</strong>로 끊어 보여주고, <strong>1KB 단위 페이지네이션</strong>으로 큰 파일도 부담 없이 훑을 수 있습니다.
          업로드는 브라우저의 <strong>FileReader API</strong>로 처리되며 데이터가 네트워크로 빠져나가지 않아 안심하고 검사할 수 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🧭 사용 방법</h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal pl-5">
          <li><strong>파일 선택</strong>: 점선 영역에 파일을 끌어다 놓거나 클릭해서 고릅니다. 이미지, 문서, 압축 파일, 실행 파일 등 형식 제한이 없습니다.</li>
          <li><strong>기본 정보 확인</strong>: 상단에 파일명과 크기(바이트 및 KB)가 표시됩니다. 예상한 크기와 다르면 전송 중 잘렸거나 다른 파일일 가능성이 있습니다.</li>
          <li><strong>보기 방식 선택</strong>: <strong>HEX</strong>는 바이트당 두 자리 16진수, <strong>Binary</strong>는 바이트당 8자리 2진수로 보여줍니다. 비트 플래그를 확인할 때는 Binary가 편합니다.</li>
          <li><strong>행당 바이트 조절</strong>: 8/16/32 중에서 고릅니다. 16이 가장 일반적인 덤프 형식이고, 화면이 좁으면 8, 넓은 화면에서 한눈에 많이 보려면 32가 적당합니다.</li>
          <li><strong>페이지 이동</strong>: 한 번에 1,024바이트씩 표시되며, <strong>이전/다음</strong> 버튼으로 이동합니다. 현재 보고 있는 구간은 0x로 시작하는 오프셋 범위로 표시됩니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📖 헥스 덤프 읽는 법</h2>
        <p className="text-sm leading-relaxed mb-3">
          결과 표는 세 개의 열로 구성됩니다. 아래는 PNG 파일의 첫 줄을 행당 16바이트로 본 예시입니다.
        </p>
        <pre className="text-xs font-mono bg-gray-50 dark:bg-gray-800/50 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-lg p-3 overflow-x-auto mb-3">
00000000  89 50 4E 47 0D 0A 1A 0A 00 00 00 0D 49 48 44 52  .PNG........IHDR
        </pre>
        <ul className="text-sm leading-relaxed space-y-2 list-disc pl-5">
          <li><strong>Offset 열</strong>: 해당 줄의 첫 바이트가 파일 시작에서 몇 번째 위치인지 8자리 16진수로 나타냅니다. 행당 16바이트라면 다음 줄은 <code className={codeCls}>00000010</code>(10진수 16), 그다음은 <code className={codeCls}>00000020</code>(32)이 됩니다. 특정 바이트의 위치는 줄의 오프셋에 열 순서(0부터)를 더해 구합니다.</li>
          <li><strong>Hexadecimal 열</strong>: 각 바이트 값을 00~FF로 표시합니다. 값이 <code className={codeCls}>00</code>인 바이트는 회색으로 흐리게 보여서, 빈 영역이나 패딩 구간을 쉽게 구분할 수 있습니다.</li>
          <li><strong>ASCII 열</strong>: 출력 가능한 문자 범위(0x20~0x7E)의 바이트만 해당 문자로 보여주고, 나머지는 점(.)으로 표시합니다. 위 예시에서 <code className={codeCls}>89</code>나 <code className={codeCls}>0D 0A</code> 같은 바이트가 점으로 바뀐 이유입니다. 파일 안에 숨은 문자열, 청크 이름, 버전 정보 등을 찾을 때 이 열을 먼저 훑으면 빠릅니다.</li>
          <li><strong>여러 바이트로 된 숫자</strong>: 2바이트, 4바이트 정수는 포맷마다 바이트 순서(엔디언)가 다릅니다. PNG는 큰 자리부터 저장하는 빅 엔디언이라 <code className={codeCls}>00 00 00 0D</code>가 13이고, Windows의 많은 포맷은 리틀 엔디언이라 반대 순서로 읽어야 합니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📋 주요 파일 시그니처 (매직 넘버)</h2>
        <p className="text-sm leading-relaxed mb-3">
          대부분의 바이너리 포맷은 파일 맨 앞에 자신을 식별하는 고정 바이트 패턴을 둡니다. 예를 들어 PNG는 8바이트 <code className={codeCls}>89 50 4E 47 0D 0A 1A 0A</code>로 시작하며, 이 값이 어긋나면 이미지 뷰어가 파일을 열지 못합니다. 오프셋 00000000 줄의 앞부분을 아래 표와 비교해 보세요.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className={thCls}>형식</th>
                <th className={thCls}>시작 바이트 (HEX)</th>
                <th className={thCls}>ASCII 열</th>
                <th className={thCls}>비고</th>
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
          MP4/MOV처럼 시그니처가 0번이 아닌 4번 오프셋(<code className={codeCls}>66 74 79 70</code>, ftyp)에서 시작하는 포맷도 있고, 일반 텍스트 파일처럼 시그니처가 아예 없는 형식도 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🛠️ 이런 상황에서 써먹기 좋다</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc pl-5">
          <li><strong>잘못된 확장자 파악</strong>: &quot;photo.jpg&quot;가 사실은 ZIP일 수 있습니다. 첫 4바이트가 <code className={codeCls}>50 4B 03 04</code>면 ZIP, <code className={codeCls}>89 50 4E 47</code>이면 PNG입니다.</li>
          <li><strong>BOM 확인</strong>: <strong>UTF-8 BOM</strong>(<code className={codeCls}>EF BB BF</code>)이나 <strong>UTF-16 BOM</strong>(<code className={codeCls}>FF FE</code>)을 달고 있는지 파악해 인코딩 오류 원인을 추적합니다. CSV 첫 열 이름이 이상하게 깨질 때 자주 원인이 됩니다.</li>
          <li><strong>줄바꿈 방식 확인</strong>: 텍스트 파일에서 <code className={codeCls}>0D 0A</code>(CRLF, Windows)와 <code className={codeCls}>0A</code>(LF, 리눅스/맥)가 섞여 있는지 직접 볼 수 있습니다.</li>
          <li><strong>EXIF/메타데이터 위치 추정</strong>: JPEG의 <code className={codeCls}>FF E1</code> 마커, PNG의 <code className={codeCls}>tEXt</code>·<code className={codeCls}>eXIf</code> 청크 위치를 눈으로 확인합니다.</li>
          <li><strong>망가진 파일 응급조치</strong>: 헤더 일부 손상으로 열리지 않는 PDF, ZIP 등을 <strong>정상 파일과 비교</strong>하면서 어느 위치가 다른지 찾을 때 유용합니다. 파일 끝이 0으로만 채워져 있다면 다운로드가 중간에 끊겼을 가능성도 있습니다.</li>
          <li><strong>CTF/리버스 엔지니어링 입문</strong>: ELF(<code className={codeCls}>7F 45 4C 46</code>), Mach-O, PE 헤더의 기본 구조 학습에도 자주 등장합니다.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
        <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 알아두면 좋은 점</p>
        <p className="text-blue-800 dark:text-blue-300">파일은 <strong>서버로 전송되지 않습니다.</strong> 브라우저의 <strong>FileReader API</strong>가 ArrayBuffer로 메모리에 올린 뒤 같은 페이지 안에서만 동작하므로, 외부 업로드가 금지된 환경에서도 안전합니다.</p>
      </div>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          { question: '파일 내용을 수정할 수도 있나요?', answer: '아니요. 이 도구는 보기 전용입니다. 바이트 값을 확인하고 위치를 찾는 데 쓰고, 실제 패치가 필요하면 HxD 같은 헥스 에디터에서 찾아둔 오프셋으로 이동해 수정하면 됩니다.' },
          { question: '한글이 들어간 텍스트 파일은 ASCII 열에 어떻게 보이나요?', answer: 'UTF-8 한글은 글자당 3바이트이고 각 바이트가 0x80 이상이라 ASCII 열에서는 점(.)으로 표시됩니다. 대신 헥스 열에서 EA~ED로 시작하는 3바이트 묶음이 반복되는 것으로 한글 구간임을 짐작할 수 있습니다.' },
          { question: '파일이 서버로 전송되나요?', answer: '전송되지 않습니다. 브라우저의 FileReader API가 파일을 ArrayBuffer로 메모리에 올린 뒤, 표시 로직이 같은 페이지 안에서만 동작합니다. 회사 보안 정책상 외부 업로드가 금지된 환경에서도 안전하게 사용할 수 있습니다.' },
          { question: '대용량 파일도 열 수 있나요?', answer: '전체 파일을 메모리에 적재하기 때문에 수백 MB 이상이면 브라우저 메모리 사용량이 급격히 올라 응답이 느려질 수 있습니다. 1KB 단위 페이지네이션으로 탐색 효율은 유지되지만, 실무에서 수 GB 덤프를 분석할 때는 데스크톱 전용 도구(010 Editor, HxD 등)를 함께 활용하는 편이 안전합니다.' },
        ]}
      />
    </div>
  );
}
