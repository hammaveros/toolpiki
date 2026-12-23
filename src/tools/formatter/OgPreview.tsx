'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

interface OgData {
  title: string;
  description: string;
  image: string;
  url: string;
  siteName: string;
  type: string;
}

export function OgPreview() {
  const [og, setOg] = useState<OgData>({
    title: '내 웹사이트 제목',
    description: '웹사이트에 대한 설명입니다. SNS에서 공유될 때 이 텍스트가 표시됩니다.',
    image: 'https://placehold.co/1200x630/3b82f6/ffffff?text=OG+Image',
    url: 'https://example.com',
    siteName: '내 웹사이트',
    type: 'website',
  });

  const updateOg = (key: keyof OgData, value: string) => {
    setOg(prev => ({ ...prev, [key]: value }));
  };

  const metaTags = `<meta property="og:title" content="${og.title}" />
<meta property="og:description" content="${og.description}" />
<meta property="og:image" content="${og.image}" />
<meta property="og:url" content="${og.url}" />
<meta property="og:site_name" content="${og.siteName}" />
<meta property="og:type" content="${og.type}" />

<!-- Twitter Card -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${og.title}" />
<meta name="twitter:description" content="${og.description}" />
<meta name="twitter:image" content="${og.image}" />`;

  return (
    <div className="space-y-6">
      {/* 입력 필드 */}
      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">OG 태그 설정</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">og:title</label>
            <input
              type="text"
              value={og.title}
              onChange={(e) => updateOg('title', e.target.value)}
              placeholder="페이지 제목"
              className="w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-800 dark:border-gray-700"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">og:site_name</label>
            <input
              type="text"
              value={og.siteName}
              onChange={(e) => updateOg('siteName', e.target.value)}
              placeholder="사이트 이름"
              className="w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-800 dark:border-gray-700"
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">og:description</label>
            <textarea
              value={og.description}
              onChange={(e) => updateOg('description', e.target.value)}
              placeholder="페이지 설명"
              rows={2}
              className="w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-800 dark:border-gray-700 resize-none"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">og:image (URL)</label>
            <input
              type="text"
              value={og.image}
              onChange={(e) => updateOg('image', e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-800 dark:border-gray-700"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">og:url</label>
            <input
              type="text"
              value={og.url}
              onChange={(e) => updateOg('url', e.target.value)}
              placeholder="https://example.com/page"
              className="w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-800 dark:border-gray-700"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">og:type</label>
            <select
              value={og.type}
              onChange={(e) => updateOg('type', e.target.value)}
              className="w-full px-3 py-2 text-sm border rounded-lg dark:bg-gray-800 dark:border-gray-700"
            >
              <option value="website">website</option>
              <option value="article">article</option>
              <option value="product">product</option>
              <option value="profile">profile</option>
              <option value="video.other">video</option>
            </select>
          </div>
        </div>
      </Card>

      {/* 미리보기 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 카카오톡 */}
        <Card variant="bordered" className="p-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
            <span className="text-yellow-500">💬</span> 카카오톡
          </h3>
          <div className="bg-[#b2c7d9] p-3 rounded-lg">
            <div className="bg-white rounded-lg overflow-hidden shadow-sm">
              {og.image && (
                <div className="aspect-[1.91/1] bg-gray-100">
                  <img
                    src={og.image}
                    alt="OG Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                </div>
              )}
              <div className="p-3">
                <p className="text-xs text-gray-500 mb-1">{og.siteName || new URL(og.url || 'https://example.com').hostname}</p>
                <p className="text-sm font-medium text-gray-900 line-clamp-2">{og.title}</p>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{og.description}</p>
              </div>
            </div>
          </div>
        </Card>

        {/* 페이스북 */}
        <Card variant="bordered" className="p-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
            <span className="text-blue-600">📘</span> 페이스북
          </h3>
          <div className="bg-[#f0f2f5] p-3 rounded-lg">
            <div className="bg-white rounded-lg overflow-hidden border border-gray-200">
              {og.image && (
                <div className="aspect-[1.91/1] bg-gray-100">
                  <img
                    src={og.image}
                    alt="OG Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                </div>
              )}
              <div className="p-3 bg-[#f0f2f5]">
                <p className="text-xs text-gray-500 uppercase">{new URL(og.url || 'https://example.com').hostname}</p>
                <p className="text-sm font-semibold text-[#1d2129] mt-1 line-clamp-2">{og.title}</p>
                <p className="text-xs text-gray-500 mt-1 line-clamp-1">{og.description}</p>
              </div>
            </div>
          </div>
        </Card>

        {/* 트위터 */}
        <Card variant="bordered" className="p-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
            <span>𝕏</span> 트위터/X
          </h3>
          <div className="bg-black p-3 rounded-lg">
            <div className="bg-black rounded-xl overflow-hidden border border-gray-800">
              {og.image && (
                <div className="aspect-[2/1] bg-gray-900">
                  <img
                    src={og.image}
                    alt="OG Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                </div>
              )}
              <div className="p-3">
                <p className="text-sm text-white line-clamp-2">{og.title}</p>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{og.description}</p>
                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                  <span>🔗</span> {new URL(og.url || 'https://example.com').hostname}
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* 메타 태그 출력 */}
      <Card variant="bordered" className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">메타 태그 코드</h3>
          <CopyButton text={metaTags} />
        </div>
        <pre className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-xs font-mono overflow-x-auto whitespace-pre-wrap">
          {metaTags}
        </pre>
      </Card>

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
          📱 카톡으로 링크 보낼 때 보이는 그 카드, 미리 만들어보기
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">SNS 공유 시 보이는 썸네일 카드를 결정하는 것이 바로 Open Graph 태그입니다.</strong>{' '}
          <code className={codeCls}>og:title</code>, <code className={codeCls}>og:description</code>, <code className={codeCls}>og:image</code>, <code className={codeCls}>og:url</code>을 입력하면 <strong>카카오톡·페이스북·X(트위터)</strong> 세 플랫폼에서 어떻게 보일지 실시간 시뮬레이션됩니다.
          <code className={codeCls}>&lt;head&gt;</code>에 그대로 붙여넣을 수 있는 메타 태그 코드까지 자동 생성하며, 입력값은 <strong>브라우저 안에서만</strong> 처리됩니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 Open Graph는 어떻게 동작하나요?
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Open Graph 프로토콜은 원래 페이스북이 만든 규격으로, 웹페이지가 &quot;나를 공유하면 이 제목·설명·이미지로 보여줘&quot;라고 스스로 알려주는 방법입니다.
          누군가 메신저나 SNS에 링크를 붙여넣으면, 해당 서비스의 서버(크롤러)가 그 URL의 HTML을 내려받아 <code className={codeCls}>&lt;head&gt;</code> 안의 og 메타 태그를 읽고 카드를 만듭니다.
        </p>
        <p className="text-sm leading-relaxed">
          중요한 점은 이 과정이 <strong>사용자의 브라우저가 아니라 플랫폼 서버에서</strong> 일어난다는 것입니다. 그래서 자바스크립트가 실행된 뒤에야 메타 태그가 붙는 구조라면 크롤러가 태그를 못 볼 수 있고,
          로그인이 필요한 페이지나 크롤러 접근을 막은 페이지도 카드가 비어 보일 수 있습니다. 서버에서 렌더링되거나 정적으로 생성된 HTML에 태그가 들어 있어야 가장 안정적입니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>og:title / og:site_name 입력</strong> — 카드 헤드라인이 될 제목과 사이트 이름을 적습니다.</li>
          <li><strong>og:description 입력</strong> — 제목 아래에 붙는 한두 줄 설명입니다. 미리보기에서 몇 줄째에 말줄임(…)이 생기는지 확인하세요.</li>
          <li><strong>og:image에 이미지 URL 붙여넣기</strong> — 이미 업로드된 이미지의 전체 주소를 넣으면 세 카드에 바로 반영됩니다. 이미지를 불러오지 못하면 이미지 영역이 숨겨집니다.</li>
          <li><strong>og:url과 og:type 선택</strong> — og:url의 도메인이 카드 하단(또는 상단)에 표시됩니다. og:type은 website, article, product, profile, video 중에서 고를 수 있습니다.</li>
          <li><strong>미리보기 비교 후 코드 복사</strong> — 카카오톡·페이스북·X 카드를 나란히 보고 문구를 다듬은 다음, 복사 버튼으로 메타 태그 코드를 가져가 페이지 <code className={codeCls}>&lt;head&gt;</code>에 넣습니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 주요 OG 태그와 권장값
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">태그</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">설명</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">권장 값</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">og:title</td><td>페이지 제목 (카드 헤드라인)</td><td>60자 이내</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">og:description</td><td>페이지 설명 (서브 텍스트)</td><td>160자 이내</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">og:image</td><td>미리보기 이미지 URL</td><td>1200×630px</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">og:url</td><td>정식 URL (canonical)</td><td>절대 경로</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">og:type</td><td>콘텐츠 유형</td><td>website / article 등</td></tr>
              <tr><td className="py-2 px-2 font-mono">og:site_name</td><td>사이트 이름</td><td>브랜드명 짧게</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          글자 수는 공식 제한이 아니라 대부분의 카드에서 잘리지 않도록 잡는 일반적인 기준입니다. 실제로 몇 글자에서 잘리는지는 플랫폼과 기기 화면 폭에 따라 달라집니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧾 생성되는 코드 예시
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          이 도구는 og 태그 6개와 X용 twitter 태그 4개를 한 번에 만들어 줍니다. twitter:card는 큰 이미지 카드인 <code className={codeCls}>summary_large_image</code>로 고정되어 있고,
          twitter:title·description·image에는 og 태그와 같은 값이 들어갑니다. 예를 들어 블로그 글이라면 아래와 비슷한 형태가 됩니다.
        </p>
        <pre className="p-3 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-lg text-xs font-mono overflow-x-auto whitespace-pre-wrap">
          {'<meta property="og:title" content="주말 캠핑 준비물 체크리스트" />\n<meta property="og:type" content="article" />\n<meta property="og:image" content="https://example.com/og/camping.jpg" />\n<meta name="twitter:card" content="summary_large_image" />'}
        </pre>
        <p className="text-sm leading-relaxed mt-3">
          og 태그는 <code className={codeCls}>property</code> 속성을, twitter 태그는 <code className={codeCls}>name</code> 속성을 쓰는 점이 다릅니다. 생성된 코드를 그대로 복사하면 이 차이가 이미 반영되어 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🖼️ 1200×630 이미지를 만들 때 챙겨야 할 것들
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>비율 1.91:1</strong> — 1200×630px이 표준. 정사각형 이미지는 카카오톡에서 위/아래가 잘리는 일이 흔합니다.</li>
          <li><strong>파일 크기</strong> — 5MB 이하지만, 빠른 로딩을 위해 1MB 미만(보통 200~500KB)이 좋습니다. 사진 위주라면 PNG보단 JPG 80% 품질이 용량 대비 효율이 좋습니다.</li>
          <li><strong>중요 정보는 중앙 60% 안</strong> — 플랫폼마다 크롭 영역이 미세하게 달라서 가장자리는 잘릴 수 있습니다. 이 도구의 X 미리보기는 2:1, 나머지는 1.91:1로 잘라 보여주니 비교해 보세요.</li>
          <li><strong>텍스트는 적게</strong> — 페이스북 광고에서 예전에 쓰이던 &quot;텍스트 20% 이하&quot; 권고는 지금은 강제 규정이 아니지만, 작은 썸네일에서 글자가 뭉개지지 않도록 문구를 짧고 크게 두는 편이 좋습니다.</li>
          <li><strong>HTTPS 절대 URL</strong> — 상대 경로(/og.png)는 외부 크롤러가 해석하지 못합니다. 반드시 <span className="font-mono">https://</span>로 시작하는 전체 주소.</li>
          <li><strong>og:image:width / og:image:height</strong>도 같이 적어주면 일부 플랫폼이 이미지를 다 받기 전에 카드 크기를 잡을 수 있습니다. (이 도구가 생성하는 코드에는 포함되지 않으니 필요하면 직접 추가하세요.)</li>
        </ul>
      </section>

      <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 p-4 text-sm">
        <p className="font-semibold text-amber-900 dark:text-amber-200 mb-1">⚠️ 캐시 함정</p>
        <p className="text-amber-800 dark:text-amber-300">
          OG 태그를 수정해도 카카오톡·페이스북·X는 <strong>이전 정보를 한동안 캐시</strong>합니다.
          카카오는 <strong>카카오 디벨로퍼스의 OG 캐시 초기화 도구</strong>, 페이스북은 <strong>Sharing Debugger</strong>로 강제 갱신할 수 있습니다. X는 별도 갱신 수단이 제한적이라, 시간이 지나 다시 수집되기를 기다려야 하는 경우가 많습니다.
        </p>
      </div>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💬 플랫폼별 동작 차이
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium text-gray-900 dark:text-white mb-1">카카오톡</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">og 태그를 그대로 사용. 캐시가 강해서 수정 후 카카오 디벨로퍼스의 OG 캐시 초기화 도구로 비워야 할 때가 많습니다. 미리보기에서는 사이트 이름이 카드 상단에 표시됩니다.</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium text-gray-900 dark:text-white mb-1">페이스북</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Sharing Debugger에서 &quot;Scrape Again&quot;을 눌러야 새 정보 반영. 미리보기처럼 도메인이 대문자로 위에, 설명은 한 줄 정도로 짧게 표시되는 형태입니다.</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium text-gray-900 dark:text-white mb-1">X (트위터)</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">twitter:card 태그가 우선. summary_large_image면 큰 카드, summary면 작은 카드. 이 도구는 큰 카드 기준으로 미리보기를 보여줍니다.</p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💼 이런 상황에서 쓰기 좋아요
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>배포 전 문구 점검</strong> — 새 랜딩 페이지나 이벤트 페이지를 올리기 전에 제목이 몇 줄에서 잘리는지, 설명이 너무 길지 않은지 미리 확인할 수 있습니다.</li>
          <li><strong>썸네일 시안 비교</strong> — 디자이너가 만든 이미지 시안 URL을 번갈아 넣어 보면서 카톡 카드와 X 카드에서 어느 쪽이 덜 잘리는지 비교할 수 있습니다.</li>
          <li><strong>기획·마케팅 공유용</strong> — 개발자가 아니어도 문구를 바꿔 가며 카드 모양을 보고, 확정된 메타 태그 코드를 그대로 개발팀에 전달할 수 있습니다.</li>
          <li><strong>메타 태그 초안 작성</strong> — 정적 사이트나 블로그 템플릿에 넣을 기본 og/twitter 태그 세트를 빠르게 만들 때 출발점으로 쓰기 좋습니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 알아두면 좋은 한계
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>이 도구는 입력한 값으로 카드 모양을 <strong>흉내 낸 시뮬레이션</strong>입니다. 실제 URL을 크롤링해서 태그를 읽어오지는 않으며, 각 플랫폼의 디자인 변경이나 기기별 차이까지 똑같이 재현하지는 않습니다.</li>
          <li>생성 코드에는 입력값이 그대로 들어갑니다. 제목이나 설명에 큰따옴표(&quot;)가 있으면 속성 값이 깨질 수 있으니 <code className={codeCls}>&amp;quot;</code>로 바꾸거나 다른 따옴표를 쓰세요.</li>
          <li>og:url은 도메인 표시용으로만 쓰이므로, 실제 서비스에서는 페이지의 canonical 주소와 같은 값을 넣는 것이 좋습니다.</li>
          <li>최종 확인은 배포 후 각 플랫폼의 공식 디버거나 실제 공유 화면에서 한 번 더 하는 것을 권장합니다.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: 'OG 태그를 수정했는데 카카오톡 미리보기가 여전히 옛날 그대로예요',
            answer: '카카오톡은 og 정보를 자체 캐시에 보관합니다. 카카오 디벨로퍼스의 OG 캐시 초기화 도구(developers.kakao.com/tool/clear/og)에 URL을 넣고 캐시를 비운 뒤 다시 공유해 보세요. 페이스북은 Sharing Debugger에서 같은 방식으로 다시 수집할 수 있습니다.',
          },
          {
            question: 'og:image는 꼭 절대 URL이어야 하나요? /images/og.png는 안 되나요?',
            answer: '네, 외부 크롤러는 상대 경로를 제대로 해석하지 못하는 경우가 많기 때문에 https:// 로 시작하는 전체 URL을 쓰는 것이 안전합니다. 이미지가 로그인 없이 누구나 열 수 있는 주소인지도 함께 확인하세요.',
          },
          {
            question: 'twitter:card 태그와 og 태그를 둘 다 넣어야 하나요?',
            answer: 'X(트위터)는 og 태그를 폴백으로 읽지만, twitter:* 태그가 있으면 그쪽을 우선합니다. 일관된 결과를 원한다면 og 태그 + twitter:card / twitter:title / twitter:description / twitter:image를 함께 적어두는 게 안전하고, 이 도구도 그 조합으로 코드를 만들어 줍니다.',
          },
          {
            question: '동적으로 URL마다 다른 OG 이미지를 만들고 싶어요',
            answer: 'Next.js라면 app/opengraph-image.tsx 또는 @vercel/og를 쓰면 페이지별 동적 이미지를 만들 수 있고, 다른 프레임워크에서는 satori 같은 라이브러리로 이미지를 생성하는 방식이 흔합니다. 본 도구는 만들어진 이미지 URL을 넣어 카드 모양을 미리 보는 용도로 사용하세요.',
          },
          {
            question: '내 이미지가 미리보기에 안 나와요',
            answer: '이미지 URL을 브라우저가 불러오지 못하면 미리보기에서 이미지 영역이 숨겨집니다. 주소 오타, 비공개 저장소, 핫링크 차단 설정 등을 확인해 보세요. 브라우저에서 해당 URL을 직접 열었을 때 이미지가 바로 보여야 합니다.',
          },
        ]}
      />
    </div>
  );
}
