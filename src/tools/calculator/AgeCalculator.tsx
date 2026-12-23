'use client';

import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils/cn';
import { FaqSection } from '@/components/ui/FaqItem';

type Mode = 'age' | 'dday' | 'animal';

const ZODIAC_ANIMALS = [
  { animal: '쥐', emoji: '🐭', years: [1924, 1936, 1948, 1960, 1972, 1984, 1996, 2008, 2020] },
  { animal: '소', emoji: '🐮', years: [1925, 1937, 1949, 1961, 1973, 1985, 1997, 2009, 2021] },
  { animal: '호랑이', emoji: '🐯', years: [1926, 1938, 1950, 1962, 1974, 1986, 1998, 2010, 2022] },
  { animal: '토끼', emoji: '🐰', years: [1927, 1939, 1951, 1963, 1975, 1987, 1999, 2011, 2023] },
  { animal: '용', emoji: '🐲', years: [1928, 1940, 1952, 1964, 1976, 1988, 2000, 2012, 2024] },
  { animal: '뱀', emoji: '🐍', years: [1929, 1941, 1953, 1965, 1977, 1989, 2001, 2013, 2025] },
  { animal: '말', emoji: '🐴', years: [1930, 1942, 1954, 1966, 1978, 1990, 2002, 2014, 2026] },
  { animal: '양', emoji: '🐑', years: [1931, 1943, 1955, 1967, 1979, 1991, 2003, 2015, 2027] },
  { animal: '원숭이', emoji: '🐵', years: [1932, 1944, 1956, 1968, 1980, 1992, 2004, 2016, 2028] },
  { animal: '닭', emoji: '🐔', years: [1933, 1945, 1957, 1969, 1981, 1993, 2005, 2017, 2029] },
  { animal: '개', emoji: '🐶', years: [1934, 1946, 1958, 1970, 1982, 1994, 2006, 2018, 2030] },
  { animal: '돼지', emoji: '🐷', years: [1935, 1947, 1959, 1971, 1983, 1995, 2007, 2019, 2031] },
];

function getZodiac(year: number) {
  const index = (year - 1924) % 12;
  return ZODIAC_ANIMALS[index >= 0 ? index : index + 12];
}

function calculateAge(birthDate: Date, targetDate: Date) {
  let years = targetDate.getFullYear() - birthDate.getFullYear();
  let months = targetDate.getMonth() - birthDate.getMonth();
  let days = targetDate.getDate() - birthDate.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(targetDate.getFullYear(), targetDate.getMonth(), 0);
    days += prevMonth.getDate();
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  return { years, months, days };
}

