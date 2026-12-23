'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { ResultShareButtonsEn } from '@/components/share/ResultShareButtonsEn';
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

export function ReactionTimeTestEn() {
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
        // Go directly to next round (show previous result in waiting state)
        setCurrentRound((prev) => prev + 1);
        startRound();
      }
      return;
    }

    if (gameState === 'tooSoon') {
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
      if (e.repeat) return; // Prevent key repeat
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
    return `Reaction Time Test Results\nAverage: ${stats.average}ms\nMin: ${stats.min}ms\nMax: ${stats.max}ms\n\nRounds:\n${results.map(r => `Round ${r.round}: ${r.time}ms`).join('\n')}`;
  };

  const getShareUrl = () => {
    if (!stats || results.length === 0) return '';
    const data = { results: results.map(r => r.time), avg: stats.average };
    const encoded = encodeShareData(data);
    return `${window.location.origin}${window.location.pathname}#share=${encoded}`;
  };

  // Restore shared data from URL hash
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
          // Remove hash
          window.history.replaceState(null, '', window.location.pathname);
        }
      } catch {
        // Ignore invalid hash
      }
    }
  }, []);

  const getReactionRating = (ms: number) => {
    if (ms < 250) return { label: 'Very Fast', color: 'text-emerald-600 dark:text-emerald-400' };
    if (ms < 300) return { label: 'Fast', color: 'text-green-600 dark:text-green-400' };
    if (ms < 350) return { label: 'Average', color: 'text-yellow-600 dark:text-yellow-400' };
    return { label: 'Slow', color: 'text-orange-600 dark:text-orange-400' };
  };

  return (
    <div className="space-y-2">
      <div
        role="button"
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={(e) => {
          // Handle keyboard events only at window level (prevent duplicates)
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
                Click to Start
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Click, tap, or press spacebar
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
                Wait for green...
              </p>
              <p className="text-sm text-amber-600 dark:text-amber-400 mt-1">
                Round {currentRound} / {TOTAL_ROUNDS}
              </p>
              {lastTime > 0 && (
                <p className={cn('text-sm mt-2', getReactionRating(lastTime).color)}>
                  Previous: {lastTime}ms ({getReactionRating(lastTime).label})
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
              Click Now!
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
                Too Soon!
              </p>
              <p className="text-sm text-rose-600 dark:text-rose-400 mt-1">
                Starting over...
              </p>
              <p className="text-xs text-rose-500 dark:text-rose-500 mt-2">
                Click to restart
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
              <p className="text-sm text-blue-600 dark:text-blue-400 mt-2">
                Click to try again
              </p>
            </div>
          </>
        )}
      </div>

      {results.length > 0 && (
        <Card variant="bordered" className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Results
            </h3>
            {gameState === 'result' && (
              <CopyButton text={getResultText()} label="Copy" />
            )}
          </div>

          {stats && (
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                <p className="text-sm text-slate-500 dark:text-slate-400">Average</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{stats.average}ms</p>
              </div>
              <div className="text-center p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl">
                <p className="text-sm text-emerald-600 dark:text-emerald-400">Min</p>
                <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">{stats.min}ms</p>
              </div>
              <div className="text-center p-4 bg-rose-50 dark:bg-rose-900/20 rounded-xl">
                <p className="text-sm text-rose-600 dark:text-rose-400">Max</p>
                <p className="text-2xl font-bold text-rose-700 dark:text-rose-300">{stats.max}ms</p>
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
                  Round {result.round}
                </span>
                <span className={cn('font-mono font-semibold', getReactionRating(result.time).color)}>
                  {result.time}ms
                </span>
              </div>
            ))}
          </div>

          {gameState === 'result' && stats && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <ResultShareButtonsEn
                url={getShareUrl()}
                title={`Reaction Time Test: Average ${stats.average}ms`}
                description={`Min ${stats.min}ms, Max ${stats.max}ms - ToolPiki`}
              />
            </div>
          )}
        </Card>
      )}

      <SeoContent />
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

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚡ What is Reaction Time Test?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Reaction Time Test measures your response to visual stimuli in milliseconds.</strong>{' '}
          Click as fast as you can when the screen turns <strong>green</strong> across <strong>5 rounds</strong> to get your average.
          Average adult is <strong>200-300ms</strong>; pro gamers can hit <strong>under 150ms</strong>.
          Share your results to compare with friends or track improvement over time.
        </p>

        <div className="mt-4 rounded-lg bg-violet-50 dark:bg-violet-950/30 border border-violet-100 dark:border-violet-900 p-4 text-sm">
          <p className="font-semibold text-violet-900 dark:text-violet-200 mb-1">⚡ Skill Tiers</p>
          <p className="text-violet-800 dark:text-violet-300">
            <strong>Under 150ms</strong> = elite (pro gamer). General adults average <strong>250-300ms</strong>.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📝 How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Click or tap the test area</strong>, or press Space or Enter, to begin.</li>
          <li>The area turns <strong>yellow</strong> while you wait. The delay before it turns green is <strong>random, roughly 0.4 to 2 seconds</strong>, and changes every round.</li>
          <li>As soon as it turns <strong>green</strong> and shows &quot;Click Now!&quot;, click as fast as you can. The time in between becomes your score for that round.</li>
          <li>The next round starts right away, and the waiting screen shows your previous time with its rating.</li>
          <li>If you click before the color changes, you will see <strong>&quot;Too Soon!&quot;</strong> and the test resets to round 1.</li>
          <li>After 5 rounds you get your <strong>average, fastest (Min) and slowest (Max)</strong> times plus a per-round list. Use Copy or the share buttons to keep or send your result.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Reaction Time Benchmarks
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Response Time</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Rating</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Typical Group</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">Under 150ms</td><td className="font-medium text-emerald-600 dark:text-emerald-400">Elite</td><td>Pro gamers, athletes</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">150-200ms</td><td className="font-medium text-green-600 dark:text-green-400">Very Fast</td><td>Experienced gamers</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">200-250ms</td><td className="font-medium text-blue-600 dark:text-blue-400">Fast</td><td>Casual gamers</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-mono">250-300ms</td><td className="font-medium text-yellow-600 dark:text-yellow-400">Average</td><td>General adults</td></tr>
              <tr><td className="py-2 px-2 font-mono">Over 300ms</td><td className="font-medium text-orange-600 dark:text-orange-400">Slow</td><td>Room for improvement</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 How to Read Your Results
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          The large number on the result screen is the <strong>average of your 5 rounds</strong>, and the rating label is based on that average.
          It is also worth looking at the <strong>gap between your Min and Max</strong>. A small gap means your focus stayed steady; one unusually slow round usually means a brief lapse in attention or a delayed input.
        </p>
        <p className="text-sm leading-relaxed mb-3">
          This tool labels an average under 250ms as &quot;Very Fast&quot;, under 300ms as &quot;Fast&quot;, under 350ms as &quot;Average&quot; and anything above as &quot;Slow&quot;.
          These bands are a bit more generous than the benchmark table above because a browser test always adds some screen and device delay on top of your actual response.
        </p>
        <p className="text-sm leading-relaxed">
          Treat your score as <strong>an approximate value for fun and self-comparison</strong>. It is not a medical test, a driving fitness check or a neurological assessment, and numbers from other websites or devices are not directly comparable.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🖥️ What Affects Your Score
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          The number you see is not pure nerve-to-muscle speed. It also includes delays from your hardware, software and environment.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Factor</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Effect</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">Refresh rate</td><td className="py-2 px-2">A 60Hz screen draws a new frame about every 16.7ms, a 144Hz screen about every 6.9ms. Lower refresh rates can show the color change slightly later.</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">Display processing</td><td className="py-2 px-2">TV picture enhancement modes and some monitor settings delay the image itself. If your screen has a game mode, turning it on helps.</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">Input device</td><td className="py-2 px-2">Wireless mice, Bluetooth keyboards and touchscreens each register input with different amounts of delay.</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">Browser and system load</td><td className="py-2 px-2">Many open tabs, background apps or battery saver mode can delay screen updates and inflate your times.</td></tr>
              <tr><td className="py-2 px-2 font-medium">Condition and focus</td><td className="py-2 px-2">Fatigue, lack of sleep and distractions can move the same person&apos;s results noticeably from one session to the next.</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Tips to Improve Reaction Time
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Get enough sleep</strong>: Sleep deprivation clearly slows reaction time and makes your attention less reliable</li>
          <li><strong>Moderate caffeine</strong>: A cup or two of coffee can temporarily raise alertness; too much can cause jitters and backfire</li>
          <li><strong>High refresh monitor</strong>: A 144Hz display shows new frames every 6.9ms versus 16.7ms on a standard 60Hz panel, so changes appear sooner</li>
          <li><strong>Regular practice</strong>: Short daily sessions, including aim trainers like Aim Lab or KovaaK&apos;s, help your focus and input timing become more consistent</li>
          <li><strong>Hand warm-up</strong>: A quick wrist and finger stretch before testing can make your first rounds feel less stiff</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎯 Getting a More Reliable Measurement
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Keep the setup the same</strong>: To track progress, use the same device, input method and roughly the same time of day.</li>
          <li><strong>Run several sets</strong>: One set of 5 rounds can be swayed by luck. Do 2-3 sets and compare their averages.</li>
          <li><strong>Do not guess the timing</strong>: The delay is random, so anticipating usually ends in a &quot;Too Soon!&quot; reset. Reacting to the actual color change is faster in the long run.</li>
          <li><strong>Remove distractions</strong>: Mute notifications, close heavy apps and sit squarely in front of the screen to reduce round-to-round variation.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎮 Pro Esports Reaction Times by Game
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Different esports genres demand different reaction profiles. Here is a rough comparison of commonly cited pro-level reaction times across major titles; these are approximate figures, not official statistics:
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Title</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Pro Average</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Reaction Type</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">Valorant / CS2</td><td className="font-mono">140-170ms</td><td>Pure click-timing, peeker&apos;s advantage</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">League of Legends</td><td className="font-mono">160-200ms</td><td>Skill-shot dodging, prediction-heavy</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">Overwatch 2</td><td className="font-mono">150-180ms</td><td>Tracking aim + instant flicks</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2 font-medium">Fighting games (Tekken)</td><td className="font-mono">130-160ms</td><td>Frame-level reactions (1 frame is about 16.7ms at 60fps)</td></tr>
              <tr><td className="py-2 px-2 font-medium">F1 / sim racing</td><td className="font-mono">170-220ms</td><td>Steering correction under sustained focus</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Note: in real matches, prediction and game-sense beat raw reaction time — top pros are not always the fastest, just the most consistent.</p>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Is reaction time genetic or can it be trained?',
            answer: 'Basic neural response speed varies from person to person, but prediction and decision-making speed can be improved through training. Even pro gamers improve their reaction times through consistent practice.',
          },
          {
            question: 'Does reaction time decrease with age?',
            answer: 'Reaction time generally tends to slow gradually with age. Regular exercise, good sleep and staying active can help you keep it in good shape.',
          },
          {
            question: 'Why are my mobile and PC results different?',
            answer: 'Touchscreens and phone displays add different amounts of delay than a mouse and monitor. Touch input is usually registered a little later, so PC results often come out faster.',
          },
          {
            question: 'Why does the wait before green change every round?',
            answer: 'To stop you from memorizing the timing and clicking early. Each round picks a random delay of roughly 0.4 to 2 seconds, so the only way to score well is to react to the color change itself.',
          },
          {
            question: 'What does the share link contain?',
            answer: 'Only your per-round times and average, stored inside the link itself. Anyone who opens it sees the same result screen and can then start their own test.',
          },
        ]}
      />
    </div>
  );
}
