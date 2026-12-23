'use client';

import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';

interface StrengthResult {
  score: number; // 0-100
  level: 'very-weak' | 'weak' | 'fair' | 'strong' | 'very-strong';
  label: string;
  color: string;
  tips: string[];
}

function analyzePassword(password: string): StrengthResult {
  if (!password) {
    return { score: 0, level: 'very-weak', label: '입력 대기', color: 'gray', tips: [] };
  }

  let score = 0;
  const tips: string[] = [];

  // 길이 점수 (최대 30점)
  if (password.length >= 16) score += 30;
  else if (password.length >= 12) score += 25;
  else if (password.length >= 8) score += 15;
  else if (password.length >= 6) score += 10;
  else {
    score += 5;
    tips.push('8자 이상 사용하세요');
  }

  // 소문자 (10점)
  if (/[a-z]/.test(password)) score += 10;
  else tips.push('소문자를 추가하세요');

  // 대문자 (10점)
  if (/[A-Z]/.test(password)) score += 10;
  else tips.push('대문자를 추가하세요');

  // 숫자 (15점)
  if (/\d/.test(password)) score += 15;
  else tips.push('숫자를 추가하세요');

  // 특수문자 (20점)
  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score += 20;
  else tips.push('특수문자를 추가하세요 (!@#$%...)');

  // 다양성 보너스 (15점)
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
  const variety = [hasLower, hasUpper, hasDigit, hasSpecial].filter(Boolean).length;
  if (variety === 4) score += 15;
  else if (variety === 3) score += 10;

  // 연속 문자 감점
  if (/(.)\1{2,}/.test(password)) {
    score -= 10;
    tips.push('같은 문자 3번 이상 반복 피하세요');
  }

  // 일반적인 패턴 감점
  const commonPatterns = ['123', 'abc', 'qwerty', 'password', 'admin', '1234'];
  const lowerPw = password.toLowerCase();
  for (const pattern of commonPatterns) {
    if (lowerPw.includes(pattern)) {
      score -= 15;
      tips.push('흔한 패턴 (123, abc, qwerty 등) 피하세요');
      break;
    }
  }

  // 점수 범위 조정
  score = Math.max(0, Math.min(100, score));

  // 레벨 판정
  let level: StrengthResult['level'];
  let label: string;
  let color: string;

  if (score >= 80) {
    level = 'very-strong';
    label = '매우 강함';
    color = 'green';
  } else if (score >= 60) {
    level = 'strong';
    label = '강함';
    color = 'blue';
  } else if (score >= 40) {
    level = 'fair';
    label = '보통';
    color = 'yellow';
  } else if (score >= 20) {
    level = 'weak';
    label = '약함';
    color = 'orange';
  } else {
    level = 'very-weak';
    label = '매우 약함';
    color = 'red';
  }

  return { score, level, label, color, tips: tips.slice(0, 3) };
}

