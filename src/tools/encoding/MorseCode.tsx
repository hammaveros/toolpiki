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

export function MorseCode() {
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
    if (isPlaying) return; // 이미 재생 중이면 무시

    const morseOutput = mode === 'encode' ? textToMorse(input) : input;
    if (!morseOutput.trim()) return;

    setIsPlaying(true);
    const audioContext = new AudioContext();
    const gainNode = audioContext.createGain();
    gainNode.gain.value = 0.5; // 볼륨 50%로 감소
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

    // 재생 완료 후 상태 초기화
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
          텍스트 → 모스부호
        </Button>
        <Button
          variant={mode === 'decode' ? 'primary' : 'secondary'}
          onClick={() => setMode('decode')}
        >
          모스부호 → 텍스트
        </Button>
      </div>

      <Textarea
        label={mode === 'encode' ? '텍스트' : '모스부호'}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={mode === 'encode' ? 'HELLO WORLD' : '.... . .-.. .-.. --- / .-- --- .-. .-.. -..'}
        rows={5}
      />

      <div className="flex gap-2 flex-wrap">
        <Button onClick={handleConvert}>변환</Button>
        <Button variant="secondary" onClick={handleSwap}>
          ↔ 모드 전환
        </Button>
        <Button variant="secondary" onClick={playMorse} disabled={isPlaying}>
          {isPlaying ? '재생 중...' : '▶ 소리 재생'}
        </Button>
        <Button variant="secondary" onClick={() => { setInput(''); setOutput(''); }}>
          초기화
        </Button>
      </div>

      {output && (
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              결과
            </label>
            <CopyButton text={output} />
          </div>
          <Textarea value={output} readOnly rows={5} className="font-mono" />
        </div>
      )}

      <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          모스부호 규칙
        </h3>
        <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
          <li>• 점(.) = 짧은 신호 (dit)</li>
          <li>• 대시(-) = 긴 신호 (dah), 점의 3배 길이</li>
          <li>• 문자 사이 = 공백 1개</li>
          <li>• 단어 사이 = 슬래시(/) 또는 공백 7개</li>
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
