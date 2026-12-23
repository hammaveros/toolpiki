'use client';

import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';

// 2026년 기준 4대보험 요율
const RATES_2026 = {
  nationalPension: 0.0475, // 국민연금 4.75% (2026년 인상)
  nationalPensionMaxIncome: 6370000, // 기준소득월액 상한 (2025.7~2026.6)
  nationalPensionMinIncome: 400000, // 기준소득월액 하한 (2025.7~2026.6)
  healthInsurance: 0.03595, // 건강보험 3.595% (2026년 인상)
  longTermCare: 0.1314, // 장기요양 (건강보험의 13.14%, 2026년 인상)
  employmentInsurance: 0.009, // 고용보험 0.9% (동결)
};

// 근로소득공제 (연간, 한도 2,000만원)
function getEarnedIncomeDeduction(totalPay: number): number {
  let d = 0;
  if (totalPay <= 5000000) {
    d = totalPay * 0.7;
  } else if (totalPay <= 15000000) {
    d = 3500000 + (totalPay - 5000000) * 0.4;
  } else if (totalPay <= 45000000) {
    d = 7500000 + (totalPay - 15000000) * 0.15;
  } else if (totalPay <= 100000000) {
    d = 12000000 + (totalPay - 45000000) * 0.05;
  } else {
    d = 14750000 + (totalPay - 100000000) * 0.02;
  }
  return Math.min(d, 20000000);
}

// 근로소득세액공제 (산출세액 기준, 총급여별 한도)
function getEarnedIncomeTaxCredit(calculatedTax: number, totalPay: number): number {
  const credit = calculatedTax <= 1300000
    ? calculatedTax * 0.55
    : 715000 + (calculatedTax - 1300000) * 0.3;

  let limit = 0;
  if (totalPay <= 33000000) {
    limit = 740000;
  } else if (totalPay <= 70000000) {
    limit = Math.max(740000 - (totalPay - 33000000) * 0.008, 660000);
  } else if (totalPay <= 120000000) {
    limit = Math.max(660000 - (totalPay - 70000000) * 0.5, 500000);
  } else {
    limit = Math.max(500000 - (totalPay - 120000000) * 0.5, 200000);
  }
  return Math.min(credit, limit);
}

// 연간 결정세액(연말정산 기준 근사)을 구해 12로 나눈 월 소득세
// 간이세액표 월 원천징수액과는 차이가 있을 수 있음
function getIncomeTax(
  totalPay: number, // 총급여 = 연봉 - 비과세 (연간)
  dependents: number, // 부양가족 수 (본인 포함)
  children: number, // 8~20세 자녀 수
  annualPension: number, // 국민연금 본인부담 연액
  annualHealthAndCare: number, // 건강보험 + 장기요양 본인부담 연액
  annualEmployment: number // 고용보험 본인부담 연액
): number {
  if (totalPay <= 0) return 0;

  // 근로소득금액
  const earnedIncome = totalPay - getEarnedIncomeDeduction(totalPay);

  // 과세표준 = 근로소득금액 - 인적공제 - 연금보험료공제 - 특별소득공제(건강·장기요양·고용)
  const personalDeduction = dependents * 1500000;
  const taxableIncome = Math.max(
    0,
    earnedIncome - personalDeduction - annualPension - annualHealthAndCare - annualEmployment
  );

  // 종합소득세율 (누진세율)
  let tax = 0;
  if (taxableIncome <= 14000000) {
    tax = taxableIncome * 0.06;
  } else if (taxableIncome <= 50000000) {
    tax = 840000 + (taxableIncome - 14000000) * 0.15;
  } else if (taxableIncome <= 88000000) {
    tax = 6240000 + (taxableIncome - 50000000) * 0.24;
  } else if (taxableIncome <= 150000000) {
    tax = 15360000 + (taxableIncome - 88000000) * 0.35;
  } else if (taxableIncome <= 300000000) {
    tax = 37060000 + (taxableIncome - 150000000) * 0.38;
  } else if (taxableIncome <= 500000000) {
    tax = 94060000 + (taxableIncome - 300000000) * 0.40;
  } else if (taxableIncome <= 1000000000) {
    tax = 174060000 + (taxableIncome - 500000000) * 0.42;
  } else {
    tax = 384060000 + (taxableIncome - 1000000000) * 0.45;
  }

  // 근로소득세액공제
  const earnedCredit = getEarnedIncomeTaxCredit(tax, totalPay);

  // 자녀세액공제 (1명 25만, 2명 55만, 3명 이상 55만 + 3번째부터 1명당 40만)
  const childCredit = children <= 0 ? 0 : children === 1 ? 250000 : 550000 + (children - 2) * 400000;

  // 표준세액공제 13만원
  const standardCredit = 130000;

  // 결정세액
  const finalTax = Math.max(0, tax - earnedCredit - childCredit - standardCredit);

  // 월 소득세 (연간 결정세액 / 12)
  return Math.round(finalTax / 12);
}