export function PasswordStrength() {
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
      {/* 비밀번호 입력 */}
      <Card variant="bordered" className="p-4">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          비밀번호 입력
        </label>
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="비밀번호를 입력하세요"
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

      {/* 강도 표시 */}
      <Card variant="bordered" className={`p-4 ${colors.bg}`}>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">비밀번호 강도</span>
          <span className={`text-lg font-bold ${colors.text}`}>{result.label}</span>
        </div>

        {/* 프로그레스 바 */}
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className={`h-full ${colors.bar} transition-all duration-300 ease-out`}
            style={{ width: `${result.score}%` }}
          />
        </div>

        <div className="mt-2 text-right">
          <span className={`text-sm font-medium ${colors.text}`}>{result.score}점</span>
        </div>
      </Card>

      {/* 분석 결과 */}
      {password && (
        <Card variant="bordered" className="p-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">분석 결과</h3>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2">
              <span className={password.length >= 8 ? 'text-green-500' : 'text-red-500'}>
                {password.length >= 8 ? '✓' : '✗'}
              </span>
              <span className="text-gray-600 dark:text-gray-400">8자 이상</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={/[a-z]/.test(password) ? 'text-green-500' : 'text-red-500'}>
                {/[a-z]/.test(password) ? '✓' : '✗'}
              </span>
              <span className="text-gray-600 dark:text-gray-400">소문자</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={/[A-Z]/.test(password) ? 'text-green-500' : 'text-red-500'}>
                {/[A-Z]/.test(password) ? '✓' : '✗'}
              </span>
              <span className="text-gray-600 dark:text-gray-400">대문자</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={/\d/.test(password) ? 'text-green-500' : 'text-red-500'}>
                {/\d/.test(password) ? '✓' : '✗'}
              </span>
              <span className="text-gray-600 dark:text-gray-400">숫자</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password) ? 'text-green-500' : 'text-red-500'}>
                {/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password) ? '✓' : '✗'}
              </span>
              <span className="text-gray-600 dark:text-gray-400">특수문자</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-blue-500">ℹ</span>
              <span className="text-gray-600 dark:text-gray-400">{password.length}자</span>
            </div>
          </div>

          {/* 개선 팁 */}
          {result.tips.length > 0 && (
            <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">개선 팁</h4>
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

      {/* 안내 */}
      <div className="text-xs text-gray-400 dark:text-gray-500 space-y-1">
        <p>• 입력한 비밀번호는 서버로 전송되지 않습니다 (브라우저에서만 분석)</p>
        <p>• 실제 사이트 가입 시에는 각 사이트의 비밀번호 정책을 따르세요</p>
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
          🔐 비밀번호 강도 검사란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">비밀번호 강도 검사는 입력한 비밀번호의 보안 수준을 실시간으로 분석하는 도구입니다.</strong>{' '}
          <strong>길이, 대소문자, 숫자, 특수문자</strong> 조합을 점검하고 <strong>흔한 패턴(123, abc, qwerty)</strong>도 감지합니다.
          <strong>100점 만점</strong>으로 점수화하여 매우 약함~매우 강함까지 5단계로 평가합니다.
          입력한 비밀번호는 <strong>브라우저에서만 처리</strong>되어 서버로 전송되지 않습니다.
        </p>

        <div className="mt-4 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 p-4 text-sm">
          <p className="font-semibold text-amber-900 dark:text-amber-200 mb-1">⚠️ 주의</p>
          <p className="text-amber-800 dark:text-amber-300">강도 점수가 높아도 <strong>다른 사이트에서 유출된 비밀번호</strong>는 위험합니다. 사이트마다 다른 비밀번호를 쓰세요.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>비밀번호 입력</strong> — 입력창에 확인하고 싶은 비밀번호를 입력합니다. 한 글자 입력할 때마다 점수가 즉시 다시 계산됩니다.</li>
          <li><strong>입력값 보기/숨기기</strong> — 입력창 오른쪽의 눈 모양 아이콘을 누르면 가려진 문자를 보이게 하거나 다시 숨길 수 있습니다. 오타를 확인할 때만 켜고, 주변에 사람이 있다면 꺼 두는 것이 좋습니다.</li>
          <li><strong>강도와 점수 확인</strong> — 색상 막대와 함께 0~100점 점수, 그리고 매우 약함부터 매우 강함까지 5단계 등급이 표시됩니다.</li>
          <li><strong>분석 결과 점검</strong> — 8자 이상, 소문자, 대문자, 숫자, 특수문자 포함 여부가 ✓/✗로 표시되고 현재 글자 수도 함께 나옵니다.</li>
          <li><strong>개선 팁 반영</strong> — 부족한 항목이나 감점 요인이 있으면 개선 팁이 최대 3개까지 표시됩니다. 팁을 반영해 다시 입력하면서 점수가 어떻게 바뀌는지 확인해 보세요.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          실제로 쓰는 비밀번호를 그대로 넣기 부담스럽다면, 길이와 문자 구성이 비슷한 다른 문자열로 테스트해도 어떤 항목이 부족한지 파악하는 데는 충분합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 강도 평가 기준
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">요소</th>
                <th className="text-left py-2 px-2">점수</th>
                <th className="text-left py-2 px-2">권장 사항</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">길이</td><td className="font-mono">최대 30점</td><td>12자 이상 권장</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">소문자</td><td className="font-mono">10점</td><td>a-z 포함</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">대문자</td><td className="font-mono">10점</td><td>A-Z 포함</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">숫자</td><td className="font-mono">15점</td><td>0-9 포함</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">특수문자</td><td className="font-mono">20점</td><td>!@#$%^&* 등</td></tr>
              <tr><td className="py-2 px-2 font-medium">다양성 보너스</td><td className="font-mono">최대 15점</td><td>4종류 모두 사용 시</td></tr>
            </tbody>
          </table>
        </div>

        <h3 className="text-base font-semibold text-gray-900 dark:text-white mt-5 mb-2">길이 점수와 다양성 보너스</h3>
        <p className="text-sm leading-relaxed">
          길이 점수는 5자 이하 5점, 6~7자 10점, 8~11자 15점, 12~15자 25점, 16자 이상 30점으로 구간별로 매겨집니다.
          8자와 12자를 넘기는 순간 점수가 크게 오르는 구조입니다. 다양성 보너스는 소문자·대문자·숫자·특수문자 중
          4종류를 모두 쓰면 15점, 3종류면 10점이고 2종류 이하는 0점입니다.
        </p>

        <h3 className="text-base font-semibold text-gray-900 dark:text-white mt-5 mb-2">감점 항목</h3>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>같은 문자 3번 이상 연속</strong> (예: aaa, 111) — 10점 감점</li>
          <li><strong>흔한 패턴 포함</strong> — 123, abc, qwerty, password, admin이 대소문자 구분 없이 들어 있으면 15점 감점 (여러 개가 있어도 1회만 적용)</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          특수문자로 인정되는 기호는{' '}
          <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'! @ # $ % ^ & * ( ) _ + - = [ ] { } ; \' : " \\ | , . < > / ?'}</code>
          입니다. 공백, 물결표(~), 백틱(`), 한글은 특수문자로 집계되지 않습니다.
        </p>

        <h3 className="text-base font-semibold text-gray-900 dark:text-white mt-5 mb-2">등급 구간</h3>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">점수</th>
                <th className="text-left py-2 px-2">등급</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">80~100</td><td className="text-green-600 dark:text-green-400">매우 강함</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">60~79</td><td className="text-blue-600 dark:text-blue-400">강함</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">40~59</td><td className="text-yellow-600 dark:text-yellow-400">보통</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">20~39</td><td className="text-orange-600 dark:text-orange-400">약함</td></tr>
              <tr><td className="py-2 px-2 font-mono">0~19</td><td className="text-red-600 dark:text-red-400">매우 약함</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          가산 항목을 모두 채우면 정확히 100점이 되고, 감점으로 0점 아래로 내려가면 0점으로 처리됩니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔢 길이가 복잡도를 이기는 이유
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          비밀번호의 경우의 수는 <strong>(문자 종류 수)<sup>길이</sup></strong>로 늘어납니다.
          지수 자리에 있는 <strong>길이</strong>가 밑에 있는 문자 종류보다 훨씬 강하게 작용한다는 뜻입니다.
          아래는 조합 가능한 경우의 수를 비교한 표입니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">구성</th>
                <th className="text-left py-2 px-2">문자 종류</th>
                <th className="text-left py-2 px-2">길이</th>
                <th className="text-left py-2 px-2">경우의 수</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">숫자만</td><td className="font-mono">10</td><td className="font-mono">8자</td><td className="font-mono">10<sup>8</sup></td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">영소문자+숫자</td><td className="font-mono">36</td><td className="font-mono">8자</td><td className="font-mono">약 2.8×10<sup>12</sup></td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">4종류 전부</td><td className="font-mono">약 94</td><td className="font-mono">8자</td><td className="font-mono">약 6.1×10<sup>15</sup></td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">영소문자만</td><td className="font-mono">26</td><td className="font-mono">16자</td><td className="font-mono">약 4.4×10<sup>22</sup></td></tr>
              <tr><td className="py-2 px-2">4종류 전부</td><td className="font-mono">약 94</td><td className="font-mono">16자</td><td className="font-mono">약 3.7×10<sup>31</sup></td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          <strong>소문자만 쓴 16자가 특수문자까지 섞은 8자보다 경우의 수가 훨씬 큽니다.</strong>{' '}
          외우기 힘든 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">P@ssw0rd!</code>보다
          기억하기 쉬운 긴 문장이 더 안전한 이유입니다. 다만 실제 안전성은 경우의 수만으로 결정되지 않습니다 —
          아무리 길어도 <strong>이미 유출된 문구나 흔한 표현</strong>이면 사전 공격에 바로 뚫립니다.
        </p>

        <h3 className="text-base font-semibold text-gray-900 dark:text-white mt-5 mb-2">엔트로피(비트)로 보는 강도</h3>
        <p className="text-sm leading-relaxed">
          보안 분야에서는 이 경우의 수를 <strong>엔트로피</strong>라는 비트 단위로 표현합니다.
          계산식은 <strong>길이 × log₂(문자 종류 수)</strong>이며, 1비트가 늘어날 때마다 공격자가 시도해야 할 조합이 2배가 됩니다.
          위 표 기준으로 4종류를 섞은 8자는 약 52비트, 소문자만 쓴 16자는 약 75비트, 4종류를 섞은 16자는 약 105비트입니다.
          단, 이 계산은 문자를 <strong>완전히 무작위로</strong> 골랐을 때만 성립합니다. 사람이 직접 만든 비밀번호에는 단어, 이름, 날짜처럼
          예측 가능한 요소가 섞이기 때문에 실제 엔트로피는 이보다 훨씬 낮습니다.
          참고로 이 도구는 엔트로피를 직접 계산하지 않고, 위의 규칙 기반 점수표로 평가합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 점수만 믿으면 안 되는 경우
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          강도 점수는 <strong>구성만</strong> 보고 계산합니다. 아래 경우들은 점수가 높게 나와도 실제로는 위험합니다.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>이미 유출된 비밀번호</strong> — 공격자는 유출 목록부터 대입합니다. 아무리 복잡해도 목록에 있으면 즉시 뚫립니다.</li>
          <li><strong>흔한 치환 패턴</strong> — <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">a→@</code>, <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">o→0</code>, <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">i→1</code> 같은 치환은 크래킹 도구가 기본으로 시도합니다.</li>
          <li><strong>규칙적인 끝맺음</strong> — 뒤에 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">123!</code>이나 연도를 붙이는 습관은 널리 알려진 패턴입니다.</li>
          <li><strong>사이트마다 살짝만 바꾼 비밀번호</strong> — 하나가 유출되면 나머지도 추측됩니다.</li>
          <li><strong>키보드 인접 문자열</strong> — <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">qwerty</code>, <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">1q2w3e</code> 등은 길어도 사전에 포함돼 있습니다.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          예를 들어 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">Summer2024!</code>는 4종류 문자를 모두 쓰고
          흔한 패턴 목록에도 걸리지 않아 이 도구에서 85점(매우 강함)이 나옵니다. 하지만 계절+연도+느낌표 조합은 크래킹 도구가 가장 먼저 시도하는 형태입니다.
          반대로 서로 관련 없는 소문자 단어 네 개를 이어 붙인 긴 패스프레이즈는 대문자·숫자·특수문자가 없어 길이 30점과 소문자 10점만 받아
          40점(보통) 정도에 그치지만, 단어를 무작위로 골랐다면 실제로는 훨씬 추측하기 어렵습니다.
          점수는 구성 체크리스트로 활용하고, 최종 판단은 예측 가능성까지 함께 고려하세요.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 강력한 비밀번호 만들기 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>길이 우선</strong>: 12자 이상이면 복잡도보다 길이가 더 효과적</li>
          <li><strong>패스프레이즈</strong>: "나는매일아침7시에일어난다!" 같은 문장형</li>
          <li><strong>개인정보 금지</strong>: 생일, 전화번호, 이름 사용 피하기</li>
          <li><strong>사이트별 다르게</strong>: 동일 비밀번호 재사용 금지</li>
        </ul>

        <h3 className="text-base font-semibold text-gray-900 dark:text-white mt-5 mb-2">패스프레이즈 만드는 법</h3>
        <p className="text-sm leading-relaxed">
          서로 관련 없는 단어 4~5개를 무작위로 골라 이어 붙이는 방식이 가장 간단합니다. 유명한 문구, 노래 가사, 속담처럼
          널리 알려진 문장은 공격용 사전에 이미 들어 있으므로 피하세요. 사이트가 대문자·숫자·특수문자를 요구하면 단어 사이에
          구분 기호와 숫자를 넣어 조건을 맞추면 됩니다. 참고로 이 도구는 한글을 문자 종류 점수에 반영하지 않으며,
          한글 비밀번호를 허용하지 않는 사이트도 많으니 실제 사용 전에 가입하려는 사이트의 정책을 확인하세요.
        </p>

        <h3 className="text-base font-semibold text-gray-900 dark:text-white mt-5 mb-2">비밀번호 관리자 활용</h3>
        <p className="text-sm leading-relaxed">
          비밀번호 관리자는 사이트마다 다른 길고 무작위한 비밀번호를 만들어 저장해 줍니다. 사용자는 관리자를 여는
          마스터 비밀번호 하나만 기억하면 되므로, 이 마스터 비밀번호만큼은 충분히 긴 패스프레이즈로 만들어 두는 것이 좋습니다.
          브라우저 내장 기능이나 전용 앱 모두 활용할 수 있습니다.
        </p>

        <h3 className="text-base font-semibold text-gray-900 dark:text-white mt-5 mb-2">2단계 인증(2FA) 켜기</h3>
        <p className="text-sm leading-relaxed">
          가장 확실한 대비는 <strong>2단계 인증</strong>입니다. 비밀번호가 유출되어도 추가 인증이 있으면 로그인을 막을 수 있습니다.
          다만 2FA가 비밀번호를 대체하지는 않으므로 고유한 비밀번호와 함께 써야 합니다. 이메일 계정이 뚫리면 다른 사이트의
          비밀번호 재설정까지 가능해지므로, 이메일과 금융 계정부터 우선 적용하세요. 문자(SMS) 인증보다는 인증 앱이나 보안 키 방식이
          더 안전한 것으로 알려져 있습니다.
        </p>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '입력한 비밀번호가 저장되나요?',
            answer: '아닙니다. 모든 분석은 브라우저에서 로컬로 처리되며, 서버로 전송되거나 저장되지 않습니다. 페이지를 새로고침하면 입력 내용이 사라집니다.',
          },
          {
            question: '80점 이상이면 안전한 비밀번호인가요?',
            answer: '일반적으로 80점 이상이면 구성 면에서는 충분히 갖춘 편입니다. 하지만 금융/기업 시스템은 추가 요구사항(예: 이전 비밀번호 재사용 금지)이 있을 수 있고, 유출된 비밀번호인지는 점수로 알 수 없습니다.',
          },
          {
            question: '한글이나 공백을 넣으면 점수가 어떻게 되나요?',
            answer: '한글과 공백은 소문자·대문자·숫자·특수문자 어느 항목에도 해당하지 않아 문자 종류 점수는 오르지 않습니다. 다만 글자 수에는 포함되므로 길이 점수에는 반영됩니다.',
          },
          {
            question: '비밀번호를 주기적으로 바꿔야 하나요?',
            answer: '최근 보안 가이드는 정기 변경을 권장하지 않습니다. 자주 바꾸면 오히려 규칙적이고 단순한 비밀번호를 쓰게 되기 때문입니다. 유출이 의심될 때 즉시 변경하는 편이 효과적입니다.',
          },
          {
            question: '다른 검사 사이트와 점수가 다르게 나오는 이유는 뭔가요?',
            answer: '검사기마다 평가 방식이 다르기 때문입니다. 이 도구는 길이, 문자 종류, 연속 반복, 흔한 패턴을 기준으로 한 규칙 기반 점수이고, 다른 도구는 단어 사전 대조나 추측 시간 추정을 쓰기도 합니다. 점수의 절대값보다 어떤 항목이 부족한지 확인하는 용도로 활용하세요.',
          },
        ]}
      />
    </div>
  );
}
