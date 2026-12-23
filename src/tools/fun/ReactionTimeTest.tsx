'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { ResultShareButtons } from '@/components/share/ResultShareButtons';
import { cn } from '@/lib/utils/cn';
import { FaqSection } from '@/components/ui/FaqItem';
import { encodeShareData, decodeShareData } from '@/lib/utils/share-encoding';

type GameState = 'idle' | 'waiting' | 'go' | 'tooSoon' | 'result';

interface RoundResult {
  round: number;
  time: number;
}

const TOTAL_ROUNDS = 5;
const MIN_DELAY = 400;
const MAX_DELAY = 2000;

function getSecureRandomDelay(): number {
  if (typeof window !== 'undefined' && window.crypto) {
    const array = new Uint32Array(1);
    window.crypto.getRandomValues(array);
    return MIN_DELAY + (array[0] % (MAX_DELAY - MIN_DELAY + 1));
  }
  return MIN_DELAY + Math.floor(Math.random() * (MAX_DELAY - MIN_DELAY + 1));
}

export function ReactionTimeTest() {
  const [gameState, setGameState] = useState<GameState>('idle');
  const [results, setResults] = useState<RoundResult[]>([]);
  const [currentRound, setCurrentRound] = useState(0);
  const [lastTime, setLastTime] = useState<number>(0);
  const startTimeRef = useRef<number>(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimeouts = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimeouts();
  }, [clearTimeouts]);

  const startRound = useCallback(() => {
    clearTimeouts();
    setGameState('waiting');

    const delay = getSecureRandomDelay();
    timeoutRef.current = setTimeout(() => {
      setGameState('go');
      startTimeRef.current = performance.now();
    }, delay);
  }, [clearTimeouts]);

  const handleClick = useCallback(() => {
    if (gameState === 'idle') {
      setResults([]);
      setCurrentRound(1);
      setLastTime(0);
      startRound();
      return;
    }

    if (gameState === 'waiting') {
      // 너무 빨리 클릭 - 처음부터 다시
      clearTimeouts();
      setGameState('tooSoon');
      return;
    }

    if (gameState === 'go') {
      const endTime = performance.now();
      const reactionTime = Math.round(endTime - startTimeRef.current);

      const newResult: RoundResult = {
        round: currentRound,
        time: reactionTime,
      };

      const newResults = [...results, newResult];
      setResults(newResults);
      setLastTime(reactionTime);

      if (currentRound >= TOTAL_ROUNDS) {
        setGameState('result');
      } else {
        // 바로 다음 라운드로 (waiting 상태에서 이전 결과 보여줌)
        setCurrentRound((prev) => prev + 1);
        startRound();
      }
      return;
    }

    if (gameState === 'tooSoon') {
      // 처음부터 다시 시작
      setResults([]);
      setCurrentRound(1);
      setLastTime(0);
      startRound();
      return;
    }

    if (gameState === 'result') {
      setGameState('idle');
      setResults([]);
      setCurrentRound(0);
      setLastTime(0);
    }
  }, [gameState, currentRound, results, startRound, clearTimeouts]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return; // 키 반복 방지
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        handleClick();
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [handleClick]);

  const stats = results.length > 0 ? {
    average: Math.round(results.reduce((sum, r) => sum + r.time, 0) / results.length),
    min: Math.min(...results.map(r => r.time)),
    max: Math.max(...results.map(r => r.time)),
  } : null;

  const getResultText = () => {
    if (!stats) return '';
    return `반응속도 테스트 결과\n평균: ${stats.average}ms\n최소: ${stats.min}ms\n최대: ${stats.max}ms\n\n라운드별:\n${results.map(r => `${r.round}회차: ${r.time}ms`).join('\n')}`;
  };

  const getShareUrl = () => {
    if (!stats || results.length === 0) return '';
    const data = { results: results.map(r => r.time), avg: stats.average };
    const encoded = encodeShareData(data);
    return `${window.location.origin}${window.location.pathname}#share=${encoded}`;
  };

  // URL hash에서 공유 데이터 복원
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (hash.startsWith('#share=')) {
      try {
        const parsed = decodeShareData(hash.slice(7));
        if (parsed.results && Array.isArray(parsed.results)) {
          const restoredResults: RoundResult[] = parsed.results.map((time: number, idx: number) => ({
            round: idx + 1,
            time,
          }));
          setResults(restoredResults);
          setGameState('result');
          setCurrentRound(parsed.results.length);
          // hash 제거
          window.history.replaceState(null, '', window.location.pathname);
        }
      } catch {
        // 잘못된 hash는 무시
      }
    }
  }, []);

  const getReactionRating = (ms: number) => {
    if (ms < 200) return { label: '프로게이머급 🔥', comment: '와 진짜 미쳤다...', color: 'text-emerald-600 dark:text-emerald-400' };
    if (ms < 250) return { label: '매우 빠름 ⚡', comment: '반사신경 장난 아닌데?', color: 'text-emerald-600 dark:text-emerald-400' };
    if (ms < 300) return { label: '빠름 👍', comment: '꽤 빠르네! 상위권이야', color: 'text-green-600 dark:text-green-400' };
    if (ms < 350) return { label: '보통', comment: '평균 수준이야. 연습하면 더 빨라질 수 있어!', color: 'text-yellow-600 dark:text-yellow-400' };
    if (ms < 450) return { label: '느림 🐢', comment: '졸린 건 아니지...?', color: 'text-orange-600 dark:text-orange-400' };
    return { label: '매우 느림 😴', comment: '커피 한 잔 하고 다시 해보자', color: 'text-red-600 dark:text-red-400' };
  };

  return (
    <div className="space-y-2">
      <div
        role="button"
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={(e) => {
          // 키보드 이벤트는 window에서만 처리 (중복 방지)
          e.preventDefault();
        }}
        className={cn(
          'relative w-full aspect-[2.5/1] min-h-[200px] rounded-2xl cursor-pointer select-none',
          'flex flex-col items-center justify-center gap-4 transition-colors duration-150',
          'focus:outline-none focus-visible:ring-4 focus-visible:ring-offset-2',
          gameState === 'idle' && 'bg-slate-100 dark:bg-slate-800 focus-visible:ring-slate-400',
          gameState === 'waiting' && 'bg-amber-100 dark:bg-amber-900/40 focus-visible:ring-amber-400',
          gameState === 'go' && 'bg-emerald-100 dark:bg-emerald-900/40 focus-visible:ring-emerald-400',
          gameState === 'tooSoon' && 'bg-rose-100 dark:bg-rose-900/30 focus-visible:ring-rose-400',
          gameState === 'result' && 'bg-blue-100 dark:bg-blue-900/30 focus-visible:ring-blue-400'
        )}
      >
        {gameState === 'idle' && (
          <>
            <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
              <TargetIcon className="w-6 h-6 text-slate-500 dark:text-slate-400" />
            </div>
            <div className="text-center px-4">
              <p className="text-lg font-semibold text-slate-700 dark:text-slate-200">
                클릭하여 시작
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                클릭, 터치, 또는 스페이스바
              </p>
            </div>
          </>
        )}

        {gameState === 'waiting' && (
          <>
            <div className="w-12 h-12 rounded-full bg-amber-200 dark:bg-amber-800/50 flex items-center justify-center">
              <ClockIcon className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="text-center px-4">
              <p className="text-lg font-semibold text-amber-700 dark:text-amber-300">
                초록색으로 바뀌면 클릭
              </p>
              <p className="text-sm text-amber-600 dark:text-amber-400 mt-1">
                {currentRound} / {TOTAL_ROUNDS} 라운드
              </p>
              {lastTime > 0 && (
                <p className={cn('text-sm mt-2', getReactionRating(lastTime).color)}>
                  이전: {lastTime}ms ({getReactionRating(lastTime).label})
                </p>
              )}
            </div>
          </>
        )}

        {gameState === 'go' && (
          <>
            <div className="w-12 h-12 rounded-full bg-emerald-200 dark:bg-emerald-800/50 flex items-center justify-center">
              <BoltIcon className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
              지금 클릭!
            </p>
          </>
        )}

        {gameState === 'tooSoon' && (
          <>
            <div className="w-12 h-12 rounded-full bg-rose-200 dark:bg-rose-800/40 flex items-center justify-center">
              <XIcon className="w-6 h-6 text-rose-600 dark:text-rose-400" />
            </div>
            <div className="text-center px-4">
              <p className="text-lg font-semibold text-rose-700 dark:text-rose-300">
                너무 빨랐습니다
              </p>
              <p className="text-sm text-rose-600 dark:text-rose-400 mt-1">
                처음부터 다시 시작합니다
              </p>
              <p className="text-xs text-rose-500 dark:text-rose-500 mt-2">
                클릭하여 재시작
              </p>
            </div>
          </>
        )}

        {gameState === 'result' && stats && (
          <>
            <div className="w-12 h-12 rounded-full bg-blue-200 dark:bg-blue-800/50 flex items-center justify-center">
              <TrophyIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="text-center px-4">
              <p className="text-3xl font-bold text-blue-700 dark:text-blue-300">
                {stats.average}ms
              </p>
              <p className={cn('text-lg font-medium mt-1', getReactionRating(stats.average).color)}>
                {getReactionRating(stats.average).label}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {getReactionRating(stats.average).comment}
              </p>
              <p className="text-sm text-blue-600 dark:text-blue-400 mt-2">
                클릭하여 다시 시작
              </p>
            </div>
          </>
        )}
      </div>

      {results.length > 0 && (
        <Card variant="bordered" className="p-4">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
              측정 결과
            </h3>
            {gameState === 'result' && (
              <CopyButton text={getResultText()} label="결과 복사" />
            )}
          </div>

          {stats && (
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="text-center p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <p className="text-xs text-slate-500 dark:text-slate-400">평균</p>
                <p className="text-xl font-bold text-slate-900 dark:text-slate-100">{stats.average}ms</p>
              </div>
              <div className="text-center p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                <p className="text-xs text-emerald-600 dark:text-emerald-400">최소</p>
                <p className="text-xl font-bold text-emerald-700 dark:text-emerald-300">{stats.min}ms</p>
              </div>
              <div className="text-center p-3 bg-rose-50 dark:bg-rose-900/20 rounded-lg">
                <p className="text-xs text-rose-600 dark:text-rose-400">최대</p>
                <p className="text-xl font-bold text-rose-700 dark:text-rose-300">{stats.max}ms</p>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {results.map((result) => (
              <div
                key={result.round}
                className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg"
              >
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  {result.round}회차
                </span>
                <span className={cn('font-mono font-semibold', getReactionRating(result.time).color)}>
                  {result.time}ms
                </span>
              </div>
            ))}
          </div>

          {gameState === 'result' && stats && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <ResultShareButtons
                url={getShareUrl()}
                title={`반응속도 테스트 결과: 평균 ${stats.average}ms`}
                description={`최소 ${stats.min}ms, 최대 ${stats.max}ms - ToolPiki`}
              />
            </div>
          )}
        </Card>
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
          ⚡ 반응속도 테스트란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">반응속도 테스트는 시각적 자극에 대한 반응 시간을 밀리초(ms) 단위로 측정합니다.</strong>{' '}
          화면이 <strong>초록색으로 바뀌는 순간</strong> 얼마나 빨리 클릭하는지를 <strong>5회 측정</strong>하여 평균을 냅니다.
          일반 성인 평균은 <strong>200~300ms</strong>이며, 프로게이머는 <strong>150ms 이하</strong>를 기록하기도 합니다.
          측정 결과를 공유하여 친구들과 비교해보세요.
        </p>

        <div className="mt-4 rounded-lg bg-violet-50 dark:bg-violet-950/30 border border-violet-100 dark:border-violet-900 p-4 text-sm">
          <p className="font-semibold text-violet-900 dark:text-violet-200 mb-1">⚡ 등급 기준</p>
          <p className="text-violet-800 dark:text-violet-300">
            <strong>150ms 이하</strong>는 최상위급(프로게이머). 일반 성인은 <strong>250~300ms</strong>가 평균입니다.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📝 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>측정 영역을 클릭</strong>하거나 터치, 또는 스페이스바·엔터 키를 눌러 시작합니다.</li>
          <li>영역이 <strong>노란색(대기)</strong>으로 바뀌면 손을 준비한 채 기다립니다. 초록색으로 바뀌기까지의 대기 시간은 매 라운드 <strong>약 0.4~2초 사이에서 무작위</strong>로 정해집니다.</li>
          <li>영역이 <strong>초록색</strong>으로 바뀌고 &quot;지금 클릭!&quot;이 보이면 최대한 빨리 클릭합니다. 그 사이 걸린 시간이 해당 라운드 기록이 됩니다.</li>
          <li>기록이 저장되면 곧바로 다음 라운드 대기 화면으로 넘어가고, 직전 기록과 등급이 함께 표시됩니다.</li>
          <li>초록색이 되기 전에 누르면 <strong>&quot;너무 빨랐습니다&quot;</strong>가 뜨고, 기록이 초기화되어 1라운드부터 다시 시작합니다.</li>
          <li>5라운드를 마치면 <strong>평균·최소·최대</strong>와 라운드별 기록이 나오며, 결과 복사나 공유 버튼으로 기록을 남길 수 있습니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 반응속도 기준표
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">반응시간</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">등급</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">해당 그룹</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">150ms 이하</td><td className="font-medium text-emerald-600 dark:text-emerald-400">최상위</td><td>프로게이머, 운동선수</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">150~200ms</td><td className="font-medium text-green-600 dark:text-green-400">매우 빠름</td><td>숙련된 게이머</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">200~250ms</td><td className="font-medium text-blue-600 dark:text-blue-400">빠름</td><td>일반 게이머</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">250~300ms</td><td className="font-medium text-yellow-600 dark:text-yellow-400">평균</td><td>일반 성인</td></tr>
              <tr><td className="py-2 px-2 font-mono">300ms 이상</td><td className="font-medium text-orange-600 dark:text-orange-400">느림</td><td>개선 여지 있음</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 결과 해석하기
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          결과 화면의 큰 숫자는 5회 기록의 <strong>평균</strong>이고, 등급 문구도 이 평균을 기준으로 붙습니다.
          평균만 보지 말고 <strong>최소값과 최대값의 차이</strong>도 함께 확인해 보세요.
          차이가 작다면 집중이 고르게 유지된 것이고, 한 라운드만 유독 느리다면 잠깐 방심했거나 입력이 늦게 인식된 경우일 수 있습니다.
        </p>
        <p className="text-sm leading-relaxed mb-3">
          이 도구의 등급은 평균 200ms 미만 &apos;프로게이머급&apos;, 250ms 미만 &apos;매우 빠름&apos;, 300ms 미만 &apos;빠름&apos;, 350ms 미만 &apos;보통&apos;, 450ms 미만 &apos;느림&apos;, 그 이상 &apos;매우 느림&apos;으로 나뉩니다.
          브라우저에서 측정하면 기기와 화면 지연이 더해지기 때문에, 위 기준표보다 조금 넉넉하게 구간을 잡았습니다.
        </p>
        <p className="text-sm leading-relaxed">
          결과는 어디까지나 <strong>재미와 자기 비교를 위한 참고값</strong>입니다.
          의학적 검사나 운전 적성, 신경 기능 평가를 대신할 수 없으며, 다른 사이트나 다른 기기에서 잰 기록과 그대로 비교하기도 어렵습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🖥️ 측정값에 영향을 주는 요인
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          화면에 표시되는 숫자는 순수한 신경 반응 시간만이 아니라, 기기와 환경에서 생기는 지연까지 합쳐진 값입니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">요인</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">영향</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">모니터 주사율</td><td className="py-2 px-2">60Hz 화면은 약 16.7ms마다, 144Hz 화면은 약 6.9ms마다 새 화면을 그립니다. 주사율이 낮을수록 색 변화가 늦게 보일 수 있습니다.</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">디스플레이 응답</td><td className="py-2 px-2">TV의 영상 보정 모드나 일부 모니터 설정은 화면 출력 자체를 늦춥니다. 게임 모드가 있다면 켜두는 편이 유리합니다.</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">입력 장치</td><td className="py-2 px-2">무선 마우스·블루투스 키보드·터치스크린은 장치마다 입력 인식 지연이 다릅니다.</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">브라우저·기기 부하</td><td className="py-2 px-2">탭이 많이 열려 있거나 절전 모드일 때는 화면 갱신이 밀려 기록이 늘어날 수 있습니다.</td></tr>
              <tr><td className="py-2 px-2 font-medium">컨디션·집중도</td><td className="py-2 px-2">피로, 수면 부족, 주의 분산은 같은 사람이라도 기록을 크게 흔듭니다.</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 반응속도 향상 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>충분한 수면</strong>: 피로와 수면 부족은 반응속도를 눈에 띄게 늦춥니다</li>
          <li><strong>카페인</strong>: 적정량의 카페인은 일시적으로 각성도를 높여 반응에 도움이 될 수 있음</li>
          <li><strong>모니터 주사율</strong>: 144Hz 이상 모니터는 화면 변화를 더 빨리 보여줌</li>
          <li><strong>꾸준한 연습</strong>: 반복 연습으로 집중 유지와 입력 타이밍이 안정됨</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🚀 반응속도 높이는 방법
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>충분한 수면 (7~8시간)</strong>: 수면 부족은 반응속도와 주의력을 함께 떨어뜨립니다. 일정한 수면 패턴이 가장 중요합니다.</li>
          <li><strong>규칙적인 유산소 운동</strong>: 꾸준한 운동은 전반적인 컨디션과 집중력 유지에 도움이 됩니다.</li>
          <li><strong>에임 트레이닝 게임</strong>: Aim Lab, KovaaK&apos;s 같은 에임 트레이너로 짧게라도 매일 연습하면 입력 타이밍이 익숙해집니다.</li>
          <li><strong>카페인 적정 섭취</strong>: 커피 1~2잔 정도의 카페인은 일시적으로 각성도를 높일 수 있습니다. 과다 섭취는 손떨림 등 역효과.</li>
          <li><strong>스트레칭과 손 워밍업</strong>: 측정 전 손목·손가락을 가볍게 풀어주면 초반 라운드가 덜 굳습니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎯 더 정확하게 측정하는 요령
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>같은 환경에서 반복</strong>: 기록을 비교하려면 같은 기기, 같은 입력 방식, 비슷한 시간대에서 재는 것이 좋습니다.</li>
          <li><strong>여러 세트 측정</strong>: 한 세트(5회)는 우연의 영향을 받기 쉬우니 2~3세트를 재서 평균끼리 비교해 보세요.</li>
          <li><strong>예측 클릭 피하기</strong>: 대기 시간이 무작위라 타이밍을 찍어서 누르면 조기 클릭으로 처음부터 다시 하게 됩니다. 색이 바뀌는 것을 보고 누르는 것이 결국 더 빠릅니다.</li>
          <li><strong>방해 요소 줄이기</strong>: 알림을 끄고, 다른 프로그램을 닫고, 화면 정면에 앉아 측정하면 편차가 줄어듭니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎮 프로게이머 평균 반응속도
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          e스포츠 종목별로 흔히 거론되는 프로 선수 반응속도 수준입니다. 공식 통계가 아닌 대략적인 참고치이며, 종목 특성에 따라 요구되는 반응 유형이 다릅니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">종목</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">평균 반응속도</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">특징</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">발로란트 / CS2</td><td className="font-mono">140~170ms</td><td>순수 에임 반응, 프리파이어 판단</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">리그 오브 레전드</td><td className="font-mono">160~200ms</td><td>스킬 회피·타이밍 반응, 예측 중심</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">오버워치 2</td><td className="font-mono">150~180ms</td><td>트래킹 에임 + 순간 반응 복합</td></tr>
              <tr><td className="py-2 px-2 font-medium">격투 게임 (철권 등)</td><td className="font-mono">130~160ms</td><td>프레임 단위 반응 (60fps 기준 1프레임 약 16.7ms)</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">※ 실제 게임에서는 순수 반응속도 외에 예측, 게임 센스, 상황 판단이 더 중요합니다.</p>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '반응속도는 타고난 건가요, 훈련되는 건가요?',
            answer: '기본적인 신경 전달 속도는 개인차가 있지만, 예측과 판단 속도는 훈련으로 향상됩니다. 프로게이머들도 꾸준한 연습으로 반응속도를 개선합니다.',
          },
          {
            question: '나이가 들면 반응속도가 느려지나요?',
            answer: '네, 일반적으로 20대 이후 반응속도가 서서히 감소하는 경향이 있습니다. 다만 규칙적인 운동과 건강한 생활습관이 유지에 도움이 됩니다.',
          },
          {
            question: '모바일과 PC 결과가 다른 이유는?',
            answer: '입력 장치와 화면의 지연 시간이 다르기 때문입니다. 터치스크린은 보통 마우스보다 입력 인식이 늦어 PC 쪽 결과가 더 빠르게 나오는 경우가 많습니다.',
          },
          {
            question: '초록색으로 바뀌는 타이밍은 왜 매번 다른가요?',
            answer: '타이밍을 외워서 미리 누르는 것을 막기 위해서입니다. 매 라운드 대기 시간이 약 0.4~2초 사이에서 무작위로 정해지므로 화면 변화를 보고 반응해야 정확한 기록이 나옵니다.',
          },
          {
            question: '결과 공유 링크에는 어떤 정보가 담기나요?',
            answer: '라운드별 기록과 평균값만 링크 주소 안에 담깁니다. 링크를 연 사람은 같은 결과 화면을 볼 수 있고, 다시 시작을 누르면 직접 측정할 수 있습니다.',
          },
        ]}
      />
    </div>
  );
}

function TargetIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </svg>
  );
}

function ClockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" d="M12 7v5l3 3" />
    </svg>
  );
}

function BoltIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 2L3 14h8l-1 8 10-12h-8l1-8z" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

function TrophyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 3h14v4a7 7 0 01-14 0V3z" />
      <path strokeLinecap="round" d="M12 14v4m-3 3h6" />
      <path strokeLinecap="round" d="M5 5H3a1 1 0 00-1 1v2a4 4 0 004 4m14-7h2a1 1 0 011 1v2a4 4 0 01-4 4" />
    </svg>
  );
}
