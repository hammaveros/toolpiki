'use client';

import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { FaqSection } from '@/components/ui/FaqItem';

type FlexDirection = 'row' | 'row-reverse' | 'column' | 'column-reverse';
type JustifyContent = 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly';
type AlignItems = 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline';
type FlexWrap = 'nowrap' | 'wrap' | 'wrap-reverse';
type AlignContent = 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'stretch';

interface FlexItem {
  id: number;
  flexGrow: number;
  flexShrink: number;
  flexBasis: string;
  alignSelf: 'auto' | AlignItems;
  order: number;
}

let itemIdCounter = 1;

const createItem = (): FlexItem => ({
  id: itemIdCounter++,
  flexGrow: 0,
  flexShrink: 1,
  flexBasis: 'auto',
  alignSelf: 'auto',
  order: 0,
});

export function FlexboxPlayground() {
  const [direction, setDirection] = useState<FlexDirection>('row');
  const [justifyContent, setJustifyContent] = useState<JustifyContent>('flex-start');
  const [alignItems, setAlignItems] = useState<AlignItems>('stretch');
  const [flexWrap, setFlexWrap] = useState<FlexWrap>('nowrap');
  const [alignContent, setAlignContent] = useState<AlignContent>('stretch');
  const [gap, setGap] = useState(8);
  const [items, setItems] = useState<FlexItem[]>([createItem(), createItem(), createItem()]);
  const [selectedItem, setSelectedItem] = useState<number | null>(null);

  const containerCss = useMemo(() => {
    let css = `display: flex;\nflex-direction: ${direction};\njustify-content: ${justifyContent};\nalign-items: ${alignItems};\nflex-wrap: ${flexWrap};`;
    if (flexWrap !== 'nowrap') {
      css += `\nalign-content: ${alignContent};`;
    }
    if (gap > 0) {
      css += `\ngap: ${gap}px;`;
    }
    return css;
  }, [direction, justifyContent, alignItems, flexWrap, alignContent, gap]);

  const addItem = () => {
    setItems(prev => [...prev, createItem()]);
  };

  const removeItem = (id: number) => {
    if (items.length > 1) {
      setItems(prev => prev.filter(item => item.id !== id));
      if (selectedItem === id) setSelectedItem(null);
    }
  };

  const updateItem = (id: number, key: keyof FlexItem, value: number | string) => {
    setItems(prev => prev.map(item =>
      item.id === id ? { ...item, [key]: value } : item
    ));
  };

  const selected = items.find(i => i.id === selectedItem);

  return (
    <div className="space-y-6">
      {/* Container 설정 */}
      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">컨테이너 설정</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">flex-direction</label>
            <select
              value={direction}
              onChange={(e) => setDirection(e.target.value as FlexDirection)}
              className="w-full px-2 py-1.5 text-sm border rounded dark:bg-gray-800 dark:border-gray-700"
            >
              <option value="row">row</option>
              <option value="row-reverse">row-reverse</option>
              <option value="column">column</option>
              <option value="column-reverse">column-reverse</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">justify-content</label>
            <select
              value={justifyContent}
              onChange={(e) => setJustifyContent(e.target.value as JustifyContent)}
              className="w-full px-2 py-1.5 text-sm border rounded dark:bg-gray-800 dark:border-gray-700"
            >
              <option value="flex-start">flex-start</option>
              <option value="flex-end">flex-end</option>
              <option value="center">center</option>
              <option value="space-between">space-between</option>
              <option value="space-around">space-around</option>
              <option value="space-evenly">space-evenly</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">align-items</label>
            <select
              value={alignItems}
              onChange={(e) => setAlignItems(e.target.value as AlignItems)}
              className="w-full px-2 py-1.5 text-sm border rounded dark:bg-gray-800 dark:border-gray-700"
            >
              <option value="flex-start">flex-start</option>
              <option value="flex-end">flex-end</option>
              <option value="center">center</option>
              <option value="stretch">stretch</option>
              <option value="baseline">baseline</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">flex-wrap</label>
            <select
              value={flexWrap}
              onChange={(e) => setFlexWrap(e.target.value as FlexWrap)}
              className="w-full px-2 py-1.5 text-sm border rounded dark:bg-gray-800 dark:border-gray-700"
            >
              <option value="nowrap">nowrap</option>
              <option value="wrap">wrap</option>
              <option value="wrap-reverse">wrap-reverse</option>
            </select>
          </div>
          {flexWrap !== 'nowrap' && (
            <div>
              <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">align-content</label>
              <select
                value={alignContent}
                onChange={(e) => setAlignContent(e.target.value as AlignContent)}
                className="w-full px-2 py-1.5 text-sm border rounded dark:bg-gray-800 dark:border-gray-700"
              >
                <option value="flex-start">flex-start</option>
                <option value="flex-end">flex-end</option>
                <option value="center">center</option>
                <option value="space-between">space-between</option>
                <option value="space-around">space-around</option>
                <option value="stretch">stretch</option>
              </select>
            </div>
          )}
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">gap: {gap}px</label>
            <input
              type="range"
              min={0}
              max={32}
              value={gap}
              onChange={(e) => setGap(Number(e.target.value))}
              className="w-full mt-1"
            />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 미리보기 */}
        <Card variant="bordered" className="p-4 lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">미리보기</h3>
            <Button variant="secondary" size="sm" onClick={addItem}>
              + 아이템 추가
            </Button>
          </div>
          <div
            className="min-h-[300px] bg-gray-100 dark:bg-gray-800 rounded-lg p-4 border-2 border-dashed border-gray-300 dark:border-gray-600"
            style={{
              display: 'flex',
              flexDirection: direction,
              justifyContent: justifyContent,
              alignItems: alignItems,
              flexWrap: flexWrap,
              alignContent: alignContent,
              gap: gap,
            }}
          >
            {items.map((item, idx) => (
              <div
                key={item.id}
                onClick={() => setSelectedItem(item.id)}
                className={`flex items-center justify-center text-white font-bold text-sm cursor-pointer transition-all ${
                  selectedItem === item.id
                    ? 'ring-2 ring-blue-500 ring-offset-2'
                    : ''
                }`}
                style={{
                  minWidth: 60,
                  minHeight: 60,
                  padding: '12px 16px',
                  backgroundColor: `hsl(${(idx * 50) % 360}, 70%, 50%)`,
                  borderRadius: 8,
                  flexGrow: item.flexGrow,
                  flexShrink: item.flexShrink,
                  flexBasis: item.flexBasis,
                  alignSelf: item.alignSelf,
                  order: item.order,
                }}
              >
                {idx + 1}
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            아이템을 클릭하여 개별 속성을 수정하세요
          </p>
        </Card>

        {/* 아이템 설정 */}
        <Card variant="bordered" className="p-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
            {selected ? `아이템 ${items.findIndex(i => i.id === selected.id) + 1} 설정` : '아이템 선택'}
          </h3>
          {selected ? (
            <div className="space-y-4">
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">flex-grow: {selected.flexGrow}</label>
                <input
                  type="range"
                  min={0}
                  max={5}
                  value={selected.flexGrow}
                  onChange={(e) => updateItem(selected.id, 'flexGrow', Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">flex-shrink: {selected.flexShrink}</label>
                <input
                  type="range"
                  min={0}
                  max={5}
                  value={selected.flexShrink}
                  onChange={(e) => updateItem(selected.id, 'flexShrink', Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">flex-basis</label>
                <input
                  type="text"
                  value={selected.flexBasis}
                  onChange={(e) => updateItem(selected.id, 'flexBasis', e.target.value)}
                  placeholder="auto, 100px, 50%..."
                  className="w-full px-2 py-1.5 text-sm border rounded dark:bg-gray-800 dark:border-gray-700"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">align-self</label>
                <select
                  value={selected.alignSelf}
                  onChange={(e) => updateItem(selected.id, 'alignSelf', e.target.value)}
                  className="w-full px-2 py-1.5 text-sm border rounded dark:bg-gray-800 dark:border-gray-700"
                >
                  <option value="auto">auto</option>
                  <option value="flex-start">flex-start</option>
                  <option value="flex-end">flex-end</option>
                  <option value="center">center</option>
                  <option value="stretch">stretch</option>
                  <option value="baseline">baseline</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">order: {selected.order}</label>
                <input
                  type="range"
                  min={-3}
                  max={3}
                  value={selected.order}
                  onChange={(e) => updateItem(selected.id, 'order', Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => removeItem(selected.id)}
                className="w-full text-red-500"
                disabled={items.length <= 1}
              >
                아이템 삭제
              </Button>
            </div>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              미리보기에서 아이템을 클릭하면 개별 속성을 수정할 수 있습니다.
            </p>
          )}
        </Card>
      </div>

      {/* CSS 코드 */}
      <Card variant="bordered" className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">CSS 코드</h3>
          <CopyButton text={containerCss} />
        </div>
        <pre className="p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm font-mono overflow-x-auto whitespace-pre-wrap">
          {containerCss}
        </pre>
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
          📦 Flexbox Playground란?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">CSS Flexbox 속성을 슬라이더로 조절하며 즉시 결과를 보는 인터랙티브 도구입니다.</strong>{' '}
          <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">flex-direction</code>, <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">justify-content</code>, <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">align-items</code>와 아이템의 <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">flex-grow</code>, <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">order</code>를 <strong>실시간으로 비교</strong>할 수 있습니다.
          설정값은 <strong>CSS 코드로 자동 생성</strong>되어 바로 복사·붙여넣기 가능합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ 사용 방법
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li><strong>컨테이너 설정</strong>에서 flex-direction, justify-content, align-items, flex-wrap을 고르고 gap 슬라이더로 아이템 간격(0~32px)을 조절합니다. flex-wrap을 wrap 또는 wrap-reverse로 바꾸면 align-content 항목이 추가로 나타납니다.</li>
          <li>미리보기의 <strong>+ 아이템 추가</strong> 버튼으로 아이템 수를 늘려 줄바꿈과 공간 배분이 어떻게 달라지는지 확인합니다. 처음에는 3개로 시작하며 최소 1개는 남아 있어야 합니다.</li>
          <li>미리보기에서 아이템을 클릭하면 오른쪽 패널에서 flex-grow(0~5), flex-shrink(0~5), flex-basis, align-self, order(-3~3)를 아이템별로 바꿀 수 있습니다.</li>
          <li>하단 <strong>CSS 코드</strong> 영역의 복사 버튼으로 컨테이너 CSS를 복사해 프로젝트에 붙여넣습니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 주축과 교차축 이해하기
        </h2>
        <p className="text-sm leading-relaxed">
          Flexbox의 정렬은 모두 두 개의 축을 기준으로 동작합니다. flex-direction이 row이면 주축은 가로, 교차축은 세로이고, column이면 그 반대가 됩니다.
          justify-content는 항상 주축을, align-items는 항상 교차축을 다루기 때문에 방향을 column으로 바꾸면 같은 justify-content: center라도 가로가 아닌 세로 가운데 정렬이 됩니다.
          row-reverse나 column-reverse처럼 -reverse가 붙은 값은 시작점과 끝점을 뒤집으므로 flex-start가 반대쪽 끝을 가리키게 됩니다.
          미리보기에서 다른 값은 그대로 두고 flex-direction만 바꿔 보면 이 관계를 가장 빠르게 익힐 수 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 주요 Flexbox 속성
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">속성</th>
                <th className="text-left py-2 px-2">적용 대상</th>
                <th className="text-left py-2 px-2">설명</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">flex-direction</td><td>컨테이너</td><td>주축 방향 (row, column)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">justify-content</td><td>컨테이너</td><td>주축 정렬 (start, center, space-between)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">align-items</td><td>컨테이너</td><td>교차축 정렬 (start, center, stretch)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">flex-wrap</td><td>컨테이너</td><td>줄바꿈 여부 (nowrap, wrap)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">flex-grow</td><td>아이템</td><td>남은 공간 배분 비율</td></tr>
              <tr><td className="py-2 px-2 font-mono">order</td><td>아이템</td><td>배치 순서 변경</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Flexbox 활용 팁
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>중앙 정렬</strong> — <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">justify-content: center</code> + <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">align-items: center</code>로 완벽 중앙 배치</li>
          <li><strong>균등 배분</strong> — <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">space-between</code>으로 첫/끝 요소 양 끝, 나머지 균등 배치</li>
          <li><strong>반응형 그리드</strong> — <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">flex-wrap: wrap</code> + <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">flex-basis</code>로 자동 줄바꿈</li>
          <li><strong>순서 변경</strong> — <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">order</code>로 HTML 순서와 다른 시각적 순서 적용</li>
        </ul>
      </section>

      <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
        <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 언제 Flex, 언제 Grid?</p>
        <p className="text-blue-800 dark:text-blue-300">
          <strong>1차원 정렬</strong>(네비게이션 바, 카드 한 줄)은 <strong>Flexbox</strong>, <strong>2차원 레이아웃</strong>(전체 페이지 그리드)은 <strong>CSS Grid</strong>가 정답입니다.
          억지로 한쪽으로 통일하면 코드가 복잡해집니다.
        </p>
      </div>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📐 justify-content 간격 값 비교
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">값</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">배치 방식</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">flex-start</td><td className="py-2 px-2">주축 시작점에 모아서 배치</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">center</td><td className="py-2 px-2">주축 가운데에 모아서 배치</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">space-between</td><td className="py-2 px-2">양 끝 아이템은 가장자리에 붙고, 아이템 사이 간격만 균등</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">space-around</td><td className="py-2 px-2">각 아이템 양옆에 같은 여백을 줌 → 가장자리 여백은 아이템 사이 간격의 절반</td></tr>
              <tr><td className="py-2 px-2 font-mono">space-evenly</td><td className="py-2 px-2">가장자리와 아이템 사이 간격이 모두 동일</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧩 실제 활용 사례
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>헤더 네비게이션</strong> — 로고와 메뉴를 space-between으로 양 끝에 두고, align-items: center로 높이가 다른 요소들의 세로 위치를 맞춥니다.</li>
          <li><strong>카드 목록</strong> — flex-wrap: wrap과 gap을 함께 쓰고, 아이템의 flex-basis로 한 줄에 들어갈 카드 수를 조절합니다.</li>
          <li><strong>검색창 + 버튼</strong> — 입력창에 flex-grow: 1, 버튼에 0을 주면 버튼 크기는 유지되고 입력창이 남은 공간을 모두 차지합니다.</li>
          <li><strong>하단에 붙는 푸터</strong> — 페이지 전체를 column 방향으로 두고 본문 영역에 flex-grow: 1을 주면 내용이 적어도 푸터가 화면 아래에 위치합니다.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ 주의사항과 한계
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>복사되는 CSS 코드에는 <strong>컨테이너 속성만</strong> 들어갑니다. 아이템별 flex-grow, flex-shrink, flex-basis, align-self, order 값은 미리보기에만 반영되므로 필요하면 직접 옮겨 적어야 합니다.</li>
          <li>미리보기 아이템에는 최소 크기(60px)가 지정되어 있어 flex-shrink를 높여도 그보다 작게 줄어들지 않습니다.</li>
          <li>order는 화면에 보이는 순서만 바꾸고 HTML 순서는 그대로입니다. 키보드 탭 이동이나 스크린 리더가 읽는 순서와 어긋날 수 있으니, 의미 있는 순서 변경은 마크업 자체를 바꾸는 편이 안전합니다.</li>
          <li>긴 텍스트가 든 아이템이 기대만큼 줄어들지 않는다면 Flex 아이템의 기본 min-width가 auto이기 때문인 경우가 많습니다. 이때는 해당 아이템에 min-width: 0을 지정해 보세요.</li>
        </ul>
      </section>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          {
            question: 'Flexbox와 Grid의 차이점은 무엇인가요?',
            answer: 'Flexbox는 1차원(행 또는 열) 레이아웃에 적합하고, Grid는 2차원(행과 열 동시) 레이아웃에 적합합니다. 네비게이션 바는 Flexbox, 전체 페이지 레이아웃은 Grid가 더 적합한 경우가 많습니다.',
          },
          {
            question: 'flex-grow와 flex-shrink의 차이는 무엇인가요?',
            answer: 'flex-grow는 여유 공간이 있을 때 아이템이 늘어나는 비율, flex-shrink는 공간이 부족할 때 아이템이 줄어드는 비율을 결정합니다.',
          },
          {
            question: 'align-content는 언제 사용하나요?',
            answer: 'flex-wrap: wrap 상태에서 여러 줄이 생겼을 때, 줄 간의 간격과 정렬을 조절합니다. flex-wrap: nowrap인 한 줄짜리 컨테이너에서는 효과가 없습니다.',
          },
          {
            question: 'flex: 1은 어떤 의미인가요?',
            answer: 'flex-grow: 1, flex-shrink: 1, flex-basis: 0%를 한 번에 지정하는 축약형입니다. 기준 크기가 0이라 여러 아이템에 flex: 1을 주면 콘텐츠 길이와 관계없이 대체로 공간을 같은 비율로 나눠 갖게 됩니다(최소 크기 제약이 있으면 예외).',
          },
          {
            question: '아이템 간격은 gap과 margin 중 무엇을 써야 하나요?',
            answer: 'margin으로도 간격을 줄 수 있지만 마지막 아이템이나 줄바꿈된 줄의 가장자리 여백을 따로 처리해야 합니다. gap은 아이템 사이에만 간격이 생겨 관리가 간단하고, 현재 주요 브라우저에서 Flexbox의 gap을 지원합니다.',
          },
        ]}
      />
    </div>
  );
}
