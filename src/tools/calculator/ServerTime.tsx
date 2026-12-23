'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils/cn';
import { FaqSection } from '@/components/ui/FaqItem';

// 사이트별 측정 결과
interface SiteResult {
  url: string;
  name: string;
  latency: number; // 최소 RTT (ms)
  // 해당 사이트의 Date 헤더를 실제로 읽었을 때만 값이 있음 (서버 시각 - 로컬 시각, ms)
  // 다른 사이트(cross-origin)는 CORS 때문에 읽을 수 없어 항상 null
  serverOffset: number | null;
  serverUncertainty: number | null;
  error?: string;
  loading: boolean;
}

// 기준 시계: 이 사이트(같은 출처) 서버 응답의 Date 헤더로 계산한 오프셋
interface ReferenceClock {
  status: 'loading' | 'ok' | 'unavailable';
  offset: number; // 기준 서버 시각 - 내 PC 시각 (ms)
  uncertainty: number; // ± ms
  rtt: number;
}

type AlarmSource = 'local' | 'reference';

interface Alarm {
  id: string;
  hour: number;
  minute: number;
  second: number;
  enabled: boolean;
  triggered: boolean;
  source: AlarmSource;
}

interface Sample {
  start: number; // 요청 시작 (Date.now 기준)
  end: number; // 응답 도착 (start + rtt)
  rtt: number;
  dateHeader: number | null; // 읽을 수 있었던 Date 헤더 (ms), 못 읽으면 null
}

// 참고용 인기 사이트 (빠른 입력용)
const POPULAR_SITES = [
  { name: '인터파크', domain: 'interpark.com' },
  { name: '멜론', domain: 'melon.com' },
  { name: 'YES24', domain: 'yes24.com' },
  { name: '네이버', domain: 'naver.com' },
  { name: '다음', domain: 'daum.net' },
  { name: '구글', domain: 'google.com' },
];

function formatTimeWithMs(date: Date): string {
  const h = date.getHours().toString().padStart(2, '0');
  const m = date.getMinutes().toString().padStart(2, '0');
  const s = date.getSeconds().toString().padStart(2, '0');
  const ms = date.getMilliseconds().toString().padStart(3, '0');
  return `${h}:${m}:${s}.${ms}`;
}

function formatDateFull(date: Date): string {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
  const weekday = weekdays[date.getDay()];
  return `${year}년 ${month}월 ${day}일 (${weekday})`;
}

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// HEAD 요청을 여러 번 보내 RTT와 (읽을 수 있으면) Date 헤더를 수집
async function takeSamples(url: string, mode: RequestMode, count: number, gapMs: number): Promise<Sample[]> {
  const samples: Sample[] = [];
  for (let i = 0; i < count; i++) {
    const perfStart = performance.now();
    const start = Date.now();
    const res = await fetch(url, { method: 'HEAD', mode, cache: 'no-store' });
    const rtt = performance.now() - perfStart;
    // no-cors 응답(opaque)은 헤더가 비어 있어 Date를 읽을 수 없음
    const raw = res.type === 'opaque' ? null : res.headers.get('date');
    const parsed = raw ? Date.parse(raw) : NaN;
    samples.push({ start, end: start + rtt, rtt, dateHeader: Number.isNaN(parsed) ? null : parsed });
    if (i < count - 1) await wait(gapMs);
  }
  return samples;
}

// Date 헤더는 초 단위로 잘려 있음 → 실제 서버 시각은 [D, D+1000) 구간.
// 서버가 응답을 만든 시점은 요청 시작~응답 도착 사이이므로
// 오프셋은 [D - end, D + 1000 - start] 구간에 있고, 여러 샘플의 구간을 교집합해 좁힘.
function estimateOffset(samples: Sample[]): { offset: number; uncertainty: number } | null {
  const withDate = samples.filter((s): s is Sample & { dateHeader: number } => s.dateHeader !== null);
  if (withDate.length === 0) return null;

  let lower = -Infinity;
  let upper = Infinity;
  for (const s of withDate) {
    lower = Math.max(lower, s.dateHeader - s.end);
    upper = Math.min(upper, s.dateHeader + 1000 - s.start);
  }

  if (lower > upper) {
    // 구간이 어긋나면(서버 간 시계 차이 등) RTT가 가장 짧은 샘플의 중간값 + RTT/2 보정으로 대체
    const best = withDate.reduce((a, b) => (a.rtt < b.rtt ? a : b));
    const mid = best.start + best.rtt / 2;
    return { offset: Math.round(best.dateHeader + 500 - mid), uncertainty: Math.round(500 + best.rtt / 2) };
  }
  return { offset: Math.round((lower + upper) / 2), uncertainty: Math.round((upper - lower) / 2) };
}

