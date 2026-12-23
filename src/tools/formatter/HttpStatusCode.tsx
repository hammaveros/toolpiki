'use client';

import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';

const httpCodes = [
  // 1xx
  { code: 100, name: 'Continue', desc: '요청의 일부를 받았으며, 계속 요청해도 됨', category: '1xx' },
  { code: 101, name: 'Switching Protocols', desc: '프로토콜 전환 요청을 수락함', category: '1xx' },
  // 2xx
  { code: 200, name: 'OK', desc: '요청 성공', category: '2xx' },
  { code: 201, name: 'Created', desc: '요청 성공, 새 리소스 생성됨', category: '2xx' },
  { code: 202, name: 'Accepted', desc: '요청 수락됨, 처리는 아직 완료되지 않음', category: '2xx' },
  { code: 204, name: 'No Content', desc: '요청 성공, 반환할 콘텐츠 없음', category: '2xx' },
  { code: 206, name: 'Partial Content', desc: '범위 요청 성공, 일부 콘텐츠 반환', category: '2xx' },
  // 3xx
  { code: 301, name: 'Moved Permanently', desc: '리소스가 영구적으로 이동됨', category: '3xx' },
  { code: 302, name: 'Found', desc: '리소스가 임시로 이동됨', category: '3xx' },
  { code: 303, name: 'See Other', desc: '다른 URI로 요청해야 함 (GET)', category: '3xx' },
  { code: 304, name: 'Not Modified', desc: '캐시된 버전 사용 가능', category: '3xx' },
  { code: 307, name: 'Temporary Redirect', desc: '임시 리다이렉트 (메서드 유지)', category: '3xx' },
  { code: 308, name: 'Permanent Redirect', desc: '영구 리다이렉트 (메서드 유지)', category: '3xx' },
  // 4xx
  { code: 400, name: 'Bad Request', desc: '잘못된 요청 구문', category: '4xx' },
  { code: 401, name: 'Unauthorized', desc: '인증 필요', category: '4xx' },
  { code: 403, name: 'Forbidden', desc: '접근 권한 없음', category: '4xx' },
  { code: 404, name: 'Not Found', desc: '리소스를 찾을 수 없음', category: '4xx' },
  { code: 405, name: 'Method Not Allowed', desc: '허용되지 않은 HTTP 메서드', category: '4xx' },
  { code: 408, name: 'Request Timeout', desc: '요청 시간 초과', category: '4xx' },
  { code: 409, name: 'Conflict', desc: '요청이 현재 상태와 충돌', category: '4xx' },
  { code: 410, name: 'Gone', desc: '리소스가 영구적으로 삭제됨', category: '4xx' },
  { code: 413, name: 'Payload Too Large', desc: '요청 본문이 너무 큼', category: '4xx' },
  { code: 414, name: 'URI Too Long', desc: 'URI가 너무 김', category: '4xx' },
  { code: 415, name: 'Unsupported Media Type', desc: '지원하지 않는 미디어 타입', category: '4xx' },
  { code: 422, name: 'Unprocessable Entity', desc: '요청은 이해했으나 처리 불가', category: '4xx' },
  { code: 429, name: 'Too Many Requests', desc: '요청 횟수 초과 (Rate Limit)', category: '4xx' },
  // 5xx
  { code: 500, name: 'Internal Server Error', desc: '서버 내부 오류', category: '5xx' },
  { code: 501, name: 'Not Implemented', desc: '요청한 기능을 지원하지 않음', category: '5xx' },
  { code: 502, name: 'Bad Gateway', desc: '게이트웨이가 잘못된 응답 받음', category: '5xx' },
  { code: 503, name: 'Service Unavailable', desc: '서비스 일시적 사용 불가', category: '5xx' },
  { code: 504, name: 'Gateway Timeout', desc: '게이트웨이 응답 시간 초과', category: '5xx' },
];

const categories = [
  { id: 'all', name: '전체', color: 'gray' },
  { id: '1xx', name: '1xx 정보', color: 'blue' },
  { id: '2xx', name: '2xx 성공', color: 'green' },
  { id: '3xx', name: '3xx 리다이렉션', color: 'yellow' },
  { id: '4xx', name: '4xx 클라이언트 오류', color: 'orange' },
  { id: '5xx', name: '5xx 서버 오류', color: 'red' },
];

