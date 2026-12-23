'use client';

import { useState, useMemo } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

type SortType = 'asc' | 'desc' | 'length-asc' | 'length-desc' | 'random' | 'reverse';

export function TextSorter() {
  const [input, setInput] = useState('');
  const [sortType, setSortType] = useState<SortType>('asc');
  const [caseSensitive, setCaseSensitive] = useState(false);

  const output = useMemo(() => {
    if (!input) return '';

    let lines = input.split('\n');

    switch (sortType) {
      case 'asc':
        lines.sort((a, b) => {
          const compareA = caseSensitive ? a : a.toLowerCase();
          const compareB = caseSensitive ? b : b.toLowerCase();
          return compareA.localeCompare(compareB, 'ko');
        });
        break;
      case 'desc':
        lines.sort((a, b) => {
          const compareA = caseSensitive ? a : a.toLowerCase();
          const compareB = caseSensitive ? b : b.toLowerCase();
          return compareB.localeCompare(compareA, 'ko');
        });
        break;
      case 'length-asc':
        lines.sort((a, b) => a.length - b.length);
        break;
      case 'length-desc':
        lines.sort((a, b) => b.length - a.length);
        break;
      case 'random':
        lines = lines.sort(() => Math.random() - 0.5);
        break;
      case 'reverse':
        lines = lines.reverse();
        break;
    }

    return lines.join('\n');
  }, [input, sortType, caseSensitive]);

  const sortOptions: { value: SortType; label: string }[] = [
    { value: 'asc', label: '오름차순 (가→힣, A→Z)' },
    { value: 'desc', label: '내림차순 (힣→가, Z→A)' },
    { value: 'length-asc', label: '길이순 (짧은→긴)' },
    { value: 'length-desc', label: '길이순 (긴→짧은)' },
    { value: 'random', label: '무작위' },
    { value: 'reverse', label: '역순' },
  ];

  return (
    <div className="space-y-3">
      {/* 입력 */}
      <div>
        <Textarea
          label="텍스트 입력 (줄 단위로 정렬)"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="정렬할 텍스트를 한 줄씩 입력하세요..."
          rows={8}
        />
      </div>

      {/* 정렬 옵션 */}
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          {sortOptions.map((option) => (
            <Button
              key={option.value}
              variant={sortType === option.value ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setSortType(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={caseSensitive}
            onChange={(e) => setCaseSensitive(e.target.checked)}
            className="w-4 h-4"
          />
          <span className="text-sm text-gray-700 dark:text-gray-300">
            대소문자 구분
          </span>
        </label>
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
          placeholder="정렬된 텍스트가 여기에 표시됩니다."
          rows={8}
          className="bg-gray-50 dark:bg-gray-800/50"
        />
      </div>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📋 텍스트 정렬이란?</h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">텍스트 정렬은 여러 줄의 텍스트를 특정 기준에 따라 순서를 재배치하는 작업</strong>입니다.
          이름 목록을 <strong>가나다순</strong>으로 정리하거나, 영어 단어를 <strong>알파벳순</strong>으로 나열하거나, 데이터를 <strong>길이순</strong>으로 분류하는 등 다양한 상황에서 활용됩니다.
          수동으로 옮기는 것은 시간이 오래 걸리고 실수가 잦지만, 이 도구는 <strong>클릭 한 번</strong>으로 정확한 결과를 즉시 제공합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔄 지원하는 정렬 방식</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>오름차순 (가→힣, A→Z)</strong> — 한글은 가나다순, 영어는 알파벳순으로 정렬합니다. 이름 목록, 용어 사전, 참고문헌 정리에 적합합니다.</li>
          <li><strong>내림차순 (힣→가, Z→A)</strong> — 오름차순의 반대 순서로 정렬합니다. 내림차순이 필요하거나 반대로 뒤집어 볼 때 사용합니다.</li>
          <li><strong>길이순 (짧은→긴 / 긴→짧은)</strong> — 텍스트의 길이(글자수)를 기준으로 정렬합니다. 데이터 분석이나 UI 레이아웃 검토에 유용합니다.</li>
          <li><strong>무작위</strong> — 줄의 순서를 랜덤으로 섞습니다. 발표 순서 정하기, 퀴즈 문항 섞기, 추첨 등에 활용할 수 있습니다.</li>
          <li><strong>역순</strong> — 현재 순서를 그대로 뒤집습니다. 마지막 항목을 맨 위로 올리고 싶을 때 간편합니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">💡 활용 사례</h2>
        <ul className="text-sm leading-relaxed space-y-1 list-disc list-inside">
          <li>학생 명단, 출석부, 회원 목록을 가나다순으로 정리</li>
          <li>엑셀이나 CSV에서 복사한 데이터를 빠르게 정렬</li>
          <li>블로그 태그, 키워드 목록을 알파벳순으로 배치</li>
          <li>프로그래밍 시 import 문이나 변수 목록 정렬</li>
          <li>랜덤 섞기로 팀 배정, 발표 순서, 당첨자 추첨</li>
          <li>대소문자 구분 옵션으로 정밀한 정렬 제어</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🧭 사용 방법</h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>텍스트 붙여넣기</strong> — 정렬할 항목을 한 줄에 하나씩 입력하거나, 엑셀·메모장 등에서 복사한 목록을 그대로 붙여넣습니다. 줄바꿈을 기준으로 항목이 나뉩니다.</li>
          <li><strong>정렬 방식 선택</strong> — 오름차순, 내림차순, 길이순(2가지), 무작위, 역순 중 원하는 버튼을 누릅니다. 별도의 실행 버튼 없이 입력이나 옵션이 바뀌면 결과가 바로 갱신됩니다.</li>
          <li><strong>대소문자 구분 설정</strong> — 영문이 섞인 목록이라면 필요에 따라 체크박스를 켜거나 끕니다. 가나다순·알파벳순 정렬에만 영향을 줍니다.</li>
          <li><strong>결과 복사</strong> — 결과 칸 오른쪽 위의 복사 버튼으로 정렬된 텍스트를 클립보드에 담아 원하는 곳에 붙여넣습니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔍 정렬은 어떤 기준으로 이루어지나요?</h2>
        <p className="text-sm leading-relaxed mb-3">
          가나다순·알파벳순 정렬은 단순히 문자 코드 값을 비교하지 않고, 브라우저에 내장된 <strong>한국어 로케일 비교 규칙</strong>을 사용합니다.
          그래서 한글은 사전에서 보던 가나다 순서대로, 영문은 a부터 z 순서대로 자연스럽게 배치됩니다.
          대소문자 구분을 끄면 모든 줄을 소문자로 바꾼 상태에서 비교하므로 &apos;Apple&apos;과 &apos;apple&apos;을 같은 글자로 취급합니다.
        </p>
        <p className="text-sm leading-relaxed">
          길이순 정렬은 각 줄의 글자수를 세어 비교하며, 띄어쓰기와 줄 끝의 공백도 한 글자로 계산됩니다.
          역순은 내용과 관계없이 입력한 순서만 거꾸로 뒤집고, 무작위는 줄 순서를 섞어 매번 다른 결과를 보여줍니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📊 정렬 결과 예시</h2>
        <p className="text-sm leading-relaxed mb-3">
          입력이 &apos;바나나 / apple / 사과 / Cherry / 키위&apos; 다섯 줄일 때 정렬 방식별 결과는 대략 다음과 같습니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">정렬 방식</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">결과</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2">오름차순</td>
                <td className="px-3 py-2">apple, Cherry, 바나나, 사과, 키위</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2">내림차순</td>
                <td className="px-3 py-2">키위, 사과, 바나나, Cherry, apple</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2">길이순 (짧은→긴)</td>
                <td className="px-3 py-2">사과, 키위, 바나나, apple, Cherry</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2">역순</td>
                <td className="px-3 py-2">키위, Cherry, 사과, apple, 바나나</td>
              </tr>
              <tr>
                <td className="px-3 py-2">무작위</td>
                <td className="px-3 py-2">실행할 때마다 달라짐</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs leading-relaxed mt-2 text-gray-500 dark:text-gray-400">
          ※ 한글과 영문이 섞였을 때의 상대적 위치는 브라우저의 로케일 구현에 따라 다를 수 있습니다. 길이가 같은 줄은 입력 순서를 유지합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚠️ 주의사항과 한계</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>숫자는 글자로 비교됩니다</strong> — &apos;10&apos;이 &apos;2&apos;보다 앞에 오는 것처럼, 숫자 크기가 아닌 첫 글자부터 차례로 비교합니다. 번호 순서가 중요하면 01, 02처럼 자릿수를 맞춰 두세요.</li>
          <li><strong>앞뒤 공백이 그대로 남습니다</strong> — 줄 앞에 띄어쓰기가 있으면 정렬 위치가 달라질 수 있고, 길이순에서도 공백이 글자수에 포함됩니다.</li>
          <li><strong>중복 줄은 제거되지 않습니다</strong> — 같은 내용이 여러 번 있으면 모두 결과에 남습니다. 중복 정리가 필요하면 별도 도구를 함께 쓰세요.</li>
          <li><strong>이모지 등 일부 특수문자</strong>는 화면상 한 글자여도 내부적으로 2글자 이상으로 계산될 수 있어 길이순 결과가 예상과 다를 수 있습니다.</li>
          <li><strong>무작위 섞기는 가벼운 용도</strong>에 적합합니다. 공정성이 엄격하게 요구되는 공식 추첨에는 검증된 추첨 방식을 사용하는 것이 좋습니다.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 p-4 text-sm">
        <p className="font-semibold text-indigo-900 dark:text-indigo-200 mb-1">💡 정렬 팁</p>
        <p className="text-indigo-800 dark:text-indigo-300">
          한글·영문 혼합 데이터는 <strong>대소문자 구분 옵션 OFF</strong>가 가장 자연스럽고, 코드처럼 정확한 매칭이 필요할 때만 <strong>ON</strong>으로 두세요.
        </p>
      </div>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          { question: '한글과 영어가 섞여 있으면 어떻게 정렬되나요?', answer: '한국어 로케일 기준으로 비교하며, 일반적인 브라우저 환경에서는 영문이 먼저, 한글이 뒤에 배치됩니다. 대소문자 구분을 켜면 철자가 같은 단어(예: Apple과 apple) 사이의 순서까지 대소문자를 따져 정합니다.' },
          { question: '빈 줄도 정렬에 포함되나요?', answer: '네, 빈 줄도 하나의 줄로 취급되어 정렬에 포함됩니다. 빈 줄은 길이가 0이므로 길이순 정렬 시 맨 앞에 위치하게 됩니다.' },
          { question: '정렬할 수 있는 줄 수에 제한이 있나요?', answer: '브라우저에서 처리하므로 특별한 제한은 없지만, 수만 줄 이상의 대량 텍스트는 처리 시간이 다소 걸릴 수 있습니다. 일반적인 사용에서는 문제 없이 빠르게 정렬됩니다.' },
          { question: '입력한 텍스트가 서버로 전송되나요?', answer: '아니요. 정렬은 모두 브라우저 안에서 처리되며, 입력한 목록을 서버로 보내지 않습니다. 명단처럼 민감한 데이터도 비교적 안심하고 정리할 수 있습니다.' },
        ]}
      />
    </div>
  );
}
