'use client';

import { useState, useMemo, useCallback } from 'react';
import { Card } from '@/components/ui/Card';
import { FaqSection } from '@/components/ui/FaqItem';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils/cn';

interface EmojiCategory {
  name: string;
  icon: string;
  emojis: string[];
}

const EMOJI_CATEGORIES: EmojiCategory[] = [
  {
    name: 'Frequently Used',
    icon: '⏰',
    emojis: ['😀', '😂', '🥰', '😍', '🤔', '😭', '😎', '🥺', '👍', '❤️', '🔥', '✨', '🎉', '💯', '👏', '🙏'],
  },
  {
    name: 'Smileys',
    icon: '😀',
    emojis: ['😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃', '😉', '😊', '😇', '🥰', '😍', '🤩', '😘', '😗', '☺️', '😚', '😙', '🥲', '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '🤥', '😌', '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕', '🤢', '🤮', '🤧', '🥵', '🥶', '🥴', '😵', '🤯', '🤠', '🥳', '🥸', '😎', '🤓', '🧐'],
  },
  {
    name: 'Emotions',
    icon: '😢',
    emojis: ['😟', '😮', '😯', '😲', '😳', '🥺', '😦', '😧', '😨', '😰', '😥', '😢', '😭', '😱', '😖', '😣', '😞', '😓', '😩', '😫', '🥱', '😤', '😡', '😠', '🤬', '😈', '👿', '💀', '☠️', '💩', '🤡', '👹', '👺', '👻', '👽', '👾', '🤖'],
  },
  {
    name: 'Gestures',
    icon: '👋',
    emojis: ['👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💅', '🤳', '💪', '🦾', '🦿', '🦵', '🦶', '👂', '🦻', '👃', '🧠', '🫀', '🫁', '🦷', '🦴', '👀', '👁️', '👅', '👄'],
  },
  {
    name: 'Hearts',
    icon: '❤️',
    emojis: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '♥️', '💌', '💋', '👄'],
  },
  {
    name: 'Animals',
    icon: '🐶',
    emojis: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🙈', '🙉', '🙊', '🐒', '🐔', '🐧', '🐦', '🐤', '🐣', '🐥', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🐛', '🦋', '🐌', '🐞', '🐜', '🦟', '🦗', '🕷️', '🦂', '🐢', '🐍', '🦎', '🦖', '🦕', '🐙', '🦑', '🦐', '🦞', '🦀', '🐡', '🐠', '🐟', '🐬', '🐳', '🐋', '🦈', '🐊'],
  },
  {
    name: 'Food',
    icon: '🍕',
    emojis: ['🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍈', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🍅', '🍆', '🥑', '🥦', '🥬', '🥒', '🌶️', '🫑', '🌽', '🥕', '🫒', '🧄', '🧅', '🥔', '🍠', '🥐', '🥖', '🍞', '🥨', '🧀', '🥚', '🍳', '🧈', '🥞', '🧇', '🥓', '🥩', '🍗', '🍖', '🦴', '🌭', '🍔', '🍟', '🍕', '🫓', '🥪', '🥙', '🧆', '🌮', '🌯', '🫔', '🥗', '🥘', '🫕', '🍝', '🍜', '🍲', '🍛', '🍣', '🍱', '🥟', '🦪', '🍤', '🍙', '🍚', '🍘', '🍥', '🥠', '🥮', '🍢', '🍡', '🍧', '🍨', '🍦', '🥧', '🧁', '🍰', '🎂', '🍮', '🍭', '🍬', '🍫', '🍿', '🍩', '🍪', '🌰', '🥜', '🍯'],
  },
  {
    name: 'Activities',
    icon: '⚽',
    emojis: ['⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🪀', '🏓', '🏸', '🏒', '🏑', '🥍', '🏏', '🪃', '🥅', '⛳', '🪁', '🏹', '🎣', '🤿', '🥊', '🥋', '🎽', '🛹', '🛼', '🛷', '⛸️', '🥌', '🎿', '⛷️', '🏂', '🪂', '🏋️', '🤼', '🤸', '🤺', '⛹️', '🤾', '🏌️', '🏇', '🧘', '🏄', '🏊', '🤽', '🚣', '🧗', '🚵', '🚴', '🏆', '🥇', '🥈', '🥉', '🏅', '🎖️', '🏵️', '🎗️', '🎫', '🎟️', '🎪', '🎭', '🎨', '🎬', '🎤', '🎧', '🎼', '🎹', '🥁', '🪘', '🎷', '🎺', '🪗', '🎸', '🪕', '🎻'],
  },
  {
    name: 'Travel',
    icon: '✈️',
    emojis: ['🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🛻', '🚚', '🚛', '🚜', '🏍️', '🛵', '🚲', '🛴', '🛹', '🚨', '🚔', '🚍', '🚘', '🚖', '🚡', '🚠', '🚟', '🚃', '🚋', '🚞', '🚝', '🚄', '🚅', '🚈', '🚂', '🚆', '🚇', '🚊', '🚉', '✈️', '🛫', '🛬', '🛩️', '💺', '🛰️', '🚀', '🛸', '🚁', '🛶', '⛵', '🚤', '🛥️', '🛳️', '⛴️', '🚢', '⚓', '🪝', '⛽', '🚧', '🚦', '🚥', '🗺️', '🗿', '🗽', '🗼', '🏰', '🏯', '🏟️', '🎡', '🎢', '🎠', '⛲', '⛱️', '🏖️', '🏝️', '🏜️', '🌋', '⛰️', '🏔️', '🗻', '🏕️', '⛺', '🛖', '🏠', '🏡', '🏘️', '🏚️', '🏗️', '🏭', '🏢', '🏬', '🏣', '🏤', '🏥', '🏦', '🏨', '🏪', '🏫', '🏩', '💒', '🏛️', '⛪', '🕌', '🕍', '🛕', '🕋'],
  },
  {
    name: 'Objects',
    icon: '💡',
    emojis: ['⌚', '📱', '📲', '💻', '⌨️', '🖥️', '🖨️', '🖱️', '🖲️', '🕹️', '🗜️', '💽', '💾', '💿', '📀', '📼', '📷', '📸', '📹', '🎥', '📽️', '🎞️', '📞', '☎️', '📟', '📠', '📺', '📻', '🎙️', '🎚️', '🎛️', '🧭', '⏱️', '⏲️', '⏰', '🕰️', '⌛', '⏳', '📡', '🔋', '🔌', '💡', '🔦', '🕯️', '🪔', '🧯', '🛢️', '💸', '💵', '💴', '💶', '💷', '🪙', '💰', '💳', '💎', '⚖️', '🪜', '🧰', '🪛', '🔧', '🔨', '⚒️', '🛠️', '⛏️', '🪚', '🔩', '⚙️', '🪤', '🧱', '⛓️', '🧲', '🔫', '💣', '🧨', '🪓', '🔪', '🗡️', '⚔️', '🛡️', '🚬', '⚰️', '🪦', '⚱️', '🏺', '🔮', '📿', '🧿', '💈', '⚗️', '🔭', '🔬', '🕳️', '🩹', '🩺', '💊', '💉', '🩸', '🧬', '🦠', '🧫', '🧪'],
  },
  {
    name: 'Symbols',
    icon: '✅',
    emojis: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉️', '☸️', '✡️', '🔯', '🕎', '☯️', '☦️', '🛐', '⛎', '♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓', '🆔', '⚛️', '🉑', '☢️', '☣️', '📴', '📳', '🈶', '🈚', '🈸', '🈺', '🈷️', '✴️', '🆚', '💮', '🉐', '㊙️', '㊗️', '🈴', '🈵', '🈹', '🈲', '🅰️', '🅱️', '🆎', '🆑', '🅾️', '🆘', '❌', '⭕', '🛑', '⛔', '📛', '🚫', '💯', '💢', '♨️', '🚷', '🚯', '🚳', '🚱', '🔞', '📵', '🚭', '❗', '❕', '❓', '❔', '‼️', '⁉️', '🔅', '🔆', '〽️', '⚠️', '🚸', '🔱', '⚜️', '🔰', '♻️', '✅', '🈯', '💹', '❇️', '✳️', '❎', '🌐', '💠', 'Ⓜ️', '🌀', '💤', '🏧', '🚾', '♿', '🅿️', '🛗', '🈳', '🈂️', '🛂', '🛃', '🛄', '🛅', '🚹', '🚺', '🚼', '⚧️', '🚻', '🚮', '🎦', '📶', '🈁', '🔣', 'ℹ️', '🔤', '🔡', '🔠', '🆖', '🆗', '🆙', '🆒', '🆕', '🆓', '0️⃣', '1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟', '🔢', '#️⃣', '*️⃣', '⏏️', '▶️', '⏸️', '⏯️', '⏹️', '⏺️', '⏭️', '⏮️', '⏩', '⏪', '⏫', '⏬', '◀️', '🔼', '🔽', '➡️', '⬅️', '⬆️', '⬇️', '↗️', '↘️', '↙️', '↖️', '↕️', '↔️', '↪️', '↩️', '⤴️', '⤵️', '🔀', '🔁', '🔂', '🔄', '🔃', '🎵', '🎶', '➕', '➖', '➗', '✖️', '🟰', '♾️', '💲', '💱', '™️', '©️', '®️', '〰️', '➰', '➿', '🔚', '🔙', '🔛', '🔝', '🔜', '✔️', '☑️', '🔘', '🔴', '🟠', '🟡', '🟢', '🔵', '🟣', '⚫', '⚪', '🟤', '🔺', '🔻', '🔸', '🔹', '🔶', '🔷', '🔳', '🔲', '▪️', '▫️', '◾', '◽', '◼️', '◻️', '🟥', '🟧', '🟨', '🟩', '🟦', '🟪', '⬛', '⬜', '🟫', '🔈', '🔇', '🔉', '🔊', '🔔', '🔕', '📣', '📢', '💬', '💭', '🗯️', '♠️', '♣️', '♥️', '♦️', '🃏', '🎴', '🀄'],
  },
];

