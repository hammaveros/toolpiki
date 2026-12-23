'use client';

import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';

// 'YYYY-MM-DD'는 new Date(str)로 파싱하면 UTC 기준이라 시간대에 따라 하루가 밀릴 수 있음 → 로컬 날짜로 직접 파싱
type YMD = { y: number; m: number; d: number }; // m: 0~11

function daysInMonth(y: number, m: number): number {
  const date = new Date(0);
  date.setUTCFullYear(y, m + 1, 0);
  return date.getUTCDate();
}

function parseYMD(str: string): YMD | null {
  const match = /^(\d{4,})-(\d{2})-(\d{2})$/.exec(str);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const d = Number(match[3]);
  if (m < 0 || m > 11 || d < 1 || d > daysInMonth(y, m)) return null;
  return { y, m, d };
}

function toLocalDate({ y, m, d }: YMD): Date {
  const date = new Date(2000, 0, 1);
  date.setFullYear(y, m, d); // 0~99년이 1900년대로 바뀌지 않도록 setFullYear 사용
  return date;
}

function formatYMD(date: Date): string {
  const y = String(date.getFullYear()).padStart(4, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function todayString(): string {
  return formatYMD(new Date());
}

// 서머타임 영향 없이 날짜 단위 일련번호 계산
function dayNumber({ y, m, d }: YMD): number {
  const date = new Date(0);
  date.setUTCFullYear(y, m, d);
  return Math.round(date.getTime() / 86400000);
}

// n개월 뒤 같은 날 (해당 월에 그 날이 없으면 말일로 보정)
function addMonthsClamped({ y, m, d }: YMD, n: number): YMD {
  const total = y * 12 + m + n;
  const ty = Math.floor(total / 12);
  const tm = total - ty * 12;
  return { y: ty, m: tm, d: Math.min(d, daysInMonth(ty, tm)) };
}

// 달력 기준 년/개월/일 차이 (from <= to)
function calendarDiff(from: YMD, to: YMD): { years: number; months: number; days: number } {
  let totalMonths = (to.y - from.y) * 12 + (to.m - from.m);
  if (totalMonths > 0 && dayNumber(addMonthsClamped(from, totalMonths)) > dayNumber(to)) {
    totalMonths -= 1;
  }
  if (totalMonths < 0) totalMonths = 0;
  const anchor = addMonthsClamped(from, totalMonths);
  return {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
    days: dayNumber(to) - dayNumber(anchor),
  };
}

export function DateCalculator() {
  const [startDate, setStartDate] = useState(todayString);
  const [endDate, setEndDate] = useState('');
  const [addDays, setAddDays] = useState('');
  const [mode, setMode] = useState<'diff' | 'add'>('diff');

  // 날짜 차이 계산
  const dateDiff = useMemo(() => {
    const start = parseYMD(startDate);
    const end = parseYMD(endDate);
    if (!start || !end) return null;

    const diffDays = dayNumber(end) - dayNumber(start);
    const absDays = Math.abs(diffDays);
    const { years, months, days } =
      diffDays >= 0 ? calendarDiff(start, end) : calendarDiff(end, start);
    const weeks = Math.floor(absDays / 7);

    return {
      days: diffDays,
      absDays,
      years,
      months,
      remainingDays: days,
      weeks,
      hours: absDays * 24,
      isPast: diffDays < 0,
    };
  }, [startDate, endDate]);

  // 날짜 더하기/빼기 결과
  const addResult = useMemo(() => {
    const base = parseYMD(startDate);
    if (!base) return null;

    const days = addDays === '' ? 0 : parseInt(addDays, 10);
    if (isNaN(days)) return null;

    const date = toLocalDate(base);
    date.setDate(date.getDate() + days);
    if (isNaN(date.getTime())) return null;

    return {
      date: formatYMD(date),
      formatted: date.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long',
      }),
      days,
    };
  }, [startDate, addDays]);

  const setToday = () => {
    setStartDate(todayString());
  };

  return (
    <div className="space-y-2">
      {/* 모드 선택 */}
      <div className="flex gap-2">
        <Button
          variant={mode === 'diff' ? 'primary' : 'secondary'}
          onClick={() => setMode('diff')}
        >
          날짜 차이 계산
        </Button>
        <Button
          variant={mode === 'add' ? 'primary' : 'secondary'}
          onClick={() => setMode('add')}
        >
          날짜 더하기/빼기
        </Button>
      </div>

      {mode === 'diff' ? (
        <>
          {/* 날짜 차이 계산 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  시작일
                </label>
                <Button variant="ghost" size="sm" onClick={setToday}>
                  오늘
                </Button>
              </div>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  종료일
                </label>
              </div>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          {/* 결과 */}
          {dateDiff && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <ResultCard
                label="총 일수"
                value={`${dateDiff.absDays}일`}
                highlight
              />
              <ResultCard label="총 주수" value={`${dateDiff.weeks}주`} />
              <ResultCard label="총 시간" value={`${dateDiff.hours}시간`} />
              <ResultCard
                label="상세"
                value={`${dateDiff.years}년 ${dateDiff.months}개월 ${dateDiff.remainingDays}일`}
              />
            </div>
          )}

          {dateDiff && (
            <p className="text-center text-gray-600 dark:text-gray-400">
              {dateDiff.isPast ? (
                <>
                  종료일이 시작일보다{' '}
                  <strong className="text-red-500">{dateDiff.absDays}일 전</strong>
                  입니다.
                </>
              ) : dateDiff.days === 0 ? (
                '같은 날짜입니다.'
              ) : (
                <>
                  시작일로부터{' '}
                  <strong className="text-blue-600 dark:text-blue-400">
                    {dateDiff.absDays}일 후
                  </strong>
                  입니다.
                </>
              )}
            </p>
          )}
        </>
      ) : (
        <>
          {/* 날짜 더하기/빼기 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  기준일
                </label>
                <Button variant="ghost" size="sm" onClick={setToday}>
                  오늘
                </Button>
              </div>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  더하거나 뺄 일수
                </label>
              </div>
              <Input
                type="number"
                value={addDays}
                onChange={(e) => setAddDays(e.target.value)}
                placeholder="양수: 더하기, 음수: 빼기"
              />
            </div>
          </div>

          {/* 빠른 버튼 */}
          <div className="flex flex-wrap gap-2">
            {[7, 30, 90, 180, 365, -7, -30].map((days) => (
              <Button
                key={days}
                variant="secondary"
                size="sm"
                onClick={() => setAddDays(String(days))}
              >
                {days > 0 ? `+${days}일` : `${days}일`}
              </Button>
            ))}
          </div>

          {/* 결과 */}
          {addResult && (
            <Card variant="bordered" className="p-4 text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                결과 날짜
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {addResult.formatted}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {addResult.date}
              </p>
            </Card>
          )}
        </>
      )}

      <SeoContent />
    </div>
  );
}

