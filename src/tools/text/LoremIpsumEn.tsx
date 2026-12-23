'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';
import { Textarea } from '@/components/ui/Textarea';
import { CopyButton } from '@/components/ui/CopyButton';
import { cn } from '@/lib/utils/cn';

type Unit = 'paragraphs' | 'sentences' | 'words';

const LATIN_WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
  'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
  'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud',
  'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo',
  'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate',
  'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint',
  'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia',
  'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum', 'at', 'vero', 'eos',
  'accusamus', 'iusto', 'odio', 'dignissimos', 'ducimus', 'blanditiis',
  'praesentium', 'voluptatum', 'deleniti', 'atque', 'corrupti', 'quos',
  'dolores', 'quas', 'molestias', 'excepturi', 'obcaecati', 'cupiditate',
];

function getSecureRandom(max: number): number {
  if (typeof window !== 'undefined' && window.crypto) {
    const array = new Uint32Array(1);
    window.crypto.getRandomValues(array);
    return array[0] % max;
  }
  return Math.floor(Math.random() * max);
}

function pickRandom<T>(arr: T[]): T {
  return arr[getSecureRandom(arr.length)];
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function generateSentence(words: string[], minWords: number, maxWords: number): string {
  const count = minWords + getSecureRandom(maxWords - minWords + 1);
  const sentence: string[] = [];

  for (let i = 0; i < count; i++) {
    sentence.push(pickRandom(words));
  }

  return capitalize(sentence.join(' ')) + '.';
}

function generateParagraph(words: string[], minSentences: number, maxSentences: number): string {
  const count = minSentences + getSecureRandom(maxSentences - minSentences + 1);
  const sentences: string[] = [];

  for (let i = 0; i < count; i++) {
    sentences.push(generateSentence(words, 8, 15));
  }

  return sentences.join(' ');
}

function generateLorem(
  unit: Unit,
  count: number,
  startWithLorem: boolean
): string {
  const words = LATIN_WORDS;

  if (unit === 'words') {
    const result: string[] = [];
    for (let i = 0; i < count; i++) {
      result.push(pickRandom(words));
    }
    if (startWithLorem) {
      result[0] = 'lorem';
      if (result.length > 1) result[1] = 'ipsum';
    }
    return capitalize(result.join(' ')) + '.';
  }

  if (unit === 'sentences') {
    const sentences: string[] = [];
    for (let i = 0; i < count; i++) {
      sentences.push(generateSentence(words, 8, 15));
    }
    if (startWithLorem && sentences.length > 0) {
      sentences[0] = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';
    }
    return sentences.join(' ');
  }

  // paragraphs
  const paragraphs: string[] = [];
  for (let i = 0; i < count; i++) {
    paragraphs.push(generateParagraph(words, 4, 7));
  }
  if (startWithLorem && paragraphs.length > 0) {
    paragraphs[0] = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. ' + paragraphs[0];
  }
  return paragraphs.join('\n\n');
}

export function LoremIpsumEn() {
  const [unit, setUnit] = useState<Unit>('paragraphs');
  const [count, setCount] = useState(3);
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [result, setResult] = useState('');

  const handleGenerate = useCallback(() => {
    setResult(generateLorem(unit, count, startWithLorem));
  }, [unit, count, startWithLorem]);

  return (
    <div className="space-y-2">
      <Card variant="bordered" className="p-5">
        <div className="space-y-4">
          {/* Unit selection */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Unit
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as Unit)}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
              >
                <option value="paragraphs">Paragraphs</option>
                <option value="sentences">Sentences</option>
                <option value="words">Words</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Count
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={count}
                onChange={(e) => setCount(Math.max(1, Math.min(100, parseInt(e.target.value) || 1)))}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
              />
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={startWithLorem}
                  onChange={(e) => setStartWithLorem(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  Start with Lorem ipsum
                </span>
              </label>
            </div>
          </div>

          <Button onClick={handleGenerate} className="w-full">
            Generate
          </Button>
        </div>
      </Card>

      {result && (
        <Card variant="bordered" className="p-5">
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {result.length} characters
            </span>
            <CopyButton text={result} label="Copy" />
          </div>
          <Textarea
            value={result}
            readOnly
            rows={10}
            className="font-mono text-sm"
          />
        </Card>
      )}

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700 space-y-6">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">What is Lorem Ipsum?</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          <strong className="text-gray-900 dark:text-white">Lorem Ipsum is the standard dummy text used in the printing and typesetting industry.</strong>{' '}
          It originates from &quot;De Finibus Bonorum et Malorum&quot;, a philosophical work written by the <strong>Roman statesman Cicero around 45 BC</strong>.
          According to a popular account, in the <strong>1500s</strong> an unknown printer scrambled sections of the text to create a type specimen book,
          and it has remained the industry standard ever since. Because the text has no meaningful content,
          it lets designers focus on <strong>layout, typography, and spacing</strong> instead of reading along.
          Over <strong>500 years later</strong>, it remains the go-to choice for filling content areas in both print and digital media.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Common Use Cases</h2>
        <ul className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 space-y-2 list-disc list-inside">
          <li><strong>Web design</strong> — fills text areas in mockups and wireframes to evaluate visual density before real content is ready.</li>
          <li><strong>UI/UX prototyping</strong> — visualizes how text behaves inside buttons, cards, modals, and nav menus.</li>
          <li><strong>Print layout</strong> — tests font sizes, line heights, margins, and column widths in posters, brochures, and magazines.</li>
          <li><strong>App development</strong> — simulates realistic screens when backend data is not yet available.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">How to Use This Generator</h2>
        <ol className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 space-y-2 list-decimal list-inside">
          <li><strong>Pick a unit</strong> — choose paragraphs, sentences, or words depending on how you measure the space you need to fill.</li>
          <li><strong>Enter a count</strong> — any whole number from 1 to 100. Values outside that range are clamped automatically.</li>
          <li><strong>Decide on the opening line</strong> — keep &quot;Start with Lorem ipsum&quot; checked if you want the familiar classic opening, or uncheck it for fully random text.</li>
          <li><strong>Click Generate</strong> — the output appears in a read-only box along with its total character count.</li>
          <li><strong>Copy and paste</strong> — use the Copy button to move the text into Figma, a CMS, an HTML template, or a word processor.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">How the Text Is Generated</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          The generator draws words at random from a fixed list of classic Lorem Ipsum vocabulary. Each sentence contains
          between 8 and 15 words, starts with a capital letter, and ends with a period. Each paragraph is built from 4 to 7
          such sentences, and paragraphs are separated by a blank line so they paste cleanly into most editors. Randomness
          comes from the browser&apos;s cryptographic random number API (crypto.getRandomValues), and everything runs locally
          in your browser, so nothing you generate is sent to a server. Because the words are drawn fresh every time, clicking
          Generate again with the same settings gives you a different result.
        </p>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 mt-3">
          The &quot;Start with Lorem ipsum&quot; option behaves slightly differently per unit: in paragraph mode it adds the
          sentence &quot;Lorem ipsum dolor sit amet, consectetur adipiscing elit.&quot; before the first paragraph, in sentence
          mode it replaces the first sentence with that line, and in word mode it makes the first two words &quot;Lorem ipsum&quot;.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Choosing the Right Unit</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">Unit</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">Size of one unit</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">Good fit for</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 dark:text-gray-400">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2">Words</td>
                <td className="px-3 py-2">A single word</td>
                <td className="px-3 py-2">Button labels, menu items, tags, short headings</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2">Sentences</td>
                <td className="px-3 py-2">8 to 15 words</td>
                <td className="px-3 py-2">Card summaries, product blurbs, notification messages</td>
              </tr>
              <tr>
                <td className="px-3 py-2">Paragraphs</td>
                <td className="px-3 py-2">4 to 7 sentences</td>
                <td className="px-3 py-2">Article bodies, landing page sections, print columns</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Where the Words &quot;Lorem Ipsum&quot; Come From</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          Cicero&apos;s original passage contains the phrase &quot;dolorem ipsum&quot;, roughly meaning &quot;pain itself&quot;.
          The placeholder version cuts that word in the middle, which is why &quot;lorem&quot; is not a real Latin word.
          The often-repeated story of a 1500s printer is hard to verify, but it is well documented that the text spread widely
          in the 1960s through Letraset dry-transfer sheets and later through desktop publishing software in the 1980s, which
          shipped it as sample copy.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Tips and Limitations</h2>
        <ul className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 space-y-2 list-disc list-inside">
          <li><strong>Replace it before launch</strong> — placeholder text slipping into production is a surprisingly common mistake. Search your project for &quot;lorem&quot; before you ship.</li>
          <li><strong>Word length differs from real copy</strong> — Latin words have a different length distribution than English, so line breaks and heading wraps may shift once real content arrives. Test with a real sample before finalizing tight layouts.</li>
          <li><strong>It does not test tone or readability</strong> — since the text has no meaning, it cannot tell you whether your headlines or microcopy actually work for readers.</li>
          <li><strong>Screen readers will read it aloud</strong> — if you run accessibility tests on a prototype, remember that placeholder Latin will be announced as-is.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Beyond Lorem Ipsum</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          Alternative placeholder texts exist, including <strong>Hipster Ipsum</strong>, <strong>Bacon Ipsum</strong>, and <strong>Cupcake Ipsum</strong>.
          Some designers prefer real content samples in the target language to better test typography. However, for
          <strong>client-facing presentations and professional reviews</strong>, traditional Lorem Ipsum remains the safest, most universally understood option.
        </p>
      </section>

      <div className="rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 p-4 text-sm">
        <p className="font-semibold text-indigo-900 dark:text-indigo-200 mb-1">💡 Good to know</p>
        <p className="text-indigo-800 dark:text-indigo-300">
          Lorem Ipsum is in the <strong>public domain</strong>, so you can use it freely in any commercial or personal project without attribution.
        </p>
      </div>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          { question: 'Is Lorem Ipsum actual Latin?', answer: 'Partially. It derives from Cicero\'s original work, but words have been altered, added, and rearranged over the centuries. It does not form grammatically correct Latin sentences and is not intended to convey meaning.' },
          { question: 'Why not just use real text as a placeholder?', answer: 'Real text tends to distract reviewers into reading and critiquing the content itself rather than evaluating the design. Lorem Ipsum keeps the focus on layout, typography, and visual hierarchy.' },
          { question: 'Can I use the generated text commercially?', answer: 'Yes. Lorem Ipsum is in the public domain and carries no copyright restrictions. You are free to use it in any project, whether personal or commercial.' },
          { question: 'Does the character count include spaces?', answer: 'Yes. The number shown above the output counts every character, including spaces and the line breaks between paragraphs.' },
          { question: 'What if I need more than 100 units?', answer: 'The count field accepts up to 100. For longer text, generate several times and paste the results together. One hundred paragraphs is already far more than most page mockups need.' },
        ]}
      />

      <div className="flex gap-4 text-sm">
        <a href="/en" className="text-blue-600 hover:underline">← Home</a>
        <a href="/en/tools/random-string-en" className="text-blue-600 hover:underline">Random String →</a>
      </div>
    </div>
  );
}