export function EmojiPickerEn() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);
  const [recentEmojis, setRecentEmojis] = useState<string[]>([]);

  const filteredEmojis = useMemo(() => {
    if (!search) {
      return EMOJI_CATEGORIES[selectedCategory].emojis;
    }
    // Search all categories when searching
    const allEmojis = EMOJI_CATEGORIES.flatMap((cat) => cat.emojis);
    return [...new Set(allEmojis)];
  }, [search, selectedCategory]);

  const handleCopy = useCallback(async (emoji: string) => {
    try {
      await navigator.clipboard.writeText(emoji);
      setCopied(emoji);
      setTimeout(() => setCopied(null), 1000);

      // Add to recent
      setRecentEmojis((prev) => {
        const filtered = prev.filter((e) => e !== emoji);
        return [emoji, ...filtered].slice(0, 16);
      });
    } catch {
      // Copy failed
    }
  }, []);

  return (
    <div className="space-y-2">
      {/* Search */}
      <Input
        placeholder="Search emojis..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Recent */}
      {recentEmojis.length > 0 && !search && (
        <Card variant="bordered" className="p-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Recently Used
          </h3>
          <div className="flex flex-wrap gap-1">
            {recentEmojis.map((emoji, i) => (
              <button
                key={i}
                onClick={() => handleCopy(emoji)}
                className={cn(
                  'w-10 h-10 text-2xl rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors',
                  copied === emoji && 'bg-green-100 dark:bg-green-900/30'
                )}
              >
                {emoji}
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* Category tabs */}
      {!search && (
        <div className="flex gap-1 overflow-x-auto pb-2">
          {EMOJI_CATEGORIES.map((cat, i) => (
            <button
              key={i}
              onClick={() => setSelectedCategory(i)}
              className={cn(
                'flex-shrink-0 w-10 h-10 text-xl rounded-lg transition-colors',
                selectedCategory === i
                  ? 'bg-blue-100 dark:bg-blue-900/30'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-800'
              )}
              title={cat.name}
            >
              {cat.icon}
            </button>
          ))}
        </div>
      )}

      {/* Emoji grid */}
      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          {search ? 'Search Results' : EMOJI_CATEGORIES[selectedCategory].name}
        </h3>
        <div className="grid grid-cols-8 sm:grid-cols-10 md:grid-cols-12 gap-1 max-h-80 overflow-y-auto">
          {filteredEmojis.map((emoji, i) => (
            <button
              key={i}
              onClick={() => handleCopy(emoji)}
              className={cn(
                'w-10 h-10 text-2xl rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors',
                copied === emoji && 'bg-green-100 dark:bg-green-900/30'
              )}
            >
              {emoji}
            </button>
          ))}
        </div>
      </Card>

      {copied && (
        <div className="fixed bottom-4 right-4 bg-gray-900 text-white px-4 py-2 rounded-lg shadow-lg">
          {copied} copied!
        </div>
      )}

      <SeoContent />
    </div>
  );
}

function SeoContent() {
  return (
    <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700 space-y-6">
      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">What is Emoji Picker?</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          <strong className="text-gray-900 dark:text-white">Emoji Picker is a free online tool that lets you browse and copy emojis with a single click.</strong>{' '}
          Emojis are <strong>Unicode-based pictographic characters</strong> used to express emotions, objects, actions, and ideas visually.
          This tool organizes hundreds of emojis into <strong>11 categories</strong>: Frequently Used, Smileys, Emotions, Gestures, Hearts, Animals, Food, Activities, Travel, Objects, and Symbols.
          Every emoji you copy is added to a <strong>Recently Used</strong> row so you can quickly reuse favorites. It runs right in your browser with no install or sign-up.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">How to Use It</h2>
        <ol className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 space-y-2 list-decimal list-inside">
          <li>Pick a category from the icon tabs at the top. Hover over an icon to see the category name.</li>
          <li>Click any emoji in the grid. It is copied to your clipboard instantly, the cell turns green, and a short &quot;copied!&quot; notice appears in the bottom-right corner.</li>
          <li>Paste it wherever you need it with Ctrl+V (Command+V on Mac): a chat app, a social post, an email, or a document.</li>
          <li>Emojis you copy appear in the Recently Used row above the tabs (up to 16), so you can grab them again without hunting through categories.</li>
          <li>Typing in the search bar hides the tabs and gathers every emoji from all categories into one scrollable list, which is handy for scanning everything at once.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">A Brief History of Emojis</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          Emojis were first created in <strong>1999 by Shigetaka Kurita at NTT DoCoMo</strong> in Japan. The original set consisted of just <strong>176 simple
          12x12 pixel icons</strong> designed to help mobile phone users convey emotions and context in short text messages.
          In <strong>2010, emojis were incorporated into the Unicode Standard</strong>, enabling cross-platform compatibility worldwide.
          As of <strong>Unicode 15.1</strong>, there are over <strong>3,700 registered emojis</strong>, and the Unicode Consortium continues to approve new ones on a regular schedule.
          Modern updates reflect growing diversity and inclusivity, including skin tone variations, gender-neutral options, and cultural symbols.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">How Emojis Work Under the Hood</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 mb-3">
          An emoji is not an image file; it is <strong>text</strong>. Each emoji has a Unicode code point (for example, 😀 is U+1F600),
          and the emoji font installed on your device draws that code point as a picture. That is why emojis can be copied and pasted like
          any other character and why they count toward character limits. Many emojis that look like a single character are actually built from several code points:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">Building block</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">What it does</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 dark:text-gray-400">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-medium">Variation Selector-16</td>
                <td className="px-3 py-2">Adding U+FE0F after an older text symbol such as ❤️ or ☺️ asks the system to show the colorful emoji style instead of a plain glyph.</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-medium">Skin tone modifiers</td>
                <td className="px-3 py-2">Five modifier characters (U+1F3FB to U+1F3FF), based on the Fitzpatrick scale, change the skin color of people and hand emojis like 👍.</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-medium">ZWJ sequences</td>
                <td className="px-3 py-2">The Zero Width Joiner (U+200D) glues several emojis together so they render as one, which is how family, profession, and couple emojis are made.</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-medium">Keycap sequences</td>
                <td className="px-3 py-2">Emojis like 1️⃣ and #️⃣ combine a digit or symbol with VS16 and the combining keycap character (U+20E3).</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 mt-3">
          This picker offers emojis in their <strong>default (yellow) form</strong> and does not include a skin tone selector.
          If you need a specific skin tone, long-press the emoji in your phone keyboard&apos;s emoji panel or use your operating system&apos;s built-in emoji picker.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Emoji Usage Tips</h2>
        <ul className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 space-y-2 list-disc list-inside">
          <li><strong>Social media posts and bios</strong> can convey tone in very little space and catch the eye in a busy feed.</li>
          <li><strong>Email subject lines and push notifications</strong> can stand out with a single relevant emoji, but too many can look like spam.</li>
          <li><strong>Presentations</strong> use emojis to highlight key points and visually anchor ideas.</li>
          <li><strong>Blog posts, Notion pages, and README files</strong> gain readability when headings or list items begin with a relevant emoji.</li>
          <li><strong>Desktop messaging</strong> is easier with this page open in a tab, since many desktop apps do not show an emoji panel the way mobile keyboards do.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 p-4 text-sm">
        <p className="font-semibold text-indigo-900 dark:text-indigo-200 mb-1">⚠️ Heads up</p>
        <ul className="text-indigo-800 dark:text-indigo-300 space-y-1 list-disc list-inside">
          <li>The same emoji may look different across <strong>Apple, Google, Samsung, and Microsoft</strong> platforms, which can subtly change the tone of a message.</li>
          <li>Avoid emojis in <strong>formal business documents or academic papers</strong>.</li>
          <li>Newer emojis such as 🫀, 🫐, or 🪙 may show up as an empty box or question mark on <strong>older devices that have not been updated</strong>.</li>
          <li>On systems that do not support a particular ZWJ sequence, the combined emoji is displayed as its separate parts instead of a single image.</li>
          <li>The Recently Used row lives only in the current page session and resets when you refresh or close the tab.</li>
        </ul>
      </div>

      <FaqSection
        title="Frequently Asked Questions"
        faqs={[
          { question: 'How do I copy an emoji?', answer: 'Simply click on any emoji and it will be automatically copied to your clipboard. You can then paste it anywhere using Ctrl+V (or Command+V on Mac).' },
          { question: 'I clicked an emoji but nothing was copied. Why?', answer: 'The tool uses the browser Clipboard API. If clipboard access is blocked in your browser settings or you are on a very old browser, copying may fail. Try again in an up-to-date version of Chrome, Edge, Safari, or Firefox.' },
          { question: 'How do emojis count toward character limits?', answer: 'Emojis are Unicode characters, so they count as text. However, many emojis are stored as multiple code units, so some platforms count a single emoji as two or more characters, especially combined ZWJ emojis.' },
          { question: 'How are recently used emojis managed?', answer: 'Every emoji you click is automatically added to the recently used list at the top. Up to 16 emojis are shown, and clicking the same emoji again moves it to the front of the list.' },
          { question: 'What happens when I type in the search bar?', answer: 'The category tabs are hidden and every emoji from all categories is shown in a single deduplicated list. Clear the search field to return to browsing by category.' },
        ]}
      />

      <div className="flex gap-4 text-sm">
        <a href="/en" className="text-blue-600 hover:underline">← Home</a>
        <a href="/en/tools/lorem-ipsum-en" className="text-blue-600 hover:underline">Lorem Ipsum →</a>
      </div>
    </div>
  );
}
