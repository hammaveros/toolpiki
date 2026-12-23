'use client';

import { useState, useEffect, useRef } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';
import { CopyButton } from '@/components/ui/CopyButton';

type Mode = 'add' | 'remove';

interface AddOptions {
  startNumber: number;
  separator: string;
  padding: boolean;
}

export function LineNumber() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState<Mode>('add');
  const [addOptions, setAddOptions] = useState<AddOptions>({
    startNumber: 1,
    separator: '. ',
    padding: true,
  });
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      if (!input.trim()) {
        setOutput('');
        return;
      }

      const lines = input.split('\n');

      if (mode === 'add') {
        const maxLineNum = addOptions.startNumber + lines.length - 1;
        const maxWidth = String(maxLineNum).length;

        const result = lines.map((line, idx) => {
          const lineNum = addOptions.startNumber + idx;
          const numStr = addOptions.padding
            ? String(lineNum).padStart(maxWidth, ' ')
            : String(lineNum);
          return `${numStr}${addOptions.separator}${line}`;
        });

        setOutput(result.join('\n'));
      } else {
        // Remove line numbers
        const result = lines.map((line) => {
          // 다양한 줄번호 패턴 제거
          // 1. "123. text" or "123: text" or "123) text" or "123 text"
          // 2. "  123. text" (앞에 공백 있는 경우)
          return line.replace(/^\s*\d+[\.\:\)\]\s]\s*/, '');
        });

        setOutput(result.join('\n'));
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [input, mode, addOptions]);

  const separatorPresets = [
    { label: '. ', value: '. ' },
    { label: ': ', value: ': ' },
    { label: ') ', value: ') ' },
    { label: '] ', value: '] ' },
    { label: '| ', value: '| ' },
    { label: '탭', value: '\t' },
  ];

  return (
    <div className="space-y-4">
      <Card variant="bordered" className="p-4">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex gap-2">
            <Button
              variant={mode === 'add' ? 'primary' : 'secondary'}
              onClick={() => setMode('add')}
            >
              줄번호 추가
            </Button>
            <Button
              variant={mode === 'remove' ? 'primary' : 'secondary'}
              onClick={() => setMode('remove')}
            >
              줄번호 제거
            </Button>
          </div>

          {mode === 'add' && (
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600 dark:text-gray-400">시작 번호:</label>
                <input
                  type="number"
                  value={addOptions.startNumber}
                  onChange={(e) =>
                    setAddOptions({ ...addOptions, startNumber: parseInt(e.target.value) || 1 })
                  }
                  className="w-20 px-2 py-1 text-center border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                  min={0}
                />
              </div>

              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600 dark:text-gray-400">구분자:</label>
                <select
                  value={addOptions.separator}
                  onChange={(e) => setAddOptions({ ...addOptions, separator: e.target.value })}
                  className="px-2 py-1 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                >
                  {separatorPresets.map((preset) => (
                    <option key={preset.value} value={preset.value}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={addOptions.padding}
                  onChange={(e) => setAddOptions({ ...addOptions, padding: e.target.checked })}
                  className="w-4 h-4"
                />
                <span className="text-sm">자릿수 맞춤</span>
              </label>
            </div>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Textarea
          label="입력 텍스트"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            mode === 'add'
              ? '줄번호를 추가할 텍스트를 입력하세요...'
              : '줄번호를 제거할 텍스트를 입력하세요...'
          }
          rows={15}
          className="font-mono text-sm"
        />

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">결과</label>
            <CopyButton text={output} />
          </div>
          <Textarea
            value={output}
            readOnly
            rows={15}
            className="font-mono text-sm bg-gray-50 dark:bg-gray-800/50"
            placeholder="결과가 여기에 표시됩니다..."
          />
        </div>
      </div>

      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">통계</h3>
        <div className="flex gap-6 text-sm text-gray-600 dark:text-gray-400">
          <span>총 줄 수: {input ? input.split('\n').length : 0}줄</span>
          <span>총 글자 수: {input.length}자</span>
        </div>
      </Card>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📝 줄번호 추가/제거 도구란?</h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">줄번호 추가 도구는 텍스트 각 줄 앞에 자동으로 번호를 매겨주는 온라인 유틸리티</strong>입니다.
          <strong>코드 스니펫 공유</strong>, 문서 특정 줄 참조, 목록 정리에 매우 유용합니다.
          반대로 <strong>이미 줄번호가 붙은 텍스트에서 번호만 제거</strong>하는 기능도 함께 제공합니다.
          별도 설치 없이 브라우저에서 바로 사용할 수 있고, <strong>실시간 반영</strong>됩니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">💡 활용 사례</h2>
        <ul className="text-sm space-y-2 list-disc list-inside">
          <li><strong>코드 리뷰 및 공유</strong> — 코드에 줄번호를 붙여 메신저나 이메일로 공유하면, &quot;몇 번째 줄&quot;이라고 정확히 지칭할 수 있어 소통이 훨씬 수월합니다.</li>
          <li><strong>문서 교정 및 피드백</strong> — 논문, 보고서, 계약서 등의 초안에 줄번호를 추가하면 교정 의견을 줄 단위로 전달할 수 있습니다.</li>
          <li><strong>교육 및 학습 자료</strong> — 수업 자료나 예제 코드에 줄번호를 매기면 학생들이 특정 줄을 빠르게 찾을 수 있습니다.</li>
          <li><strong>목록 정리</strong> — 순서가 있는 항목 리스트를 만들 때 번호를 일괄 추가하거나, 불필요한 번호를 한 번에 제거할 수 있습니다.</li>
          <li><strong>법률/규정 문서</strong> — 조항별 줄번호가 필요한 법률 문서나 규정집 작성 시 활용할 수 있습니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚙️ 포맷 옵션 안내</h2>
        <div className="text-sm space-y-3">
          <div>
            <strong className="text-gray-900 dark:text-white">시작 번호</strong>
            <p className="mt-1 leading-relaxed">줄번호의 시작 값을 자유롭게 설정할 수 있습니다. 기본값은 1이며, 10이나 101처럼 원하는 숫자로 바꿔 쓸 수 있습니다. 기존 문서의 중간 부분만 발췌할 때 원본 줄번호를 유지하고 싶다면 시작 번호를 맞춰서 사용하면 됩니다. 입력칸을 비우거나 0을 넣으면 1부터 시작하도록 처리됩니다.</p>
          </div>
          <div>
            <strong className="text-gray-900 dark:text-white">구분자</strong>
            <p className="mt-1 leading-relaxed">번호와 텍스트 사이에 들어갈 구분 기호를 선택합니다. 마침표(.), 콜론(:), 괄호()), 대괄호(]), 파이프(|), 탭 등 6가지 프리셋을 제공합니다. 용도에 따라 가장 읽기 편한 형식을 골라 쓰면 됩니다.</p>
          </div>
          <div>
            <strong className="text-gray-900 dark:text-white">자릿수 맞춤 (패딩)</strong>
            <p className="mt-1 leading-relaxed">줄 수가 많을 때 번호 앞에 공백을 추가하여 자릿수를 맞춰줍니다. 예를 들어 <strong>100줄짜리 텍스트에서 1번 줄은 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">  1</code></strong>로 표시되어 깔끔하게 정렬됩니다. <strong>코드처럼 정렬이 중요한 경우</strong>에 유용합니다.</p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🧭 사용 방법</h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>상단에서 <strong>줄번호 추가</strong> 또는 <strong>줄번호 제거</strong> 모드를 선택합니다.</li>
          <li>추가 모드라면 시작 번호, 구분자, 자릿수 맞춤 여부를 먼저 정합니다. 옵션은 나중에 바꿔도 결과에 바로 반영됩니다.</li>
          <li>왼쪽 입력 칸에 텍스트를 붙여넣습니다. 입력을 멈추고 잠시 뒤(약 0.3초) 오른쪽 결과 칸이 자동으로 갱신됩니다.</li>
          <li>하단 통계에서 입력 텍스트의 총 줄 수와 글자 수를 확인합니다. 번호가 기대한 마지막 숫자까지 붙었는지 점검할 때 유용합니다.</li>
          <li>결과 칸 오른쪽 위의 복사 버튼을 눌러 원하는 곳에 붙여넣으면 끝입니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📊 구분자별 출력 예시</h2>
        <p className="text-sm leading-relaxed mb-3">
          같은 세 줄짜리 텍스트에 시작 번호 1, 자릿수 맞춤을 켠 상태로 구분자만 바꿨을 때의 결과입니다.
          붙여넣을 곳(메신저, 스프레드시트, 문서 등)에 맞춰 고르면 됩니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">구분자</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">출력 예시</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">어울리는 용도</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-mono">{'. '}</td>
                <td className="px-3 py-2 font-mono">{'1. 사과'}</td>
                <td className="px-3 py-2">일반 목록, 문서 본문</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-mono">{': '}</td>
                <td className="px-3 py-2 font-mono">{'1: 사과'}</td>
                <td className="px-3 py-2">코드 공유, 로그 인용</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-mono">{') '}</td>
                <td className="px-3 py-2 font-mono">{'1) 사과'}</td>
                <td className="px-3 py-2">설문 문항, 보기 나열</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-mono">{'] '}</td>
                <td className="px-3 py-2 font-mono">{'1] 사과'}</td>
                <td className="px-3 py-2">짧은 메모, 채팅 메시지</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-mono">{'| '}</td>
                <td className="px-3 py-2 font-mono">{'1| 사과'}</td>
                <td className="px-3 py-2">에디터처럼 번호 영역을 구분하고 싶을 때</td>
              </tr>
              <tr>
                <td className="px-3 py-2">탭</td>
                <td className="px-3 py-2 font-mono">1→사과 (→는 탭)</td>
                <td className="px-3 py-2">엑셀·구글 시트에 붙여넣어 번호와 내용을 다른 열로 나눌 때</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔍 줄번호 제거는 어떻게 동작하나요?</h2>
        <p className="text-sm leading-relaxed">
          제거 모드는 각 줄의 <strong>맨 앞부분만</strong> 검사합니다. 줄 시작에 공백이 있어도 되고, 그 뒤에 숫자가 오고,
          숫자 바로 뒤에 마침표·콜론·닫는 괄호·닫는 대괄호·공백(탭 포함) 중 하나가 붙어 있으면 그 번호와 뒤따르는 공백을 함께 지웁니다.
          줄 중간이나 끝에 있는 숫자는 건드리지 않고, 숫자로 시작하지 않는 줄은 그대로 남습니다.
          그래서 번호가 붙은 줄과 안 붙은 줄이 섞여 있어도 번호 부분만 정리됩니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚠️ 주의사항과 한계</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>들여쓰기 손실</strong> — 번호 뒤의 공백까지 함께 지우기 때문에, 코드처럼 들여쓰기가 중요한 텍스트는 제거 후 각 줄의 들여쓰기가 사라질 수 있습니다. 원본 들여쓰기가 필요하면 결과를 꼭 확인하세요.</li>
          <li><strong>숫자로 시작하는 내용</strong> — &quot;2024. 연간 계획&quot;이나 &quot;3.14&quot;처럼 원래 내용이 숫자로 시작하면 번호로 오인되어 앞부분이 지워질 수 있습니다.</li>
          <li><strong>파이프 구분자</strong> — 이 도구에서 파이프(|)로 붙인 번호는 제거 모드가 인식하지 못해 그대로 남습니다. 나중에 번호를 다시 뗄 계획이라면 마침표나 콜론 구분자를 쓰는 편이 편합니다.</li>
          <li><strong>마지막 빈 줄</strong> — 텍스트 끝에 줄바꿈이 하나 더 있으면 그 빈 줄에도 번호가 붙습니다. 원치 않으면 입력 끝의 줄바꿈을 지우세요.</li>
          <li><strong>한 번에 하나씩</strong> — 줄 앞에 번호가 두 겹 붙어 있다면(예: 1. 1. 내용) 제거는 맨 앞 번호 하나만 지웁니다. 필요하면 결과를 다시 입력해 한 번 더 제거하면 됩니다.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 p-4 text-sm">
        <p className="font-semibold text-indigo-900 dark:text-indigo-200 mb-1">💡 활용 팁</p>
        <p className="text-indigo-800 dark:text-indigo-300">
          코드 리뷰 공유에는 <strong>구분자 <code className="px-1 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900 text-xs font-mono">:</code> + 패딩 활성화</strong>가 가장 깔끔하고, 단순 목록 정리에는 <strong>구분자 <code className="px-1 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900 text-xs font-mono">.</code></strong>가 자연스럽습니다.
        </p>
      </div>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          { question: '줄번호 제거 시 어떤 형식의 번호를 인식하나요?', answer: '"1. 텍스트", "1: 텍스트", "1) 텍스트", "1] 텍스트" 등 일반적인 줄번호 패턴을 자동으로 인식하여 제거합니다. 번호 앞에 공백이 있는 경우도 처리됩니다.' },
          { question: '빈 줄에도 줄번호가 붙나요?', answer: '네, 빈 줄도 하나의 줄로 취급되어 번호가 부여됩니다. 이는 원본 텍스트의 구조를 유지하면서 정확한 줄 참조를 가능하게 합니다.' },
          { question: '최대 몇 줄까지 처리할 수 있나요?', answer: '브라우저에서 동작하므로 특별한 줄 수 제한은 없지만, 수만 줄 이상의 대용량 텍스트는 처리 속도가 느려질 수 있습니다. 일반적인 사용에서는 문제없이 동작합니다.' },
          { question: '번호 앞을 001처럼 0으로 채울 수 있나요?', answer: '현재는 지원하지 않습니다. 자릿수 맞춤 옵션은 0이 아니라 공백으로 앞자리를 채워 정렬합니다. 0 채움이 꼭 필요하다면 결과를 스프레드시트 등에서 추가로 가공해야 합니다.' },
          { question: '입력한 텍스트가 서버로 전송되나요?', answer: '아니요. 줄번호 추가와 제거는 모두 브라우저 안에서 처리되며, 입력한 내용을 서버로 보내지 않습니다. 다만 공용 PC라면 사용 후 입력 칸을 비워 두는 것이 좋습니다.' },
        ]}
      />
    </div>
  );
}
