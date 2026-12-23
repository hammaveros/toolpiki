'use client';

import { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ResultShareButtonsEn } from '@/components/share/ResultShareButtonsEn';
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

export function RouletteSelectorEn() {
  const [items, setItems] = useState<RouletteItem[]>([
    { name: 'Option 1', weight: 1 },
    { name: 'Option 2', weight: 1 },
    { name: 'Option 3', weight: 1 },
  ]);
  const [newItem, setNewItem] = useState('');
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Calculate total weight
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

  // Draw roulette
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
      // Calculate angle based on weight
      const sliceAngle = (item.weight / totalWeight) * 2 * Math.PI;
      const startAngle = currentAngle;
      const endAngle = currentAngle + sliceAngle;

      // Pie slice
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = COLORS[i % COLORS.length];
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Text (hide if slice too small)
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

    // Center circle
    ctx.beginPath();
    ctx.arc(center, center, 20, 0, 2 * Math.PI);
    ctx.fillStyle = '#333';
    ctx.fill();
  }, [items, rotation, totalWeight]);

  // Store winner index and final angle for sharing
  const [winnerIndex, setWinnerIndex] = useState<number | null>(null);
  const [finalAngle, setFinalAngle] = useState<number | null>(null);

  const spinToAngle = (targetFinalAngle: number, targetWinnerIdx: number, duration = 4000) => {
    setIsSpinning(true);
    setResult(null);

    const startRotation = rotation;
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

    const spins = 5 + Math.random() * 5;
    const extraDegrees = Math.random() * 360;
    const totalRotation = spins * 360 + extraDegrees;

    const startRotation = rotation;
    const duration = 4000;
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

        // Arrow is on right (0 degrees, 3 o'clock position)
        const finalRotation = currentRotation % 360;
        const adjustedRotation = (360 - finalRotation) % 360;
        const targetAngle = adjustedRotation / 360; // Convert to 0~1 ratio

        // Calculate which item based on weights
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

  // Restore shared data from URL hash
  const sharedDataRef = useRef<{ items: RouletteItem[]; winnerIndex: number; angle: number } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (!hash.startsWith('#share=')) return;

    try {
      const parsed = decodeShareData(hash.slice(7));

      // New format: { i, iw, w, a }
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

      // Backward compatibility (items + result)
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

  // Auto-spin after shared data is loaded
  const hasAutoSpun = useRef(false);
  useEffect(() => {
    if (hasAutoSpun.current || !sharedDataRef.current) return;
    if (items.length < 2) return;
    const data = sharedDataRef.current;
    if (items[0]?.name !== data.items[0]?.name) return;
    hasAutoSpun.current = true;
    sharedDataRef.current = null;
    const timer = setTimeout(() => {
      spinToAngle(data.angle, data.winnerIndex);
    }, 500);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  return (
    <div className="space-y-2">
      {/* Roulette */}
      <div className="relative flex justify-center">
        <canvas
          ref={canvasRef}
          width={300}
          height={300}
          className="rounded-full shadow-lg"
        />
        {/* Arrow */}
        <div className="absolute right-[calc(50%-160px)] top-1/2 -translate-y-1/2">
          <div className="w-0 h-0 border-t-[15px] border-t-transparent border-r-[25px] border-r-red-500 border-b-[15px] border-b-transparent" />
        </div>
      </div>

      {/* Result + Button */}
      <Card variant="bordered" className="p-4 md:p-6 text-center">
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
              Selected from {items.length} items
            </p>
          </div>
        )}
        <Button
          onClick={spin}
          disabled={isSpinning || items.length < 2}
          size="lg"
          className="px-8"
        >
          {isSpinning ? 'Spinning...' : '🎰 Spin!'}
        </Button>
        {result && !isSpinning && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <ResultShareButtonsEn
              url={getShareUrl()}
              title={`Roulette Result: ${result}`}
              description={`Selected from ${items.length} items - ToolPiki`}
            />
          </div>
        )}
      </Card>

      {/* Item management */}
      <Card variant="bordered" className="p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium">Items ({items.length}/12)</p>
          <p className="text-xs text-gray-500">Weight: 1~1000 (higher = more likely)</p>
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
            placeholder="Add new item"
            onKeyDown={(e) => e.key === 'Enter' && addItem()}
            className="flex-1"
          />
          <Button onClick={addItem} disabled={items.length >= 12} size="sm">
            Add
          </Button>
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
          🎰 What is Roulette Selector?
        </h2>
        <p className="text-sm leading-relaxed">
          <strong className="text-gray-900 dark:text-white">Roulette Selector visually picks one option from your list at random.</strong>{' '}
          Add up to <strong>12 items</strong> and watch the colorful wheel spin with smooth animation.
          Set <strong>weights (1~1000)</strong> per item to precisely control winning probability.
          Perfect for lunch decisions, duty assignments, prize draws, and more.
        </p>

        <div className="mt-4 rounded-lg bg-violet-50 dark:bg-violet-950/30 border border-violet-100 dark:border-violet-900 p-4 text-sm">
          <p className="font-semibold text-violet-900 dark:text-violet-200 mb-1">🧮 Probability Formula</p>
          <p className="text-violet-800 dark:text-violet-300">
            Each item's chance is <strong>P(i) = w(i) / Σw</strong>. A=5, B=3, C=2 yields <strong>50% / 30% / 20%</strong>.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          📋 How to Use the Wheel
        </h2>
        <ol className="text-sm leading-relaxed space-y-2 list-decimal list-inside text-gray-600 dark:text-gray-400">
          <li>
            <strong className="text-gray-900 dark:text-white">Edit the starter items</strong>: The wheel opens with Option 1, Option 2, and Option 3. Click any name field and type over it to rename the slice instantly.
          </li>
          <li>
            <strong className="text-gray-900 dark:text-white">Add or remove entries</strong>: Type into the &quot;Add new item&quot; box and press Enter or the Add button. Use the × button next to an entry to delete it. The wheel always keeps between 2 and 12 items.
          </li>
          <li>
            <strong className="text-gray-900 dark:text-white">Adjust weights (optional)</strong>: Enter any whole number from 1 to 1000. The live percentage beside each field updates immediately, and the slices are redrawn to match those odds.
          </li>
          <li>
            <strong className="text-gray-900 dark:text-white">Spin</strong>: Press the Spin button. The wheel turns for about four seconds and gradually slows down. Whatever slice the red pointer on the right lands on is the winner.
          </li>
          <li>
            <strong className="text-gray-900 dark:text-white">Read and share the result</strong>: The winning entry appears in large text along with share buttons. Want another round with the same setup? Just press Spin again.
          </li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          Weight Examples
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-2 px-3 font-semibold">Situation</th>
                <th className="text-left py-2 px-3 font-semibold">Setup Example</th>
                <th className="text-left py-2 px-3 font-semibold">Effect</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 dark:text-gray-400">
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 px-3">Prize Draw</td>
                <td className="py-2 px-3">1st(1), 2nd(3), 3rd(6)</td>
                <td className="py-2 px-3">Lower prizes more frequent</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 px-3">Preferences</td>
                <td className="py-2 px-3">Favorite(5), Dislike(1)</td>
                <td className="py-2 px-3">Favorites win more often</td>
              </tr>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 px-3">Soft Penalties</td>
                <td className="py-2 px-3">Skip(8), Light(5), Hard(1)</td>
                <td className="py-2 px-3">Hard penalties rarely occur</td>
              </tr>
              <tr>
                <td className="py-2 px-3">Fair Draw</td>
                <td className="py-2 px-3">All items weight 1</td>
                <td className="py-2 px-3">Equal probability (default)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          How the Weighting Math Works
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Under the hood this wheel uses a "weighted random" algorithm rather than a flat uniform draw.
          Each item's win chance is calculated as <span className="font-mono bg-gray-100 dark:bg-gray-800 px-1 rounded">P(i) = w(i) / Σw</span>:
          give A=5, B=3, C=2 and the total is 10, producing 50% / 30% / 20% odds respectively.
          Because the pie chart slice size is proportional to weight, what you see on screen is exactly what the algorithm is rolling — there are no hidden modifiers or "house edge."
          The wheel decelerates with cubic easing over 4 seconds, and the final pointer position is mapped to the cumulative probability bands to determine the winner.
        </p>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          Set every weight to 1 and the wheel becomes a fair lottery. Push one slice to 999 with the rest at 1 and you have a near-guaranteed pick. The 1-1000 range gives you everything from a flat raffle to a 0.1% gacha roll.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          Practical Use Cases
        </h2>
        <ul className="text-sm space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li><strong>Restaurant night</strong>: Korean(1), Italian(1), Mexican(1), Sushi(1), Burgers(1) for fair pick — or boost Mexican to 5 if it's everyone's favorite.</li>
          <li><strong>Book-club next pick</strong>: Add 10 candidate books with equal weight and let the wheel decide.</li>
          <li><strong>Giveaway raffle</strong>: 1st prize weight 1, 2nd prize weight 5, participation prize weight 30 to mimic tiered odds.</li>
          <li><strong>Chore rotation</strong>: Give the dreaded task weight 1 and pleasant ones weight 10, so the painful slot rotates fairly across the household.</li>
          <li><strong>Classroom raffle</strong>: Add student names with equal weight — pie chart makes the result visible and trustworthy on a projector.</li>
          <li><strong>Replayable results</strong>: The share URL encodes items, weights, winner index, and exact final angle, so anyone opening the link sees the same wheel land in the same spot.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          💡 Tips for Smoother Draws
        </h2>
        <ul className="text-sm space-y-2 list-disc list-inside text-gray-600 dark:text-gray-400">
          <li><strong>Draw an order without repeats</strong>: For presentation or cleaning order, spin once, write down the winner, remove that entry with the × button, and spin again until everyone has a slot.</li>
          <li><strong>Keep labels short</strong>: Names longer than eight characters are shortened on the wheel itself, and very thin slices hide their label entirely. The full name still appears in the result card and in the item list.</li>
          <li><strong>Agree on weights first</strong>: When a group is watching, show the item list with its percentages before you spin so nobody feels the odds were tweaked afterward.</li>
          <li><strong>Use it for low-stakes penalties</strong>: Party forfeits such as singing a song or buying the next round of coffee work well because everyone can watch the wheel slow down in real time.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          ⚖️ Fairness, Privacy, and Limits
        </h2>
        <p className="text-sm leading-relaxed mb-3">
          Every spin draws a fresh amount of rotation from the browser&apos;s built-in random number generator (Math.random): five to ten full turns plus a random extra angle. Because each spin is independent, the timing of your click and the previous result have no influence on the next outcome.
          All calculations run locally in your browser, and the items you type are not sent to a server while you spin. Keep in mind that a share link does contain your item names and weights in the URL, so avoid putting sensitive personal details into entries you plan to share.
        </p>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          This wheel is designed for everyday decisions, classroom activities, and party games. It is not a gambling device and should not be used for betting with real money or for official drawings that require audited, legally binding randomness.
        </p>
      </section>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          {
            question: 'How does the weight system work?',
            answer: 'Weight determines the relative probability of each item winning. For example, if A has weight 2 and B has weight 1, A wins about 67% of the time and B wins about 33%. The total of all weights forms the denominator, and each item\'s weight is its numerator — pure ratio math, nothing fancier.',
          },
          {
            question: 'How do I make it equal probability?',
            answer: 'Set all items to the same weight (e.g., all 1, which is the default). With N items each will have exactly 1/N probability. Just adding items without touching weights gives you a fair lottery out of the box.',
          },
          {
            question: 'Why is the weight range 1~1000?',
            answer: 'The wide range allows for precise probability control. To express 0.1% probability you can set a 1:999 ratio, and zero or negative weights are disallowed because they would either remove the item or break the cumulative-probability calculation.',
          },
          {
            question: 'Can I show a friend the exact same spin?',
            answer: 'Yes — the Share button encodes items, weights, the winning index, and the precise final rotation angle into a URL. When your friend opens that link, they see the same wheel spinning to the same stopping position as a verifiable replay.',
          },
          {
            question: 'Can I add more than 12 items?',
            answer: 'No, a single wheel holds up to 12 entries. Beyond that the slices become too narrow for their labels to stay readable. If you have a longer list, split it into groups, spin each group once, and then spin a final wheel made of the group winners.',
          },
        ]}
      />
    </div>
  );
}
