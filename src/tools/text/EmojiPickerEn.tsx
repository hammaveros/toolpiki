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

// English search keywords per emoji (one line each: "emoji keyword1 keyword2 ...")
const KEYWORD_DATA = `
😀 grinning smile happy face
😃 smile happy joy
😄 smile happy laugh
😁 grin beaming teeth
😆 laugh squint lol
😅 sweat smile nervous awkward
🤣 rofl rolling laughing lol
😂 joy tears laughing lol cry
🙂 slight smile
🙃 upside down silly sarcasm
😉 wink
😊 blush smile happy shy
😇 angel halo innocent
🥰 love hearts adore
😍 heart eyes love crush
🤩 star struck wow amazed
😘 kiss blow love
😗 kiss
☺️ smile relaxed shy
😚 kiss closed eyes
😙 kiss whistle
🥲 smile tear bittersweet
😋 yum delicious tasty
😛 tongue
😜 tongue wink silly
🤪 zany crazy goofy
😝 tongue squint silly
🤑 money rich
🤗 hug hugging
🤭 giggle oops hand over mouth
🤫 shush quiet secret
🤔 thinking hmm wonder
🤐 zipper mouth secret
🤨 raised eyebrow suspicious skeptical
😐 neutral blank
😑 expressionless annoyed
😶 no mouth speechless
😏 smirk smug
😒 unamused meh
🙄 eye roll whatever
😬 grimace awkward cringe
🤥 lying liar pinocchio
😌 relieved calm
😔 pensive sad
😪 sleepy tired
🤤 drool drooling
😴 sleep sleeping zzz
😷 mask sick
🤒 fever sick thermometer
🤕 hurt injured bandage
🤢 nauseated sick
🤮 vomit puke sick
🤧 sneeze cold sick
🥵 hot heat sweat
🥶 cold freezing
🥴 woozy drunk dizzy
😵 dizzy knocked out
🤯 mind blown shocked exploding
🤠 cowboy hat
🥳 party celebrate birthday
🥸 disguise glasses
😎 cool sunglasses
🤓 nerd geek glasses
🧐 monocle curious inspect
😟 worried
😮 surprised wow open mouth
😯 hushed surprised
😲 astonished shocked
😳 flushed embarrassed
🥺 pleading puppy eyes please
😦 frowning shocked
😧 anguished
😨 fearful scared
😰 anxious sweat nervous
😥 sad relieved disappointed
😢 cry tear sad
😭 sob crying sad tears
😱 scream fear horror
😖 confounded
😣 persevering struggle
😞 disappointed
😓 downcast sweat
😩 weary tired
😫 tired exhausted
🥱 yawn bored sleepy
😤 huff triumph steam
😡 angry mad rage pouting
😠 angry mad
🤬 cursing swearing rage
😈 devil smiling evil
👿 imp devil angry
💀 skull dead
☠️ skull crossbones poison
💩 poop
🤡 clown
👹 ogre monster
👺 goblin tengu monster
👻 ghost halloween boo
👽 alien
👾 space invader alien game monster
🤖 robot bot
👋 wave hello hi bye
🤚 raised back of hand
🖐️ hand fingers splayed five
✋ raised hand stop high five
🖖 vulcan salute
👌 ok okay perfect
🤌 pinched fingers italian
🤏 pinch small tiny
✌️ victory peace
🤞 fingers crossed luck hope
🤟 love you
🤘 rock horns metal
🤙 call me shaka
👈 point left
👉 point right
👆 point up
🖕 middle finger
👇 point down
☝️ index up one
👍 thumbs up like yes good
👎 thumbs down dislike no bad
✊ raised fist power
👊 fist bump punch
🤛 left fist
🤜 right fist
👏 clap applause
🙌 raising hands celebrate hooray
👐 open hands
🤲 palms up together
🤝 handshake deal agreement
🙏 pray please thanks folded hands
✍️ writing hand
💅 nail polish manicure
🤳 selfie
💪 muscle strong flex biceps
🦾 mechanical arm prosthetic
🦿 mechanical leg prosthetic
🦵 leg
🦶 foot
👂 ear
🦻 hearing aid ear
👃 nose
🧠 brain smart think
🫀 heart anatomical organ
🫁 lungs breath
🦷 tooth teeth
🦴 bone
👀 eyes look see
👁️ eye
👅 tongue
👄 mouth lips
❤️ red heart love
🧡 orange heart
💛 yellow heart
💚 green heart
💙 blue heart
💜 purple heart
🖤 black heart
🤍 white heart
🤎 brown heart
💔 broken heart breakup
❣️ heart exclamation
💕 two hearts love
💞 revolving hearts love
💓 beating heart
💗 growing heart
💖 sparkling heart
💘 heart arrow cupid
💝 heart ribbon gift
💟 heart decoration
♥️ heart suit card
💌 love letter
💋 kiss mark lips
🐶 dog puppy
🐱 cat kitten
🐭 mouse
🐹 hamster
🐰 rabbit bunny
🦊 fox
🐻 bear
🐼 panda
🐨 koala
🐯 tiger
🦁 lion
🐮 cow
🐷 pig
🐸 frog
🐵 monkey
🙈 see no evil monkey
🙉 hear no evil monkey
🙊 speak no evil monkey
🐒 monkey
🐔 chicken hen
🐧 penguin
🐦 bird
🐤 chick baby bird
🐣 hatching chick
🐥 chick baby bird
🦆 duck
🦅 eagle
🦉 owl
🦇 bat
🐺 wolf
🐗 boar
🐴 horse
🦄 unicorn
🐝 bee honeybee
🐛 bug caterpillar
🦋 butterfly
🐌 snail
🐞 ladybug beetle
🐜 ant
🦟 mosquito
🦗 cricket
🕷️ spider
🦂 scorpion
🐢 turtle
🐍 snake
🦎 lizard
🦖 t-rex dinosaur
🦕 sauropod dinosaur
🐙 octopus
🦑 squid
🦐 shrimp
🦞 lobster
🦀 crab
🐡 blowfish fish
🐠 tropical fish
🐟 fish
🐬 dolphin
🐳 whale
🐋 whale
🦈 shark
🐊 crocodile alligator
🍎 apple red fruit
🍐 pear fruit
🍊 orange tangerine fruit
🍋 lemon fruit
🍌 banana fruit
🍉 watermelon fruit
🍇 grapes fruit
🍓 strawberry fruit
🫐 blueberries fruit
🍈 melon fruit
🍒 cherries fruit
🍑 peach fruit
🥭 mango fruit
🍍 pineapple fruit
🥥 coconut
🥝 kiwi fruit
🍅 tomato vegetable
🍆 eggplant vegetable
🥑 avocado
🥦 broccoli vegetable
🥬 leafy greens lettuce vegetable
🥒 cucumber vegetable
🌶️ hot pepper chili spicy
🫑 bell pepper vegetable
🌽 corn
🥕 carrot vegetable
🫒 olive
🧄 garlic
🧅 onion
🥔 potato
🍠 sweet potato
🥐 croissant bread
🥖 baguette bread
🍞 bread toast
🥨 pretzel
🧀 cheese
🥚 egg
🍳 fried egg cooking
🧈 butter
🥞 pancakes
🧇 waffle
🥓 bacon
🥩 steak meat
🍗 chicken leg drumstick
🍖 meat bone
🌭 hot dog
🍔 burger hamburger
🍟 fries french fries
🍕 pizza
🫓 flatbread
🥪 sandwich
🥙 kebab pita
🧆 falafel
🌮 taco
🌯 burrito
🫔 tamale
🥗 salad
🥘 paella pan food
🫕 fondue
🍝 spaghetti pasta
🍜 ramen noodles
🍲 stew pot soup
🍛 curry rice
🍣 sushi
🍱 bento box
🥟 dumpling
🦪 oyster
🍤 fried shrimp tempura
🍙 rice ball
🍚 rice
🍘 rice cracker
🍥 fish cake
🥠 fortune cookie
🥮 moon cake
🍢 oden skewer
🍡 dango
🍧 shaved ice
🍨 ice cream
🍦 soft serve ice cream
🥧 pie
🧁 cupcake
🍰 cake shortcake
🎂 birthday cake
🍮 custard pudding flan
🍭 lollipop candy
🍬 candy sweet
🍫 chocolate
🍿 popcorn
🍩 donut doughnut
🍪 cookie
🌰 chestnut
🥜 peanuts
🍯 honey
⚽ soccer football ball
🏀 basketball ball
🏈 american football ball
⚾ baseball ball
🥎 softball
🎾 tennis
🏐 volleyball
🏉 rugby
🥏 frisbee flying disc
🎱 billiards pool 8 ball
🪀 yoyo
🏓 ping pong table tennis
🏸 badminton
🏒 ice hockey
🏑 field hockey
🥍 lacrosse
🏏 cricket
🪃 boomerang
🥅 goal net
⛳ golf flag
🪁 kite
🏹 bow arrow archery
🎣 fishing
🤿 diving snorkel
🥊 boxing glove
🥋 martial arts karate judo
🎽 running shirt
🛹 skateboard
🛼 roller skate
🛷 sled
⛸️ ice skate
🥌 curling
🎿 ski
⛷️ skier ski
🏂 snowboard
🪂 parachute
🏋️ weightlifting gym workout
🤼 wrestling
🤸 cartwheel gymnastics
🤺 fencing
⛹️ basketball bouncing ball
🤾 handball
🏌️ golf golfer
🏇 horse racing
🧘 yoga meditation
🏄 surfing surf
🏊 swimming swim
🤽 water polo
🚣 rowing boat
🧗 climbing
🚵 mountain biking bike
🚴 cycling bike
🏆 trophy winner champion
🥇 gold medal first
🥈 silver medal second
🥉 bronze medal third
🏅 medal
🎖️ military medal
🏵️ rosette flower
🎗️ ribbon reminder
🎫 ticket
🎟️ admission ticket
🎪 circus tent
🎭 theater masks drama
🎨 art palette painting
🎬 movie clapper film
🎤 microphone karaoke sing
🎧 headphones music
🎼 musical score music
🎹 piano keyboard instrument
🥁 drum instrument
🪘 long drum instrument
🎷 saxophone instrument
🎺 trumpet instrument
🪗 accordion instrument
🎸 guitar instrument
🪕 banjo instrument
🎻 violin instrument
🚗 car automobile
🚕 taxi cab
🚙 suv car
🚌 bus
🚎 trolleybus bus
🏎️ racing car
🚓 police car
🚑 ambulance
🚒 fire engine truck
🚐 minibus van
🛻 pickup truck
🚚 delivery truck
🚛 semi truck lorry
🚜 tractor
🏍️ motorcycle
🛵 scooter
🚲 bicycle bike
🛴 kick scooter
🚨 siren alarm police light
🚔 police car
🚍 bus
🚘 car
🚖 taxi
🚡 aerial tramway cable car
🚠 cable car gondola
🚟 suspension railway
🚃 railway car train
🚋 tram
🚞 mountain railway train
🚝 monorail
🚄 high speed train bullet
🚅 bullet train
🚈 light rail
🚂 steam locomotive train
🚆 train
🚇 subway metro
🚊 tram
🚉 station
✈️ airplane plane flight travel
🛫 departure takeoff plane
🛬 arrival landing plane
🛩️ small airplane plane
💺 seat
🛰️ satellite
🚀 rocket space launch
🛸 ufo flying saucer
🚁 helicopter
🛶 canoe
⛵ sailboat boat
🚤 speedboat boat
🛥️ motor boat
🛳️ cruise ship
⛴️ ferry boat
🚢 ship
⚓ anchor
🪝 hook
⛽ fuel gas station
🚧 construction
🚦 traffic light
🚥 traffic light
🗺️ world map
🗿 moai statue
🗽 statue of liberty new york
🗼 tokyo tower
🏰 castle
🏯 japanese castle
🏟️ stadium
🎡 ferris wheel
🎢 roller coaster
🎠 carousel
⛲ fountain
⛱️ beach umbrella
🏖️ beach
🏝️ island
🏜️ desert
🌋 volcano
⛰️ mountain
🏔️ snow mountain
🗻 mount fuji
🏕️ camping
⛺ tent camping
🛖 hut
🏠 house home
🏡 house garden home
🏘️ houses neighborhood
🏚️ abandoned house
🏗️ building construction
🏭 factory
🏢 office building
🏬 department store
🏣 post office
🏤 post office
🏥 hospital
🏦 bank
🏨 hotel
🏪 convenience store
🏫 school
🏩 love hotel
💒 wedding chapel
🏛️ classical building museum
⛪ church
🕌 mosque
🕍 synagogue
🛕 hindu temple
🕋 kaaba
⌚ watch
📱 phone mobile smartphone
📲 phone call incoming
💻 laptop computer
⌨️ keyboard
🖥️ desktop computer monitor
🖨️ printer
🖱️ mouse computer
🖲️ trackball
🕹️ joystick game
🗜️ clamp compress
💽 minidisc
💾 floppy disk save
💿 cd disc
📀 dvd disc
📼 videocassette vhs
📷 camera photo
📸 camera flash photo
📹 video camera
🎥 movie camera film
📽️ film projector
🎞️ film frames
📞 telephone receiver phone
☎️ telephone phone
📟 pager
📠 fax
📺 tv television
📻 radio
🎙️ studio microphone podcast
🎚️ level slider
🎛️ control knobs
🧭 compass
⏱️ stopwatch
⏲️ timer
⏰ alarm clock
🕰️ mantelpiece clock
⌛ hourglass
⏳ hourglass
📡 satellite antenna
🔋 battery
🔌 plug electric
💡 light bulb idea
🔦 flashlight
🕯️ candle
🪔 diya lamp
🧯 fire extinguisher
🛢️ oil drum
💸 money wings spend
💵 dollar money cash
💴 yen money
💶 euro money
💷 pound money
🪙 coin money
💰 money bag
💳 credit card
💎 gem diamond jewel
⚖️ balance scale justice
🪜 ladder
🧰 toolbox
🪛 screwdriver tool
🔧 wrench tool
🔨 hammer tool
⚒️ hammer pick tool
🛠️ hammer wrench tools
⛏️ pick
🪚 saw tool
🔩 nut bolt
⚙️ gear settings
🪤 mouse trap
🧱 brick
⛓️ chains
🧲 magnet
🔫 water pistol gun
💣 bomb
🧨 firecracker dynamite
🪓 axe
🔪 knife
🗡️ dagger
⚔️ crossed swords
🛡️ shield
🚬 cigarette smoking
⚰️ coffin
🪦 headstone grave
⚱️ urn
🏺 amphora vase
🔮 crystal ball fortune
📿 prayer beads
🧿 nazar amulet evil eye
💈 barber pole
⚗️ alembic chemistry
🔭 telescope
🔬 microscope
🕳️ hole
🩹 bandage
🩺 stethoscope doctor
💊 pill medicine
💉 syringe vaccine shot
🩸 blood drop
🧬 dna
🦠 microbe virus germ
🧫 petri dish
🧪 test tube science
🔥 fire hot lit flame
✨ sparkles shiny
🎉 party popper celebrate tada
☮️ peace
✝️ cross christian
☪️ star crescent islam
🕉️ om hindu
☸️ dharma wheel buddhism
✡️ star of david jewish
☯️ yin yang
♈ aries zodiac
♉ taurus zodiac
♊ gemini zodiac
♋ cancer zodiac
♌ leo zodiac
♍ virgo zodiac
♎ libra zodiac
♏ scorpio zodiac
♐ sagittarius zodiac
♑ capricorn zodiac
♒ aquarius zodiac
♓ pisces zodiac
🆔 id
☢️ radioactive
☣️ biohazard
🆚 vs versus
🆘 sos help
❌ cross mark x wrong no
⭕ circle o
🛑 stop sign
⛔ no entry
🚫 prohibited forbidden
💯 hundred 100 perfect score
💢 anger
🔞 18 adult
🚭 no smoking
❗ exclamation
❕ exclamation
❓ question
❔ question
‼️ double exclamation
⁉️ exclamation question
⚠️ warning caution
🔰 beginner
♻️ recycle
✅ check mark done yes
✔️ check mark done
☑️ checkbox check
❎ cross mark x
🌐 globe internet web
🌀 cyclone swirl
💤 zzz sleep
♿ wheelchair accessible
🅿️ parking p
🚻 restroom toilet
🚾 wc toilet
🚹 mens restroom
🚺 womens restroom
🆗 ok
🆕 new
🆓 free
🆒 cool
🆙 up
0️⃣ zero number
1️⃣ one number
2️⃣ two number
3️⃣ three number
4️⃣ four number
5️⃣ five number
6️⃣ six number
7️⃣ seven number
8️⃣ eight number
9️⃣ nine number
🔟 ten number
🔢 numbers
▶️ play
⏸️ pause
⏯️ play pause
⏹️ stop
⏺️ record
⏭️ next track
⏮️ previous track
⏩ fast forward
⏪ rewind
➡️ right arrow
⬅️ left arrow
⬆️ up arrow
⬇️ down arrow
↗️ arrow
↘️ arrow
↙️ arrow
↖️ arrow
↕️ arrow
↔️ arrow
↪️ arrow
↩️ arrow return
🔀 shuffle random
🔁 repeat loop
🔂 repeat one
🔄 refresh reload arrows
🔃 refresh reload arrows
🎵 music note
🎶 music notes
➕ plus add
➖ minus subtract
➗ divide
✖️ multiply times
🟰 equals
♾️ infinity
💲 dollar sign
💱 currency exchange
™️ trademark tm
©️ copyright
®️ registered
🔴 red circle
🟠 orange circle
🟡 yellow circle
🟢 green circle
🔵 blue circle
🟣 purple circle
⚫ black circle
⚪ white circle
🟤 brown circle
🟥 red square
🟧 orange square
🟨 yellow square
🟩 green square
🟦 blue square
🟪 purple square
⬛ black square
⬜ white square
🟫 brown square
🔈 speaker sound
🔇 mute
🔉 speaker sound
🔊 speaker loud volume
🔔 bell notification
🔕 bell off mute
📣 megaphone cheer
📢 loudspeaker announcement
💬 speech bubble chat
💭 thought bubble
🗯️ anger bubble
♠️ spade card
♣️ club card
♦️ diamond card
🃏 joker card
🎴 flower playing cards
🀄 mahjong
🅰️ a blood type
🅱️ b blood type
🆎 ab blood type
🅾️ o blood type
♨️ hot springs
📶 signal bars wifi antenna
📵 no mobile phones
🚸 children crossing
ℹ️ information info
🔙 back arrow
🔝 top arrow
◀️ reverse left
🔼 up button
🔽 down button
💹 chart stock market
🏧 atm cash
🔺 red triangle up
🔻 red triangle down
`;

