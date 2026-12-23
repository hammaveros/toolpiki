'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

type OutputFormat = 'decimal' | 'hex' | 'binary';

export function AsciiConverter() {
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
      return '변환 오류: 올바른 형식이 아닙니다.';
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
          텍스트 → ASCII
        </Button>
        <Button
          variant={mode === 'ascii-to-text' ? 'primary' : 'secondary'}
          onClick={() => setMode('ascii-to-text')}
        >
          ASCII → 텍스트
        </Button>
      </div>

      <div className="flex gap-2 flex-wrap">
        <label className="text-sm text-gray-600 dark:text-gray-400 self-center">출력 형식:</label>
        <Button
          variant={format === 'decimal' ? 'primary' : 'secondary'}
          onClick={() => setFormat('decimal')}
          size="sm"
        >
          10진수
        </Button>
        <Button
          variant={format === 'hex' ? 'primary' : 'secondary'}
          onClick={() => setFormat('hex')}
          size="sm"
        >
          16진수
        </Button>
        <Button
          variant={format === 'binary' ? 'primary' : 'secondary'}
          onClick={() => setFormat('binary')}
          size="sm"
        >
          2진수
        </Button>
      </div>

      <Textarea
        label={mode === 'text-to-ascii' ? '텍스트' : 'ASCII 코드'}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={placeholders[mode][format]}
        rows={5}
      />

      <div className="flex gap-2">
        <Button onClick={handleConvert}>변환</Button>
        <Button variant="secondary" onClick={handleSwap}>
          ↔ 모드 전환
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
          주요 ASCII 코드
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
    { ch: 'NUL', dec: 0, hex: '0x00', bin: '00000000', note: '널 문자, C 문자열의 끝 표시' },
    { ch: 'TAB', dec: 9, hex: '0x09', bin: '00001001', note: '수평 탭 (\\t)' },
    { ch: 'LF', dec: 10, hex: '0x0A', bin: '00001010', note: '줄바꿈 (\\n), 리눅스·macOS 줄 끝' },
    { ch: 'CR', dec: 13, hex: '0x0D', bin: '00001101', note: '복귀 (\\r), 윈도우는 CR+LF로 줄 끝' },
    { ch: 'ESC', dec: 27, hex: '0x1B', bin: '00011011', note: '터미널 색상·커서 제어 시퀀스의 시작' },
    { ch: '공백', dec: 32, hex: '0x20', bin: '00100000', note: '출력 가능 문자의 첫 번째' },
    { ch: '0', dec: 48, hex: '0x30', bin: '00110000', note: '숫자 0~9는 48~57에 연속 배치' },
    { ch: '@', dec: 64, hex: '0x40', bin: '01000000', note: '대문자 A 바로 앞' },
    { ch: 'A', dec: 65, hex: '0x41', bin: '01000001', note: '대문자 A~Z는 65~90' },
    { ch: 'a', dec: 97, hex: '0x61', bin: '01100001', note: '소문자 a~z는 97~122' },
    { ch: '~', dec: 126, hex: '0x7E', bin: '01111110', note: '출력 가능 문자의 마지막' },
    { ch: 'DEL', dec: 127, hex: '0x7F', bin: '01111111', note: '삭제 제어 문자, 7비트 최댓값' },
  ];

  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">💻 ASCII 변환기란?</h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">ASCII는 0~127 사이 정수에 영문 알파벳·숫자·기호를 매핑한 7비트 문자 코드입니다.</strong>{' '}
          <strong>1963년 ANSI X3.4 위원회가 표준화</strong>한 가장 오래된 텍스트 인코딩 중 하나로, 전신용 텔레타이프에서 출발한 만큼 0~31에 제어 코드가 들어 있어 지금도 <code className={codeCls}>\n</code>(LF, 10), <code className={codeCls}>\r</code>(CR, 13), <code className={codeCls}>\t</code>(TAB, 9) 같은 형태로 그 흔적이 남아 있습니다.
          이 도구는 문자열을 <strong>10진수, 16진수, 2진수 세 가지 표기</strong>로 보여주거나, 반대로 코드 시퀀스를 다시 텍스트로 복원합니다.
          모든 변환은 브라우저 안에서 처리되므로 입력한 텍스트가 서버로 전송되지 않습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🛠️ 사용 방법</h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal pl-5">
          <li><strong>변환 방향 선택</strong>: 글자를 코드로 바꾸려면 &apos;텍스트 → ASCII&apos;, 코드를 글자로 되돌리려면 &apos;ASCII → 텍스트&apos;를 누릅니다.</li>
          <li><strong>출력 형식 선택</strong>: 10진수, 16진수, 2진수 중 하나를 고릅니다. 코드를 텍스트로 복원할 때는 입력한 코드와 같은 형식을 선택해야 올바르게 읽힙니다.</li>
          <li><strong>입력 후 변환</strong>: 내용을 입력하고 &apos;변환&apos; 버튼을 누르면 결과 칸에 값이 나타나고, 복사 버튼으로 바로 가져갈 수 있습니다.</li>
          <li><strong>모드 전환으로 검증</strong>: &apos;↔ 모드 전환&apos;을 누르면 방금 나온 결과가 입력 칸으로 옮겨지고 방향이 반대로 바뀝니다. 한 번 더 변환해서 원문이 그대로 돌아오는지 확인할 수 있습니다.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          출력 형식은 다음과 같습니다. 예를 들어 <code className={codeCls}>Hello</code>는 10진수로 <code className={codeCls}>72 101 108 108 111</code>, 16진수로 <code className={codeCls}>0x48 0x65 0x6C 0x6C 0x6F</code>, 2진수로 <code className={codeCls}>01001000 01100101 …</code>처럼 8자리로 맞춰 표시됩니다.
          코드를 입력할 때는 값 사이를 공백이나 줄바꿈으로 구분하세요. 16진수는 <code className={codeCls}>0x</code> 접두사를 붙여도 되고 생략해도 됩니다. 쉼표로 구분하면 첫 숫자만 읽히는 등 결과가 틀어질 수 있으니 주의하세요.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📊 ASCII 코드 구조</h2>
        <p className="text-sm leading-relaxed mb-3">
          ASCII 128자는 크게 <strong>제어 문자 33개</strong>(0~31과 127)와 <strong>출력 가능 문자 95개</strong>(32~126)로 나뉩니다.
          제어 문자는 화면에 글자로 보이지 않고 줄바꿈, 탭, 종료 신호처럼 장치에 동작을 지시하는 용도이며, 출력 가능 문자는 공백·숫자·알파벳·문장부호처럼 눈에 보이는 문자입니다.
          7비트이므로 가장 큰 값은 2진수 1111111, 즉 127입니다.
        </p>
        <div className="text-sm space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded"><strong>0-31</strong>: 제어 문자 (줄바꿈, 탭 등)</div>
            <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded"><strong>32-47</strong>: 특수문자 (공백, !, &quot;, # 등)</div>
            <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded"><strong>48-57</strong>: 숫자 (0-9)</div>
            <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded"><strong>65-90</strong>: 대문자 (A-Z)</div>
            <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded"><strong>97-122</strong>: 소문자 (a-z)</div>
            <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded"><strong>127</strong>: DEL (삭제 제어문자)</div>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            나머지 구간(58~64, 91~96, 123~126)에는 <code className={codeCls}>:</code> <code className={codeCls}>@</code> <code className={codeCls}>[</code> <code className={codeCls}>_</code> <code className={codeCls}>{'{'}</code> <code className={codeCls}>~</code> 같은 기호가 들어 있습니다.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📋 자주 쓰는 ASCII 코드표</h2>
        <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className={thCls}>문자</th>
                <th className={thCls}>10진수</th>
                <th className={thCls}>16진수</th>
                <th className={thCls}>2진수</th>
                <th className={thCls}>설명</th>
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
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🧠 외워두면 편한 ASCII 트릭</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc pl-5">
          <li><strong>대소문자 변환은 32 차이</strong>: &apos;A&apos;(65)와 &apos;a&apos;(97)의 거리는 32. 비트 단위로는 6번째 비트만 다르므로 <code className={codeCls}>code ^ 0x20</code> 한 줄로 대소문자를 뒤집을 수 있습니다.</li>
          <li><strong>숫자 문자를 정수로</strong>: <code className={codeCls}>&apos;9&apos; - &apos;0&apos; = 9</code>처럼 ASCII 코드 차이로 자릿수를 뽑아냅니다. <strong>atoi 구현의 핵심 트릭</strong>입니다.</li>
          <li><strong>알파벳인지 검사</strong>: 65~90 또는 97~122 범위 검사로 한 줄에 끝납니다. <strong>정규식보다 훨씬 빠르고</strong>, 임베디드 환경에서 자주 보입니다.</li>
          <li><strong>HTTP 헤더 파싱</strong>: <code className={codeCls}>:</code>(58), 공백(32), <code className={codeCls}>\r\n</code>(13, 10) 같은 구분자가 모두 ASCII이므로 <strong>바이트 단위 파서</strong>가 가능합니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🌐 ASCII와 유니코드, UTF-8의 관계</h2>
        <p className="text-sm leading-relaxed">
          <strong>유니코드의 첫 128자(U+0000~U+007F)는 ASCII와 그대로 같습니다.</strong> 그리고 UTF-8은 이 구간의 문자를 맨 앞 비트가 0인 1바이트로 저장하기 때문에, ASCII만으로 된 파일은 그 자체로 올바른 UTF-8 파일이기도 합니다.
          영문만 다룬다면 두 방식의 차이를 거의 느끼지 않는 이유입니다.
        </p>
        <p className="text-sm leading-relaxed mt-2">
          반면 128 이상의 문자는 UTF-8에서 2~4바이트로 저장되고, 각 바이트가 모두 0x80 이상이라 ASCII 문자와 섞여도 헷갈리지 않습니다. 한글 음절은 UTF-8에서 한 글자당 3바이트를 차지합니다.
          흔히 말하는 &apos;확장 ASCII&apos;(128~255)는 ASCII 표준이 아니라 ISO 8859-1, Windows-1252 같은 별도 코드 페이지이며, 같은 값이라도 코드 페이지마다 다른 문자를 뜻합니다.
          참고로 이 도구는 자바스크립트가 제공하는 문자 코드 값을 그대로 보여주기 때문에, ASCII 범위를 벗어난 문자는 UTF-8 바이트가 아니라 UTF-16 코드 단위 값으로 표시됩니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔍 이럴 때 유용합니다</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc pl-5">
          <li><strong>보이지 않는 문자 찾기</strong>: 문자열 비교가 자꾸 실패한다면 코드로 바꿔 보세요. 줄 끝의 13(CR), 탭(9)과 공백(32)의 혼용, 웹에서 복사할 때 딸려 오는 줄바꿈 없는 공백(160)이나 폭 없는 공백(8203)이 숫자로 드러납니다.</li>
          <li><strong>따옴표 문제 확인</strong>: 문서 편집기에서 복사한 따옴표는 ASCII의 39(&apos;)나 34(&quot;)가 아니라 8217, 8220 같은 둥근 따옴표인 경우가 많고, 코드나 설정 파일에 붙여 넣으면 오류의 원인이 됩니다.</li>
          <li><strong>컴퓨터 과목 공부</strong>: 문자 인코딩, 진법 변환, 비트 연산을 배울 때 글자 하나가 어떤 수로 저장되는지 직접 확인하며 익힐 수 있습니다.</li>
          <li><strong>퍼즐·암호 풀이</strong>: 2진수나 16진수로 적힌 메시지를 텍스트로 되돌려 읽을 수 있어 방탈출 문제나 CTF 입문 문제를 풀 때 편리합니다.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          { question: 'ASCII와 유니코드의 차이는?', answer: 'ASCII는 128개의 문자만 다루는 7비트 표인 반면, 유니코드는 15만 자 이상을 포괄하는 거대한 카탈로그입니다. ASCII는 영문 알파벳과 숫자, 기본 기호만 담고 있어 한글·한자·이모지는 유니코드가 있어야 표현할 수 있습니다.' },
          { question: '한글도 ASCII로 변환할 수 있나요?', answer: '엄밀히 말해 불가능합니다. ASCII 범위(0~127) 안에 한글이 없기 때문이며, 이 도구로 한글을 입력하면 자바스크립트 내부의 UTF-16 코드 유닛 값(예: "가" → 44032)이 출력됩니다. 한글에 맞는 표현이 필요하면 사이드바의 유니코드 변환기를 사용하세요.' },
          { question: '10진수·16진수·2진수, 어느 걸 써야 하나요?', answer: '사람이 읽기엔 10진수가 가장 자연스럽고, 메모리 덤프나 네트워크 패킷 분석에는 16진수가 표준입니다. 2진수는 비트 마스크나 권한 플래그처럼 비트 단위 의미를 강조해야 할 때 가독성이 좋습니다.' },
          { question: '입력창에서 엔터를 쳤는데 13이 아니라 10이 나와요.', answer: '브라우저의 텍스트 입력창은 줄바꿈을 LF(10) 하나로 통일해서 다루기 때문입니다. 윈도우 메모장 파일처럼 CR+LF(13 10)로 저장된 텍스트라도 입력창에 붙여 넣는 순간 10으로 바뀌어 표시됩니다.' },
          { question: '이모지를 넣으면 왜 숫자가 두 개씩 나오나요?', answer: '이모지처럼 U+FFFF를 넘는 문자는 자바스크립트 내부에서 두 개의 UTF-16 코드 단위(서로게이트 쌍)로 저장되고, 이 도구는 코드 단위마다 값을 하나씩 보여주기 때문입니다. 예를 들어 😀는 55357 56832로 표시됩니다.' },
        ]}
      />
    </div>
  );
}
