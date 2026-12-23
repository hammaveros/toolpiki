'use client';

import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FaqSection } from '@/components/ui/FaqItem';

interface MeetingInput {
  participants: string;
  duration: string;
  avgSalary: string;
}

export function MeetingCostCalculator() {
  const [input, setInput] = useState<MeetingInput>({
    participants: '',
    duration: '',
    avgSalary: '5000',
  });

  const result = useMemo(() => {
    const participants = parseInt(input.participants) || 0;
    const duration = parseInt(input.duration) || 0;
    const avgSalary = parseInt(input.avgSalary) || 0;

    if (participants === 0 || duration === 0 || avgSalary === 0) {
      return null;
    }

    // 연봉 → 시급 계산 (연 2080 근무시간 기준: 52주 × 40시간)
    const hourlyRate = avgSalary * 10000 / 2080;
    const minuteRate = hourlyRate / 60;

    // 회의 비용 계산
    const totalMinutes = participants * duration;
    const totalCost = totalMinutes * minuteRate;

    // 월간 비용 (주 5일 기준, 매일 이 회의가 있다면)
    const monthlyCost = totalCost * 22;

    return {
      totalCost: Math.round(totalCost),
      hourlyRate: Math.round(hourlyRate),
      totalManHours: (totalMinutes / 60).toFixed(1),
      monthlyCost: Math.round(monthlyCost),
    };
  }, [input]);

  const handleChange = (field: keyof MeetingInput) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const presetSalaries = [
    { label: '3천만원', value: '3000' },
    { label: '5천만원', value: '5000' },
    { label: '7천만원', value: '7000' },
    { label: '1억원', value: '10000' },
  ];

  const presetDurations = [
    { label: '30분', value: '30' },
    { label: '1시간', value: '60' },
    { label: '1.5시간', value: '90' },
    { label: '2시간', value: '120' },
  ];

  return (
    <div className="space-y-2">
      {/* 참여자 수 */}
      <Input
        label="참여 인원"
        type="number"
        min="1"
        value={input.participants}
        onChange={handleChange('participants')}
        placeholder="예: 5"
      />

      {/* 회의 시간 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          회의 시간 (분)
        </label>
        <div className="flex gap-2 mb-2">
          {presetDurations.map((preset) => (
            <Button
              key={preset.value}
              variant={input.duration === preset.value ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setInput((prev) => ({ ...prev, duration: preset.value }))}
            >
              {preset.label}
            </Button>
          ))}
        </div>
        <Input
          type="number"
          min="1"
          value={input.duration}
          onChange={handleChange('duration')}
          placeholder="직접 입력"
        />
      </div>

      {/* 평균 연봉 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          평균 연봉 (만원)
        </label>
        <div className="flex gap-2 mb-2">
          {presetSalaries.map((preset) => (
            <Button
              key={preset.value}
              variant={input.avgSalary === preset.value ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setInput((prev) => ({ ...prev, avgSalary: preset.value }))}
            >
              {preset.label}
            </Button>
          ))}
        </div>
        <Input
          type="number"
          min="1"
          value={input.avgSalary}
          onChange={handleChange('avgSalary')}
          placeholder="직접 입력"
        />
      </div>

      {/* 결과 */}
      {result && (
        <Card variant="bordered" className="p-6">
          <div className="text-center mb-4">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
              이 회의의 비용
            </p>
            <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">
              {result.totalCost.toLocaleString()}원
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm border-t border-gray-200 dark:border-gray-700 pt-4">
            <div className="text-center">
              <p className="text-gray-500 dark:text-gray-400">총 투입 시간</p>
              <p className="font-medium text-lg">{result.totalManHours}시간</p>
            </div>
            <div className="text-center">
              <p className="text-gray-500 dark:text-gray-400">인당 시급</p>
              <p className="font-medium text-lg">{result.hourlyRate.toLocaleString()}원</p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 text-center">
            <p className="text-xs text-gray-400 dark:text-gray-500">
              매일 이 회의를 한다면 월간
            </p>
            <p className="text-xl font-semibold text-orange-600 dark:text-orange-400">
              {result.monthlyCost.toLocaleString()}원
            </p>
          </div>
        </Card>
      )}

      {/* 안내 */}
      <p className="text-xs text-gray-400 dark:text-gray-500">
        ※ 연 2,080 근무시간(주 40시간) 기준. 참고용 추정치입니다.
      </p>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💰 회의 비용 계산기란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">회의 비용 계산기는 회의에 투입되는 인건비를 가시화하는 도구입니다.</strong>{' '}
          <strong>참여 인원, 회의 시간, 평균 연봉</strong>을 입력하면 회의의 숨겨진 비용을 원 단위로 계산합니다.
          연간 <strong>2,080 근무시간</strong>(주 40시간 × 52주) 기준으로 시급을 산출해 정확한 비용을 추정합니다.
          <strong>불필요한 회의를 줄이고 생산성을 높이는</strong> 의사결정에 참고할 수 있습니다.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 핵심 포인트</p>
          <p className="text-blue-800 dark:text-blue-300">"잠깐의 회의"가 <strong>수십만 원</strong>이라는 사실이 드러나면, 회의 문화 개선에 강력한 근거가 됩니다.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📝 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>참여 인원</strong>을 입력합니다. 발표자, 서기, 잠깐 들어오는 사람까지 실제로 자리를 지키는 인원을 모두 셉니다.</li>
          <li><strong>회의 시간(분)</strong>을 고릅니다. 30분·1시간·1.5시간·2시간 버튼을 누르거나, 45분처럼 원하는 값을 직접 입력할 수 있습니다.</li>
          <li><strong>평균 연봉(만원)</strong>을 고릅니다. 3천만·5천만·7천만·1억 버튼이 있고, 기본값은 5,000만원입니다. 팀 상황에 맞게 직접 입력해도 됩니다.</li>
          <li>세 값이 모두 채워지면 결과가 바로 나타납니다. <strong>이 회의의 비용</strong>, <strong>총 투입 시간</strong>(인원 × 시간), <strong>인당 시급</strong>, 그리고 <strong>매일 이 회의를 할 경우의 월간 비용</strong>을 확인할 수 있습니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 회의 비용 예시
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">시나리오</th>
                <th className="text-left py-2 px-2">구성</th>
                <th className="text-left py-2 px-2">1회 비용</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">팀 스탠드업</td><td>5명 × 15분 × 5천만</td><td className="font-mono">~30,000원</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">부서 정기회의</td><td>10명 × 60분 × 5천만</td><td className="font-mono">~240,000원</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">임원 전략회의</td><td>8명 × 120분 × 1억</td><td className="font-mono">~770,000원</td></tr>
              <tr><td className="py-2 px-2 font-medium">전사 타운홀</td><td>100명 × 60분 × 5천만</td><td className="font-mono">~2,400,000원</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧮 계산 방식
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          계산식은 단순합니다. <strong>연봉 ÷ 연간 근무시간 = 시급</strong>이고,
          여기에 <strong>인원 수 × 회의 시간</strong>을 곱하면 회의 한 건의 인건비가 나옵니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">연봉</th>
                <th className="text-left py-2 px-2">시급(2,080h 기준)</th>
                <th className="text-left py-2 px-2">1분당</th>
                <th className="text-left py-2 px-2">5명이 30분 쓰면</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">4,000만원</td><td className="font-mono">약 19,200원</td><td className="font-mono">약 320원</td><td className="font-mono">약 48,000원</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">6,000만원</td><td className="font-mono">약 28,800원</td><td className="font-mono">약 480원</td><td className="font-mono">약 72,000원</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-1.5 px-2 font-mono">8,000만원</td><td className="font-mono">약 38,500원</td><td className="font-mono">약 640원</td><td className="font-mono">약 96,000원</td></tr>
              <tr><td className="py-1.5 px-2 font-mono">1억원</td><td className="font-mono">약 48,000원</td><td className="font-mono">약 800원</td><td className="font-mono">약 120,000원</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          이 값은 <strong>연봉만 반영한 최소치</strong>입니다. 실제로 회사가 부담하는 인건비에는
          4대보험 회사 부담분, 퇴직금 적립, 복리후생비, 사무실·장비 비용이 더해집니다.
          흔히 쓰는 어림값으로 <strong>연봉의 1.2~1.4배</strong>를 실제 비용으로 잡기도 하므로, 표의 금액도 그만큼 올려 보는 편이 현실에 가깝습니다.
        </p>

        <div className="mt-4 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 p-4 text-sm leading-relaxed">
          <p className="font-semibold text-gray-900 dark:text-white mb-2">✏️ 직접 따라 해 보는 계산 예시</p>
          <p className="mb-2">6명이 45분 동안 회의하고, 평균 연봉이 6,000만원인 경우:</p>
          <ul className="space-y-1 list-disc list-inside">
            <li>시급: 60,000,000원 ÷ 2,080시간 = 약 <strong>28,846원</strong></li>
            <li>1분당: 28,846원 ÷ 60 = 약 481원</li>
            <li>총 투입 시간: 6명 × 45분 = 270분 = <strong>4.5시간</strong></li>
            <li>회의 비용: 270분 × 약 480.8원 = 약 <strong>129,808원</strong></li>
            <li>매일 반복 시 월간(22일): 약 <strong>2,855,769원</strong></li>
          </ul>
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">계산기 안에서는 중간값을 반올림하지 않고 마지막에만 반올림하므로, 손으로 계산한 값과 몇 원 정도 차이가 날 수 있습니다.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔁 반복 회의는 연 단위로 보기
        </h2>
        <p className="text-sm leading-relaxed">
          한 번의 회의 비용은 작아 보여도, 정기 회의는 곱하기가 붙습니다. 결과 화면의 월간 금액은 <strong>매일 열리는 회의</strong>를 가정한 값이라,
          주간 회의라면 1회 비용에 52를 곱해 연간 비용을 보는 편이 더 정확합니다. 예를 들어 위 표의 부서 정기회의(10명 × 60분 × 5천만, 1회 약 240,385원)를
          매주 하면 1년에 약 <strong>1,250만원</strong>이 됩니다. 이 회의를 45분으로 줄이면 1회 비용이 4분의 3으로 줄어 연간 약 312만원을 아낄 수 있고,
          참석자를 10명에서 7명으로 줄여도 비슷한 효과가 납니다. 회의를 없애기 어렵다면 길이와 인원부터 조정해 보는 이유입니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⏳ 숫자에 안 잡히는 비용
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          회의의 진짜 비용은 회의 시간만이 아닙니다. 앞뒤로 사라지는 시간이 더 클 때도 많습니다.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>맥락 전환 비용</strong> — 집중해서 일하다 회의에 들어갔다 나오면, 원래 하던 작업의 흐름을 되찾는 데 시간이 더 걸립니다.</li>
          <li><strong>대기 시간</strong> — 회의 시작 전 몇 분은 어중간해서 새 작업을 시작하기 어렵습니다. 하루에 회의가 흩어져 있으면 그 사이 시간이 통째로 날아갑니다.</li>
          <li><strong>준비와 정리</strong> — 자료 준비, 회의록 작성, 후속 공유까지 포함하면 실제 소요 시간은 회의 길이의 1.5배를 넘기도 합니다.</li>
          <li><strong>참석만 하는 인원</strong> — 발언 없이 듣기만 한 사람의 시간도 동일하게 비용으로 잡힙니다. 회의록 공유로 대체할 수 있는지 검토해 보세요.</li>
        </ul>
        <p className="text-sm leading-relaxed mt-3">
          그래서 회의를 줄이는 것만큼 <strong>회의를 한곳에 몰아 배치하는 것</strong>도 효과가 큽니다.
          오전에 몰아두면 오후에 방해 없는 긴 집중 시간이 확보됩니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 회의 비용 절감 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>아젠다 먼저 공유</strong>: 회의 초대에 다룰 안건과 이번 회의에서 내려야 할 결정을 적어 두면, 참석자가 미리 준비하고 회의 중 곁가지 논의가 줄어듭니다. 안건을 한 줄로 쓰기 어렵다면 회의가 아직 필요하지 않은 경우가 많습니다.</li>
          <li><strong>타임박스 지키기</strong>: 1시간을 기본값으로 잡지 말고 30분·45분처럼 짧게 잡은 뒤, 안건마다 시간을 나눠 배정합니다. 시간이 끝나면 결론이 안 나도 다음 단계와 담당자만 정하고 마칩니다.</li>
          <li><strong>참석자 최소화</strong>: 의사결정에 꼭 필요한 사람만 부르고, 공유만 받으면 되는 사람에게는 회의록을 보냅니다. 위 계산식에서 비용은 인원 수에 정비례하므로 효과가 가장 바로 드러나는 방법입니다.</li>
          <li><strong>비동기 대체</strong>: 진행 상황 공유처럼 토론이 필요 없는 내용은 문서나 메신저로 대체합니다.</li>
          <li><strong>스탠딩 미팅</strong>: 짧은 점검 회의는 서서 하면 자연스럽게 짧아집니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 계산의 한계
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>연봉만 반영하며 세금, 보험, 복리후생, 사무실 비용은 포함하지 않습니다.</li>
          <li>회의 시간은 회의실에 앉아 있는 시간만 계산합니다. 준비 시간이나 업무 전환에 드는 시간은 따로 감안해야 합니다.</li>
          <li>회의가 만들어 낸 가치(빠른 의사결정, 오해 방지 등)는 계산하지 않습니다. 비용이 크다고 해서 곧 나쁜 회의라는 뜻은 아닙니다.</li>
          <li>결과는 의사결정을 돕기 위한 참고용 추정치이며, 실제 인건비 정산이나 회계 자료로 쓰기에는 적합하지 않습니다.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '회의 비용 계산이 왜 중요한가요?',
            answer: '회의는 눈에 보이지 않는 비용입니다. 5명이 1시간 회의하면 5시간의 업무 시간이 소모됩니다. 비용을 가시화하면 불필요한 회의를 줄이고 효율적인 의사결정이 가능합니다.',
          },
          {
            question: '2,080시간은 어떻게 계산되나요?',
            answer: '연간 근무시간의 표준 기준입니다. 주 40시간 × 52주 = 2,080시간. 휴가, 공휴일을 제외한 실제 근무시간은 이보다 적으므로 실제 시급은 더 높을 수 있습니다.',
          },
          {
            question: '참석자마다 연봉이 크게 다르면 어떻게 입력하나요?',
            answer: '참석자 연봉의 평균값을 입력하면 됩니다. 비용은 인원별 시급의 합과 같으므로 평균을 제대로 구하면 결과도 같습니다. 예를 들어 연봉 1억원 2명과 5천만원 4명이 60분 회의하면 평균 약 6,667만원으로 입력하고, 결과는 약 19만 2천원입니다.',
          },
          {
            question: '중간에 들어오거나 먼저 나가는 사람이 있으면요?',
            answer: '머문 시간이 비슷한 사람끼리 묶어 따로 계산한 뒤 더하면 됩니다. 예를 들어 4명은 60분 내내, 2명은 20분만 참석했다면 4명 × 60분과 2명 × 20분을 각각 계산해 합산합니다.',
          },
          {
            question: '입력한 연봉 정보가 저장되나요?',
            answer: '아니요. 계산은 브라우저 안에서만 처리되며 입력한 연봉이나 인원 정보가 서버로 전송되거나 저장되지 않습니다.',
          },
        ]}
      />
    </div>
  );
}
