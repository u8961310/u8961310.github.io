/**
 * 英文版用的單元翻譯（2026-12-02）。
 *
 * 單元清單本身是 build 時從 edtech-portfolio 的 list.html 解析（中文），
 * 這裡只依 slug 補英文標題／說明／能力標籤。
 * 新增單元沒翻譯時，英文頁會直接顯示中文，不會壞掉——記得回來補一筆。
 */
export interface UnitEn {
  title: string;
  desc: string;
  skill?: string;
}

export const UNITS_EN: Record<string, UnitEn> = {
  // ── 滑鼠島 ──
  'unit21-mouse-challenge': {
    title: 'Mouse Hero',
    skill: 'Point & click',
    desc: 'Hover to wake the cat, click a snack to feed it, then catch the snacks sliding around! (Grades 1–2)',
  },
  'unit33-egg-tap': {
    title: 'Tap-Tap Eggs',
    skill: 'Double-click',
    desc: 'Double-click to crack the eggs, hatch little animals into your collection — and look out for the rare rainbow egg! (Grades 1–4)',
  },
  'unit19-farm-harvest': {
    title: 'Veggie Pull',
    skill: 'Drag',
    desc: 'Hold and pull the vegetables up — pop! — then drag them into the right basket. Sometimes you find a golden carrot! (Grades 1–4)',
  },
  'unit2-mouse-adventure': {
    title: 'Bunny Hero',
    skill: 'Review',
    desc: 'Read the move card and pick the right action — hover, click, double-click or drag — through forest and cave to beat the boss and earn a certificate! (Grades 1–4)',
  },
  'unit34-right-click-wizard': {
    title: 'Right-Click Wizard',
    skill: 'Right-click',
    desc: 'Right-click magic items to open a menu and choose the right spell; the final stage uses a menu just like a real computer. (Grades 3–4; long-press on tablets)',
  },
  'unit35-scroll-sea': {
    title: 'Scroll Sea Explorer',
    skill: 'Scroll wheel',
    desc: 'Roll the wheel to dive a submarine for treasure, then zoom in to find the hiding octopus. (Grades 3–4; swipe on tablets)',
  },
  'unit36-box-farm': {
    title: 'Round-Up Ranch',
    skill: 'Box select',
    desc: 'Drag a box to herd the sheep into the pen — watch out for the wolf in sheep’s clothing — then learn Ctrl-click to pick one by one. (Grades 3–4)',
  },

  // ── 一年級 ──
  'unit4-whack-keyboard': {
    title: 'Whack-a-Key',
    skill: 'Keyboard basics',
    desc: 'Moles pop up holding letter signs! Find that key on the keyboard and press it to send them back down.',
  },
  'unit3-space-typing': {
    title: 'Space Typing Defense',
    skill: 'English typing',
    desc: 'Aliens are falling from the sky! Type their letters to shoot them down and protect Earth.',
  },
  'unit5-pixel-art': {
    title: 'Pixel Painter',
    skill: 'Digital art',
    desc: 'Younger kids color by number, older kids plot coordinates to reveal a mystery rocket, then create free pixel art! (Grades 1–4)',
  },
  'unit6-turtle-commander': {
    title: 'Turtle Commander',
    skill: 'Thinking ahead',
    desc: 'Plan the route first, then give the turtle arrow commands so it eats every carrot!',
  },
  'unit7-spell-commander': {
    title: 'Command Wizard',
    skill: 'Spell battle',
    desc: 'Arrange spells in the order shown above each monster and cast with mouse or keyboard — learn the magic of sequence and repetition.',
  },
  'unit10-classifier-captain': {
    title: 'Sorting Captain',
    skill: 'Observe & classify',
    desc: 'Things are falling from the sky! Look at their features and drag them into the right basket — a first taste of data classification.',
  },
  'unit15-computational-thinking': {
    title: 'Computational Thinking Camp',
    skill: 'Computational thinking',
    desc: 'Four stages for first graders — decomposition, patterns, abstraction and algorithms — practiced step by step through playful levels.',
  },
  'unit16-dino-typing': {
    title: 'Dino Typing Run',
    skill: 'Typing levels',
    desc: 'Ride a dinosaur in a side-scrolling run and type the right letters to leap over obstacles!',
  },
  'unit17-pet-treasure-coding': {
    title: 'Little Coder: Pet Treasure Hunt',
    skill: 'Computational thinking',
    desc: 'Guide a pet with step-by-step commands to find treasure — breaking down steps and spotting patterns, where computational thinking begins.',
  },
  'unit18-magic-paint': {
    title: 'Magic Paint House',
    skill: 'Digital art',
    desc: 'Pick a theme card and draw with rainbow brushes and stamps, then press the magic button to bring your picture to life! (with Zhuyin)',
  },
  'unit24-color-cauldron': {
    title: 'Color Cauldron',
    skill: 'Color mixing',
    desc: 'Drag red, yellow and blue paint into the magic pot to brew the color each customer wants. Add all three and a mud monster appears! (with Zhuyin)',
  },
  'unit25-line-train': {
    title: 'Line Train',
    skill: 'Line drawing',
    desc: 'Trace the dotted lines — straight, wavy, zigzag — to lay track, and the little train rides along the line you drew! (with Zhuyin)',
  },
  'unit28-sparkle-fireworks': {
    title: 'Sparkle Fireworks',
    skill: 'Free creation',
    desc: 'Firework, glitter, neon and bubble brushes — then put on a fireworks show! Free play, no scores. (Grades 1–4)',
  },
  'unit20-sock-matching': {
    title: 'Crazy Sock Match',
    skill: 'Computational thinking',
    desc: 'Connect matching socks with lines! Spot the patterns to pair them up and train logic along the way.',
  },
  'unit22-xmas-workshop': {
    title: 'Christmas Workshop Rescue',
    skill: 'Holiday special',
    desc: 'Fix the workshop computers across four levels, plus card drawing, gift catching, memory cards, tree decorating and snowmen! (with Zhuyin)',
  },

  // ── 中年級 ──
  'unit26-mirror-workshop': {
    title: 'Mirror Workshop',
    skill: 'Symmetry art',
    desc: 'Draw on the left and the magic mirror draws the right! Play with left-right, top-bottom, kaleidoscope and snowflake symmetry.',
  },
  'unit27-paint-mission': {
    title: 'Paint Mission Bureau',
    skill: 'Computer drawing',
    desc: 'Recreate the target picture with lines, rectangles, the fill bucket and copy-paste — fewer steps earn more stars!',
  },
  'unit1-typing-adventure': {
    title: 'Chinese Typing Quest',
    skill: 'Zhuyin typing',
    desc: 'Type Zhuyin to battle monsters! Longer combos score higher, and finishing earns a hero certificate.',
  },
  'unit11-space-typing-pro': {
    title: 'Space Typing Strike',
    skill: 'Timed English typing',
    desc: 'Pick 30 seconds to 20 minutes and type to blast aliens! Difficulty builds from letters to sentences — beat your WPM.',
  },
  'unit12-space-typing-zh': {
    title: 'Chinese Space Typing Strike',
    skill: 'Timed Chinese typing',
    desc: 'Type Chinese with Zhuyin input! Choose a time and go, from single words to short sentences, for both speed and volume.',
  },
  'unit13-forest-typing-defense': {
    title: 'Laser Forest Defense',
    skill: 'Neon typing',
    desc: 'Protect the animals of the neon forest! Switch between Zhuyin and English modes in a kid-friendly laser shooter.',
  },
  'unit14-magic-word-bullet': {
    title: 'Magic Word Bullets',
    skill: 'Magic English typing',
    desc: 'Defend the magic castle by typing English words to shoot down monsters, with 10- or 2-minute modes — RPG training for third graders.',
  },

  // ── 小常識島 ──
  'smart-pet-house': {
    title: 'Pet House',
    skill: 'Start here',
    desc: 'Adopt a cloud bunny, keyboard turtle, screen cat or light-bulb chick, name it, dress it up, and track progress through 6 levels. (with Zhuyin)',
  },
  'unit29-pet-computer': {
    title: 'Pet’s New Computer',
    skill: 'Meet the computer',
    desc: 'Help your pet find the monitor, keyboard and mouse on the desk and learn what each device does. (Grades 1–2, with Zhuyin)',
  },
  'unit30-pet-schedule': {
    title: 'Pet’s Daily Routine',
    skill: 'Healthy use',
    desc: 'Good posture, tired eyes, tablets before bed — help your pet plan a healthy day. (Grades 1–2, with Zhuyin)',
  },
  'unit8-desktop-organizer': {
    title: 'Pet Room Tidy-Up',
    skill: 'File management',
    desc: 'Drag homework, music and pictures into the right folders — read the icon, don’t be fooled by the file name! (Grades 1–4, with Zhuyin)',
  },
  'unit31-pet-message': {
    title: 'Pet Gets a Strange Message',
    skill: 'Online safety',
    desc: 'A stranger asks for photos, a phishing “account suspended” notice, someone teased in a group chat — help your pet reply safely and politely. (Grades 3–4)',
  },
  'unit32-pet-ai-homework': {
    title: 'Pet’s AI Homework',
    skill: 'Ethics & AI',
    desc: 'What AI can help with, how AI makes mistakes, and staying safe when chatting with AI: be honest, verify, protect yourself. (Grades 3–4)',
  },
  'unit9-net-detective': {
    title: 'Pet Police Academy',
    skill: 'Safety judgment',
    desc: 'Read scenario cards and decide whether each is safe or risky — pass all 5 levels to become a Net Police officer! (Grades 3–4)',
  },

  // ── 雙人對戰 ──
  'unit23-typing-duel': {
    title: 'Typing Arena',
    skill: 'Live duel',
    desc: 'English or Zhuyin typing — every correct word lands a punch on your opponent! Passages come from topics across school subjects, and the result shows how much you improved.',
  },
};

/** 區塊名稱（units.ts 解析出的 grade 字串）→ 英文 */
export const GRADES_EN: Record<string, string> = {
  // key 一律加引號：全形冒號不是合法的識別字字元（2026-12-02 沒加引號整站 dev 爆掉）
  '一年級': 'Grade 1',
  '中年級': 'Grades 3–4',
  '滑鼠島：海島尋寶地圖': 'Mouse Island: Treasure Map',
  '小常識島：數位寵物養成': 'Know-How Island: Digital Pet',
  '雙人對戰': 'Two-Player Duel',
  '資訊大富翁': 'Info Board Game',
  '未分類': 'Other',
};