const stripVariation = (s: string) => s.replace(/️/g, '');

const EMOJI_KEYWORDS: Map<string, string> = (() => {
  const map = new Map<string, string>();
  for (const line of KEYWORD_DATA.split('\n')) {
    const trimmed = line.trim();
    const space = trimmed.indexOf(' ');
    if (space < 0) continue;
    const key = stripVariation(trimmed.slice(0, space));
    const words = trimmed.slice(space + 1).toLowerCase();
    map.set(key, map.has(key) ? `${map.get(key)} ${words}` : words);
  }
  return map;
})();

// Search index: unique emoji -> emoji char + keywords + category names
const SEARCH_INDEX: { emoji: string; haystack: string }[] = (() => {
  const entries = new Map<string, string>();
  for (const cat of EMOJI_CATEGORIES) {
    for (const emoji of cat.emojis) {
      const prev = entries.get(emoji);
      const base = stripVariation(emoji);
      entries.set(
        emoji,
        prev
          ? `${prev} ${cat.name.toLowerCase()}`
          : `${base} ${EMOJI_KEYWORDS.get(base) ?? ''} ${cat.name.toLowerCase()}`
      );
    }
  }
  return [...entries].map(([emoji, haystack]) => ({ emoji, haystack }));
})();

export function EmojiPickerEn() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);
  const [recentEmojis, setRecentEmojis] = useState<string[]>([]);

  const query = search.trim();
  const isSearching = query.length > 0;

  const filteredEmojis = useMemo(() => {
    if (!isSearching) {
      return EMOJI_CATEGORIES[selectedCategory].emojis;
    }
    // Search all categories by keyword, category name, or emoji char (all space-separated terms must match).
    // Terms match the start of a word, so "cat" finds the cat but not "delicate".
    const terms = stripVariation(query).toLowerCase().split(/\s+/).filter(Boolean);
    return SEARCH_INDEX.filter(({ haystack }) =>
      terms.every((t) => ` ${haystack}`.includes(` ${t}`))
    ).map(
      ({ emoji }) => emoji
    );
  }, [isSearching, query, selectedCategory]);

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
        placeholder="Search emojis (e.g. cat, heart, party)"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Recent */}
      {recentEmojis.length > 0 && !isSearching && (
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
      {!isSearching && (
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
          {isSearching
            ? `Search Results (${filteredEmojis.length})`
            : EMOJI_CATEGORIES[selectedCategory].name}
        </h3>
        {filteredEmojis.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
            No emojis match &quot;{query}&quot;. Try another keyword like smile, animal, or food.
          </p>
        ) : (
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
        )}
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
          <strong className="text-gray-900 dark:text-white">Emoji Picker is a free online tool that lets you browse or search emojis by keyword and copy them with a single click.</strong>{' '}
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
          <li>Type an English keyword such as &quot;cat&quot;, &quot;heart&quot;, or &quot;party&quot; in the search bar to see only matching emojis from every category. You can also search by category name (like &quot;animals&quot; or &quot;food&quot;) or paste an emoji itself, and a message appears if nothing matches.</li>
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
          { question: 'How does emoji search work?', answer: 'When you type, the category tabs are hidden and the tool searches every category for emojis whose English keywords (for example cat, smile, or birthday), category name, or emoji character match your query. Keywords match from the start of a word, and if you enter several words, only emojis matching all of them remain. Results are deduplicated, a message appears when nothing matches, and clearing the field returns you to browsing by category.' },
        ]}
      />

      <div className="flex gap-4 text-sm">
        <a href="/en" className="text-blue-600 hover:underline">← Home</a>
        <a href="/en/tools/lorem-ipsum-en" className="text-blue-600 hover:underline">Lorem Ipsum →</a>
      </div>
    </div>
  );
}
