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
    name: '자주 사용',
    icon: '⏰',
    emojis: ['😀', '😂', '🥰', '😍', '🤔', '😭', '😎', '🥺', '👍', '❤️', '🔥', '✨', '🎉', '💯', '👏', '🙏'],
  },
  {
    name: '스마일',
    icon: '😀',
    emojis: ['😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃', '😉', '😊', '😇', '🥰', '😍', '🤩', '😘', '😗', '☺️', '😚', '😙', '🥲', '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '🤥', '😌', '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕', '🤢', '🤮', '🤧', '🥵', '🥶', '🥴', '😵', '🤯', '🤠', '🥳', '🥸', '😎', '🤓', '🧐'],
  },
  {
    name: '감정',
    icon: '😢',
    emojis: ['😟', '😮', '😯', '😲', '😳', '🥺', '😦', '😧', '😨', '😰', '😥', '😢', '😭', '😱', '😖', '😣', '😞', '😓', '😩', '😫', '🥱', '😤', '😡', '😠', '🤬', '😈', '👿', '💀', '☠️', '💩', '🤡', '👹', '👺', '👻', '👽', '👾', '🤖'],
  },
  {
    name: '제스처',
    icon: '👋',
    emojis: ['👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💅', '🤳', '💪', '🦾', '🦿', '🦵', '🦶', '👂', '🦻', '👃', '🧠', '🫀', '🫁', '🦷', '🦴', '👀', '👁️', '👅', '👄'],
  },
  {
    name: '하트',
    icon: '❤️',
    emojis: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '♥️', '💌', '💋', '👄'],
  },
  {
    name: '동물',
    icon: '🐶',
    emojis: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🙈', '🙉', '🙊', '🐒', '🐔', '🐧', '🐦', '🐤', '🐣', '🐥', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🐛', '🦋', '🐌', '🐞', '🐜', '🦟', '🦗', '🕷️', '🦂', '🐢', '🐍', '🦎', '🦖', '🦕', '🐙', '🦑', '🦐', '🦞', '🦀', '🐡', '🐠', '🐟', '🐬', '🐳', '🐋', '🦈', '🐊'],
  },
  {
    name: '음식',
    icon: '🍕',
    emojis: ['🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍈', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🍅', '🍆', '🥑', '🥦', '🥬', '🥒', '🌶️', '🫑', '🌽', '🥕', '🫒', '🧄', '🧅', '🥔', '🍠', '🥐', '🥖', '🍞', '🥨', '🧀', '🥚', '🍳', '🧈', '🥞', '🧇', '🥓', '🥩', '🍗', '🍖', '🦴', '🌭', '🍔', '🍟', '🍕', '🫓', '🥪', '🥙', '🧆', '🌮', '🌯', '🫔', '🥗', '🥘', '🫕', '🍝', '🍜', '🍲', '🍛', '🍣', '🍱', '🥟', '🦪', '🍤', '🍙', '🍚', '🍘', '🍥', '🥠', '🥮', '🍢', '🍡', '🍧', '🍨', '🍦', '🥧', '🧁', '🍰', '🎂', '🍮', '🍭', '🍬', '🍫', '🍿', '🍩', '🍪', '🌰', '🥜', '🍯'],
  },
  {
    name: '활동',
    icon: '⚽',
    emojis: ['⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🪀', '🏓', '🏸', '🏒', '🏑', '🥍', '🏏', '🪃', '🥅', '⛳', '🪁', '🏹', '🎣', '🤿', '🥊', '🥋', '🎽', '🛹', '🛼', '🛷', '⛸️', '🥌', '🎿', '⛷️', '🏂', '🪂', '🏋️', '🤼', '🤸', '🤺', '⛹️', '🤾', '🏌️', '🏇', '🧘', '🏄', '🏊', '🤽', '🚣', '🧗', '🚵', '🚴', '🏆', '🥇', '🥈', '🥉', '🏅', '🎖️', '🏵️', '🎗️', '🎫', '🎟️', '🎪', '🎭', '🎨', '🎬', '🎤', '🎧', '🎼', '🎹', '🥁', '🪘', '🎷', '🎺', '🪗', '🎸', '🪕', '🎻'],
  },
  {
    name: '여행',
    icon: '✈️',
    emojis: ['🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🛻', '🚚', '🚛', '🚜', '🏍️', '🛵', '🚲', '🛴', '🛹', '🚨', '🚔', '🚍', '🚘', '🚖', '🚡', '🚠', '🚟', '🚃', '🚋', '🚞', '🚝', '🚄', '🚅', '🚈', '🚂', '🚆', '🚇', '🚊', '🚉', '✈️', '🛫', '🛬', '🛩️', '💺', '🛰️', '🚀', '🛸', '🚁', '🛶', '⛵', '🚤', '🛥️', '🛳️', '⛴️', '🚢', '⚓', '🪝', '⛽', '🚧', '🚦', '🚥', '🗺️', '🗿', '🗽', '🗼', '🏰', '🏯', '🏟️', '🎡', '🎢', '🎠', '⛲', '⛱️', '🏖️', '🏝️', '🏜️', '🌋', '⛰️', '🏔️', '🗻', '🏕️', '⛺', '🛖', '🏠', '🏡', '🏘️', '🏚️', '🏗️', '🏭', '🏢', '🏬', '🏣', '🏤', '🏥', '🏦', '🏨', '🏪', '🏫', '🏩', '💒', '🏛️', '⛪', '🕌', '🕍', '🛕', '🕋'],
  },
  {
    name: '물건',
    icon: '💡',
    emojis: ['⌚', '📱', '📲', '💻', '⌨️', '🖥️', '🖨️', '🖱️', '🖲️', '🕹️', '🗜️', '💽', '💾', '💿', '📀', '📼', '📷', '📸', '📹', '🎥', '📽️', '🎞️', '📞', '☎️', '📟', '📠', '📺', '📻', '🎙️', '🎚️', '🎛️', '🧭', '⏱️', '⏲️', '⏰', '🕰️', '⌛', '⏳', '📡', '🔋', '🔌', '💡', '🔦', '🕯️', '🪔', '🧯', '🛢️', '💸', '💵', '💴', '💶', '💷', '🪙', '💰', '💳', '💎', '⚖️', '🪜', '🧰', '🪛', '🔧', '🔨', '⚒️', '🛠️', '⛏️', '🪚', '🔩', '⚙️', '🪤', '🧱', '⛓️', '🧲', '🔫', '💣', '🧨', '🪓', '🔪', '🗡️', '⚔️', '🛡️', '🚬', '⚰️', '🪦', '⚱️', '🏺', '🔮', '📿', '🧿', '💈', '⚗️', '🔭', '🔬', '🕳️', '🩹', '🩺', '💊', '💉', '🩸', '🧬', '🦠', '🧫', '🧪'],
  },
  {
    name: '기호',
    icon: '✅',
    emojis: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉️', '☸️', '✡️', '🔯', '🕎', '☯️', '☦️', '🛐', '⛎', '♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓', '🆔', '⚛️', '🉑', '☢️', '☣️', '📴', '📳', '🈶', '🈚', '🈸', '🈺', '🈷️', '✴️', '🆚', '💮', '🉐', '㊙️', '㊗️', '🈴', '🈵', '🈹', '🈲', '🅰️', '🅱️', '🆎', '🆑', '🅾️', '🆘', '❌', '⭕', '🛑', '⛔', '📛', '🚫', '💯', '💢', '♨️', '🚷', '🚯', '🚳', '🚱', '🔞', '📵', '🚭', '❗', '❕', '❓', '❔', '‼️', '⁉️', '🔅', '🔆', '〽️', '⚠️', '🚸', '🔱', '⚜️', '🔰', '♻️', '✅', '🈯', '💹', '❇️', '✳️', '❎', '🌐', '💠', 'Ⓜ️', '🌀', '💤', '🏧', '🚾', '♿', '🅿️', '🛗', '🈳', '🈂️', '🛂', '🛃', '🛄', '🛅', '🚹', '🚺', '🚼', '⚧️', '🚻', '🚮', '🎦', '📶', '🈁', '🔣', 'ℹ️', '🔤', '🔡', '🔠', '🆖', '🆗', '🆙', '🆒', '🆕', '🆓', '0️⃣', '1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟', '🔢', '#️⃣', '*️⃣', '⏏️', '▶️', '⏸️', '⏯️', '⏹️', '⏺️', '⏭️', '⏮️', '⏩', '⏪', '⏫', '⏬', '◀️', '🔼', '🔽', '➡️', '⬅️', '⬆️', '⬇️', '↗️', '↘️', '↙️', '↖️', '↕️', '↔️', '↪️', '↩️', '⤴️', '⤵️', '🔀', '🔁', '🔂', '🔄', '🔃', '🎵', '🎶', '➕', '➖', '➗', '✖️', '🟰', '♾️', '💲', '💱', '™️', '©️', '®️', '〰️', '➰', '➿', '🔚', '🔙', '🔛', '🔝', '🔜', '✔️', '☑️', '🔘', '🔴', '🟠', '🟡', '🟢', '🔵', '🟣', '⚫', '⚪', '🟤', '🔺', '🔻', '🔸', '🔹', '🔶', '🔷', '🔳', '🔲', '▪️', '▫️', '◾', '◽', '◼️', '◻️', '🟥', '🟧', '🟨', '🟩', '🟦', '🟪', '⬛', '⬜', '🟫', '🔈', '🔇', '🔉', '🔊', '🔔', '🔕', '📣', '📢', '💬', '💭', '🗯️', '♠️', '♣️', '♥️', '♦️', '🃏', '🎴', '🀄'],
  },
];

