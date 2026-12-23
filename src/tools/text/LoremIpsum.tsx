'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';
import { Textarea } from '@/components/ui/Textarea';
import { CopyButton } from '@/components/ui/CopyButton';
import { cn } from '@/lib/utils/cn';

type Language = 'latin' | 'korean';
type Unit = 'paragraphs' | 'sentences' | 'words';

const LATIN_WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
  'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
  'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud',
  'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo',
  'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate',
  'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint',
  'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia',
  'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum', 'at', 'vero', 'eos',
  'accusamus', 'iusto', 'odio', 'dignissimos', 'ducimus', 'blanditiis',
  'praesentium', 'voluptatum', 'deleniti', 'atque', 'corrupti', 'quos',
  'dolores', 'quas', 'molestias', 'excepturi', 'obcaecati', 'cupiditate',
];

const KOREAN_WORDS = [
  '그리고', '하지만', '그러나', '또한', '따라서', '그래서', '왜냐하면', '만약',
  '우리는', '그들은', '이것은', '저것은', '무엇이', '어디서', '언제나', '항상',
  '세상에는', '사람들이', '생각하는', '방법으로', '문제를', '해결할', '수있다',
  '행복을', '찾아서', '여행을', '떠나는', '사람들', '마음속', '깊은곳',
  '아름다운', '자연의', '풍경을', '바라보며', '평화로운', '시간을', '보내다',
  '미래에는', '더나은', '세상이', '펼쳐질', '것이라', '믿으며', '오늘도',
  '열심히', '노력하는', '모든이들', '응원한다', '꿈을향해', '나아가는',
  '발걸음', '멈추지', '않기를', '바란다', '희망찬', '내일을', '위하여',
  '함께', '손잡고', '걸어가자', '어둠속', '빛나는', '별처럼', '우리도',
];

function getSecureRandom(max: number): number {
  if (typeof window !== 'undefined' && window.crypto) {
    const array = new Uint32Array(1);
    window.crypto.getRandomValues(array);
    return array[0] % max;
  }
  return Math.floor(Math.random() * max);
}

