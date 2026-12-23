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
  work: 'Focus Time',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
};

const modeColors: Record<TimerMode, { bg: string; ring: string }> = {
  work: { bg: 'bg-red-50 dark:bg-red-900/20', ring: 'stroke-red-500' },
  shortBreak: { bg: 'bg-green-50 dark:bg-green-900/20', ring: 'stroke-green-500' },
  longBreak: { bg: 'bg-blue-50 dark:bg-blue-900/20', ring: 'stroke-blue-500' },
};

export function PomodoroTimerEn() {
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

  // Play notification
  const playNotification = useCallback(() => {
    try {
      if (!audioRef.current) {
        audioRef.current = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2teleQUALI/Z5OJ2ChMvhuLq6XILGjF+5u/q8woaMYDn8+3wCxozgej07/ELGDKA6PTv8AoXMH/o9O/wChcvfuj07vAKFy595/Pu8AoXLX3n8+7wChct');
      }
      audioRef.current.play().catch(() => {});
    } catch {}
  }, []);

  // Handle timer completion
  const handleTimerComplete = useCallback(() => {
    playNotification();

    if (mode === 'work') {
      const newCount = completedPomodoros + 1;
      setCompletedPomodoros(newCount);

      // Check if long break interval reached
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

  // Timer logic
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
      {/* Time Settings (Top) */}
      <Card variant="bordered" className="p-4">
        <div className="grid grid-cols-4 gap-3">
          <div className="text-center">
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Focus</label>
            <input
              type="number"
              value={settings.workMinutes}
              onChange={(e) => updateSetting('workMinutes', parseInt(e.target.value) || 25)}
              className="w-full px-2 py-2 text-center text-lg font-bold border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
              min={1}
              max={99}
            />
            <span className="text-xs text-gray-400">min</span>
          </div>
          <div className="text-center">
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Short</label>
            <input
              type="number"
              value={settings.shortBreakMinutes}
              onChange={(e) => updateSetting('shortBreakMinutes', parseInt(e.target.value) || 5)}
              className="w-full px-2 py-2 text-center text-lg font-bold border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
              min={1}
              max={99}
            />
            <span className="text-xs text-gray-400">min</span>
          </div>
          <div className="text-center">
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Long</label>
            <input
              type="number"
              value={settings.longBreakMinutes}
              onChange={(e) => updateSetting('longBreakMinutes', parseInt(e.target.value) || 15)}
              className="w-full px-2 py-2 text-center text-lg font-bold border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
              min={1}
              max={99}
            />
            <span className="text-xs text-gray-400">min</span>
          </div>
          <div className="text-center">
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Interval</label>
            <input
              type="number"
              value={settings.longBreakInterval}
              onChange={(e) => updateSetting('longBreakInterval', parseInt(e.target.value) || 4)}
              className="w-full px-2 py-2 text-center text-lg font-bold border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
              min={1}
              max={10}
            />
            <span className="text-xs text-gray-400">cycles</span>
          </div>
        </div>
      </Card>

      {/* Mode Selection */}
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

      {/* Timer */}
      <Card variant="bordered" className={`p-8 ${colors.bg}`}>
        <div className="flex flex-col items-center">
          {/* Circular Progress */}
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

          {/* Control Buttons */}
          <div className="flex gap-3 mt-6">
            <Button onClick={toggleTimer} size="lg" className="w-32">
              {isRunning ? 'Pause' : 'Start'}
            </Button>
            <Button onClick={resetTimer} variant="secondary" size="lg">
              Reset
            </Button>
          </div>
        </div>
      </Card>

      {/* Stats */}
      <Card variant="bordered" className="p-4">
        <div>
          <span className="text-sm text-gray-500">Completed Pomodoros</span>
          <div className="flex items-center gap-2 mt-1">
            {Array.from({ length: Math.min(completedPomodoros, 8) }).map((_, i) => (
              <span key={i} className="text-xl">🍅</span>
            ))}
            {completedPomodoros > 8 && (
              <span className="text-sm text-gray-500">+{completedPomodoros - 8}</span>
            )}
            {completedPomodoros === 0 && <span className="text-gray-400 text-sm">None yet</span>}
          </div>
        </div>
      </Card>

      {/* Description */}
      <div className="text-xs text-gray-400 dark:text-gray-500 space-y-1">
        <p>• Pomodoro Technique: 25 min focus → 5 min break, repeat</p>
        <p>• After 4 cycles, take a long break (15 min)</p>
        <p>• A notification sound plays when timer completes</p>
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
          🍅 What is Pomodoro Timer?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">The Pomodoro Technique alternates 25-minute focus sessions with 5-minute breaks.</strong>{' '}
          Created by <strong>Francesco Cirillo</strong> in the late 1980s—the name comes from his tomato-shaped kitchen timer.
          Customize <strong>focus time, short breaks, and long breaks</strong>, with a <strong>circular progress display</strong> to visualize progress.
          After <strong>4 completed cycles</strong>, it automatically switches to a long break (15 min) for sustainable focus.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Key Point</p>
          <p className="text-blue-800 dark:text-blue-300">Short intervals build a rhythm of <strong>resting before you burn out</strong>, and a fixed end point gives each session a sense of urgency.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ How to Use This Timer
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Set your durations</strong> — Enter the focus, short break, and long break lengths in minutes, plus the interval (how many focus sessions before a long break). The defaults of 25/5/15 minutes and 4 cycles are a good place to start.</li>
          <li><strong>Pick one task</strong> — Before pressing Start, decide exactly what you will work on during this session. Writing it down helps.</li>
          <li><strong>Start the timer</strong> — The circular progress ring fills as time passes and the remaining time is shown in the center. Use Pause for a brief stop, or Reset to restart the current phase from the beginning.</li>
          <li><strong>Take the break</strong> — When time is up, a notification sound plays and the timer switches to the next phase (short or long break). It does not start on its own, so press Start again when you are ready.</li>
          <li><strong>Repeat and track</strong> — Each finished focus session adds a tomato to the counter below. Once you reach the interval you set, the next break is a long one.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          You can also jump to any phase directly with the Focus Time, Short Break, and Long Break buttons.
          If you change a setting mid-session, select the mode again or press Reset to apply the new duration.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Pomodoro Cycle Structure
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Phase</th>
                <th className="text-left py-2 px-2">Default Time</th>
                <th className="text-left py-2 px-2">Purpose</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Focus Time</td><td>25 min</td><td>Deep work on single task</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Short Break</td><td>5 min</td><td>Brain recharge, stretching</td></tr>
              <tr><td className="py-2 px-2 font-medium">Long Break</td><td>15 min</td><td>Full recovery after 4 cycles</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📜 Origin and Core Idea
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Pomodoro is the Italian word for tomato. In the late 1980s, Francesco Cirillo was a university student struggling to concentrate on his studies.
          He challenged himself to focus on a single task for just a few minutes at a time, using a tomato-shaped kitchen timer to keep himself honest.
          He refined the approach over the following years and later shared it through a book and workshops. That is why a single focus session is still called
          &quot;one pomodoro&quot;.
        </p>
        <p className="text-sm leading-relaxed">
          The original method is simple: choose a task, set the timer, work on that task alone until it rings, take a short break, and after four pomodoros take
          a longer break of roughly 15 to 30 minutes. The real point is to turn time from something you race against into <strong>small units you can count</strong>.
          Another part of the method is how it handles stray thoughts: if an unrelated to-do pops into your head, you jot it down and deal with it later instead of
          switching tasks on the spot.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧠 Why 25 Minutes?
        </h2>
        <p className="text-sm leading-relaxed">
          There is nothing scientifically special about 25 minutes. It is simply the length Cirillo settled on with his kitchen timer. What matters is having a
          <strong> short block with a visible end</strong>. &quot;Just work on this for 25 minutes&quot; is far easier to begin than &quot;finish the whole project
          today&quot;, and a fixed end point keeps a task from stretching out indefinitely. Because breaks are part of the plan, you can rest without guilt, and
          because each session is countable, you get a concrete picture of how much focused work you actually did in a day.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Tips for Maximum Effectiveness
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Single task</strong>: Work on only one task during focus time</li>
          <li><strong>Block distractions</strong>: Disable notifications, enable focus mode</li>
          <li><strong>Honor breaks</strong>: Look away from screens during short breaks</li>
          <li><strong>Track progress</strong>: Monitor completed pomodoros to gauge productivity</li>
          <li><strong>Split big tasks</strong>: If something will take more than four pomodoros, break it into smaller steps with a clear goal for each session</li>
          <li><strong>Batch small tasks</strong>: Group quick items like replying to emails or checking messages into a single pomodoro</li>
          <li><strong>Park new ideas</strong>: Keep a notepad nearby and write down anything that pops up so you can return to it during a break</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔄 Popular Variations
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Since every duration and the long break interval can be edited, you can run any of the variations below with this timer.
          No single combination is best for everyone, so try one for a few days and keep whatever fits your work.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Style</th>
                <th className="text-left py-2 px-2">Focus / Break</th>
                <th className="text-left py-2 px-2">Good For</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Warm-up</td><td>15 / 3 min</td><td>Days when starting is hard or focus keeps slipping</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Classic</td><td>25 / 5 min</td><td>Studying, paperwork, and most everyday tasks</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Extended</td><td>50 / 10 min</td><td>Coding, writing, and work that takes time to get into</td></tr>
              <tr><td className="py-2 px-2 font-medium">Block</td><td>90 / 20 min</td><td>A few large focus blocks per day</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          With longer sessions it usually makes sense to lower the long break interval, for example to 2 or 3 cycles when using 50/10.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ When Pomodoro May Not Fit
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Interrupt-driven roles</strong> — Customer support or live monitoring rarely allows a fixed block. Use pomodoros only in the gaps between requests.</li>
          <li><strong>Meeting-heavy days</strong> — If your calendar is already chopped into short slots, fitting in one or two pomodoros where you can is enough.</li>
          <li><strong>Deep flow</strong> — Sometimes the alarm costs more than it saves. If you regularly lose momentum at the bell, set a longer focus duration.</li>
          <li><strong>Timer anxiety</strong> — If watching the countdown makes you tense, try the warm-up style or another way of managing your time altogether.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'What if I get interrupted during a pomodoro?',
            answer: 'For short interruptions (under 2 min), continue your session. For longer interruptions, void the pomodoro and restart fresh.',
          },
          {
            question: 'How many pomodoros per day is ideal?',
            answer: 'There is no fixed number; it depends heavily on your type of work and how many meetings you have. Aim for around 4 at first, then use your completed count to find a pace that is sustainable for you.',
          },
          {
            question: 'I cannot hear the notification sound. What should I check?',
            answer: 'Check your device volume and silent mode, and make sure the browser tab is not muted. The sound plays in the same tab where you pressed Start.',
          },
          {
            question: 'Does the timer keep running if I switch tabs or refresh?',
            answer: 'It keeps running while you use other tabs or windows, although some browsers slow down background tabs to save power, which can delay the countdown. Closing or refreshing the tab resets your settings and completed count, so keep the tab open.',
          },
        ]}
      />
    </div>
  );
}
