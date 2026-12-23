'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { FaqSection } from '@/components/ui/FaqItem';

type UnitCategory = 'length' | 'weight' | 'temperature' | 'area' | 'volume' | 'data';

interface UnitInfo {
  name: string;
  toBase: (value: number) => number;
  fromBase: (value: number) => number;
}

const UNITS: Record<UnitCategory, Record<string, UnitInfo>> = {
  length: {
    mm: { name: '밀리미터 (mm)', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
    cm: { name: '센티미터 (cm)', toBase: (v) => v / 100, fromBase: (v) => v * 100 },
    m: { name: '미터 (m)', toBase: (v) => v, fromBase: (v) => v },
    km: { name: '킬로미터 (km)', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
    in: { name: '인치 (in)', toBase: (v) => v * 0.0254, fromBase: (v) => v / 0.0254 },
    ft: { name: '피트 (ft)', toBase: (v) => v * 0.3048, fromBase: (v) => v / 0.3048 },
    yd: { name: '야드 (yd)', toBase: (v) => v * 0.9144, fromBase: (v) => v / 0.9144 },
    mi: { name: '마일 (mi)', toBase: (v) => v * 1609.344, fromBase: (v) => v / 1609.344 },
  },
  weight: {
    mg: { name: '밀리그램 (mg)', toBase: (v) => v / 1000000, fromBase: (v) => v * 1000000 },
    g: { name: '그램 (g)', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
    kg: { name: '킬로그램 (kg)', toBase: (v) => v, fromBase: (v) => v },
    t: { name: '톤 (t)', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
    oz: { name: '온스 (oz)', toBase: (v) => v * 0.0283495, fromBase: (v) => v / 0.0283495 },
    lb: { name: '파운드 (lb)', toBase: (v) => v * 0.453592, fromBase: (v) => v / 0.453592 },
    근: { name: '근', toBase: (v) => v * 0.6, fromBase: (v) => v / 0.6 },
  },
  temperature: {
    c: { name: '섭씨 (°C)', toBase: (v) => v, fromBase: (v) => v },
    f: { name: '화씨 (°F)', toBase: (v) => (v - 32) * 5/9, fromBase: (v) => v * 9/5 + 32 },
    k: { name: '켈빈 (K)', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
  },
  area: {
    mm2: { name: '제곱밀리미터 (mm²)', toBase: (v) => v / 1000000, fromBase: (v) => v * 1000000 },
    cm2: { name: '제곱센티미터 (cm²)', toBase: (v) => v / 10000, fromBase: (v) => v * 10000 },
    m2: { name: '제곱미터 (m²)', toBase: (v) => v, fromBase: (v) => v },
    km2: { name: '제곱킬로미터 (km²)', toBase: (v) => v * 1000000, fromBase: (v) => v / 1000000 },
    평: { name: '평', toBase: (v) => v * 3.305785, fromBase: (v) => v / 3.305785 },
    ac: { name: '에이커 (ac)', toBase: (v) => v * 4046.86, fromBase: (v) => v / 4046.86 },
    ha: { name: '헥타르 (ha)', toBase: (v) => v * 10000, fromBase: (v) => v / 10000 },
  },
  volume: {
    ml: { name: '밀리리터 (ml)', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
    l: { name: '리터 (L)', toBase: (v) => v, fromBase: (v) => v },
    m3: { name: '세제곱미터 (m³)', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
    gal: { name: '갤런 (gal)', toBase: (v) => v * 3.78541, fromBase: (v) => v / 3.78541 },
    qt: { name: '쿼트 (qt)', toBase: (v) => v * 0.946353, fromBase: (v) => v / 0.946353 },
    pt: { name: '파인트 (pt)', toBase: (v) => v * 0.473176, fromBase: (v) => v / 0.473176 },
    cup: { name: '컵', toBase: (v) => v * 0.24, fromBase: (v) => v / 0.24 },
  },
  data: {
    b: { name: '바이트 (B)', toBase: (v) => v, fromBase: (v) => v },
    kb: { name: '킬로바이트 (KB)', toBase: (v) => v * 1024, fromBase: (v) => v / 1024 },
    mb: { name: '메가바이트 (MB)', toBase: (v) => v * 1024 ** 2, fromBase: (v) => v / 1024 ** 2 },
    gb: { name: '기가바이트 (GB)', toBase: (v) => v * 1024 ** 3, fromBase: (v) => v / 1024 ** 3 },
    tb: { name: '테라바이트 (TB)', toBase: (v) => v * 1024 ** 4, fromBase: (v) => v / 1024 ** 4 },
    bit: { name: '비트 (bit)', toBase: (v) => v / 8, fromBase: (v) => v * 8 },
    kbit: { name: '킬로비트 (Kbit)', toBase: (v) => v * 128, fromBase: (v) => v / 128 },
    mbit: { name: '메가비트 (Mbit)', toBase: (v) => v * 131072, fromBase: (v) => v / 131072 },
  },
};

const CATEGORY_NAMES: Record<UnitCategory, string> = {
  length: '길이',
  weight: '무게',
  temperature: '온도',
  area: '면적',
  volume: '부피',
  data: '데이터',
};

export function UnitConverter() {
  const [category, setCategory] = useState<UnitCategory>('length');
  const [fromUnit, setFromUnit] = useState('cm');
  const [toUnit, setToUnit] = useState('in');
  const [inputValue, setInputValue] = useState('1');

  const units = UNITS[category];

  const result = useMemo(() => {
    const value = parseFloat(inputValue);
    if (isNaN(value)) return '';

    const baseValue = units[fromUnit].toBase(value);
    const converted = units[toUnit].fromBase(baseValue);

    // 적절한 정밀도로 포맷
    if (Math.abs(converted) < 0.0001 || Math.abs(converted) > 10000000) {
      return converted.toExponential(6);
    }
    return Number(converted.toPrecision(10)).toString();
  }, [inputValue, fromUnit, toUnit, units]);

  const swapUnits = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const handleCategoryChange = (newCategory: UnitCategory) => {
    setCategory(newCategory);
    const unitKeys = Object.keys(UNITS[newCategory]);
    setFromUnit(unitKeys[0]);
    setToUnit(unitKeys[1]);
  };

  return (
    <div className="space-y-2">
      {/* 카테고리 선택 */}
      <div className="flex gap-2 flex-wrap">
        {(Object.keys(UNITS) as UnitCategory[]).map((cat) => (
          <Button
            key={cat}
            variant={category === cat ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => handleCategoryChange(cat)}
          >
            {CATEGORY_NAMES[cat]}
          </Button>
        ))}
      </div>

      <Card variant="bordered" className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-[1fr,auto,1fr] gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              변환할 값
            </label>
            <Input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="font-mono"
            />
            <Select
              options={Object.entries(units).map(([key, unit]) => ({
                value: key,
                label: unit.name,
              }))}
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="mt-2"
            />
          </div>

          <div className="flex justify-center">
            <Button variant="secondary" onClick={swapUnits}>
              ↔
            </Button>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              결과
            </label>
            <Input
              type="text"
              value={result}
              readOnly
              className="font-mono bg-gray-50 dark:bg-gray-800"
            />
            <Select
              options={Object.entries(units).map(([key, unit]) => ({
                value: key,
                label: unit.name,
              }))}
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className="mt-2"
            />
          </div>
        </div>
      </Card>

      {/* 변환 결과 텍스트 */}
      {inputValue && result && (
        <Card variant="bordered" className="p-4 text-center">
          <p className="text-lg">
            <span className="font-mono font-bold">{inputValue}</span>
            <span className="text-gray-500 mx-2">{units[fromUnit].name}</span>
            <span className="text-gray-400">=</span>
            <span className="font-mono font-bold text-blue-600 dark:text-blue-400 mx-2">{result}</span>
            <span className="text-gray-500">{units[toUnit].name}</span>
          </p>
        </Card>
      )}

      {/* 빠른 참조 */}
      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          빠른 변환
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {Object.entries(units)
            .filter(([key]) => key !== fromUnit)
            .slice(0, 8)
            .map(([key, unit]) => {
              const value = parseFloat(inputValue);
              if (isNaN(value)) return null;
              const baseValue = units[fromUnit].toBase(value);
              const converted = unit.fromBase(baseValue);
              const display = Math.abs(converted) < 0.0001 || Math.abs(converted) > 10000000
                ? converted.toExponential(2)
                : converted.toPrecision(4);
              return (
                <div key={key} className="p-2 bg-gray-50 dark:bg-gray-800 rounded">
                  <span className="text-gray-500">{unit.name}</span>
                  <p className="font-mono font-medium">{display}</p>
                </div>
              );
            })}
        </div>
      </Card>

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📐 단위 변환기란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">단위 변환기는 길이·무게·온도·면적·부피·데이터 용량을 다양한 단위로 변환하는 도구입니다.</strong>{' '}
          <strong>미터법(SI), 야드파운드법(미국/영국), 한국 전통 단위(평, 근)</strong>를 모두 지원합니다.
          입력과 동시에 모든 단위로의 변환 결과를 <strong>실시간으로 확인</strong>할 수 있습니다.
          <strong>요리, 운동, 여행, 부동산, 개발</strong> 등 일상과 업무에서 필수적인 도구입니다.
        </p>

        <div className="mt-4 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 핵심 포인트</p>
          <p className="text-blue-800 dark:text-blue-300">한국 부동산은 <strong>평(3.3㎡)</strong>, 미국 운동은 <strong>lbs/마일</strong>이 표준. 익숙한 단위로 빠르게 환산하세요.</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📊 주요 단위 변환 참조표
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">카테고리</th>
                <th className="text-left py-2 px-2">자주 쓰는 변환</th>
                <th className="text-left py-2 px-2">값</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">길이</td><td>1 inch = ? cm</td><td className="font-mono">2.54 cm</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">길이</td><td>1 mile = ? km</td><td className="font-mono">1.609 km</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">무게</td><td>1 pound = ? kg</td><td className="font-mono">0.454 kg</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">면적</td><td>1 평 = ? m²</td><td className="font-mono">3.306 m²</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-medium">온도</td><td>화씨 → 섭씨</td><td className="font-mono">(°F - 32) × 5/9</td></tr>
              <tr><td className="py-2 px-2 font-medium">데이터</td><td>1 GB = ? MB</td><td className="font-mono">1,024 MB</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>상단 버튼에서 <strong>길이·무게·온도·면적·부피·데이터</strong> 중 변환할 종류를 고릅니다. 종류를 바꾸면 목록의 첫 번째와 두 번째 단위가 기본으로 선택됩니다.</li>
          <li>왼쪽 <strong>변환할 값</strong> 칸에 숫자를 입력하고, 아래 목록에서 원래 단위를 선택합니다.</li>
          <li>오른쪽 목록에서 바꾸고 싶은 단위를 고르면 <strong>결과</strong> 칸에 즉시 값이 표시됩니다. 별도의 계산 버튼은 없습니다.</li>
          <li>가운데 <strong>↔ 버튼</strong>을 누르면 원래 단위와 결과 단위가 서로 바뀌어 반대 방향 환산을 바로 확인할 수 있습니다.</li>
          <li>아래 <strong>빠른 변환</strong> 영역에서는 같은 값을 해당 종류의 나머지 단위로 한꺼번에 환산한 값(유효숫자 4자리)을 볼 수 있어 여러 단위를 비교할 때 편합니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📏 세 가지 단위 체계 이해하기
        </h2>
        <p className="text-sm leading-relaxed">
          <strong>미터법(SI)</strong>은 미터·킬로그램·리터처럼 10의 거듭제곱으로 단위가 이어지는 체계라 mm → cm → m → km 변환이 소수점 이동만으로 끝납니다.
          반면 <strong>야드파운드법</strong>은 1피트가 12인치, 1야드가 3피트, 1마일이 1,760야드처럼 배수가 제각각이라 암산이 어렵습니다.
          현재 인치·피트·파운드는 미터법을 기준으로 정의되어 있어 1인치는 정확히 2.54cm, 1파운드는 정확히 0.45359237kg입니다.
          한국 <strong>전통 단위</strong>인 평은 사방 6자(약 1.818m) 넓이로 약 3.3058㎡이고, 이 도구의 근은 고기를 잴 때 쓰는 600g 기준입니다.
          법정 계량 단위는 미터법이지만 생활에서는 여전히 평과 근이 많이 쓰이기 때문에 환산이 자주 필요합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🗂️ 생활 속 환산 예시
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">상황</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">환산</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">아파트 전용 84㎡</td><td className="py-2 px-2 font-mono">약 25.4평</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">아파트 전용 59㎡</td><td className="py-2 px-2 font-mono">약 17.8평</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">1헥타르 / 1에이커</td><td className="py-2 px-2 font-mono">약 3,025평 / 약 1,224평</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">키 6피트</td><td className="py-2 px-2 font-mono">182.88cm</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">하프 / 풀 마라톤</td><td className="py-2 px-2 font-mono">약 13.1마일 / 약 26.2마일</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">체중 70kg</td><td className="py-2 px-2 font-mono">약 154.3lb</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">1파운드</td><td className="py-2 px-2 font-mono">16온스 (약 453.6g)</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">오븐 350°F</td><td className="py-2 px-2 font-mono">약 176.7°C</td></tr>
              <tr className="border-b border-gray-200 dark:border-gray-800"><td className="py-2 px-2">물의 어는점 / 끓는점</td><td className="py-2 px-2 font-mono">0°C = 32°F = 273.15K / 100°C = 212°F</td></tr>
              <tr><td className="py-2 px-2">인터넷 100Mbit</td><td className="py-2 px-2 font-mono">12.5MB</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 단위 변환 활용 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>부동산</strong>: 평 → 제곱미터 변환으로 실제 면적 파악 (33평 ≈ 109㎡)</li>
          <li><strong>요리</strong>: 컵, 밀리리터, 파인트 간 변환 (1 cup = 240ml)</li>
          <li><strong>운동</strong>: 마일 → 킬로미터 변환 (5K = 3.1마일)</li>
          <li><strong>저장장치</strong>: GB/TB 변환 (1TB = 1,024GB)</li>
          <li><strong>해외 직구</strong>: 파운드·온스로 표기된 배송 무게를 kg·g으로 바꿔 배송비를 가늠할 수 있습니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 환산할 때 주의할 점
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>갤런·쿼트·파인트는 미국 기준</strong>입니다. 1갤런은 약 3.785L이며, 영국 갤런(약 4.546L)과는 다릅니다.</li>
          <li><strong>톤은 미터톤(1,000kg)</strong>입니다. 미국의 쇼트톤(약 907kg)이나 영국의 롱톤(약 1,016kg)과 혼동하지 마세요.</li>
          <li><strong>컵은 240ml 기준</strong>입니다. 한국·일본 레시피의 계량컵(200ml)이나 일부 국가의 250ml 컵과 차이가 있으니 레시피 출처를 확인하세요.</li>
          <li><strong>비트와 바이트는 8배 차이</strong>가 납니다. 통신 속도는 보통 비트(Mbps), 파일 크기는 바이트(MB)로 표기하므로 다운로드 시간을 계산할 때 단위를 맞춰야 합니다.</li>
          <li><strong>온도는 비율이 아니라 기준점이 다릅니다.</strong> 섭씨와 화씨는 −40도에서 값이 같아지며, 켈빈은 섭씨에 273.15를 더한 값입니다.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '1 평은 몇 제곱미터인가요?',
            answer: '1 평은 약 3.3058 제곱미터입니다. 아파트 33평은 약 109제곱미터(전용면적 기준으로는 84㎡ 정도)입니다.',
          },
          {
            question: '화씨 100도는 섭씨로 몇 도인가요?',
            answer: '화씨 100°F는 섭씨 약 37.8°C입니다. 사람 체온이 화씨 98.6°F(섭씨 37°C) 정도이므로 미열 상태입니다.',
          },
          {
            question: 'KB, MB, GB 변환이 1,000이 아니라 1,024인 이유는?',
            answer: '컴퓨터는 2진법을 사용하므로 2^10=1,024를 기준으로 합니다. 단, 저장장치 제조사는 1,000 기준(SI)으로 표기해 실제 용량이 적어 보일 수 있습니다.',
          },
          {
            question: '결과가 1.234567e-7처럼 나오는 건 무슨 뜻인가요?',
            answer: '결과가 0.0001보다 작거나 1,000만보다 크면 지수 표기로 보여줍니다. e-7은 10의 -7제곱을 곱한다는 뜻으로, 1.234567e-7은 0.0000001234567입니다. 그 사이 값은 유효숫자 10자리까지 일반 숫자로 표시됩니다.',
          },
          {
            question: '채소나 과일 1근도 600g으로 계산하면 되나요?',
            answer: '아닙니다. 이 도구의 근은 육류에 쓰는 600g 기준입니다. 채소·과일은 관습적으로 1근을 375g으로 보는 경우가 많으니, 이때는 g 단위로 직접 입력해 환산하는 것이 정확합니다.',
          },
        ]}
      />
    </div>
  );
}