function pickRandom<T>(arr: T[]): T {
  return arr[getSecureRandom(arr.length)];
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function generateSentence(words: string[], minWords: number, maxWords: number): string {
  const count = minWords + getSecureRandom(maxWords - minWords + 1);
  const sentence: string[] = [];

  for (let i = 0; i < count; i++) {
    sentence.push(pickRandom(words));
  }

  return capitalize(sentence.join(' ')) + '.';
}

function generateParagraph(words: string[], minSentences: number, maxSentences: number): string {
  const count = minSentences + getSecureRandom(maxSentences - minSentences + 1);
  const sentences: string[] = [];

  for (let i = 0; i < count; i++) {
    sentences.push(generateSentence(words, 8, 15));
  }

  return sentences.join(' ');
}

function generateLorem(
  language: Language,
  unit: Unit,
  count: number,
  startWithLorem: boolean
): string {
  const words = language === 'latin' ? LATIN_WORDS : KOREAN_WORDS;

  if (unit === 'words') {
    const result: string[] = [];
    for (let i = 0; i < count; i++) {
      result.push(pickRandom(words));
    }
    if (startWithLorem && language === 'latin') {
      result[0] = 'lorem';
      if (result.length > 1) result[1] = 'ipsum';
    }
    return capitalize(result.join(' ')) + '.';
  }

  if (unit === 'sentences') {
    const sentences: string[] = [];
    for (let i = 0; i < count; i++) {
      sentences.push(generateSentence(words, 8, 15));
    }
    if (startWithLorem && language === 'latin' && sentences.length > 0) {
      sentences[0] = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';
    }
    return sentences.join(' ');
  }

  // paragraphs
  const paragraphs: string[] = [];
  for (let i = 0; i < count; i++) {
    paragraphs.push(generateParagraph(words, 4, 7));
  }
  if (startWithLorem && language === 'latin' && paragraphs.length > 0) {
    paragraphs[0] = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. ' + paragraphs[0];
  }
  return paragraphs.join('\n\n');
}

export function LoremIpsum() {
  const [language, setLanguage] = useState<Language>('latin');
  const [unit, setUnit] = useState<Unit>('paragraphs');
  const [count, setCount] = useState(3);
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [result, setResult] = useState('');

  const handleGenerate = useCallback(() => {
    setResult(generateLorem(language, unit, count, startWithLorem));
  }, [language, unit, count, startWithLorem]);

  return (
    <div className="space-y-2">
      <Card variant="bordered" className="p-5">
        <div className="space-y-4">
          {/* 언어 선택 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              언어
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setLanguage('latin')}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                  language === 'latin'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700'
                )}
              >
                라틴어 (Lorem Ipsum)
              </button>
              <button
                onClick={() => setLanguage('korean')}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                  language === 'korean'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700'
                )}
              >
                한글
              </button>
            </div>
          </div>

          {/* 단위 선택 */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                단위
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as Unit)}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
              >
                <option value="paragraphs">문단</option>
                <option value="sentences">문장</option>
                <option value="words">단어</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                개수
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={count}
                onChange={(e) => setCount(Math.max(1, Math.min(100, parseInt(e.target.value) || 1)))}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
              />
            </div>
            {language === 'latin' && (
              <div className="flex items-end">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={startWithLorem}
                    onChange={(e) => setStartWithLorem(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    Lorem ipsum으로 시작
                  </span>
                </label>
              </div>
            )}
          </div>

          <Button onClick={handleGenerate} className="w-full">
            생성하기
          </Button>
        </div>
      </Card>

      {result && (
        <Card variant="bordered" className="p-5">
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {result.length}자
            </span>
            <CopyButton text={result} label="복사" />
          </div>
          <Textarea
            value={result}
            readOnly
            rows={10}
            className="font-mono text-sm"
          />
        </Card>
      )}

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700 space-y-6">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Lorem Ipsum이란?</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          <strong className="text-gray-900 dark:text-white">Lorem Ipsum은 인쇄·조판 업계에서 사용하는 표준 더미 텍스트</strong>입니다.
          <strong>기원전 45년경 로마의 철학자 키케로</strong>가 쓴 &quot;De Finibus Bonorum et Malorum&quot;(선과 악의 극한에 대하여)에서 유래했으며,
          <strong>1500년대 익명의 인쇄공</strong>이 활자 견본용으로 사용하면서 널리 퍼졌다고 알려져 있습니다.
          <strong>500년이 넘는 세월</strong> 동안 표준으로 자리잡아 디지털 시대 전자 조판과 웹 디자인에서도 핵심적으로 활용됩니다.
          실제 의미 없는 라틴어 조합이라 디자인 작업 시 <strong>레이아웃과 타이포그래피에 집중</strong>할 수 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">활용 사례</h2>
        <ul className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 space-y-2 list-disc list-inside">
          <li><strong>웹 디자인 목업</strong> — 실제 콘텐츠 전에 레이아웃 텍스트 영역을 채워 시안 작성</li>
          <li><strong>UI/UX 프로토타이핑</strong> — 버튼·카드·모달 안 텍스트의 시각적 균형 확인</li>
          <li><strong>인쇄 레이아웃</strong> — 포스터·브로셔·잡지 본문의 글꼴·줄간격·여백 테스트</li>
          <li><strong>앱 개발</strong> — 서버 데이터가 없을 때 화면 시뮬레이션</li>
          <li><strong>한글 더미 텍스트</strong> 지원 — 한국어 프로젝트의 자간·행간 테스트</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">사용 방법</h2>
        <ol className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 space-y-2 list-decimal list-inside">
          <li><strong>언어 선택</strong> — 영문 레이아웃이면 라틴어(Lorem Ipsum), 한국어 화면이면 한글을 고릅니다.</li>
          <li><strong>단위 선택</strong> — 문단, 문장, 단어 중 필요한 분량 기준을 정합니다.</li>
          <li><strong>개수 입력</strong> — 1부터 100까지 입력할 수 있으며, 범위를 벗어나면 자동으로 1 또는 100으로 맞춰집니다.</li>
          <li><strong>시작 문구 설정</strong> — 라틴어 모드에서는 &quot;Lorem ipsum으로 시작&quot;을 켜 두면 익숙한 첫 문장으로 시작합니다.</li>
          <li><strong>생성하기 → 복사</strong> — 결과 위에 표시되는 글자수를 확인한 뒤 복사 버튼으로 디자인 툴이나 코드에 붙여 넣습니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">텍스트는 어떻게 만들어지나요?</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          이 도구는 미리 준비된 단어 목록에서 단어를 무작위로 골라 문장을 조립합니다.
          문장 하나는 8~15개 단어로 이루어지고, 첫 글자를 대문자로 바꾼 뒤 마침표로 끝납니다.
          문단은 이런 문장 4~7개를 이어 붙인 것이며, 문단과 문단 사이에는 빈 줄이 들어갑니다.
          난수는 브라우저의 암호학적 난수 기능(crypto.getRandomValues)을 사용하고, 모든 과정이 브라우저 안에서 처리되어 입력값이나 결과가 서버로 전송되지 않습니다.
          같은 설정이라도 누를 때마다 다른 조합이 나오므로, 마음에 드는 길이가 나올 때까지 다시 생성해도 됩니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">단위별 분량과 추천 용도</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">단위</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">1개당 분량</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">어울리는 자리</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 dark:text-gray-400">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2">단어</td>
                <td className="px-3 py-2">단어 1개</td>
                <td className="px-3 py-2">버튼 라벨, 메뉴명, 태그, 짧은 제목</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2">문장</td>
                <td className="px-3 py-2">단어 8~15개</td>
                <td className="px-3 py-2">카드 요약, 상품 한 줄 설명, 알림 메시지</td>
              </tr>
              <tr>
                <td className="px-3 py-2">문단</td>
                <td className="px-3 py-2">문장 4~7개</td>
                <td className="px-3 py-2">블로그 본문, 상세 페이지, 인쇄물 본문</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">&quot;Lorem ipsum&quot;이라는 이름의 유래</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          키케로 원문에는 &quot;dolorem ipsum&quot;(고통 그 자체)이라는 구절이 있는데, 이 단어가 중간에서 잘리면서 &quot;lorem ipsum&quot;이라는 형태가 되었습니다.
          그래서 lorem은 사전에 있는 라틴어 단어가 아닙니다. 1500년대 기원설은 널리 알려진 이야기지만 확실한 기록은 부족하고,
          1960년대 레트라셋(Letraset) 전사 시트와 1980년대 데스크톱 출판 소프트웨어에 견본 텍스트로 실리면서 대중적으로 퍼진 것은 비교적 잘 알려진 사실입니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">사용 시 주의사항</h2>
        <ul className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 space-y-2 list-disc list-inside">
          <li><strong>배포 전 교체 확인</strong> — 더미 텍스트가 실제 서비스에 그대로 노출되는 실수가 의외로 흔합니다. 출시 전 &quot;lorem&quot;으로 전체 검색해 보세요.</li>
          <li><strong>실제 글 길이와 차이</strong> — 라틴어 단어는 한국어보다 길어서 같은 단어 수라도 줄바꿈 위치가 달라집니다. 한국어 서비스라면 한글 모드로도 한 번 확인하는 편이 안전합니다.</li>
          <li><strong>한글 모드는 문법적 문장이 아님</strong> — 자연스러운 단어를 무작위로 섞은 것이라 의미가 이어지지 않습니다. 문체나 카피 검토용으로는 적합하지 않습니다.</li>
          <li><strong>시작 문구 옵션은 라틴어 전용</strong> — 한글 모드에서는 이 옵션이 표시되지 않습니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">더미 텍스트 대안</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          Lorem Ipsum 외에도 <strong>한글 입숨</strong>(한국어 자간·행간 테스트용), <strong>Hipster Ipsum</strong>, <strong>Bacon Ipsum</strong>처럼
          주제별 더미 텍스트가 존재합니다. 프로젝트 성격에 따라 분위기를 살리는 더미 텍스트를 고를 수 있지만,
          <strong>고객사 시안 발표 시에는 전통적인 Lorem Ipsum이 가장 무난</strong>합니다.
        </p>
      </section>

      <div className="rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 p-4 text-sm">
        <p className="font-semibold text-indigo-900 dark:text-indigo-200 mb-1">💡 알아두기</p>
        <p className="text-indigo-800 dark:text-indigo-300">
          Lorem Ipsum은 <strong>퍼블릭 도메인</strong>이라 저작권 걱정 없이 상업적으로도 자유롭게 사용할 수 있습니다.
        </p>
      </div>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          { question: 'Lorem Ipsum은 실제 라틴어인가요?', answer: '부분적으로 그렇습니다. 키케로의 원문에서 유래했지만, 중간중간 단어가 변형되거나 추가되어 정확한 라틴어 문법에 맞지는 않습니다. 의미 있는 문장이 아니라 시각적 채움을 위한 텍스트입니다.' },
          { question: '한글 더미 텍스트는 어떤 경우에 쓰나요?', answer: '한국어 웹사이트나 앱의 타이포그래피를 테스트할 때 유용합니다. 한글은 라틴 문자와 글자 폭, 줄 간격이 다르기 때문에 실제 한글 텍스트로 레이아웃을 확인하는 것이 더 정확합니다.' },
          { question: '생성된 텍스트를 상업적으로 사용해도 되나요?', answer: '네, Lorem Ipsum은 저작권이 없는 퍼블릭 도메인 텍스트입니다. 어떤 프로젝트에서든 자유롭게 사용할 수 있습니다.' },
          { question: '결과 위에 표시되는 글자수는 공백도 포함인가요?', answer: '네, 띄어쓰기와 문단 사이 줄바꿈까지 모두 포함한 전체 문자 수입니다. 공백을 뺀 글자수가 필요하면 글자수 세기 도구에 붙여 넣어 따로 확인하세요.' },
          { question: '100개보다 많은 분량이 필요하면 어떻게 하나요?', answer: '개수는 최대 100까지 입력할 수 있습니다. 더 긴 텍스트가 필요하면 여러 번 생성해 이어 붙이면 됩니다. 문단 100개만 해도 일반적인 페이지 테스트에는 충분한 분량입니다.' },
        ]}
      />

      <div className="flex gap-4 text-sm">
        <a href="/" className="text-blue-600 hover:underline">← 홈으로</a>
        <a href="/tools/random-string-generator" className="text-blue-600 hover:underline">랜덤 문자열 →</a>
      </div>
    </div>
  );
}
