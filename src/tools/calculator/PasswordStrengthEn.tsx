'use client';

import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';

interface StrengthResult {
  score: number;
  level: 'very-weak' | 'weak' | 'fair' | 'strong' | 'very-strong';
  label: string;
  color: string;
  tips: string[];
}

function analyzePassword(password: string): StrengthResult {
  if (!password) {
    return { score: 0, level: 'very-weak', label: 'Waiting', color: 'gray', tips: [] };
  }

  let score = 0;
  const tips: string[] = [];

  // Length score (max 30)
  if (password.length >= 16) score += 30;
  else if (password.length >= 12) score += 25;
  else if (password.length >= 8) score += 15;
  else if (password.length >= 6) score += 10;
  else {
    score += 5;
    tips.push('Use at least 8 characters');
  }

  // Lowercase (10)
  if (/[a-z]/.test(password)) score += 10;
  else tips.push('Add lowercase letters');

  // Uppercase (10)
  if (/[A-Z]/.test(password)) score += 10;
  else tips.push('Add uppercase letters');

  // Digits (15)
  if (/\d/.test(password)) score += 15;
  else tips.push('Add numbers');

  // Special chars (20)
  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score += 20;
  else tips.push('Add special characters (!@#$%...)');

  // Variety bonus (15)
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
  const variety = [hasLower, hasUpper, hasDigit, hasSpecial].filter(Boolean).length;
  if (variety === 4) score += 15;
  else if (variety === 3) score += 10;

  // Repeated chars penalty
  if (/(.)\1{2,}/.test(password)) {
    score -= 10;
    tips.push('Avoid repeating same character 3+ times');
  }

  // Common patterns penalty
  const commonPatterns = ['123', 'abc', 'qwerty', 'password', 'admin', '1234'];
  const lowerPw = password.toLowerCase();
  for (const pattern of commonPatterns) {
    if (lowerPw.includes(pattern)) {
      score -= 15;
      tips.push('Avoid common patterns (123, abc, qwerty)');
      break;
    }
  }

  score = Math.max(0, Math.min(100, score));

  let level: StrengthResult['level'];
  let label: string;
  let color: string;

  if (score >= 80) {
    level = 'very-strong';
    label = 'Very Strong';
    color = 'green';
  } else if (score >= 60) {
    level = 'strong';
    label = 'Strong';
    color = 'blue';
  } else if (score >= 40) {
    level = 'fair';
    label = 'Fair';
    color = 'yellow';
  } else if (score >= 20) {
    level = 'weak';
    label = 'Weak';
    color = 'orange';
  } else {
    level = 'very-weak';
    label = 'Very Weak';
    color = 'red';
  }

  return { score, level, label, color, tips: tips.slice(0, 3) };
}