export function SalaryCalculator() {
  const [annualSalary, setAnnualSalary] = useState<string>('30000000');
  const [nonTaxable, setNonTaxable] = useState<string>('0');
  const [dependents, setDependents] = useState<number>(1);
  const [children, setChildren] = useState<number>(0);

  const result = useMemo(() => {
    const salary = parseInt(annualSalary.replace(/,/g, '')) || 0;
    const nonTax = parseInt(nonTaxable.replace(/,/g, '')) || 0;

    // 월급여 계산
    const monthlyGross = Math.round(salary / 12);
    const monthlyNonTax = Math.round(nonTax / 12);
    const monthlyTaxable = monthlyGross - monthlyNonTax;

    // 국민연금 (기준소득월액 상하한 적용)
    // 기준소득월액 = min(max(월 소득, 하한액), 상한액)
    const pensionBaseIncome = Math.min(
      Math.max(monthlyTaxable, RATES_2026.nationalPensionMinIncome),
      RATES_2026.nationalPensionMaxIncome
    );
    let nationalPension = Math.round(pensionBaseIncome * RATES_2026.nationalPension);
    // 월 소득이 하한액 미만이면 하한액 기준으로 계산
    if (monthlyTaxable < RATES_2026.nationalPensionMinIncome) {
      nationalPension = Math.round(RATES_2026.nationalPensionMinIncome * RATES_2026.nationalPension);
    }
    // 60세 이상이거나 소득이 전혀 없으면 면제 (여기선 소득 0원만 체크)
    if (monthlyTaxable <= 0) nationalPension = 0;

    // 건강보험
    const healthInsurance = Math.round(monthlyTaxable * RATES_2026.healthInsurance);

    // 장기요양보험
    const longTermCare = Math.round(healthInsurance * RATES_2026.longTermCare);

    // 고용보험
    const employmentInsurance = Math.round(monthlyTaxable * RATES_2026.employmentInsurance);

    // 소득세
    const incomeTax = getIncomeTax(
      Math.max(0, salary - nonTax),
      dependents,
      children,
      nationalPension * 12,
      (healthInsurance + longTermCare) * 12,
      employmentInsurance * 12
    );

    // 지방소득세 (소득세의 10%)
    const localIncomeTax = Math.round(incomeTax * 0.1);

    // 총 공제액
    const totalDeduction = nationalPension + healthInsurance + longTermCare + employmentInsurance + incomeTax + localIncomeTax;

    // 월 실수령액
    const monthlyNet = monthlyGross - totalDeduction;

    return {
      monthlyGross,
      monthlyTaxable,
      nationalPension,
      healthInsurance,
      longTermCare,
      employmentInsurance,
      incomeTax,
      localIncomeTax,
      totalDeduction,
      monthlyNet,
      annualNet: monthlyNet * 12,
      annualDeduction: totalDeduction * 12,
    };
  }, [annualSalary, nonTaxable, dependents, children]);

  const formatNumber = (num: number) => num.toLocaleString('ko-KR');

  const handleSalaryChange = (value: string) => {
    const num = value.replace(/[^0-9]/g, '');
    setAnnualSalary(num);
  };

  const handleNonTaxableChange = (value: string) => {
    const num = value.replace(/[^0-9]/g, '');
    setNonTaxable(num);
  };

  return (
    <div className="space-y-2">
      {/* 입력 영역 */}
      <Card variant="bordered" className="p-6">
        <h2 className="text-lg font-semibold mb-4">급여 정보 입력</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              연봉 (세전)
            </label>
            <div className="relative">
              <Input
                type="text"
                value={formatNumber(parseInt(annualSalary) || 0)}
                onChange={(e) => handleSalaryChange(e.target.value)}
                placeholder="50,000,000"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">원</span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              비과세 금액 (연간)
            </label>
            <div className="relative">
              <Input
                type="text"
                value={formatNumber(parseInt(nonTaxable) || 0)}
                onChange={(e) => handleNonTaxableChange(e.target.value)}
                placeholder="0"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">원</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">식대, 차량유지비 등</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              부양가족 수 (본인 포함)
            </label>
            <select
              value={dependents}
              onChange={(e) => setDependents(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n) => (
                <option key={n} value={n}>{n}명</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              8~20세 자녀 수
            </label>
            <select
              value={children}
              onChange={(e) => setChildren(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
                <option key={n} value={n}>{n}명</option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">자녀세액공제 대상</p>
          </div>
        </div>
      </Card>

      {/* 결과 영역 */}
      <Card variant="bordered" className="p-6">
        <h2 className="text-lg font-semibold mb-4">월 급여 명세</h2>

        {/* 실수령액 강조 */}
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 mb-6">
          <div className="text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">월 실수령액</p>
            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {formatNumber(result.monthlyNet)}원
            </p>
          </div>
        </div>

        {/* 공제 내역 */}
        <div className="space-y-3">
          <div className="flex justify-between py-2 border-b border-gray-200 dark:border-gray-700">
            <span className="text-gray-600 dark:text-gray-400">월 급여 (세전)</span>
            <span className="font-medium">{formatNumber(result.monthlyGross)}원</span>
          </div>

          <div className="pl-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">국민연금 (4.75%)</span>
              <span className="text-red-500">-{formatNumber(result.nationalPension)}원</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">건강보험 (3.595%)</span>
              <span className="text-red-500">-{formatNumber(result.healthInsurance)}원</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">장기요양보험 (13.14%)</span>
              <span className="text-red-500">-{formatNumber(result.longTermCare)}원</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">고용보험 (0.9%)</span>
              <span className="text-red-500">-{formatNumber(result.employmentInsurance)}원</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">소득세</span>
              <span className="text-red-500">-{formatNumber(result.incomeTax)}원</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">지방소득세 (10%)</span>
              <span className="text-red-500">-{formatNumber(result.localIncomeTax)}원</span>
            </div>
          </div>

          <div className="flex justify-between py-2 border-t border-gray-200 dark:border-gray-700">
            <span className="text-gray-600 dark:text-gray-400">공제 합계</span>
            <span className="font-medium text-red-500">-{formatNumber(result.totalDeduction)}원</span>
          </div>
        </div>
      </Card>

      {/* 연간 요약 */}
      <Card variant="bordered" className="p-6">
        <h2 className="text-lg font-semibold mb-4">연간 요약</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <p className="text-sm text-gray-500">연 실수령액</p>
            <p className="text-xl font-bold text-blue-600 dark:text-blue-400">
              {formatNumber(result.annualNet)}원
            </p>
          </div>
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <p className="text-sm text-gray-500">연 공제 합계</p>
            <p className="text-xl font-bold text-red-500">
              {formatNumber(result.annualDeduction)}원
            </p>
          </div>
        </div>
      </Card>

      {/* 기준 안내 */}
      <div className="text-xs text-gray-400 dark:text-gray-500 space-y-1">
        <p className="font-medium">계산 기준 (2026년)</p>
        <p>• 국민연금: 4.75% (기준소득월액 하한 40만원, 상한 637만원)</p>
        <p>• 건강보험: 3.595%, 장기요양: 건강보험의 13.14%</p>
        <p>• 고용보험: 0.9%</p>
        <p>• 소득세: 연말정산 기준 연간 결정세액 ÷ 12 (근사치, 간이세액표 월 원천징수액과 다를 수 있음)</p>
        <p className="text-yellow-600 dark:text-yellow-500 mt-2">
          ※ 본 계산기는 참고용이며, 실제 세금은 비과세 항목, 추가 공제, 연말정산 등에 따라 달라질 수 있습니다.
        </p>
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
          💰 연봉 계산기란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">연봉 계산기는 세전 연봉에서 4대보험과 소득세를 공제한 실수령액을 계산하는 도구입니다.</strong>{' '}
          <strong>2026년 기준 4대보험 요율</strong>(국민연금 4.75%, 건강보험 3.595%, 장기요양 13.14%, 고용보험 0.9%)과 근로소득공제·세액공제를 반영한 연말정산 기준 소득세 근사 계산을 적용합니다.
          <strong>부양가족 수, 자녀세액공제, 비과세 금액</strong>을 반영하여 정확도를 높일 수 있습니다.
          모든 계산은 <strong>브라우저에서 처리</strong>되며 입력 정보는 서버에 저장되지 않습니다.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 핵심 포인트</p>
          <p className="text-blue-800 dark:text-blue-300">이 계산기 기준(부양가족 1인, 비과세 월 20만원)으로 세전 연봉 3,000만~7,000만원의 실수령은 <strong>약 83~90% 수준</strong>입니다. 연봉이 오를수록 소득세 비중이 커져 실수령 비율이 낮아집니다.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 연봉 계산기 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong className="text-gray-900 dark:text-white">연봉(세전) 입력</strong>: 계약서에 적힌 연간 총급여를 숫자로 입력합니다. 쉼표는 자동으로 붙습니다.</li>
          <li><strong className="text-gray-900 dark:text-white">비과세 금액(연간) 입력</strong>: 식대처럼 비과세로 처리되는 금액이 있다면 1년치 합계를 넣습니다. 월 20만원이라면 240만원을 입력하면 됩니다.</li>
          <li><strong className="text-gray-900 dark:text-white">부양가족 수 선택</strong>: 본인을 포함한 인원을 1~11명 중에서 고릅니다.</li>
          <li><strong className="text-gray-900 dark:text-white">8~20세 자녀 수 선택</strong>: 자녀세액공제 대상 자녀 수를 0~7명 중에서 고릅니다.</li>
          <li><strong className="text-gray-900 dark:text-white">결과 확인</strong>: 입력과 동시에 월 실수령액, 항목별 공제 금액, 연 실수령액과 연 공제 합계가 바로 갱신됩니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 2026년 4대보험 요율
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">항목</th>
                <th className="text-left py-2 px-2">요율 (근로자)</th>
                <th className="text-left py-2 px-2">비고</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">국민연금</td><td className="font-mono">4.75%</td><td>기준소득월액 40만~637만원</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">건강보험</td><td className="font-mono">3.595%</td><td>2026년 인상분 반영</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">장기요양</td><td className="font-mono">13.14%</td><td>건강보험료의 비율</td></tr>
              <tr><td className="py-2 px-2 font-medium">고용보험</td><td className="font-mono">0.9%</td><td>동결</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 실수령액 높이는 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>비과세 활용</strong>: 식대(월 20만원), 차량유지비(월 20만원) 등 비과세 항목 확인</li>
          <li><strong>부양가족 등록</strong>: 소득 없는 배우자, 부모님 등록 시 소득세 감소</li>
          <li><strong>자녀세액공제</strong>: 8~20세 자녀 1명 25만원, 2명 55만원, 3명 이상은 1명당 40만원 추가 세액공제</li>
          <li><strong>연말정산 준비</strong>: 신용카드, 의료비, 교육비 공제 항목 미리 체크</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📌 2026년 최저임금 정보
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          2026년(2026.1.1~12.31 적용) 최저임금은 시급 10,320원이며, 주 40시간 근무 기준 월급과 연봉은 다음과 같습니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">구분</th>
                <th className="text-left py-2 px-2">금액</th>
                <th className="text-left py-2 px-2">산출 기준</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">시급 (2026년)</td><td className="font-mono">10,320원</td><td>고용노동부 고시 (2026년 적용)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">일급 (8시간)</td><td className="font-mono">82,560원</td><td>시급 × 8시간</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">월급 (주 40시간)</td><td className="font-mono">2,156,880원</td><td>시급 × 209시간 (주휴 포함)</td></tr>
              <tr><td className="py-2 px-2 font-medium">연봉 환산</td><td className="font-mono">25,882,560원</td><td>월급 × 12개월</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 mt-2">※ 2026년 최저임금 기준, 주 40시간 근무·주휴수당 포함. 실제 금액은 근로 조건에 따라 다를 수 있습니다.</p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💵 연봉별 실수령액 예시
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          부양가족 1인(본인), 8~20세 자녀 0명, 비과세 월 20만원(연 240만원)을 위 계산기에 그대로 입력했을 때 나오는 결과입니다. 공제율은 월 공제 합계 ÷ 월 급여(세전)이며 소수점 첫째 자리에서 반올림했습니다.
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">세전 연봉</th>
                <th className="text-left py-2 px-2">월 급여 (세전)</th>
                <th className="text-left py-2 px-2">월 공제 합계</th>
                <th className="text-left py-2 px-2">월 실수령액</th>
                <th className="text-left py-2 px-2">공제율</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">3,000만원</td><td className="font-mono">2,500,000원</td><td className="font-mono">246,406원</td><td className="font-mono">2,253,594원</td><td>9.9%</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">4,000만원</td><td className="font-mono">3,333,333원</td><td className="font-mono">408,999원</td><td className="font-mono">2,924,334원</td><td>12.3%</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">5,000만원</td><td className="font-mono">4,166,667원</td><td className="font-mono">601,027원</td><td className="font-mono">3,565,640원</td><td>14.4%</td></tr>
              <tr><td className="py-2 px-2 font-medium">7,000만원</td><td className="font-mono">5,833,333원</td><td className="font-mono">997,510원</td><td className="font-mono">4,835,823원</td><td>17.1%</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 mt-2">※ 이 계산기에 적용된 2026년 요율(국민연금 4.75%·기준소득월액 40만~637만원, 건강보험 3.595%, 장기요양 13.14%, 고용보험 0.9%)과 연말정산 기준 소득세 근사치(연간 결정세액 ÷ 12)로 계산한 값입니다. 매달 원천징수되는 금액은 국세청 간이세액표를 따르므로 실제 급여명세서와 차이가 날 수 있으며, 그 차이는 연말정산에서 정산됩니다.</p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧾 공제 항목은 이렇게 계산됩니다
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          이 계산기는 세전 연봉을 12로 나눈 월 급여에서, 월 비과세 금액을 뺀 <strong>월 과세 급여</strong>를 기준으로 각 항목을 계산합니다. 모든 금액은 근로자 본인이 부담하는 몫만 보여줍니다.
        </p>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong className="text-gray-900 dark:text-white">국민연금</strong>: 월 과세 급여에 4.75%를 곱합니다. 다만 기준소득월액 하한(40만원)과 상한(637만원)이 적용되어, 월 과세 급여가 637만원을 넘어도 보험료는 상한 기준에서 더 늘지 않습니다.</li>
          <li><strong className="text-gray-900 dark:text-white">건강보험</strong>: 월 과세 급여에 3.595%를 곱합니다. 이 계산기에서는 별도 상한을 두지 않습니다.</li>
          <li><strong className="text-gray-900 dark:text-white">장기요양보험</strong>: 급여가 아니라 <strong>건강보험료</strong>에 13.14%를 곱해 계산합니다. 그래서 건강보험료가 오르면 함께 오릅니다.</li>
          <li><strong className="text-gray-900 dark:text-white">고용보험</strong>: 월 과세 급여에 0.9%를 곱합니다.</li>
          <li><strong className="text-gray-900 dark:text-white">소득세</strong>: 총급여(연봉 − 비과세)에서 근로소득공제를 빼 근로소득금액을 구하고, 인적공제(부양가족 1인당 150만원)와 국민연금·건강보험·장기요양·고용보험 본인부담 연액을 뺀 과세표준에 6%~45% 누진세율을 적용합니다. 여기서 근로소득세액공제, 자녀세액공제, 표준세액공제(13만원)를 차감한 결정세액을 12로 나눠 월 금액을 구합니다. 연말정산 기준 근사치이며 간이세액표 월 원천징수액과는 다를 수 있습니다.</li>
          <li><strong className="text-gray-900 dark:text-white">지방소득세</strong>: 위에서 구한 소득세의 10%입니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🔢 계산 흐름 예시 (연봉 3,600만원)
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          연봉 3,600만원, 비과세 0원인 경우 4대보험이 어떻게 나오는지 단계별로 따라가 보면 다음과 같습니다. (원 단위 반올림)
        </p>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">단계</th>
                <th className="text-left py-2 px-2">계산식</th>
                <th className="text-left py-2 px-2">결과</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">월 급여</td><td className="font-mono">36,000,000 ÷ 12</td><td className="font-mono">3,000,000원</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">국민연금</td><td className="font-mono">3,000,000 × 4.75%</td><td className="font-mono">142,500원</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">건강보험</td><td className="font-mono">3,000,000 × 3.595%</td><td className="font-mono">107,850원</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">장기요양보험</td><td className="font-mono">107,850 × 13.14%</td><td className="font-mono">14,171원</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">고용보험</td><td className="font-mono">3,000,000 × 0.9%</td><td className="font-mono">27,000원</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">4대보험 합계</td><td className="font-mono">위 4개 항목 합산</td><td className="font-mono">291,521원</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">소득세</td><td className="font-mono">연 결정세액 946,762 ÷ 12</td><td className="font-mono">78,897원</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">지방소득세</td><td className="font-mono">78,897 × 10%</td><td className="font-mono">7,890원</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">공제 합계</td><td className="font-mono">291,521 + 78,897 + 7,890</td><td className="font-mono">378,308원</td></tr>
              <tr><td className="py-2 px-2 font-medium">월 실수령액</td><td className="font-mono">3,000,000 − 378,308</td><td className="font-mono">2,621,692원</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed mt-3">
          소득세는 총급여 3,600만원에서 근로소득공제 1,065만원을 빼고, 인적공제 150만원과 4대보험 본인부담 연액을 뺀 과세표준 약 2,035만원에 세율을 적용한 산출세액(약 179만원)에서 근로소득세액공제 71.6만원과 표준세액공제 13만원을 차감해 구했습니다(부양가족 1인, 자녀 0명 기준). 소득세는 부양가족 수와 자녀 수에 따라 달라지므로 위 계산기에 직접 입력해 확인하는 것이 가장 빠릅니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📈 같은 연봉인데 실수령액이 다른 이유
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong className="text-gray-900 dark:text-white">비과세 금액</strong>: 비과세 금액은 4대보험과 소득세 계산 기준에서 빠지기 때문에, 같은 연봉이라도 비과세가 클수록 공제액이 줄어듭니다.</li>
          <li><strong className="text-gray-900 dark:text-white">부양가족 수</strong>: 부양가족이 늘수록 과세표준이 줄어 소득세와 지방소득세가 낮아집니다. 4대보험료에는 영향이 없습니다.</li>
          <li><strong className="text-gray-900 dark:text-white">자녀 수</strong>: 8~20세 자녀가 있으면 계산된 세액에서 자녀세액공제가 차감됩니다.</li>
          <li><strong className="text-gray-900 dark:text-white">연봉 구간</strong>: 소득세는 누진세율 구조라 연봉이 오를수록 공제 비율도 함께 커집니다. 반대로 국민연금은 상한이 있어 고연봉 구간에서는 비중이 줄어듭니다.</li>
          <li><strong className="text-gray-900 dark:text-white">급여 지급 방식</strong>: 상여금을 특정 달에 몰아서 받거나 연봉에 퇴직금이 포함된 계약이라면, 매달 받는 금액이 계산 결과와 다르게 보일 수 있습니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 계산 결과를 볼 때 주의할 점
        </h2>
        <div className="rounded-lg bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-100 dark:border-yellow-900 p-4 text-sm leading-relaxed space-y-2">
          <p className="text-yellow-900 dark:text-yellow-200">
            이 계산기의 결과는 <strong>참고용 추정치</strong>입니다. 소득세는 근로소득공제와 기본 세액공제만 반영한 연말정산 기준 근사치를 12로 나눈 값이며, 매달 국세청 간이세액표로 원천징수되는 금액과 차이가 날 수 있습니다.
          </p>
          <p className="text-yellow-900 dark:text-yellow-200">
            4대보험 요율과 국민연금 기준소득월액 상하한은 매년(또는 매년 7월) 조정되며, 회사의 보험료 정산 시점이나 원천징수 비율 선택에 따라서도 월 공제액이 달라집니다. 정확한 금액은 회사 급여 담당자나 급여명세서로 확인하세요.
          </p>
          <p className="text-yellow-900 dark:text-yellow-200">
            또한 연말정산 결과(환급 또는 추가 납부)는 이 계산에 포함되지 않습니다. 신용카드 사용액, 의료비, 교육비 등 개인별 공제는 연말정산에서 별도로 반영됩니다.
          </p>
        </div>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '실제 급여와 왜 차이가 나나요?',
            answer: '이 계산기의 소득세는 연말정산 기준 근사치를 12로 나눈 값이라, 간이세액표로 매달 원천징수되는 금액과 다를 수 있습니다. 실제 급여는 상여금, 성과급, 연말정산, 기타 공제 항목에 따라 달라질 수 있습니다.',
          },
          {
            question: '비과세 금액은 어떻게 확인하나요?',
            answer: '급여명세서에서 비과세 항목(식대, 차량유지비, 자가운전보조금 등)을 확인하세요. 비과세 항목은 회사마다 다릅니다.',
          },
          {
            question: '부양가족 수에는 누가 포함되나요?',
            answer: '본인, 배우자, 직계존속(부모님), 직계비속(자녀), 형제자매 중 연 소득 100만원 이하인 사람이 포함됩니다. 부양가족이 많을수록 소득세가 줄어듭니다.',
          },
          {
            question: '상여금이나 성과급이 있으면 어떻게 입력하나요?',
            answer: '상여금을 포함한 연간 총액을 연봉에 입력하면 됩니다. 다만 이 계산기는 연봉을 12개월로 균등하게 나눠 계산하므로, 상여금이 특정 달에 지급되는 경우 실제 월별 수령액과는 차이가 있습니다.',
          },
          {
            question: '회사가 내는 4대보험료도 포함되나요?',
            answer: '아니요. 결과에 표시되는 4대보험료는 근로자 본인 부담분만 계산한 금액입니다. 회사가 별도로 부담하는 사업주 몫은 실수령액에 영향을 주지 않으므로 계산에 넣지 않습니다.',
          },
        ]}
      />
    </div>
  );
}
