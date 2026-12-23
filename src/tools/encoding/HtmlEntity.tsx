'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

export function HtmlEntity() {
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

  // 자동 변환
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
          인코딩
        </Button>
        <Button
          variant={mode === 'decode' ? 'primary' : 'secondary'}
          onClick={() => setMode('decode')}
        >
          디코딩
        </Button>
      </div>

      <Textarea
        label={mode === 'encode' ? '일반 텍스트' : 'HTML 엔티티'}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={mode === 'encode' ? '<div class="test">' : '&lt;div class=&quot;test&quot;&gt;'}
        rows={6}
      />

      <div className="flex gap-2">
        <Button onClick={handleConvert}>
          {mode === 'encode' ? '인코딩' : '디코딩'}
        </Button>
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
          <Textarea value={output} readOnly rows={6} />
        </div>
      )}

      <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          주요 HTML 엔티티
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
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🏷️ HTML 엔티티 변환이란?</h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">HTML 엔티티는 특수문자를 안전한 문자 참조로 바꾸는 표준 표기법입니다.</strong>{' '}
          브라우저의 파서가 &quot;태그 시작&quot;이나 &quot;속성 경계&quot;로 해석하는 문자를 보호합니다.
          예를 들어 사용자가 댓글에 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">&lt;script&gt;alert(1)&lt;/script&gt;</code>를 적었을 때 그대로 페이지에 출력하면 <strong>그 코드가 실행됩니다</strong>.
          이 도구는 <strong>&amp;, &lt;, &gt;, &quot;, &apos;, /, `, = 8개를 한 번에 처리</strong>하므로 HTML 본문과 속성 값에서 가장 흔한 <strong>XSS 벡터</strong>를 차단합니다.
          반대로 디코딩 모드에서는 이미 엔티티로 바뀐 문자열을 사람이 읽을 수 있는 원래 문자로 되돌려 줍니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🧭 사용 방법</h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside text-gray-600 dark:text-gray-400">
          <li><strong className="text-gray-900 dark:text-white">모드 선택</strong> — 상단의 인코딩/디코딩 버튼 중 하나를 고릅니다. 특수문자를 엔티티로 바꾸려면 인코딩, 엔티티를 원래 문자로 풀려면 디코딩입니다.</li>
          <li><strong className="text-gray-900 dark:text-white">텍스트 입력</strong> — 입력창에 내용을 붙여넣으면 타이핑이 멈추고 약 0.3초 뒤 자동으로 변환됩니다. 바로 결과를 보고 싶으면 변환 버튼을 눌러도 됩니다.</li>
          <li><strong className="text-gray-900 dark:text-white">결과 복사</strong> — 결과 영역 오른쪽의 복사 버튼으로 변환된 문자열을 클립보드에 담아 코드나 문서에 붙여넣습니다.</li>
          <li><strong className="text-gray-900 dark:text-white">모드 전환으로 왕복 확인</strong> — ↔ 모드 전환 버튼을 누르면 현재 결과가 입력창으로 옮겨지고 모드가 반대로 바뀝니다. 인코딩한 결과를 다시 디코딩해 원문과 같은지 확인할 때 편리합니다.</li>
          <li><strong className="text-gray-900 dark:text-white">초기화</strong> — 다른 내용을 작업할 때는 초기화 버튼으로 입력과 결과를 한 번에 비웁니다.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          변환은 모두 브라우저 안에서 자바스크립트로 처리되며, 입력한 텍스트를 별도 서버로 보내지 않습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚙️ 인코딩 시 바뀌는 문자 8가지</h2>
        <p className="text-sm leading-relaxed mb-3">
          인코딩 모드는 아래 8개 문자만 엔티티로 바꾸고 나머지 글자는 그대로 둡니다.
          <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'&'}</code>를 가장 먼저 처리하기 때문에, 뒤에서 만들어진 엔티티의 앰퍼샌드가 다시 변환되는 문제가 생기지 않습니다.
        </p>
        <div className="text-sm overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">
                <th className="text-left py-2 px-2">입력 문자</th>
                <th className="text-left py-2 px-2">변환 결과</th>
                <th className="text-left py-2 px-2">바꾸는 이유</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1 px-2 font-mono">{'&'}</td><td className="py-1 px-2 font-mono">{'&amp;'}</td><td className="py-1 px-2">엔티티의 시작 기호라 그대로 두면 오해석될 수 있음</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1 px-2 font-mono">{'<'} {'>'}</td><td className="py-1 px-2 font-mono">{'&lt;'} {'&gt;'}</td><td className="py-1 px-2">태그의 시작과 끝으로 해석되는 것을 막음</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1 px-2 font-mono">{'"'} {"'"}</td><td className="py-1 px-2 font-mono">{'&quot;'} {'&#39;'}</td><td className="py-1 px-2">속성 값을 감싼 따옴표를 닫고 탈출하는 것을 막음</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1 px-2 font-mono">{'/'}</td><td className="py-1 px-2 font-mono">{'&#x2F;'}</td><td className="py-1 px-2">닫는 태그 조합을 끊어 주는 보수적 처리</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1 px-2 font-mono">{'`'}</td><td className="py-1 px-2 font-mono">{'&#x60;'}</td><td className="py-1 px-2">일부 구형 브라우저가 속성 구분자로 취급하던 문자</td></tr>
              <tr><td className="py-1 px-2 font-mono">{'='}</td><td className="py-1 px-2 font-mono">{'&#x3D;'}</td><td className="py-1 px-2">따옴표 없는 속성에서 새 속성이 끼어드는 것을 어렵게 함</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔍 디코딩은 어떻게 동작하나요?</h2>
        <p className="text-sm leading-relaxed">
          디코딩 모드는 브라우저에 내장된 HTML 파서를 그대로 이용합니다. 그래서 이 도구가 인코딩할 때 쓰는 8가지뿐 아니라
          <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'&copy;'}</code> 같은 이름 엔티티,
          <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'&#169;'}</code> 같은 10진수 엔티티,
          <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'&#xA9;'}</code> 같은 16진수 엔티티까지 브라우저가 인식하는 형식이면 모두 원래 문자(이 예시에서는 ©)로 복원됩니다.
          엔티티가 아닌 일반 글자와 줄바꿈은 손대지 않고 그대로 남습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📌 주요 HTML 엔티티 목록</h2>
        <div className="text-sm">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2">문자</th>
                <th className="text-left py-2 px-2">이름 엔티티</th>
                <th className="text-left py-2 px-2">숫자 엔티티</th>
                <th className="text-left py-2 px-2">설명</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs">
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1 px-2">&lt;</td><td className="py-1 px-2">&amp;lt;</td><td className="py-1 px-2">&amp;#60;</td><td className="py-1 px-2 font-sans">태그 시작</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1 px-2">&gt;</td><td className="py-1 px-2">&amp;gt;</td><td className="py-1 px-2">&amp;#62;</td><td className="py-1 px-2 font-sans">태그 끝</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1 px-2">&amp;</td><td className="py-1 px-2">&amp;amp;</td><td className="py-1 px-2">&amp;#38;</td><td className="py-1 px-2 font-sans">앰퍼샌드</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1 px-2">&quot;</td><td className="py-1 px-2">&amp;quot;</td><td className="py-1 px-2">&amp;#34;</td><td className="py-1 px-2 font-sans">큰따옴표</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1 px-2">&apos;</td><td className="py-1 px-2">&amp;#39;</td><td className="py-1 px-2">&amp;#39;</td><td className="py-1 px-2 font-sans">작은따옴표</td></tr>
              <tr><td className="py-1 px-2">&nbsp;</td><td className="py-1 px-2">&amp;nbsp;</td><td className="py-1 px-2">&amp;#160;</td><td className="py-1 px-2 font-sans">공백(줄바꿈 방지)</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🚨 XSS 방어, 위치별로 다르다</h2>
        <p className="text-sm leading-relaxed mb-3">
          <strong className="text-gray-900 dark:text-white">OWASP Cheat Sheet에 따르면 같은 문자열이라도 출력 위치에 따라 필요한 인코딩이 다릅니다.</strong>
        </p>
        <ul className="text-sm space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li><strong className="text-gray-900 dark:text-white">본문 텍스트</strong> — 본 도구의 6~8자 엔티티 변환이면 충분합니다.</li>
          <li><strong className="text-gray-900 dark:text-white">속성 값</strong> — 작은따옴표/큰따옴표까지 모두 변환해야 합니다.</li>
          <li><strong className="text-gray-900 dark:text-white">&lt;script&gt; 블록 내부</strong> / <strong>스타일 속성</strong> — HTML 엔티티만으로 막을 수 없고 <strong>JavaScript/CSS 이스케이프</strong>가 별도로 필요합니다.</li>
          <li><strong className="text-gray-900 dark:text-white">href, src 같은 URL 속성</strong> — <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">javascript:</code> 스킴 차단이 추가로 들어가야 합니다.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900 p-4 text-sm">
        <p className="font-semibold text-red-900 dark:text-red-200 mb-1">🔒 보안 주의</p>
        <p className="text-red-800 dark:text-red-300">React의 <code className="px-1 py-0.5 rounded bg-red-100 dark:bg-red-900/40 text-xs font-mono">dangerouslySetInnerHTML</code>, Vue의 <code className="px-1 py-0.5 rounded bg-red-100 dark:bg-red-900/40 text-xs font-mono">v-html</code>은 <strong>자동 이스케이프를 우회</strong>합니다. 사용 시 반드시 직접 변환하거나 DOMPurify로 sanitize하세요.</p>
      </div>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">💼 이런 상황에서 씁니다</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li><strong className="text-gray-900 dark:text-white">블로그·기술 문서에 HTML 코드 예시 올리기</strong> — 코드 블록을 지원하지 않는 편집기에서 태그를 그대로 붙여넣으면 화면에 안 보이거나 레이아웃이 깨집니다. 인코딩해서 넣으면 태그가 글자로 표시됩니다.</li>
          <li><strong className="text-gray-900 dark:text-white">API 응답·수집 데이터 정리</strong> — JSON이나 CSV에 {'&quot;'}, {'&#39;'}, {'&amp;'}가 섞여 들어와 읽기 어려울 때 디코딩하면 원래 문장을 바로 확인할 수 있습니다.</li>
          <li><strong className="text-gray-900 dark:text-white">이메일 템플릿·CMS 디버깅</strong> — 화면에 {'&amp;'}나 {'&lt;'}가 글자 그대로 찍혀 나온다면 어디선가 두 번 인코딩된 경우가 많습니다. 디코딩을 한 번씩 적용해 보며 몇 단계로 변환됐는지 추적할 수 있습니다.</li>
          <li><strong className="text-gray-900 dark:text-white">XML·RSS 피드 작성</strong> — XML에서도 {'<'}와 {'&'}는 그대로 쓸 수 없는 문자라, 제목이나 설명에 들어간 특수문자를 미리 엔티티로 바꿔 둘 때 활용합니다.</li>
          <li><strong className="text-gray-900 dark:text-white">보안 테스트 결과 확인</strong> — 입력값이 출력 단계에서 제대로 이스케이프되는지 점검할 때 기대값을 만들어 비교하는 용도로 쓸 수 있습니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚠️ 주의사항과 한계</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li><strong className="text-gray-900 dark:text-white">이중 인코딩</strong> — 이미 인코딩된 문자열을 다시 인코딩하면 {'&lt;'}가 {'&amp;lt;'}로 바뀌어 화면에 엔티티가 그대로 노출됩니다. 원문이 어떤 상태인지 먼저 확인하세요.</li>
          <li><strong className="text-gray-900 dark:text-white">디코딩 결과는 신뢰하지 말 것</strong> — 디코딩하면 막혀 있던 태그가 다시 살아납니다. 출처를 모르는 문자열을 디코딩한 뒤 그대로 페이지에 삽입하면 안 됩니다.</li>
          <li><strong className="text-gray-900 dark:text-white">공백·줄바꿈은 그대로</strong> — 인코딩 모드는 연속 공백을 {'&nbsp;'}로 바꾸거나 줄바꿈을 {'<br>'}로 바꾸지 않습니다. 화면에서 공백 모양을 유지하려면 별도 처리가 필요합니다.</li>
          <li><strong className="text-gray-900 dark:text-white">실서비스 코드는 검증된 라이브러리로</strong> — 이 도구는 확인·학습·일회성 변환용입니다. 서비스에서는 사용하는 프레임워크의 기본 이스케이프 기능이나 검증된 라이브러리를 쓰는 편이 안전합니다.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          { question: 'HTML 엔티티를 사용하지 않으면 어떻게 되나요?', answer: '사용자 입력에 <script>나 <img onerror> 같은 코드가 들어가면 그대로 실행되어 세션 쿠키 탈취, 화면 변조, CSRF 우회 같은 공격이 가능합니다. OWASP Top 10에 XSS가 매 버전 포함되어 온 이유이기도 합니다(2021년판부터는 Injection 항목에 통합).' },
          { question: '이름 엔티티와 숫자 엔티티의 차이는?', answer: '결과는 같지만 이름 엔티티(&lt;)는 사람이 읽기 좋고, 숫자 엔티티(&#60;)는 매우 오래된 브라우저나 일부 XML 파서에서 더 안정적입니다. 호환성 위주라면 숫자 엔티티가 무난합니다.' },
          { question: 'React, Vue에서도 변환이 필요한가요?', answer: 'React의 JSX, Vue의 mustache 보간은 기본적으로 자동 이스케이프되어 안전합니다. 다만 React의 dangerouslySetInnerHTML, Vue의 v-html을 쓸 때는 반드시 직접 변환해야 하며, 마크다운 라이브러리가 만든 HTML도 sanitize 단계를 거쳐야 합니다.' },
          { question: '한글이나 이모지, © 같은 기호도 엔티티로 바뀌나요?', answer: '아니요. 인코딩 모드는 HTML 문법에 영향을 주는 8개 문자만 바꾸고 한글, 이모지, ©, ® 등은 그대로 둡니다. 페이지가 UTF-8로 저장·전송된다면 이런 문자는 엔티티 없이도 정상적으로 표시됩니다.' },
        ]}
      />
    </div>
  );
}