export function PasswordStrengthEn() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const result = useMemo(() => analyzePassword(password), [password]);

  const colorClasses: Record<string, { bar: string; text: string; bg: string }> = {
    gray: { bar: 'bg-gray-300', text: 'text-gray-500', bg: 'bg-gray-50 dark:bg-gray-800' },
    red: { bar: 'bg-red-500', text: 'text-red-600', bg: 'bg-red-50 dark:bg-red-900/20' },
    orange: { bar: 'bg-orange-500', text: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-900/20' },
    yellow: { bar: 'bg-yellow-500', text: 'text-yellow-600', bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
    blue: { bar: 'bg-blue-500', text: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    green: { bar: 'bg-green-500', text: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
  };

  const colors = colorClasses[result.color];

  return (
    <div className="space-y-4">
      {/* Password Input */}
      <Card variant="bordered" className="p-4">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Enter Password
        </label>
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Type your password"
            className="w-full px-4 py-3 pr-12 text-lg border rounded-lg bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            autoComplete="off"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            {showPassword ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            )}
          </button>
        </div>
      </Card>

      {/* Strength Display */}
      <Card variant="bordered" className={`p-4 ${colors.bg}`}>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Password Strength</span>
          <span className={`text-lg font-bold ${colors.text}`}>{result.label}</span>
        </div>

        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className={`h-full ${colors.bar} transition-all duration-300 ease-out`}
            style={{ width: `${result.score}%` }}
          />
        </div>

        <div className="mt-2 text-right">
          <span className={`text-sm font-medium ${colors.text}`}>{result.score} / 100</span>
        </div>
      </Card>

      {/* Analysis */}
      {password && (
        <Card variant="bordered" className="p-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Analysis</h3>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2">
              <span className={password.length >= 8 ? 'text-green-500' : 'text-red-500'}>
                {password.length >= 8 ? '✓' : '✗'}
              </span>
              <span className="text-gray-600 dark:text-gray-400">8+ characters</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={/[a-z]/.test(password) ? 'text-green-500' : 'text-red-500'}>
                {/[a-z]/.test(password) ? '✓' : '✗'}
              </span>
              <span className="text-gray-600 dark:text-gray-400">Lowercase</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={/[A-Z]/.test(password) ? 'text-green-500' : 'text-red-500'}>
                {/[A-Z]/.test(password) ? '✓' : '✗'}
              </span>
              <span className="text-gray-600 dark:text-gray-400">Uppercase</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={/\d/.test(password) ? 'text-green-500' : 'text-red-500'}>
                {/\d/.test(password) ? '✓' : '✗'}
              </span>
              <span className="text-gray-600 dark:text-gray-400">Numbers</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password) ? 'text-green-500' : 'text-red-500'}>
                {/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password) ? '✓' : '✗'}
              </span>
              <span className="text-gray-600 dark:text-gray-400">Special chars</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-blue-500">ℹ</span>
              <span className="text-gray-600 dark:text-gray-400">{password.length} chars</span>
            </div>
          </div>

          {result.tips.length > 0 && (
            <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tips</h4>
              <ul className="space-y-1">
                {result.tips.map((tip, i) => (
                  <li key={i} className="text-sm text-orange-600 dark:text-orange-400 flex items-start gap-2">
                    <span>💡</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}

      <div className="text-xs text-gray-400 dark:text-gray-500 space-y-1">
        <p>• Your password is analyzed locally and never sent to any server</p>
        <p>• Always follow each website&apos;s password policy when signing up</p>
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
          🔐 What is Password Strength Checker?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Password Strength Checker analyzes your password security in real-time.</strong>{' '}
          Evaluates <strong>length, uppercase, lowercase, numbers, special characters</strong>, and detects <strong>common patterns (123, abc, qwerty)</strong>.
          Scores out of <strong>100</strong> across five levels from Very Weak to Very Strong.
          Your password is processed <strong>locally in the browser</strong> and never sent to any server.
        </p>

        <div className="mt-4 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 p-4 text-sm">
          <p className="font-semibold text-amber-900 dark:text-amber-200 mb-1">⚠️ Warning</p>
          <p className="text-amber-800 dark:text-amber-300">A high strength score doesn&apos;t help if the password was <strong>leaked on another site</strong>. Use a unique password per site.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>Type a password</strong> — Enter the password you want to check. The score is recalculated instantly with every keystroke.</li>
          <li><strong>Show or hide it</strong> — Click the eye icon on the right side of the field to reveal or mask the characters. Turn it on only to catch typos, and keep it off if someone can see your screen.</li>
          <li><strong>Read the score</strong> — A colored bar shows a score from 0 to 100 along with one of five levels, from Very Weak to Very Strong.</li>
          <li><strong>Review the analysis</strong> — A checklist marks whether the password has 8+ characters, lowercase letters, uppercase letters, numbers, and special characters, and shows the current length.</li>
          <li><strong>Apply the tips</strong> — If something is missing or a penalty applies, up to three improvement tips appear. Adjust the password and watch how the score changes.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          If you would rather not type your real password, a test string with a similar length and mix of character types is enough to see which criteria you are missing.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 Scoring Criteria
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Factor</th>
                <th className="text-left py-2 px-2">Points</th>
                <th className="text-left py-2 px-2">Recommendation</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Length</td><td className="font-mono">Up to 30</td><td>12+ characters recommended</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Lowercase</td><td className="font-mono">10</td><td>Include a-z</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Uppercase</td><td className="font-mono">10</td><td>Include A-Z</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Numbers</td><td className="font-mono">15</td><td>Include 0-9</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">Special chars</td><td className="font-mono">20</td><td>!@#$%^&* etc.</td></tr>
              <tr><td className="py-2 px-2 font-medium">Variety bonus</td><td className="font-mono">Up to 15</td><td>Use all 4 types</td></tr>
            </tbody>
          </table>
        </div>

        <h3 className="text-base font-semibold text-gray-900 dark:text-white mt-5 mb-2">Length Tiers and Variety Bonus</h3>
        <p className="text-sm leading-relaxed">
          Length is scored in tiers: 5 points for 5 characters or fewer, 10 for 6-7, 15 for 8-11, 25 for 12-15, and 30 for 16 or more.
          The biggest jumps happen when you cross 8 and 12 characters. The variety bonus adds 15 points when all four character types
          (lowercase, uppercase, numbers, special characters) are present, 10 points for three types, and nothing for two or fewer.
        </p>

        <h3 className="text-base font-semibold text-gray-900 dark:text-white mt-5 mb-2">Penalties</h3>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Same character 3+ times in a row</strong> (e.g. aaa, 111) — minus 10 points</li>
          <li><strong>Common patterns</strong> — If 123, abc, qwerty, password, or admin appears anywhere (case-insensitive), minus 15 points. The penalty applies only once, even if several patterns match.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          The symbols counted as special characters are{' '}
          <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'! @ # $ % ^ & * ( ) _ + - = [ ] { } ; \' : " \\ | , . < > / ?'}</code>.
          Spaces, the tilde (~), the backtick (`), and non-Latin letters are not counted as special characters.
        </p>

        <h3 className="text-base font-semibold text-gray-900 dark:text-white mt-5 mb-2">Strength Levels</h3>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Score</th>
                <th className="text-left py-2 px-2">Level</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">80-100</td><td className="text-green-600 dark:text-green-400">Very Strong</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">60-79</td><td className="text-blue-600 dark:text-blue-400">Strong</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">40-59</td><td className="text-yellow-600 dark:text-yellow-400">Fair</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">20-39</td><td className="text-orange-600 dark:text-orange-400">Weak</td></tr>
              <tr><td className="py-2 px-2 font-mono">0-19</td><td className="text-red-600 dark:text-red-400">Very Weak</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          Meeting every positive criterion adds up to exactly 100 points. If penalties push the total below zero, the score is set to 0.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔢 Why Length Beats Complexity
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          The number of possible passwords grows as <strong>(character set size)<sup>length</sup></strong>.
          Because length sits in the exponent, adding characters increases the search space far faster than adding symbol types.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Composition</th>
                <th className="text-left py-2 px-2">Character set</th>
                <th className="text-left py-2 px-2">Length</th>
                <th className="text-left py-2 px-2">Entropy</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">Digits only</td><td className="font-mono">10</td><td className="font-mono">8</td><td className="font-mono">~27 bits</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">All 4 types</td><td className="font-mono">~94</td><td className="font-mono">8</td><td className="font-mono">~52 bits</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">Lowercase only</td><td className="font-mono">26</td><td className="font-mono">16</td><td className="font-mono">~75 bits</td></tr>
              <tr><td className="py-2 px-2">All 4 types</td><td className="font-mono">~94</td><td className="font-mono">16</td><td className="font-mono">~105 bits</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          <strong>Entropy</strong> is calculated as length × log₂(character set size). Each extra bit doubles the number of guesses an attacker
          needs, so 16 lowercase letters are stronger on paper than 8 characters mixing all four types. These numbers only hold when every
          character is chosen <strong>truly at random</strong>, though. Human-made passwords contain words, names, and dates, so their real
          entropy is much lower. Note that this tool does not calculate entropy itself; it uses the rule-based point system described above.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ When the Score Can Mislead You
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          The score only looks at <strong>composition</strong>. These cases can score well and still be risky:
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Previously leaked passwords</strong> — Attackers try breach lists first, no matter how complex the entries are.</li>
          <li><strong>Predictable substitutions</strong> — Swaps like a to @, o to 0, or i to 1 are built into every cracking tool.</li>
          <li><strong>Common endings</strong> — Appending 123!, a year, or an exclamation mark is a well-known habit.</li>
          <li><strong>Small variations across sites</strong> — If one version leaks, the others are easy to guess.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          For example, <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">Summer2024!</code> uses all four
          character types and avoids the common-pattern list, so it scores 85 (Very Strong) here, yet season + year + symbol is one of the first
          shapes attackers try. On the other hand, a long passphrase of four random lowercase words earns only the length and lowercase points,
          landing around 40 (Fair), even though it can be much harder to guess. Treat the score as a composition checklist, not a final verdict.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Tips for Strong Passwords
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Length first</strong>: 12+ chars is more effective than complexity alone</li>
          <li><strong>Passphrase</strong>: Use memorable sentences like "I wake up at 7am every day!"</li>
          <li><strong>Avoid personal info</strong>: No birthdays, phone numbers, or names</li>
          <li><strong>Unique per site</strong>: Never reuse passwords across accounts</li>
        </ul>

        <h3 className="text-base font-semibold text-gray-900 dark:text-white mt-5 mb-2">Building a Passphrase</h3>
        <p className="text-sm leading-relaxed">
          The simplest method is to pick four or five unrelated words at random and join them together. Avoid famous quotes, song lyrics,
          and proverbs, because well-known phrases are already in attack dictionaries. If a site requires uppercase letters, numbers, or
          symbols, add a separator and a digit between the words to meet the policy without making the phrase harder to remember.
        </p>

        <h3 className="text-base font-semibold text-gray-900 dark:text-white mt-5 mb-2">Using a Password Manager</h3>
        <p className="text-sm leading-relaxed">
          A password manager generates long, random, unique passwords for every site and stores them for you. You only need to remember
          one master password, so make that one a long passphrase. Both browser-built-in managers and dedicated apps work for this.
        </p>

        <h3 className="text-base font-semibold text-gray-900 dark:text-white mt-5 mb-2">Turning On Two-Factor Authentication (2FA)</h3>
        <p className="text-sm leading-relaxed">
          2FA is the most reliable backup: even if your password leaks, the extra verification step can stop the login. It does not replace
          a strong password, so use both together. Start with your email account, since access to it lets an attacker reset passwords on other
          sites, then cover banking and cloud accounts. Authenticator apps and hardware security keys are generally considered safer than SMS codes.
        </p>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'Is my password stored anywhere?',
            answer: 'No. All analysis is done locally in your browser. Nothing is sent to any server or stored. Refreshing the page clears everything.',
          },
          {
            question: 'Is 80+ score safe enough?',
            answer: 'An 80+ score means the composition is solid for most online services. However, financial or enterprise systems may have additional requirements like password history checks, and the score cannot tell you whether a password has already been leaked.',
          },
          {
            question: 'How do spaces and non-Latin characters affect the score?',
            answer: 'Spaces and non-Latin letters do not count as lowercase, uppercase, numbers, or special characters, so they add no character-type points. They do count toward the length, so they still raise the length score.',
          },
          {
            question: 'Should I change my password regularly?',
            answer: 'Current security guidance no longer recommends forced periodic changes, because frequent changes push people toward simple, predictable patterns. Change a password right away if you suspect it has been exposed.',
          },
          {
            question: 'Why do other strength checkers give a different result?',
            answer: 'Each checker uses its own method. This tool uses rule-based points for length, character types, repeated characters, and common patterns, while others may compare against word lists or estimate cracking time. Use the score to see which criteria are missing rather than as an absolute measure.',
          },
        ]}
      />
    </div>
  );
}