function getDaysDiff(date1: Date, date2: Date): number {
  const diffTime = date2.getTime() - date1.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function AgeCalculator() {
  const [mode, setMode] = useState<Mode>('age');
  const [birthDate, setBirthDate] = useState('');
  const [targetDate, setTargetDate] = useState(new Date().toISOString().split('T')[0]);

  const result = useMemo(() => {
    if (!birthDate) return null;

    const birth = new Date(birthDate);
    const target = new Date(targetDate);

    if (isNaN(birth.getTime())) return null;

    const currentYear = new Date().getFullYear();
    const birthYear = birth.getFullYear();

    // 만 나이
    const { years, months, days } = calculateAge(birth, target);

    // 한국 나이 (세는 나이 = 현재연도 - 출생연도 + 1)
    const koreanAge = currentYear - birthYear + 1;

    // 다음 생일까지
    let nextBirthday = new Date(currentYear, birth.getMonth(), birth.getDate());
    if (nextBirthday < new Date()) {
      nextBirthday = new Date(currentYear + 1, birth.getMonth(), birth.getDate());
    }
    const daysUntilBirthday = getDaysDiff(new Date(), nextBirthday);

    // 태어난 지 며칠
    const totalDays = getDaysDiff(birth, target);
    const totalWeeks = Math.floor(totalDays / 7);
    const totalMonths = years * 12 + months;

    // 띠
    const zodiac = getZodiac(birthYear);

    return {
      years,
      months,
      days,
      koreanAge,
      daysUntilBirthday,
      totalDays,
      totalWeeks,
      totalMonths,
      zodiac,
      birthYear,
    };
  }, [birthDate, targetDate]);

  return (
    <div className="space-y-2">
      {/* 모드 선택 */}
      <div className="flex gap-2">
        {(['age', 'dday', 'animal'] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={cn(
              'flex-1 py-2 px-4 rounded-lg font-medium transition-colors text-sm',
              mode === m
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            )}
          >
            {m === 'age' && '나이 계산'}
            {m === 'dday' && '생존 일수'}
            {m === 'animal' && '띠 계산'}
          </button>
        ))}
      </div>

      <Card variant="bordered" className="p-5">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              생년월일
            </label>
            <Input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
            />
          </div>

          {mode === 'age' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                기준일 (기본: 오늘)
              </label>
              <Input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
              />
            </div>
          )}
        </div>
      </Card>

      {result && (
        <>
          {mode === 'age' && (
            <div className="grid grid-cols-2 gap-4">
              <Card variant="bordered" className="p-4 text-center">
                <div className="text-sm text-gray-500 dark:text-gray-400">만 나이</div>
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {result.years}세
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {result.months}개월 {result.days}일
                </div>
              </Card>
              <Card variant="bordered" className="p-4 text-center">
                <div className="text-sm text-gray-500 dark:text-gray-400">한국 나이</div>
                <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                  {result.koreanAge}세
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  세는 나이 기준 (연도차 + 1)
                </div>
              </Card>
              <Card variant="bordered" className="p-4 text-center col-span-2">
                <div className="text-sm text-gray-500 dark:text-gray-400">다음 생일까지</div>
                <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                  D-{result.daysUntilBirthday}
                </div>
              </Card>
            </div>
          )}

          {mode === 'dday' && (
            <div className="grid grid-cols-2 gap-4">
              <Card variant="bordered" className="p-4 text-center">
                <div className="text-sm text-gray-500 dark:text-gray-400">태어난 지</div>
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {result.totalDays.toLocaleString()}일
                </div>
              </Card>
              <Card variant="bordered" className="p-4 text-center">
                <div className="text-sm text-gray-500 dark:text-gray-400">주</div>
                <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                  {result.totalWeeks.toLocaleString()}주
                </div>
              </Card>
              <Card variant="bordered" className="p-4 text-center col-span-2">
                <div className="text-sm text-gray-500 dark:text-gray-400">개월</div>
                <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                  {result.totalMonths.toLocaleString()}개월
                </div>
              </Card>
            </div>
          )}

          {mode === 'animal' && result.zodiac && (
            <Card variant="bordered" className="p-6 text-center">
              <div className="text-6xl mb-4">{result.zodiac.emoji}</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {result.zodiac.animal}띠
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                {result.birthYear}년생
              </div>
              <div className="text-xs text-gray-400 dark:text-gray-500 mt-4">
                같은 띠: {result.zodiac.years.join(', ')}년
              </div>
            </Card>
          )}
        </>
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
          🎂 나이 계산기란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">나이 계산기는 생년월일을 입력하면 만 나이와 한국 나이를 동시에 계산해주는 도구입니다.</strong>{' '}
          <strong>2023년부터</strong> 한국도 공식적으로 만 나이를 사용하지만, 일상에서는 여전히 태어나자마자 1살로 세는 한국식 나이를 많이 씁니다.
          <strong>다음 생일까지 남은 일수</strong>, 태어난 지 총 며칠인지도 확인할 수 있습니다.
          <strong>12지신 띠 정보</strong>도 제공하여 같은 띠 해에 태어난 연도를 한눈에 볼 수 있습니다.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 핵심 포인트</p>
          <p className="text-blue-800 dark:text-blue-300">2023년 6월부터 <strong>만 나이</strong>가 법적 공식 기준이지만, 학년·병역 등은 여전히 연 나이를 씁니다.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 나이 계산 방식 비교
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">계산 방식</th>
                <th className="text-left py-2 px-2">계산법</th>
                <th className="text-left py-2 px-2">사용 예시</th>
                <th className="text-left py-2 px-2">특징</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">만 나이</td><td>생일 기준</td><td>공식 문서, 법적 나이</td><td>국제 표준 (2023~ 한국 공식)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">연 나이</td><td>현재연도 - 출생연도</td><td>병역, 청소년보호법, 일부 행정</td><td>생일 전후 구분 없음</td></tr>
              <tr><td className="py-2 px-2 font-medium">세는 나이 (한국식 나이)</td><td>현재연도 - 출생연도 + 1</td><td>일상 대화</td><td>태어나면 1살, 새해에 +1</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          이 도구의 <strong>&quot;한국 나이&quot;</strong> 결과는 태어나자마자 1살로 시작하는 세는 나이 방식(현재연도 − 출생연도 + 1)으로 계산됩니다.
          병역이나 청소년보호법에서 쓰는 연 나이가 필요하다면 이 값에서 1을 빼면 됩니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          상단의 탭 세 개(나이 계산, 생존 일수, 띠 계산) 중 하나를 고른 뒤 생년월일만 입력하면 결과가 바로 표시됩니다. 별도의 계산 버튼은 없습니다.
        </p>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>나이 계산</strong> — 생년월일을 고르고, 필요하면 기준일을 바꿉니다. 기본 기준일은 오늘입니다. 만 나이(개월·일 포함), 한국 나이, 다음 생일까지 남은 일수(D-day)가 표시됩니다.</li>
          <li><strong>생존 일수</strong> — 태어난 날부터 기준일까지 몇 일, 몇 주, 몇 개월이 지났는지 보여줍니다. 주는 총 일수를 7로 나눈 뒤 소수점을 버린 값이고, 개월은 만 나이의 연·월을 합친 값입니다.</li>
          <li><strong>띠 계산</strong> — 출생연도의 띠와 이모지, 그리고 1924년부터 2031년 사이에서 같은 띠에 해당하는 연도 목록을 보여줍니다.</li>
        </ol>
        <p className="text-sm leading-relaxed mt-3">
          기준일을 미래 날짜로 바꾸면 &quot;그날 나는 만 몇 살인가&quot;를, 과거 날짜로 바꾸면 &quot;그때 나는 만 몇 살이었나&quot;를 확인할 수 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧮 생존 일수 계산 예시
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          2000년 1월 1일생을 기준일 2026년 1월 1일로 계산하면 다음과 같습니다. 그 사이 2000년부터 2024년까지 윤년이 7번(2000, 2004, 2008, 2012, 2016, 2020, 2024) 들어 있어 단순히 365일 × 26년으로 계산한 값보다 7일이 많습니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">항목</th>
                <th className="text-left py-2 px-2">계산</th>
                <th className="text-left py-2 px-2">결과</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">만 나이</td><td className="font-mono">2026 − 2000</td><td className="font-mono">26세 0개월 0일</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">태어난 지</td><td className="font-mono">365 × 26 + 7</td><td className="font-mono">9,497일</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">주</td><td className="font-mono">9,497 ÷ 7 (소수점 버림)</td><td className="font-mono">1,356주</td></tr>
              <tr><td className="py-2 px-2 font-medium">개월</td><td className="font-mono">26 × 12 + 0</td><td className="font-mono">312개월</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          참고로 1만 일은 약 27년 4개월에 해당합니다. 기준일을 바꿔 가며 생존 일수가 10,000일이 되는 날을 찾아보는 것도 이 탭을 쓰는 흔한 방법입니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📅 만 나이 계산법 — 헷갈리는 이유
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          만 나이는 간단합니다. <strong>올해 생일이 지났으면 &quot;올해 − 태어난 해&quot;, 아직 안 지났으면 거기서 1을 뺍니다.</strong>{' '}
          헷갈리는 건 계산식이 아니라, 같은 사람의 나이가 상황마다 다르게 불린다는 점입니다.
          1998년 5월 20일생을 2026년 3월 기준으로 계산해보면 이렇습니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">구분</th>
                <th className="text-left py-2 px-2">계산</th>
                <th className="text-left py-2 px-2">결과</th>
                <th className="text-left py-2 px-2">쓰이는 곳</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">만 나이</td><td className="font-mono">2026 − 1998 − 1</td><td className="font-mono">27세</td><td>공문서, 계약, 의료</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">연 나이</td><td className="font-mono">2026 − 1998</td><td className="font-mono">28세</td><td>병역, 청소년보호법</td></tr>
              <tr><td className="py-2 px-2 font-medium">세는 나이</td><td className="font-mono">2026 − 1998 + 1</td><td className="font-mono">29세</td><td>일상 대화</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          생일이 지나면 만 나이와 연 나이가 같아지므로, <strong>1년 중 절반은 두 나이가 일치하고 절반은 1살 차이</strong>가 납니다.
          &quot;만으로 몇 살?&quot;이라는 질문이 유독 헷갈리는 이유가 여기 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📜 2023년 만 나이 통일법은 무엇이 바뀌었나
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          흔히 &quot;만 나이 통일법&quot;이라 부르는 것은 민법과 행정기본법 개정안으로, <strong>2023년 6월 28일</strong>부터 시행됐습니다.
          핵심은 법령·계약·공문서에서 나이를 표시할 때 특별한 규정이 없으면 만 나이로 계산하고, 출생일을 포함해 따진다는 원칙을 명확히 한 것입니다.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>이전부터 민법은 만 나이 기준</strong>이었지만, 연 나이·세는 나이가 함께 쓰이면서 계약서나 안내문에서 해석이 엇갈리는 일이 많았습니다.</li>
          <li>개정 후에는 &quot;○세 이상&quot;처럼 나이 기준이 적힌 공적 안내를 <strong>원칙적으로 만 나이로 읽으면</strong> 됩니다.</li>
          <li>다만 개별 법률이 연 나이를 따로 정해 둔 경우에는 그 법률이 우선합니다. 아래 예외가 그런 경우입니다.</li>
        </ul>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
          ※ 위 내용은 일반적으로 알려진 사실을 정리한 참고용 정보이며 법률 자문이 아닙니다. 구체적인 적용 여부는 관련 법령이나 담당 기관에 확인하세요.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚖️ 아직 만 나이가 아닌 것들
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          2023년 6월 만 나이 통일법 이후에도 일부 제도는 여전히 <strong>연 나이(출생연도 기준)</strong>를 씁니다.
          법에서 예외로 정해둔 영역이라 헷갈리기 쉬운 부분입니다.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>초등학교 입학</strong> — 태어난 연도 기준으로 같은 해 출생자가 함께 입학합니다.</li>
          <li><strong>병역 판정검사</strong> — 출생연도 기준이라 생일과 무관하게 같은 해 출생자가 같은 해에 받습니다.</li>
          <li><strong>청소년보호법</strong> — 주류·담배 구매 기준은 연 나이라, 생일 전이어도 해당 연도가 되면 적용됩니다.</li>
          <li><strong>보험 나이</strong> — 보험 상품에서는 만 나이에서 6개월이 지나면 한 살을 올려 계산하는 &quot;보험나이&quot; 방식을 쓰는 경우가 있습니다.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          정확한 기준은 제도마다 다르므로, 지원 자격이나 법적 요건을 따질 때는 해당 기관의 안내를 확인하세요.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🐉 12지신 띠 순서
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>쥐(子)</strong> → <strong>소(丑)</strong> → <strong>호랑이(寅)</strong> → <strong>토끼(卯)</strong></li>
          <li><strong>용(辰)</strong> → <strong>뱀(巳)</strong> → <strong>말(午)</strong> → <strong>양(未)</strong></li>
          <li><strong>원숭이(申)</strong> → <strong>닭(酉)</strong> → <strong>개(戌)</strong> → <strong>돼지(亥)</strong></li>
          <li>12년 주기로 반복되며, 같은 띠끼리 12살 차이</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💼 이런 때 쓰면 편합니다
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>서류·지원서 작성</strong> — 나이 칸에 만 나이를 적어야 할 때, 생일 전후를 헷갈리지 않고 바로 확인할 수 있습니다.</li>
          <li><strong>특정 날짜 기준 자격 확인</strong> — 공고 마감일이나 시험일을 기준일로 넣으면 그날 기준 만 나이를 알 수 있습니다. 실제 자격 판단은 공고문의 기준을 따르세요.</li>
          <li><strong>아이 개월 수 확인</strong> — 영유아의 개월 수는 생존 일수 탭의 &quot;개월&quot; 값이나 나이 계산 탭의 &quot;○개월 ○일&quot;로 확인할 수 있습니다.</li>
          <li><strong>기념일 챙기기</strong> — 태어난 지 1,000일·10,000일 같은 기념일이나 다음 생일 D-day를 미리 알아둘 때 유용합니다.</li>
          <li><strong>띠 확인</strong> — 가족이나 지인의 띠, 같은 띠인 연도를 빠르게 찾아볼 수 있습니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 계산 시 주의사항
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>한국 나이와 다음 생일 D-day는 오늘 기준</strong>입니다. 기준일을 바꾸면 만 나이와 생존 일수는 달라지지만, 이 두 값은 현재 날짜로 계산됩니다.</li>
          <li><strong>띠는 양력 1월 1일 기준</strong>으로 바뀝니다. 1~2월 음력 설 이전 출생자는 전통 방식(음력 설 기준)의 띠와 다를 수 있습니다.</li>
          <li><strong>생년월일은 양력으로 입력</strong>해야 합니다. 음력 생일만 알고 있다면 먼저 양력 날짜로 바꾼 뒤 입력하세요.</li>
          <li>계산 결과는 참고용입니다. 입학·병역·보험·채용처럼 기준이 따로 정해진 경우에는 해당 기관의 기준을 우선해 확인하세요.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '만 나이와 한국 나이가 왜 다른가요?',
            answer: '한국 나이는 태어나면 1살로 시작하고 매년 1월 1일에 한 살을 더합니다. 만 나이는 출생 후 실제 경과 시간을 기준으로 생일마다 한 살씩 더합니다. 따라서 1~2살 차이가 납니다.',
          },
          {
            question: '돌 전 아기의 나이는 어떻게 표시하나요?',
            answer: '개정 민법은 1세에 이르지 않은 경우 나이를 월수로 표시할 수 있도록 하고 있습니다. 이 계산기의 나이 계산 탭에서 0세 ○개월 ○일로 확인하거나, 생존 일수 탭에서 총 개월 수를 확인하면 됩니다.',
          },
          {
            question: '입력한 생년월일이 저장되거나 전송되나요?',
            answer: '아니요. 계산은 브라우저 안에서만 이루어지며, 입력한 날짜는 별도로 저장되지 않습니다. 페이지를 새로고침하면 입력값이 초기화됩니다.',
          },
          {
            question: '2월 29일생은 어떻게 계산되나요?',
            answer: '평년에는 2월 28일 또는 3월 1일을 생일로 보는 관행이 있습니다. 이 계산기는 날짜 기준으로 경과 시간을 계산하므로, 평년에는 3월 1일부터 한 살이 더해집니다.',
          },
        ]}
      />
    </div>
  );
}
