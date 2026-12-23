'use client';

import { useState, useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

const exampleJson = `{
  "store": {
    "name": "My Store",
    "books": [
      { "title": "책 제목 1", "author": "저자 1", "price": 8.95 },
      { "title": "책 제목 2", "author": "저자 2", "price": 12.99 },
      { "title": "책 제목 3", "author": "저자 1", "price": 8.99 }
    ],
    "bicycle": {
      "color": "red",
      "price": 399
    }
  }
}`;

const presetPaths = [
  { path: '$.store.name', desc: '스토어 이름' },
  { path: '$.store.books', desc: '모든 책' },
  { path: '$.store.books[0]', desc: '첫 번째 책' },
  { path: '$.store.books[*].title', desc: '모든 책 제목' },
  { path: '$.store.books[*].price', desc: '모든 책 가격' },
  { path: '$.store.bicycle.color', desc: '자전거 색상' },
];

export function JsonPathTester() {
  const [jsonInput, setJsonInput] = useState(exampleJson);
  const [pathInput, setPathInput] = useState('$.store.books[*].title');
  const [result, setResult] = useState<string>('');
  const [error, setError] = useState('');
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // 간단한 JSONPath 구현
  const evaluateJsonPath = (obj: unknown, path: string): unknown => {
    if (!path.startsWith('$')) throw new Error('경로는 $로 시작해야 합니다');

    const tokens = path.slice(1).split(/\.|\[/).filter(Boolean);
    let current: unknown = obj;

    for (let i = 0; i < tokens.length; i++) {
      let token = tokens[i].replace(/\]$/, '');

      if (current === null || current === undefined) {
        return undefined;
      }

      // 배열 인덱스
      if (/^\d+$/.test(token)) {
        if (!Array.isArray(current)) throw new Error(`${token}는 배열이 아닙니다`);
        current = current[parseInt(token)];
      }
      // 와일드카드
      else if (token === '*') {
        if (!Array.isArray(current)) throw new Error('* 는 배열에서만 사용 가능합니다');
        // 남은 경로 처리
        const remainingPath = '$.' + tokens.slice(i + 1).join('.');
        if (tokens.length > i + 1) {
          return current.map(item => evaluateJsonPath(item, remainingPath));
        }
        return current;
      }
      // 일반 키
      else {
        if (typeof current !== 'object' || current === null) {
          throw new Error(`${token}에 접근할 수 없습니다`);
        }
        current = (current as Record<string, unknown>)[token];
      }
    }

    return current;
  };

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      if (!jsonInput.trim() || !pathInput.trim()) {
        setResult('');
        setError('');
        return;
      }

      try {
        const json = JSON.parse(jsonInput);
        const pathResult = evaluateJsonPath(json, pathInput);
        setResult(JSON.stringify(pathResult, null, 2));
        setError('');
      } catch (err) {
        setError(err instanceof Error ? err.message : '오류 발생');
        setResult('');
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [jsonInput, pathInput]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        <div className="flex flex-col">
          <Textarea
            label="JSON 데이터"
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder="JSON 데이터를 입력하세요..."
            rows={15}
            className="font-mono text-sm"
          />
          <Button
            variant="secondary"
            size="sm"
            className="mt-2"
            onClick={() => setJsonInput(exampleJson)}
          >
            예제 데이터
          </Button>
        </div>

        <div className="flex flex-col space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              JSONPath 경로
            </label>
            <input
              type="text"
              value={pathInput}
              onChange={(e) => setPathInput(e.target.value)}
              className="w-full px-3 py-2 font-mono border rounded-lg dark:bg-gray-800 dark:border-gray-700"
              placeholder="$.store.books[*].title"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {presetPaths.map((preset) => (
              <Button
                key={preset.path}
                variant={pathInput === preset.path ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setPathInput(preset.path)}
                title={preset.desc}
              >
                {preset.path}
              </Button>
            ))}
          </div>

          {error ? (
            <Card variant="bordered" className="p-4 bg-red-50 dark:bg-red-900/20">
              <p className="text-red-600 dark:text-red-400">{error}</p>
            </Card>
          ) : result ? (
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  결과
                </label>
                <CopyButton text={result} />
              </div>
              <Textarea
                value={result}
                readOnly
                rows={10}
                className="font-mono text-sm bg-gray-50 dark:bg-gray-800/50"
              />
            </div>
          ) : null}
        </div>
      </div>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  const codeCls = 'px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono';
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 JSON 깊은 곳의 값, 한 줄로 꺼내기
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">JSONPath는 JSON 트리에서 원하는 값만 골라내는 미니 쿼리 언어입니다.</strong>{' '}
          XPath가 XML을 다루듯 <code className={codeCls}>{'$.store.books[0].title'}</code> 한 줄로 여러 단계 깊이의 값을 꺼낼 수 있습니다.
          이 도구는 입력을 멈추고 약 <strong>300ms 뒤 자동으로</strong> 결과를 다시 계산하고, 모든 처리가 <strong>브라우저 안에서만 일어나</strong> 입력한 JSON이 서버로 전송되지 않습니다.
          여기서 확인한 기본 경로 표현식은 jsonpath-ng(Python), Jayway JsonPath(Java/Spring) 같은 JSONPath 라이브러리에서도 거의 같은 형태로 쓸 수 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>JSON 데이터 입력</strong> — 왼쪽 입력창에 API 응답이나 설정 파일 내용을 붙여넣습니다. 구조를 먼저 익히고 싶다면 <strong>예제 데이터</strong> 버튼으로 서점(store) 샘플을 불러오세요.</li>
          <li><strong>경로 작성</strong> — 오른쪽 JSONPath 경로 칸에 <code className={codeCls}>{'$'}</code>로 시작하는 표현식을 입력합니다. 아래 프리셋 버튼 6개를 누르면 자주 쓰는 경로가 바로 채워집니다.</li>
          <li><strong>결과 확인</strong> — 매칭된 값이 들여쓰기 2칸의 JSON으로 결과 창에 표시됩니다. JSON 문법이 틀렸거나 경로가 구조와 맞지 않으면 빨간 오류 메시지가 대신 나타납니다.</li>
          <li><strong>복사</strong> — 결과 창 오른쪽 위 복사 버튼으로 추출한 값을 클립보드에 담아 테스트 코드나 문서에 붙여넣습니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 JSONPath 문법 핵심
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">
                <th className="text-left py-2 px-2">표현식</th>
                <th className="text-left py-2 px-2">설명</th>
                <th className="text-left py-2 px-2">예시</th>
                <th className="text-left py-2 px-2">이 도구</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">{'$'}</td><td className="py-2 px-2">루트 객체</td><td className="py-2 px-2 font-mono">{'$'}</td><td className="py-2 px-2">지원</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">{'.key'}</td><td className="py-2 px-2">속성 접근</td><td className="py-2 px-2 font-mono">{'$.store.name'}</td><td className="py-2 px-2">지원</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">{'[n]'}</td><td className="py-2 px-2">배열 인덱스 (0부터)</td><td className="py-2 px-2 font-mono">{'$.store.books[0]'}</td><td className="py-2 px-2">지원</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">{'[*]'}</td><td className="py-2 px-2">배열의 모든 요소</td><td className="py-2 px-2 font-mono">{'$.store.books[*].title'}</td><td className="py-2 px-2">지원 (배열만)</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">{'..'}</td><td className="py-2 px-2">재귀 탐색 (모든 깊이)</td><td className="py-2 px-2 font-mono">{'$..price'}</td><td className="py-2 px-2">미지원</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">{"['key']"}</td><td className="py-2 px-2">대괄호 키 표기</td><td className="py-2 px-2 font-mono">{"$['user-name']"}</td><td className="py-2 px-2">미지원</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">{'[a:b]'}</td><td className="py-2 px-2">배열 슬라이스</td><td className="py-2 px-2 font-mono">{'$.books[0:2]'}</td><td className="py-2 px-2">미지원</td></tr>
              <tr><td className="py-2 px-2 font-mono">{'[?()]'}</td><td className="py-2 px-2">필터 표현식</td><td className="py-2 px-2 font-mono">{'$.books[?(@.price < 10)]'}</td><td className="py-2 px-2">미지원</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          표의 위쪽 네 가지(루트, 점 표기, 숫자 인덱스, 배열 와일드카드)가 이 도구의 내장 엔진이 처리하는 문법입니다. 아래쪽 네 가지는 많은 라이브러리가 지원하는 확장 문법이라 참고용으로 함께 정리했습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ 경로가 해석되는 원리
        </h2>
        <p className="text-sm leading-relaxed">
          입력한 경로는 맨 앞의 <code className={codeCls}>{'$'}</code>를 뗀 뒤 점(.)과 여는 대괄호를 기준으로 토큰 단위로 나뉩니다. 이후 루트에서 출발해 토큰을 하나씩 따라 내려갑니다.
          숫자 토큰은 배열 인덱스로, <code className={codeCls}>{'*'}</code>는 &quot;배열의 각 요소에 나머지 경로를 똑같이 적용하라&quot;는 뜻으로, 그 밖의 토큰은 객체의 키 이름으로 처리됩니다.
          예제 데이터에서 <code className={codeCls}>{'$.store.books[*].price'}</code>를 실행하면 store → books로 이동한 뒤 책 3권 각각에서 price를 꺼내 <code className={codeCls}>{'[8.95, 12.99, 8.99]'}</code> 배열을 돌려줍니다.
          와일드카드를 두 번 쓰면(배열 안의 배열) 결과도 배열 안의 배열 형태로 중첩되어 나옵니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ 이런 상황에 가장 효과적이에요
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>3-depth 이상 API 응답 파싱</strong> — <span className="font-mono">{'$.data.items[*].user.email'}</span> 한 줄로 목록 전체의 이메일만 추출.</li>
          <li><strong>Postman 테스트 스크립트 작성 전 검증</strong> — 응답에서 꺼낼 경로가 의도한 노드를 정확히 가리키는지 미리 확인.</li>
          <li><strong>k8s 리소스 조회</strong> — kubectl의 jsonpath 출력 옵션에 넣을 경로를 <span className="font-mono">kubectl get -o json</span> 결과로 먼저 검증. (kubectl 템플릿은 중괄호로 감싸는 등 표기가 조금 다릅니다.)</li>
          <li><strong>Elasticsearch / OpenSearch 응답 분석</strong> — <span className="font-mono">{'$.hits.hits[*]._source'}</span>로 원본 문서만 추출.</li>
          <li><strong>설정 파일 구조 파악</strong> — 길고 중첩된 설정 JSON에서 특정 블록만 잘라 보며 구조를 이해.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 실수 줄이는 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>경로는 반드시 <code className={codeCls}>{'$'}</code>로 시작해야 합니다. 빠뜨리면 &quot;경로는 $로 시작해야 합니다&quot; 오류가 표시됩니다.</li>
          <li>결과 창이 아예 나타나지 않으면 <strong>키 오타</strong>나 <strong>범위를 벗어난 인덱스</strong>처럼 값이 존재하지 않는 경우가 대부분입니다. 경로를 뒤에서부터 한 단계씩 지워 가며 어디서 끊기는지 확인하세요.</li>
          <li>와일드카드로 여러 요소를 조회할 때 일부 요소에 키가 없으면 그 자리는 <code className={codeCls}>{'null'}</code>로 채워집니다. 데이터가 고르지 않은지 확인하는 데 활용할 수 있습니다.</li>
          <li><code className={codeCls}>{'[*]'}</code>는 배열에서만 동작합니다. 객체에 쓰면 &quot;* 는 배열에서만 사용 가능합니다&quot; 오류가 납니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 한계와 주의사항
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>이 도구는 학습과 빠른 확인을 위한 <strong>간단한 구현</strong>입니다. 재귀 탐색, 대괄호 키 표기, 슬라이스, 음수 인덱스, 필터식은 처리하지 않습니다.</li>
          <li>키 이름에 점(.)이나 대괄호가 들어 있으면 경로가 잘못 나뉘어 원하는 값을 찾지 못할 수 있습니다.</li>
          <li>JSONPath는 구현체마다 세부 동작이 조금씩 달라, 실제 서비스 코드에서는 사용하는 라이브러리 문서로 최종 확인하는 것이 안전합니다.</li>
          <li>입력 JSON은 표준 JSON 문법을 따라야 합니다. 주석이나 끝 쉼표(trailing comma)가 있으면 파싱 오류가 납니다.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
        <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 실무 활용</p>
        <p className="text-blue-800 dark:text-blue-300">
          여기서 검증한 경로는 Postman <strong>Tests 스크립트</strong>, <code className="px-1 py-0.5 rounded bg-blue-100 dark:bg-blue-900/40 text-xs font-mono">kubectl get -o jsonpath=</code>,
          <strong> Elasticsearch _source</strong> 추출 같은 작업의 출발점으로 쓰기 좋습니다. 대상 도구의 표기 방식에 맞게 조금만 다듬으면 됩니다.
        </p>
      </div>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: 'JSONPath와 JSON Pointer(RFC 6901), 어느 쪽을 써야 하나요?',
            answer: 'JSON Pointer는 한 노드를 정확히 가리키는 표준 경로(예: /store/books/0/title)로, 패치(RFC 6902)나 스키마 참조처럼 정밀함이 필요할 때 좋습니다. JSONPath는 와일드카드, 재귀, 필터까지 지원하는 쿼리 언어라 데이터 추출/탐색에 강합니다. 목적에 따라 다른 도구라고 생각하세요.',
          },
          {
            question: '필터 표현식 ?(@.price > 10) 같은 것도 지원하나요?',
            answer: '이 도구의 내장 엔진은 속성 접근, 배열 인덱스, 와일드카드 등 기본 문법에 초점이 맞춰져 있습니다. 필터 표현식이나 스크립트(?())이 필요하면 jsonpath-plus 같은 풀스펙 라이브러리나 jq를 쓰는 편이 안전합니다.',
          },
          {
            question: '결과가 배열로 나오는 게 맞나요? 단일 값을 원할 땐 어떻게 하죠?',
            answer: '와일드카드(*)를 쓰면 매칭이 여러 개라서 결과가 배열로 반환됩니다. 단일 값을 원하면 [*] 대신 [0]처럼 인덱스를 명시해 매칭을 1개로 좁히세요.',
          },
          {
            question: '깊이를 모르는 객체에서 특정 키만 모두 찾고 싶어요',
            answer: '표준 JSONPath에서는 재귀 탐색 ..을 써서 $..id처럼 적으면 어떤 깊이에 있든 id 값을 모두 모읍니다. 다만 이 도구는 재귀 탐색을 지원하지 않으므로, 구조를 따라 $.data.items[*].id처럼 경로를 직접 적어야 합니다.',
          },
          {
            question: '입력한 JSON이 어딘가에 저장되나요?',
            answer: '아니요. 파싱과 경로 계산은 모두 브라우저의 JavaScript로 처리되고 서버로 보내지 않습니다. 페이지를 새로고침하면 입력 내용도 예제 데이터로 초기화됩니다.',
          },
        ]}
      />
    </div>
  );
}
