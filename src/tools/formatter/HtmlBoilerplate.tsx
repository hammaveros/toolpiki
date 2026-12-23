'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { Textarea } from '@/components/ui/Textarea';
import { FaqSection } from '@/components/ui/FaqItem';

interface Options {
  doctype: 'html5' | 'html4' | 'xhtml';
  lang: 'ko' | 'en' | 'ja' | 'zh';
  charset: 'utf-8' | 'euc-kr';
  viewport: boolean;
  favicon: boolean;
  openGraph: boolean;
  twitter: boolean;
  css: 'none' | 'tailwind' | 'bootstrap' | 'reset';
  js: 'none' | 'jquery' | 'alpine';
  analytics: boolean;
}

export function HtmlBoilerplate() {
  const [options, setOptions] = useState<Options>({
    doctype: 'html5',
    lang: 'ko',
    charset: 'utf-8',
    viewport: true,
    favicon: true,
    openGraph: false,
    twitter: false,
    css: 'none',
    js: 'none',
    analytics: false,
  });

  const [title, setTitle] = useState('My Website');
  const [description, setDescription] = useState('웹사이트 설명');

  const generatedHtml = useMemo(() => {
    const lines: string[] = [];

    // DOCTYPE
    if (options.doctype === 'html5') {
      lines.push('<!DOCTYPE html>');
    } else if (options.doctype === 'html4') {
      lines.push('<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN" "http://www.w3.org/TR/html4/loose.dtd">');
    } else {
      lines.push('<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Strict//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-strict.dtd">');
    }

    // HTML tag
    lines.push(`<html lang="${options.lang}">`);
    lines.push('<head>');

    // Charset
    lines.push(`  <meta charset="${options.charset}">`) ;

    // Viewport
    if (options.viewport) {
      lines.push('  <meta name="viewport" content="width=device-width, initial-scale=1.0">');
    }

    // Title and meta
    lines.push(`  <title>${title}</title>`);
    lines.push(`  <meta name="description" content="${description}">`);

    // Favicon
    if (options.favicon) {
      lines.push('  <link rel="icon" type="image/x-icon" href="/favicon.ico">');
      lines.push('  <link rel="apple-touch-icon" href="/apple-touch-icon.png">');
    }

    // Open Graph
    if (options.openGraph) {
      lines.push('');
      lines.push('  <!-- Open Graph / Facebook -->');
      lines.push('  <meta property="og:type" content="website">');
      lines.push('  <meta property="og:url" content="https://example.com/">');
      lines.push(`  <meta property="og:title" content="${title}">`);
      lines.push(`  <meta property="og:description" content="${description}">`);
      lines.push('  <meta property="og:image" content="https://example.com/og-image.jpg">');
    }

    // Twitter
    if (options.twitter) {
      lines.push('');
      lines.push('  <!-- Twitter -->');
      lines.push('  <meta name="twitter:card" content="summary_large_image">');
      lines.push('  <meta name="twitter:url" content="https://example.com/">');
      lines.push(`  <meta name="twitter:title" content="${title}">`);
      lines.push(`  <meta name="twitter:description" content="${description}">`);
      lines.push('  <meta name="twitter:image" content="https://example.com/twitter-image.jpg">');
    }

    // CSS
    if (options.css !== 'none') {
      lines.push('');
      if (options.css === 'tailwind') {
        lines.push('  <!-- Tailwind CSS -->');
        lines.push('  <script src="https://cdn.tailwindcss.com"></script>');
      } else if (options.css === 'bootstrap') {
        lines.push('  <!-- Bootstrap CSS -->');
        lines.push('  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">');
      } else if (options.css === 'reset') {
        lines.push('  <!-- CSS Reset -->');
        lines.push('  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/modern-normalize@2.0.0/modern-normalize.min.css">');
      }
    }

    lines.push('</head>');
    lines.push('<body>');
    lines.push('');
    lines.push('  <h1>Hello World</h1>');
    lines.push('');

    // JS Libraries
    if (options.js !== 'none') {
      if (options.js === 'jquery') {
        lines.push('  <!-- jQuery -->');
        lines.push('  <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>');
      } else if (options.js === 'alpine') {
        lines.push('  <!-- Alpine.js -->');
        lines.push('  <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>');
      }
    }

    // Bootstrap JS
    if (options.css === 'bootstrap') {
      lines.push('  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>');
    }

    // Google Analytics
    if (options.analytics) {
      lines.push('');
      lines.push('  <!-- Google Analytics -->');
      lines.push('  <script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>');
      lines.push('  <script>');
      lines.push('    window.dataLayer = window.dataLayer || [];');
      lines.push('    function gtag(){dataLayer.push(arguments);}');
      lines.push("    gtag('js', new Date());");
      lines.push("    gtag('config', 'G-XXXXXXXXXX');");
      lines.push('  </script>');
    }

    lines.push('</body>');
    lines.push('</html>');

    return lines.join('\n');
  }, [options, title, description]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        <div className="flex flex-col space-y-4">
          <Card variant="bordered" className="p-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">기본 설정</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">제목</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">설명</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">언어</label>
                  <select
                    value={options.lang}
                    onChange={(e) => setOptions({ ...options, lang: e.target.value as Options['lang'] })}
                    className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                  >
                    <option value="ko">한국어</option>
                    <option value="en">영어</option>
                    <option value="ja">일본어</option>
                    <option value="zh">중국어</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">문자셋</label>
                  <select
                    value={options.charset}
                    onChange={(e) => setOptions({ ...options, charset: e.target.value as Options['charset'] })}
                    className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                  >
                    <option value="utf-8">UTF-8</option>
                    <option value="euc-kr">EUC-KR</option>
                  </select>
                </div>
              </div>
            </div>
          </Card>

          <Card variant="bordered" className="p-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">옵션</h3>
            <div className="space-y-2">
              {[
                { key: 'viewport', label: 'Viewport 메타태그' },
                { key: 'favicon', label: 'Favicon 링크' },
                { key: 'openGraph', label: 'Open Graph (SNS 공유)' },
                { key: 'twitter', label: 'Twitter Card' },
                { key: 'analytics', label: 'Google Analytics' },
              ].map(({ key, label }) => (
                <label key={key} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={options[key as keyof Options] as boolean}
                    onChange={(e) => setOptions({ ...options, [key]: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <span className="text-sm">{label}</span>
                </label>
              ))}
            </div>
          </Card>

          <Card variant="bordered" className="p-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">라이브러리</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">CSS</label>
                <select
                  value={options.css}
                  onChange={(e) => setOptions({ ...options, css: e.target.value as Options['css'] })}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                >
                  <option value="none">없음</option>
                  <option value="tailwind">Tailwind CSS</option>
                  <option value="bootstrap">Bootstrap 5</option>
                  <option value="reset">CSS Reset</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">JavaScript</label>
                <select
                  value={options.js}
                  onChange={(e) => setOptions({ ...options, js: e.target.value as Options['js'] })}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                >
                  <option value="none">없음</option>
                  <option value="jquery">jQuery</option>
                  <option value="alpine">Alpine.js</option>
                </select>
              </div>
            </div>
          </Card>
        </div>

        <div className="flex flex-col">
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              생성된 HTML
            </label>
            <CopyButton text={generatedHtml} />
          </div>
          <Textarea
            value={generatedHtml}
            readOnly
            rows={30}
            className="font-mono text-sm bg-gray-50 dark:bg-gray-800/50 flex-1"
          />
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
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🏗️ HTML 보일러플레이트란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">새 웹페이지에 필요한 기본 HTML 구조를 몇 번의 클릭으로 만들어줍니다.</strong>{' '}
          <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">DOCTYPE</code>, 메타태그, <strong>문자셋·뷰포트</strong>,
          <strong> Open Graph·Twitter Card</strong>, CSS/JS 라이브러리 CDN까지 옵션으로 추가합니다.
          표준을 준수하는 HTML 시작점을 즉시 확보하세요.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 포함 가능한 요소
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium mb-1">기본 메타태그</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">charset, viewport, description</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium mb-1">소셜 미디어</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Open Graph, Twitter Card</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium mb-1">CSS 프레임워크</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Tailwind, Bootstrap, CSS Reset</p>
          </div>
          <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded">
            <p className="font-medium mb-1">JS 라이브러리</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">jQuery, Alpine.js</p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 HTML 템플릿 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>viewport</strong> — 모바일 반응형에 <strong>필수</strong>, 항상 포함 권장</li>
          <li><strong>description</strong> — 검색 엔진에 표시되는 설명, <strong>SEO에 직결</strong></li>
          <li><strong>Open Graph</strong> — 카카오톡·페이스북 공유 시 <strong>썸네일 미리보기</strong></li>
          <li><strong>Tailwind CDN</strong> — 빠른 프로토타이핑용, 프로덕션은 <strong>빌드 버전</strong> 사용</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>기본 설정</strong>에서 페이지 제목과 설명을 입력합니다. 입력값은 {'<title>'}과 description 메타태그에 바로 반영됩니다.</li>
          <li><strong>언어</strong>(한국어·영어·일본어·중국어)와 <strong>문자셋</strong>(UTF-8·EUC-KR)을 고릅니다. 언어는 {'<html lang="...">'} 속성으로 들어갑니다.</li>
          <li><strong>옵션</strong>에서 Viewport, Favicon, Open Graph, Twitter Card, Google Analytics 중 필요한 항목만 체크합니다.</li>
          <li><strong>라이브러리</strong>에서 CSS(Tailwind·Bootstrap 5·CSS Reset)와 JavaScript(jQuery·Alpine.js)를 선택합니다.</li>
          <li>오른쪽 <strong>생성된 HTML</strong> 영역에서 결과를 확인하고 복사 버튼으로 가져가 index.html 등으로 저장하면 됩니다.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          설정을 바꿀 때마다 결과가 실시간으로 다시 만들어지므로, 옵션을 하나씩 켜고 끄면서 어떤 태그가 추가되는지 비교해 보면 각 태그의 역할을 익히는 데도 도움이 됩니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 생성되는 코드 구조 이해하기
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          생성 결과는 크게 {'<head>'}와 {'<body>'} 두 영역으로 나뉩니다. {'<head>'}에는 브라우저와 검색 엔진, SNS가 읽는 정보가 들어가고, {'<body>'}에는 화면에 보이는 내용과 스크립트가 들어갑니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">태그</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">역할</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-mono text-xs">{'<!DOCTYPE html>'}</td>
                <td className="px-3 py-2">브라우저가 표준 모드로 렌더링하도록 알림. 빠지면 호환(쿼크) 모드로 동작할 수 있음</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-mono text-xs">{'<meta charset>'}</td>
                <td className="px-3 py-2">문서 인코딩 지정. 한글 깨짐을 막으려면 {'<head>'} 앞쪽에 두는 것이 원칙</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-mono text-xs">{'<meta name="viewport">'}</td>
                <td className="px-3 py-2">모바일에서 화면 폭에 맞춰 표시. 없으면 데스크톱 폭으로 축소되어 보임</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-mono text-xs">{'<link rel="icon">'}</td>
                <td className="px-3 py-2">브라우저 탭 아이콘(favicon.ico)과 iOS 홈 화면 아이콘(apple-touch-icon.png) 경로</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-mono text-xs">og:* / twitter:*</td>
                <td className="px-3 py-2">링크 공유 시 표시되는 제목·설명·이미지 카드 정보</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-mono text-xs">{'<script>'}</td>
                <td className="px-3 py-2">jQuery·Alpine.js·Bootstrap JS·Analytics는 {'<body>'} 하단에 배치되어 화면 표시를 막지 않음</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎯 이런 상황에 쓰기 좋아요
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>빠른 프로토타입</strong> — Tailwind나 Bootstrap CDN을 붙인 HTML 한 장으로 아이디어를 바로 화면에 띄워볼 때</li>
          <li><strong>랜딩 페이지·이벤트 페이지</strong> — Open Graph와 Twitter Card를 켜서 공유용 메타태그를 한 번에 준비할 때</li>
          <li><strong>HTML 학습</strong> — 옵션을 켜고 끄며 표준 문서 구조와 메타태그의 의미를 직접 확인할 때</li>
          <li><strong>레거시 환경 대응</strong> — EUC-KR 인코딩을 쓰는 기존 시스템에 맞춰 페이지를 만들어야 할 때</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 복사 후 꼭 확인할 것
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>og:url, og:image, twitter:image에는 <strong>example.com 예시 주소</strong>가 들어 있으므로 실제 도메인과 이미지 경로로 바꿔야 합니다.</li>
          <li>Google Analytics의 <strong>G-XXXXXXXXXX</strong>는 자리표시자입니다. 본인 측정 ID로 교체하지 않으면 데이터가 수집되지 않습니다.</li>
          <li>Favicon 링크는 사이트 루트의 /favicon.ico, /apple-touch-icon.png를 가정하므로 해당 파일을 직접 준비해야 합니다.</li>
          <li>제목·설명에 큰따옴표(&quot;)를 넣으면 속성 값이 중간에 끊길 수 있습니다. 필요하면 &amp;quot;로 바꿔 주세요.</li>
          <li>EUC-KR은 기존 시스템 호환용입니다. 새 프로젝트라면 웹 표준 권장값인 UTF-8을 쓰는 편이 안전합니다.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
        <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 실무 팁</p>
        <p className="text-blue-800 dark:text-blue-300">
          <code className="px-1 py-0.5 rounded bg-blue-100 dark:bg-blue-900/40 text-xs font-mono">og:image</code>는 <strong>1200x630</strong> 비율을 권장합니다. 카카오톡은 캐시가 강해 한 번 잘못 노출되면 <strong>며칠간</strong> 잘못된 이미지가 보입니다.
          공유 전 페북 디버거로 미리 확인하세요.
        </p>
      </div>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: 'HTML5와 XHTML의 차이점은 무엇인가요?',
            answer: 'HTML5는 현대 웹 표준으로 더 유연한 문법을 허용합니다. XHTML은 XML 기반으로 더 엄격한 문법을 요구하며, 태그 닫기와 속성 따옴표가 필수입니다. 새 프로젝트는 HTML5 사용을 권장합니다.',
          },
          {
            question: 'CDN 대신 로컬 파일을 사용해야 하나요?',
            answer: '프로토타이핑에는 CDN이 편리하지만, 프로덕션에서는 빌드 도구를 통해 로컬 번들링하는 것이 성능과 안정성 면에서 유리합니다.',
          },
          {
            question: 'Google Analytics 코드는 어디에 넣어야 하나요?',
            answer: '보통 </body> 직전에 넣지만, Google은 <head> 내부 삽입을 권장합니다. 이 도구는 body 하단에 생성하며, 필요시 위치를 수동 조정하세요.',
          },
          {
            question: 'Bootstrap을 선택하면 JS 파일도 따로 추가해야 하나요?',
            answer: '아니요. Bootstrap 5를 고르면 CSS 링크와 함께 bootstrap.bundle.min.js가 body 하단에 자동으로 들어갑니다. 번들 버전이라 드롭다운·툴팁에 필요한 Popper도 포함되어 있습니다.',
          },
          {
            question: 'lang 속성은 왜 지정해야 하나요?',
            answer: '스크린 리더가 올바른 발음 규칙으로 읽고, 브라우저 번역 기능과 검색 엔진이 페이지 언어를 판단하는 데 참고합니다. 접근성 측면에서도 지정하는 것이 권장됩니다.',
          },
        ]}
      />
    </div>
  );
}
