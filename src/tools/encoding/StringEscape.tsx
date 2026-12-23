'use client';

import { useState, useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

type EscapeType = 'json' | 'javascript' | 'html' | 'url' | 'regex' | 'sql';

const escapeTypes: { value: EscapeType; label: string }[] = [
  { value: 'json', label: 'JSON' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'html', label: 'HTML' },
  { value: 'url', label: 'URL' },
  { value: 'regex', label: 'Regex' },
  { value: 'sql', label: 'SQL' },
];

export function StringEscape() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [escapeType, setEscapeType] = useState<EscapeType>('json');
  const [mode, setMode] = useState<'escape' | 'unescape'>('escape');
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const escapeString = (text: string, type: EscapeType): string => {
    switch (type) {
      case 'json':
        return text
          .replace(/\\/g, '\\\\')
          .replace(/"/g, '\\"')
          .replace(/\n/g, '\\n')
          .replace(/\r/g, '\\r')
          .replace(/\t/g, '\\t');
      case 'javascript':
        return text
          .replace(/\\/g, '\\\\')
          .replace(/'/g, "\\'")
          .replace(/"/g, '\\"')
          .replace(/\n/g, '\\n')
          .replace(/\r/g, '\\r')
          .replace(/\t/g, '\\t')
          .replace(/\0/g, '\\0');
      case 'html':
        return text
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      case 'url':
        return encodeURIComponent(text);
      case 'regex':
        return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      case 'sql':
        return text.replace(/'/g, "''");
      default:
        return text;
    }
  };

  const unescapeString = (text: string, type: EscapeType): string => {
    switch (type) {
      case 'json':
      case 'javascript':
        return text
          .replace(/\\n/g, '\n')
          .replace(/\\r/g, '\r')
          .replace(/\\t/g, '\t')
          .replace(/\\"/g, '"')
          .replace(/\\'/g, "'")
          .replace(/\\0/g, '\0')
          .replace(/\\\\/g, '\\');
      case 'html':
        const textarea = document.createElement('textarea');
        textarea.innerHTML = text;
        return textarea.value;
      case 'url':
        try {
          return decodeURIComponent(text);
        } catch {
          return text;
        }
      case 'regex':
        return text.replace(/\\([.*+?^${}()|[\]\\])/g, '$1');
      case 'sql':
        return text.replace(/''/g, "'");
      default:
        return text;
    }
  };

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      if (!input.trim()) {
        setOutput('');
        return;
      }
      if (mode === 'escape') {
        setOutput(escapeString(input, escapeType));
      } else {
        setOutput(unescapeString(input, escapeType));
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [input, escapeType, mode]);

  const handleSwap = () => {
    setInput(output);
    setOutput('');
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <Button
          variant={mode === 'escape' ? 'primary' : 'secondary'}
          onClick={() => setMode('escape')}
        >
          이스케이프
        </Button>
        <Button
          variant={mode === 'unescape' ? 'primary' : 'secondary'}
          onClick={() => setMode('unescape')}
        >
          언이스케이프
        </Button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {escapeTypes.map((type) => (
          <Button
            key={type.value}
            variant={escapeType === type.value ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setEscapeType(type.value)}
          >
            {type.label}
          </Button>
        ))}
      </div>

      <Textarea
        label={mode === 'escape' ? '원본 문자열' : '이스케이프된 문자열'}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="변환할 문자열을 입력하세요..."
        rows={6}
        className="font-mono"
      />

      <div className="flex gap-2">
        <Button variant="secondary" onClick={handleSwap} disabled={!output}>
          ↕ 결과를 입력으로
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
          <Textarea
            value={output}
            readOnly
            rows={6}
            className="font-mono bg-gray-50 dark:bg-gray-800/50"
          />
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
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔤 문자열 이스케이프란?</h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">이스케이프는 특수 의미를 가진 문자를 &quot;진짜 그 문자&quot;라고 표시해 두는 작업입니다.</strong>{' '}
          데이터를 한 컨텍스트에서 다른 컨텍스트로 옮길 때 파서의 오해를 막아 줍니다.
          예를 들어 JSON 문자열 안의 &quot;는 문자열 끝으로 해석되므로 <code className={codeCls}>{'\\"'}</code>로 바꿔야 하고, SQL 안의 작은따옴표는 두 번 겹쳐 <code className={codeCls}>{"''"}</code>로 만들어야 <strong>인젝션이 차단</strong>됩니다.
          이 도구는 <strong>JSON, JavaScript, HTML, URL, Regex, SQL 여섯 가지 컨텍스트</strong>를 한 곳에서 처리하며 <strong>300ms 디바운스</strong>로 자동 변환됩니다.
          반대 방향인 <strong>언이스케이프</strong>도 지원해서, 로그나 API 응답에 찍힌 이스케이프된 문자열을 사람이 읽기 좋은 원래 모습으로 되돌릴 수 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🧭 사용 방법</h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal pl-5">
          <li><strong>방향 선택</strong>: 원본을 안전한 형태로 바꾸려면 <strong>이스케이프</strong>, 이미 이스케이프된 문자열을 원래대로 돌리려면 <strong>언이스케이프</strong>를 누릅니다.</li>
          <li><strong>형식 선택</strong>: 결과를 넣을 곳에 맞춰 JSON, JavaScript, HTML, URL, Regex, SQL 중 하나를 고릅니다. 기준은 &quot;입력이 어디서 왔는가&quot;가 아니라 <strong>&quot;어디에 넣을 것인가&quot;</strong>입니다.</li>
          <li><strong>문자열 입력</strong>: 입력창에 붙여 넣으면 타이핑이 멈춘 뒤 잠시 후 결과가 나타납니다. 공백만 있는 입력은 변환하지 않습니다.</li>
          <li><strong>복사 또는 이어서 변환</strong>: 복사 버튼으로 결과를 가져가거나, <strong>↕ 결과를 입력으로</strong> 버튼으로 결과를 다시 입력창에 올려 다른 형식으로 한 번 더 변환할 수 있습니다. 초기화 버튼은 입력과 결과를 모두 비웁니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📋 형식별 이스케이프 규칙</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <h3 className="font-semibold mb-1">JSON / JavaScript</h3>
            <p><strong>백슬래시(\), 큰따옴표(&quot;), 줄바꿈({'\\n'}), 캐리지 리턴({'\\r'}), 탭({'\\t'})</strong>을 백슬래시로 이스케이프합니다. JavaScript 모드는 여기에 작은따옴표(&apos;)와 널 문자({'\\0'})까지 처리합니다.</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <h3 className="font-semibold mb-1">HTML</h3>
            <p><strong>&amp;, &lt;, &gt;, &quot;, &apos;</strong> 다섯 문자를 각각 <code className={codeCls}>{'&amp; &lt; &gt; &quot; &#39;'}</code> 엔티티로 변환합니다.</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <h3 className="font-semibold mb-1">URL</h3>
            <p>브라우저 표준 함수 <strong>encodeURIComponent</strong>로 퍼센트 인코딩합니다. 한글 같은 비ASCII 문자는 UTF-8 바이트 단위로 %XX 형태가 됩니다.</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <h3 className="font-semibold mb-1">Regex</h3>
            <p>정규식 메타 문자 <strong>{'. * + ? ^ $ { } ( ) | [ ] \\'}</strong> 앞에 백슬래시를 붙여 글자 그대로 매칭되게 합니다.</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg sm:col-span-2">
            <h3 className="font-semibold mb-1">SQL</h3>
            <p><strong>작은따옴표(&apos;)를 두 번(&apos;&apos;)</strong>으로 이스케이프합니다. 표준 SQL에서 문자열 리터럴 안의 작은따옴표를 표현하는 방식으로, 문자열이 중간에 끊기는 것을 막아 <strong>SQL 인젝션 위험을 줄입니다</strong>.</p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔍 변환 예시 한눈에 보기</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-white">
              <tr>
                <th className="px-3 py-2 text-left border-b border-gray-200 dark:border-gray-700">형식</th>
                <th className="px-3 py-2 text-left border-b border-gray-200 dark:border-gray-700">입력</th>
                <th className="px-3 py-2 text-left border-b border-gray-200 dark:border-gray-700">이스케이프 결과</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-sans">JSON</td>
                <td className="px-3 py-2">{'say "hi" + 줄바꿈'}</td>
                <td className="px-3 py-2">{'say \\"hi\\"\\n'}</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-sans">JavaScript</td>
                <td className="px-3 py-2">{"It's"}</td>
                <td className="px-3 py-2">{"It\\'s"}</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-sans">HTML</td>
                <td className="px-3 py-2">{'<b>A&B</b>'}</td>
                <td className="px-3 py-2">{'&lt;b&gt;A&amp;B&lt;/b&gt;'}</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-sans">URL</td>
                <td className="px-3 py-2">{'a b&c=한'}</td>
                <td className="px-3 py-2">{'a%20b%26c%3D%ED%95%9C'}</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-sans">Regex</td>
                <td className="px-3 py-2">{'1+1=2?'}</td>
                <td className="px-3 py-2">{'1\\+1=2\\?'}</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-sans">SQL</td>
                <td className="px-3 py-2">{"O'Brien"}</td>
                <td className="px-3 py-2">{"O''Brien"}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🧪 자주 쓰는 미니 시나리오</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc pl-5">
          <li><strong>로그에서 가져온 JSON을 코드에 박을 때</strong>: 따옴표와 줄바꿈이 섞여 있으면 IDE가 빨갛게 표시합니다. <strong>JSON 모드</strong>로 한 번 이스케이프하면 그대로 변수 값으로 사용할 수 있습니다.</li>
          <li><strong>운영자 입력으로 SQL을 만들 때</strong>: 정석은 파라미터 바인딩이지만, 점검 스크립트에서 즉석으로 쿼리를 짤 때 <strong>SQL 모드</strong>로 작은따옴표를 두 번 겹쳐 두면 문자열이 깨지지 않습니다.</li>
          <li><strong>특정 경로를 정규식으로 찾을 때</strong>: 파일 경로 <code className={codeCls}>{'C:\\Users\\name'}</code>을 그대로 패턴에 넣으면 백슬래시가 이스케이프 시작으로 해석됩니다. <strong>Regex 모드</strong>로 변환하면 <code className={codeCls}>{'C:\\\\Users\\\\name'}</code>처럼 글자 그대로 매칭되는 패턴을 얻습니다.</li>
          <li><strong>마크다운 본문에 코드 예시를 넣을 때</strong>: <strong>HTML 모드</strong>로 변환해 두면 백틱을 지원하지 않는 렌더러에서도 태그가 깨지지 않습니다.</li>
          <li><strong>API 응답의 깨진 글자를 읽을 때</strong>: <code className={codeCls}>{'%EA%B2%80%EC%83%89'}</code> 같은 쿼리 문자열은 <strong>URL 언이스케이프</strong>로, <code className={codeCls}>{'&lt;div&gt;'}</code> 같은 엔티티는 <strong>HTML 언이스케이프</strong>로 원래 문자를 확인할 수 있습니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚠️ 알아 두면 좋은 한계</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc pl-5">
          <li><strong>JSON 모드는 기본 문자만 처리</strong>합니다. 백스페이스({'\\b'}), 폼피드({'\\f'}) 같은 그 밖의 제어 문자나 {'\\uXXXX'} 유니코드 이스케이프는 만들거나 해석하지 않습니다. 완전한 JSON 직렬화가 필요하면 언어의 JSON 라이브러리를 쓰는 것이 안전합니다.</li>
          <li><strong>JSON/JavaScript 언이스케이프는 단순 치환 방식</strong>이라, <code className={codeCls}>{'\\\\n'}</code>처럼 &quot;이스케이프된 백슬래시 + n&quot; 조합이 줄바꿈으로 해석될 수 있습니다. 백슬래시가 여러 번 겹친 문자열은 결과를 한 번 더 확인하세요.</li>
          <li><strong>HTML 이스케이프는 텍스트와 속성값용</strong>입니다. script 태그 안이나 onclick 같은 이벤트 속성, URL 속성에 넣는 값은 HTML 엔티티만으로 안전해지지 않습니다.</li>
          <li><strong>SQL 모드는 작은따옴표만 처리</strong>합니다. 백슬래시를 이스케이프 문자로 쓰는 DB 설정이나, LIKE 절의 와일드카드(%와 _)는 별도로 다뤄야 합니다.</li>
          <li><strong>잘못된 URL 인코딩</strong>(예: %가 홀로 있는 문자열)은 디코딩에 실패하며, 이때는 입력이 그대로 결과로 표시됩니다.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900 p-4 text-sm">
        <p className="font-semibold text-red-900 dark:text-red-200 mb-1">🔒 보안 주의</p>
        <p className="text-red-800 dark:text-red-300">이스케이프를 건너뛰면 <strong>XSS, SQL 인젝션</strong>으로 이어집니다. <strong>OWASP Top 10에 인젝션 계열이 꾸준히</strong> 등장하는 이유입니다. SQL은 가능하면 <strong>파라미터 바인딩</strong>을, HTML 출력은 프레임워크의 자동 이스케이프를 우선 사용하고, 이 도구는 확인·디버깅용으로 활용하세요.</p>
      </div>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          { question: '이스케이프를 하지 않으면 어떤 문제가 생기나요?', answer: '단순 구문 오류부터 데이터 손실, XSS, SQL 인젝션 같은 보안 사고까지 이어집니다. OWASP Top 10에 인젝션 계열이 꾸준히 등장하는 이유이기도 합니다. 사용자 입력은 출력 컨텍스트별로 매번 이스케이프해야 합니다.' },
          { question: 'JSON과 JavaScript 이스케이프의 차이는?', answer: 'JSON 표준(RFC 8259)은 문자열 구분자로 큰따옴표만 인정하기 때문에 작은따옴표는 그대로 둬도 됩니다. 반면 JavaScript는 두 따옴표를 모두 쓸 수 있고 \\0(널 문자), \\v(수직 탭) 같은 추가 이스케이프 시퀀스가 있습니다. 이 도구의 JavaScript 모드는 작은따옴표와 \\0까지 함께 처리합니다.' },
          { question: '실시간 자동 변환은 어떻게 동작하나요?', answer: '입력이 멈춘 후 300ms 뒤에 변환을 실행합니다. 디바운스 덕분에 빠르게 타이핑해도 매번 변환이 일어나지 않아 부드럽고, 모드나 형식 버튼을 누르면 즉시 다시 계산됩니다.' },
          { question: 'URL 모드에서 공백이 +가 아니라 %20으로 나오는 이유는?', answer: 'encodeURIComponent는 공백을 %20으로 인코딩합니다. +를 공백으로 쓰는 것은 HTML 폼 전송(application/x-www-form-urlencoded) 방식의 관례라서, 언이스케이프할 때도 +는 공백으로 바뀌지 않고 그대로 남습니다.' },
          { question: '입력한 문자열이 서버로 전송되나요?', answer: '아니요. 변환은 모두 브라우저 안의 자바스크립트로 처리되며 입력값을 서버로 보내지 않습니다. 다만 비밀번호나 토큰 같은 민감한 값은 습관적으로 외부 도구에 붙여 넣지 않는 것이 좋습니다.' },
        ]}
      />
    </div>
  );
}
