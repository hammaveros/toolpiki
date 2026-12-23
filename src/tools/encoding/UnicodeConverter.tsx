'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

type ConversionMode = 'text-to-unicode' | 'unicode-to-text' | 'text-to-utf8' | 'utf8-to-text';

export function UnicodeConverter() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState<ConversionMode>('text-to-unicode');

  const textToUnicode = (text: string): string => {
    return text
      .split('')
      .map((char) => '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0'))
      .join('');
  };

  const unicodeToText = (unicode: string): string => {
    try {
      return unicode.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) =>
        String.fromCharCode(parseInt(hex, 16))
      );
    } catch {
      return '변환 오류: 올바른 유니코드 형식이 아닙니다.';
    }
  };

  const textToUtf8 = (text: string): string => {
    const encoder = new TextEncoder();
    const bytes = encoder.encode(text);
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
      .join(' ');
  };

  const utf8ToText = (hex: string): string => {
    try {
      const bytes = hex
        .trim()
        .split(/\s+/)
        .map((h) => parseInt(h, 16));
      const decoder = new TextDecoder();
      return decoder.decode(new Uint8Array(bytes));
    } catch {
      return '변환 오류: 올바른 UTF-8 형식이 아닙니다.';
    }
  };

  const handleConvert = () => {
    switch (mode) {
      case 'text-to-unicode':
        setOutput(textToUnicode(input));
        break;
      case 'unicode-to-text':
        setOutput(unicodeToText(input));
        break;
      case 'text-to-utf8':
        setOutput(textToUtf8(input));
        break;
      case 'utf8-to-text':
        setOutput(utf8ToText(input));
        break;
    }
  };

  const modeLabels: Record<ConversionMode, { input: string; output: string; placeholder: string }> = {
    'text-to-unicode': {
      input: '텍스트',
      output: 'Unicode',
      placeholder: '안녕하세요',
    },
    'unicode-to-text': {
      input: 'Unicode',
      output: '텍스트',
      placeholder: '\\uc548\\ub155\\ud558\\uc138\\uc694',
    },
    'text-to-utf8': {
      input: '텍스트',
      output: 'UTF-8 (HEX)',
      placeholder: '안녕하세요',
    },
    'utf8-to-text': {
      input: 'UTF-8 (HEX)',
      output: '텍스트',
      placeholder: 'EC 95 88 EB 85 95',
    },
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <Button
          variant={mode === 'text-to-unicode' ? 'primary' : 'secondary'}
          onClick={() => setMode('text-to-unicode')}
          size="sm"
        >
          텍스트 → Unicode
        </Button>
        <Button
          variant={mode === 'unicode-to-text' ? 'primary' : 'secondary'}
          onClick={() => setMode('unicode-to-text')}
          size="sm"
        >
          Unicode → 텍스트
        </Button>
        <Button
          variant={mode === 'text-to-utf8' ? 'primary' : 'secondary'}
          onClick={() => setMode('text-to-utf8')}
          size="sm"
        >
          텍스트 → UTF-8
        </Button>
        <Button
          variant={mode === 'utf8-to-text' ? 'primary' : 'secondary'}
          onClick={() => setMode('utf8-to-text')}
          size="sm"
        >
          UTF-8 → 텍스트
        </Button>
      </div>

      <Textarea
        label={modeLabels[mode].input}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={modeLabels[mode].placeholder}
        rows={5}
      />

      <div className="flex gap-2">
        <Button onClick={handleConvert}>변환</Button>
        <Button variant="secondary" onClick={() => { setInput(''); setOutput(''); }}>
          초기화
        </Button>
      </div>

      {output && (
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {modeLabels[mode].output}
            </label>
            <CopyButton text={output} />
          </div>
          <Textarea value={output} readOnly rows={5} />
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
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🌐 유니코드 변환기란?</h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">유니코드는 모든 문자에 고유 번호(코드 포인트)를 부여하는 표준입니다.</strong>{' '}
          1991년 1.0 발표 이후 꾸준히 확장되어 <strong>2024년 기준 15만 자 이상</strong>의 문자에 U+XXXX 형식의 번호가 매겨져 있습니다.
          이 도구는 그 번호를 두 가지 형태로 보여줍니다: JavaScript와 JSON에서 사용하는 <strong><code className={codeCls}>\uXXXX</code> 이스케이프 표기</strong>, 그리고 실제 파일이나 네트워크에 흘러가는 <strong>UTF-8 바이트(HEX)</strong>입니다.
          한글 &quot;가&quot;를 예로 들면 코드 포인트는 <strong>U+AC00</strong>, UTF-8 바이트로는 <code className={codeCls}>EA B0 80</code>입니다.
          변환은 모두 브라우저 안에서 처리되므로 입력한 텍스트가 별도 서버로 전송되지 않습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🧭 사용 방법</h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside text-gray-600 dark:text-gray-400">
          <li>상단 버튼에서 변환 방향을 고릅니다. <strong className="text-gray-900 dark:text-white">텍스트 → Unicode, Unicode → 텍스트, 텍스트 → UTF-8, UTF-8 → 텍스트</strong> 네 가지 모드가 있습니다.</li>
          <li>입력창에 변환할 내용을 붙여넣습니다. 입력창의 회색 예시 문구가 각 모드에서 기대하는 형식입니다.</li>
          <li><strong className="text-gray-900 dark:text-white">변환</strong> 버튼을 누르면 아래에 결과가 나타납니다.</li>
          <li>결과 옆 복사 버튼으로 클립보드에 복사하고, 다른 내용을 변환하려면 <strong className="text-gray-900 dark:text-white">초기화</strong>로 입력과 결과를 비웁니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📋 변환 모드 안내</h2>
        <div className="text-sm space-y-2">
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">텍스트 → Unicode (\uXXXX)</h3>
            <p>각 문자를 \u + 4자리 16진수(소문자)로 변환합니다. JavaScript, JSON에서 사용합니다. 예: &quot;가&quot; → \uac00. 영문, 공백, 줄바꿈도 모두 변환 대상입니다.</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Unicode → 텍스트</h3>
            <p>입력 중 \uXXXX 패턴만 찾아 문자로 바꾸고, 패턴이 아닌 부분은 그대로 둡니다. 그래서 <code className={codeCls}>{'{"name":"\\uac00"}'}</code>처럼 이스케이프가 섞인 JSON 문자열을 넣어도 해당 부분만 복원됩니다.</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">텍스트 → UTF-8 (HEX)</h3>
            <p>텍스트를 UTF-8로 인코딩한 바이트 값을 대문자 16진수로, 바이트마다 공백을 넣어 표시합니다. 네트워크 디버깅에 유용합니다. 예: &quot;가&quot; → EA B0 80</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">UTF-8 (HEX) → 텍스트</h3>
            <p>공백으로 구분된 16진수 바이트를 UTF-8로 해석해 문자열로 되돌립니다. 대소문자는 구분하지 않습니다. 예: EC 95 88 EB 85 95 → &quot;안녕&quot;</p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔢 문자별 표기 비교</h2>
        <p className="text-sm leading-relaxed mb-3">
          같은 문자라도 표기 방식에 따라 모양과 길이가 달라집니다. 아래는 이 도구로 변환했을 때 나오는 값입니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-3 py-2 text-left border-b border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">문자</th>
                <th className="px-3 py-2 text-left border-b border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">코드 포인트</th>
                <th className="px-3 py-2 text-left border-b border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">\uXXXX</th>
                <th className="px-3 py-2 text-left border-b border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">UTF-8 (HEX)</th>
                <th className="px-3 py-2 text-left border-b border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">바이트 수</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs">
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="px-3 py-2">A</td><td className="px-3 py-2">U+0041</td><td className="px-3 py-2">\u0041</td><td className="px-3 py-2">41</td><td className="px-3 py-2">1</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="px-3 py-2">é</td><td className="px-3 py-2">U+00E9</td><td className="px-3 py-2">\u00e9</td><td className="px-3 py-2">C3 A9</td><td className="px-3 py-2">2</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="px-3 py-2">가</td><td className="px-3 py-2">U+AC00</td><td className="px-3 py-2">\uac00</td><td className="px-3 py-2">EA B0 80</td><td className="px-3 py-2">3</td>
              </tr>
              <tr>
                <td className="px-3 py-2">😀</td><td className="px-3 py-2">U+1F600</td><td className="px-3 py-2">\ud83d\ude00</td><td className="px-3 py-2">F0 9F 98 80</td><td className="px-3 py-2">4</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          이모지처럼 U+FFFF를 넘는 문자는 \uXXXX 두 개(서러게이트 페어)로 출력됩니다. 이 두 개를 그대로 Unicode → 텍스트에 넣으면 원래 이모지로 복원됩니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🛠️ 이럴 때 쓰면 편해요</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li><strong className="text-gray-900 dark:text-white">API 응답 확인</strong> — 서버가 한글을 \uXXXX로 이스케이프해 내려준 JSON을 사람이 읽을 수 있는 글자로 바꿔 볼 때</li>
          <li><strong className="text-gray-900 dark:text-white">소스 코드에 특수 문자 넣기</strong> — 파일 인코딩이 확실하지 않은 환경에서 한글·기호를 이스케이프 형태로 안전하게 적어둘 때</li>
          <li><strong className="text-gray-900 dark:text-white">보이지 않는 문자 찾기</strong> — 복붙한 문자열에 섞인 제로폭 공백(\u200b)이나 BOM(\ufeff)을 확인할 때</li>
          <li><strong className="text-gray-900 dark:text-white">바이트 단위 디버깅</strong> — 패킷 덤프, 로그, hex 뷰어에서 본 바이트열이 어떤 글자인지 확인하거나, 글자 수 대비 실제 바이트 크기를 비교할 때</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">💡 자주 깨지는 상황과 해결법</h2>
        <ul className="text-sm space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li><strong className="text-gray-900 dark:text-white">한글이 &quot;ê°€&quot; 비슷한 글자로 보임</strong> — UTF-8 바이트가 Latin-1로 잘못 해석되는 경우. <strong>DB 컬럼 캐릭터셋, HTTP Content-Type charset, 파일 BOM</strong> 셋 중 하나가 어긋났을 가능성이 큽니다.</li>
          <li><strong className="text-gray-900 dark:text-white">물음표(?)나 □로 보임</strong> — 폰트 문제가 아니라 <strong>인코딩 변환 중 손실</strong>됐을 가능성이 높습니다.</li>
          <li><strong className="text-gray-900 dark:text-white">이모지 처리</strong> — BMP(U+0000~U+FFFF) 밖의 문자는 <code className={codeCls}>\uXXXX</code> 한 번으로 표현할 수 없고 <strong>서러게이트 페어</strong>로 분리되거나 <code className={codeCls}>\u&#123;1F600&#125;</code> 형식(ES6+)으로 적어야 합니다.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
        <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 알아두면 좋은 점</p>
        <p className="text-blue-800 dark:text-blue-300"><strong>유니코드와 UTF-8은 다른 개념</strong>입니다. 유니코드는 &quot;번호표&quot;, UTF-8은 &quot;그 번호를 바이트로 저장하는 방법&quot;. UTF-8은 ASCII와 호환되며 영어 1바이트, 한글 3바이트, 이모지 4바이트로 가변 길이입니다.</p>
      </div>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚠️ 사용 시 주의사항</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li>Unicode → 텍스트는 정확히 <strong className="text-gray-900 dark:text-white">\u 뒤 4자리 16진수</strong>만 인식합니다. <code className={codeCls}>\u&#123;1F600&#125;</code>, <code className={codeCls}>U+AC00</code>, <code className={codeCls}>&amp;#44032;</code> 같은 다른 표기는 변환되지 않고 그대로 남습니다.</li>
          <li>UTF-8 → 텍스트에서는 <strong className="text-gray-900 dark:text-white">바이트마다 공백</strong>을 넣어야 합니다. <code className={codeCls}>EAB080</code>처럼 붙여 쓰면 하나의 값으로 읽혀 결과가 달라집니다.</li>
          <li>입력이 UTF-8 규칙에 맞지 않는 바이트열이면 해당 위치에 대체 문자 �(U+FFFD)가 나타납니다. 이 도구는 UTF-8만 다루므로 EUC-KR, CP949 바이트는 올바르게 해석되지 않습니다.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          { question: '유니코드와 UTF-8의 차이는?', answer: '유니코드는 어떤 문자에 어떤 번호를 줄지 정한 문자 집합이고, UTF-8은 그 번호를 바이트로 저장하는 방법 중 하나입니다. UTF-8은 ASCII와 호환되며 영어 1바이트, 한글 3바이트, 이모지 4바이트로 가변 길이입니다. 웹 표준이 사실상 UTF-8로 통일되어 있습니다.' },
          { question: '\\uXXXX는 어디서 사용하나요?', answer: 'JavaScript 소스 코드 안의 문자열, JSON 파일에서 비ASCII 문자를 안전하게 표현할 때 사용합니다. 예전 환경에서 UTF-8 파일 인코딩이 보장되지 않을 때 특히 유용하며, 외부 시스템과 파일을 주고받을 때 깨짐 방지용으로도 쓰입니다.' },
          { question: '한글은 몇 바이트인가요?', answer: '코드 포인트는 U+AC00~U+D7A3 영역에 있는 11,172자이며 UTF-8 인코딩 시 한 글자당 3바이트, UTF-16 인코딩 시 2바이트입니다. 옛한글 자모(U+1100~)나 호환 자모(U+3130~)는 별도 영역에 있어 합성 방식에 따라 바이트 수가 달라질 수 있습니다.' },
          { question: 'EUC-KR로 저장된 한글 바이트도 변환할 수 있나요?', answer: '아니요. 이 도구의 바이트 변환은 UTF-8 전용입니다. EUC-KR(CP949)에서 한글은 2바이트로 저장되는 등 바이트 구성이 달라서, 그대로 넣으면 깨진 문자가 나옵니다. 먼저 해당 데이터를 UTF-8로 변환한 뒤 사용하세요.' },
          { question: '보기에는 같은 글자인데 변환 결과가 다르게 나와요.', answer: '유니코드는 같은 모양의 글자를 여러 방식으로 표현할 수 있습니다. 예를 들어 완성형 한글 "가"(\\uac00)와 자모를 조합한 "ᄀ+ᅡ"(\\u1100\\u1161)는 화면에는 같게 보여도 코드가 다릅니다. macOS에서 만든 파일명이 이런 조합형으로 저장되는 경우가 있어 검색이나 비교가 실패하기도 합니다.' },
        ]}
      />
    </div>
  );
}
