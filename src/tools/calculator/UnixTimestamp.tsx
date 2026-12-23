'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { Input } from '@/components/ui/Input';
import { FaqSection } from '@/components/ui/FaqItem';

export function UnixTimestamp() {
  const [currentTimestamp, setCurrentTimestamp] = useState(Math.floor(Date.now() / 1000));
  const [inputTimestamp, setInputTimestamp] = useState('');
  const [inputDate, setInputDate] = useState('');
  const [inputTime, setInputTime] = useState('');
  const [convertedDate, setConvertedDate] = useState<Date | null>(null);
  const [convertedTimestamp, setConvertedTimestamp] = useState<number | null>(null);

  // 실시간 타임스탬프 업데이트
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTimestamp(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // 날짜 입력 초기화
  useEffect(() => {
    const now = new Date();
    setInputDate(now.toISOString().split('T')[0]);
    setInputTime(now.toTimeString().slice(0, 5));
  }, []);

  const timestampToDate = () => {
    const ts = parseInt(inputTimestamp);
    if (isNaN(ts)) return;

    // 밀리초인지 초인지 판단 (13자리면 밀리초)
    const timestamp = inputTimestamp.length > 10 ? ts : ts * 1000;
    setConvertedDate(new Date(timestamp));
  };

  const dateToTimestamp = () => {
    const dateTime = new Date(`${inputDate}T${inputTime}`);
    if (isNaN(dateTime.getTime())) return;

    setConvertedTimestamp(Math.floor(dateTime.getTime() / 1000));
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      weekday: 'long',
    });
  };

  const formatIso = (date: Date): string => {
    return date.toISOString();
  };

  const formatUtc = (date: Date): string => {
    return date.toUTCString();
  };

  const commonTimestamps = [
    { label: '지금', getValue: () => Math.floor(Date.now() / 1000) },
    { label: '오늘 시작', getValue: () => {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      return Math.floor(d.getTime() / 1000);
    }},
    { label: '내일 시작', getValue: () => {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      d.setHours(0, 0, 0, 0);
      return Math.floor(d.getTime() / 1000);
    }},
    { label: '1주 후', getValue: () => Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60 },
    { label: '1달 후', getValue: () => Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60 },
  ];

  return (
    <div className="space-y-2">
      {/* 현재 타임스탬프 */}
      <Card variant="bordered" className="p-6 text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">현재 Unix 타임스탬프</p>
        <div className="flex justify-center items-center gap-4">
          <p className="text-4xl font-mono font-bold text-blue-600 dark:text-blue-400">
            {currentTimestamp}
          </p>
          <CopyButton text={currentTimestamp.toString()} />
        </div>
        <p className="text-sm text-gray-500 mt-2">
          {formatDate(new Date())}
        </p>
      </Card>

      {/* 타임스탬프 → 날짜 */}
      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          타임스탬프 → 날짜
        </h3>
        <div className="flex gap-2 mb-3">
          <Input
            type="number"
            value={inputTimestamp}
            onChange={(e) => setInputTimestamp(e.target.value)}
            placeholder="1704067200 또는 1704067200000"
            className="font-mono"
          />
          <Button onClick={timestampToDate}>변환</Button>
        </div>

        <div className="flex gap-1 flex-wrap">
          {commonTimestamps.map(({ label, getValue }) => (
            <Button
              key={label}
              variant="secondary"
              size="sm"
              onClick={() => {
                const ts = getValue();
                setInputTimestamp(ts.toString());
                setConvertedDate(new Date(ts * 1000));
              }}
            >
              {label}
            </Button>
          ))}
        </div>

        {convertedDate && (
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
              <span className="text-gray-500">로컬</span>
              <span className="font-mono">{formatDate(convertedDate)}</span>
              <CopyButton text={formatDate(convertedDate)} size="sm" />
            </div>
            <div className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
              <span className="text-gray-500">ISO 8601</span>
              <span className="font-mono">{formatIso(convertedDate)}</span>
              <CopyButton text={formatIso(convertedDate)} size="sm" />
            </div>
            <div className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
              <span className="text-gray-500">UTC</span>
              <span className="font-mono">{formatUtc(convertedDate)}</span>
              <CopyButton text={formatUtc(convertedDate)} size="sm" />
            </div>
          </div>
        )}
      </Card>

      {/* 날짜 → 타임스탬프 */}
      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          날짜 → 타임스탬프
        </h3>
        <div className="flex gap-2 mb-3 flex-wrap">
          <Input
            type="date"
            value={inputDate}
            onChange={(e) => setInputDate(e.target.value)}
            className="w-auto"
          />
          <Input
            type="time"
            value={inputTime}
            onChange={(e) => setInputTime(e.target.value)}
            className="w-auto"
          />
          <Button onClick={dateToTimestamp}>변환</Button>
        </div>

        {convertedTimestamp !== null && (
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
              <span className="text-gray-500">초 (s)</span>
              <span className="font-mono">{convertedTimestamp}</span>
              <CopyButton text={convertedTimestamp.toString()} size="sm" />
            </div>
            <div className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
              <span className="text-gray-500">밀리초 (ms)</span>
              <span className="font-mono">{convertedTimestamp * 1000}</span>
              <CopyButton text={(convertedTimestamp * 1000).toString()} size="sm" />
            </div>
          </div>
        )}
      </Card>

      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg text-xs text-gray-600 dark:text-gray-400">
        <p><strong>Unix 타임스탬프</strong>: 1970년 1월 1일 00:00:00 UTC부터 경과한 초</p>
        <p>10자리 = 초 (s), 13자리 = 밀리초 (ms)</p>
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
          🕐 Unix 타임스탬프란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Unix 타임스탬프는 1970년 1월 1일 00:00:00 UTC(Unix Epoch)부터 경과한 초를 나타내는 숫자입니다.</strong>{' '}
          시간대와 무관하게 전 세계에서 <strong>동일한 시점을 표현</strong>할 수 있어 시스템 간 시간 교환에 표준으로 사용됩니다.
          이 도구는 타임스탬프와 사람이 읽을 수 있는 날짜를 상호 변환하며, <strong>초(10자리)와 밀리초(13자리)</strong>를 자동 인식합니다.
          <strong>실시간으로 현재 타임스탬프</strong>를 확인하고 복사할 수 있습니다.
        </p>

        <div className="mt-4 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 p-4 text-sm">
          <p className="font-semibold text-amber-900 dark:text-amber-200 mb-1">⚠️ 주의</p>
          <p className="text-amber-800 dark:text-amber-300"><strong>2038년 1월 19일</strong>에 32-bit 정수 타임스탬프 오버플로(Y2K38 문제)가 발생합니다. 최신 시스템은 64-bit를 사용합니다.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>현재 값 복사</strong>: 맨 위 카드에 1초마다 갱신되는 현재 타임스탬프(초)가 표시됩니다. 복사 버튼으로 바로 가져다 쓸 수 있습니다.</li>
          <li><strong>타임스탬프 → 날짜</strong>: 숫자를 입력하고 변환을 누르면 로컬 시간(요일 포함), ISO 8601, UTC 세 가지 형식으로 결과가 나옵니다. 11자리 이상이면 밀리초, 그 이하는 초로 처리합니다.</li>
          <li><strong>빠른 버튼</strong>: 지금·오늘 시작·내일 시작·1주 후·1달 후 버튼을 누르면 해당 시점의 타임스탬프가 입력되고 바로 변환됩니다. 오늘·내일 시작은 브라우저 시간대 기준 자정입니다.</li>
          <li><strong>날짜 → 타임스탬프</strong>: 날짜와 시각(시:분)을 고르고 변환을 누르면 초 단위와 밀리초 단위 값이 함께 표시됩니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 주요 타임스탬프 참조
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">날짜</th>
                <th className="text-left py-2 px-2">타임스탬프 (초)</th>
                <th className="text-left py-2 px-2">의미</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">1970-01-01</td><td className="font-mono">0</td><td>Unix Epoch (기준점)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">2000-01-01</td><td className="font-mono">946684800</td><td>Y2K</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">2038-01-19</td><td className="font-mono">2147483647</td><td>32비트 한계 (Y2K38)</td></tr>
              <tr><td className="py-2 px-2 font-medium">2100-01-01</td><td className="font-mono">4102444800</td><td>64비트로 처리 가능</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🌏 UTC와 한국 시간(KST)
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          타임스탬프 자체에는 시간대 개념이 없습니다. 항상 UTC 기준의 절대 시각이고,
          표시할 때만 지역 시간대를 적용합니다. 한국은 UTC보다 <strong>9시간 빠릅니다(UTC+9)</strong>.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">타임스탬프</th>
                <th className="text-left py-2 px-2">UTC</th>
                <th className="text-left py-2 px-2">한국 시간 (KST)</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">0</td><td>1970-01-01 00:00</td><td>1970-01-01 09:00</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2">946684800</td><td>2000-01-01 00:00</td><td>2000-01-01 09:00</td></tr>
              <tr><td className="py-2 px-2">1735689600</td><td>2025-01-01 00:00</td><td>2025-01-01 09:00</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          한국은 서머타임을 쓰지 않아 연중 항상 +9시간으로 일정합니다.
          반면 미국·유럽 사용자를 다루는 서비스라면 서머타임 때문에 시차가 계절마다 달라지므로,
          <strong>저장은 항상 UTC 타임스탬프로 하고 표시할 때만 변환</strong>하는 것이 안전합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧮 유용한 초 단위 환산
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          토큰 만료 시간이나 캐시 TTL을 설정할 때 자주 쓰는 값들입니다. 외워두면 계산할 일이 줄어듭니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">기간</th>
                <th className="text-left py-2 px-2">초</th>
                <th className="text-left py-2 px-2">주로 쓰이는 곳</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">1분</td><td className="font-mono">60</td><td>짧은 폴링 주기</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">1시간</td><td className="font-mono">3,600</td><td>액세스 토큰 만료</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">1일</td><td className="font-mono">86,400</td><td>세션 유지, 일일 캐시</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">1주</td><td className="font-mono">604,800</td><td>리프레시 토큰</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">30일</td><td className="font-mono">2,592,000</td><td>정적 리소스 캐시</td></tr>
              <tr><td className="py-1.5 px-2">1년(365일)</td><td className="font-mono">31,536,000</td><td>장기 쿠키</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💻 언어별로 단위가 다릅니다
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          초와 밀리초 혼동은 타임스탬프 버그의 가장 흔한 원인입니다. 자바스크립트와 자바는 기본이 밀리초이고,
          대부분의 서버 언어와 DB 함수는 초를 돌려줍니다. 밀리초 값을 초로 착각해 그대로 넣으면 수만 년 뒤 날짜가,
          반대로 초를 밀리초로 해석하면 1970년 1월 근처 날짜가 나옵니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">환경</th>
                <th className="text-left py-2 px-2">현재 시각 얻기</th>
                <th className="text-left py-2 px-2">단위</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">JavaScript</td><td className="font-mono">Date.now()</td><td>밀리초</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">Java</td><td className="font-mono">System.currentTimeMillis()</td><td>밀리초</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">Python</td><td className="font-mono">time.time()</td><td>초 (소수점 포함)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">Go</td><td className="font-mono">time.Now().Unix()</td><td>초</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2">MySQL</td><td className="font-mono">UNIX_TIMESTAMP()</td><td>초</td></tr>
              <tr><td className="py-1.5 px-2">Linux 셸</td><td className="font-mono">date +%s</td><td>초</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 변환할 때 알아둘 한계
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>자리수 기준 판별</strong>: 이 도구는 길이로 단위를 구분합니다. 2001년 9월 9일 이전 시각은 초 단위가 9자리 이하이므로 문제없지만, 마이크로초(16자리)나 나노초(19자리) 값은 밀리초로 잘못 해석되니 먼저 1,000이나 1,000,000으로 나눠서 넣으세요.</li>
          <li><strong>입력 시각은 로컬 기준</strong>: 날짜 → 타임스탬프 변환은 브라우저에 설정된 시간대로 해석합니다. 한국에서 2025-01-01 09:00을 넣으면 1735689600이 나옵니다. 특정 UTC 시각의 값을 구하려면 그 시각에 9시간을 더해서 입력하면 됩니다.</li>
          <li><strong>분 단위 입력</strong>: 시각 입력란은 시:분까지만 받기 때문에 날짜 → 타임스탬프 결과의 초 자리는 항상 0입니다.</li>
          <li><strong>1달 후 = 30일 후</strong>: 빠른 버튼의 1달은 달력상 한 달이 아니라 정확히 2,592,000초를 더한 값입니다. 31일이 있는 달이나 2월에는 날짜가 어긋날 수 있습니다.</li>
          <li><strong>2038년 이후 값</strong>: 브라우저는 64비트 범위로 계산하므로 2038년 이후 시각도 정상 변환됩니다. 다만 같은 값을 32비트 정수 컬럼이나 구형 시스템에 저장하면 음수로 뒤집힐 수 있습니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 타임스탬프 활용 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>디버깅</strong>: 로그의 타임스탬프를 날짜로 변환해 문제 시점 파악</li>
          <li><strong>API 검증</strong>: 토큰 만료 시간, 캐시 유효 기간 확인</li>
          <li><strong>데이터 분석</strong>: CSV/JSON의 타임스탬프를 사람이 읽을 수 있게 변환</li>
          <li><strong>시간대 주의</strong>: 타임스탬프는 항상 UTC 기준, 로컬 시간과 차이 있음</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '초와 밀리초는 어떻게 구분하나요?',
            answer: '10자리 숫자는 초(seconds), 13자리 숫자는 밀리초(milliseconds)입니다. 이 도구는 자리수를 자동으로 감지하여 변환합니다.',
          },
          {
            question: 'Y2K38 문제가 뭔가요?',
            answer: '32비트 시스템에서 초를 저장하는 한계가 2038년 1월 19일입니다. 이 날짜 이후는 오버플로우가 발생하므로 64비트 시스템 사용이 필요합니다.',
          },
          {
            question: '음수 타임스탬프는 가능한가요?',
            answer: '네, 1970년 이전 날짜는 음수 타임스탬프로 표현됩니다. 예: 1969-12-31 23:59:59 UTC는 -1입니다.',
          },
          {
            question: '변환한 시간이 9시간 차이가 나요.',
            answer: '타임스탬프는 UTC 기준이고 한국 시간(KST)은 UTC+9이기 때문입니다. 같은 타임스탬프라도 UTC로 표시하면 00:00, 한국 시간으로 표시하면 09:00이 됩니다. 어느 기준으로 보고 있는지 확인해 보세요.',
          },
          {
            question: '왜 시간을 UTC 타임스탬프로 저장하나요?',
            answer: '시간대나 서머타임에 영향받지 않는 절대 시각이라 서버·DB·클라이언트가 서로 다른 지역에 있어도 같은 시점을 가리키기 때문입니다. 저장은 UTC로 하고 화면에 보여줄 때만 지역 시간으로 바꾸는 것이 표준적인 방식입니다.',
          },
        ]}
      />
    </div>
  );
}
