'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

export function LineBreakRemover() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');

  const removeLineBreaks = () => {
    setOutput(input.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim());
  };

  const removeAllWhitespace = () => {
    setOutput(input.replace(/\s+/g, ''));
  };

  const normalizeWhitespace = () => {
    setOutput(input.replace(/[ \t]+/g, ' ').replace(/\n\s*\n/g, '\n\n').trim());
  };

  const removeEmptyLines = () => {
    setOutput(
      input
        .split('\n')
        .filter((line) => line.trim())
        .join('\n')
    );
  };

  return (
    <div className="space-y-2">
      {/* 입력 */}
      <div>
        <Textarea
          label="텍스트 입력"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="줄바꿈을 제거할 텍스트를 입력하세요..."
          rows={6}
        />
      </div>

      {/* 버튼들 */}
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" onClick={removeLineBreaks}>
          줄바꿈 → 공백
        </Button>
        <Button variant="secondary" onClick={removeAllWhitespace}>
          모든 공백 제거
        </Button>
        <Button variant="secondary" onClick={normalizeWhitespace}>
          공백 정리
        </Button>
        <Button variant="secondary" onClick={removeEmptyLines}>
          빈 줄 제거
        </Button>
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
          placeholder="결과가 여기에 표시됩니다."
          rows={6}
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
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔧 줄바꿈 제거란?</h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">줄바꿈 제거는 텍스트의 개행 문자(Line Break)를 제거하거나 공백으로 변환하는 작업</strong>입니다.
          <strong>PDF에서 복사한 텍스트</strong>, 이메일 본문, 웹페이지에서 긁어온 텍스트 등에는 의도하지 않은 줄바꿈이 포함되는 경우가 많습니다.
          이러한 불필요한 줄바꿈은 문서 편집·데이터 처리·코드 작성 시 방해가 됩니다.
          이 도구는 <strong>4가지 모드</strong>(공백 치환, 모든 공백 제거, 공백 정규화, 빈 줄 제거)를 제공합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">💡 활용 사례</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>PDF 복사 텍스트 정리</strong> — PDF에서 텍스트를 복사하면 줄마다 강제 줄바꿈이 삽입됩니다. 이를 제거하면 자연스러운 문단으로 만들 수 있습니다.</li>
          <li><strong>이메일 포맷팅</strong> — 수신된 이메일의 텍스트를 다른 문서에 붙여넣을 때 불필요한 줄바꿈을 정리하여 깔끔한 형태로 만듭니다.</li>
          <li><strong>코드 한줄화</strong> — 여러 줄에 걸친 SQL 쿼리, JSON 데이터, CSV 행 등을 한 줄로 합쳐 명령줄이나 API 호출에 바로 사용할 수 있습니다.</li>
          <li><strong>SNS 게시글 작성</strong> — 메모장에서 작성한 긴 텍스트의 줄바꿈을 정리하여 SNS에 적합한 형태로 변환합니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📋 줄바꿈 문자 종류</h2>
        <p className="text-sm leading-relaxed mb-2">
          운영체제마다 줄바꿈을 표현하는 문자가 다릅니다. 이 도구는 모든 형식을 자동으로 인식하여 처리합니다.
        </p>
        <ul className="text-sm leading-relaxed space-y-1 list-disc list-inside">
          <li><code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">\n</code> (LF) — Unix, Linux, macOS에서 사용하는 줄바꿈 문자</li>
          <li><code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">\r\n</code> (CRLF) — Windows에서 사용하는 줄바꿈 문자</li>
          <li><code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">\r</code> (CR) — 구형 Mac OS에서 사용하던 줄바꿈 문자</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🧭 사용 방법</h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>텍스트 붙여넣기</strong> — 정리하고 싶은 텍스트를 위쪽 입력창에 붙여넣습니다. 길이에 상관없이 그대로 넣으면 됩니다.</li>
          <li><strong>모드 버튼 선택</strong> — &quot;줄바꿈 → 공백&quot;, &quot;모든 공백 제거&quot;, &quot;공백 정리&quot;, &quot;빈 줄 제거&quot; 중 목적에 맞는 버튼을 누릅니다. 결과는 버튼을 누르는 즉시 아래 결과창에 표시됩니다.</li>
          <li><strong>결과 확인 후 복사</strong> — 결과창 오른쪽 위의 복사 버튼을 눌러 클립보드에 담고, 원하는 문서나 입력란에 붙여넣습니다.</li>
          <li><strong>다른 모드로 다시 시도</strong> — 모든 버튼은 항상 입력창의 원본 텍스트를 기준으로 동작합니다. 결과가 마음에 들지 않으면 다른 버튼을 눌러 비교해 보세요.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚙️ 모드별 동작 원리</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>줄바꿈 → 공백</strong> — 모든 줄바꿈을 공백 한 칸으로 바꾼 뒤, 탭이나 연속된 공백까지 하나의 공백으로 합치고 앞뒤 공백을 잘라냅니다. 결과는 항상 한 줄짜리 문장이 됩니다.</li>
          <li><strong>모든 공백 제거</strong> — 줄바꿈, 띄어쓰기, 탭 등 공백 문자를 전부 지웁니다. 단어 사이 띄어쓰기도 사라지므로 일반 문장보다는 코드, 숫자, 식별자처럼 공백이 필요 없는 데이터에 적합합니다.</li>
          <li><strong>공백 정리</strong> — 연속된 띄어쓰기와 탭을 공백 한 칸으로 줄이고, 두 줄 이상 이어진 빈 줄은 빈 줄 하나로 정리합니다. 일반 줄바꿈은 그대로 남기 때문에 문단 구조가 유지됩니다.</li>
          <li><strong>빈 줄 제거</strong> — 내용이 없는 줄(공백만 있는 줄 포함)을 모두 지우고, 글자가 있는 줄만 순서대로 남깁니다. 각 줄의 내용 자체는 건드리지 않습니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📊 같은 입력, 모드별 결과 비교</h2>
        <p className="text-sm leading-relaxed mb-3">
          아래는 &quot;안녕하세요 / 반갑습니다 / (빈 줄 두 개) / 좋은 하루&quot;처럼 줄이 나뉜 텍스트를 각 모드로 처리한 결과입니다. 표에서 <code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">↵</code>는 줄바꿈 위치를 뜻합니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">모드</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">결과</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">특징</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              <tr>
                <td className="px-3 py-2 whitespace-nowrap">줄바꿈 → 공백</td>
                <td className="px-3 py-2"><code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">안녕하세요 반갑습니다 좋은 하루</code></td>
                <td className="px-3 py-2">한 줄, 단어 구분 유지</td>
              </tr>
              <tr>
                <td className="px-3 py-2 whitespace-nowrap">모든 공백 제거</td>
                <td className="px-3 py-2"><code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">안녕하세요반갑습니다좋은하루</code></td>
                <td className="px-3 py-2">띄어쓰기까지 모두 사라짐</td>
              </tr>
              <tr>
                <td className="px-3 py-2 whitespace-nowrap">공백 정리</td>
                <td className="px-3 py-2"><code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">안녕하세요↵반갑습니다↵↵좋은 하루</code></td>
                <td className="px-3 py-2">줄 유지, 빈 줄은 하나로</td>
              </tr>
              <tr>
                <td className="px-3 py-2 whitespace-nowrap">빈 줄 제거</td>
                <td className="px-3 py-2"><code className="bg-gray-100 dark:bg-gray-800 px-1 rounded">안녕하세요↵반갑습니다↵좋은 하루</code></td>
                <td className="px-3 py-2">줄 유지, 빈 줄은 전부 삭제</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div className="rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 p-4 text-sm">
        <p className="font-semibold text-indigo-900 dark:text-indigo-200 mb-1">💡 모드 선택 가이드</p>
        <p className="text-indigo-800 dark:text-indigo-300">
          단어 사이를 자연스럽게 이으려면 <strong>줄바꿈 → 공백</strong>, 한 줄로 완전히 붙이려면 <strong>모든 공백 제거</strong>, 문단 구조를 살리려면 <strong>공백 정규화</strong>를 선택하세요.
        </p>
      </div>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚠️ 주의사항과 한계</h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>문단 구분도 함께 사라집니다</strong> — &quot;줄바꿈 → 공백&quot;은 의도한 문단 나눔까지 모두 한 줄로 합칩니다. 여러 문단을 살려야 한다면 문단별로 나눠서 처리하거나 &quot;공백 정리&quot;를 먼저 써 보세요.</li>
          <li><strong>하이픈으로 끊긴 단어</strong> — 영문 PDF처럼 줄 끝에서 단어가 하이픈(-)으로 나뉜 경우, 줄바꿈이 공백으로 바뀌면서 &quot;infor- mation&quot;처럼 하이픈과 공백이 남습니다. 이 부분은 직접 수정해야 합니다.</li>
          <li><strong>한글 단어 중간의 줄바꿈</strong> — 원문에서 한 단어가 줄 끝에서 잘려 있었다면, 공백 치환 후 단어 사이에 띄어쓰기가 생길 수 있습니다. 결과를 한 번 훑어보는 것이 좋습니다.</li>
          <li><strong>목록·표 형식 텍스트</strong> — 줄 단위로 의미가 있는 목록이나 표를 한 줄로 합치면 구조를 되돌리기 어렵습니다. 원본은 따로 보관해 두세요.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          { question: '줄바꿈을 제거하면 단어가 붙지 않나요?', answer: '"줄바꿈 → 공백" 모드를 사용하면 줄바꿈 위치에 공백이 삽입되어 단어가 자연스럽게 이어집니다. 공백 없이 완전히 붙이고 싶다면 "모든 공백 제거" 모드를 사용하세요.' },
          { question: 'PDF에서 복사한 텍스트도 정리할 수 있나요?', answer: '네, PDF에서 복사한 텍스트는 줄마다 강제 줄바꿈이 포함됩니다. "줄바꿈 → 공백" 모드로 한 번에 깔끔하게 정리할 수 있습니다.' },
          { question: '"공백 정리"와 "줄바꿈 → 공백"의 차이가 뭔가요?', answer: '"줄바꿈 → 공백"은 모든 줄바꿈을 공백으로 바꿔 한 줄로 만듭니다. "공백 정리"는 연속 공백을 하나로 줄이고 빈 줄을 정리하되, 문단 구분(빈 줄 1개)은 유지합니다.' },
          { question: '여러 모드를 연달아 적용할 수 있나요?', answer: '버튼은 항상 입력창의 원본을 기준으로 동작하므로 결과에 바로 다른 모드가 겹쳐 적용되지는 않습니다. 결과를 복사해 입력창에 다시 붙여넣은 뒤 다른 버튼을 누르면 순서대로 적용할 수 있습니다.' },
        ]}
      />
    </div>
  );
}