export function HttpStatusCode() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredCodes = useMemo(() => {
    return httpCodes.filter((code) => {
      const matchesCategory = selectedCategory === 'all' || code.category === selectedCategory;
      const matchesSearch = search === '' ||
        code.code.toString().includes(search) ||
        code.name.toLowerCase().includes(search.toLowerCase()) ||
        code.desc.includes(search);
      return matchesCategory && matchesSearch;
    });
  }, [search, selectedCategory]);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case '1xx': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case '2xx': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case '3xx': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case '4xx': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
      case '5xx': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-4 flex-wrap">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="코드 또는 이름 검색..."
          className="flex-1 min-w-48 px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
        />
      </div>

      <div className="flex gap-2 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-1.5 text-sm rounded-full transition-colors ${
              selectedCategory === cat.id
                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="grid gap-2">
        {filteredCodes.map((item) => (
          <Card key={item.code} variant="bordered" className="p-4">
            <div className="flex items-start gap-4">
              <span className={`px-3 py-1 rounded-lg font-mono font-bold ${getCategoryColor(item.category)}`}>
                {item.code}
              </span>
              <div className="flex-1">
                <h3 className="font-medium">{item.name}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{item.desc}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredCodes.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          검색 결과가 없습니다
        </div>
      )}

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  const th = 'border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-left font-semibold text-gray-900 dark:text-white';
  const td = 'border border-gray-200 dark:border-gray-700 px-3 py-2 align-top';

  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🌐 3자리 숫자에 담긴 응답의 의미
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">HTTP 상태 코드는 서버가 보내는 짧은 답신입니다. 첫 자리만 외워도 절반은 끝.</strong>{' '}
          <strong>1xx</strong>는 &quot;계속해도 좋다&quot;, <strong>2xx</strong>는 &quot;성공&quot;, <strong>3xx</strong>는 &quot;다른 곳으로 가라&quot;,
          <strong> 4xx</strong>는 &quot;네가 잘못했다&quot;, <strong>5xx</strong>는 &quot;내가 잘못했다&quot;로 외워두면 빠르게 분류됩니다.
          상태 코드의 의미는 <strong>RFC 9110(HTTP Semantics, 2022)</strong>에 정의되어 있고, IANA 레지스트리에는 60여 개가 등록되어 있습니다.
          이 페이지는 그중 API 개발, 웹 서버 운영, SEO 점검에서 실제로 자주 마주치는 31개 코드를 한 화면에 정리했습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔎 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-1 list-decimal list-inside">
          <li>상단 검색창에 <strong>숫자(예: 404)</strong>, <strong>영문 이름(예: Gateway)</strong> 또는 <strong>한글 설명 키워드(예: 권한, 시간 초과)</strong>를 입력하면 입력과 동시에 목록이 걸러집니다.</li>
          <li>검색어로 &quot;50&quot;처럼 앞자리만 입력하면 500~504가 한꺼번에 나와서 같은 계열 코드를 비교하기 좋습니다.</li>
          <li>아래 버튼으로 1xx~5xx 카테고리를 고르면 해당 계열만 볼 수 있고, 검색어와 카테고리 필터는 동시에 적용됩니다.</li>
          <li>각 카드의 색상 배지는 계열을 뜻합니다. 파랑(1xx), 초록(2xx), 노랑(3xx), 주황(4xx), 빨강(5xx)으로 구분되어 로그를 볼 때처럼 한눈에 분류할 수 있습니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 카테고리별 큰 그림
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
          <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
            <span className="font-medium text-blue-700 dark:text-blue-300">1xx 정보</span>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">최종 응답 전에 오는 중간 응답. 100 Continue는 큰 본문을 보내기 전 Expect: 100-continue 헤더로 서버 허락을 받을 때, 101은 WebSocket 업그레이드에서 주로 보입니다.</p>
          </div>
          <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded">
            <span className="font-medium text-green-700 dark:text-green-300">2xx 성공</span>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">200 OK가 대부분. POST로 생성하면 201, 비동기 작업 접수는 202, 본문 없는 성공(DELETE 등)은 204, 동영상 스트리밍처럼 Range 요청에는 206을 씁니다.</p>
          </div>
          <div className="p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded">
            <span className="font-medium text-yellow-700 dark:text-yellow-300">3xx 리다이렉션</span>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">301/308(영구)과 302/307(임시)이 핵심. 304 Not Modified는 이동이 아니라 &quot;캐시 그대로 써도 된다&quot;는 조건부 요청 응답입니다.</p>
          </div>
          <div className="p-2 bg-orange-50 dark:bg-orange-900/20 rounded">
            <span className="font-medium text-orange-700 dark:text-orange-300">4xx 클라이언트 오류</span>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">400/401/403/404가 절대 다수. 같은 요청을 그대로 다시 보내면 결과도 같으므로 요청 자체를 고쳐야 합니다. 429는 Rate Limit이므로 백오프 필요.</p>
          </div>
          <div className="p-2 bg-red-50 dark:bg-red-900/20 rounded sm:col-span-2">
            <span className="font-medium text-red-700 dark:text-red-300">5xx 서버 오류</span>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">요청은 정상이지만 서버 쪽에서 처리하지 못한 상황. 500은 애플리케이션 버그, 502/503/504는 프록시·게이트웨이·스케일링 같은 인프라 문제일 확률이 높습니다. 일시적인 경우가 많아 재시도로 해결되기도 합니다.</p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔀 헷갈리는 코드 비교
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          이름만 보면 비슷한데 동작이 다른 코드들입니다. 잘못 매핑하면 브라우저 동작, 검색엔진 색인, 모니터링 알람 분류까지 엉킵니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr>
                <th className={th}>비교</th>
                <th className={th}>차이점</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className={td}><strong>301 vs 302</strong></td>
                <td className={td}>301은 영구 이동, 302는 임시 이동. 둘 다 역사적으로 브라우저가 POST를 GET으로 바꿔 재요청할 수 있도록 허용됩니다.</td>
              </tr>
              <tr>
                <td className={td}><strong>307 / 308</strong></td>
                <td className={td}>307(임시)과 308(영구)은 원래 메서드와 본문을 그대로 유지해야 합니다. POST API 엔드포인트를 옮길 때는 302/301 대신 이쪽이 안전합니다. 308은 RFC 7538(2015)에서 추가되었습니다.</td>
              </tr>
              <tr>
                <td className={td}><strong>303 See Other</strong></td>
                <td className={td}>&quot;결과는 다른 URL에서 GET으로 보라&quot;는 뜻. 폼 제출 후 새로고침 시 중복 제출을 막는 PRG(Post/Redirect/Get) 패턴에 적합합니다.</td>
              </tr>
              <tr>
                <td className={td}><strong>401 vs 403</strong></td>
                <td className={td}>401은 &quot;너 누구?&quot; — 인증 정보가 없거나 틀림. 표준상 WWW-Authenticate 헤더를 함께 보내야 합니다. 403은 &quot;누군지는 알겠는데 권한이 없어&quot; — 같은 계정으로 다시 로그인해도 결과가 같습니다.</td>
              </tr>
              <tr>
                <td className={td}><strong>500 vs 502</strong></td>
                <td className={td}>500은 응답을 만든 서버 자신의 오류. 502는 nginx 같은 게이트웨이가 업스트림(예: Node, 애플리케이션 서버)에서 잘못된 응답을 받았거나 연결 자체가 거부된 경우입니다.</td>
              </tr>
              <tr>
                <td className={td}><strong>503 vs 504</strong></td>
                <td className={td}>503은 과부하나 점검으로 지금은 처리할 수 없다는 뜻이며 Retry-After 헤더로 복구 예상 시간을 알릴 수 있습니다. 504는 게이트웨이가 업스트림 응답을 기다리다 시간 초과된 경우입니다.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 디버깅할 때 가장 자주 만나는 코드
        </h2>
        <ul className="text-sm leading-relaxed space-y-1 list-disc list-inside">
          <li><strong>200 OK</strong> — 성공. 그러나 응답 본문에 에러 메시지가 들어 있는 케이스(이른바 200 Always)는 의외로 흔하니 항상 바디도 확인.</li>
          <li><strong>301 / 308</strong> — 영구 리다이렉트. 도메인 이전이나 https 강제 전환 시 사용. 브라우저가 캐시하면 잘 안 풀리니 신중히.</li>
          <li><strong>422 Unprocessable Entity</strong> — 문법은 맞는데 비즈니스 검증 실패. RFC 9110에서는 이름이 Unprocessable Content로 바뀌었고, Rails·Laravel API에서 자주 등장.</li>
          <li><strong>429 Too Many Requests</strong> — 헤더에 Retry-After가 있으면 그 시간만큼 기다린 뒤 재시도. 없으면 지수 백오프로 간격을 늘려가며 재시도.</li>
          <li><strong>502 Bad Gateway</strong> — 업스트림 프로세스가 죽었거나 포트가 안 맞는 경우가 많음. 프록시 에러 로그부터 확인.</li>
          <li><strong>504 Gateway Timeout</strong> — 백엔드가 살아 있지만 느림. 쿼리 인덱스, N+1, 외부 API 응답 시간, 프록시 타임아웃 설정부터 점검.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          상태 코드를 직접 확인할 때는 브라우저 개발자 도구의 Network 탭에서 Status 열을 보거나, 터미널에서 <code className="px-1 rounded bg-gray-100 dark:bg-gray-800">curl -I</code>로 헤더만,
          <code className="px-1 rounded bg-gray-100 dark:bg-gray-800">curl -IL</code>로 리다이렉트 체인 전체를 따라가며 단계별 코드를 확인하면 됩니다.
          5xx라면 애플리케이션 로그와 프록시(nginx, 로드밸런서) 로그를 함께 봐야 어느 계층에서 응답이 만들어졌는지 구분할 수 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 SEO 관점에서 중요한 상태 코드
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>301 / 308</strong> — 페이지를 영구적으로 옮겼다면 이 코드를 써야 검색엔진이 새 URL을 대표 URL로 인식합니다. 302/307은 임시 신호라 기존 URL이 계속 색인에 남을 수 있습니다.</li>
          <li><strong>404 vs 410</strong> — 404는 &quot;지금 없다&quot;, 410은 &quot;의도적으로 영구 삭제했다&quot;는 뜻입니다. 둘 다 결국 색인에서 빠지며, 구글은 두 코드를 거의 같게 취급하지만 410이 의도를 더 명확히 전달합니다.</li>
          <li><strong>Soft 404</strong> — &quot;페이지를 찾을 수 없습니다&quot; 화면을 보여주면서 상태 코드는 200을 반환하는 경우입니다. 검색엔진이 빈 페이지를 색인하거나 크롤링 예산을 낭비하게 되므로, 없는 페이지는 실제 404/410을 반환해야 합니다. Google Search Console에서 Soft 404로 따로 보고됩니다.</li>
          <li><strong>503 + Retry-After</strong> — 점검 중에는 200 대신 503을 반환하면 크롤러가 일시적 상황으로 이해합니다. 단, 5xx가 오래 지속되면 크롤링 빈도가 줄고 색인에서 제외될 수 있습니다.</li>
          <li><strong>리다이렉트 체인</strong> — A→B→C처럼 여러 번 거치면 크롤링 효율과 응답 속도가 떨어집니다. 가능하면 최종 URL로 한 번에 보내세요.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '301 영구 리다이렉트, 한 번 걸면 못 되돌리나요?',
            answer: '서버 설정에서 301을 제거하거나 다른 응답으로 바꾸면 되돌릴 수는 있지만, 브라우저는 301 응답을 캐시할 수 있어 이미 방문한 사용자에게는 한동안 예전 리다이렉트가 계속 적용될 수 있습니다. 검색엔진도 새 URL을 반영하는 데 시간이 걸리므로, 확신이 없을 때는 302로 먼저 테스트한 뒤 301로 바꾸는 방법이 안전합니다.',
          },
          {
            question: '304 Not Modified도 에러인가요?',
            answer: '아닙니다. 브라우저가 If-None-Match(ETag)나 If-Modified-Since 헤더로 조건부 요청을 보냈을 때, 리소스가 바뀌지 않았으니 가지고 있는 캐시를 그대로 쓰라는 정상 응답입니다. 본문이 없어서 전송량이 줄어들며, 개발자 도구에서 304가 많이 보이면 캐시가 제대로 동작하고 있다는 뜻입니다.',
          },
          {
            question: '405와 501은 어떻게 다른가요?',
            answer: '405 Method Not Allowed는 서버가 해당 메서드를 알지만 이 리소스에서는 허용하지 않는 경우로, 허용 메서드를 Allow 헤더에 담아 보내야 합니다. 501 Not Implemented는 서버가 그 메서드 자체를 지원하지 않는 경우입니다. 특정 엔드포인트에 PUT이 막혀 있다면 405가 맞습니다.',
          },
          {
            question: '커스텀 상태 코드를 만들어 써도 되나요?',
            answer: '기술적으로는 가능하지만 권장하지 않습니다. 클라이언트 라이브러리나 프록시가 표준 코드만 이해하므로, 비즈니스 의미는 본문(JSON)에 errorCode 필드로 담고 HTTP 코드는 표준 범위 안에서 골라 쓰세요. nginx의 499(클라이언트 종료)나 Cloudflare의 520-527처럼 잘 알려진 벤더 확장은 예외입니다.',
          },
          {
            question: "418 I'm a teapot은 진짜 있는 코드인가요?",
            answer: '1998년 만우절 농담 문서인 RFC 2324에서 나온 코드입니다. 정식 HTTP 표준은 아니지만 널리 알려져 있어, RFC 9110은 418을 다른 의미로 쓰지 않도록 예약(Unused)만 해두었습니다. 실제 서비스 응답으로는 쓰지 않는 것이 좋습니다.',
          },
        ]}
      />
    </div>
  );
}
