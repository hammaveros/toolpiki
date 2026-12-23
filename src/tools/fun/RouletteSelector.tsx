'use client';

import { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ResultShareButtons } from '@/components/share/ResultShareButtons';
import { FaqSection } from '@/components/ui/FaqItem';
import { encodeShareData, decodeShareData } from '@/lib/utils/share-encoding';

const COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
  '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
  '#BB8FCE', '#85C1E9', '#F8B500', '#00CED1'
];

interface RouletteItem {
  name: string;
  weight: number;
}

export function RouletteSelector() {
  const [items, setItems] = useState<RouletteItem[]>([
    { name: '옵션 1', weight: 1 },
    { name: '옵션 2', weight: 1 },
    { name: '옵션 3', weight: 1 },
  ]);
  const [newItem, setNewItem] = useState('');
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 총 가중치 계산
  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);

  const addItem = () => {
    if (!newItem.trim() || items.length >= 12) return;
    setItems([...items, { name: newItem.trim(), weight: 1 }]);
    setNewItem('');
  };

  const removeItem = (index: number) => {
    if (items.length <= 2) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: 'name' | 'weight', value: string | number) => {
    const newItems = [...items];
    if (field === 'name') {
      newItems[index].name = value as string;
    } else {
      newItems[index].weight = Math.max(1, Math.min(1000, Number(value) || 1));
    }
    setItems(newItems);
  };

  // 룰렛 그리기
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const center = size / 2;
    const radius = center - 10;

    ctx.clearRect(0, 0, size, size);

    let currentAngle = (rotation * Math.PI) / 180;

    items.forEach((item, i) => {
      // 가중치에 따른 각도 계산
      const sliceAngle = (item.weight / totalWeight) * 2 * Math.PI;
      const startAngle = currentAngle;
      const endAngle = currentAngle + sliceAngle;

      // 파이 조각
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = COLORS[i % COLORS.length];
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 텍스트 (조각이 너무 작으면 숨김)
      if (sliceAngle > 0.3) {
        ctx.save();
        ctx.translate(center, center);
        ctx.rotate(startAngle + sliceAngle / 2);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#000';
        ctx.font = 'bold 14px sans-serif';
        const text = item.name.length > 8 ? item.name.slice(0, 8) + '...' : item.name;
        ctx.fillText(text, radius - 20, 5);
        ctx.restore();
      }

      currentAngle = endAngle;
    });

    // 중앙 원
    ctx.beginPath();
    ctx.arc(center, center, 20, 0, 2 * Math.PI);
    ctx.fillStyle = '#333';
    ctx.fill();
  }, [items, rotation, totalWeight]);

  // 결과 인덱스와 최종 각도 저장 (공유용)
  const [winnerIndex, setWinnerIndex] = useState<number | null>(null);
  const [finalAngle, setFinalAngle] = useState<number | null>(null);

  const spinToAngle = (targetFinalAngle: number, targetWinnerIdx: number, duration = 4000) => {
    setIsSpinning(true);
    setResult(null);

    const startRotation = rotation;
    // 최소 5바퀴 + 목표 각도까지
    const minSpins = 5 * 360;
    const targetMod = ((targetFinalAngle % 360) + 360) % 360;
    const currentMod = ((startRotation % 360) + 360) % 360;
    let diff = targetMod - currentMod;
    if (diff < 0) diff += 360;
    const totalRotation = minSpins + diff;

    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentRotation = startRotation + totalRotation * eased;

      setRotation(currentRotation);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setIsSpinning(false);
        setWinnerIndex(targetWinnerIdx);
        setFinalAngle(currentRotation);
        setResult(items[targetWinnerIdx]?.name ?? '');
      }
    };

    requestAnimationFrame(animate);
  };

  const spin = () => {
    if (isSpinning || items.length < 2) return;

    setIsSpinning(true);
    setResult(null);

    const spins = 5 + Math.random() * 5; // 5~10바퀴
    const extraDegrees = Math.random() * 360;
    const totalRotation = spins * 360 + extraDegrees;

    // 애니메이션
    const startRotation = rotation;
    const duration = 4000;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentRotation = startRotation + totalRotation * eased;

      setRotation(currentRotation);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setIsSpinning(false);

        // 결과 계산 (화살표는 오른쪽 = 0도, 3시 방향)
        const finalRotation = currentRotation % 360;
        // 화살표가 오른쪽에 있으므로 0도 기준, 반시계 방향으로 계산
        const adjustedRotation = (360 - finalRotation) % 360;
        const targetAngle = adjustedRotation / 360; // 0~1 비율로 변환

        // 가중치 기반으로 어떤 항목에 도달했는지 계산
        let accumulatedWeight = 0;
        let selectedIndex = 0;
        for (let i = 0; i < items.length; i++) {
          accumulatedWeight += items[i].weight / totalWeight;
          if (targetAngle < accumulatedWeight) {
            selectedIndex = i;
            break;
          }
        }

        setWinnerIndex(selectedIndex);
        setFinalAngle(currentRotation);
        setResult(items[selectedIndex].name);
      }
    };

    requestAnimationFrame(animate);
  };

  const getShareUrl = () => {
    if (!result || winnerIndex === null || finalAngle === null) return '';
    const data = {
      i: items.map(item => item.name),
      iw: items.map(item => item.weight),
      w: winnerIndex,
      a: finalAngle,
    };
    const encoded = encodeShareData({ ...data, a: Math.round(data.a * 100) / 100 });
    return `${window.location.origin}${window.location.pathname}#share=${encoded}`;
  };

  // URL hash에서 공유 데이터 복원
  const sharedDataRef = useRef<{ items: RouletteItem[]; winnerIndex: number; angle: number } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (!hash.startsWith('#share=')) return;

    try {
      const parsed = decodeShareData(hash.slice(7));

      // 새 형식: { i, iw, w, a }
      if (parsed.i && typeof parsed.w === 'number' && typeof parsed.a === 'number') {
        const weights: number[] = parsed.iw || parsed.i.map(() => 1);
        const loadedItems: RouletteItem[] = (parsed.i as string[]).map((name: string, idx: number) => ({
          name,
          weight: weights[idx] ?? 1,
        }));
        setItems(loadedItems);
        sharedDataRef.current = { items: loadedItems, winnerIndex: parsed.w, angle: parsed.a };
        window.history.replaceState(null, '', window.location.pathname);
        return;
      }

      // 이전 버전 호환 (items + result)
      if (parsed.items && parsed.result) {
        const loadedItems = parsed.items.map((item: string | RouletteItem) =>
          typeof item === 'string' ? { name: item, weight: 1 } : item
        );
        setItems(loadedItems);
        setResult(parsed.result);
        window.history.replaceState(null, '', window.location.pathname);
      }
    } catch {
      // ignore
    }
  }, []);

  // 공유 데이터가 세팅된 후 자동 스핀
  const hasAutoSpun = useRef(false);
  useEffect(() => {
    if (hasAutoSpun.current || !sharedDataRef.current) return;
    if (items.length < 2) return;
    // items가 세팅된 후 실행
    const data = sharedDataRef.current;
    if (items[0]?.name !== data.items[0]?.name) return;
    hasAutoSpun.current = true;
    sharedDataRef.current = null;
    // 약간의 딜레이 후 자동 스핀
    const timer = setTimeout(() => {
      spinToAngle(data.angle, data.winnerIndex);
    }, 500);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  return (
    <div className="space-y-2">
      {/* 룰렛 */}
      <div className="relative flex justify-center">
        <canvas
          ref={canvasRef}
          width={300}
          height={300}
          className="rounded-full shadow-lg"
        />
        {/* 화살표 */}
        <div className="absolute right-[calc(50%-160px)] top-1/2 -translate-y-1/2">
          <div className="w-0 h-0 border-t-[15px] border-t-transparent border-r-[25px] border-r-red-500 border-b-[15px] border-b-transparent" />
        </div>
      </div>

      {/* 결과 + 버튼 영역 */}
      <Card variant="bordered" className="p-4 md:p-6 text-center">
        <div>
          <div className={`text-3xl font-bold mb-4 min-h-[50px] flex items-center justify-center ${isSpinning ? 'animate-pulse' : ''}`}>
            {result ? (
              <span className="text-blue-600 dark:text-blue-400">🎉 {result}</span>
            ) : (
              <span className="text-gray-400">?</span>
            )}
          </div>
          {result && !isSpinning && (
            <div className="mb-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {items.length}개 항목 중 선택됨
              </p>
            </div>
          )}
        </div>
        <Button
          onClick={spin}
          disabled={isSpinning || items.length < 2}
          size="lg"
          className="px-8"
        >
          {isSpinning ? '돌아가는 중...' : '🎰 돌리기!'}
        </Button>
        {result && !isSpinning && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <ResultShareButtons
              url={getShareUrl()}
              title={`룰렛 결과: ${result}`}
              description={`${items.length}개 항목 중 선택 - ToolPiki`}
            />
          </div>
        )}
      </Card>

      {/* 항목 관리 */}
      <Card variant="bordered" className="p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium">항목 ({items.length}/12)</p>
          <p className="text-xs text-gray-500">가중치: 1~1000 (높을수록 당첨 확률 ↑)</p>
        </div>

        <div className="space-y-2 mb-3">
          {items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: COLORS[idx % COLORS.length] }}
              />
              <Input
                value={item.name}
                onChange={(e) => updateItem(idx, 'name', e.target.value)}
                className="flex-1"
              />
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={1}
                  max={1000}
                  value={item.weight}
                  onChange={(e) => updateItem(idx, 'weight', e.target.value)}
                  className="w-16 h-9 text-center text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
                />
                <span className="text-xs text-gray-400 w-12">
                  ({Math.round((item.weight / totalWeight) * 100)}%)
                </span>
              </div>
              {items.length > 2 && (
                <button
                  onClick={() => removeItem(idx)}
                  className="text-gray-400 hover:text-red-500 px-2"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <Input
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            placeholder="새 항목 추가"
            onKeyDown={(e) => e.key === 'Enter' && addItem()}
            className="flex-1"
          />
          <Button onClick={addItem} disabled={items.length >= 12} size="sm">
            추가
          </Button>
        </div>
      </Card>

      {/* SEO 콘텐츠 */}
      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-8 text-gray-700 dark:text-gray-300">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎰 룰렛 돌리기란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">룰렛 돌리기는 여러 선택지 중 하나를 무작위로 선정하는 시각적 도구입니다.</strong>{' '}
          <strong>최대 12개 항목</strong>을 추가하고, 화려한 색상과 부드러운 애니메이션으로 룰렛이 돌아가는 것을 감상하세요.
          각 항목에 <strong>가중치(1~1000)</strong>를 설정하여 당첨 확률을 세밀하게 조절할 수 있습니다.
          점심 메뉴, 당번 정하기, 경품 추첨, 발표 순서 등 다양한 상황에서 활용하세요.
        </p>

        <div className="mt-4 rounded-lg bg-violet-50 dark:bg-violet-950/30 border border-violet-100 dark:border-violet-900 p-4 text-sm">
          <p className="font-semibold text-violet-900 dark:text-violet-200 mb-1">🧮 확률 공식</p>
          <p className="text-violet-800 dark:text-violet-300">
            각 항목 확률은 <strong>P(i) = w(i) / Σw</strong>. A=5, B=3, C=2면 각각 <strong>50% / 30% / 20%</strong>.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside text-gray-600 dark:text-gray-400">
          <li>
            <strong className="text-gray-900 dark:text-white">항목 입력</strong>: 처음에는 &apos;옵션 1~3&apos;이 들어 있습니다. 각 입력칸을 눌러 원하는 이름으로 바로 고치면 됩니다.
          </li>
          <li>
            <strong className="text-gray-900 dark:text-white">항목 추가·삭제</strong>: 하단 &apos;새 항목 추가&apos; 칸에 입력하고 Enter 키나 추가 버튼을 누르면 룰렛에 칸이 하나 늘어납니다. 필요 없는 항목은 오른쪽 × 버튼으로 지웁니다. 항목은 최소 2개, 최대 12개까지 유지됩니다.
          </li>
          <li>
            <strong className="text-gray-900 dark:text-white">가중치 조절(선택)</strong>: 숫자 칸에 1~1000 사이 값을 넣으면 옆에 실제 확률(%)이 바로 표시되고, 룰렛 조각 크기도 그 비율대로 다시 그려집니다.
          </li>
          <li>
            <strong className="text-gray-900 dark:text-white">돌리기</strong>: &apos;돌리기!&apos; 버튼을 누르면 룰렛이 약 4초 동안 회전하다가 서서히 멈춥니다. 오른쪽 빨간 화살표가 가리키는 칸이 결과입니다.
          </li>
          <li>
            <strong className="text-gray-900 dark:text-white">결과 확인·공유</strong>: 당첨 항목이 큰 글씨로 표시되고, 아래 공유 버튼으로 결과 링크를 보낼 수 있습니다. 같은 설정으로 다시 돌리고 싶으면 버튼만 한 번 더 누르면 됩니다.
          </li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          가중치 활용 예시
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-3 font-semibold">상황</th>
                <th className="text-left py-2 px-3 font-semibold">설정 예시</th>
                <th className="text-left py-2 px-3 font-semibold">효과</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 dark:text-gray-400">
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 px-3">경품 추첨</td>
                <td className="py-2 px-3">1등(1), 2등(3), 3등(6)</td>
                <td className="py-2 px-3">등수 낮을수록 잘 나옴</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 px-3">선호도 반영</td>
                <td className="py-2 px-3">좋아하는 메뉴(5), 싫은 메뉴(1)</td>
                <td className="py-2 px-3">선호 메뉴 자주 당첨</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 px-3">벌칙 완화</td>
                <td className="py-2 px-3">면제(8), 가벼운 벌칙(5), 강한 벌칙(1)</td>
                <td className="py-2 px-3">강한 벌칙 거의 안 나옴</td>
              </tr>
              <tr>
                <td className="py-2 px-3">공정한 추첨</td>
                <td className="py-2 px-3">모든 항목 가중치 1</td>
                <td className="py-2 px-3">동일 확률 (기본값)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧮 가중치 계산 원리
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          이 룰렛은 단순한 균등 확률이 아닌 '가중 무작위(weighted random)' 방식으로 동작합니다.
          각 항목의 당첨 확률은 <span className="font-mono bg-gray-100 dark:bg-gray-800 px-1 rounded">P(i) = w(i) / Σw</span> 공식으로 계산됩니다.
          예를 들어 A=5, B=3, C=2 가중치를 주면 총합 10이 되고, A는 50%·B는 30%·C는 20% 확률을 갖습니다.
          파이 차트의 조각 크기가 곧 확률이므로 시각적으로도 직관적이며, 룰렛이 멈춘 화살표 위치를 누적 확률 구간에 매핑해 당첨 항목을 결정합니다.
        </p>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          가중치 1:1:1로 3개 항목을 두면 각 33.3%이고, 1:1:8로 두면 마지막 항목이 80% 확률로 뽑힙니다.
          1~1000 범위 덕분에 0.1%(1:999) 같은 희박 확률부터 균등까지 자유롭게 조절할 수 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 사용 팁 & 활용 아이디어
        </h2>
        <ul className="text-sm space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li><strong>회식 자리 선정</strong>: 한식·중식·일식·양식·분식을 1:1:1:1:1로 두면 균등, 분식만 5로 두면 분식이 더 자주.</li>
          <li><strong>독서 모임 다음 책</strong>: 추천 책 10권 입력 후 균등으로 돌리면 공정한 추첨.</li>
          <li><strong>이벤트 경품 추첨</strong>: 1등 1, 2등 5, 참가상 30 가중치로 등급별 확률 조절.</li>
          <li><strong>업무 분담</strong>: 모두가 싫어하는 업무에 가중치를 낮게(1), 선호 업무에 높게(10) 두어 부담 분산.</li>
          <li><strong>모바일 친화</strong>: 화면이 작으면 항목 텍스트가 8자에서 자동 잘림 처리, 결과 카드에서 전체 이름 확인 가능.</li>
          <li><strong>결과 공유</strong>: 룰렛이 멈춘 정확한 각도까지 URL에 저장돼, 친구가 링크를 열면 같은 결과로 재현됩니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🎯 상황별 활용 사례
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 text-sm">
          <div className="rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 p-3">
            <p className="font-semibold text-gray-900 dark:text-white mb-1">🍜 점심 메뉴</p>
            <p className="leading-relaxed text-gray-600 dark:text-gray-400">
              후보 메뉴를 적어 두고 돌리면 &quot;아무거나&quot;로 끝나지 않는 대화를 빠르게 정리할 수 있습니다. 어제 먹은 메뉴는 가중치를 낮추는 식으로 조절해 보세요.
            </p>
          </div>
          <div className="rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 p-3">
            <p className="font-semibold text-gray-900 dark:text-white mb-1">🎤 발표·청소 순서</p>
            <p className="leading-relaxed text-gray-600 dark:text-gray-400">
              참가자 이름을 균등 가중치로 넣고 한 명씩 뽑습니다. 이미 뽑힌 사람은 × 버튼으로 지운 뒤 다시 돌리면 중복 없이 순서를 정할 수 있습니다.
            </p>
          </div>
          <div className="rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 p-3">
            <p className="font-semibold text-gray-900 dark:text-white mb-1">🎲 모임 벌칙</p>
            <p className="leading-relaxed text-gray-600 dark:text-gray-400">
              노래 한 곡, 음료 사기, 사진 찍어 주기처럼 가벼운 벌칙을 넣어 분위기를 살립니다. 모두가 화면에서 돌아가는 과정을 보므로 결과에 대한 불만이 적습니다.
            </p>
          </div>
          <div className="rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 p-3">
            <p className="font-semibold text-gray-900 dark:text-white mb-1">🎁 소규모 경품</p>
            <p className="leading-relaxed text-gray-600 dark:text-gray-400">
              사내 행사나 수업 이벤트에서 상품 종류를 칸으로 만들고 수량에 맞춰 가중치를 주면, 재고가 많은 상품이 더 자주 나오도록 맞출 수 있습니다.
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚖️ 공정성과 주의사항
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          회전량은 브라우저의 난수 함수(Math.random)로 매번 새로 정해집니다. 5~10바퀴에 임의의 각도를 더한 만큼 돌기 때문에 버튼을 누르는 타이밍이나 이전 결과가 다음 결과에 영향을 주지 않습니다.
          모든 계산은 사용자의 브라우저 안에서만 이루어지며, 입력한 항목이 서버로 전송되지 않습니다. 다만 공유 링크를 만들면 항목 이름과 가중치가 링크 주소에 담기므로 개인정보가 들어간 이름은 주의해서 공유하세요.
        </p>
        <ul className="text-sm space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li>가중치를 바꾸면 확률도 바뀝니다. 여러 사람이 함께 쓸 때는 돌리기 전에 가중치 설정을 화면으로 공개하는 것이 좋습니다.</li>
          <li>조각이 너무 작으면 룰렛 위 글자가 생략되지만 추첨 대상에서 빠지는 것은 아닙니다. 아래 항목 목록의 퍼센트로 확인할 수 있습니다.</li>
          <li>이 도구는 일상적인 선택과 놀이를 위한 것으로, 금전이 오가는 도박이나 법적 효력이 필요한 공식 추첨에는 사용하지 마세요.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: '가중치는 어떻게 작동하나요?',
            answer: '가중치는 해당 항목의 상대적 당첨 확률을 결정합니다. 예를 들어 A(가중치 2)와 B(가중치 1)가 있으면 A는 약 67%, B는 약 33% 확률로 당첨됩니다. 가중치 합이 분모가 되고 각 항목 가중치가 분자가 되는 단순한 비율 계산입니다.',
          },
          {
            question: '균등한 확률로 하려면?',
            answer: '모든 항목의 가중치를 동일하게(예: 전부 1) 설정하면 N개 항목이 각각 1/N 확률로 동일하게 선택됩니다. 기본값이 1이라 그대로 두면 자동으로 균등 추첨이 됩니다.',
          },
          {
            question: '가중치 범위가 왜 1~1000인가요?',
            answer: '세밀한 확률 조절을 위해 넓은 범위를 제공합니다. 예를 들어 0.1% 확률을 표현하려면 1:999 비율로 설정할 수 있고, 0이나 음수는 의미가 없어 1을 최소값으로 두었습니다.',
          },
          {
            question: '한 번 돌린 결과를 친구에게 그대로 보여주려면?',
            answer: '결과 공유 버튼으로 생성된 링크에는 항목·가중치·당첨 인덱스·최종 각도까지 모두 인코딩되어 있어, 친구가 링크를 열면 같은 룰렛이 같은 자리에서 멈추는 애니메이션을 그대로 볼 수 있습니다.',
          },
          {
            question: '항목을 13개 이상 넣을 수는 없나요?',
            answer: '룰렛 한 판에 들어가는 항목은 최대 12개입니다. 칸이 더 많아지면 조각이 좁아져 글자를 알아보기 어렵기 때문입니다. 후보가 많다면 그룹을 나눠 1차로 돌린 뒤, 1차 당첨 항목끼리 다시 돌리는 방식으로 활용할 수 있습니다.',
          },
        ]}
      />
    </div>
  );
}
