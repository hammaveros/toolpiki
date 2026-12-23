'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils/cn';
import { FaqSection } from '@/components/ui/FaqItem';

interface SiteResult {
  url: string;
  name: string;
  latency: number; // minimum RTT (ms)
  // Only set when the site's Date header could actually be read (server time - local time, ms).
  // Cross-origin sites never expose it because of CORS, so this is null for them.
  serverOffset: number | null;
  serverUncertainty: number | null;
  error?: string;
  loading: boolean;
}

// Reference clock: offset derived from this site's own (same-origin) Date header
interface ReferenceClock {
  status: 'loading' | 'ok' | 'unavailable';
  offset: number; // reference server time - local PC time (ms)
  uncertainty: number; // +/- ms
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
  start: number; // request start (Date.now based)
  end: number; // response arrival (start + rtt)
  rtt: number;
  dateHeader: number | null; // parsed Date header (ms), null if unreadable
}

const POPULAR_SITES = [
  { name: 'Ticketmaster', domain: 'ticketmaster.com' },
  { name: 'StubHub', domain: 'stubhub.com' },
  { name: 'Google', domain: 'google.com' },
  { name: 'Amazon', domain: 'amazon.com' },
  { name: 'Eventbrite', domain: 'eventbrite.com' },
  { name: 'AXS', domain: 'axs.com' },
];

function formatTimeWithMs(date: Date): string {
  const h = date.getHours().toString().padStart(2, '0');
  const m = date.getMinutes().toString().padStart(2, '0');
  const s = date.getSeconds().toString().padStart(2, '0');
  const ms = date.getMilliseconds().toString().padStart(3, '0');
  return `${h}:${m}:${s}.${ms}`;
}

function formatDateFull(date: Date): string {
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  };
  return date.toLocaleDateString('en-US', options);
}

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Send several HEAD requests, collecting RTT and the Date header when readable
async function takeSamples(url: string, mode: RequestMode, count: number, gapMs: number): Promise<Sample[]> {
  const samples: Sample[] = [];
  for (let i = 0; i < count; i++) {
    const perfStart = performance.now();
    const start = Date.now();
    const res = await fetch(url, { method: 'HEAD', mode, cache: 'no-store' });
    const rtt = performance.now() - perfStart;
    // Opaque (no-cors) responses have empty headers, so Date is unreadable
    const raw = res.type === 'opaque' ? null : res.headers.get('date');
    const parsed = raw ? Date.parse(raw) : NaN;
    samples.push({ start, end: start + rtt, rtt, dateHeader: Number.isNaN(parsed) ? null : parsed });
    if (i < count - 1) await wait(gapMs);
  }
  return samples;
}

// The Date header is truncated to whole seconds, so true server time lies in [D, D+1000).
// The server produced the response somewhere between request start and response arrival,
// so the offset lies in [D - end, D + 1000 - start]. Intersecting samples narrows the range.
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
    // Inconsistent ranges (e.g. edge servers disagree): fall back to the lowest-RTT sample with RTT/2 correction
    const best = withDate.reduce((a, b) => (a.rtt < b.rtt ? a : b));
    const mid = best.start + best.rtt / 2;
    return { offset: Math.round(best.dateHeader + 500 - mid), uncertainty: Math.round(500 + best.rtt / 2) };
  }
  return { offset: Math.round((lower + upper) / 2), uncertainty: Math.round((upper - lower) / 2) };
}

