'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils/cn';
import { FaqSection } from '@/components/ui/FaqItem';

type TimeSignature = '2/4' | '3/4' | '4/4' | '6/8';

interface ScheduledNote {
  beat: number;
  time: number;
}

const BEATS_PER_MEASURE: Record<TimeSignature, number> = {
  '2/4': 2,
  '3/4': 3,
  '4/4': 4,
  '6/8': 6,
};

const TIME_SIGNATURES: TimeSignature[] = ['2/4', '3/4', '4/4', '6/8'];

const MIN_BPM = 30;
const MAX_BPM = 300;
const SCHEDULE_AHEAD_TIME = 0.1; // 초 단위로 미리 스케줄링할 시간
const LOOKAHEAD = 25; // 스케줄러 실행 간격(ms)
const TAP_RESET_MS = 2000; // 이 시간 이상 텀이 생기면 탭 기록 초기화

export function Metronome() {
  const [bpm, setBpm] = useState(120);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeSignature, setTimeSignature] = useState<TimeSignature>('4/4');
  const [currentBeat, setCurrentBeat] = useState(-1);
  const [tapCount, setTapCount] = useState(0);

  const bpmRef = useRef(bpm);
  const timeSignatureRef = useRef(timeSignature);
  const audioContextRef = useRef<AudioContext | null>(null);
  const timerIdRef = useRef<number | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const nextNoteTimeRef = useRef(0);
  const currentBeatNumberRef = useRef(0);
  const notesInQueueRef = useRef<ScheduledNote[]>([]);
  const tapTimesRef = useRef<number[]>([]);

  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);

  useEffect(() => {
    timeSignatureRef.current = timeSignature;
  }, [timeSignature]);

  // 클릭음 하나를 오디오 타임라인의 정확한 시각에 예약
  const scheduleNote = useCallback((beatNumber: number, time: number) => {
    const ctx = audioContextRef.current;
    if (!ctx) return;

    notesInQueueRef.current.push({ beat: beatNumber, time });

    const isAccent = beatNumber === 0;
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.value = isAccent ? 1000 : 750;

    const peakGain = isAccent ? 1 : 0.55;
    gainNode.gain.setValueAtTime(0.0001, time);
    gainNode.gain.exponentialRampToValueAtTime(peakGain, time + 0.001);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(time);
    osc.stop(time + 0.06);
  }, []);

  // lookahead 스케줄러: 짧은 간격으로 깨어나 앞으로 필요한 노트를 미리 예약
  const scheduler = useCallback(() => {
    const ctx = audioContextRef.current;
    if (!ctx) return;

    while (nextNoteTimeRef.current < ctx.currentTime + SCHEDULE_AHEAD_TIME) {
      scheduleNote(currentBeatNumberRef.current, nextNoteTimeRef.current);

      const secondsPerBeat = 60.0 / bpmRef.current;
      nextNoteTimeRef.current += secondsPerBeat;

      const beatsPerMeasure = BEATS_PER_MEASURE[timeSignatureRef.current];
      currentBeatNumberRef.current = (currentBeatNumberRef.current + 1) % beatsPerMeasure;
    }
  }, [scheduleNote]);

  // 예약된 노트 큐를 보고 화면에 표시할 현재 비트를 갱신
  const drawLoop = useCallback(() => {
    const ctx = audioContextRef.current;
    if (ctx) {
      let lastBeat = -1;
      while (notesInQueueRef.current.length && notesInQueueRef.current[0].time < ctx.currentTime) {
        lastBeat = notesInQueueRef.current[0].beat;
        notesInQueueRef.current.shift();
      }
      if (lastBeat !== -1) {
        setCurrentBeat(lastBeat);
      }
    }
    rafIdRef.current = requestAnimationFrame(drawLoop);
  }, []);

  const stop = useCallback(() => {
    if (timerIdRef.current !== null) {
      window.clearInterval(timerIdRef.current);
      timerIdRef.current = null;
    }
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    notesInQueueRef.current = [];
    setIsPlaying(false);
    setCurrentBeat(-1);
  }, []);

  const start = useCallback(() => {
    if (typeof window === 'undefined') return;

    const AudioContextClass: typeof AudioContext | undefined =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    audioContextRef.current = ctx;
    currentBeatNumberRef.current = 0;
    notesInQueueRef.current = [];
    nextNoteTimeRef.current = ctx.currentTime + 0.05;

    timerIdRef.current = window.setInterval(scheduler, LOOKAHEAD);
    rafIdRef.current = requestAnimationFrame(drawLoop);

    setIsPlaying(true);
  }, [scheduler, drawLoop]);

  const toggle = useCallback(() => {
    if (isPlaying) {
      stop();
    } else {
      start();
    }
  }, [isPlaying, start, stop]);

  // 언마운트 시 오디오/타이머 정리
  useEffect(() => {
    return () => {
      if (timerIdRef.current !== null) window.clearInterval(timerIdRef.current);
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
      if (audioContextRef.current) audioContextRef.current.close().catch(() => {});
    };
  }, []);

  const handleBpmChange = (value: number) => {
    if (Number.isNaN(value)) return;
    setBpm(Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(value))));
  };

  // 탭 템포: 탭 간격의 평균으로 BPM 계산
  const handleTap = useCallback(() => {
    if (typeof window === 'undefined') return;
    const now = performance.now();
    const taps = tapTimesRef.current;

    if (taps.length > 0 && now - taps[taps.length - 1] > TAP_RESET_MS) {
      tapTimesRef.current = [];
    }

    tapTimesRef.current.push(now);
    if (tapTimesRef.current.length > 8) {
      tapTimesRef.current = tapTimesRef.current.slice(-8);
    }
    setTapCount(tapTimesRef.current.length);

    if (tapTimesRef.current.length >= 2) {
      const times = tapTimesRef.current;
      const intervals: number[] = [];
      for (let i = 1; i < times.length; i++) {
        intervals.push(times[i] - times[i - 1]);
      }
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      const newBpm = Math.round(60000 / avgInterval);
      handleBpmChange(newBpm);
    }
  }, []);

  const beatsPerMeasure = BEATS_PER_MEASURE[timeSignature];

  return (
    <div className="space-y-2">
      {/* BPM 컨트롤 */}
      <Card variant="bordered" className="p-6">
        <div className="text-center mb-6">
          <div className="text-6xl font-bold text-gray-900 dark:text-white font-mono tabular-nums">
            {bpm}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">BPM (분당 박자 수)</div>
        </div>

        <div className="flex items-center gap-3 mb-4">
          <span className="text-xs text-gray-400 w-8 text-right">{MIN_BPM}</span>
          <input
            type="range"
            min={MIN_BPM}
            max={MAX_BPM}
            value={bpm}
            onChange={(e) => handleBpmChange(Number(e.target.value))}
            className="w-full"
          />
          <span className="text-xs text-gray-400 w-8">{MAX_BPM}</span>
        </div>

        <div className="flex items-center justify-center gap-3 mb-6">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleBpmChange(bpm - 1)}
            aria-label="BPM 1 감소"
          >
            -1
          </Button>
          <input
            type="number"
            min={MIN_BPM}
            max={MAX_BPM}
            value={bpm}
            onChange={(e) => handleBpmChange(Number(e.target.value))}
            className="w-24 px-3 py-2 text-center text-lg font-bold rounded-lg border bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-gray-100"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleBpmChange(bpm + 1)}
            aria-label="BPM 1 증가"
          >
            +1
          </Button>
        </div>

        <div className="flex gap-2 justify-center flex-wrap">
          <Button onClick={toggle} size="lg" className="w-36">
            {isPlaying ? '정지' : '시작'}
          </Button>
          <Button variant="secondary" size="lg" onClick={handleTap}>
            탭 템포 {tapCount > 0 && tapCount < 2 ? `(${tapCount})` : ''}
          </Button>
        </div>
      </Card>

      {/* 박자 선택 */}
      <Card variant="bordered" className="p-2">
        <div className="flex gap-1">
          {TIME_SIGNATURES.map((sig) => (
            <button
              key={sig}
              onClick={() => setTimeSignature(sig)}
              className={cn(
                'flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors',
                timeSignature === sig
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              )}
            >
              {sig}
            </button>
          ))}
        </div>
      </Card>

      {/* 비트 시각화 */}
      <Card variant="bordered" className="p-6">
        <div className="flex items-center justify-center gap-3 flex-wrap">
          {Array.from({ length: beatsPerMeasure }).map((_, i) => {
            const isActive = isPlaying && currentBeat === i;
            const isAccent = i === 0;
            return (
              <div
                key={i}
                className={cn(
                  'rounded-full transition-all duration-75 flex items-center justify-center',
                  isAccent ? 'w-8 h-8' : 'w-6 h-6',
                  isActive
                    ? isAccent
                      ? 'bg-blue-600 scale-110 shadow-lg shadow-blue-500/50'
                      : 'bg-blue-400 scale-110'
                    : 'bg-gray-200 dark:bg-gray-700'
                )}
              >
                {isAccent && (
                  <span
                    className={cn(
                      'text-[10px] font-bold',
                      isActive ? 'text-white' : 'text-gray-400 dark:text-gray-500'
                    )}
                  >
                    1
                  </span>
                )}
              </div>
            );
          })}
        </div>
        {!isPlaying && (
          <p className="text-center text-sm text-gray-400 dark:text-gray-500 mt-4">
            시작 버튼을 누르면 박자에 맞춰 점이 깜빡입니다
          </p>
        )}
      </Card>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎵 메트로놈이란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">메트로놈은 일정한 박자를 클릭음으로 알려주어 연주자가 정확한 템포를 유지하도록 돕는 도구입니다.</strong>{' '}
          이 도구는 <strong>Web Audio API</strong>를 사용해 브라우저 안에서 직접 클릭음을 생성하며, 별도 설치나 네트워크 연결 없이 동작합니다.
          <strong>30~300 BPM</strong> 범위에서 템포를 조절할 수 있고, <strong>2/4, 3/4, 4/4, 6/8</strong> 박자를 지원하며 매 마디 첫 박에는 강세(악센트)를 넣어 마디의 시작을 쉽게 구분할 수 있습니다.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 핵심 포인트</p>
          <p className="text-blue-800 dark:text-blue-300">
            <strong>정확한 타이밍</strong>을 위해 오디오 타임라인에 클릭음을 미리 예약하는 <strong>lookahead 스케줄러</strong> 방식을 사용해, 브라우저 렌더링 지연에도 박자가 흔들리지 않습니다.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📖 사용 방법
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>BPM 조절</strong> — 슬라이더나 숫자 입력, +1/-1 버튼으로 원하는 템포를 맞춥니다.</li>
          <li><strong>탭 템포</strong> — 곡의 박자에 맞춰 &quot;탭 템포&quot; 버튼을 두 번 이상 누르면 간격을 분석해 자동으로 BPM을 계산합니다.</li>
          <li><strong>박자 선택</strong> — 곡에 맞는 박자표(2/4, 3/4, 4/4, 6/8)를 선택하면 마디당 박자 수가 바뀝니다.</li>
          <li><strong>시작/정지</strong> — 시작 버튼을 누르면 클릭음과 함께 점이 박자에 맞춰 깜빡이고, 첫 박은 더 크고 높은 소리로 강조됩니다.</li>
        </ul>

        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mt-5 mb-2">단계별로 따라 하기</h3>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>악보에 적힌 박자표를 확인하고 아래 박자 버튼에서 같은 박자를 고릅니다. 처음 열면 4/4, 120 BPM으로 설정되어 있습니다.</li>
          <li>악보에 템포 숫자(예: ♩= 96)가 있으면 그 값을 숫자 칸에 직접 입력합니다. 숫자 없이 녹음된 곡만 있다면 곡을 들으며 탭 템포 버튼을 박자에 맞춰 여러 번 눌러 대략적인 BPM을 찾습니다.</li>
          <li>시작 버튼을 누르고 첫 박의 높은 클릭음(강박)과 나머지 박의 낮은 클릭음을 몇 마디 동안 들으며 박자를 몸에 익힙니다.</li>
          <li>재생 중에도 슬라이더나 +1/-1 버튼으로 템포를 바꿀 수 있으므로, 연습하면서 조금씩 속도를 조절합니다.</li>
          <li>연습이 끝나면 정지 버튼을 누릅니다. 정지하면 비트 표시도 초기화되고 다음 시작은 다시 첫 박부터 시작합니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎼 BPM과 빠르기말(템포 용어)
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          BPM(Beats Per Minute)은 1분 동안 들어가는 박의 개수입니다. 60 BPM이면 1초에 한 박, 120 BPM이면 0.5초에 한 박이 울립니다.
          클래식 악보에는 숫자 대신 이탈리아어 빠르기말이 적혀 있는 경우가 많은데, 아래 범위는 흔히 쓰이는 <strong>대략적인 기준</strong>일 뿐이며 시대·작곡가·메트로놈 제조사마다 조금씩 다르게 제시됩니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">빠르기말</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">뜻</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">대략적인 BPM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              <tr><td className="px-3 py-2">Largo</td><td className="px-3 py-2">아주 느리고 폭넓게</td><td className="px-3 py-2">약 40~60</td></tr>
              <tr><td className="px-3 py-2">Adagio</td><td className="px-3 py-2">느리게, 여유 있게</td><td className="px-3 py-2">약 66~76</td></tr>
              <tr><td className="px-3 py-2">Andante</td><td className="px-3 py-2">걷는 빠르기로</td><td className="px-3 py-2">약 76~108</td></tr>
              <tr><td className="px-3 py-2">Moderato</td><td className="px-3 py-2">보통 빠르기로</td><td className="px-3 py-2">약 108~120</td></tr>
              <tr><td className="px-3 py-2">Allegro</td><td className="px-3 py-2">빠르고 경쾌하게</td><td className="px-3 py-2">약 120~168</td></tr>
              <tr><td className="px-3 py-2">Presto</td><td className="px-3 py-2">매우 빠르게</td><td className="px-3 py-2">약 168~200</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          ※ 같은 Allegro라도 곡의 성격에 따라 연주 속도가 꽤 달라질 수 있으니, 숫자 템포 표기가 있다면 그쪽을 우선하세요.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🥁 박자표 이해하기
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          박자표의 위 숫자는 한 마디에 들어가는 박의 수, 아래 숫자는 한 박의 기준이 되는 음표를 뜻합니다. 이 메트로놈은 선택한 박자표에 맞춰 마디당 클릭 수를 바꾸고, 매 마디 첫 박만 높은 음으로 강조합니다.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>2/4</strong> — 4분음표 2개가 한 마디. 강-약이 반복되어 행진곡이나 폴카처럼 또렷한 느낌을 줍니다.</li>
          <li><strong>3/4</strong> — 4분음표 3개가 한 마디. 강-약-약의 흐름으로, 왈츠와 미뉴에트의 대표 박자입니다.</li>
          <li><strong>4/4</strong> — 4분음표 4개가 한 마디. 대중음악에서 가장 흔하게 쓰이는 박자입니다.</li>
          <li><strong>6/8</strong> — 8분음표 6개가 한 마디. 3개씩 두 묶음으로 느끼는 겹박자이며, 이 도구에서는 8분음표 하나마다 클릭이 울립니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 연습 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>느리게 시작</strong>: 목표 템포보다 20~30% 느리게 연습한 뒤 점진적으로 올리세요.</li>
          <li><strong>정확도 우선</strong>: 빠르게 틀리게 치는 것보다 느리더라도 정확하게 치는 습관이 중요합니다.</li>
          <li><strong>박자표 확인</strong>: 곡의 박자표와 다르게 연습하면 리듬감이 어긋날 수 있으니 악보의 박자표를 먼저 확인하세요.</li>
          <li><strong>강박 느끼기</strong>: 첫 박(강박)에 몸의 무게 중심을 살짝 싣는 느낌으로 연습하면 리듬감이 좋아집니다.</li>
        </ul>

        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mt-5 mb-2">점진적 템포 올리기 예시</h3>
        <p className="text-sm leading-relaxed">
          목표가 120 BPM인 구간이라면 먼저 84~90 BPM에서 실수 없이 세 번 연속 연주할 수 있을 때까지 반복합니다.
          성공하면 +1 버튼으로 2~5 BPM씩 올리고 같은 기준을 다시 적용합니다. 막히는 지점이 나오면 무리하게 올리지 말고 직전 템포로 돌아가 몇 번 더 다지는 편이 결과적으로 빠릅니다.
          손이 굳어 있는 날에는 전날 성공한 템포보다 조금 낮은 곳에서 워밍업을 시작하는 것도 좋은 방법입니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 알아두면 좋은 한계
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>클릭음은 사인파로 만든 단순한 소리 한 종류이며, 음색이나 볼륨을 따로 바꾸는 기능은 없습니다. 볼륨은 기기 음량으로 조절하세요.</li>
          <li>세분박(8분·16분 나누기), 셋잇단 클릭, 박자별 강세 직접 지정 기능은 제공하지 않습니다. 강세는 각 마디 첫 박에만 들어갑니다.</li>
          <li>지원 박자표는 2/4, 3/4, 4/4, 6/8 네 가지이며, 5/4나 7/8 같은 변박은 선택할 수 없습니다.</li>
          <li>블루투스 이어폰은 기기 특성상 소리가 약간 늦게 들릴 수 있어, 정밀한 합주 연습에는 유선 이어폰이나 스피커가 더 적합합니다.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '소리가 나지 않아요.',
            answer: '브라우저 정책상 사용자의 클릭 등 상호작용이 있어야 오디오 재생이 허용됩니다. 시작 버튼을 직접 눌러주세요. 또한 기기의 음소거 여부와 브라우저 탭 음소거 설정도 확인해 보세요.',
          },
          {
            question: '탭 템포는 어떻게 사용하나요?',
            answer: '연주하려는 곡의 박자에 맞춰 "탭 템포" 버튼을 최소 2번 이상, 일정한 간격으로 눌러주세요. 누른 간격들의 평균을 계산해 자동으로 BPM이 설정됩니다. 2초 이상 텀이 생기면 새로 탭한 것으로 간주해 다시 계산합니다.',
          },
          {
            question: '6/8박자는 4/4박자와 뭐가 다른가요?',
            answer: '4/4는 한 마디에 4분음표 4개가 들어가는 박자이고, 6/8은 한 마디에 8분음표 6개가 들어가는 박자입니다. 6/8은 보통 2개의 큰 그룹(3+3)으로 느껴지는 겹박자로, 출렁이는 느낌의 발라드나 셔플 리듬의 곡에서 자주 쓰입니다.',
          },
          {
            question: '6/8박자 곡의 템포가 점4분음표 기준으로 적혀 있으면 BPM을 어떻게 넣나요?',
            answer: '이 메트로놈은 6/8에서 8분음표마다 클릭이 울리므로, 점4분음표 기준 템포에 3을 곱해 입력하면 됩니다. 예를 들어 점4분음표 = 60이라면 180 BPM으로 설정하세요. 계산 결과가 300을 넘으면 입력 범위를 벗어나므로 설정할 수 없습니다.',
          },
          {
            question: '다른 탭으로 이동하면 박자가 끊겨요.',
            answer: '대부분의 브라우저는 보이지 않는 탭의 타이머 실행 간격을 크게 늦추기 때문에, 클릭음 예약이 제때 이루어지지 않아 소리가 끊기거나 불규칙해질 수 있습니다. 연습 중에는 메트로놈 탭을 화면에 띄워 둔 상태로 사용하는 것을 권장합니다.',
          },
        ]}
      />
    </div>
  );
}
