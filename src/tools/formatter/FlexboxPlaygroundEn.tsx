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

export function FlexboxPlaygroundEn() {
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
      {/* Container Settings */}
      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">Container Settings</h3>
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
        {/* Preview */}
        <Card variant="bordered" className="p-4 lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Preview</h3>
            <Button variant="secondary" size="sm" onClick={addItem}>
              + Add Item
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
            Click on an item to edit its properties
          </p>
        </Card>

        {/* Item Settings */}
        <Card variant="bordered" className="p-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
            {selected ? `Item ${items.findIndex(i => i.id === selected.id) + 1} Settings` : 'Select an Item'}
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
                Remove Item
              </Button>
            </div>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Click on an item in the preview to edit its individual properties.
            </p>
          )}
        </Card>
      </div>

      {/* CSS Code */}
      <Card variant="bordered" className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">CSS Code</h3>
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
          📦 What is Flexbox Playground?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Interactive playground to learn CSS Flexbox by toggling properties in real time.</strong>{' '}
          Tweak <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">flex-direction</code>, <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">justify-content</code>, <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">align-items</code>, plus item-level <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">flex-grow</code>, <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">order</code> and see results instantly.
          Settings are <strong>auto-converted to CSS</strong> ready to copy into your project.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🛠️ How to Use
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside">
          <li>In <strong>Container Settings</strong>, pick values for flex-direction, justify-content, align-items and flex-wrap, then drag the gap slider to set the spacing between items (0 to 32px). Switching flex-wrap to wrap or wrap-reverse reveals an extra align-content option.</li>
          <li>Use the <strong>+ Add Item</strong> button above the preview to add more boxes and watch how wrapping and space distribution change. The playground starts with three items, and at least one item always remains.</li>
          <li>Click any item in the preview to open its settings panel, where you can adjust flex-grow (0 to 5), flex-shrink (0 to 5), flex-basis, align-self and order (-3 to 3) for that item alone.</li>
          <li>Hit the copy button in the <strong>CSS Code</strong> section to grab the container CSS and paste it into your stylesheet.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧭 Main Axis vs Cross Axis
        </h2>
        <p className="text-sm leading-relaxed">
          Every Flexbox alignment rule is defined relative to two axes. When flex-direction is row, the main axis runs horizontally and the cross axis runs vertically; with column, they swap.
          justify-content always works along the main axis and align-items always works along the cross axis, so the same justify-content: center centers items horizontally in a row but vertically in a column.
          The -reverse values (row-reverse, column-reverse) flip the start and end points, which means flex-start ends up on the opposite edge.
          The quickest way to internalize this is to leave every other setting alone in the preview and switch only flex-direction.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 Key Flexbox Properties
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2">Property</th>
                <th className="text-left py-2 px-2">Applies To</th>
                <th className="text-left py-2 px-2">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">flex-direction</td><td>Container</td><td>Main axis direction (row, column)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">justify-content</td><td>Container</td><td>Main axis alignment (start, center, space-between)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">align-items</td><td>Container</td><td>Cross axis alignment (start, center, stretch)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">flex-wrap</td><td>Container</td><td>Line wrapping (nowrap, wrap)</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">flex-grow</td><td>Item</td><td>Ratio for distributing extra space</td></tr>
              <tr><td className="py-2 px-2 font-mono">order</td><td>Item</td><td>Change visual order</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Flexbox Tips
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Perfect Centering</strong> — <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">justify-content: center</code> + <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">align-items: center</code></li>
          <li><strong>Even Distribution</strong> — <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">space-between</code> pushes first/last items to edges</li>
          <li><strong>Responsive Grid</strong> — <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">flex-wrap: wrap</code> + <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">flex-basis</code> for auto-wrapping</li>
          <li><strong>Reorder Items</strong> — <code className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-xs font-mono">order</code> changes visual order without touching HTML</li>
        </ul>
      </section>

      <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 p-4 text-sm">
        <p className="font-semibold text-blue-900 dark:text-blue-200 mb-1">💡 Flex vs Grid</p>
        <p className="text-blue-800 dark:text-blue-300">
          <strong>1D layouts</strong> (nav bars, single rows of cards) belong to <strong>Flexbox</strong>; <strong>2D layouts</strong> (full-page grids) belong to <strong>CSS Grid</strong>.
          Forcing one to do both gets messy fast.
        </p>
      </div>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📐 Comparing justify-content Spacing Values
        </h2>
        <div className="overflow-x-auto text-sm">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">Value</th>
                <th className="text-left py-2 px-2 text-gray-900 dark:text-white">How Items Are Placed</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">flex-start</td><td className="py-2 px-2">Packed together at the start of the main axis</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">center</td><td className="py-2 px-2">Packed together in the middle of the main axis</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">space-between</td><td className="py-2 px-2">First and last items touch the edges; only the gaps between items are equal</td></tr>
              <tr className="border-b dark:border-gray-800"><td className="py-2 px-2 font-mono">space-around</td><td className="py-2 px-2">Each item gets equal space on both sides, so edge spacing is half the spacing between items</td></tr>
              <tr><td className="py-2 px-2 font-mono">space-evenly</td><td className="py-2 px-2">Spacing at the edges and between items is all identical</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          🧩 Real-World Use Cases
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li><strong>Header navigation</strong> — Put the logo and menu at opposite ends with space-between, and use align-items: center to line up elements of different heights.</li>
          <li><strong>Card lists</strong> — Combine flex-wrap: wrap with gap, and control how many cards fit per row through each item&apos;s flex-basis.</li>
          <li><strong>Search input + button</strong> — Give the input flex-grow: 1 and the button 0, so the button keeps its size while the input fills the remaining space.</li>
          <li><strong>Sticky-bottom footer</strong> — Lay out the page as a column and give the main content area flex-grow: 1, which keeps the footer at the bottom of the viewport even on short pages.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚠️ Caveats and Limitations
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 list-disc list-inside">
          <li>The copied CSS contains <strong>container properties only</strong>. Per-item flex-grow, flex-shrink, flex-basis, align-self and order values are applied to the preview but not included in the output, so copy them over by hand if you need them.</li>
          <li>Preview items have a minimum size of 60px, so raising flex-shrink will not squeeze them below that.</li>
          <li>order changes only the visual order, not the HTML source order. Keyboard tab order and screen readers still follow the markup, so for meaningful reordering it is safer to change the HTML itself.</li>
          <li>If an item containing long text refuses to shrink, the usual cause is that flex items default to min-width: auto. Setting min-width: 0 on that item often fixes it.</li>
        </ul>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'What is the difference between Flexbox and Grid?',
            answer: 'Flexbox is best for 1-dimensional layouts (row OR column), while Grid is best for 2-dimensional layouts (rows AND columns). Navigation bars suit Flexbox, while full page layouts often suit Grid better.',
          },
          {
            question: 'What is the difference between flex-grow and flex-shrink?',
            answer: 'flex-grow determines how much an item grows when there is extra space, while flex-shrink determines how much it shrinks when space is insufficient.',
          },
          {
            question: 'When should I use align-content?',
            answer: 'align-content controls spacing between multiple lines when flex-wrap: wrap is set and items wrap to new lines. It has no effect on single-line flex containers (flex-wrap: nowrap).',
          },
          {
            question: 'What does flex: 1 mean?',
            answer: 'It is shorthand for flex-grow: 1, flex-shrink: 1 and flex-basis: 0%. Because the starting size is zero, giving several items flex: 1 usually makes them share the space equally regardless of content length (minimum size constraints can still override this).',
          },
          {
            question: 'Should I use gap or margin to space items?',
            answer: 'Margins work, but you have to handle the extra space on the last item or at the edges of wrapped lines yourself. gap only adds space between items, which keeps things simpler, and all current major browsers support gap in Flexbox.',
          },
        ]}
      />
    </div>
  );
}