export function EmojiPicker() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);
  const [recentEmojis, setRecentEmojis] = useState<string[]>([]);

  const filteredEmojis = useMemo(() => {
    if (!search) {
      return EMOJI_CATEGORIES[selectedCategory].emojis;
    }
    // 검색 시 모든 카테고리에서 검색
    const allEmojis = EMOJI_CATEGORIES.flatMap((cat) => cat.emojis);
    return [...new Set(allEmojis)];
  }, [search, selectedCategory]);

  const handleCopy = useCallback(async (emoji: string) => {
    try {
      await navigator.clipboard.writeText(emoji);
      setCopied(emoji);
      setTimeout(() => setCopied(null), 1000);

      // 최근 사용에 추가
      setRecentEmojis((prev) => {
        const filtered = prev.filter((e) => e !== emoji);
        return [emoji, ...filtered].slice(0, 16);
      });
    } catch {
      // 복사 실패
    }
  }, []);

  return (
    <div className="space-y-2">
      {/* 검색 */}
      <Input
        placeholder="이모지 검색..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* 최근 사용 */}
      {recentEmojis.length > 0 && !search && (
        <Card variant="bordered" className="p-4">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            최근 사용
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

      {/* 카테고리 탭 */}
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

      {/* 이모지 그리드 */}
      <Card variant="bordered" className="p-4">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
          {search ? '검색 결과' : EMOJI_CATEGORIES[selectedCategory].name}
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
          {copied} 복사됨!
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
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">이모지 검색이란?</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          <strong className="text-gray-900 dark:text-white">이모지(Emoji)는 감정·사물·동작을 시각적으로 표현하는 유니코드 기반의 그림 문자</strong>입니다.
          이 도구를 사용하면 수백 개의 이모지를 <strong>카테고리별</strong>로 둘러보다가 <strong>클릭 한 번에 복사</strong>할 수 있습니다.
          자주 사용, 스마일, 감정, 제스처, 하트, 동물, 음식, 활동, 여행, 물건, 기호 등 <strong>11개 카테고리</strong>로 분류되어 있고,
          복사한 이모지는 <strong>최근 사용 목록</strong>에 쌓여 같은 이모지를 반복해서 쓸 때 편리합니다.
          별도 설치나 회원가입 없이 브라우저에서 바로 동작합니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">사용 방법</h2>
        <ol className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 space-y-2 list-decimal list-inside">
          <li>상단 아이콘 탭에서 원하는 카테고리를 고릅니다. 아이콘에 마우스를 올리면 카테고리 이름이 표시됩니다.</li>
          <li>그리드에서 쓰고 싶은 이모지를 클릭하면 즉시 클립보드에 복사되고, 해당 칸이 초록색으로 바뀌며 화면 오른쪽 아래에 &apos;복사됨&apos; 알림이 잠깐 나타납니다.</li>
          <li>카카오톡, 인스타그램, 문서 편집기 등 원하는 곳에 Ctrl+V(Mac은 Command+V)로 붙여넣습니다.</li>
          <li>한 번 복사한 이모지는 카테고리 탭 위의 &apos;최근 사용&apos; 영역에 최대 16개까지 표시되므로, 다시 찾을 필요 없이 바로 클릭하면 됩니다.</li>
          <li>검색창에 글자를 입력하면 카테고리 구분 없이 전체 이모지가 한 목록으로 모여 표시되어, 탭을 오가지 않고 스크롤만으로 훑어볼 수 있습니다.</li>
        </ol>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">이모지의 역사와 발전</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          이모지는 <strong>1999년 일본 NTT 도코모</strong>에서 처음 개발되었습니다. 당시 짧은 문자로 감정을 전달하기 어려웠던 사용자들을 위해
          시각 아이콘으로 커뮤니케이션을 돕고자 만들어졌습니다. 초기 <strong>12×12 픽셀의 단순한 그림 176개</strong>로 시작해,
          <strong>2010년 유니코드 표준에 공식 포함</strong>되며 전 세계적으로 표준화되었습니다.
          <strong>유니코드 15.1 기준으로 3,700개 이상</strong>의 이모지가 등록되어 있고, 지금도 유니코드 컨소시엄이 정기적으로 새 이모지를 추가하고 있습니다.
          피부색 다양성, 성별 중립 이모지, 국기 이모지 등 포용성을 반영한 업데이트도 지속되고 있습니다.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">이모지는 어떻게 동작할까? (유니코드·조합 원리)</h2>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 mb-3">
          이모지는 이미지 파일이 아니라 <strong>글자</strong>입니다. 각 이모지에는 고유한 유니코드 코드 포인트가 있고(예: 😀는 U+1F600),
          기기에 설치된 이모지 글꼴이 그 번호를 그림으로 그려 줍니다. 그래서 일반 텍스트처럼 복사·붙여넣기가 되고, 글자수 계산에도 포함됩니다.
          다만 겉보기에는 한 글자여도 내부적으로는 여러 문자가 결합된 경우가 많습니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 dark:border-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">구성 방식</th>
                <th className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">설명</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 dark:text-gray-400">
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-medium">변형 선택자 (VS16)</td>
                <td className="px-3 py-2">❤️, ☺️처럼 원래 흑백 기호였던 문자 뒤에 U+FE0F를 붙여 컬러 이모지로 표시하도록 지정합니다.</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-medium">피부톤 수식자</td>
                <td className="px-3 py-2">👍 같은 사람·손 이모지 뒤에 다섯 단계의 피부톤 문자(U+1F3FB~U+1F3FF)를 붙이면 피부색이 바뀝니다.</td>
              </tr>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <td className="px-3 py-2 font-medium">ZWJ 시퀀스</td>
                <td className="px-3 py-2">폭이 없는 결합 문자(ZWJ, U+200D)로 여러 이모지를 이어 가족, 직업, 커플 등 새로운 이모지 하나로 표시합니다.</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-medium">키캡 시퀀스</td>
                <td className="px-3 py-2">1️⃣, #️⃣처럼 숫자나 기호 뒤에 변형 선택자와 키캡 결합 문자(U+20E3)를 붙여 만듭니다.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 mt-3">
          이 도구는 피부톤을 따로 고르는 기능 없이 <strong>기본(노란색) 형태</strong>의 이모지를 제공합니다.
          특정 피부톤이 필요하면 스마트폰 키보드의 이모지 패널에서 해당 이모지를 길게 눌러 선택하는 방식을 함께 활용하세요.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">이모지 활용 팁</h2>
        <ul className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 space-y-2 list-disc list-inside">
          <li><strong>SNS 게시물·프로필 소개</strong>에 이모지를 곁들이면 글의 분위기를 짧게 전달하고 시선을 끌기 좋습니다.</li>
          <li><strong>마케팅 이메일·푸시 알림 제목</strong>에 이모지 하나를 넣으면 수많은 텍스트 사이에서 눈에 띄기 쉽습니다. 다만 과하면 스팸처럼 보일 수 있습니다.</li>
          <li><strong>프레젠테이션 슬라이드</strong>에서 핵심 포인트 앞에 붙이면 강조 효과를 줄 수 있습니다.</li>
          <li><strong>블로그·노션·README 문서</strong>의 목록이나 제목 앞에 붙이면 항목 구분이 쉬워져 가독성이 좋아집니다.</li>
          <li><strong>PC에서 메신저나 메일을 쓸 때</strong>는 모바일 키보드처럼 이모지 패널이 바로 보이지 않으므로, 이 페이지를 열어 두고 필요한 것만 복사해 쓰면 편리합니다.</li>
        </ul>
      </section>

      <div className="rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 p-4 text-sm">
        <p className="font-semibold text-indigo-900 dark:text-indigo-200 mb-1">⚠️ 주의</p>
        <ul className="text-indigo-800 dark:text-indigo-300 space-y-1 list-disc list-inside">
          <li>공식 비즈니스 문서나 학술 자료에서는 사용을 자제하는 것이 좋습니다.</li>
          <li>동일한 이모지도 <strong>Apple·Google·Samsung·Microsoft 등 플랫폼마다 디자인이 달라</strong> 표정이나 뉘앙스가 다르게 전달될 수 있습니다.</li>
          <li>🫀, 🫐, 🪙처럼 비교적 최근에 추가된 이모지는 <strong>업데이트되지 않은 구형 기기</strong>에서 빈 네모(□)나 물음표로 보일 수 있습니다.</li>
          <li>ZWJ 조합 이모지를 지원하지 않는 환경에서는 하나의 그림 대신 구성 이모지가 여러 개로 나뉘어 표시됩니다.</li>
          <li>최근 사용 목록은 현재 페이지에서만 유지되며, 새로고침하거나 페이지를 닫으면 초기화됩니다.</li>
        </ul>
      </div>

      <FaqSection
        title="자주 묻는 질문"
        faqs={[
          { question: '이모지를 복사하려면 어떻게 하나요?', answer: '원하는 이모지를 클릭하면 자동으로 클립보드에 복사됩니다. 이후 Ctrl+V(또는 Command+V)로 원하는 곳에 붙여넣기 하면 됩니다.' },
          { question: '클릭했는데 복사가 안 돼요.', answer: '이 도구는 브라우저의 클립보드 API를 사용합니다. 브라우저 설정에서 클립보드 접근이 차단되어 있거나 아주 오래된 브라우저라면 복사가 되지 않을 수 있으니, 최신 버전의 Chrome·Edge·Safari·Firefox에서 다시 시도해 보세요.' },
          { question: '이모지가 글자수에 어떻게 계산되나요?', answer: '이모지는 유니코드 문자라서 글자수에 포함됩니다. 다만 결합 이모지나 일부 이모지는 내부적으로 여러 코드 단위로 이루어져 있어, 서비스에 따라 1자가 아니라 2자 이상으로 계산되기도 합니다.' },
          { question: '최근 사용 이모지는 어떻게 관리되나요?', answer: '클릭한 이모지는 자동으로 최근 사용 목록에 추가됩니다. 최대 16개까지 표시되며, 같은 이모지를 다시 클릭하면 목록 맨 앞으로 이동합니다.' },
          { question: '검색창에 입력하면 어떻게 표시되나요?', answer: '검색어를 입력하면 카테고리 탭이 숨겨지고, 모든 카테고리의 이모지가 중복 없이 한 목록으로 모여 표시됩니다. 검색어를 지우면 다시 카테고리별 탐색 화면으로 돌아갑니다.' },
        ]}
      />

      <div className="flex gap-4 text-sm">
        <a href="/" className="text-blue-600 hover:underline">← 홈으로</a>
        <a href="/tools/character-counter" className="text-blue-600 hover:underline">글자수 세기 →</a>
      </div>
    </div>
  );
}
