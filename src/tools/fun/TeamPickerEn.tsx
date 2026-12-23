'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ResultShareButtonsEn } from '@/components/share/ResultShareButtonsEn';
import { FaqSection } from '@/components/ui/FaqItem';
import { encodeShareData, decodeShareData } from '@/lib/utils/share-encoding';
import { toPng } from 'html-to-image';

interface Team {
  name: string;
  members: string[];
}

type ViewMode = 'instant' | 'animated';
type AnimSpeed = 'fast' | 'slow';

// Seeded PRNG (mulberry32)
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Seeded shuffle (Fisher-Yates)
function seededShuffle<T>(arr: T[], rng: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Deterministic team division from seed + inputs
function divideWithSeed(members: string[], teamCount: number, seed: number): Team[] {
  const rng = mulberry32(seed);
  const shuffled = seededShuffle(members, rng);
  const teams: Team[] = Array.from({ length: teamCount }, (_, i) => ({
    name: `Team ${i + 1}`,
    members: [],
  }));
  const assignments = shuffled.map((name, idx) => ({ name, teamIdx: idx % teamCount }));
  const shuffledAssignments = seededShuffle(assignments, rng);
  shuffledAssignments.forEach(({ name, teamIdx }) => {
    teams[teamIdx].members.push(name);
  });
  return teams;
}

const STORAGE_KEY = 'team-picker-names-en';

export function TeamPickerEn() {
  const [namesInput, setNamesInput] = useState('');
  const [teamCount, setTeamCount] = useState(2);
  const [names, setNames] = useState<string[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Animation mode state
  const [viewMode, setViewMode] = useState<ViewMode>('animated');
  const [animSpeed, setAnimSpeed] = useState<AnimSpeed>('fast');
  const [isAnimating, setIsAnimating] = useState(false);
  const [animatedTeams, setAnimatedTeams] = useState<Team[]>([]);
  const [currentAssigning, setCurrentAssigning] = useState<{ name: string; teamIdx: number } | null>(null);
  const [assignedCount, setAssignedCount] = useState(0);
  const [totalToAssign, setTotalToAssign] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [currentSeed, setCurrentSeed] = useState<number | null>(null);
  const animTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const allTeamsRef = useRef<HTMLDivElement>(null);
  const restoredFromShare = useRef(false);

  // Load from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setNamesInput(saved);
    }
  }, []);

  // Parse input + save to localStorage
  useEffect(() => {
    const parsed = namesInput
      .split(/[,\n]/)
      .map((s) => s.trim())
      .filter(Boolean);
    setNames(parsed);
    if (restoredFromShare.current) {
      restoredFromShare.current = false;
    } else {
      setTeams([]);
    }
    setError(null);

    if (typeof window !== 'undefined' && namesInput.trim()) {
      localStorage.setItem(STORAGE_KEY, namesInput);
    }
  }, [namesInput]);

  // Clear animation timer
  const clearAnimTimer = useCallback(() => {
    if (animTimerRef.current) {
      clearTimeout(animTimerRef.current);
      animTimerRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => clearAnimTimer();
  }, [clearAnimTimer]);

  // Divide teams (with optional seed for replay)
  const divideTeams = (forceSeed?: number) => {
    if (names.length < 2) {
      setError('Please enter at least 2 names');
      return;
    }
    if (teamCount < 2) {
      setError('Please select at least 2 teams');
      return;
    }
    if (teamCount > names.length) {
      setError('Team count exceeds number of participants');
      return;
    }

    setError(null);
    clearAnimTimer();
    setTeams([]);
    setCurrentAssigning(null);

    const seed = forceSeed ?? Date.now();
    setCurrentSeed(seed);

    // Use seeded RNG for deterministic results
    const rng = mulberry32(seed);
    const shuffled = seededShuffle([...names], rng);

    const newTeams: Team[] = [];
    for (let i = 0; i < teamCount; i++) {
      newTeams.push({
        name: `Team ${i + 1}`,
        members: [],
      });
    }

    const assignments: Array<{ name: string; teamIdx: number }> = shuffled.map((name, idx) => ({
      name,
      teamIdx: idx % teamCount,
    }));
    const shuffledAssignments = seededShuffle(assignments, rng);

    if (viewMode === 'instant') {
      setIsLoading(true);
      setTimeout(() => {
        shuffledAssignments.forEach(({ name, teamIdx }) => {
          newTeams[teamIdx].members.push(name);
        });
        setTeams(newTeams);
        setIsLoading(false);
      }, 800);
    } else {
      setIsAnimating(true);
      setAnimatedTeams(newTeams);
      setAssignedCount(0);
      setTotalToAssign(shuffledAssignments.length);

      const delay = animSpeed === 'fast' ? 800 : 1800;

      const assignNext = (idx: number, currentTeams: Team[]) => {
        if (idx >= shuffledAssignments.length) {
          setCurrentAssigning(null);
          setIsAnimating(false);
          setTeams(currentTeams);
          setAnimatedTeams([]);
          return;
        }

        const name: string = shuffledAssignments[idx].name;
        const teamIdx: number = shuffledAssignments[idx].teamIdx;

        setCurrentAssigning({ name, teamIdx });

        animTimerRef.current = setTimeout(() => {
          const updated: Team[] = currentTeams.map((team, i) =>
            i === teamIdx
              ? { ...team, members: [...team.members, name] }
              : team
          );
          setAnimatedTeams(updated);
          setCurrentAssigning(null);
          setAssignedCount(idx + 1);

          animTimerRef.current = setTimeout(() => {
            assignNext(idx + 1, updated);
          }, delay * 0.3);
        }, delay * 0.7);
      };

      animTimerRef.current = setTimeout(() => {
        assignNext(0, newTeams);
      }, 500);
    }
  };

  // Skip animation (same seed -> same result)
  const skipAnimation = () => {
    clearAnimTimer();
    setCurrentAssigning(null);
    setIsAnimating(false);

    if (currentSeed !== null) {
      const result = divideWithSeed(names, teamCount, currentSeed);
      setTeams(result);
    }
    setAnimatedTeams([]);
  };

  const updateTeamName = (idx: number, newName: string) => {
    setTeams((prev) =>
      prev.map((team, i) => (i === idx ? { ...team, name: newName } : team))
    );
  };

  const reshuffleTeams = () => {
    if (names.length >= 2 && teamCount >= 2) {
      divideTeams();
    }
  };

  const reset = () => {
    setNamesInput('');
    setTeamCount(2);
    setNames([]);
    setTeams([]);
    setError(null);
  };

  // Share URL (seed-based for reproducibility)
  const getShareUrl = () => {
    if (teams.length === 0 || currentSeed === null) return '';
    const data = { s: currentSeed, m: names, t: teamCount };
    const encoded = encodeShareData(data);
    return `${window.location.origin}${window.location.pathname}#share=${encoded}`;
  };

  const saveAllAsImage = async () => {
    const el = allTeamsRef.current;
    if (!el) return;
    try {
      const dataUrl = await toPng(el, {
        backgroundColor: '#ffffff',
        pixelRatio: 2,
        style: { padding: '20px', borderRadius: '12px' },
      });
      const link = document.createElement('a');
      link.download = 'team-picker-result.png';
      link.href = dataUrl;
      link.click();
    } catch {
      // ignore
    }
  };

  const saveAllAsVideo = async () => {
    if (teams.length === 0) return;
    setIsRecording(true);

    try {
      const dpr = 2;
      const font = '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      const bgColors = ['#dbeafe', '#fee2e2', '#dcfce7', '#fef9c3', '#f3e8ff', '#fce7f3', '#e0e7ff', '#cffafe'];

      const cols = Math.min(2, teams.length);
      const cardW = 320;
      const cardGap = 16;
      const pad = 24;
      const cw = pad * 2 + cols * cardW + (cols - 1) * cardGap;

      const tmpCanvas = document.createElement('canvas');
      const tmpCtx = tmpCanvas.getContext('2d')!;
      tmpCtx.font = `13px ${font}`;

      const cardHeights = teams.map((team) => {
        let rows = 1;
        let mx = 0;
        team.members.forEach((member) => {
          const tw = tmpCtx.measureText(member).width + 24;
          if (mx + tw > cardW - 32) { mx = 0; rows++; }
          mx += tw + 6;
        });
        return 52 + rows * 34 + 16;
      });

      const gridRows = Math.ceil(teams.length / cols);
      let ch = pad + 36;
      for (let r = 0; r < gridRows; r++) {
        const indices = Array.from({ length: cols }, (_, c) => r * cols + c).filter((i) => i < teams.length);
        ch += Math.max(...indices.map((i) => cardHeights[i])) + cardGap;
      }
      ch += pad;

      const canvas = document.createElement('canvas');
      canvas.width = cw * dpr;
      canvas.height = ch * dpr;
      const ctx = canvas.getContext('2d')!;
      ctx.scale(dpr, dpr);

      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported('video/webm; codecs=vp9')
        ? 'video/webm; codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };

      const downloadPromise = new Promise<void>((resolve) => {
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'team-picker-result.webm';
          a.click();
          URL.revokeObjectURL(url);
          resolve();
        };
      });

      const drawRoundRect = (x: number, y: number, rw: number, rh: number, r: number) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + rw - r, y);
        ctx.quadraticCurveTo(x + rw, y, x + rw, y + r);
        ctx.lineTo(x + rw, y + rh - r);
        ctx.quadraticCurveTo(x + rw, y + rh, x + rw - r, y + rh);
        ctx.lineTo(x + r, y + rh);
        ctx.quadraticCurveTo(x, y + rh, x, y + rh - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
      };

      const showCounts = teams.map(() => 0);

      const drawFrame = () => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, cw, ch);

        ctx.fillStyle = '#111827';
        ctx.font = `bold 18px ${font}`;
        ctx.fillText('Team Picker Results', pad, pad + 22);

        let y = pad + 40;
        for (let r = 0; r < gridRows; r++) {
          const rowIndices = Array.from({ length: cols }, (_, c) => r * cols + c).filter((i) => i < teams.length);
          const maxH = Math.max(...rowIndices.map((i) => cardHeights[i]));

          rowIndices.forEach((tIdx, colIdx) => {
            const x = pad + colIdx * (cardW + cardGap);
            const team = teams[tIdx];
            const bg = bgColors[tIdx % bgColors.length];

            drawRoundRect(x, y, cardW, cardHeights[tIdx], 10);
            ctx.fillStyle = bg;
            ctx.fill();
            ctx.strokeStyle = '#d1d5db';
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.fillStyle = '#111827';
            ctx.font = `bold 16px ${font}`;
            ctx.fillText(team.name, x + 16, y + 28);

            ctx.fillStyle = '#6b7280';
            ctx.font = `13px ${font}`;
            const nameW = ctx.measureText(team.name).width;
            ctx.fillText(`(${team.members.length})`, x + 16 + nameW + 8, y + 28);

            let mx = x + 16;
            let my = y + 44;
            ctx.font = `13px ${font}`;
            const visible = team.members.slice(0, showCounts[tIdx]);
            visible.forEach((member) => {
              const tw = ctx.measureText(member).width + 24;
              if (mx + tw > x + cardW - 16) { mx = x + 16; my += 34; }
              drawRoundRect(mx, my, tw, 26, 13);
              ctx.fillStyle = '#ffffff';
              ctx.fill();
              ctx.strokeStyle = '#e5e7eb';
              ctx.lineWidth = 1;
              ctx.stroke();
              ctx.fillStyle = '#374151';
              ctx.fillText(member, mx + 12, my + 18);
              mx += tw + 6;
            });
          });

          y += maxH + cardGap;
        }
      };

      const steps: Array<{ teamIdx: number; count: number }> = [];
      for (let t = 0; t < teams.length; t++) {
        for (let m = 1; m <= teams[t].members.length; m++) {
          steps.push({ teamIdx: t, count: m });
        }
      }

      recorder.start();
      drawFrame();
      await new Promise((r) => setTimeout(r, 500));

      for (const step of steps) {
        showCounts[step.teamIdx] = step.count;
        drawFrame();
        await new Promise((r) => setTimeout(r, 400));
      }

      await new Promise((r) => setTimeout(r, 1000));
      recorder.stop();
      await downloadPromise;
    } catch {
      // ignore
    } finally {
      setIsRecording(false);
    }
  };

  // Restore from share URL (seed-based replay)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (hash.startsWith('#share=')) {
      try {
        const parsed = decodeShareData(hash.slice(7));

        // New seed-based format: { s: seed, m: members[], t: teamCount }
        if (parsed.s != null && Array.isArray(parsed.m) && parsed.t) {
          restoredFromShare.current = true;
          const members: string[] = parsed.m;
          const tc: number = parsed.t;
          const seed: number = parsed.s;
          setNamesInput(members.join(', '));
          setTeamCount(tc);
          setCurrentSeed(seed);
          const result = divideWithSeed(members, tc, seed);
          setTeams(result);
          window.history.replaceState(null, '', window.location.pathname);
        }
        // Legacy format: { teams: [...] }
        else if (parsed.teams && Array.isArray(parsed.teams)) {
          restoredFromShare.current = true;
          const allMembers = parsed.teams.flatMap((t: Team) => t.members);
          setNamesInput(allMembers.join(', '));
          setTeams(parsed.teams);
          setTeamCount(parsed.teams.length);
          window.history.replaceState(null, '', window.location.pathname);
        }
      } catch {
        // ignore
      }
    }
  }, []);

  const teamColors = [
    'bg-blue-100 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700',
    'bg-red-100 dark:bg-red-900/30 border-red-300 dark:border-red-700',
    'bg-green-100 dark:bg-green-900/30 border-green-300 dark:border-green-700',
    'bg-yellow-100 dark:bg-yellow-900/30 border-yellow-300 dark:border-yellow-700',
    'bg-purple-100 dark:bg-purple-900/30 border-purple-300 dark:border-purple-700',
    'bg-pink-100 dark:bg-pink-900/30 border-pink-300 dark:border-pink-700',
    'bg-indigo-100 dark:bg-indigo-900/30 border-indigo-300 dark:border-indigo-700',
    'bg-cyan-100 dark:bg-cyan-900/30 border-cyan-300 dark:border-cyan-700',
  ];

  const teamBadgeColors = [
    '#dbeafe', '#fee2e2', '#dcfce7', '#fef9c3',
    '#f3e8ff', '#fce7f3', '#e0e7ff', '#cffafe',
  ];

  return (
    <div className="space-y-2">
      <Card variant="bordered" className="p-4 space-y-4">
        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
            Participant Names (separated by comma or newline)
          </label>
          <textarea
            value={namesInput}
            onChange={(e) => setNamesInput(e.target.value)}
            placeholder="John, Jane, Bob&#10;or one name per line"
            className="w-full h-32 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                       bg-white dark:bg-gray-800 text-gray-900 dark:text-white
                       focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
          {names.length > 0 && (
            <p className="text-xs text-gray-500 mt-1">
              {names.length} participants entered
            </p>
          )}
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
            Number of Teams
          </label>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setTeamCount((prev) => Math.max(2, prev - 1))}
              disabled={teamCount <= 2}
            >
              -
            </Button>
            <Input
              type="number"
              value={teamCount}
              onChange={(e) => setTeamCount(Math.max(2, Math.min(8, parseInt(e.target.value) || 2)))}
              className="w-20 text-center"
              min={2}
              max={8}
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setTeamCount((prev) => Math.min(8, prev + 1))}
              disabled={teamCount >= 8}
            >
              +
            </Button>
            <span className="text-sm text-gray-500">teams</span>
          </div>
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        {/* View mode selection */}
        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
            View Mode
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setViewMode('instant')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors
                ${viewMode === 'instant'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
            >
              Instant
            </button>
            <button
              type="button"
              onClick={() => setViewMode('animated')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors
                ${viewMode === 'animated'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
            >
              One by One
            </button>
          </div>
          {viewMode === 'animated' && (
            <div className="flex gap-2 mt-2">
              <button
                type="button"
                onClick={() => setAnimSpeed('fast')}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors
                  ${animSpeed === 'fast'
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
              >
                Fast
              </button>
              <button
                type="button"
                onClick={() => setAnimSpeed('slow')}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors
                  ${animSpeed === 'slow'
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
              >
                Slow
              </button>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <Button onClick={() => divideTeams()} disabled={isLoading || isAnimating}>
            {isLoading || isAnimating ? 'Dividing...' : 'Divide Teams'}
          </Button>
          {isAnimating && (
            <Button variant="secondary" onClick={skipAnimation}>
              Skip
            </Button>
          )}
          {!isAnimating && teams.length > 0 && (
            <Button variant="secondary" onClick={reshuffleTeams} disabled={isLoading}>
              Reshuffle
            </Button>
          )}
          <Button variant="ghost" onClick={reset} disabled={isAnimating}>
            Reset
          </Button>
        </div>
      </Card>

      {/* Loading animation (instant mode) */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-200 dark:border-blue-800 rounded-full"></div>
            <div className="absolute top-0 left-0 w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="mt-4 text-gray-600 dark:text-gray-400 animate-pulse">
            Dividing teams...
          </p>
        </div>
      )}

      {/* One-by-one animation */}
      {isAnimating && animatedTeams.length > 0 && (
        <div className="space-y-4">
          {/* Progress */}
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-2">
              <div className="w-full max-w-xs bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${totalToAssign > 0 ? (assignedCount / totalToAssign) * 100 : 0}%` }}
                />
              </div>
              <span className="text-xs text-gray-500 whitespace-nowrap">
                {assignedCount}/{totalToAssign}
              </span>
            </div>
            <div className="h-10 flex items-center justify-center">
              {currentAssigning ? (
                <div className="flex items-center justify-center gap-2 animate-bounce">
                  <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                    {currentAssigning.name}
                  </span>
                  <span className="text-gray-400">&rarr;</span>
                  <span
                    className="text-sm font-medium px-2 py-0.5 rounded"
                    style={{
                      backgroundColor: teamBadgeColors[currentAssigning.teamIdx % teamBadgeColors.length],
                    }}
                  >
                    {animatedTeams[currentAssigning.teamIdx]?.name}
                  </span>
                </div>
              ) : (
                <span className="text-sm text-gray-400 animate-pulse">...</span>
              )}
            </div>
          </div>

          {/* Team cards (during animation) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {animatedTeams.map((team, idx) => (
              <Card
                key={idx}
                variant="bordered"
                className={`p-4 border-2 transition-all duration-300 ${teamColors[idx % teamColors.length]}
                  ${currentAssigning?.teamIdx === idx ? 'ring-2 ring-blue-500 scale-[1.02]' : ''}`}
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="font-bold text-lg">{team.name}</span>
                  <span className="text-sm text-gray-500">({team.members.length})</span>
                </div>
                <div className="flex flex-wrap gap-2 min-h-[2rem]">
                  {team.members.map((member, mIdx) => (
                    <span
                      key={mIdx}
                      className={`px-3 py-1 bg-white dark:bg-gray-800 rounded-full text-sm
                                 border border-gray-200 dark:border-gray-700
                                 ${mIdx === team.members.length - 1 ? 'animate-fade-in' : ''}`}
                    >
                      {member}
                    </span>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Final results */}
      {!isLoading && !isAnimating && teams.length > 0 && (
        <div className="space-y-4">
          <div ref={allTeamsRef} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teams.map((team, idx) => (
              <Card
                key={idx}
                variant="bordered"
                className={`p-4 border-2 ${teamColors[idx % teamColors.length]}`}
              >
                <div className="flex items-center gap-2 mb-3">
                  <input
                    type="text"
                    value={team.name}
                    onChange={(e) => updateTeamName(idx, e.target.value)}
                    className="font-bold text-lg bg-transparent border-b border-transparent
                               hover:border-gray-300 dark:hover:border-gray-600
                               focus:border-blue-500 focus:outline-none transition-colors"
                  />
                  <span className="text-sm text-gray-500">({team.members.length})</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {team.members.map((member, mIdx) => (
                    <span
                      key={mIdx}
                      className="px-3 py-1 bg-white dark:bg-gray-800 rounded-full text-sm
                                 border border-gray-200 dark:border-gray-700"
                    >
                      {member}
                    </span>
                  ))}
                </div>
              </Card>
            ))}
          </div>

          {/* Save all */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={saveAllAsImage}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              Save Image
            </button>
            <button
              type="button"
              onClick={saveAllAsVideo}
              disabled={isRecording}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
            >
              {isRecording ? (
                <svg className="animate-spin" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
              )}
              {isRecording ? 'Recording...' : 'Save Video'}
            </button>
          </div>

          <Card variant="bordered" className="p-4">
            <p className="text-sm font-medium mb-3">Share Results</p>
            <ResultShareButtonsEn
              url={getShareUrl()}
              title={`Team Picker Results: ${teams.length} teams`}
              description={teams.map((t) => `${t.name}: ${t.members.join(', ')}`).join(' | ')}
            />
          </Card>
        </div>
      )}

      <div className="text-xs text-gray-400 dark:text-gray-500 space-y-1">
        <p>• Separate names with commas (,) or newlines</p>
        <p>• Click team names in results to rename them</p>
        <p>• Click Reshuffle to create new combinations</p>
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
          What is Team Picker?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Team Picker randomly divides participants into your desired number of teams.</strong>{' '}
          Choose <strong>2 to 8 teams</strong> — members are distributed evenly via <strong>round-robin</strong>, even when numbers do not split equally.
          All participants are shuffled randomly before assignment, ensuring <strong>fair team formation</strong>.
          Perfect for sports matches, project groups, board games, workshops, and more.
        </p>

        <div className="mt-4 rounded-lg bg-violet-50 dark:bg-violet-950/30 border border-violet-100 dark:border-violet-900 p-4 text-sm">
          <p className="font-semibold text-violet-900 dark:text-violet-200 mb-1">🎲 Even Distribution</p>
          <p className="text-violet-800 dark:text-violet-300">
            <strong>7 people into 3 teams</strong> → 3, 2, 2. Round-robin guarantees <strong>at most 1-person difference</strong>.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside text-gray-600 dark:text-gray-400">
          <li><strong>Enter the names</strong> — separate them with commas or put one name per line. Extra spaces and blank lines are ignored, and the number of recognized participants appears below the box.</li>
          <li><strong>Pick the number of teams</strong> — use the +/- buttons or type a number from 2 to 8. If you ask for more teams than there are people, the tool shows a message instead of running.</li>
          <li><strong>Choose a view mode</strong> — &quot;Instant&quot; shows the final teams at once, while &quot;One by One&quot; reveals each person and their team in turn, at a Fast or Slow pace.</li>
          <li><strong>Click Divide Teams</strong> — during a One by One reveal you can press Skip to jump straight to the same final result.</li>
          <li><strong>Finish up</strong> — rename teams by clicking their titles, then save the result as a PNG image or WebM video, or send it with a share link.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          Use Cases
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-3 font-semibold">Situation</th>
                <th className="text-left py-2 px-3 font-semibold">Teams</th>
                <th className="text-left py-2 px-3 font-semibold">Purpose</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 dark:text-gray-400">
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 px-3">Sports</td>
                <td className="py-2 px-3">2 teams</td>
                <td className="py-2 px-3">Soccer, basketball, doubles matches</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 px-3">Class/Workshop</td>
                <td className="py-2 px-3">3-5 teams</td>
                <td className="py-2 px-3">Group discussions, project teams</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 px-3">Board Games</td>
                <td className="py-2 px-3">2-4 teams</td>
                <td className="py-2 px-3">Team battles, cooperative games</td>
              </tr>
              <tr>
                <td className="py-2 px-3">Events</td>
                <td className="py-2 px-3">Varies</td>
                <td className="py-2 px-3">Table assignments, party games</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="mt-4 space-y-3 text-sm leading-relaxed">
          <p>
            <strong className="text-gray-900 dark:text-white">Classroom group projects</strong> — paste the class roster one name per line and set the number of groups.
            Random assignment keeps close friends from always clustering together, and running One by One on the classroom screen lets students watch the draw happen, which tends to cut down on complaints.
            Rename the teams to &quot;Group A&quot; or to the project topic, then save an image to post with the assignment.
          </p>
          <p>
            <strong className="text-gray-900 dark:text-white">Company workshops and training</strong> — mix people from different departments into breakout groups.
            Because the participant list stays saved in your browser, you can reshuffle the same roster for the morning and afternoon sessions to get fresh combinations.
          </p>
          <p>
            <strong className="text-gray-900 dark:text-white">Pickup sports</strong> — for five-a-side soccer or a basketball run, keep the team count at 2.
            If you want new sides halfway through, one Reshuffle gives you a new split, and the share link lets everyone in the group chat check which side they are on.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          When the Numbers Do Not Divide Evenly
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          The tool first shuffles the full list, then deals people out like cards: Team 1, Team 2, Team 3, and back to Team 1.
          Leftover people therefore go to the <strong>lowest-numbered teams first</strong>, and no team is ever more than one person bigger than another.
          Which people land on which team is random every time, but the team sizes depend only on the head count and the number of teams.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-3 font-semibold">People</th>
                <th className="text-left py-2 px-3 font-semibold">2 teams</th>
                <th className="text-left py-2 px-3 font-semibold">3 teams</th>
                <th className="text-left py-2 px-3 font-semibold">4 teams</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 dark:text-gray-400 font-mono">
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1.5 px-3">7</td><td>4·3</td><td>3·2·2</td><td>2·2·2·1</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1.5 px-3">10</td><td>5·5</td><td>4·3·3</td><td>3·3·2·2</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-1.5 px-3">13</td><td>7·6</td><td>5·4·4</td><td>4·3·3·3</td></tr>
              <tr><td className="py-1.5 px-3">20</td><td>10·10</td><td>7·7·6</td><td>5·5·5·5</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          If the split looks awkward, try a different team count. Thirteen people in 4 teams gives 4·3·3·3, which is fairly even,
          while 5 teams gives 3·3·3·2·2 with more variation.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          Tips for Fair Teams
        </h2>
        <ul className="text-sm space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li><strong>Uneven skill levels</strong> — the tool does not know who is good at what. For competitive games, run the strongest players and the rest as two separate draws with the same team count, then combine the matching teams.</li>
          <li><strong>Agree on reshuffles in advance</strong> — rerolling until one person likes the result undermines trust. Decide beforehand whether one reshuffle is allowed.</li>
          <li><strong>Finalize the roster first</strong> — if someone joins after the draw, it is cleaner to rerun the whole thing than to squeeze them in by hand.</li>
          <li><strong>Draw in public</strong> — a One by One reveal on a shared screen is easier to accept than a result one person generated privately.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          Tips
        </h2>
        <ul className="text-sm space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li><strong>Comma or newline</strong> separated names — a column copied from a spreadsheet works as is</li>
          <li><strong>Click team names</strong> to customize them</li>
          <li><strong>Auto-saved</strong> — participant lists persist on next visit</li>
          <li><strong>Save Image / Save Video</strong> — download all teams as a PNG, or as a WebM clip where members fill in one at a time (video needs a browser that supports recording)</li>
          <li><strong>Share feature</strong> sends team assignments</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Will people who open my share link see the same teams?',
            answer: 'Yes. The link stores the participant list, the team count, and the random seed used for that draw, so the same teams are rebuilt on their screen. Custom team names are not included, so they appear as Team 1, Team 2, and so on.',
          },
          {
            question: 'Are the names sent to a server?',
            answer: 'No. The draw runs entirely in your browser, and the list is kept in local browser storage so it is there on your next visit. Keep in mind that a share link contains the names, so anyone you send it to can read them.',
          },
          {
            question: 'What if two people have the same name?',
            answer: 'Duplicate names are not removed; each entry counts as a separate person. To avoid confusion in the results, add an initial or a note, such as "Alex K" and "Alex M".',
          },
          {
            question: 'Does pressing Skip change the result?',
            answer: 'No. The teams are decided the moment you click Divide Teams. The One by One mode only reveals that result step by step, and Skip jumps to the same final teams.',
          },
          {
            question: 'How many people can I add?',
            answer: 'There is no practical limit on participants, so groups of several dozen work fine. You can choose 2 to 8 teams, and you need at least 2 names and at least as many people as teams.',
          },
        ]}
      />
    </div>
  );
}