function ResultCard({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <Card
      variant="bordered"
      className={`p-4 text-center ${
        highlight ? 'border-blue-500 dark:border-blue-400' : ''
      }`}
    >
      <div
        className={`text-xl font-bold ${
          highlight
            ? 'text-blue-600 dark:text-blue-400'
            : 'text-gray-900 dark:text-white'
        }`}
      >
        {value}
      </div>
      <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
        {label}
      </div>
    </Card>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📅 날짜 계산기란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">날짜 계산기는 두 날짜 사이의 기간을 계산하거나 특정 날짜에서 일수를 더하고 빼는 도구입니다.</strong>{' '}
          <strong>D-day, 프로젝트 일정, 계약 기간, 여행 계획</strong> 등 다양한 상황에서 활용됩니다.
          결과를 <strong>일, 주, 시간, 년/월/일</strong> 단위로 동시에 보여주어 필요한 형태로 바로 확인할 수 있습니다.
          <strong>빠른 버튼</strong>으로 7일, 30일, 90일 등을 원클릭으로 적용합니다.
          모든 계산은 브라우저 안에서 바로 처리되며, 입력한 날짜를 따로 저장하거나 전송하지 않습니다.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 핵심 포인트</p>
          <p className="text-blue-800 dark:text-blue-300">
            <strong>총 일수·총 주수·총 시간</strong>은 실제 달력(윤년, 달마다 다른 일수 포함)을 기준으로 계산한 값입니다.
            <strong>상세(년/개월/일)</strong>도 달력을 한 달씩 넘겨 가며 센 값이라, 3월 1일 → 6월 1일은 정확히 &quot;0년 3개월 0일&quot;로 표시됩니다.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법
        </h2>
        <p className="text-sm leading-relaxed mb-2 font-semibold text-gray-900 dark:text-white">날짜 차이 계산</p>
        <ol className="text-sm leading-relaxed space-y-1 list-decimal list-inside mb-4">
          <li>상단에서 <strong>날짜 차이 계산</strong> 모드를 선택합니다.</li>
          <li>시작일을 고릅니다. 기본값은 오늘이며, <strong>오늘</strong> 버튼으로 언제든 되돌릴 수 있습니다.</li>
          <li>종료일을 선택하면 총 일수, 총 주수, 총 시간, 상세(년/개월/일)가 바로 표시됩니다.</li>
          <li>아래 안내 문구에서 종료일이 시작일보다 며칠 후인지(또는 며칠 전인지) 확인합니다.</li>
        </ol>
        <p className="text-sm leading-relaxed mb-2 font-semibold text-gray-900 dark:text-white">날짜 더하기/빼기</p>
        <ol className="text-sm leading-relaxed space-y-1 list-decimal list-inside">
          <li><strong>날짜 더하기/빼기</strong> 모드로 바꾼 뒤 기준일을 정합니다.</li>
          <li>더할 일수는 양수, 뺄 일수는 음수로 입력합니다. +7, +30, +90, +180, +365, -7, -30 빠른 버튼도 쓸 수 있습니다.</li>
          <li>결과 날짜가 요일과 함께(예: 2026년 3월 2일 월요일) 표시되고, 그 아래에 YYYY-MM-DD 형식도 함께 나옵니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 결과 항목 읽는 법
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          예시로 시작일 2026-03-01, 종료일 2026-06-01을 넣으면 3월(31일) + 4월(30일) + 5월(31일) = 92일이 나옵니다. 각 항목은 다음처럼 계산됩니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">항목</th>
                <th className="text-left py-2 px-2">계산 방식</th>
                <th className="text-left py-2 px-2">예시 결과</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">총 일수</td><td className="py-2 px-2">종료일 − 시작일 (달력 기준)</td><td className="py-2 px-2">92일</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">총 주수</td><td className="py-2 px-2">총 일수 ÷ 7 (나머지 버림)</td><td className="py-2 px-2">13주</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">총 시간</td><td className="py-2 px-2">총 일수 × 24</td><td className="py-2 px-2">2208시간</td></tr>
              <tr><td className="py-2 px-2 font-medium">상세</td><td className="py-2 px-2">시작일에서 달력을 한 달씩 넘겨 센 년/개월 + 남은 일수</td><td className="py-2 px-2">0년 3개월 0일</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          시작일의 날짜가 해당 월에 없으면(예: 1월 31일 + 1개월) 그 달의 말일로 맞춰 셉니다. 그래서 1월 31일 → 3월 1일(평년)은 &quot;0년 1개월 1일&quot;로 표시됩니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 날짜 계산 활용 예시
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">상황</th>
                <th className="text-left py-2 px-2">모드</th>
                <th className="text-left py-2 px-2">예시</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">D-day 계산</td><td>날짜 차이</td><td>시험일까지 며칠 남았나?</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">계약 만료일</td><td>날짜 더하기</td><td>오늘부터 365일 후는?</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">재직 기간</td><td>날짜 차이</td><td>입사일~오늘 근무 일수</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">반품·환불 기한</td><td>날짜 더하기</td><td>수령일 + 7일은 무슨 요일?</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">임신 주수 확인</td><td>날짜 차이</td><td>기준일부터 오늘까지 몇 주? (의료 판단은 병원 기준)</td></tr>
              <tr><td className="py-2 px-2 font-medium">일정 역산</td><td>날짜 빼기</td><td>여행 30일 전 예약 시작일</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧮 날짜 차이 vs 양편넣기(포함 계산)
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          이 도구의 날짜 차이는 <strong>종료일에서 시작일을 뺀 값</strong>입니다. 즉 시작일은 세고 종료일은 세지 않는 방식이라, 3월 1일부터 3월 10일까지는 9일로 나옵니다.
          반면 근무 일수나 행사 기간처럼 첫날과 마지막 날을 모두 세는 경우(흔히 &quot;양편넣기&quot;라고 부름)에는 결과에 1을 더해야 합니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">상황</th>
                <th className="text-left py-2 px-2">세는 방식</th>
                <th className="text-left py-2 px-2">3/1 ~ 3/10 예시</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">D-day, 남은 기간</td><td className="py-2 px-2">결과 그대로</td><td className="py-2 px-2">9일</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">숙박 (박 수)</td><td className="py-2 px-2">결과 그대로</td><td className="py-2 px-2">9박</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">행사·전시 기간 (일 수)</td><td className="py-2 px-2">결과 + 1</td><td className="py-2 px-2">10일</td></tr>
              <tr><td className="py-2 px-2 font-medium">연애 기념일 (만난 날 = 1일)</td><td className="py-2 px-2">결과 + 1</td><td className="py-2 px-2">10일째</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          ※ 계약·법정 기간은 첫날을 포함하는지 여부가 계약서나 관련 규정에 따라 달라질 수 있습니다. 이 도구의 결과는 참고용으로 활용하고, 중요한 기한은 해당 문서를 직접 확인하세요.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 날짜 계산 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>영업일 계산</strong>: 총 일수에서 주말(2/7)을 대략 빼면 영업일 추정 가능</li>
          <li><strong>윤년 주의</strong>: 2월 29일이 포함된 기간은 1년 = 366일</li>
          <li><strong>시차 고려</strong>: 해외 일정은 시간대 변환도 함께 확인</li>
          <li><strong>음력 변환</strong>: 음력 변환이 필요하면 별도 음력 변환기를 검색해보세요</li>
          <li><strong>요일 확인</strong>: 더하기 모드에 0을 입력하면 기준일 자체의 요일을 확인할 수 있습니다</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🗓️ 2026년 주요 D-day 목록
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">이벤트</th>
                <th className="text-left py-2 px-2">날짜</th>
                <th className="text-left py-2 px-2">비고</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">설날</td><td className="font-mono">2026.02.17</td><td>음력 1월 1일 (화)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">추석</td><td className="font-mono">2026.09.25</td><td>음력 8월 15일 (금)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">대학수학능력시험</td><td className="font-mono">2026.11.19</td><td>목요일 (시행일은 매년 공고로 확정)</td></tr>
              <tr><td className="py-2 px-2 font-medium">크리스마스</td><td className="font-mono">2026.12.25</td><td>금요일</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">※ 음력 날짜는 연도마다 달라지므로 참고용입니다.</p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💕 기념일 계산법
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          연인, 부부 기념일을 계산할 때 가장 많이 찾는 날짜입니다. &quot;날짜 더하기&quot; 모드에서 만난 날을 시작일로 설정하세요.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>100일</strong>: 시작일 + 99일 (만난 날이 1일째)</li>
          <li><strong>200일</strong>: 시작일 + 199일</li>
          <li><strong>300일</strong>: 시작일 + 299일</li>
          <li><strong>1주년</strong>: 시작일 + 365일 (윤년 포함 시 366일)</li>
          <li><strong>1000일</strong>: 시작일 + 999일 (약 2년 9개월)</li>
        </ul>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">팁: 만난 날을 1일로 세는 게 일반적이므로 원하는 일수에서 1을 빼고 더하세요.</p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 주의사항과 한계
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>공휴일·주말 미반영</strong>: 모든 날을 동일하게 세므로 영업일(근무일) 수는 직접 보정해야 합니다.</li>
          <li><strong>월말 기준 보정</strong>: 상세 값에서 시작일이 29~31일이면 짧은 달은 말일로 맞춰 세므로, 다른 계산 방식과 하루 정도 다를 수 있습니다.</li>
          <li><strong>날짜 단위 계산</strong>: 시각(몇 시 몇 분)은 입력하지 않으며, 총 시간은 하루를 24시간으로 단순 계산한 값입니다. 서머타임 등 시간대 변화는 반영하지 않습니다.</li>
          <li><strong>양력 기준</strong>: 음력 날짜 입력이나 음력 기념일 계산은 지원하지 않습니다.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '과거 날짜도 계산할 수 있나요?',
            answer: '네, "날짜 더하기/빼기" 모드에서 음수를 입력하면 과거 날짜를 계산합니다. 예: -30 입력 시 30일 전 날짜.',
          },
          {
            question: '종료일을 시작일보다 앞 날짜로 넣으면 어떻게 되나요?',
            answer: '오류 없이 계산됩니다. 총 일수는 절댓값으로 표시되고, 아래 안내 문구에 "종료일이 시작일보다 N일 전"이라고 빨간색으로 알려줍니다.',
          },
          {
            question: '상세(년/개월/일)는 어떻게 계산되나요?',
            answer: '시작일부터 달력을 한 달씩 넘겨 가며 종료일을 넘지 않는 최대 개월 수를 구하고, 남은 기간을 일수로 표시합니다. 윤년과 달마다 다른 일수가 그대로 반영되며, 31일처럼 해당 월에 없는 날짜는 그 달 말일로 맞춰 셉니다.',
          },
          {
            question: '몇 년 뒤나 아주 먼 과거 날짜도 계산되나요?',
            answer: '날짜 입력 칸에서 선택할 수 있는 범위라면 계산됩니다. 일수 입력 칸에 3650처럼 큰 숫자를 넣으면 약 10년 뒤 날짜도 확인할 수 있습니다.',
          },
        ]}
      />
    </div>
  );
}
