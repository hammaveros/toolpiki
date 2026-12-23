'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils/cn';
import { FaqSection } from '@/components/ui/FaqItem';

type Mode = 'timer' | 'stopwatch' | 'pomodoro';
type PomodoroPhase = 'work' | 'shortBreak' | 'longBreak';

const POMODORO_TIMES = {
  work: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  if (h > 0) {
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function formatStopwatch(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const centiseconds = Math.floor((ms % 1000) / 10);

  if (h > 0) {
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
  }
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
}

export function Timer() {
  const [mode, setMode] = useState<Mode>('timer');

  // Timer state
  const [timerMinutes, setTimerMinutes] = useState(5);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRemaining, setTimerRemaining] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  // Stopwatch state
  const [stopwatchTime, setStopwatchTime] = useState(0);
  const [stopwatchRunning, setStopwatchRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const stopwatchStartRef = useRef<number>(0);
  const stopwatchAccumulatedRef = useRef<number>(0);

  // Pomodoro state
  const [pomodoroPhase, setPomodoroPhase] = useState<PomodoroPhase>('work');
  const [pomodoroRemaining, setPomodoroRemaining] = useState(POMODORO_TIMES.work);
  const [pomodoroRunning, setPomodoroRunning] = useState(false);
  const [pomodoroCount, setPomodoroCount] = useState(0);

  // Timer logic
  useEffect(() => {
    if (!timerRunning || timerRemaining <= 0) return;

    const interval = setInterval(() => {
      setTimerRemaining((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          // 알림음
          if (typeof window !== 'undefined' && 'Notification' in window) {
            new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdH2Onp6Xkop+c29uc3+KlZqZlI2Dfnl4fIOOmZ6emZKLgXt4eHyDjpmfnpmSioB7eHh9hI+aoJ6ZkYh+eXl6f4aSmp+dmI+GfHl5e4GHkpqdm5aNg3x5eXyCiJObnZuUjIJ8eXl+g4mUm52ak4uBe3l5f4SKlJycmpKKgHp5en+EipWcnJmRiX96eXqAhYuVnJyZkIh+enp6gYaLlZybmJCHfXp6e4GGjJacm5iQhn16ent/hoyWnJuXj4Z9enp7gIaMlpyblo+FfHp6e4CHjZacm5WOhHx6enuAh42WnJuVjYN8enp7gIeNlpyblI2De3p6e4CHjZacm5SNg3t6').play().catch(() => {});
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timerRunning, timerRemaining]);

  // Stopwatch logic
  useEffect(() => {
    if (!stopwatchRunning) return;

    const interval = setInterval(() => {
      setStopwatchTime(stopwatchAccumulatedRef.current + (Date.now() - stopwatchStartRef.current));
    }, 10);

    return () => clearInterval(interval);
  }, [stopwatchRunning]);

  // Pomodoro logic
  useEffect(() => {
    if (!pomodoroRunning || pomodoroRemaining <= 0) return;

    const interval = setInterval(() => {
      setPomodoroRemaining((prev) => {
        if (prev <= 1) {
          // 다음 페이즈로
          if (pomodoroPhase === 'work') {
            const newCount = pomodoroCount + 1;
            setPomodoroCount(newCount);
            if (newCount % 4 === 0) {
              setPomodoroPhase('longBreak');
              return POMODORO_TIMES.longBreak;
            } else {
              setPomodoroPhase('shortBreak');
              return POMODORO_TIMES.shortBreak;
            }
          } else {
            setPomodoroPhase('work');
            return POMODORO_TIMES.work;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [pomodoroRunning, pomodoroRemaining, pomodoroPhase, pomodoroCount]);

  const startTimer = useCallback(() => {
    const total = timerMinutes * 60 + timerSeconds;
    if (total > 0) {
      setTimerRemaining(total);
      setTimerRunning(true);
    }
  }, [timerMinutes, timerSeconds]);

  const startStopwatch = useCallback(() => {
    stopwatchStartRef.current = Date.now();
    setStopwatchRunning(true);
  }, []);

  const pauseStopwatch = useCallback(() => {
    stopwatchAccumulatedRef.current = stopwatchTime;
    setStopwatchRunning(false);
  }, [stopwatchTime]);

  const resetStopwatch = useCallback(() => {
    setStopwatchRunning(false);
    setStopwatchTime(0);
    stopwatchAccumulatedRef.current = 0;
    setLaps([]);
  }, []);

  const addLap = useCallback(() => {
    setLaps((prev) => [stopwatchTime, ...prev]);
  }, [stopwatchTime]);

  return (
    <div className="space-y-2">
      {/* 모드 선택 */}
      <div className="flex gap-2">
        {(['timer', 'stopwatch', 'pomodoro'] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={cn(
              'flex-1 py-2 px-4 rounded-lg font-medium transition-colors',
              mode === m
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            )}
          >
            {m === 'timer' && '타이머'}
            {m === 'stopwatch' && '스톱워치'}
            {m === 'pomodoro' && '뽀모도로'}
          </button>
        ))}
      </div>

      {/* 타이머 */}
      {mode === 'timer' && (
        <Card variant="bordered" className="p-6">
          {!timerRunning && timerRemaining === 0 ? (
            <div className="space-y-6">
              <div className="flex justify-center gap-4">
                <div className="text-center">
                  <label className="block text-sm text-gray-500 dark:text-gray-400 mb-2">분</label>
                  <input
                    type="number"
                    min="0"
                    max="99"
                    value={timerMinutes}
                    onChange={(e) => setTimerMinutes(Math.max(0, Math.min(99, parseInt(e.target.value) || 0)))}
                    className="w-20 text-center text-3xl font-mono p-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                  />
                </div>
                <span className="text-3xl font-mono self-end pb-2">:</span>
                <div className="text-center">
                  <label className="block text-sm text-gray-500 dark:text-gray-400 mb-2">초</label>
                  <input
                    type="number"
                    min="0"
                    max="59"
                    value={timerSeconds}
                    onChange={(e) => setTimerSeconds(Math.max(0, Math.min(59, parseInt(e.target.value) || 0)))}
                    className="w-20 text-center text-3xl font-mono p-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                  />
                </div>
              </div>
              <div className="flex gap-2 justify-center">
                {[1, 3, 5, 10, 15, 30].map((m) => (
                  <button
                    key={m}
                    onClick={() => { setTimerMinutes(m); setTimerSeconds(0); }}
                    className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
                  >
                    {m}분
                  </button>
                ))}
              </div>
              <Button onClick={startTimer} className="w-full">시작</Button>
            </div>
          ) : (
            <div className="text-center space-y-6">
              <div className="text-6xl font-mono font-bold text-gray-900 dark:text-white">
                {formatTime(timerRemaining)}
              </div>
              <div className="flex gap-4 justify-center">
                {timerRunning ? (
                  <Button onClick={() => setTimerRunning(false)} variant="secondary">일시정지</Button>
                ) : (
                  <Button onClick={() => setTimerRunning(true)}>계속</Button>
                )}
                <Button onClick={() => { setTimerRunning(false); setTimerRemaining(0); }} variant="secondary">
                  초기화
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* 스톱워치 */}
      {mode === 'stopwatch' && (
        <Card variant="bordered" className="p-6">
          <div className="text-center space-y-6">
            <div className="text-5xl font-mono font-bold text-gray-900 dark:text-white">
              {formatStopwatch(stopwatchTime)}
            </div>
            <div className="flex gap-4 justify-center">
              {!stopwatchRunning ? (
                <Button onClick={startStopwatch}>{stopwatchTime > 0 ? '계속' : '시작'}</Button>
              ) : (
                <Button onClick={pauseStopwatch} variant="secondary">일시정지</Button>
              )}
              {stopwatchRunning && (
                <Button onClick={addLap} variant="secondary">랩</Button>
              )}
              {stopwatchTime > 0 && !stopwatchRunning && (
                <Button onClick={resetStopwatch} variant="secondary">초기화</Button>
              )}
            </div>
          </div>
          {laps.length > 0 && (
            <div className="mt-6 max-h-40 overflow-y-auto">
              {laps.map((lap, i) => (
                <div key={i} className="flex justify-between py-2 border-b dark:border-gray-700 text-sm">
                  <span className="text-gray-500">랩 {laps.length - i}</span>
                  <span className="font-mono">{formatStopwatch(lap)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* 뽀모도로 */}
      {mode === 'pomodoro' && (
        <Card variant="bordered" className="p-6">
          <div className="text-center space-y-6">
            <div className={cn(
              'text-lg font-medium',
              pomodoroPhase === 'work' && 'text-red-600 dark:text-red-400',
              pomodoroPhase === 'shortBreak' && 'text-green-600 dark:text-green-400',
              pomodoroPhase === 'longBreak' && 'text-blue-600 dark:text-blue-400'
            )}>
              {pomodoroPhase === 'work' && '집중 시간'}
              {pomodoroPhase === 'shortBreak' && '짧은 휴식'}
              {pomodoroPhase === 'longBreak' && '긴 휴식'}
            </div>
            <div className="text-6xl font-mono font-bold text-gray-900 dark:text-white">
              {formatTime(pomodoroRemaining)}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              완료한 뽀모도로: {pomodoroCount}회
            </div>
            <div className="flex gap-4 justify-center">
              {pomodoroRunning ? (
                <Button onClick={() => setPomodoroRunning(false)} variant="secondary">일시정지</Button>
              ) : (
                <Button onClick={() => setPomodoroRunning(true)}>
                  {pomodoroRemaining === POMODORO_TIMES[pomodoroPhase] ? '시작' : '계속'}
                </Button>
              )}
              <Button
                onClick={() => {
                  setPomodoroRunning(false);
                  setPomodoroPhase('work');
                  setPomodoroRemaining(POMODORO_TIMES.work);
                  setPomodoroCount(0);
                }}
                variant="secondary"
              >
                초기화
              </Button>
            </div>
          </div>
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
          ⏱️ 타이머 & 스톱워치란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">타이머, 스톱워치, 뽀모도로를 한 곳에서 사용할 수 있는 올인원 시간 관리 도구입니다.</strong>{' '}
          <strong>요리, 운동, 공부, 업무</strong> 등 다양한 상황에서 정확한 시간 측정이 필요할 때 유용합니다.
          <strong>빠른 설정 버튼</strong>으로 1분, 3분, 5분 등 자주 쓰는 시간을 원클릭으로 설정할 수 있습니다.
          스톱워치의 <strong>랩 기능</strong>으로 구간별 시간을 기록하고 비교할 수 있습니다.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 핵심 포인트</p>
          <p className="text-blue-800 dark:text-blue-300">하나의 화면에서 <strong>3가지 모드</strong>(타이머·스톱워치·뽀모도로)를 전환할 수 있어 별도 앱이 필요 없습니다.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 모드별 기능 비교
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">모드</th>
                <th className="text-left py-2 px-2">특징</th>
                <th className="text-left py-2 px-2">활용 예시</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">타이머</td><td>카운트다운, 알림음</td><td>요리, 휴식, 프레젠테이션</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">스톱워치</td><td>경과 시간, 랩 기록</td><td>운동, 경기, 작업 시간 측정</td></tr>
              <tr><td className="py-2 px-2 font-medium">뽀모도로</td><td>25분 집중 + 5분 휴식</td><td>공부, 업무 집중력 향상</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📝 모드별 사용 방법
        </h2>
        <div className="space-y-4 text-sm leading-relaxed">
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">타이머 (카운트다운)</h3>
            <ol className="list-decimal list-inside space-y-1">
              <li>상단에서 <strong>타이머</strong> 모드를 선택합니다.</li>
              <li>분(0~99)과 초(0~59)를 직접 입력하거나, 1·3·5·10·15·30분 빠른 설정 버튼을 누릅니다.</li>
              <li><strong>시작</strong>을 누르면 남은 시간이 1초씩 줄어듭니다. 1시간이 넘는 설정은 시:분:초 형식으로 표시됩니다.</li>
              <li>중간에 <strong>일시정지</strong>와 <strong>계속</strong>으로 멈췄다 이어갈 수 있고, <strong>초기화</strong>를 누르면 입력 화면으로 돌아갑니다.</li>
              <li>0이 되면 짧은 알림음이 한 번 울리고 타이머가 멈춥니다.</li>
            </ol>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">스톱워치 (카운트업)</h3>
            <ol className="list-decimal list-inside space-y-1">
              <li><strong>시작</strong>을 누르면 1/100초 단위로 경과 시간이 올라갑니다.</li>
              <li>달리는 중에 <strong>랩</strong>을 누르면 그 순간의 누적 시간이 목록 맨 위에 기록됩니다.</li>
              <li><strong>일시정지</strong> 후 다시 <strong>계속</strong>을 누르면 멈춘 시점부터 이어서 잽니다.</li>
              <li>멈춘 상태에서만 <strong>초기화</strong> 버튼이 나타나며, 누르면 시간과 랩 기록이 모두 지워집니다.</li>
            </ol>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">뽀모도로</h3>
            <ol className="list-decimal list-inside space-y-1">
              <li><strong>시작</strong>을 누르면 25분 집중 시간이 시작됩니다. 현재 단계는 색으로 구분됩니다(집중: 빨강, 짧은 휴식: 초록, 긴 휴식: 파랑).</li>
              <li>집중 시간이 끝나면 완료 횟수가 1 올라가고 바로 다음 단계가 이어서 진행됩니다.</li>
              <li><strong>초기화</strong>를 누르면 단계와 완료 횟수가 처음 상태로 돌아갑니다.</li>
            </ol>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔄 뽀모도로 한 사이클 흐름 예시
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          이 도구는 완료한 집중 횟수가 4의 배수가 될 때마다 긴 휴식을 넣습니다. 처음부터 시작하면 흐름은 다음과 같습니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">순서</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">단계</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">시간</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">누적 경과</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">1</td><td className="py-2 px-2">집중 1</td><td className="py-2 px-2">25분</td><td className="py-2 px-2">25분</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">2</td><td className="py-2 px-2">짧은 휴식</td><td className="py-2 px-2">5분</td><td className="py-2 px-2">30분</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">3~6</td><td className="py-2 px-2">집중 2·3 + 짧은 휴식</td><td className="py-2 px-2">각 25분 / 5분</td><td className="py-2 px-2">1시간 30분</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">7</td><td className="py-2 px-2">집중 4</td><td className="py-2 px-2">25분</td><td className="py-2 px-2">1시간 55분</td></tr>
              <tr><td className="py-2 px-2">8</td><td className="py-2 px-2">긴 휴식</td><td className="py-2 px-2">15분</td><td className="py-2 px-2">2시간 10분</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          즉 한 사이클은 약 2시간 10분이고, 그중 순수 집중 시간은 100분입니다. 하루 목표를 &quot;뽀모도로 8회&quot;처럼 횟수로 잡으면 작업량을 가늠하기 쉽습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🏃 실제 활용 사례
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>요리</strong>: 라면 3분, 반숙 달걀 6~7분처럼 시간이 결과를 좌우하는 조리에 타이머를 맞춰 둡니다.</li>
          <li><strong>발표 연습</strong>: 스톱워치로 전체 발표를 재면서 슬라이드가 넘어갈 때마다 랩을 눌러 어느 구간이 길어지는지 확인합니다.</li>
          <li><strong>달리기·수영</strong>: 한 바퀴마다 랩을 눌러 누적 기록을 남기고, 이웃한 두 기록의 차이로 구간 페이스를 계산합니다.</li>
          <li><strong>시험 대비</strong>: 실제 시험 시간에 맞춰 타이머를 설정하고 문제를 풀어 시간 배분 감각을 익힙니다.</li>
          <li><strong>업무 견적</strong>: 반복되는 작업을 스톱워치로 몇 번 재 두면 다음 일정 산정의 근거가 됩니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 알아두면 좋은 동작 특성과 한계
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>랩은 누적 시간</strong>: 랩 목록에 표시되는 값은 시작부터의 총 경과 시간입니다. 구간 기록이 필요하면 바로 아래 랩과의 차이를 계산하세요.</li>
          <li><strong>스톱워치는 실제 시각 기준</strong>: 시작 시각과 현재 시각의 차이로 계산하므로, 탭을 잠시 벗어났다 돌아와도 경과 시간 자체는 정확하게 표시됩니다.</li>
          <li><strong>타이머·뽀모도로는 1초 단위 감소 방식</strong>: 브라우저가 숨겨진 탭의 작업을 늦추면 남은 시간이 실제보다 천천히 줄어들 수 있습니다.</li>
          <li><strong>뽀모도로 단계 전환은 무음</strong>: 알림음은 타이머 모드 종료 시에만 재생됩니다. 뽀모도로를 쓸 때는 화면을 가끔 확인하세요.</li>
          <li><strong>최대 설정 시간</strong>: 타이머는 99분 59초까지 입력할 수 있습니다. 더 긴 시간은 나눠서 설정해야 합니다.</li>
          <li><strong>저장되지 않음</strong>: 모든 시간과 기록은 브라우저 메모리에만 있으며, 새로고침하면 처음 상태로 돌아갑니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 효과적인 시간 관리 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>타이머</strong>: 작업 시작 전 시간 제한을 두면 집중력과 효율이 높아짐</li>
          <li><strong>스톱워치</strong>: 반복 작업의 시간을 측정해 개선점 파악</li>
          <li><strong>뽀모도로</strong>: 4세트(2시간) 완료 후 15분 긴 휴식 권장</li>
          <li><strong>랩 기능</strong>: 운동 인터벌 훈련에 구간별 기록 활용</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🍅 뽀모도로 기법이란?
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          <strong>뽀모도로 기법</strong>은 1980년대 후반 <strong>프란체스코 시릴로(Francesco Cirillo)</strong>가 고안한 시간 관리 방법입니다.
          이름은 그가 사용한 토마토 모양 주방 타이머에서 유래했습니다(이탈리아어로 토마토를 뽀모도로라고 함).
          <strong>25분 집중과 5분 휴식</strong>을 1세트로 두고, 4세트마다 15~30분의 긴 휴식을 갖는 단순한 구조입니다.
          짧은 인터벌이 뇌의 피로를 줄이고, 마감 효과를 활용해 집중도를 끌어올린다는 점이 핵심입니다.
        </p>
        <p className="text-sm leading-relaxed">
          이 도구의 뽀모도로 모드는 표준 25/5/15 타이밍을 그대로 따릅니다.
          작업 페이즈가 끝나면 자동으로 휴식 페이즈로 넘어가고, 4번째 작업 후에는 긴 휴식이 적용됩니다.
          완료한 뽀모도로 횟수가 카운트되어 하루 작업량을 추적할 수 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🆚 타이머 vs 스톱워치 vs 뽀모도로
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          세 모드는 시간을 다루는 방향이 다릅니다. 상황에 맞게 골라 쓰면 됩니다.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>타이머(카운트다운)</strong>: 정해진 시간이 끝나는 순간이 중요할 때 (라면 3분, 명상 10분, 발표 5분 제한 등)</li>
          <li><strong>스톱워치(카운트업)</strong>: 시작부터 끝까지 얼마나 걸렸는지가 중요할 때 (운동 기록, 작업 소요 시간 측정, 인터뷰 길이 측정 등)</li>
          <li><strong>뽀모도로</strong>: 긴 시간을 나눠서 일정 리듬으로 반복하고 싶을 때 (장시간 공부, 글쓰기, 코딩 세션 등)</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📚 시간 관리가 가져오는 변화
        </h2>
        <p className="text-sm leading-relaxed">
          시간을 측정하기 시작하면 막연하던 작업이 구체적인 숫자로 보입니다.
          예를 들어 보고서 작성에 평소 얼마나 걸리는지 알게 되면, 다음 일정을 잡을 때 현실적인 추정이 가능합니다.
          또한 짧은 시간 제한은 파킨슨 법칙(일은 주어진 시간만큼 늘어난다)을 역으로 활용해 작업을 압축시키는 효과가 있습니다.
          공부할 때는 한 번에 길게 앉아 있는 것보다 25~50분 단위로 끊고 쉬는 편이 장기 기억으로 옮기기 유리하다고 알려져 있습니다.
        </p>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '타이머 완료 시 알림음이 나오나요?',
            answer: '네, 타이머가 0이 되면 알림음이 재생됩니다. 브라우저 설정에서 소리가 활성화되어 있어야 합니다.',
          },
          {
            question: '페이지를 닫아도 타이머가 계속 작동하나요?',
            answer: '아니요, 브라우저 탭을 닫으면 타이머가 중지됩니다. 백그라운드에서 계속 작동하려면 탭을 열어두세요.',
          },
          {
            question: '스톱워치 랩 기록은 저장되나요?',
            answer: '랩 기록은 현재 세션에서만 유지됩니다. 페이지를 새로고침하면 초기화되며, 서버에 저장되지 않습니다.',
          },
          {
            question: '뽀모도로 25분/5분 시간을 바꿀 수 있나요?',
            answer: '현재 버전은 표준 25/5/15분 사이클로 고정되어 있습니다. 표준 시간이 가장 널리 검증된 구성이며, 다른 길이를 원하면 일반 타이머 모드를 활용해 직접 설정할 수 있습니다.',
          },
          {
            question: '타이머를 켜둔 채 다른 모드로 바꿔도 되나요?',
            answer: '네, 모드 버튼은 보이는 화면만 바꿀 뿐이라 실행 중인 타이머·스톱워치·뽀모도로는 계속 진행됩니다. 예를 들어 뽀모도로를 돌리면서 스톱워치로 특정 작업 시간을 따로 잴 수 있습니다.',
          },
        ]}
      />
    </div>
  );
}
