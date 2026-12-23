'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';

type TimerMode = 'work' | 'shortBreak' | 'longBreak';

interface Settings {
  workMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
}

const defaultSettings: Settings = {
  workMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakInterval: 4,
};

const modeLabels: Record<TimerMode, string> = {
  work: '집중 시간',
  shortBreak: '짧은 휴식',
  longBreak: '긴 휴식',
};

const modeColors: Record<TimerMode, { bg: string; ring: string }> = {
  work: { bg: 'bg-red-50 dark:bg-red-900/20', ring: 'stroke-red-500' },
  shortBreak: { bg: 'bg-green-50 dark:bg-green-900/20', ring: 'stroke-green-500' },
  longBreak: { bg: 'bg-blue-50 dark:bg-blue-900/20', ring: 'stroke-blue-500' },
};

export function PomodoroTimer() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [mode, setMode] = useState<TimerMode>('work');
  const [timeLeft, setTimeLeft] = useState(defaultSettings.workMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [completedPomodoros, setCompletedPomodoros] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const totalTime = useCallback(() => {
    switch (mode) {
      case 'work':
        return settings.workMinutes * 60;
      case 'shortBreak':
        return settings.shortBreakMinutes * 60;
      case 'longBreak':
        return settings.longBreakMinutes * 60;
    }
  }, [mode, settings]);

  const progress = ((totalTime() - timeLeft) / totalTime()) * 100;

  // 알림 재생
  const playNotification = useCallback(() => {
    try {
      if (!audioRef.current) {
        audioRef.current = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2teleQUALI/Z5OJ2ChMvhuLq6XILGjF+5u/q8woaMYDn8+3wCxozgej07/ELGDKA6PTv8AoXMH/o9O/wChcvfuj07vAKFy595/Pu8AoXLX3n8+7wChct');
      }
      audioRef.current.play().catch(() => {});
    } catch {}
  }, []);

  // 타이머 완료 처리
  const handleTimerComplete = useCallback(() => {
    playNotification();

    if (mode === 'work') {
      const newCount = completedPomodoros + 1;
      setCompletedPomodoros(newCount);

      // 긴 휴식 간격에 도달했는지 확인
      if (newCount % settings.longBreakInterval === 0) {
        setMode('longBreak');
        setTimeLeft(settings.longBreakMinutes * 60);
      } else {
        setMode('shortBreak');
        setTimeLeft(settings.shortBreakMinutes * 60);
      }
    } else {
      setMode('work');
      setTimeLeft(settings.workMinutes * 60);
    }

    setIsRunning(false);
  }, [mode, completedPomodoros, settings, playNotification]);

  // 타이머 로직
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleTimerComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, handleTimerComplete]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleTimer = () => setIsRunning(!isRunning);

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(totalTime());
  };

  const switchMode = (newMode: TimerMode) => {
    setMode(newMode);
    setIsRunning(false);
    switch (newMode) {
      case 'work':
        setTimeLeft(settings.workMinutes * 60);
        break;
      case 'shortBreak':
        setTimeLeft(settings.shortBreakMinutes * 60);
        break;
      case 'longBreak':
        setTimeLeft(settings.longBreakMinutes * 60);
        break;
    }
  };

  const updateSetting = (key: keyof Settings, value: number) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const colors = modeColors[mode];

  return (
    <div className="space-y-4">
      {/* 시간 설정 (상단) */}
      <Card variant="bordered" className="p-4">
        <div className="grid grid-cols-4 gap-3">
          <div className="text-center">
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">집중</label>
            <input
              type="number"
              value={settings.workMinutes}
              onChange={(e) => updateSetting('workMinutes', parseInt(e.target.value) || 25)}
              className="w-full px-2 py-2 text-center text-lg font-bold border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
              min={1}
              max={99}
            />
            <span className="text-xs text-gray-400">분</span>
          </div>
          <div className="text-center">
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">짧은휴식</label>
            <input
              type="number"
              value={settings.shortBreakMinutes}
              onChange={(e) => updateSetting('shortBreakMinutes', parseInt(e.target.value) || 5)}
              className="w-full px-2 py-2 text-center text-lg font-bold border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
              min={1}
              max={99}
            />
            <span className="text-xs text-gray-400">분</span>
          </div>
          <div className="text-center">
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">긴휴식</label>
            <input
              type="number"
              value={settings.longBreakMinutes}
              onChange={(e) => updateSetting('longBreakMinutes', parseInt(e.target.value) || 15)}
              className="w-full px-2 py-2 text-center text-lg font-bold border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
              min={1}
              max={99}
            />
            <span className="text-xs text-gray-400">분</span>
          </div>
          <div className="text-center">
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">긴휴식간격</label>
            <input
              type="number"
              value={settings.longBreakInterval}
              onChange={(e) => updateSetting('longBreakInterval', parseInt(e.target.value) || 4)}
              className="w-full px-2 py-2 text-center text-lg font-bold border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
              min={1}
              max={10}
            />
            <span className="text-xs text-gray-400">회</span>
          </div>
        </div>
      </Card>

      {/* 모드 선택 */}
      <Card variant="bordered" className="p-2">
        <div className="flex gap-1">
          {(['work', 'shortBreak', 'longBreak'] as TimerMode[]).map((m) => (
            <button
              key={m}
              onClick={() => switchMode(m)}
              className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                mode === m
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              {modeLabels[m]}
            </button>
          ))}
        </div>
      </Card>

      {/* 타이머 */}
      <Card variant="bordered" className={`p-8 ${colors.bg}`}>
        <div className="flex flex-col items-center">
          {/* 원형 프로그레스 */}
          <div className="relative w-64 h-64">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="128"
                cy="128"
                r="120"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-gray-200 dark:text-gray-700"
              />
              <circle
                cx="128"
                cy="128"
                r="120"
                fill="none"
                strokeWidth="8"
                strokeLinecap="round"
                className={colors.ring}
                strokeDasharray={2 * Math.PI * 120}
                strokeDashoffset={2 * Math.PI * 120 * (1 - progress / 100)}
                style={{ transition: 'stroke-dashoffset 0.5s ease' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-5xl font-bold text-gray-800 dark:text-white font-mono">
                {formatTime(timeLeft)}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400 mt-2">{modeLabels[mode]}</span>
            </div>
          </div>

          {/* 컨트롤 버튼 */}
          <div className="flex gap-3 mt-6">
            <Button onClick={toggleTimer} size="lg" className="w-32">
              {isRunning ? '일시정지' : '시작'}
            </Button>
            <Button onClick={resetTimer} variant="secondary" size="lg">
              초기화
            </Button>
          </div>
        </div>
      </Card>

      {/* 통계 */}
      <Card variant="bordered" className="p-4">
        <div>
          <span className="text-sm text-gray-500">완료한 뽀모도로</span>
          <div className="flex items-center gap-2 mt-1">
            {Array.from({ length: Math.min(completedPomodoros, 8) }).map((_, i) => (
              <span key={i} className="text-xl">🍅</span>
            ))}
            {completedPomodoros > 8 && (
              <span className="text-sm text-gray-500">+{completedPomodoros - 8}</span>
            )}
            {completedPomodoros === 0 && <span className="text-gray-400 text-sm">아직 없음</span>}
          </div>
        </div>
      </Card>

      {/* 설명 */}
      <div className="text-xs text-gray-400 dark:text-gray-500 space-y-1">
        <p>• 뽀모도로 기법: 25분 집중 → 5분 휴식을 반복</p>
        <p>• 4회 완료 시 긴 휴식 (15분)</p>
        <p>• 타이머 완료 시 알림음이 재생됩니다</p>
      </div>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🍅 뽀모도로 타이머란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">뽀모도로 기법은 25분 집중 후 5분 휴식을 반복하는 시간 관리 방법론입니다.</strong>{' '}
          1980년대 후반 이탈리아의 <strong>프란체스코 시릴로</strong>가 토마토 모양 주방 타이머로 시작한 것에서 유래했습니다.
          <strong>집중 시간, 짧은 휴식, 긴 휴식</strong>을 자유롭게 설정할 수 있으며, <strong>원형 프로그레스</strong>로 진행 상황을 시각적으로 확인합니다.
          <strong>4회 완료 시</strong> 자동으로 긴 휴식(15분)으로 전환되어 장시간 집중을 도와줍니다.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 핵심 포인트</p>
          <p className="text-blue-800 dark:text-blue-300">짧은 인터벌로 <strong>지치기 전에 쉬는 리듬</strong>을 만들고, 정해진 끝을 이용해 작업에 속도를 붙입니다.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>시간 설정</strong> — 상단 칸에서 집중, 짧은 휴식, 긴 휴식 시간(분)과 긴 휴식 간격(몇 회마다)을 입력합니다. 처음이라면 기본값 25/5/15분, 4회 그대로 써도 됩니다.</li>
          <li><strong>할 일 하나 정하기</strong> — 타이머를 누르기 전에 이번 구간에 무엇을 할지 한 가지만 정합니다. 메모장에 적어 두면 더 좋습니다.</li>
          <li><strong>시작</strong> — 시작 버튼을 누르면 원형 프로그레스가 채워지며 남은 시간이 표시됩니다. 잠깐 멈춰야 하면 일시정지, 처음부터 다시 하려면 초기화를 누릅니다.</li>
          <li><strong>알림 후 휴식</strong> — 시간이 다 되면 알림음이 울리고 다음 단계(짧은 휴식 또는 긴 휴식)로 자동 전환됩니다. 타이머는 멈춘 상태로 바뀌므로 준비가 되면 다시 시작을 누르면 됩니다.</li>
          <li><strong>반복과 기록</strong> — 집중 구간을 마칠 때마다 아래에 토마토가 하나씩 쌓입니다. 설정한 간격만큼 완료하면 긴 휴식으로 넘어갑니다.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          모드 버튼(집중 시간·짧은 휴식·긴 휴식)을 누르면 원하는 단계로 바로 이동할 수도 있습니다.
          설정값을 바꾼 경우에는 모드를 다시 선택하거나 초기화를 눌러야 새 시간이 반영됩니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 뽀모도로 기본 사이클
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">단계</th>
                <th className="text-left py-2 px-2">기본 시간</th>
                <th className="text-left py-2 px-2">목적</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">집중 시간</td><td>25분</td><td>한 가지 작업에 몰입</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">짧은 휴식</td><td>5분</td><td>뇌 재충전, 스트레칭</td></tr>
              <tr><td className="py-2 px-2 font-medium">긴 휴식</td><td>15분</td><td>4사이클 후 완전한 회복</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📜 뽀모도로 기법의 유래와 원리
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          뽀모도로(pomodoro)는 이탈리아어로 토마토라는 뜻입니다. 1980년대 후반 대학생이던 프란체스코 시릴로는 공부에 집중하지 못하는 자신을 시험하려고
          토마토 모양 주방 타이머를 짧게 맞춰 놓고 그 시간만큼은 한 가지에만 매달리는 방식을 시도했습니다. 이 경험을 다듬어 정리한 것이 지금의 뽀모도로 기법이고,
          이후 책과 강의를 통해 널리 알려졌습니다. 그래서 집중 구간 하나를 그대로 &quot;1뽀모도로&quot;라고 부릅니다.
        </p>
        <p className="text-sm leading-relaxed">
          원래 방법은 단순합니다. 할 일을 고르고, 타이머를 맞추고, 울릴 때까지 그 일만 하고, 짧게 쉬고, 네 번째 뽀모도로가 끝나면 15~30분 정도 길게 쉽니다.
          핵심은 시간을 &quot;얼마나 남았나&quot;로 쫓기는 대상이 아니라 <strong>셀 수 있는 작은 단위</strong>로 바꾸는 데 있습니다.
          집중 중에 떠오른 다른 일은 바로 처리하지 않고 메모만 해 두었다가 휴식이나 다음 구간에 다루는 것도 원래 방법에 포함된 습관입니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⏱️ 하루를 뽀모도로로 짜면
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          25분 집중 + 5분 휴식이 한 세트(30분)이고, 4세트마다 긴 휴식이 들어갑니다.
          오전 반나절을 예로 들면 이런 흐름이 됩니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">시각</th>
                <th className="text-left py-2 px-2">단계</th>
                <th className="text-left py-2 px-2">할 일</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">09:00~09:25</td><td>집중 1</td><td>가장 어려운 작업부터</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">09:25~09:30</td><td>짧은 휴식</td><td>일어나서 스트레칭</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">09:30~09:55</td><td>집중 2</td><td>같은 작업 이어서</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">10:00~10:25</td><td>집중 3</td><td>흐름 유지</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">10:30~10:55</td><td>집중 4</td><td>마무리</td></tr>
              <tr><td className="py-1.5 px-2 font-mono">10:55~11:10</td><td>긴 휴식</td><td>산책, 식사, 완전한 이탈</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          이렇게 하면 오전에 <strong>약 100분의 순수 집중 시간</strong>이 확보됩니다.
          체감상 짧아 보이지만, 방해받지 않은 100분은 산만하게 보낸 3시간보다 결과물이 많은 경우가 흔합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧠 왜 25분일까
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          25분이라는 숫자에 특별한 과학적 근거가 있는 것은 아닙니다. 창안자가 쓰던 주방 타이머의 눈금에서 나온 값이고,
          실제로는 <strong>&quot;끝이 보이는 짧은 구간&quot;</strong>이라는 점이 핵심입니다. 이런 이유로 효과를 봅니다.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>시작 장벽이 낮아짐</strong> — &quot;오늘 이 일을 다 끝내야 한다&quot;보다 &quot;25분만 해보자&quot;가 시작하기 훨씬 쉽습니다. 미루기의 대부분은 시작 지점에서 생깁니다.</li>
          <li><strong>마감 효과</strong> — 시간이 정해져 있으면 자연스럽게 속도가 붙습니다. 무한정 늘어지는 작업에 인위적인 마감을 만드는 셈입니다.</li>
          <li><strong>휴식이 계획에 포함됨</strong> — 쉬는 시간이 일정에 들어 있으면 죄책감 없이 쉴 수 있고, 결과적으로 더 오래 지속됩니다.</li>
          <li><strong>측정이 가능해짐</strong> — &quot;오늘 6뽀모도로&quot;처럼 셀 수 있는 단위가 생기면 하루 집중량을 객관적으로 파악할 수 있습니다.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          그래서 <strong>25분이 안 맞으면 바꿔도 됩니다.</strong> 몰입에 시간이 걸리는 작업은 45~50분이 나을 수 있고,
          집중이 잘 안 되는 날은 15분으로 줄이는 편이 낫습니다. 중요한 건 숫자가 아니라 구간을 나눈다는 원리입니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 뽀모도로 효과 극대화 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>한 가지 작업</strong>: 집중 시간에는 하나의 작업만 수행</li>
          <li><strong>방해 차단</strong>: 알림 끄기, 집중 모드 활성화</li>
          <li><strong>휴식 준수</strong>: 짧은 휴식에도 화면에서 눈을 떼기</li>
          <li><strong>기록 유지</strong>: 완료한 뽀모도로 수로 생산성 파악</li>
          <li><strong>큰 일은 쪼개기</strong>: 4뽀모도로 이상 걸릴 것 같은 작업은 여러 단계로 나눠서 구간마다 끝낼 목표를 정하기</li>
          <li><strong>자잘한 일은 묶기</strong>: 메일 답장, 메시지 확인처럼 짧은 일은 한 뽀모도로에 모아서 처리하기</li>
          <li><strong>떠오른 생각은 메모</strong>: 집중 중 생각난 할 일은 적어만 두고 휴식 때 확인하기</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔄 자주 쓰는 변형 방식
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          이 타이머는 집중·휴식 시간과 긴 휴식 간격을 직접 입력할 수 있어서 아래 같은 변형도 그대로 적용할 수 있습니다.
          어떤 조합이 더 낫다는 정답은 없으니 며칠씩 써 보고 맞는 쪽을 고르는 방식을 권합니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">방식</th>
                <th className="text-left py-2 px-2">집중 / 휴식</th>
                <th className="text-left py-2 px-2">어울리는 상황</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">짧은 시작형</td><td>15분 / 3분</td><td>시작이 어려운 날, 집중이 자주 끊길 때</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">기본형</td><td>25분 / 5분</td><td>공부, 문서 작업 등 대부분의 일</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">긴 몰입형</td><td>50분 / 10분</td><td>코딩, 글쓰기처럼 맥락을 잡는 데 시간이 드는 일</td></tr>
              <tr><td className="py-2 px-2 font-medium">블록형</td><td>90분 / 20분</td><td>하루 몇 번만 큰 덩어리로 집중하고 싶을 때</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          구간이 길어질수록 긴 휴식 간격은 줄이는 편이 자연스럽습니다. 예를 들어 50/10을 쓴다면 긴 휴식 간격을 2~3회로 두는 식입니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 뽀모도로가 잘 맞지 않는 경우
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>수시로 응대해야 하는 업무</strong> — 고객 응대, 실시간 모니터링처럼 끊기는 게 기본인 일은 고정된 구간을 지키기 어렵습니다. 응대 사이 남는 시간에만 짧게 적용하는 편이 현실적입니다.</li>
          <li><strong>회의·협업이 많은 날</strong> — 일정이 30분 단위로 쪼개져 있다면 남는 빈 시간에만 1~2뽀모도로를 끼워 넣는 정도로 충분합니다.</li>
          <li><strong>이미 깊이 몰입한 상태</strong> — 알림 때문에 흐름이 끊기는 게 더 손해일 때가 있습니다. 이럴 땐 집중 시간을 길게 잡아 두는 것도 방법입니다.</li>
          <li><strong>타이머가 오히려 압박이 될 때</strong> — 남은 시간이 신경 쓰여 불안해진다면 짧은 시작형으로 부담을 줄이거나, 다른 방식으로 시간을 관리하는 것도 괜찮습니다.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '뽀모도로 중간에 방해받으면 어떻게 하나요?',
            answer: '짧은 방해(2분 이내)는 무시하고 계속하세요. 긴 방해는 뽀모도로를 취소하고 처음부터 다시 시작하는 게 원칙입니다.',
          },
          {
            question: '하루에 몇 뽀모도로가 적당한가요?',
            answer: '정해진 기준은 없고 업무 성격과 회의 일정에 따라 크게 달라집니다. 처음에는 하루 4개 정도를 목표로 잡고, 완료 개수를 보면서 자신에게 맞는 양을 찾아가는 편이 무리가 없습니다.',
          },
          {
            question: '알림음이 들리지 않아요.',
            answer: '기기 음량과 무음 모드, 그리고 브라우저 탭이 음소거되어 있지 않은지 확인해 보세요. 알림음은 시작 버튼을 누른 같은 탭에서 재생됩니다.',
          },
          {
            question: '탭을 닫거나 다른 창을 봐도 타이머가 계속 가나요?',
            answer: '다른 탭이나 창을 보고 있어도 타이머는 계속 진행됩니다. 다만 브라우저 절전 정책에 따라 백그라운드 탭에서는 진행이 늦어질 수 있고, 탭을 닫거나 새로고침하면 완료 기록과 설정이 초기화되므로 탭은 열어 두세요.',
          },
        ]}
      />
    </div>
  );
}
