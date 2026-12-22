// AdSense 정책상 회색지대 도구의 슬러그 모음.
// 검색 엔진 인덱스에서 제외(noindex)하고, 페이지 내 광고 슬롯도 노출하지 않는다.
// 사주/운세/타로/궁합/심리테스트/복권/실시간 채팅 등이 해당된다.

export const NOINDEX_SLUGS_KR: ReadonlySet<string> = new Set([
  'saju-reading',
  'saju-compatibility',
  'team-saju',
  'daily-tarot',
  'birthday-compatibility',
  'name-compatibility',
  'fortune-cookie',
  'lotto-generator',
  'chat',
  // 검색 의도 약한 미니게임/위젯 (AdSense thin content 대응)
  'color-perception-test',
  'shell-game',
  'typing-practice',
  'order-picker',
  'letter-qr',
  'number-guess',
  // 추천형 도구 (사용자 행동 중심, SEO 약함)
  'weekend-recommender',
  'rest-recommender',
  // 오락/위젯형 도구 (검색 의도 약함, AdSense thin content 대응 - 2차 솎기)
  'timing-test',
  'typing-game',
  'pros-cons-comparator',
  // 재색인(2026-07): 검색 수요 크고 SeoContent 충실 → 색인/광고 복귀
  //   nickname-generator, ladder-game, random-decision-maker,
  //   roulette-selector, reaction-time-test, team-picker, menu-recommender
  // 3차 솎기(2026-12): 사이트 전체 '크롤링됨/발견됨-색인 안 됨' 대응.
  //   중복 기능·위젯형·검색 의도 약한 도구는 색인/크롤 대상에서 빼서 핵심 도구에 평가를 집중한다.
  'random-string-generator',
  'line-number',
  'emoji-picker',
  'ascii-converter',
  'html-boilerplate',
  'html-preview',
  'code-diff',
  'image-rotate',
  'color-blindness-image',
  'batch-color-converter',
  'color-blender',
  'border-radius-generator',
  'timer',
  'server-time',
  'screen-ruler',
  'metronome',
  'white-noise',
  'pomodoro-timer',
  'meeting-cost-calculator',
  'random-decision-maker',
  'menu-recommender',
  'webcam-photobooth',
]);

export const NOINDEX_SLUGS_EN: ReadonlySet<string> = new Set([
  'daily-horoscope-en',
  'love-calculator-en',
  'ship-name-generator-en',
  'us-lotto-generator-en',
  'personality-color-quiz-en',
  // 검색 의도 약한 미니게임/위젯 (AdSense thin content 대응)
  'color-perception-test-en',
  'shell-game-en',
  'typing-practice-en',
  'order-picker-en',
  'letter-qr-en',
  'number-guess-en',
  // 오락/위젯형 도구 (검색 의도 약함, AdSense thin content 대응 - 2차 솎기)
  'timing-test-en',
  'typing-game-en',
  'pros-cons-comparator-en',
  // 재색인(2026-07): ladder-game-en, random-decision-maker-en,
  //   roulette-selector-en, reaction-time-test-en, team-picker-en → 색인/광고 복귀
  // 3차 솎기(2026-12): KR 과 동일 기준
  'random-string-generator-en',
  'line-number-en',
  'emoji-picker-en',
  'ascii-converter-en',
  'html-boilerplate-en',
  'html-preview-en',
  'code-diff-en',
  'image-rotate-en',
  'color-blindness-image-en',
  'batch-color-converter-en',
  'color-blender-en',
  'border-radius-generator-en',
  'timer-en',
  'server-time-en',
  'screen-ruler-en',
  'metronome-en',
  'white-noise-en',
  'pomodoro-timer-en',
  'meeting-cost-calculator-en',
  'random-decision-maker-en',
  'webcam-photobooth-en',
]);

// 라우트 단위로 noindex/광고 미노출되는 정적 경로 (locale prefix 제외한 형태)
// /letter 는 letter-qr 결과 뷰어라 고유 콘텐츠가 없다(크롤러엔 "불러오는 중"만 노출됨).
export const NOINDEX_STATIC_PATHS: readonly string[] = ['/chat', '/letter'];

export function isRestrictedSlug(slug: string): boolean {
  return NOINDEX_SLUGS_KR.has(slug) || NOINDEX_SLUGS_EN.has(slug);
}

// 주어진 pathname이 광고 미노출 + noindex 대상인지 판별한다.
// pathname 예시:
//   /chat, /en/chat
//   /tools/saju-reading, /en/tools/daily-horoscope-en
export function isRestrictedPath(pathname: string): boolean {
  if (!pathname) return false;
  const normalized = pathname.replace(/\/$/, '') || '/';
  const stripped = normalized.startsWith('/en') ? normalized.slice(3) || '/' : normalized;
  if (NOINDEX_STATIC_PATHS.includes(stripped)) return true;
  const match = normalized.match(/^(?:\/en)?\/tools\/([^/]+)$/);
  if (match && isRestrictedSlug(match[1])) return true;
  return false;
}

// 블로그 글 색인 대상 판별.
// 도구 1:1 홍보형 글(같은 템플릿으로 대량 작성)은 대량 생성 콘텐츠로 판정될 위험이 커서 noindex + sitemap 제외.
// 독립형 정보성 롱폼(category '가이드')만 색인한다. 회색지대 도구 관련 글은 가이드여도 제외.
export const INDEXABLE_BLOG_CATEGORIES: ReadonlySet<string> = new Set(['가이드', 'Guide']);

export function isIndexableBlogPost(post: { category: string; toolSlug: string }): boolean {
  return INDEXABLE_BLOG_CATEGORIES.has(post.category) && !isRestrictedSlug(post.toolSlug);
}