export function ServerTime() {
  // 고정밀 시간 (performance.now 기반 드리프트 보정)
  const [localTime, setLocalTime] = useState<Date>(new Date());
  const [siteResults, setSiteResults] = useState<SiteResult[]>([]);
  const [customUrl, setCustomUrl] = useState('');
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [newAlarmTime, setNewAlarmTime] = useState({ hour: 0, minute: 0, second: 0, source: 'local' as AlarmSource });
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [reference, setReference] = useState<ReferenceClock>({ status: 'loading', offset: 0, uncertainty: 0, rtt: 0 });

  // 드리프트 보정을 위한 기준점
  const baseTimeRef = useRef<{ date: number; perf: number } | null>(null);

  // 고정밀 로컬 시간 업데이트 (requestAnimationFrame + performance.now 보정)
  useEffect(() => {
    baseTimeRef.current = {
      date: Date.now(),
      perf: performance.now(),
    };

    let animationId: number;

    const updateTime = () => {
      if (baseTimeRef.current) {
        const elapsed = performance.now() - baseTimeRef.current.perf;
        const correctedTime = baseTimeRef.current.date + elapsed;
        setLocalTime(new Date(correctedTime));
      }
      animationId = requestAnimationFrame(updateTime);
    };

    animationId = requestAnimationFrame(updateTime);

    // 매 10초마다 Date.now()와 재동기화 (큰 드리프트 방지)
    const syncInterval = setInterval(() => {
      baseTimeRef.current = {
        date: Date.now(),
        perf: performance.now(),
      };
    }, 10000);

    return () => {
      cancelAnimationFrame(animationId);
      clearInterval(syncInterval);
    };
  }, []);

  // 기준 시계 측정: 이 사이트(같은 출처) 서버에 HEAD 요청 → Date 헤더로 PC 시계와의 차이 계산
  const measureReference = useCallback(async () => {
    setReference(prev => ({ ...prev, status: 'loading' }));
    try {
      const samples = await takeSamples(`${window.location.origin}/`, 'same-origin', 4, 270);
      const est = estimateOffset(samples);
      const bestRtt = Math.round(Math.min(...samples.map(s => s.rtt)));
      if (est) {
        setReference({ status: 'ok', offset: est.offset, uncertainty: est.uncertainty, rtt: bestRtt });
      } else {
        setReference({ status: 'unavailable', offset: 0, uncertainty: 0, rtt: bestRtt });
      }
    } catch {
      setReference({ status: 'unavailable', offset: 0, uncertainty: 0, rtt: 0 });
    }
  }, []);

  useEffect(() => {
    measureReference();
  }, [measureReference]);

  const referenceOk = reference.status === 'ok';
  const referenceTime = new Date(localTime.getTime() + (referenceOk ? reference.offset : 0));

  // 알람 사운드 재생
  const playAlarmSound = useCallback(() => {
    try {
      const audioContext = new (window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();

      const playBeep = (freq: number, delay: number, duration: number) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        oscillator.frequency.value = freq;
        oscillator.type = 'sine';
        gainNode.gain.setValueAtTime(0.5, audioContext.currentTime + delay);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + delay + duration);
        oscillator.start(audioContext.currentTime + delay);
        oscillator.stop(audioContext.currentTime + delay + duration);
      };

      // 비프음 패턴: 삐-삐-삐삐 (높은 음으로 끝)
      playBeep(880, 0, 0.15);
      playBeep(880, 0.25, 0.15);
      playBeep(1047, 0.5, 0.15);
      playBeep(1047, 0.7, 0.3);
    } catch {
      console.log('Audio not supported');
    }
  }, []);

  // 알람 체크 (내 PC 시각 또는 기준 시각)
  useEffect(() => {
    setAlarms(prev => prev.map(alarm => {
      if (!alarm.enabled || alarm.triggered) return alarm;

      let checkTime: Date;
      if (alarm.source === 'reference') {
        // 기준 시계를 못 읽었으면 체크하지 않음
        if (reference.status !== 'ok') return alarm;
        checkTime = new Date(localTime.getTime() + reference.offset);
      } else {
        checkTime = localTime;
      }

      // 정확히 해당 초의 0~100ms 사이에만 트리거 (중복 방지)
      if (checkTime.getMilliseconds() > 100) return alarm;

      if (alarm.hour === checkTime.getHours() &&
          alarm.minute === checkTime.getMinutes() &&
          alarm.second === checkTime.getSeconds()) {
        if (soundEnabled) {
          playAlarmSound();
        }
        return { ...alarm, triggered: true };
      }
      return alarm;
    }));
  }, [localTime, soundEnabled, reference, playAlarmSound]);

  // 사이트 측정: RTT는 항상 측정, Date 헤더는 읽을 수 있을 때만(같은 출처) 사용
  const measureSite = useCallback(async (url: string, name: string): Promise<SiteResult> => {
    const result: SiteResult = {
      url,
      name,
      latency: 0,
      serverOffset: null,
      serverUncertainty: null,
      loading: false,
    };

    try {
      const sameOrigin = new URL(url).origin === window.location.origin;
      const samples = await takeSamples(url, sameOrigin ? 'same-origin' : 'no-cors', 3, 100);
      // 최소 RTT 사용 (네트워크 노이즈 최소화)
      result.latency = Math.round(Math.min(...samples.map(s => s.rtt)));
      const est = estimateOffset(samples);
      if (est) {
        result.serverOffset = est.offset;
        result.serverUncertainty = est.uncertainty;
      }
    } catch {
      result.error = '연결 실패';
    }

    return result;
  }, []);

  // 커스텀 URL 측정
  const measureCustomUrl = useCallback(async () => {
    if (!customUrl.trim()) return;

    let url = customUrl.trim();
    // 프로토콜 없으면 추가
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }

    let hostname: string;
    try {
      hostname = new URL(url).hostname;
    } catch {
      return;
    }
    const name = hostname.replace('www.', '');

    setSiteResults(prev => {
      const idx = prev.findIndex(r => r.url === url);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], loading: true, error: undefined };
        return updated;
      }
      return [{ url, name, latency: 0, serverOffset: null, serverUncertainty: null, loading: true }, ...prev];
    });

    const result = await measureSite(url, name);

    setSiteResults(prev => {
      const idx = prev.findIndex(r => r.url === url);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = result;
        return updated;
      }
      return [result, ...prev];
    });

    setCustomUrl('');
  }, [customUrl, measureSite]);

  // 인기 사이트 빠른 입력
  const addPopularSite = useCallback((domain: string) => {
    setCustomUrl(domain);
  }, []);

  // 결과 삭제
  const removeResult = useCallback((url: string) => {
    setSiteResults(prev => prev.filter(r => r.url !== url));
  }, []);

  // 결과 새로고침
  const refreshResult = useCallback(async (result: SiteResult) => {
    setSiteResults(prev => prev.map(r =>
      r.url === result.url ? { ...r, loading: true, error: undefined } : r
    ));

    const newResult = await measureSite(result.url, result.name);

    setSiteResults(prev => prev.map(r =>
      r.url === result.url ? newResult : r
    ));
  }, [measureSite]);

  // 알람 추가
  const addAlarm = useCallback(() => {
    const newAlarm: Alarm = {
      id: Date.now().toString(),
      hour: newAlarmTime.hour,
      minute: newAlarmTime.minute,
      second: newAlarmTime.second,
      enabled: true,
      triggered: false,
      source: newAlarmTime.source,
    };
    setAlarms(prev => [...prev, newAlarm]);
  }, [newAlarmTime]);

  // 알람 삭제
  const removeAlarm = useCallback((id: string) => {
    setAlarms(prev => prev.filter(a => a.id !== id));
  }, []);

  // 알람 토글
  const toggleAlarm = useCallback((id: string) => {
    setAlarms(prev => prev.map(a =>
      a.id === id ? { ...a, enabled: !a.enabled, triggered: false } : a
    ));
  }, []);

  // 테스트 사운드
  const testSound = useCallback(() => {
    playAlarmSound();
  }, [playAlarmSound]);

  const pcDiffText = (offset: number) => {
    const abs = Math.abs(offset);
    if (abs <= reference.uncertainty) return `내 PC 시계는 기준 시각과 오차 범위(±${reference.uncertainty}ms) 안에서 일치합니다`;
    return offset > 0
      ? `내 PC 시계가 기준보다 약 ${abs}ms 느립니다`
      : `내 PC 시계가 기준보다 약 ${abs}ms 빠릅니다`;
  };

  return (
    <div className="space-y-6">
      {/* 내 PC 시간 (큰 디스플레이) */}
      <Card variant="bordered" className="p-6 text-center bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-gray-800">
        <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">
          {formatDateFull(localTime)}
        </div>
        <div className="text-5xl md:text-7xl font-mono font-bold text-gray-900 dark:text-white mb-2 tracking-tight">
          {formatTimeWithMs(localTime)}
        </div>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          내 PC 시간 (performance.now 드리프트 보정)
        </div>
      </Card>

      {/* 기준 시계 (이 사이트 서버의 Date 헤더 기준) */}
      <Card variant="bordered" className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            🕰️ 기준 시계 (툴피키 서버 보정)
          </h2>
          {reference.status !== 'loading' && (
            <button
              onClick={measureReference}
              className="text-xs text-blue-500 hover:text-blue-700"
            >
              재측정
            </button>
          )}
        </div>

        {reference.status === 'loading' && (
          <div className="text-sm text-gray-500 animate-pulse">기준 서버 시각 측정 중... (4회 측정)</div>
        )}

        {reference.status === 'ok' && (
          <div>
            <div className="text-3xl md:text-4xl font-mono font-bold text-blue-600 dark:text-blue-400 mb-2">
              {formatTimeWithMs(referenceTime)}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {pcDiffText(reference.offset)}
            </div>
            <div className="text-xs text-gray-400 mt-2">
              이 페이지를 제공하는 서버 응답의 Date 헤더(초 단위)와 왕복 시간(RTT/2) 보정으로 계산한 시각입니다. 예상 오차 약 ±{reference.uncertainty}ms · RTT {reference.rtt}ms
            </div>
          </div>
        )}

        {reference.status === 'unavailable' && (
          <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-sm text-amber-800 dark:text-amber-300">
            ⚠️ 기준 서버 시각을 읽지 못했습니다. 응답에 Date 헤더가 없거나 요청이 실패했습니다. 이 페이지의 모든 시각과 알람은 <strong>내 PC 시각</strong> 기준으로 동작합니다.
          </div>
        )}
      </Card>

      {/* 사이트 네트워크 지연 측정 */}
      <Card variant="bordered" className="p-4">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          🌐 사이트 네트워크 지연 측정
        </h2>

        <div className="space-y-4">
          {/* 도메인 입력 */}
          <div className="flex gap-2">
            <input
              type="text"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="도메인 입력 (예: interpark.com)"
              className="flex-1 px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 text-sm"
              onKeyDown={(e) => e.key === 'Enter' && measureCustomUrl()}
            />
            <Button onClick={measureCustomUrl} size="sm">측정</Button>
          </div>

          {/* 인기 사이트 바로가기 */}
          <div className="flex flex-wrap gap-1">
            <span className="text-xs text-gray-500 mr-1">빠른 입력:</span>
            {POPULAR_SITES.map((site) => (
              <button
                key={site.domain}
                onClick={() => addPopularSite(site.domain)}
                className="px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-800 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                {site.name}
              </button>
            ))}
          </div>

          {/* 측정 결과 */}
          {siteResults.length > 0 && (
            <div className="space-y-3">
              {siteResults.map((result) => (
                <div
                  key={result.url}
                  className={cn(
                    'p-4 rounded-lg border',
                    result.error
                      ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                      : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700'
                  )}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold">{result.name}</span>
                    <div className="flex items-center gap-2">
                      {!result.loading && !result.error && (
                        <button
                          onClick={() => refreshResult(result)}
                          className="text-xs text-blue-500 hover:text-blue-700"
                        >
                          재측정
                        </button>
                      )}
                      <button
                        onClick={() => removeResult(result.url)}
                        className="text-xs text-red-500 hover:text-red-700"
                      >
                        삭제
                      </button>
                    </div>
                  </div>

                  {result.loading ? (
                    <div className="text-sm text-gray-500 animate-pulse">측정 중... (3회 측정)</div>
                  ) : result.error ? (
                    <div className="text-sm text-red-500">{result.error}</div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="bg-gray-50 dark:bg-gray-800 p-2 rounded">
                          <div className="text-xs text-gray-500">왕복 시간 (RTT)</div>
                          <div className="font-mono font-semibold text-orange-600 dark:text-orange-400">
                            {result.latency}ms
                          </div>
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-800 p-2 rounded">
                          <div className="text-xs text-gray-500">편도 지연 (추정)</div>
                          <div className="font-mono font-semibold text-purple-600 dark:text-purple-400">
                            ~{Math.round(result.latency / 2)}ms
                          </div>
                        </div>
                      </div>

                      {result.serverOffset !== null ? (
                        <div className="mt-3">
                          <div className="text-xs text-gray-500">이 사이트 서버 시각 (Date 헤더 기준, 오차 약 ±{result.serverUncertainty}ms)</div>
                          <div className="text-2xl font-mono font-bold text-blue-600 dark:text-blue-400">
                            {formatTimeWithMs(new Date(localTime.getTime() + result.serverOffset))}
                          </div>
                        </div>
                      ) : (
                        <div className="mt-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
                          <div className="font-semibold mb-1">⚠️ 이 사이트의 서버 시각은 읽을 수 없습니다</div>
                          <div>
                            브라우저 보안 정책(CORS) 때문에 다른 사이트 응답의 Date 헤더는 이 페이지에서 접근할 수 없습니다.
                            아래는 이 사이트의 서버 시각이 아니라{' '}
                            {referenceOk ? '툴피키 서버로 보정한 기준 시각' : '내 PC 시각'}입니다.
                          </div>
                          <div className="mt-2 font-mono text-base text-gray-700 dark:text-gray-300">
                            {formatTimeWithMs(referenceOk ? referenceTime : localTime)}
                            <span className="ml-2 text-xs font-sans text-gray-500">
                              ({referenceOk ? '기준 시각' : '내 PC 시각'})
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="text-xs text-gray-400 mt-2">
                        💡 요청이 이 사이트에 도착하기까지 약 {Math.round(result.latency / 2)}ms 걸리는 것으로 추정됩니다
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          {siteResults.length === 0 && (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <div className="text-4xl mb-2">🎯</div>
              <div>티케팅 사이트 도메인을 입력하여</div>
              <div>네트워크 지연을 측정하세요</div>
            </div>
          )}
        </div>
      </Card>

      {/* 시간 알림 설정 */}
      <Card variant="bordered" className="p-4">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          ⏰ 시간 알림
        </h2>

        <div className="space-y-4">
          {/* 사운드 설정 */}
          <div className="flex items-center justify-between">
            <span className="text-sm">알림 소리</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={cn(
                  'w-12 h-6 rounded-full transition-colors relative',
                  soundEnabled ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
                )}
              >
                <span
                  className={cn(
                    'absolute top-1 w-4 h-4 rounded-full bg-white transition-all',
                    soundEnabled ? 'left-7' : 'left-1'
                  )}
                />
              </button>
              <Button onClick={testSound} size="sm" variant="secondary">
                테스트
              </Button>
            </div>
          </div>

          {/* 알람 추가 */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="0"
                max="23"
                value={newAlarmTime.hour}
                onChange={(e) => setNewAlarmTime(prev => ({ ...prev, hour: Math.max(0, Math.min(23, parseInt(e.target.value) || 0)) }))}
                className="w-14 text-center px-2 py-1 border rounded dark:bg-gray-800 dark:border-gray-700 text-sm"
              />
              <span>시</span>
            </div>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="0"
                max="59"
                value={newAlarmTime.minute}
                onChange={(e) => setNewAlarmTime(prev => ({ ...prev, minute: Math.max(0, Math.min(59, parseInt(e.target.value) || 0)) }))}
                className="w-14 text-center px-2 py-1 border rounded dark:bg-gray-800 dark:border-gray-700 text-sm"
              />
              <span>분</span>
            </div>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="0"
                max="59"
                value={newAlarmTime.second}
                onChange={(e) => setNewAlarmTime(prev => ({ ...prev, second: Math.max(0, Math.min(59, parseInt(e.target.value) || 0)) }))}
                className="w-14 text-center px-2 py-1 border rounded dark:bg-gray-800 dark:border-gray-700 text-sm"
              />
              <span>초</span>
            </div>
          </div>

          {/* 기준 시간 선택 */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-gray-500">기준 시간:</span>
            <select
              value={newAlarmTime.source}
              onChange={(e) => setNewAlarmTime(prev => ({ ...prev, source: e.target.value as AlarmSource }))}
              className="px-3 py-1.5 border rounded-lg dark:bg-gray-800 dark:border-gray-700 text-sm"
            >
              <option value="local">내 PC 시간</option>
              <option value="reference" disabled={!referenceOk}>
                기준 시각 (툴피키 서버 보정){referenceOk ? '' : ' - 사용 불가'}
              </option>
            </select>
            {newAlarmTime.source === 'reference' && (
              <span className="text-xs text-blue-500">
                ※ 툴피키 서버로 보정한 기준 시각으로 알림 (티케팅 사이트 서버 시각 아님)
              </span>
            )}
            <Button onClick={addAlarm} size="sm">알람 추가</Button>
          </div>

          {/* 빠른 설정 */}
          <div className="flex flex-wrap gap-2">
            {[
              { label: '정각', s: 0 },
              { label: '10초 전', s: 50 },
              { label: '30초 전', s: 30 },
              { label: '1분 전', s: 0, mOffset: -1 },
            ].map((preset) => (
              <button
                key={preset.label}
                onClick={() => {
                  const now = new Date();
                  let h = now.getHours();
                  let m = now.getMinutes() + 1;
                  if (preset.mOffset) m += preset.mOffset;
                  if (m >= 60) { m -= 60; h += 1; }
                  if (m < 0) { m += 60; h -= 1; }
                  if (h >= 24) h -= 24;
                  if (h < 0) h += 24;
                  setNewAlarmTime(prev => ({ ...prev, hour: h, minute: m, second: preset.s }));
                }}
                className="px-3 py-1 text-xs bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                다음 {preset.label}
              </button>
            ))}
          </div>

          {/* 알람 목록 */}
          {alarms.length > 0 && (
            <div className="space-y-2">
              {alarms.map((alarm) => (
                <div
                  key={alarm.id}
                  className={cn(
                    'flex items-center justify-between p-3 rounded-lg border',
                    alarm.triggered
                      ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                      : alarm.enabled
                        ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                        : 'bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => toggleAlarm(alarm.id)}
                      className={cn(
                        'w-10 h-5 rounded-full transition-colors relative',
                        alarm.enabled ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
                      )}
                    >
                      <span
                        className={cn(
                          'absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all',
                          alarm.enabled ? 'left-5' : 'left-0.5'
                        )}
                      />
                    </button>
                    <div>
                      <span className="font-mono text-lg">
                        {alarm.hour.toString().padStart(2, '0')}:
                        {alarm.minute.toString().padStart(2, '0')}:
                        {alarm.second.toString().padStart(2, '0')}
                      </span>
                      <span className="ml-2 text-xs text-blue-500">
                        {alarm.source === 'reference' ? '🕰️ 기준 시각' : '💻 내 PC'}
                      </span>
                      {alarm.source === 'reference' && !referenceOk && (
                        <span className="ml-2 text-xs text-amber-600">(기준 시각 없음 - 대기 중)</span>
                      )}
                    </div>
                    {alarm.triggered && (
                      <span className="text-xs text-green-600 dark:text-green-400">✓ 울림</span>
                    )}
                  </div>
                  <button
                    onClick={() => removeAlarm(alarm.id)}
                    className="text-red-500 hover:text-red-700 text-sm"
                  >
                    삭제
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* 티케팅 팁 */}
      <Card variant="bordered" className="p-4">
        <h2 className="text-lg font-semibold mb-3">🎫 티케팅 팁</h2>
        <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
          <li>• <strong>PC 시간 동기화:</strong> 기준 시계와 차이가 크면 Windows 설정 → 시간 및 언어 → 지금 동기화</li>
          <li>• <strong>네트워크 지연 고려:</strong> 측정된 RTT의 절반만큼 미리 클릭 (예: RTT 50ms → 25ms 전에 클릭)</li>
          <li>• <strong>새로고침 타이밍:</strong> 오픈 10-15초 전에 새로고침 후 대기</li>
          <li>• <strong>유선 연결 권장:</strong> WiFi보다 유선이 지연이 적고 안정적</li>
          <li>• <strong>브라우저:</strong> Chrome 기준 F5보다 Ctrl+Shift+R (캐시 무시 새로고침)</li>
          <li>• <strong>여러 탭:</strong> 같은 사이트 여러 탭 열기 (단, 과하면 서버 차단 위험)</li>
        </ul>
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
          ⏱️ 서버 시간 측정이란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">티케팅·예약·이벤트 응모처럼 몇 초 차이가 중요한 상황을 위한 시간 준비 도구입니다.</strong>{' '}
          <strong>performance.now() API</strong>로 드리프트를 보정한 밀리초 단위 PC 시계를 보여주고,
          이 페이지를 제공하는 <strong>툴피키 서버의 시각(Date 헤더)</strong>과 비교해 내 PC 시계가 얼마나 빠르거나 느린지 알려줍니다.
          입력한 사이트까지의 <strong>네트워크 왕복 시간(RTT)</strong>을 측정하고, 정해진 초에 울리는 <strong>시간 알림</strong>도 설정할 수 있습니다.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 핵심 포인트</p>
          <p className="text-blue-800 dark:text-blue-300">
            이 도구는 <strong>티케팅 사이트 서버의 시각을 직접 읽지 않습니다</strong>. 브라우저 보안 정책상 불가능하기 때문입니다.
            대신 내 PC 시계를 기준 서버로 점검하고, 해당 사이트까지의 지연을 측정해 클릭 타이밍을 준비하도록 돕습니다.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 기능별 비교
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">기능</th>
                <th className="text-left py-2 px-2">설명</th>
                <th className="text-left py-2 px-2">활용</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">밀리초 시계</td><td>내 PC 시각, performance.now 드리프트 보정</td><td>현재 PC 시각 확인</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">기준 시계</td><td>툴피키 서버 Date 헤더 + RTT/2 보정</td><td>PC 시계 오차 점검</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">RTT 측정</td><td>입력한 사이트에 3회 요청, 최소값 사용</td><td>네트워크 지연 파악</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">편도 지연</td><td>RTT/2로 추정</td><td>클릭 타이밍 계산</td></tr>
              <tr><td className="py-2 px-2 font-medium">시간 알림</td><td>내 PC 시각 또는 기준 시각 기준, 초 단위</td><td>티케팅 오픈 알림</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 티케팅 성공 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>PC 시간 동기화</strong>: 기준 시계와 차이가 크게 나면 Windows 설정에서 인터넷 시간 서버와 동기화</li>
          <li><strong>RTT 고려</strong>: 편도 지연만큼 미리 클릭 (RTT 50ms → 25ms 전)</li>
          <li><strong>유선 연결</strong>: WiFi보다 유선 연결이 지연이 적고 안정적</li>
          <li><strong>하드 새로고침</strong>: Ctrl+Shift+R로 캐시 무시 새로고침</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>PC 시계 확인</strong>: 맨 위 큰 시계는 내 PC 시간입니다. 바로 아래 기준 시계 카드가 페이지를 열 때 자동으로 측정되어, 내 PC 시계가 기준보다 몇 ms 빠르거나 느린지 보여줍니다. 차이가 크면 운영체제의 시간 동기화를 먼저 실행하세요.</li>
          <li><strong>도메인 입력 후 측정</strong>: 접속할 사이트 도메인을 입력하거나 빠른 입력 버튼을 누른 뒤 측정을 클릭합니다. http(s)를 생략하면 https가 자동으로 붙습니다.</li>
          <li><strong>결과 확인</strong>: 3회 측정이 끝나면 왕복 시간(RTT)과 편도 지연 추정값이 카드에 표시됩니다. 이 사이트의 서버 시각은 읽을 수 없다는 안내와 함께, 대신 표시되는 시각이 무엇인지(기준 시각 또는 내 PC 시각) 명시됩니다.</li>
          <li><strong>알림 시각 입력</strong>: 시·분·초를 입력하거나 빠른 설정 버튼으로 채운 뒤, 기준 시간(내 PC 시간 또는 기준 시각)을 고르고 알람 추가를 누릅니다.</li>
          <li><strong>소리 확인</strong>: 테스트 버튼으로 알림음이 잘 들리는지 미리 확인하세요. 설정한 초가 되면 비프음이 울리고 목록에 울림 표시가 남습니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎯 이런 상황에서 활용하세요
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>공연·스포츠 티켓팅</strong>: 오픈 전에 내 PC 시계가 정확한지 점검하고, 내 회선의 지연이 어느 정도인지 미리 파악해 둘 수 있습니다.</li>
          <li><strong>대학 수강신청</strong>: 신청 시작 몇 초 전에 알림을 걸어 두면 시계를 계속 보고 있지 않아도 타이밍을 놓치지 않습니다.</li>
          <li><strong>한정판 판매·선착순 이벤트</strong>: 정각에 열리는 응모나 쿠폰 발급처럼 몇 초 차이가 결과를 가르는 경우에 유용합니다.</li>
          <li><strong>회선 상태 비교</strong>: 유선과 Wi-Fi, 집과 회사 등 환경을 바꿔 가며 같은 사이트의 RTT를 비교해 보면 어느 쪽이 더 안정적인지 감을 잡을 수 있습니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ 측정 원리
        </h2>
        <p className="text-sm leading-relaxed">
          <strong>기준 시계</strong>: 페이지를 열면 브라우저가 이 사이트(같은 출처)에 캐시 없는 HEAD 요청을 4번 보내 응답의 Date 헤더를 읽습니다.
          Date 헤더는 초 단위까지만 담기므로, 요청을 보낸 시각과 응답이 도착한 시각(RTT)을 함께 고려해 서버 시각이 있을 수 있는 구간을 계산하고, 여러 번의 결과를 겹쳐 범위를 좁힙니다.
          그 중간값을 내 PC 시계와의 차이로 쓰며, 남은 범위의 절반을 예상 오차(±ms)로 함께 표시합니다.
        </p>
        <p className="text-sm leading-relaxed mt-3">
          <strong>사이트 RTT</strong>: 측정 버튼을 누르면 입력한 주소로 가벼운 HEAD 요청을 캐시 없이 3번 보내고, 요청마다 응답이 돌아오기까지 걸린 시간을 performance.now()로 잽니다.
          가장 짧은 값을 RTT로 채택하고, 편도 지연은 이 RTT를 절반으로 나눈 추정치입니다.
        </p>
        <p className="text-sm leading-relaxed mt-3">
          브라우저 보안 정책(CORS) 때문에 다른 사이트 응답의 Date 헤더는 페이지에서 읽을 수 없습니다. 그래서 입력한 사이트의 서버 시각은 표시하지 않으며,
          측정 카드에는 그 사실과 함께 대신 쓰이는 시각(기준 시각, 기준 측정에 실패했다면 내 PC 시각)을 명시합니다. 외부 시간 API는 사용하지 않습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 주의사항과 한계
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>기준 시각 ≠ 티케팅 사이트 시각</strong>: 기준 시계는 툴피키 서버의 시각입니다. 대부분의 서버는 인터넷 표준 시간에 맞춰져 있지만, 티케팅 사이트 서버와 완전히 같다는 보장은 없습니다.</li>
          <li><strong>기준 시계의 오차</strong>: Date 헤더가 초 단위라서 오차가 수백 ms에 이를 수 있습니다. 카드에 표시되는 ±값을 참고하고, 재측정하면 범위가 달라질 수 있습니다.</li>
          <li><strong>편도 지연은 추정값</strong>: 보내는 길과 받는 길의 속도가 다를 수 있어 RTT의 절반이 정확한 편도 시간이라는 보장은 없습니다.</li>
          <li><strong>서버 처리 시간은 별개</strong>: 요청이 서버에 도착한 뒤 대기열이나 처리에 걸리는 시간은 측정에 포함되지 않습니다. 성공을 보장하는 도구가 아니라 타이밍을 준비하는 참고용입니다.</li>
          <li><strong>탭을 열어 두기</strong>: 알람은 페이지가 열려 있을 때만 동작하고 새로고침하면 사라집니다. 백그라운드 탭에서는 브라우저가 화면 갱신을 늦춰 알림이 지연될 수 있습니다.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '입력한 사이트의 서버 시간은 왜 안 나오나요?',
            answer: '브라우저의 CORS 보안 정책 때문에 웹페이지는 다른 사이트 응답의 Date 헤더를 읽을 수 없습니다. 그래서 해당 사이트까지의 RTT만 측정하고, 시각은 툴피키 서버로 보정한 기준 시각(측정 실패 시 내 PC 시각)을 대신 보여주며 그 사실을 카드에 명시합니다.',
          },
          {
            question: '기준 시계는 어떻게 계산하나요?',
            answer: '이 페이지를 제공하는 서버에 HEAD 요청을 여러 번 보내 Date 헤더를 읽고, 요청·응답 시각(RTT/2 보정)과 비교해 내 PC 시계와의 차이를 구합니다. Date 헤더가 초 단위라서 예상 오차를 ±ms로 함께 표시합니다.',
          },
          {
            question: 'RTT(왕복 시간)와 편도 지연의 차이는?',
            answer: 'RTT는 요청을 보내고 응답을 받기까지의 전체 시간입니다. 편도 지연은 RTT의 절반으로, 요청이 서버에 도달하는 시간을 추정한 값입니다. RTT 50ms라면 편도는 약 25ms입니다.',
          },
          {
            question: '알람이 울리지 않아요. 무엇을 확인해야 하나요?',
            answer: '알림 소리 스위치가 켜져 있는지, 기기 볼륨이 충분한지 테스트 버튼으로 먼저 확인하세요. 기준 시각 알람은 기준 시계 측정이 성공한 상태에서만 동작하며, 이미 울린 알람은 스위치를 껐다 켜면 다시 대기 상태가 됩니다.',
          },
          {
            question: '드리프트 보정이란?',
            answer: 'JavaScript 타이머는 시간이 지나면 오차가 누적될 수 있습니다. performance.now()는 단조 증가하는 고정밀 타이머라서, 이를 기준으로 화면의 시계 값을 계산하고 10초마다 Date.now()와 다시 맞춥니다.',
          },
        ]}
      />
    </div>
  );
}