export function ServerTimeEn() {
  const [localTime, setLocalTime] = useState<Date>(new Date());
  const [siteResults, setSiteResults] = useState<SiteResult[]>([]);
  const [customUrl, setCustomUrl] = useState('');
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [newAlarmTime, setNewAlarmTime] = useState({ hour: 0, minute: 0, second: 0, source: 'local' as AlarmSource });
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [reference, setReference] = useState<ReferenceClock>({ status: 'loading', offset: 0, uncertainty: 0, rtt: 0 });

  const baseTimeRef = useRef<{ date: number; perf: number } | null>(null);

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

  // Reference clock: HEAD requests to this site (same origin), read Date header, compute offset vs PC clock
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

      playBeep(880, 0, 0.15);
      playBeep(880, 0.25, 0.15);
      playBeep(1047, 0.5, 0.15);
      playBeep(1047, 0.7, 0.3);
    } catch {
      console.log('Audio not supported');
    }
  }, []);

  // Alarm check (PC time or reference time)
  useEffect(() => {
    setAlarms(prev => prev.map(alarm => {
      if (!alarm.enabled || alarm.triggered) return alarm;

      let checkTime: Date;
      if (alarm.source === 'reference') {
        // Skip if the reference clock could not be read
        if (reference.status !== 'ok') return alarm;
        checkTime = new Date(localTime.getTime() + reference.offset);
      } else {
        checkTime = localTime;
      }

      // Only trigger in 0~100ms of the target second (prevent duplicates)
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

  // Site measurement: RTT always; Date header only when readable (same origin)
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
      result.latency = Math.round(Math.min(...samples.map(s => s.rtt)));
      const est = estimateOffset(samples);
      if (est) {
        result.serverOffset = est.offset;
        result.serverUncertainty = est.uncertainty;
      }
    } catch {
      result.error = 'Connection failed';
    }

    return result;
  }, []);

  const measureCustomUrl = useCallback(async () => {
    if (!customUrl.trim()) return;

    let url = customUrl.trim();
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

  const addPopularSite = useCallback((domain: string) => {
    setCustomUrl(domain);
  }, []);

  const removeResult = useCallback((url: string) => {
    setSiteResults(prev => prev.filter(r => r.url !== url));
  }, []);

  const refreshResult = useCallback(async (result: SiteResult) => {
    setSiteResults(prev => prev.map(r =>
      r.url === result.url ? { ...r, loading: true, error: undefined } : r
    ));

    const newResult = await measureSite(result.url, result.name);

    setSiteResults(prev => prev.map(r =>
      r.url === result.url ? newResult : r
    ));
  }, [measureSite]);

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

  const removeAlarm = useCallback((id: string) => {
    setAlarms(prev => prev.filter(a => a.id !== id));
  }, []);

  const toggleAlarm = useCallback((id: string) => {
    setAlarms(prev => prev.map(a =>
      a.id === id ? { ...a, enabled: !a.enabled, triggered: false } : a
    ));
  }, []);

  const testSound = useCallback(() => {
    playAlarmSound();
  }, [playAlarmSound]);

  const pcDiffText = (offset: number) => {
    const abs = Math.abs(offset);
    if (abs <= reference.uncertainty) return `Your PC clock matches the reference within the error margin (±${reference.uncertainty}ms)`;
    return offset > 0
      ? `Your PC clock is about ${abs}ms behind the reference`
      : `Your PC clock is about ${abs}ms ahead of the reference`;
  };

  return (
    <div className="space-y-6">
      {/* PC Time Display */}
      <Card variant="bordered" className="p-6 text-center bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-gray-800">
        <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">
          {formatDateFull(localTime)}
        </div>
        <div className="text-5xl md:text-7xl font-mono font-bold text-gray-900 dark:text-white mb-2 tracking-tight">
          {formatTimeWithMs(localTime)}
        </div>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Your PC Time (drift-corrected with performance.now)
        </div>
      </Card>

      {/* Reference Clock */}
      <Card variant="bordered" className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            🕰️ Reference Clock (Toolpiki server)
          </h2>
          {reference.status !== 'loading' && (
            <button
              onClick={measureReference}
              className="text-xs text-blue-500 hover:text-blue-700"
            >
              Remeasure
            </button>
          )}
        </div>

        {reference.status === 'loading' && (
          <div className="text-sm text-gray-500 animate-pulse">Measuring reference server time... (4 samples)</div>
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
              Calculated from the Date header (whole seconds) of the server that delivers this page, corrected by RTT/2. Estimated error about ±{reference.uncertainty}ms · RTT {reference.rtt}ms
            </div>
          </div>
        )}

        {reference.status === 'unavailable' && (
          <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-sm text-amber-800 dark:text-amber-300">
            ⚠️ Could not read the reference server time. The response had no Date header or the request failed. All times and alarms on this page are based on <strong>your PC time</strong>.
          </div>
        )}
      </Card>

      {/* Site Network Latency */}
      <Card variant="bordered" className="p-4">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          🌐 Site Network Latency
        </h2>

        <div className="space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="Enter domain (e.g., ticketmaster.com)"
              className="flex-1 px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 text-sm"
              onKeyDown={(e) => e.key === 'Enter' && measureCustomUrl()}
            />
            <Button onClick={measureCustomUrl} size="sm">Measure</Button>
          </div>

          <div className="flex flex-wrap gap-1">
            <span className="text-xs text-gray-500 mr-1">Quick:</span>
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
                          Remeasure
                        </button>
                      )}
                      <button
                        onClick={() => removeResult(result.url)}
                        className="text-xs text-red-500 hover:text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  {result.loading ? (
                    <div className="text-sm text-gray-500 animate-pulse">Measuring... (3 samples)</div>
                  ) : result.error ? (
                    <div className="text-sm text-red-500">{result.error}</div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="bg-gray-50 dark:bg-gray-800 p-2 rounded">
                          <div className="text-xs text-gray-500">Round Trip Time (RTT)</div>
                          <div className="font-mono font-semibold text-orange-600 dark:text-orange-400">
                            {result.latency}ms
                          </div>
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-800 p-2 rounded">
                          <div className="text-xs text-gray-500">One-way Latency (est.)</div>
                          <div className="font-mono font-semibold text-purple-600 dark:text-purple-400">
                            ~{Math.round(result.latency / 2)}ms
                          </div>
                        </div>
                      </div>

                      {result.serverOffset !== null ? (
                        <div className="mt-3">
                          <div className="text-xs text-gray-500">This site&apos;s server time (from Date header, error about ±{result.serverUncertainty}ms)</div>
                          <div className="text-2xl font-mono font-bold text-blue-600 dark:text-blue-400">
                            {formatTimeWithMs(new Date(localTime.getTime() + result.serverOffset))}
                          </div>
                        </div>
                      ) : (
                        <div className="mt-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
                          <div className="font-semibold mb-1">⚠️ This site&apos;s server time cannot be read</div>
                          <div>
                            Browser security rules (CORS) prevent this page from reading the Date header of another site&apos;s response.
                            The time below is not this site&apos;s server time; it is{' '}
                            {referenceOk ? 'the reference time corrected with the Toolpiki server' : 'your PC time'}.
                          </div>
                          <div className="mt-2 font-mono text-base text-gray-700 dark:text-gray-300">
                            {formatTimeWithMs(referenceOk ? referenceTime : localTime)}
                            <span className="ml-2 text-xs font-sans text-gray-500">
                              ({referenceOk ? 'reference time' : 'PC time'})
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="text-xs text-gray-400 mt-2">
                        A request takes an estimated ~{Math.round(result.latency / 2)}ms to reach this site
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
              <div>Enter a ticketing site domain</div>
              <div>to measure network latency</div>
            </div>
          )}
        </div>
      </Card>

      {/* Time Alarm */}
      <Card variant="bordered" className="p-4">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          ⏰ Time Alarm
        </h2>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm">Alarm Sound</span>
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
                Test
              </Button>
            </div>
          </div>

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
              <span>h</span>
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
              <span>m</span>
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
              <span>s</span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-gray-500">Time source:</span>
            <select
              value={newAlarmTime.source}
              onChange={(e) => setNewAlarmTime(prev => ({ ...prev, source: e.target.value as AlarmSource }))}
              className="px-3 py-1.5 border rounded-lg dark:bg-gray-800 dark:border-gray-700 text-sm"
            >
              <option value="local">My PC Time</option>
              <option value="reference" disabled={!referenceOk}>
                Reference time (Toolpiki server){referenceOk ? '' : ' - unavailable'}
              </option>
            </select>
            {newAlarmTime.source === 'reference' && (
              <span className="text-xs text-blue-500">
                ※ Alarm uses the Toolpiki reference time (not the ticketing site&apos;s server time)
              </span>
            )}
            <Button onClick={addAlarm} size="sm">Add Alarm</Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { label: 'On the hour', s: 0 },
              { label: '10s before', s: 50 },
              { label: '30s before', s: 30 },
              { label: '1m before', s: 0, mOffset: -1 },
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
                Next {preset.label}
              </button>
            ))}
          </div>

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
                        {alarm.source === 'reference' ? '🕰️ Reference' : '💻 My PC'}
                      </span>
                      {alarm.source === 'reference' && !referenceOk && (
                        <span className="ml-2 text-xs text-amber-600">(no reference time - waiting)</span>
                      )}
                    </div>
                    {alarm.triggered && (
                      <span className="text-xs text-green-600 dark:text-green-400">Triggered</span>
                    )}
                  </div>
                  <button
                    onClick={() => removeAlarm(alarm.id)}
                    className="text-red-500 hover:text-red-700 text-sm"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* Ticketing Tips */}
      <Card variant="bordered" className="p-4">
        <h2 className="text-lg font-semibold mb-3">Ticketing Tips</h2>
        <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-2">
          <li><strong>Sync PC Time:</strong> If your PC is far off the reference clock, go to Windows Settings &rarr; Time & Language &rarr; Sync now</li>
          <li><strong>Consider Latency:</strong> Click RTT/2 milliseconds early (e.g., RTT 50ms = click 25ms early)</li>
          <li><strong>Refresh Timing:</strong> Refresh 10-15 seconds before sale opens</li>
          <li><strong>Wired Connection:</strong> Ethernet is more stable than WiFi</li>
          <li><strong>Browser:</strong> Use Ctrl+Shift+R for hard refresh (bypasses cache)</li>
          <li><strong>Multiple Tabs:</strong> Open multiple tabs (but not too many to avoid IP blocking)</li>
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
          ⏱️ What is Server Time &amp; Latency?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">A timing preparation tool for ticket sales, reservations, and other moments where a few seconds matter.</strong>{' '}
          It shows your PC clock to the millisecond with <strong>performance.now()</strong> drift correction, and compares it with the
          <strong> Toolpiki server&apos;s time (Date header)</strong> to tell you how far ahead or behind your PC clock is.
          It also measures <strong>network round-trip time (RTT)</strong> to any site you enter and lets you set <strong>second-precision alarms</strong>.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Key Point</p>
          <p className="text-blue-800 dark:text-blue-300">
            This tool <strong>does not read the ticketing site&apos;s server clock</strong>, because browsers do not allow it.
            Instead it checks your PC clock against a reference server and measures the delay to the site so you can plan your click.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Feature Comparison
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Feature</th>
                <th className="text-left py-2 px-2">Description</th>
                <th className="text-left py-2 px-2">Use Case</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Millisecond Clock</td><td>Your PC time, drift-corrected via performance.now</td><td>Current PC time</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Reference Clock</td><td>Toolpiki server Date header + RTT/2 correction</td><td>Check PC clock error</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">RTT Measurement</td><td>3 requests to the entered site, uses minimum</td><td>Network latency analysis</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">One-way Latency</td><td>Estimated as RTT/2</td><td>Click timing calculation</td></tr>
              <tr><td className="py-2 px-2 font-medium">Time Alarm</td><td>PC time or reference time, second precision</td><td>Ticket sale notifications</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Ticketing Success Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Sync PC time</strong>: If your PC differs a lot from the reference clock, sync with an internet time server in your OS settings</li>
          <li><strong>Account for RTT</strong>: Click early by one-way latency (RTT 50ms = 25ms early)</li>
          <li><strong>Wired connection</strong>: Ethernet is more stable with lower latency than WiFi</li>
          <li><strong>Hard refresh</strong>: Use Ctrl+Shift+R to bypass browser cache</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Check your PC clock</strong>: The large clock at the top is your computer time. The reference clock card below it is measured automatically when the page opens and shows how many milliseconds your PC is ahead or behind. If the gap is large, run your OS time sync first.</li>
          <li><strong>Enter a domain and measure</strong>: Type the domain of the site you plan to use, or tap a quick button, then click Measure. If you leave out http(s), https is added automatically.</li>
          <li><strong>Read the result</strong>: After three samples, the card shows the round-trip time (RTT) and the estimated one-way latency. It also states that the site&apos;s server time cannot be read, and which time is shown instead (reference time or your PC time).</li>
          <li><strong>Set an alarm</strong>: Enter the hour, minute, and second, or use a preset button. Pick a time source (your PC time or the reference time) and click Add Alarm.</li>
          <li><strong>Check the sound</strong>: Press Test to make sure you can hear the beep. When the target second arrives, the alarm beeps and is marked as Triggered in the list.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎯 When It Helps
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Concert and sports ticket sales</strong>: Verify your PC clock before a sale opens and know roughly how much delay your connection adds.</li>
          <li><strong>Class registration</strong>: Set an alarm a few seconds before enrollment opens so you do not have to stare at the clock the whole time.</li>
          <li><strong>Limited drops and first-come events</strong>: Useful for sneaker releases, giveaways, or coupon drops that open on the hour, where a few seconds can make the difference.</li>
          <li><strong>Comparing connections</strong>: Measure the same site over Ethernet and Wi-Fi, or at home and at work, to get a feel for which setup is faster and more stable.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚙️ How the Measurement Works
        </h2>
        <p className="text-sm leading-relaxed">
          <strong>Reference clock</strong>: When the page opens, your browser sends four uncached HEAD requests to this site (same origin) and reads the Date header of each response.
          Because the Date header only has whole-second precision, the tool combines it with when each request was sent and when the response arrived (RTT) to compute the window in which the server time must lie, then intersects the windows from all samples to narrow it down.
          The middle of that window is used as the offset from your PC clock, and half its width is shown as the estimated error (±ms).
        </p>
        <p className="text-sm leading-relaxed mt-3">
          <strong>Site RTT</strong>: When you click Measure, your browser sends a lightweight HEAD request to the address three times with caching disabled and times each round trip with performance.now().
          The shortest sample is kept as the RTT, and one-way latency is that RTT divided by two.
        </p>
        <p className="text-sm leading-relaxed mt-3">
          Browser security rules (CORS) do not let a page read the Date header of another site&apos;s response. So the tool never displays the entered site&apos;s server time;
          each card says so and labels the time shown instead (the reference time, or your PC time if the reference measurement failed). No external time API is used.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Limitations to Keep in Mind
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Reference time is not the ticketing site&apos;s time</strong>: The reference clock is the Toolpiki server&apos;s time. Most servers follow standard internet time, but there is no guarantee it matches the ticketing site exactly.</li>
          <li><strong>Reference clock error</strong>: Since the Date header is in whole seconds, the error can reach a few hundred milliseconds. Check the ± value on the card; remeasuring may change the range.</li>
          <li><strong>One-way latency is an estimate</strong>: Upload and download paths can differ, so half the RTT is not guaranteed to match the true one-way time.</li>
          <li><strong>Server processing is not included</strong>: Time spent in queues or processing after your request arrives is not part of the measurement. This is a preparation aid, not a guarantee of success.</li>
          <li><strong>Keep the tab open</strong>: Alarms only run while this page is open and are cleared on reload. Browsers may slow updates in background tabs, which can delay an alarm.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Why is the entered site\'s server time not shown?',
            answer: 'Browser CORS rules prevent a web page from reading the Date header of another site\'s response. The tool therefore only measures RTT to that site, and shows the Toolpiki reference time (or your PC time if that failed) instead, clearly labeled on the card.',
          },
          {
            question: 'How is the reference clock calculated?',
            answer: 'The tool sends several HEAD requests to the server that delivers this page, reads the Date header, and compares it with the request and response times (RTT/2 correction) to find the offset from your PC clock. Because the Date header is in whole seconds, an estimated error in ±ms is shown alongside it.',
          },
          {
            question: 'What is the difference between RTT and one-way latency?',
            answer: 'RTT (Round Trip Time) is the total time to send a request and receive a response. One-way latency is half of RTT, an estimate of how long a request takes to reach the server. If RTT is 50ms, one-way is approximately 25ms.',
          },
          {
            question: 'My alarm did not go off. What should I check?',
            answer: 'First use the Test button to confirm the alarm sound switch is on and your device volume is up. Reference-time alarms only run after the reference clock has been measured successfully, and an alarm that already fired can be re-armed by turning its switch off and on again.',
          },
          {
            question: 'What is drift correction?',
            answer: 'JavaScript timers can accumulate errors over time. performance.now() is a monotonic high-precision timer, so the displayed clock is computed from it and re-anchored to Date.now() every 10 seconds.',
          },
        ]}
      />
    </div>
  );
}
