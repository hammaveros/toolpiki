'use client';

import { useState, useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

type CaseType =
  | 'upper'
  | 'lower'
  | 'title'
  | 'sentence'
  | 'toggle'
  | 'camel'
  | 'pascal'
  | 'snake'
  | 'kebab';

const caseOptions: { value: CaseType; label: string }[] = [
  { value: 'upper', label: '대문자' },
  { value: 'lower', label: '소문자' },
  { value: 'title', label: '타이틀 케이스' },
  { value: 'sentence', label: '문장 케이스' },
  { value: 'toggle', label: '토글 케이스' },
  { value: 'camel', label: 'camelCase' },
  { value: 'pascal', label: 'PascalCase' },
  { value: 'snake', label: 'snake_case' },
  { value: 'kebab', label: 'kebab-case' },
];

export function CaseConverter() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [selectedCase, setSelectedCase] = useState<CaseType>('upper');
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const doConvert = (text: string, type: CaseType): string => {
    switch (type) {
      case 'upper':
        return text.toUpperCase();
      case 'lower':
        return text.toLowerCase();
      case 'title':
        return text.replace(
          /\w\S*/g,
          (txt) => txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase()
        );
      case 'sentence':
        return text
          .toLowerCase()
          .replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase());
      case 'toggle':
        return text
          .split('')
          .map((c) =>
            c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()
          )
          .join('');
      case 'camel':
        return text
          .toLowerCase()
          .replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase());
      case 'pascal':
        return text
          .toLowerCase()
          .replace(/(^|[^a-zA-Z0-9]+)(.)/g, (_, __, c) => c.toUpperCase());
      case 'snake':
        return text
          .replace(/\s+/g, '_')
          .replace(/([a-z])([A-Z])/g, '$1_$2')
          .toLowerCase();
      case 'kebab':
        return text
          .replace(/\s+/g, '-')
          .replace(/([a-z])([A-Z])/g, '$1-$2')
          .toLowerCase();
      default:
        return text;
    }
  };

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
      setOutput(doConvert(input, selectedCase));
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [input, selectedCase]);

  const convertCase = (type: CaseType) => {
    setSelectedCase(type);
    if (input.trim()) {
      setOutput(doConvert(input, type));
    }
  };

  return (
    <div className="space-y-2">
      {/* 입력 */}
      <div>
        <Textarea
          label="텍스트 입력"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="변환할 텍스트를 입력하세요..."
          rows={5}
        />
      </div>

      {/* 변환 버튼들 */}
      <div className="flex flex-wrap gap-2">
        {caseOptions.map((option) => (
          <Button
            key={option.value}
            variant={selectedCase === option.value ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => convertCase(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>

      {/* 출력 */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            결과
          </label>
          {output && <CopyButton text={output} />}
        </div>
        <Textarea
          value={output}
          readOnly
          placeholder="변환된 텍스트가 여기에 표시됩니다."
          rows={5}
          className="bg-gray-50 dark:bg-gray-800/50"
        />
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
          🔤 대소문자 변환기란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">대소문자 변환기는 영문 텍스트를 원하는 케이스 형식으로 바꿔주는 도구</strong>입니다.
          <strong>UPPERCASE</strong>, <strong>lowercase</strong>, 타이틀 케이스, 문장 케이스, 토글 케이스 같은 문서용 변환과
          <code className={codeCls}>camelCase</code>, <code className={codeCls}>PascalCase</code>, <code className={codeCls}>snake_case</code>, <code className={codeCls}>kebab-case</code> 같은
          프로그래밍 명명 규칙 변환까지 <strong>9가지 형식을 버튼 하나로</strong> 처리할 수 있습니다.
          변수명 작성, API 응답 키 변환, 제목 포맷팅, URL 슬러그 만들기 등에 활용됩니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>텍스트 입력</strong> 칸에 변환할 단어나 문장을 입력하거나 붙여넣습니다.</li>
          <li>아래 버튼 중 원하는 케이스를 누르면 <strong>결과</strong> 칸에 바로 표시됩니다. 현재 선택된 버튼은 강조 색으로 바뀝니다.</li>
          <li>케이스를 고른 상태에서 입력 내용을 고치면 약 0.3초 뒤 결과가 자동으로 다시 계산됩니다. 버튼을 다시 누를 필요가 없습니다.</li>
          <li>결과 칸 오른쪽 위의 복사 버튼으로 변환된 텍스트를 클립보드에 복사해 원하는 곳에 붙여넣습니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 케이스 종류별 설명
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>camelCase:</strong> 첫 단어 소문자, 이후 단어 첫 글자 대문자. JavaScript/Java 변수명 (예: <code className={codeCls}>userName</code>)</li>
          <li><strong>PascalCase:</strong> 모든 단어 첫 글자 대문자. 클래스명, 컴포넌트명 (예: <code className={codeCls}>UserProfile</code>)</li>
          <li><strong>snake_case:</strong> 단어를 언더스코어로 연결. Python, Ruby 변수명 (예: <code className={codeCls}>user_name</code>)</li>
          <li><strong>kebab-case:</strong> 단어를 하이픈으로 연결. URL, CSS 클래스 (예: <code className={codeCls}>user-name</code>)</li>
          <li><strong>CONSTANT_CASE:</strong> 전부 대문자 + 언더스코어. 상수 정의 (예: <code className={codeCls}>MAX_COUNT</code>). 전용 버튼은 없지만, snake_case로 바꾼 결과를 입력 칸에 다시 붙여넣고 대문자 버튼을 누르면 만들 수 있습니다.</li>
          <li><strong>Title Case:</strong> 각 단어의 첫 글자 대문자. 제목, 헤드라인에 사용</li>
          <li><strong>문장 케이스:</strong> 전체를 소문자로 바꾼 뒤 맨 앞 글자와 마침표·느낌표·물음표 다음 첫 글자만 대문자로 바꿉니다 (예: <code className={codeCls}>HELLO. NICE TO MEET YOU</code> → <code className={codeCls}>Hello. Nice to meet you</code>)</li>
          <li><strong>토글 케이스:</strong> 대문자는 소문자로, 소문자는 대문자로 뒤집습니다. Caps Lock을 켠 채 잘못 친 글을 되돌릴 때 유용합니다 (예: <code className={codeCls}>hELLO wORLD</code> → <code className={codeCls}>Hello World</code>)</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔁 같은 문구, 케이스별 변환 결과
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          <code className={codeCls}>user profile image</code> 한 문구를
          각 케이스로 바꾸면 이렇게 됩니다. 규칙을 말로 외우는 것보다 결과를 나란히 보는 편이 빠릅니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">케이스</th>
                <th className="text-left py-2 px-2">결과</th>
                <th className="text-left py-2 px-2">주로 쓰이는 곳</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">camelCase</td><td className="font-mono">userProfileImage</td><td>JS·Java 변수, JSON 키</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">PascalCase</td><td className="font-mono">UserProfileImage</td><td>클래스, React 컴포넌트</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">snake_case</td><td className="font-mono">user_profile_image</td><td>Python 변수, DB 컬럼</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">kebab-case</td><td className="font-mono">user-profile-image</td><td>URL, CSS 클래스, 파일명</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">CONSTANT_CASE</td><td className="font-mono">USER_PROFILE_IMAGE</td><td>상수, 환경변수</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">Title Case</td><td className="font-mono">User Profile Image</td><td>제목, 버튼 라벨</td></tr>
              <tr><td className="py-1.5 px-2">UPPERCASE</td><td className="font-mono">USER PROFILE IMAGE</td><td>강조, 헤더</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ 변환 규칙은 이렇게 동작합니다
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>camelCase·PascalCase</strong> — 먼저 전체를 소문자로 만든 뒤, 영문·숫자가 아닌 문자(공백, <code className={codeCls}>_</code>, <code className={codeCls}>-</code>, 마침표 등)를 단어 구분자로 보고 지우면서 바로 뒤 글자를 대문자로 바꿉니다. 그래서 <code className={codeCls}>user_name</code>, <code className={codeCls}>user-name</code>, <code className={codeCls}>user name</code>이 모두 <code className={codeCls}>userName</code>이 됩니다.</li>
          <li><strong>snake_case·kebab-case</strong> — 공백을 언더스코어나 하이픈으로 바꾸고, 소문자 바로 뒤에 대문자가 오는 지점에 구분자를 넣은 다음 전체를 소문자로 만듭니다. 그래서 <code className={codeCls}>userName</code>은 <code className={codeCls}>user_name</code>이 됩니다.</li>
          <li><strong>타이틀 케이스</strong> — 공백으로 나뉜 각 단어의 첫 글자는 대문자, 나머지는 소문자로 바꿉니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 주의할 점과 한계
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>이미 camelCase인 값</strong>을 camelCase·PascalCase로 다시 바꾸면 처음에 소문자로 통일하기 때문에 단어 경계가 사라집니다(<code className={codeCls}>userName</code> → <code className={codeCls}>username</code>). 이럴 땐 snake_case로 먼저 바꾼 뒤 변환하면 됩니다.</li>
          <li><strong>snake_case는 하이픈을, kebab-case는 언더스코어를 바꾸지 않습니다.</strong> <code className={codeCls}>user-name</code>을 snake_case로 만들려면 camelCase로 한 번 거쳐 가세요.</li>
          <li><strong>연속된 대문자 약어</strong>는 경계를 인식하지 못합니다. <code className={codeCls}>XMLHttpRequest</code>를 snake_case로 바꾸면 <code className={codeCls}>xmlhttp_request</code>가 됩니다.</li>
          <li><strong>타이틀 케이스</strong>는 a, of, the 같은 짧은 단어도 대문자로 시작하며, 단어의 나머지를 소문자로 바꾸므로 <code className={codeCls}>iPhone</code>은 <code className={codeCls}>Iphone</code>, <code className={codeCls}>NASA</code>는 <code className={codeCls}>Nasa</code>가 됩니다. 영어 스타일 가이드의 관사·전치사 규칙이 필요하면 결과를 직접 다듬어야 합니다.</li>
          <li><strong>문장 케이스</strong>는 전체를 소문자로 바꾸므로 고유명사나 대명사 I도 소문자가 됩니다.</li>
          <li><strong>여러 줄 입력</strong>은 camelCase·PascalCase·snake_case·kebab-case에서 줄바꿈도 구분자로 처리되어 한 줄로 합쳐집니다. 변수명은 하나씩 변환하는 것이 안전합니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🌐 언어·환경별 관례
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          케이스는 취향이 아니라 생태계의 약속입니다. 관례를 어기면 코드 리뷰에서 지적받거나
          프레임워크가 값을 못 찾는 일이 생깁니다.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>JavaScript / TypeScript</strong> — 변수·함수는 camelCase, 클래스·타입·컴포넌트는 PascalCase, 상수는 CONSTANT_CASE.</li>
          <li><strong>Python</strong> — 변수·함수는 snake_case, 클래스는 PascalCase. PEP 8에 명시된 규칙입니다.</li>
          <li><strong>데이터베이스</strong> — 테이블·컬럼은 snake_case가 일반적입니다. 대소문자 처리 방식이 DB마다 달라 소문자 통일이 안전합니다.</li>
          <li><strong>CSS / HTML</strong> — 클래스와 속성은 kebab-case. HTML 속성은 대소문자를 구분하지 않으므로 소문자 하이픈이 관례입니다.</li>
          <li><strong>URL</strong> — kebab-case가 표준입니다. 언더스코어는 밑줄과 겹쳐 보여 가독성이 떨어집니다.</li>
          <li><strong>환경변수</strong> — CONSTANT_CASE. 셸에서 소문자 변수와 충돌을 피하기 위한 관례입니다.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          API를 만들 때는 <strong>서버(snake_case)와 프론트(camelCase)의 경계</strong>에서 변환이 필요한 경우가 많습니다.
          한쪽에서 일괄 변환하는 규칙을 정해두면 혼선을 줄일 수 있습니다.
        </p>
      </section>

      <div className="rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 p-4 text-sm">
        <p className="font-semibold text-indigo-900 dark:text-indigo-200 mb-1">💡 선택 팁</p>
        <p className="text-indigo-800 dark:text-indigo-300">
          변수에는 <strong>camelCase</strong>, 타입/클래스에는 <strong>PascalCase</strong>, 상수에는 <strong>CONSTANT_CASE</strong>를 쓰는 것이 가장 일반적인 관례입니다.
        </p>
      </div>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '한글도 변환되나요?',
            answer: '대소문자 구분은 알파벳에만 있어서 대문자·소문자·타이틀·문장·토글 케이스에서는 한글이 그대로 유지됩니다. 다만 camelCase·PascalCase는 영문·숫자 외 문자를 구분자로 처리해 한글이 지워질 수 있으니, 프로그래밍 케이스는 영문 입력에 사용하세요.',
          },
          {
            question: 'camelCase와 PascalCase의 차이는?',
            answer: 'camelCase는 첫 단어가 소문자(userName)이고, PascalCase는 첫 단어도 대문자(UserName)입니다. 변수에는 camelCase, 클래스/타입에는 PascalCase를 사용합니다.',
          },
          {
            question: 'URL에는 kebab-case와 snake_case 중 뭐가 좋나요?',
            answer: 'kebab-case가 표준입니다. 언더스코어는 링크에 밑줄이 그어지면 잘 안 보이는 문제가 있어, 하이픈으로 단어를 구분하는 방식이 널리 쓰입니다.',
          },
          {
            question: '약어(ID, URL, API)는 어떻게 처리하나요?',
            answer: '팀 규칙에 따라 다릅니다. userId처럼 첫 글자만 대문자로 쓰는 방식이 가장 널리 쓰이고, userID처럼 약어를 전부 대문자로 두는 스타일도 있습니다. 한 프로젝트 안에서는 하나로 통일하는 것이 중요합니다.',
          },
          {
            question: '입력한 텍스트가 저장되나요?',
            answer: '아니요. 변환은 브라우저에서만 처리되며 입력 내용이 서버로 전송되거나 저장되지 않습니다.',
          },
        ]}
      />
    </div>
  );
}
