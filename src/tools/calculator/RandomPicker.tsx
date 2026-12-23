'use client';

import { useState, useCallback } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';
import { FaqSection } from '@/components/ui/FaqItem';

type Mode = 'number' | 'list';

interface PickResult {
  values: (number | string)[];
  timestamp: Date;
}

function getSecureRandom(): number {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return array[0] / (0xffffffff + 1);
}

function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(getSecureRandom() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function RandomPicker() {
  const [mode, setMode] = useState<Mode>('number');

  // 숫자 모드
  const [minNum, setMinNum] = useState('1');
  const [maxNum, setMaxNum] = useState('45');
  const [pickCount, setPickCount] = useState('6');
  const [allowDuplicates, setAllowDuplicates] = useState(false);

  // 리스트 모드
  const [listInput, setListInput] = useState('');
  const [listPickCount, setListPickCount] = useState('1');

  // 결과
  const [results, setResults] = useState<PickResult[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);

  const pickNumbers = useCallback(() => {
    const min = parseInt(minNum) || 1;
    const max = parseInt(maxNum) || 100;
    const count = parseInt(pickCount) || 1;

    if (min > max) return;

    const range = max - min + 1;
    if (!allowDuplicates && count > range) return;

    setIsAnimating(true);

    setTimeout(() => {
      let picked: number[] = [];

      if (allowDuplicates) {
        for (let i = 0; i < count; i++) {
          picked.push(Math.floor(getSecureRandom() * range) + min);
        }
      } else {
        const pool = Array.from({ length: range }, (_, i) => i + min);
        const shuffled = shuffleArray(pool);
        picked = shuffled.slice(0, count).sort((a, b) => a - b);
      }

      setResults(prev => [{
        values: picked,
        timestamp: new Date()
      }, ...prev.slice(0, 9)]);

      setIsAnimating(false);
    }, 500);
  }, [minNum, maxNum, pickCount, allowDuplicates]);

  const pickFromList = useCallback(() => {
    const items = listInput
      .split('\n')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    if (items.length === 0) return;

    const count = Math.min(parseInt(listPickCount) || 1, items.length);

    setIsAnimating(true);

    setTimeout(() => {
      const shuffled = shuffleArray(items);
      const picked = shuffled.slice(0, count);

      setResults(prev => [{
        values: picked,
        timestamp: new Date()
      }, ...prev.slice(0, 9)]);

      setIsAnimating(false);
    }, 500);
  }, [listInput, listPickCount]);

  const clearResults = () => setResults([]);

  return (
    <div className="space-y-2">
      {/* 모드 선택 */}
      <div className="flex gap-2">
        {(['number', 'list'] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => { setMode(m); setResults([]); }}
            className={cn(
              'flex-1 py-2 px-4 rounded-lg font-medium transition-colors text-sm',
              mode === m
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            )}
          >
            {m === 'number' && '숫자 추첨'}
            {m === 'list' && '리스트 추첨'}
          </button>
        ))}
      </div>

      {/* 숫자 추첨 */}
      {mode === 'number' && (
        <Card variant="bordered" className="p-5">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  최소값
                </label>
                <Input
                  type="number"
                  value={minNum}
                  onChange={(e) => setMinNum(e.target.value)}
                  placeholder="1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  최대값
                </label>
                <Input
                  type="number"
                  value={maxNum}
                  onChange={(e) => setMaxNum(e.target.value)}
                  placeholder="45"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                추첨 개수
              </label>
              <Input
                type="number"
                value={pickCount}
                onChange={(e) => setPickCount(e.target.value)}
                min="1"
                max="100"
                placeholder="6"
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={allowDuplicates}
                onChange={(e) => setAllowDuplicates(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">
                중복 허용
              </span>
            </label>

            <Button
              onClick={pickNumbers}
              className="w-full"
              disabled={isAnimating}
            >
              {isAnimating ? '추첨 중...' : '추첨하기'}
            </Button>

            {/* 빠른 설정 */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => { setMinNum('1'); setMaxNum('45'); setPickCount('6'); setAllowDuplicates(false); }}
                className="px-3 py-1 text-xs bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                로또 (1~45, 6개)
              </button>
              <button
                onClick={() => { setMinNum('1'); setMaxNum('100'); setPickCount('1'); setAllowDuplicates(false); }}
                className="px-3 py-1 text-xs bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                1~100
              </button>
              <button
                onClick={() => { setMinNum('1'); setMaxNum('10'); setPickCount('1'); setAllowDuplicates(false); }}
                className="px-3 py-1 text-xs bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                1~10
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* 리스트 추첨 */}
      {mode === 'list' && (
        <Card variant="bordered" className="p-5">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                항목 목록 (줄바꿈으로 구분)
              </label>
              <textarea
                value={listInput}
                onChange={(e) => setListInput(e.target.value)}
                placeholder={"홍길동\n김철수\n이영희\n박민수"}
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                추첨 개수
              </label>
              <Input
                type="number"
                value={listPickCount}
                onChange={(e) => setListPickCount(e.target.value)}
                min="1"
                placeholder="1"
              />
            </div>

            <Button
              onClick={pickFromList}
              className="w-full"
              disabled={isAnimating || listInput.trim().length === 0}
            >
              {isAnimating ? '추첨 중...' : '추첨하기'}
            </Button>
          </div>
        </Card>
      )}

      {/* 결과 */}
      {results.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
              추첨 결과
            </h3>
            <button
              onClick={clearResults}
              className="text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            >
              기록 삭제
            </button>
          </div>

          {results.map((result, idx) => (
            <Card
              key={idx}
              variant="bordered"
              className={cn(
                'p-4',
                idx === 0 && 'ring-2 ring-blue-500'
              )}
            >
              <div className="flex flex-wrap gap-2 justify-center mb-2">
                {result.values.map((value, i) => (
                  <div
                    key={i}
                    className={cn(
                      'min-w-[48px] h-12 flex items-center justify-center rounded-full font-bold text-lg',
                      typeof value === 'number'
                        ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white'
                        : 'bg-gradient-to-br from-green-500 to-teal-600 text-white px-4'
                    )}
                  >
                    {value}
                  </div>
                ))}
              </div>
              <div className="text-xs text-center text-gray-400">
                {result.timestamp.toLocaleTimeString()}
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
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎲 랜덤 추첨기란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">랜덤 추첨기는 지정한 범위에서 무작위 숫자를 뽑거나 목록에서 항목을 추첨하는 도구입니다.</strong>{' '}
          <strong>로또 번호 생성, 제비뽑기, 당첨자 선정, 순서 정하기</strong> 등 다양한 상황에 활용할 수 있습니다.
          <strong>crypto.getRandomValues</strong>를 사용하여 예측 불가능한 진정한 무작위 결과를 제공합니다.
          최대 <strong>10개의 추첨 기록</strong>을 저장하여 이전 결과를 확인할 수 있습니다.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 핵심 포인트</p>
          <p className="text-blue-800 dark:text-blue-300"><strong>암호학적 난수</strong>를 사용해 <code>Math.random()</code>보다 훨씬 공정한 결과를 보장합니다.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 추첨 모드 비교
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">모드</th>
                <th className="text-left py-2 px-2">입력</th>
                <th className="text-left py-2 px-2">활용 예시</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">숫자 추첨</td><td>최소값~최대값, 개수</td><td>로또 번호, 랜덤 숫자 게임</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">리스트 추첨</td><td>항목 목록 (줄바꿈)</td><td>당첨자 선정, 순서 정하기</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">중복 허용</td><td>숫자 모드 옵션</td><td>주사위 시뮬레이션</td></tr>
              <tr><td className="py-2 px-2 font-medium">중복 불허</td><td>숫자 모드 기본값</td><td>로또, 추첨 당첨자</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          상단의 <strong>숫자 추첨</strong>과 <strong>리스트 추첨</strong> 중 하나를 고른 뒤 아래 순서대로 진행하면 됩니다.
          모드를 바꾸면 이전 추첨 기록은 초기화됩니다.
        </p>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>숫자 추첨</strong>: 최소값과 최대값을 입력하고 뽑을 개수를 정합니다. 같은 숫자가 다시 나와도 되면 &quot;중복 허용&quot;을 체크합니다.</li>
          <li><strong>빠른 설정</strong>: 로또(1~45, 6개), 1~100, 1~10 버튼을 누르면 범위와 개수가 한 번에 채워집니다.</li>
          <li><strong>리스트 추첨</strong>: 이름이나 항목을 한 줄에 하나씩 붙여넣고 뽑을 개수를 입력합니다. 앞뒤 공백과 빈 줄은 자동으로 제외됩니다.</li>
          <li><strong>추첨하기</strong>를 누르면 약 0.5초 뒤 결과가 표시되고, 가장 최근 결과는 파란 테두리로 강조됩니다.</li>
          <li>이전 결과는 최대 10개까지 아래에 쌓이며, <strong>기록 삭제</strong> 버튼으로 한 번에 지울 수 있습니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ 무작위 추첨은 어떻게 이뤄지나
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          이 도구는 브라우저의 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">crypto.getRandomValues()</code>로
          32비트 정수를 하나 받은 뒤 2의 32제곱으로 나눠 0 이상 1 미만의 값을 만듭니다. 이 값을 범위 크기에 곱해 정수로 내리는 방식으로 숫자를 고릅니다.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>중복 불허</strong>: 범위 안의 모든 숫자로 목록을 만든 다음 <strong>피셔-예이츠(Fisher-Yates) 셔플</strong>로 섞고 앞에서부터 필요한 개수만 가져옵니다. 결과는 보기 쉽게 오름차순으로 정렬됩니다.</li>
          <li><strong>중복 허용</strong>: 매번 범위 전체에서 독립적으로 하나씩 뽑기 때문에 같은 숫자가 연달아 나올 수 있습니다. 결과는 뽑힌 순서 그대로 표시됩니다.</li>
          <li><strong>리스트 추첨</strong>: 입력한 항목 전체를 같은 방식으로 섞은 뒤 앞에서부터 꺼냅니다. 정렬하지 않으므로 표시 순서 자체를 &quot;뽑힌 순서&quot;로 써도 됩니다.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          피셔-예이츠 셔플은 모든 배열 순서가 같은 확률로 나오는 표준 알고리즘이라, 앞쪽에 입력한 사람이 유리하거나 불리해지는 일이 없습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔐 Math.random()과 뭐가 다른가
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          자바스크립트의 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">Math.random()</code>은
          시드값에서 수식으로 숫자를 만들어내는 <strong>의사난수(pseudo-random)</strong>입니다.
          충분히 무작위처럼 보이지만 알고리즘이 정해져 있어 이론적으로는 다음 값을 추정할 여지가 있습니다.
          이 도구가 쓰는 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">crypto.getRandomValues()</code>는
          운영체제가 수집한 예측 불가능한 물리적 잡음을 바탕으로 값을 만듭니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">항목</th>
                <th className="text-left py-2 px-2">Math.random()</th>
                <th className="text-left py-2 px-2">crypto.getRandomValues()</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">방식</td><td>수식 기반 의사난수</td><td>OS 엔트로피 기반</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">예측 가능성</td><td>이론상 추정 가능</td><td>사실상 불가능</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">속도</td><td>매우 빠름</td><td>약간 느림</td></tr>
              <tr><td className="py-1.5 px-2">적합한 용도</td><td>애니메이션, 간단한 셔플</td><td>추첨, 토큰 생성</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          경품 추첨처럼 <strong>결과에 이해관계가 걸린 상황</strong>에서는 후자를 쓰는 편이 안전합니다.
          체감 차이는 없지만 &quot;조작이 아니냐&quot;는 논란의 여지를 줄일 수 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎯 공정한 추첨을 위한 준비
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          난수 자체보다 <strong>운영 방식</strong>에서 시비가 붙는 경우가 훨씬 많습니다. 이런 점들을 미리 정해두세요.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>명단을 먼저 확정</strong> — 추첨을 돌린 뒤 명단을 고치면 결과 신뢰도가 무너집니다. 참가자 목록을 먼저 공개하세요.</li>
          <li><strong>중복 이름 정리</strong> — 동명이인이 있으면 번호를 붙여 구분해야 당첨자가 명확해집니다.</li>
          <li><strong>재추첨 규칙 사전 공지</strong> — &quot;당첨자가 응답 없으면 며칠 뒤 재추첨&quot; 같은 기준을 미리 알려두면 분쟁이 줄어듭니다.</li>
          <li><strong>한 번에 뽑기</strong> — 한 명씩 여러 번 돌리기보다 필요한 인원수만큼 한 번에 뽑는 편이 깔끔합니다.</li>
          <li><strong>과정 공개</strong> — 화면을 공유하거나 녹화하면 결과에 대한 신뢰가 크게 올라갑니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 활용 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>로또 번호</strong>: 빠른 설정의 "로또" 버튼으로 1~45 중 6개 즉시 추첨</li>
          <li><strong>팀 순서</strong>: 팀원 이름을 리스트에 입력하고 발표 순서 결정</li>
          <li><strong>경품 추첨</strong>: 참가자 명단 입력 후 당첨자 수만큼 추첨</li>
          <li><strong>과제 배분</strong>: 과제 목록 입력 후 랜덤 배분</li>
          <li><strong>발표·청소 당번</strong>: 리스트 추첨에서 개수를 전체 인원수로 넣으면 모든 사람이 한 번씩 등장하는 무작위 순서표가 됩니다</li>
          <li><strong>주사위 대용</strong>: 1~6, 1개, 중복 허용으로 설정하면 주사위를 굴린 것과 같은 결과를 얻을 수 있습니다</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 사용 시 주의사항
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>결과가 안 나올 때</strong> — 최소값이 최대값보다 크거나, 중복 불허 상태에서 추첨 개수가 범위보다 많으면(예: 1~10에서 11개) 버튼을 눌러도 결과가 생기지 않습니다. 입력값을 다시 확인하세요.</li>
          <li><strong>소수점 입력</strong> — 숫자 칸은 정수로만 해석되며 소수점 이하는 버려집니다. 빈칸으로 두면 최소값은 1, 최대값은 100으로 처리됩니다.</li>
          <li><strong>너무 넓은 범위</strong> — 중복 불허 모드는 범위 안의 숫자를 모두 목록으로 만든 뒤 섞기 때문에, 수백만 단위의 범위를 넣으면 브라우저가 느려질 수 있습니다.</li>
          <li><strong>리스트의 중복 항목</strong> — 같은 이름을 두 줄 입력하면 별개의 항목으로 취급되어 당첨 확률이 두 배가 됩니다. 응모 횟수에 따라 가중치를 줄 때는 이 점을 활용할 수 있지만, 의도치 않은 중복은 미리 지워두세요.</li>
          <li><strong>리스트 추첨 개수 초과</strong> — 입력한 항목보다 많은 개수를 넣으면 항목 수만큼만 뽑힙니다.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '숫자 결과는 왜 작은 수부터 정렬돼서 나오나요?',
            answer: '중복 불허 모드에서는 로또 번호처럼 확인하기 쉽도록 뽑힌 숫자를 오름차순으로 정렬해 보여줍니다. 중복 허용 모드와 리스트 추첨은 정렬하지 않고 뽑힌 순서대로 표시합니다.',
          },
          {
            question: '이미 당첨된 사람을 빼고 다시 뽑으려면 어떻게 하나요?',
            answer: '리스트 추첨은 한 번 누를 때마다 전체 목록에서 새로 뽑기 때문에 이전 당첨자가 다시 나올 수 있습니다. 당첨자 이름을 목록에서 지운 뒤 다시 추첨하거나, 처음부터 필요한 인원수만큼 한 번에 뽑으면 한 회차 안에서는 같은 사람이 두 번 뽑히지 않습니다.',
          },
          {
            question: '추첨 기록은 어디에 저장되나요?',
            answer: '추첨 기록은 브라우저 메모리에만 저장됩니다. 페이지를 새로고침하면 기록이 삭제되며, 서버에 전송되지 않습니다.',
          },
          {
            question: '참가자 명단이 서버로 전송되나요?',
            answer: '아니요. 입력한 목록과 추첨 결과 모두 브라우저 안에서만 처리되며 외부로 전송되지 않습니다. 실명이나 연락처가 포함된 명단도 안전하게 사용할 수 있습니다.',
          },
          {
            question: '몇 명까지 넣을 수 있나요?',
            answer: '브라우저 메모리가 허용하는 범위에서 수천 명 단위까지 처리할 수 있습니다. 다만 목록이 아주 길면 붙여넣기 직후 잠깐 반응이 느려질 수 있습니다.',
          },
        ]}
      />
    </div>
  );
}
