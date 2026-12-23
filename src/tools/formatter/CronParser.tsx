'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

const presets = [
  { name: '매분', cron: '* * * * *' },
  { name: '매시간', cron: '0 * * * *' },
  { name: '매일 자정', cron: '0 0 * * *' },
  { name: '매일 오전 9시', cron: '0 9 * * *' },
  { name: '매주 월요일', cron: '0 0 * * 1' },
  { name: '매월 1일', cron: '0 0 1 * *' },
  { name: '평일 오전 9시', cron: '0 9 * * 1-5' },
  { name: '5분마다', cron: '*/5 * * * *' },
  { name: '30분마다', cron: '*/30 * * * *' },
  { name: '매시 15분', cron: '15 * * * *' },
];

const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
const monthNames = ['', '1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];

export function CronParser() {
  const [cronExpression, setCronExpression] = useState('0 9 * * 1-5');
  const [description, setDescription] = useState('');
  const [nextRuns, setNextRuns] = useState<string[]>([]);
  const [error, setError] = useState('');
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const parseCronField = (field: string, min: number, max: number): number[] => {
    const values: number[] = [];

    if (field === '*') {
      for (let i = min; i <= max; i++) values.push(i);
      return values;
    }

    const parts = field.split(',');
    for (const part of parts) {
      if (part.includes('/')) {
        const [range, step] = part.split('/');
        const stepNum = parseInt(step);
        let start = min;
        let end = max;
        if (range !== '*') {
          if (range.includes('-')) {
            [start, end] = range.split('-').map(Number);
          } else {
            start = parseInt(range);
          }
        }
        for (let i = start; i <= end; i += stepNum) {
          values.push(i);
        }
      } else if (part.includes('-')) {
        const [start, end] = part.split('-').map(Number);
        for (let i = start; i <= end; i++) values.push(i);
      } else {
        values.push(parseInt(part));
      }
    }
    return [...new Set(values)].sort((a, b) => a - b);
  };

  const describeCron = (cron: string): string => {
    const parts = cron.trim().split(/\s+/);
    if (parts.length !== 5) return '올바른 형식: 분 시 일 월 요일 (5개 필드)';

    const [minute, hour, dayOfMonth, month, dayOfWeek] = parts;
    const descriptions: string[] = [];

    // 분
    if (minute === '*') descriptions.push('매분');
    else if (minute.startsWith('*/')) descriptions.push(`${minute.slice(2)}분마다`);
    else descriptions.push(`${minute}분에`);

    // 시
    if (hour === '*') descriptions.push('매시간');
    else if (hour.startsWith('*/')) descriptions.push(`${hour.slice(2)}시간마다`);
    else descriptions.push(`${hour}시`);

    // 일
    if (dayOfMonth !== '*') {
      if (dayOfMonth.includes('-')) {
        const [start, end] = dayOfMonth.split('-');
        descriptions.push(`${start}일~${end}일`);
      } else {
        descriptions.push(`${dayOfMonth}일`);
      }
    }

    // 월
    if (month !== '*') {
      const months = parseCronField(month, 1, 12);
      descriptions.push(months.map(m => monthNames[m]).join(', '));
    }

    // 요일
    if (dayOfWeek !== '*') {
      if (dayOfWeek === '1-5') descriptions.push('평일');
      else if (dayOfWeek === '0,6' || dayOfWeek === '6,0') descriptions.push('주말');
      else {
        const days = parseCronField(dayOfWeek, 0, 6);
        descriptions.push(days.map(d => dayNames[d] + '요일').join(', '));
      }
    }

    return descriptions.join(' ');
  };

  const calculateNextRuns = (cron: string, count: number = 5): Date[] => {
    const parts = cron.trim().split(/\s+/);
    if (parts.length !== 5) return [];

    const [minute, hour, dayOfMonth, month, dayOfWeek] = parts;
    const minutes = parseCronField(minute, 0, 59);
    const hours = parseCronField(hour, 0, 23);
    const days = parseCronField(dayOfMonth, 1, 31);
    const months = parseCronField(month, 1, 12);
    const daysOfWeek = parseCronField(dayOfWeek, 0, 6);

    const monthSet = new Set(months);
    const daySet = new Set(days);
    // 7 is an alias for Sunday (0)
    const dowSet = new Set(daysOfWeek.map((d) => (d === 7 ? 0 : d)));
    // Vixie cron: if both day-of-month and day-of-week are restricted (not starting with '*'),
    // a day matches when EITHER field matches (OR). Otherwise both must match (AND).
    const domRestricted = !dayOfMonth.startsWith('*');
    const dowRestricted = !dayOfWeek.startsWith('*');

    const results: Date[] = [];
    const now = new Date();
    const startDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Iterate day by day, then by matching hour/minute. ~4 years cap covers Feb 29 schedules.
    const maxDays = 366 * 4 + 1;

    for (let i = 0; i < maxDays && results.length < count; i++) {
      const day = new Date(startDay.getFullYear(), startDay.getMonth(), startDay.getDate() + i);
      if (!monthSet.has(day.getMonth() + 1)) continue;

      const domMatch = daySet.has(day.getDate());
      const dowMatch = dowSet.has(day.getDay());
      const dayMatches = domRestricted && dowRestricted ? domMatch || dowMatch : domMatch && dowMatch;
      if (!dayMatches) continue;

      for (const h of hours) {
        for (const m of minutes) {
          const run = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
          // Skip times that do not exist locally (e.g. DST gaps)
          if (run.getHours() !== h || run.getMinutes() !== m) continue;
          if (run.getTime() <= now.getTime()) continue;
          results.push(run);
          if (results.length >= count) return results;
        }
      }
    }

    return results;
  };

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      try {
        const desc = describeCron(cronExpression);
        setDescription(desc);

        const runs = calculateNextRuns(cronExpression, 5);
        setNextRuns(runs.map(d =>
          d.toLocaleString('ko-KR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            weekday: 'short',
            hour: '2-digit',
            minute: '2-digit',
          })
        ));
        setError('');
      } catch {
        setError('올바르지 않은 Cron 표현식입니다');
        setDescription('');
        setNextRuns([]);
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [cronExpression]);

  return (
    <div className="space-y-4">
      <Card variant="bordered" className="p-4">
        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Cron 표현식
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={cronExpression}
                onChange={(e) => setCronExpression(e.target.value)}
                className="flex-1 px-3 py-2 font-mono text-lg border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                placeholder="* * * * *"
              />
              <CopyButton text={cronExpression} />
            </div>
          </div>
        </div>
        <div className="mt-2 grid grid-cols-5 gap-2 text-xs text-center text-gray-500">
          <span>분 (0-59)</span>
          <span>시 (0-23)</span>
          <span>일 (1-31)</span>
          <span>월 (1-12)</span>
          <span>요일 (0-6)</span>
        </div>
      </Card>

      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => (
          <Button
            key={preset.cron}
            variant={cronExpression === preset.cron ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setCronExpression(preset.cron)}
          >
            {preset.name}
          </Button>
        ))}
      </div>

      {error ? (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg">
          {error}
        </div>
      ) : (
        <>
          {description && (
            <Card variant="bordered" className="p-4">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">설명</h3>
              <p className="text-lg font-medium">{description}</p>
            </Card>
          )}

          {nextRuns.length > 0 && (
            <Card variant="bordered" className="p-4">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                다음 실행 시간
              </h3>
              <div className="space-y-2">
                {nextRuns.map((run, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 py-2 border-b border-gray-100 dark:border-gray-800 last:border-0"
                  >
                    <span className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center text-xs">
                      {idx + 1}
                    </span>
                    <span className="font-mono">{run}</span>
                  </div>
                ))}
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
          ⏰ Cron 표현식, 머리 아프지 않게 풀어보기
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Cron 표현식을 한국어로 풀이하고 다음 실행 시각 5개를 미리 보여줍니다.</strong>{' '}
          <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">0 9 * * 1-5</code> 같은 별표투성이 문자열을 매번 검색할 필요가 없습니다.
          <strong>AWS EventBridge</strong>, <strong>GitHub Actions schedule</strong>, <strong>Kubernetes CronJob</strong>, Spring <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">@Scheduled</code>, crontab까지 거의 모든 표기를 분 단위로 해석합니다.
          입력은 <strong>브라우저 안에서만 처리</strong>되므로 운영 스크립트 검증에도 안전합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>표현식 입력</strong>: 입력칸에 분·시·일·월·요일 순서로 5개 필드를 공백으로 구분해 적습니다. 처음 접속하면 예시로 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'0 9 * * 1-5'}</code>가 들어 있습니다.</li>
          <li><strong>프리셋 활용</strong>: 매분, 매시간, 매일 자정, 평일 오전 9시, 5분마다 등 10가지 버튼을 누르면 해당 표현식이 바로 채워집니다. 처음부터 쓰기보다 비슷한 프리셋을 고른 뒤 숫자만 바꾸는 편이 실수가 적습니다.</li>
          <li><strong>설명 확인</strong>: 입력을 멈추고 잠시 기다리면 &quot;0분에 9시 평일&quot;처럼 필드별 의미가 한국어로 풀이됩니다.</li>
          <li><strong>다음 실행 시각 검토</strong>: 지금 시각 이후 실제로 실행될 시각 최대 5개가 날짜·요일과 함께 표시됩니다. 예상한 요일과 시간이 맞는지 눈으로 확인하세요.</li>
          <li><strong>복사</strong>: 입력칸 옆 복사 버튼으로 표현식을 클립보드에 담아 crontab이나 설정 파일에 붙여 넣습니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 5개 필드 한눈에 보기
        </h2>
        <div className="text-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b dark:border-gray-700">
                  <th className="text-left py-2 px-2">필드</th>
                  <th className="text-left py-2 px-2">범위</th>
                  <th className="text-left py-2 px-2">특수문자</th>
                  <th className="text-left py-2 px-2">예시</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">분</td><td>0-59</td><td>* , - /</td><td>0, 30, */5</td></tr>
                <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">시</td><td>0-23</td><td>* , - /</td><td>9, 0-8, */2</td></tr>
                <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">일</td><td>1-31</td><td>* , - /</td><td>1, 15, 1-7</td></tr>
                <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">월</td><td>1-12</td><td>* , - /</td><td>1, 6-8, */3</td></tr>
                <tr><td className="py-2 px-2">요일</td><td>0-6</td><td>* , - /</td><td>0(일), 1-5</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔣 특수문자 4가지의 원리
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          cron은 매분 현재 시각을 다섯 필드와 비교해 모두 맞으면 작업을 실행하는 방식입니다. 각 필드에 들어가는 값은 결국 &quot;허용되는 숫자 목록&quot;이고, 특수문자는 그 목록을 짧게 적는 문법일 뿐입니다.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong className="text-gray-900 dark:text-white">* (별표)</strong>: 해당 필드의 모든 값. 분 필드의 *는 0~59분 전부를 뜻합니다.</li>
          <li><strong className="text-gray-900 dark:text-white">, (쉼표)</strong>: 값을 나열합니다. <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">{'0 9,18 * * *'}</code>는 매일 9시와 18시 정각입니다.</li>
          <li><strong className="text-gray-900 dark:text-white">- (하이픈)</strong>: 범위를 지정합니다. 시 필드의 9-18은 9시부터 18시까지 매시간입니다.</li>
          <li><strong className="text-gray-900 dark:text-white">/ (슬래시)</strong>: 시작값부터 일정 간격으로 건너뜁니다. */10은 0, 10, 20…분이고, 5-59/15처럼 범위와 함께 쓰면 5, 20, 35, 50분이 됩니다.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          참고로 */7처럼 60의 약수가 아닌 간격은 매시 56분 다음 실행이 다음 시간 0분이 되어 간격이 4분으로 짧아집니다. 슬래시는 &quot;마지막 실행으로부터 N분 뒤&quot;가 아니라 &quot;필드 안에서 N의 배수 위치&quot;라는 점을 기억하면 헷갈리지 않습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 자주 쓰는 패턴
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
          <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded font-mono text-xs">
            <span className="text-blue-600 dark:text-blue-400">0 9 * * 1-5</span>
            <span className="ml-2 text-gray-500">평일 오전 9시 (출근 알림)</span>
          </div>
          <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded font-mono text-xs">
            <span className="text-blue-600 dark:text-blue-400">0 0 1 * *</span>
            <span className="ml-2 text-gray-500">매월 1일 자정 (정산 배치)</span>
          </div>
          <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded font-mono text-xs">
            <span className="text-blue-600 dark:text-blue-400">*/15 * * * *</span>
            <span className="ml-2 text-gray-500">15분마다 (헬스체크)</span>
          </div>
          <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded font-mono text-xs">
            <span className="text-blue-600 dark:text-blue-400">0 */2 * * *</span>
            <span className="ml-2 text-gray-500">2시간마다 (백업)</span>
          </div>
          <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded font-mono text-xs">
            <span className="text-blue-600 dark:text-blue-400">30 3 * * 0</span>
            <span className="ml-2 text-gray-500">일요일 새벽 3시 30분</span>
          </div>
          <div className="p-2 bg-gray-50 dark:bg-gray-800/50 rounded font-mono text-xs">
            <span className="text-blue-600 dark:text-blue-400">0 0,12 * * *</span>
            <span className="ml-2 text-gray-500">매일 자정과 정오</span>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 자주 빠지는 함정
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>요일과 일을 둘 다 지정</strong>: 표준 cron에서는 OR 조건이 됩니다. 매월 15일 + 매주 금요일을 동시에 쓰면 둘 중 하나라도 맞으면 실행되어 의도와 다르게 동작할 수 있어요.</li>
          <li><strong>2월 30일 같은 존재하지 않는 날짜</strong>: 0 0 30 2 *처럼 쓰면 절대 실행되지 않습니다. 마지막 날을 원하면 L 확장 문법(Quartz 등)을 지원하는 환경인지 먼저 확인하세요.</li>
          <li><strong>매주 일요일은 0과 7 둘 다 가능</strong>: 시스템에 따라 다르므로 안전하게 0을 쓰세요.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 플랫폼별 표기 차이
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          같은 &quot;cron&quot;이라도 환경마다 필드 수와 지원 문법이 다릅니다. 이 도구는 리눅스 crontab과 같은 5필드 표기를 기준으로 해석하므로, 다른 환경의 표현식은 5필드 부분만 떼어 확인하는 것이 좋습니다. 아래 표는 일반적인 기준이며 세부 사항은 각 서비스의 공식 문서를 확인하세요.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">
                <th className="text-left py-2 px-2">환경</th>
                <th className="text-left py-2 px-2">필드 구성</th>
                <th className="text-left py-2 px-2">특징</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">Linux crontab</td><td className="py-2 px-2">5필드</td><td className="py-2 px-2">서버의 시스템 타임존 기준</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">GitHub Actions</td><td className="py-2 px-2">5필드</td><td className="py-2 px-2">UTC 기준, 최소 간격 5분, 부하가 몰리면 지연될 수 있음</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">Kubernetes CronJob</td><td className="py-2 px-2">5필드</td><td className="py-2 px-2">spec.timeZone으로 시간대 지정 가능</td></tr>
              <tr className="border-b border-gray-100 dark:border-gray-800"><td className="py-2 px-2">AWS EventBridge</td><td className="py-2 px-2">6필드 (연도 추가)</td><td className="py-2 px-2">일·요일 중 하나는 ?로 비워야 함</td></tr>
              <tr><td className="py-2 px-2">Spring / Quartz</td><td className="py-2 px-2">6필드 (맨 앞 초)</td><td className="py-2 px-2">L, W, # 등 확장 문법 지원</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔍 이 도구의 한계
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>미리보기 범위</strong>: 다음 실행 시각은 현재 시각부터 약 4년 안에서 찾습니다. 매월·매년 일정은 물론 2월 29일 같은 윤년 일정도 표시되며, 0 0 30 2 *처럼 존재하지 않는 날짜는 목록이 비어 보입니다.</li>
          <li><strong>일·요일 동시 지정</strong>: 일과 요일이 둘 다 *가 아니면 표준(Vixie) cron처럼 둘 중 하나만 맞아도 실행되는 OR 조건으로 계산합니다. 한쪽이 *이면 나머지 필드만 기준이 됩니다.</li>
          <li><strong>확장 문법 미지원</strong>: 6필드 표현식, MON·JAN 같은 영문 이름, L·W·#·? 같은 Quartz 문법은 해석하지 않습니다.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 p-4 text-sm">
        <p className="font-semibold text-amber-900 dark:text-amber-200 mb-1">⚠️ 타임존 체크리스트</p>
        <p className="text-amber-800 dark:text-amber-300">
          <strong>cron은 시스템 타임존</strong>을 따릅니다. UTC 서버에서 KST 오전 9시에 돌리려면 <code className="px-1 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-xs font-mono">0 0 * * *</code>로 적어야 합니다.
          AWS EventBridge·GitHub Actions는 <strong>UTC 고정</strong>이니 환경별로 한 번 더 점검하세요.
        </p>
      </div>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: 'Cron과 Crontab의 차이가 정확히 뭔가요?',
            answer: 'Cron은 백그라운드에서 돌아가는 스케줄링 데몬이고, Crontab은 사용자가 어떤 명령을 언제 실행할지 적어두는 설정 파일입니다. 터미널에서 crontab -e로 편집, crontab -l로 확인할 수 있고, 각 사용자별로 별도의 crontab을 가집니다.',
          },
          {
            question: '초 단위로 더 자주 돌리려면 어떻게 해야 하나요?',
            answer: '표준 cron은 분 단위가 최소 단위입니다. 1초 간격이 필요하면 Spring @Scheduled, Quartz, node-cron(6필드 모드), Kubernetes의 별도 워크어라운드 같은 확장 구현을 써야 하고, 이때는 표현식 앞에 초 필드가 하나 더 붙어 6칸이 됩니다.',
          },
          {
            question: '서버 시간대가 UTC인데 9시 KST에 돌리고 싶어요',
            answer: 'cron 자체는 시스템 타임존을 따라가므로 UTC 서버라면 KST 9시 = UTC 0시, 즉 0 0 * * *로 적어야 합니다. AWS EventBridge처럼 명시적으로 cron(0 0 * * ? *) 형태와 UTC가 고정인 서비스도 있어 환경별로 한 번씩 점검이 필요합니다.',
          },
          {
            question: '이 도구가 보여주는 다음 실행 시간은 어디 기준인가요?',
            answer: '브라우저가 인식한 사용자의 로컬 타임존입니다. 한국에서 접속하면 KST 기준으로 계산되니, UTC 서버에 배포할 cron을 작성한다면 시간대 차이를 한 번 더 점검하세요.',
          },
          {
            question: '@daily, @hourly 같은 단축 표기도 해석되나요?',
            answer: '아니요. 이 도구는 숫자로 된 5필드 표현식만 해석합니다. @daily는 0 0 * * *, @hourly는 0 * * * *, @weekly는 0 0 * * 0과 같은 의미이니 숫자 표기로 바꿔 넣으면 확인할 수 있습니다.',
          },
        ]}
      />
    </div>
  );
}
