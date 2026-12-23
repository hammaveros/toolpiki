'use client';

import { useState, useCallback } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';

const CHAR_SETS = {
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
};

export function RandomStringGenerator() {
  const [length, setLength] = useState(16);
  const [count, setCount] = useState(1);
  const [options, setOptions] = useState({
    lowercase: true,
    uppercase: true,
    numbers: true,
    symbols: false,
  });
  const [results, setResults] = useState<string[]>([]);

  const generateString = useCallback(
    (len: number): string => {
      let chars = '';
      if (options.lowercase) chars += CHAR_SETS.lowercase;
      if (options.uppercase) chars += CHAR_SETS.uppercase;
      if (options.numbers) chars += CHAR_SETS.numbers;
      if (options.symbols) chars += CHAR_SETS.symbols;

      if (!chars) return '';

      let result = '';
      const array = new Uint32Array(len);
      crypto.getRandomValues(array);
      for (let i = 0; i < len; i++) {
        result += chars[array[i] % chars.length];
      }
      return result;
    },
    [options]
  );

  const handleGenerate = () => {
    const newResults: string[] = [];
    for (let i = 0; i < count; i++) {
      newResults.push(generateString(length));
    }
    setResults(newResults);
  };

  const toggleOption = (key: keyof typeof options) => {
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-2">
      {/* 설정 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="문자열 길이"
          type="number"
          min={1}
          max={256}
          value={length}
          onChange={(e) => setLength(Math.min(256, Math.max(1, Number(e.target.value))))}
        />
        <Input
          label="생성 개수"
          type="number"
          min={1}
          max={100}
          value={count}
          onChange={(e) => setCount(Math.min(100, Math.max(1, Number(e.target.value))))}
        />
      </div>

      {/* 문자 종류 옵션 */}
      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
          포함할 문자
        </p>
        <div className="flex flex-wrap gap-3">
          {[
            { key: 'lowercase' as const, label: '소문자 (a-z)' },
            { key: 'uppercase' as const, label: '대문자 (A-Z)' },
            { key: 'numbers' as const, label: '숫자 (0-9)' },
            { key: 'symbols' as const, label: '특수문자' },
          ].map((item) => (
            <label key={item.key} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={options[item.key]}
                onChange={() => toggleOption(item.key)}
                className="w-4 h-4"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">
                {item.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* 생성 버튼 */}
      <Button variant="primary" onClick={handleGenerate} className="w-full sm:w-auto">
        생성하기
      </Button>

      {/* 결과 */}
      {results.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
            생성된 문자열
          </p>
          {results.map((result, index) => (
            <Card key={index} variant="bordered" className="p-3">
              <div className="flex items-center justify-between gap-3">
                <code className="text-sm break-all font-mono text-gray-900 dark:text-white flex-1">
                  {result}
                </code>
                <CopyButton text={result} size="sm" />
              </div>
            </Card>
          ))}
        </div>
      )}

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <section className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">랜덤 문자열 생성기란?</h2>
          <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
            <strong className="text-gray-900 dark:text-white">랜덤 문자열 생성기는 소문자·대문자·숫자·특수문자를 조합해 예측 불가능한 무작위 문자열을 만들어주는 도구</strong>입니다.
            브라우저 <strong>Web Crypto API</strong>(<code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">crypto.getRandomValues</code>)로 <strong>암호학적으로 안전한(CSPRNG)</strong> 난수를 생성합니다.
            일반적인 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">Math.random()</code>과 달리 시드 추측이 불가능해 비밀번호·토큰처럼 보안이 중요한 용도에도 안심하고 쓸 수 있습니다.
            문자열 길이 <strong>1~256자</strong>, 한 번에 <strong>최대 100개</strong>까지 동시 생성할 수 있습니다.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">사용 방법</h2>
          <ol className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 space-y-2 list-decimal list-inside">
            <li><strong>문자열 길이</strong>에 원하는 글자 수를 입력합니다. 1보다 작으면 1로, 256보다 크면 256으로 자동 조정됩니다.</li>
            <li><strong>생성 개수</strong>에 한 번에 만들 문자열 수를 입력합니다. 최대 100개까지 가능합니다.</li>
            <li><strong>포함할 문자</strong>에서 소문자, 대문자, 숫자, 특수문자 중 필요한 종류를 체크합니다. 기본값은 소문자·대문자·숫자입니다.</li>
            <li><strong>생성하기</strong> 버튼을 누르면 결과가 목록으로 나타나고, 각 줄 오른쪽의 복사 버튼으로 하나씩 복사할 수 있습니다.</li>
            <li>마음에 들지 않으면 버튼을 다시 누르세요. 누를 때마다 완전히 새로운 문자열로 바뀝니다.</li>
          </ol>
        </div>

        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">문자 종류와 강도 비교</h2>
          <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 mb-3">
            무작위 문자열의 강도는 보통 <strong>엔트로피(비트)</strong>로 표현합니다. 문자 풀의 크기를 N, 길이를 L이라 하면 엔트로피는 <strong>L × log₂N</strong>입니다.
            즉 문자 종류를 늘리면 한 글자당 정보량이 조금 늘고, 길이를 늘리면 전체 강도가 비례해서 커집니다.
            이 도구의 특수문자는 26종이라 네 가지를 모두 켜면 풀 크기가 88자가 됩니다. 아래 수치는 이 도구의 문자 구성 기준 계산값입니다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">선택 조합</th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">풀 크기</th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">글자당 엔트로피</th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">16자 기준</th>
                </tr>
              </thead>
              <tbody className="text-gray-600 dark:text-gray-400">
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <td className="px-3 py-2">숫자만</td><td className="px-3 py-2">10</td><td className="px-3 py-2">약 3.3비트</td><td className="px-3 py-2">약 53비트</td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <td className="px-3 py-2">소문자만</td><td className="px-3 py-2">26</td><td className="px-3 py-2">약 4.7비트</td><td className="px-3 py-2">약 75비트</td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <td className="px-3 py-2">소문자 + 숫자</td><td className="px-3 py-2">36</td><td className="px-3 py-2">약 5.2비트</td><td className="px-3 py-2">약 83비트</td>
                </tr>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <td className="px-3 py-2">대소문자 + 숫자 (기본값)</td><td className="px-3 py-2">62</td><td className="px-3 py-2">약 6.0비트</td><td className="px-3 py-2">약 95비트</td>
                </tr>
                <tr>
                  <td className="px-3 py-2">전체 + 특수문자</td><td className="px-3 py-2">88</td><td className="px-3 py-2">약 6.5비트</td><td className="px-3 py-2">약 103비트</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 mt-3">
            표를 보면 특수문자를 추가해도 16자 기준 강도는 약 8비트 늘어나는 데 그치지만, 기본 조합에서 길이를 16자에서 20자로 4글자만 늘려도 약 24비트가 늘어납니다.
            특수문자를 허용하지 않는 시스템이라면 <strong>문자 종류 대신 길이를 늘리는 쪽</strong>이 효과적입니다.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">활용 사례</h2>
          <ul className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 space-y-2 list-disc list-inside">
            <li><strong>임시 비밀번호 생성</strong> — 초기 비밀번호나 재설정 비밀번호. <strong>대소문자+숫자+특수문자 12자 이상</strong> 권장</li>
            <li><strong>API 키 및 토큰</strong> — API 키, 세션 토큰, CSRF 토큰. <strong>32자 이상 영숫자 조합</strong>이 일반적</li>
            <li><strong>테스트 데이터</strong> — 더미 데이터 일괄 생성으로 개발 시간 단축</li>
            <li><strong>고유 식별자</strong> — 초대 코드, 쿠폰 코드, 주문 번호 등 짧고 읽기 쉬운 코드</li>
          </ul>
        </div>

        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">보안 관련 팁</h2>
          <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
            이 도구는 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">crypto.getRandomValues</code>를 사용하므로 브라우저의 <strong>암호학적 난수 생성기(CSPRNG)</strong>를 활용합니다.
            <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">Math.random()</code> 같은 의사난수(PRNG)는 내부 시드를 알면 예측 가능하지만,
            <strong>CSPRNG는 운영체제 엔트로피</strong>를 사용해 예측이 사실상 불가능합니다.
            다만, <strong>비밀번호는 bcrypt·Argon2로 해시 저장</strong>, API 키는 환경 변수로 관리하며 민감 문자열을 평문 공유하지 마세요.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">생성 원리</h2>
          <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
            버튼을 누르면 먼저 체크한 문자 종류를 이어 붙여 하나의 문자 풀을 만듭니다. 그다음 원하는 길이만큼 32비트 난수를 한 번에 받아오고,
            각 난수를 풀 크기로 나눈 나머지를 인덱스로 사용해 글자를 하나씩 고릅니다. 풀 크기(최대 88)가 32비트 범위(약 43억)에 비해 매우 작기 때문에
            나머지 연산에서 생기는 편향은 실사용에서 무시할 수 있는 수준입니다. 생성 개수만큼 이 과정을 반복하며, 각 문자열은 서로 독립적으로 만들어집니다.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">주의사항과 한계</h2>
          <ul className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 space-y-2 list-disc list-inside">
            <li><strong>문자 종류를 하나도 선택하지 않으면</strong> 빈 문자열이 생성됩니다. 최소 한 가지는 체크해야 합니다.</li>
            <li><strong>혼동하기 쉬운 문자</strong>(숫자 0과 대문자 O, 소문자 l과 숫자 1, 대문자 I 등)를 제외하는 옵션은 없습니다. 사람이 직접 읽고 입력해야 하는 쿠폰·초대 코드라면 숫자+대문자 조합처럼 범위를 좁히거나 결과를 확인한 뒤 사용하세요.</li>
            <li><strong>특수문자 포함 시</strong> 대괄호, 중괄호, 꺾쇠, 세미콜론 등이 섞여 나옵니다. URL, 셸 명령어, CSV, 설정 파일에 넣을 때는 이스케이프나 인코딩이 필요할 수 있고, 일부 서비스는 특정 기호를 비밀번호에 허용하지 않습니다.</li>
            <li><strong>생성 기록은 저장되지 않습니다.</strong> 새로고침하거나 다시 생성하면 이전 결과가 사라지므로 필요한 값은 바로 복사해 안전한 곳에 보관하세요.</li>
            <li>권장 길이 등의 수치는 일반적인 보안 가이드를 참고한 기준이며, 실제 요구사항은 서비스 정책이나 조직의 보안 규정을 따르세요.</li>
          </ul>
        </div>

        <div className="rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 p-4 text-sm">
          <p className="font-semibold text-indigo-900 dark:text-indigo-200 mb-1">🔒 개인정보 안내</p>
          <p className="text-indigo-800 dark:text-indigo-300">
            모든 생성 작업은 <strong>브라우저 안에서만 처리</strong>되며 서버로 전송되지 않습니다. 오프라인에서도 사용 가능합니다.
          </p>
        </div>

        <FaqSection
          title="자주 묻는 질문"
          faqs={[
            { question: '생성된 문자열은 안전한가요?', answer: '네, Web Crypto API의 crypto.getRandomValues를 사용하여 암호학적으로 안전한 난수를 기반으로 생성됩니다. 비밀번호, 토큰 등 보안이 중요한 용도에도 적합합니다.' },
            { question: '비밀번호 길이는 몇 자가 적당한가요?', answer: '최소 12자 이상, 대소문자+숫자+특수문자 조합을 권장합니다. 보안이 특히 중요한 경우 16자 이상을 사용하세요.' },
            { question: '체크한 문자 종류가 결과에 반드시 하나 이상 들어가나요?', answer: '보장되지 않습니다. 선택한 종류를 하나의 풀로 합친 뒤 무작위로 뽑기 때문에, 짧은 길이에서는 숫자나 특수문자가 한 번도 안 나올 수 있습니다. "숫자 1개 이상 포함" 같은 규칙이 있는 사이트라면 결과를 확인하고 조건에 맞지 않으면 다시 생성하세요.' },
            { question: '같은 문자열이 두 번 생성될 수도 있나요?', answer: '이론적으로는 가능하지만, 기본 조합(62종)으로 16자 이상이면 중복 확률은 현실적으로 무시할 수 있을 만큼 낮습니다. 다만 고유성이 반드시 보장되어야 하는 코드라면 데이터베이스의 유니크 제약 등으로 한 번 더 검증하는 것이 안전합니다.' },
            { question: 'Math.random()과 무엇이 다른가요?', answer: 'Math.random()은 예측 가능한 의사난수(PRNG)를 사용하지만, 이 도구는 운영체제의 엔트로피 소스를 활용하는 암호학적 난수 생성기(CSPRNG)를 사용하여 보안성이 훨씬 높습니다.' },
          ]}
        />

        <div className="flex gap-4 text-sm">
          <a href="/" className="text-blue-600 hover:underline">← 홈으로</a>
          <a href="/tools/uuid-generator" className="text-blue-600 hover:underline">UUID 생성 →</a>
        </div>
      </div>
    </section>
  );
}
