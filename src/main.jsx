import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { supabase } from './supabase.js';

const categoryWords = {
  '動物': [['ライオン','🦁'],['ゾウ','🐘'],['ペンギン','🐧'],['ウサギ','🐇'],['キツネ','🦊'],['イルカ','🐬'],['カンガルー','🦘'],['フクロウ','🦉']],
  '食べ物': [['りんご','🍎'],['パン','🥖'],['サラダ','🥗'],['いちご','🍓'],['寿司','🍣'],['カレー','🍛'],['チーズ','🧀'],['アイス','🍨']],
  '映画': [['ハリー・ポッター','🎬'],['千と千尋','🌸'],['スターウォーズ','🚀'],['アナ雪','❄️'],['トイ・ストーリー','🧸'],['ライオンキング','🦁'],['ファインディング・ニモ','🐟'],['バック・トゥ・ザ・フューチャー','⏰']],
  '乗りもの': [['電車','🚃'],['飛行機','✈️'],['バス','🚌'],['自転車','🚲'],['船','⛵'],['タクシー','🚕'],['救急車','🚑'],['ロケット','🚀']],
  '赤系': [['いちご','🍓'],['りんご','🍎'],['バラ','🌹'],['トマト','🍅'],['サンタ','🎅'],['バス','🚌'],['チューリップ','🌷'],['ザクロ','🟥']],
  '青系': [['空','🌌'],['海','🌊'],['ブルーベリー','🫐'],['青い鳥','🐦'],['氷','🧊'],['ジーンズ','👖'],['サファイア','💎'],['雨雲','🌧️']],
  'スポーツ': [['サッカー','⚽'],['野球','⚾'],['水泳','🏊'],['テニス','🎾'],['バスケ','🏀'],['陸上','🏃'],['柔道','🥋'],['スケート','⛸️']],
  '音楽': [['ピアノ','🎹'],['バイオリン','🎻'],['ドラム','🥁'],['ギター','🎸'],['サックス','🎷'],['トランペット','🎺'],['フルート','🪈'],['ヘッドホン','🎧']],
  '職業': [['医者','🩺'],['先生','📚'],['パティシエ','🧁'],['消防士','🧯'],['警察官','👮'],['パイロット','🧑‍✈️'],['農家','🧑‍🌾'],['建築家','🏗️']],
  '自然': [['山','⛰️'],['森','🌲'],['川','🏞️'],['火山','🌋'],['花','🌸'],['太陽','☀️'],['月','🌙'],['虹','🌈']],
  '楽器以外の音': [['鐘','🔔'],['雷','⚡'],['拍手','👏'],['ドアベル','🔔'],['風鈴','🎐'],['くしゃみ','🤧'],['足音','👣'],['拍子木','🪵']],
  '場所': [['学校','🏫'],['病院','🏥'],['図書館','📚'],['駅','🚉'],['公園','🌳'],['海辺','🏖️'],['動物園','🦓'],['博物館','🏛️']],
  '文房具': [['鉛筆','✏️'],['消しゴム','🧼'],['定規','📏'],['ノート','📓'],['はさみ','✂️'],['のり','🧴'],['えんぴつけずり','✂️'],['コンパス','🧭']],
  '季節': [['桜','🌸'],['水着','👙'],['紅葉','🍁'],['雪だるま','⛄'],['虫取り','🦋'],['花火','🎆'],['落ち葉','🍂'],['新芽','🌱']],
  '感情': [['うれしい','😊'],['かなしい','😢'],['怒り','😠'],['びっくり','😲'],['こわい','😨'],['安心','😌'],['えんりょ','🙂'],['ときめき','🥰']],
};

const palette = ['#b8ddcf','#ffd8a8','#c9c5ee','#f3bbb2','#b8d5ea','#cfd5b7','#f2d39b','#e2c4a8','#bed8c8','#d9c7eb'];
const chapterThemes = [
  ['動物','食べ物','映画','自然','場所','感情'],
  ['乗りもの','場所','スポーツ','動物','季節','自然'],
  ['スポーツ','音楽','職業','文房具','場所','感情'],
  ['赤系','青系','自然','季節','映画','食べ物'],
  ['文房具','職業','場所','スポーツ','音楽','感情'],
  ['楽器以外の音','音楽','自然','季節','感情','場所'],
];

const bottomTabs = [
  { id: 'home', label: 'ホーム', icon: '⌂' },
  { id: 'puzzles', label: 'パズル一覧', icon: '🧩' },
  { id: 'progress', label: '進捗', icon: '📈' },
  { id: 'profile', label: 'プロフィール', icon: '▣' },
];

const crosswordWordBank = [
  ['さくら', '春に咲き、花見でも親しまれる木。'],
  ['ひまわり', '夏に大きな黄色い花を咲かせる植物。'],
  ['たんぽぽ', '綿毛を飛ばして種を広げる春の花。'],
  ['あさがお', '夏の朝に花が開く、つる性の植物。'],
  ['すみれ', '道ばたにも咲く、紫色の小さな花。'],
  ['こすもす', '秋に風に揺れる、細い茎の花。'],
  ['さかな', '水の中を泳ぎ、えらで呼吸する生き物。'],
  ['らくだ', 'こぶを持ち、砂漠を歩く動物。'],
  ['きつね', 'ふさふさの尾を持つ、昔話にも登場する動物。'],
  ['ふくろう', '夜に活動し、大きな目を持つ鳥。'],
  ['うさぎ', '長い耳と後ろ足が特徴の動物。'],
  ['たぬき', '丸いおなかで知られる、夜行性の動物。'],
  ['くじら', '海に暮らす、世界最大級の哺乳類。'],
  ['いるか', 'ジャンプが得意な、賢い海の哺乳類。'],
  ['かめ', '硬い甲羅に体を守られている生き物。'],
  ['りんご', '赤や緑の皮を持つ、甘酸っぱい果物。'],
  ['みかん', '冬によく食べる、皮をむきやすい柑橘類。'],
  ['ばなな', '黄色い皮をむいて食べる、南国の果物。'],
  ['ぶどう', '小さな実が房になって実る果物。'],
  ['すいか', '夏に食べる、緑のしま模様の大きな果物。'],
  ['いちご', '赤くて甘い、つぶつぶの種が表面にある果物。'],
  ['れもん', '強い酸味と黄色い皮が特徴の柑橘類。'],
  ['もも', 'やわらかい果肉と甘い香りのある果物。'],
  ['やま', '地面が高く盛り上がった地形。'],
  ['かわ', '山から海へ水が流れていく道。'],
  ['うみ', '地球の表面を広くおおう塩水の水域。'],
  ['そら', '見上げると広がる、雲や星のある場所。'],
  ['くも', '空に浮かび、水滴や氷の粒でできているもの。'],
  ['ゆき', '冬に空から降る、白く冷たい結晶。'],
  ['にじ', '雨上がりの空に七色に見える光の帯。'],
  ['たいよう', '昼に地上を照らし、熱と光を届ける星。'],
  ['つき', '夜空に見え、満ち欠けする地球の衛星。'],
  ['ねこ', 'ひげと肉球があり、ニャーと鳴く動物。'],
  ['いぬ', '人と長く暮らし、ワンと鳴く動物。'],
  ['くるま', '道路を走り、人や荷物を運ぶ乗り物。'],
  ['でんしゃ', '線路の上を走り、多くの人を運ぶ乗り物。'],
  ['ひこうき', '翼で空を飛び、遠くの町へ人を運ぶ乗り物。'],
  ['ふね', '水に浮かび、人や荷物を運ぶ乗り物。'],
  ['じてんしゃ', 'ペダルをこいで進む、二つの車輪の乗り物。'],
  ['まくら', '寝るときに頭をのせるもの。'],
  ['つくえ', '勉強や仕事をするときに使う家具。'],
  ['いす', '人が腰掛けるための家具。'],
  ['かさ', '雨や日差しをよけるために差す道具。'],
  ['とけい', '時刻を知るために使う道具。'],
  ['めがね', '目の見え方を助ける、レンズのついた道具。'],
  ['かばん', '本や持ち物を入れて運ぶもの。'],
  ['えんぴつ', '芯で紙に文字や絵を書く文房具。'],
  ['けしごむ', '鉛筆で書いた文字を消す文房具。'],
  ['あたま', '顔や脳があり、体のいちばん上にある部分。'],
  ['こころ', '気持ちや思いを表すときに使う言葉。'],
  ['ゆび', '手や足の先にある、細長く動かせる部分。'],
  ['ひざ', '太ももとすねの間にある関節。'],
  ['しんぶん', '毎日のニュースを紙面で伝える読み物。'],
  ['てがみ', '相手に気持ちや用件を伝える文章。'],
  ['ほん', '紙のページを綴じて、物語や知識を読めるもの。'],
  ['ちず', '場所や道の位置を描いたもの。'],
  ['てんき', '晴れや雨など、空の様子を表す言葉。'],
  ['ほし', '夜空に光って見える天体。'],
  ['あした', '今日の次の日。'],
  ['なみだ', '悲しいときや、うれしいときに目から出るもの。'],
  ['だるま', '願いを込めて片目を入れる、赤い置物。'],
  ['ごまめ', '小魚を甘辛く煮た、おせち料理。田作り。'],
  ['めあて', '目指すもの、目的。'],
  ['まご', '子どもの子ども。'],
  ['くるみ', 'かたい殻に包まれた、木の実。'],
  ['かえる', '水辺にすみ、成長すると陸でも暮らす両生類。'],
  ['とんぼ', '細長い体と四枚の羽を持つ昆虫。'],
  ['ほたる', '夜におなかを光らせる昆虫。'],
  ['かぶと', '武士が戦いで頭を守るためにかぶったもの。'],
  ['おにぎり', 'ご飯を三角や丸に握って作る食べ物。'],
  ['おまつり', '地域の人が集まり、出店や行事を楽しむ催し。'],
  ['ふうせん', '空気やガスを入れてふくらませる遊び道具。'],
  ['かがみ', '自分の姿を映して見る道具。'],
  ['おんがく', '歌や楽器の音を組み合わせて楽しむもの。'],
  ['でんわ', '離れた相手と声で話すための道具。'],
];
const memorySymbolBank = ['🐱','🌸','🚂','🍎','🐬','⭐','🦊','🍀','⚽','🎈','🐸','🍇','🚀','🌙','🐧','🎹','🍰','🦋','🌻','🐢','🎨','🍉','🛶','💎'];

function createSeededRandom(seed) {
  let value = (seed + 1) * 2654435761 >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function shuffleWithRandom(items, random) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function generateCrosswordAttempt(stageIndex, attempt = 0) {
  const random = createSeededRandom(stageIndex + 8103 + attempt * 104729);
  const size = 17;
  const center = Math.floor(size / 2);
  const targetEntries = 5 + Math.floor(stageIndex / 35);
  const maximumLength = Math.min(8, 4 + Math.floor(stageIndex / 60));
  const words = crosswordWordBank
    .filter(([answer]) => answer.length >= 3 && answer.length <= maximumLength)
    .map(([answer, clue]) => ({ answer, clue }));
  const shuffledWords = shuffleWithRandom(words, random);
  const firstWord = shuffledWords.shift();
  const firstColumn = center - Math.floor(firstWord.answer.length / 2);
  const entries = [{
    id: 'crossword-word-0',
    direction: 'across',
    row: center,
    column: firstColumn,
    answer: firstWord.answer,
    clue: firstWord.clue,
  }];
  const occupied = new Map();
  const occupyEntry = (entry) => {
    entry.cells = [...entry.answer].map((character, offset) => {
      const row = entry.row + (entry.direction === 'down' ? offset : 0);
      const column = entry.column + (entry.direction === 'across' ? offset : 0);
      const key = `${row}-${column}`;
      const cell = occupied.get(key) || { character, directions: new Set() };
      cell.directions.add(entry.direction);
      occupied.set(key, cell);
      return [row, column];
    });
  };
  occupyEntry(entries[0]);

  let remainingWords = shuffledWords;
  while (entries.length < targetEntries && remainingWords.length) {
    let placementMade = false;
    for (let candidateIndex = 0; candidateIndex < remainingWords.length; candidateIndex += 1) {
      const candidate = remainingWords[candidateIndex];
      const acrossCount = entries.filter((entry) => entry.direction === 'across').length;
      const downCount = entries.length - acrossCount;
      const directions = acrossCount <= downCount ? ['across', 'down'] : ['down', 'across'];
      let placement = null;
      for (const direction of directions) {
        const perpendicular = direction === 'across' ? 'down' : 'across';
        const crosses = entries.filter((entry) => entry.direction === perpendicular)
          .flatMap((entry) => entry.cells.map(([row, column], offset) => ({ row, column, character: entry.answer[offset] })));
        const matches = [];
        for (const cross of crosses) {
          [...candidate.answer].forEach((character, offset) => {
            if (character === cross.character) matches.push({ cross, offset });
          });
        }
        for (const { cross, offset } of shuffleWithRandom(matches, random)) {
          const row = cross.row - (direction === 'down' ? offset : 0);
          const column = cross.column - (direction === 'across' ? offset : 0);
          const cells = [...candidate.answer].map((character, cellOffset) => ({
            row: row + (direction === 'down' ? cellOffset : 0),
            column: column + (direction === 'across' ? cellOffset : 0),
            character,
          }));
          if (cells.some(({ row: cellRow, column: cellColumn }) => cellRow < 0 || cellRow >= size || cellColumn < 0 || cellColumn >= size)) continue;
          let intersectionCount = 0;
          let valid = true;
          for (const cell of cells) {
            const existing = occupied.get(`${cell.row}-${cell.column}`);
            if (existing) {
              if (existing.character !== cell.character || existing.directions.has(direction)) {
                valid = false;
                break;
              }
              intersectionCount += 1;
            } else if (direction === 'across'
              ? occupied.has(`${cell.row - 1}-${cell.column}`) || occupied.has(`${cell.row + 1}-${cell.column}`)
              : occupied.has(`${cell.row}-${cell.column - 1}`) || occupied.has(`${cell.row}-${cell.column + 1}`)) {
              valid = false;
              break;
            }
          }
          const before = direction === 'across' ? `${row}-${column - 1}` : `${row - 1}-${column}`;
          const after = direction === 'across'
            ? `${row}-${column + candidate.answer.length}`
            : `${row + candidate.answer.length}-${column}`;
          if (!valid || !intersectionCount || occupied.has(before) || occupied.has(after)) continue;
          placement = {
            id: `crossword-word-${entries.length}`,
            direction,
            row,
            column,
            answer: candidate.answer,
            clue: candidate.clue,
          };
          break;
        }
        if (placement) break;
      }
      if (placement) {
        entries.push(placement);
        occupyEntry(placement);
        remainingWords = remainingWords.filter((_, index) => index !== candidateIndex);
        placementMade = true;
        break;
      }
    }
    if (!placementMade) break;
  }

  const minRow = Math.min(...entries.flatMap((entry) => entry.cells.map(([row]) => row)));
  const maxRow = Math.max(...entries.flatMap((entry) => entry.cells.map(([row]) => row)));
  const minColumn = Math.min(...entries.flatMap((entry) => entry.cells.map(([, column]) => column)));
  const maxColumn = Math.max(...entries.flatMap((entry) => entry.cells.map(([, column]) => column)));
  const normalizedEntries = entries.map((entry) => {
    const row = entry.row - minRow;
    const column = entry.column - minColumn;
    const cells = entry.cells.map(([cellRow, cellColumn]) => [cellRow - minRow, cellColumn - minColumn]);
    return { ...entry, row, column, cells };
  });
  const numberedStarts = new Map();
  let number = 1;
  for (let row = 0; row <= maxRow - minRow; row += 1) {
    for (let column = 0; column <= maxColumn - minColumn; column += 1) {
      if (normalizedEntries.some((entry) => entry.row === row && entry.column === column)) {
        numberedStarts.set(`${row}-${column}`, number++);
      }
    }
  }
  const clues = normalizedEntries.map((entry) => ({
    ...entry,
    label: `${entry.direction === 'across' ? 'ヨコ' : 'タテ'} ${numberedStarts.get(`${entry.row}-${entry.column}`)}`,
  }));
  return {
    rows: maxRow - minRow + 1,
    columns: maxColumn - minColumn + 1,
    clues,
    cellKeys: new Set(clues.flatMap((entry) => entry.cells.map(([row, column]) => `${row}-${column}`))),
  };
}

function generateCrossword(stageIndex) {
  const targetEntries = 5 + Math.floor(stageIndex / 35);
  let bestPuzzle = null;
  for (let attempt = 0; attempt < 24; attempt += 1) {
    const puzzle = generateCrosswordAttempt(stageIndex, attempt);
    if (!bestPuzzle || puzzle.clues.length > bestPuzzle.clues.length) bestPuzzle = puzzle;
    if (bestPuzzle.clues.length >= targetEntries) break;
  }
  return bestPuzzle;
}

function puzzleDifficulty(stageIndex) {
  if (stageIndex < 40) return '初級';
  if (stageIndex < 150) return '中級';
  if (stageIndex < 350) return '上級';
  return '超難関';
}

function memoryPairCount(stageIndex) {
  return Math.min(5 + Math.floor(stageIndex / 25), 20);
}

const puzzleProgressFields = [
  ['word_stage', 'puzzleStage'],
  ['word_unlocked_stage', 'unlockedPuzzleStage'],
  ['crossword_stage', 'crosswordStage'],
  ['crossword_unlocked_stage', 'crosswordUnlockedStage'],
  ['memory_stage', 'memoryStage'],
  ['memory_unlocked_stage', 'memoryUnlockedStage'],
];

function savedStage(key) {
  return Math.min(499, Math.max(0, Math.floor(Number(localStorage.getItem(key)) || 0)));
}

const puzzleStages = Array.from({ length: 500 }, (_, index) => {
  const number = index + 1;
  const theme = chapterThemes[index % chapterThemes.length];
  const categoryCount = number <= 30 ? 3 : number <= 100 ? 4 : number <= 220 ? 5 : 6;
  const categoryNames = Array.from({ length: categoryCount }, (_, offset) => theme[(index + offset) % theme.length]);
  const categories = categoryNames.map((name, offset) => ({ name, color: palette[(index + offset) % palette.length] }));
  const cardCount = number <= 25 ? 14 : number <= 100 ? 14 + Math.floor((number - 25) / 25) : number <= 250 ? 17 + Math.floor((number - 100) / 75) : 18;
  const cappedCardCount = Math.min(cardCount, 18);

  const cards = [];
  for (let offset = 0; offset < cappedCardCount; offset += 1) {
    const category = categoryNames[offset % categoryNames.length];
    const pool = categoryWords[category];
    const wordIndex = (Math.floor(offset / categoryNames.length) + index * 3) % pool.length;
    cards.push({
      id: number * 1000 + offset + 1,
      word: pool[wordIndex][0],
      category,
      emoji: pool[wordIndex][1],
    });
  }

  const chapter = Math.ceil(number / 50);
  const titles = ['はじめの散歩','街を発見','仲間との冒険','音と光','記憶の森','チャレンジ広場','星空の旅','名人への道','伝説の挑戦','究極の試練'];
  return {
    title: `${titles[(chapter - 1) % titles.length]} ${String(((number - 1) % 50) + 1).padStart(2, '0')}`,
    unlockDays: 0,
    categories,
    cards,
  };
});

function createGame(cards) {
  const shuffled = [...cards].sort(() => Math.random() - 0.5);
  const tableau = Array.from({ length: 4 }, () => []);
  let cursor = 0;

  tableau.forEach((column, columnIndex) => {
    for (let row = 0; row <= columnIndex && cursor < shuffled.length; row += 1) {
      column.push({ ...shuffled[cursor], faceUp: row === columnIndex });
      cursor += 1;
    }
  });

  return { tableau, stock: shuffled.slice(cursor), waste: [], placed: [] };
}

function App() {
  const [screen, setScreen] = useState(() => {
    if (supabase) return 'loading';
    return localStorage.getItem('displayName') ? 'home' : 'nameSetup';
  });
  const [chapterIndex, setChapterIndex] = useState(() => Math.floor(Math.min(Number(localStorage.getItem('puzzleStage') || 0), 499) / 50));
  const [days, setDays] = useState(() => Number(localStorage.getItem('smokeFreeDays') || 3));
  const [answeredToday, setAnsweredToday] = useState(() => localStorage.getItem('answeredToday') === new Date().toDateString());
  const [smokeFreeToday, setSmokeFreeToday] = useState(() => {
    if (localStorage.getItem('answeredToday') !== new Date().toDateString()) return null;
    const saved = localStorage.getItem('smokeFreeToday');
    return saved === null ? null : saved === 'true';
  });
  const [displayName, setDisplayName] = useState(() => localStorage.getItem('displayName') || '');
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authMode, setAuthMode] = useState('signup');
  const [authMessage, setAuthMessage] = useState('');
  const [nameSaving, setNameSaving] = useState(false);
  const [nameSaveError, setNameSaveError] = useState('');
  const [profileLoadError, setProfileLoadError] = useState('');
  const [progressSaveError, setProgressSaveError] = useState('');
  const [dailySaving, setDailySaving] = useState(false);
  const [dailyRecordError, setDailyRecordError] = useState('');
  const [crosswordStageIndex, setCrosswordStageIndex] = useState(() => Math.min(Number(localStorage.getItem('crosswordStage') || 0), 499));
  const [crosswordUnlockedStage, setCrosswordUnlockedStage] = useState(() => Math.min(Number(localStorage.getItem('crosswordUnlockedStage') || 0), 499));
  const [crosswordPuzzle, setCrosswordPuzzle] = useState(() => generateCrossword(Math.min(Number(localStorage.getItem('crosswordStage') || 0), 499)));
  const [crosswordAnswers, setCrosswordAnswers] = useState({});
  const [activeCrosswordClue, setActiveCrosswordClue] = useState(() => generateCrossword(Math.min(Number(localStorage.getItem('crosswordStage') || 0), 499)).clues.find((clue) => clue.direction === 'across')?.id || '');
  const [crosswordChecked, setCrosswordChecked] = useState(false);
  const crosswordCellRefs = useRef(new Map());
  const [memoryStageIndex, setMemoryStageIndex] = useState(() => Math.min(Number(localStorage.getItem('memoryStage') || 0), 499));
  const [memoryUnlockedStage, setMemoryUnlockedStage] = useState(() => Math.min(Number(localStorage.getItem('memoryUnlockedStage') || 0), 499));
  const [memorySymbolsForStage, setMemorySymbolsForStage] = useState(() => memorySymbolBank.slice(0, memoryPairCount(Math.min(Number(localStorage.getItem('memoryStage') || 0), 499))));
  const [memoryCards, setMemoryCards] = useState([]);
  const [memoryOpen, setMemoryOpen] = useState([]);
  const [memoryMatched, setMemoryMatched] = useState([]);
  const [memoryMoves, setMemoryMoves] = useState(0);
  const [memoryBusy, setMemoryBusy] = useState(false);
  const memoryTimeoutRef = useRef(null);
  const [checkOpen, setCheckOpen] = useState(false);
  const [stageIndex, setStageIndex] = useState(() => {
    const saved = Math.min(Number(localStorage.getItem('puzzleStage') || 0), 499);
    const unlocked = Math.min(Number(localStorage.getItem('unlockedPuzzleStage') || 0), 499);
    return Math.min(saved, unlocked);
  });
  const [unlockedStage, setUnlockedStage] = useState(() => Math.min(Number(localStorage.getItem('unlockedPuzzleStage') || 0), 499));
  const [game, setGame] = useState(() => {
    const saved = Math.min(Number(localStorage.getItem('puzzleStage') || 0), 499);
    const unlocked = Math.min(Number(localStorage.getItem('unlockedPuzzleStage') || 0), 499);
    return createGame(puzzleStages[Math.min(saved, unlocked)].cards);
  });
  const [selected, setSelected] = useState(null);
  const [hint, setHint] = useState(false);
  const [history, setHistory] = useState([]);
  const [shareOpen, setShareOpen] = useState(false);
  const [friends, setFriends] = useState([]);
  const [profileId, setProfileId] = useState(null);
  const progressWriteQueueRef = useRef(Promise.resolve());
  const [sessionId, setSessionId] = useState(null);
  const [moves, setMoves] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [wrongCardId, setWrongCardId] = useState(null);
  const [gameSaveError, setGameSaveError] = useState('');
  const completedSavedRef = useRef(false);
  const sessionIdRef = useRef(null);
  const movingCardIdsRef = useRef(new Set());
  const homeMapRef = useRef(null);
  const homeCurrentStageRef = useRef(null);

  const currentPuzzle = puzzleStages[stageIndex];
  const categories = currentPuzzle.categories;
  const cards = currentPuzzle.cards;

  const stages = [
    { title: '最初の一歩', icon: '🌱', unlocked: true },
    { title: '習慣づくり', icon: '🌿', unlocked: days >= 3 },
    { title: '自信の芽生え', icon: '🌳', unlocked: days >= 7 },
  ];

  const complete = game.placed.length === cards.length;

  async function syncPuzzleProgress(userId) {
    const fields = puzzleProgressFields.map(([field]) => field).join(', ');
    const { data, error } = await supabase
      .from('puzzle_progress')
      .select(fields)
      .eq('profile_id', userId)
      .maybeSingle();
    if (error) throw error;

    const local = Object.fromEntries(puzzleProgressFields.map(([, key]) => [key, savedStage(key)]));
    const remote = data || {};
    const pairs = [
      ['puzzleStage', 'unlockedPuzzleStage', 'word_stage', 'word_unlocked_stage'],
      ['crosswordStage', 'crosswordUnlockedStage', 'crossword_stage', 'crossword_unlocked_stage'],
      ['memoryStage', 'memoryUnlockedStage', 'memory_stage', 'memory_unlocked_stage'],
    ];
    for (const [stageKey, unlockedKey, stageField, unlockedField] of pairs) {
      const unlocked = Math.max(local[unlockedKey], Math.min(499, Math.max(0, Number(remote[unlockedField]) || 0)));
      const stage = Math.min(unlocked, Math.max(local[stageKey], Math.min(499, Math.max(0, Number(remote[stageField]) || 0))));
      local[stageKey] = stage;
      local[unlockedKey] = unlocked;
    }

    for (const [field, key] of puzzleProgressFields) localStorage.setItem(key, String(local[key]));
    setStageIndex(local.puzzleStage);
    setUnlockedStage(local.unlockedPuzzleStage);
    setChapterIndex(Math.floor(local.puzzleStage / 50));
    setGame(createGame(puzzleStages[local.puzzleStage].cards));
    setCrosswordStageIndex(local.crosswordStage);
    setCrosswordUnlockedStage(local.crosswordUnlockedStage);
    setCrosswordPuzzle(generateCrossword(local.crosswordStage));
    setMemoryStageIndex(local.memoryStage);
    setMemoryUnlockedStage(local.memoryUnlockedStage);
    setMemorySymbolsForStage(memorySymbolBank.slice(0, memoryPairCount(local.memoryStage)));

    const { error: saveError } = await supabase.from('puzzle_progress').upsert({
      profile_id: userId,
      word_stage: local.puzzleStage,
      word_unlocked_stage: local.unlockedPuzzleStage,
      crossword_stage: local.crosswordStage,
      crossword_unlocked_stage: local.crosswordUnlockedStage,
      memory_stage: local.memoryStage,
      memory_unlocked_stage: local.memoryUnlockedStage,
    }, { onConflict: 'profile_id' });
    if (saveError) throw saveError;
    setProgressSaveError('');
  }

  function queuePuzzleProgressSave(userId = profileId) {
    if (!supabase || !userId) return;
    progressWriteQueueRef.current = progressWriteQueueRef.current
      .then(async () => {
        const values = Object.fromEntries(puzzleProgressFields.map(([field, key]) => [field, savedStage(key)]));
        const { error } = await supabase.from('puzzle_progress').upsert({
          profile_id: userId,
          word_stage: values.puzzleStage,
          word_unlocked_stage: values.unlockedPuzzleStage,
          crossword_stage: values.crosswordStage,
          crossword_unlocked_stage: values.crosswordUnlockedStage,
          memory_stage: values.memoryStage,
          memory_unlocked_stage: values.memoryUnlockedStage,
        }, { onConflict: 'profile_id' });
        if (error) throw error;
        setProgressSaveError('');
      })
      .catch((error) => {
        console.error('パズルの進捗を同期できませんでした:', error.message);
        setProgressSaveError('進捗をアカウントに保存できませんでした。通信を確認してください。');
      });
  }

  useEffect(() => {
    if (!complete) return;
    const nextUnlocked = Math.min(499, Math.max(unlockedStage, stageIndex + 1));
    setUnlockedStage(nextUnlocked);
    setChapterIndex(Math.floor(nextUnlocked / 50));
    localStorage.setItem('unlockedPuzzleStage', String(nextUnlocked));
    queuePuzzleProgressSave();
    setScreen('result');
  }, [complete, stageIndex, unlockedStage]);

  useEffect(() => {
    if (screen !== 'home' || !homeMapRef.current || !homeCurrentStageRef.current) return;
    const timeout = window.setTimeout(() => {
      const map = homeMapRef.current;
      const current = homeCurrentStageRef.current;
      if (!map || !current) return;
      const navigation = document.querySelector('.bottom-nav');
      const mapBounds = map.getBoundingClientRect();
      const currentBounds = current.getBoundingClientRect();
      const navigationTop = navigation?.getBoundingClientRect().top ?? window.innerHeight;
      const visibleHeight = Math.max(0, Math.min(map.clientHeight, navigationTop - mapBounds.top - 12));
      const targetTop = Math.max(0, Math.min(
        visibleHeight * 0.72,
        visibleHeight - currentBounds.height - 4,
      ));
      map.scrollTop += currentBounds.top - mapBounds.top - targetTop;
    }, 420);
    return () => window.clearTimeout(timeout);
  }, [screen, chapterIndex, unlockedStage]);

  useEffect(() => {
    if (screen !== 'play' || complete) return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [screen, complete, stageIndex]);

  useEffect(() => {
    if (!complete || !supabase || !profileId || completedSavedRef.current) return;
    completedSavedRef.current = true;

    supabase.from('puzzle_progress').upsert({
      profile_id: profileId,
      stage: stageIndex + 1,
      cleared_cards: cards.length,
      total_clears: 1,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'profile_id' });

    supabase.from('user_badges').upsert({
      profile_id: profileId,
      badge_code: 'first_puzzle',
    }, { onConflict: 'profile_id,badge_code' });

    supabase.from('app_events').insert({
      profile_id: profileId,
      event_type: 'puzzle_completed',
      event_data: { stage: stageIndex + 1, cards: cards.length, moves, mistakes, hintsUsed, seconds },
    });

    if (sessionId) {
      supabase.from('puzzle_sessions').update({
        completed: true,
        moves,
        hints_used: hintsUsed,
        elapsed_seconds: seconds,
        completed_at: new Date().toISOString(),
      }).eq('id', sessionId);
    }
  }, [complete, profileId, sessionId, stageIndex, cards.length, moves, mistakes, hintsUsed, seconds]);

  useEffect(() => {
    localStorage.setItem('smokeFreeDays', String(days));
  }, [days]);

  useEffect(() => () => {
    if (memoryTimeoutRef.current) window.clearTimeout(memoryTimeoutRef.current);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setDisplayName(localStorage.getItem('displayName') || 'ゲスト');
      setScreen('home');
      return;
    }

    async function initializeProfile() {
      try {
        const { data: authData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        const user = authData.session?.user;

        if (!user) {
          setScreen('nameSetup');
          return;
        }
        setProfileId(user.id);
        await syncPuzzleProgress(user.id);

        let { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('display_name, smoke_free_days')
          .eq('id', user.id)
          .maybeSingle();

        if (profileError) throw profileError;
        if (!profile) {
          const { error } = await supabase.from('profiles').upsert({
            id: user.id,
            display_name: user.user_metadata?.display_name || 'あなた',
            smoke_free_days: days,
          }, { onConflict: 'id', ignoreDuplicates: true });
          if (error) throw error;

          ({ data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('display_name, smoke_free_days')
            .eq('id', user.id)
            .single());
          if (profileError) throw profileError;
        }

        setDays(profile.smoke_free_days);
        const savedName = profile.display_name?.trim() || '';
        if (savedName && !['あなた', 'ユーザー'].includes(savedName)) {
          setDisplayName(savedName);
          setNameInput(savedName);
          localStorage.setItem('displayName', savedName);
          setScreen('home');
        } else {
          setNameInput('');
          setAuthMode(user.is_anonymous ? 'signup' : 'profile');
          setScreen('nameSetup');
        }

        const todayDate = new Date();
        const today = `${todayDate.getFullYear()}-${String(todayDate.getMonth() + 1).padStart(2, '0')}-${String(todayDate.getDate()).padStart(2, '0')}`;
        const { data: check, error: checkError } = await supabase
          .from('daily_checks')
          .select('smoke_free')
          .eq('profile_id', user.id)
          .eq('checked_at', today)
          .maybeSingle();
        if (checkError) {
          console.error('今日の記録を取得できませんでした:', checkError.message);
        } else if (check) {
          setAnsweredToday(check.smoke_free);
          setSmokeFreeToday(check.smoke_free);
          localStorage.setItem('answeredToday', new Date().toDateString());
          localStorage.setItem('smokeFreeToday', String(check.smoke_free));
        }
      } catch (error) {
        console.error('プロフィールの初期化に失敗しました:', error.message);
        setProfileLoadError('ログイン情報を読み込めませんでした。通信を確認して、もう一度お試しください。');
        setScreen('profileError');
      }
    }

    initializeProfile();

    const channel = supabase
      .channel('profile-progress')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => loadFriends())
      .subscribe();

    async function loadFriends() {
      const { data } = await supabase
        .from('profiles')
        .select('id, display_name, smoke_free_days')
        .order('smoke_free_days', { ascending: false })
        .limit(20);
      setFriends(data || []);
    }

    loadFriends();
    return () => supabase.removeChannel(channel);
  }, []);

  async function saveDisplayName(event) {
    event.preventDefault();
    const name = nameInput.trim();
    if (authMode !== 'login' && (!name || name.length > 16)) {
      setNameSaveError('名前は1〜16文字で入力してください。');
      return;
    }
    if (!supabase) {
      setNameSaveError('認証サービスに接続できません。設定を確認してください。');
      return;
    }
    if (authMode !== 'profile' && passwordInput.length < 8) {
      setNameSaveError('パスワードは8文字以上で入力してください。');
      return;
    }
    if (authMode !== 'profile' && !emailInput.trim()) {
      setNameSaveError('メールアドレスを入力してください。');
      return;
    }

    setNameSaving(true);
    setNameSaveError('');
    setAuthMessage('');
    try {
      let userId = profileId;
      const { data: authData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const currentUser = authData.session?.user;

      if (authMode === 'login') {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: emailInput.trim(),
          password: passwordInput,
        });
        if (error) throw error;
        if (!data.user) throw new Error('ログインユーザーを取得できませんでした。');
        userId = data.user.id;
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('display_name, smoke_free_days')
          .eq('id', userId)
          .maybeSingle();
        if (profileError) throw profileError;
        if (profile?.smoke_free_days !== undefined) setDays(profile.smoke_free_days);
        const loginName = profile?.display_name?.trim() || data.user.user_metadata?.display_name?.trim() || '';
        if (loginName && !['あなた', 'ユーザー'].includes(loginName)) {
          setProfileId(userId);
          await syncPuzzleProgress(userId);
          localStorage.setItem('displayName', loginName);
          setDisplayName(loginName);
          setPasswordInput('');
          setAuthMessage('');
          setScreen('home');
        } else {
          setProfileId(userId);
          setNameInput(loginName);
          setAuthMode('profile');
        }
        return;
      } else if (authMode === 'signup' && currentUser?.is_anonymous) {
        const { data, error } = await supabase.auth.updateUser({
          email: emailInput.trim(),
          password: passwordInput,
          data: { display_name: name },
        });
        if (error) throw error;
        if (!data.user) throw new Error('アカウントを作成できませんでした。');
        userId = data.user.id;
        if (data.user.email !== emailInput.trim()) {
          setAuthMessage('確認メールを送信しました。メールを確認してから再度ログインしてください。');
          setAuthMode('login');
          setNameInput('');
          setPasswordInput('');
          return;
        }
      } else if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: emailInput.trim(),
          password: passwordInput,
          options: {
            data: { display_name: name },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        if (!data.user) throw new Error('アカウントを作成できませんでした。');
        userId = data.user.id;
        if (!data.session) {
          setAuthMessage('確認メールを送信しました。メールのリンクから確認後、「ログインはこちら」からログインしてください。');
          setAuthMode('login');
          setNameInput('');
          setPasswordInput('');
          return;
        }
      }

      if (!userId) throw new Error('ログイン情報がまだ準備できていません。');
      const { error: profileError } = await supabase.from('profiles').upsert({
        id: userId,
        display_name: name,
      }, { onConflict: 'id' });
      if (profileError) throw profileError;

      setProfileId(userId);
      await syncPuzzleProgress(userId);
      localStorage.setItem('displayName', name);
      setDisplayName(name);
      setPasswordInput('');
      setAuthMessage('');
      setScreen('home');
    } catch (error) {
      console.error('アカウントを保存できませんでした:', error.message);
      setNameSaveError(error.message || 'アカウントを保存できませんでした。入力内容と通信を確認してください。');
    } finally {
      setNameSaving(false);
    }
  }

  function changeAuthMode(mode) {
    setAuthMode(mode);
    setNameSaveError('');
    setAuthMessage('');
    if (mode === 'login') setNameInput('');
    if (mode === 'signup') setNameInput('');
  }

  async function answerDaily(smokeFree) {
    if (answeredToday || dailySaving) return;

    const today = new Date();
    const localDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    setDailySaving(true);
    setDailyRecordError('');
    try {
      if (supabase) {
        if (!profileId) throw new Error('ログイン状態を確認できません。ページを再読み込みしてください。');
        const { error } = await supabase.from('daily_checks').upsert({
          profile_id: profileId,
          checked_at: localDate,
          smoke_free: smokeFree,
        }, { onConflict: 'profile_id,checked_at' });
        if (error) throw error;

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('smoke_free_days')
          .eq('id', profileId)
          .single();
        if (profileError) throw profileError;
        setDays(profile.smoke_free_days);
      } else if (smokeFree) {
        setDays((value) => value + 1);
      }

      localStorage.setItem('answeredToday', new Date().toDateString());
      localStorage.setItem('smokeFreeToday', String(smokeFree));
      setSmokeFreeToday(smokeFree);
      setAnsweredToday(true);
      setCheckOpen(false);
    } catch (error) {
      console.error('禁煙記録を保存できませんでした:', error.message);
      setDailyRecordError('記録を保存できませんでした。通信を確認して、もう一度お試しください。');
    } finally {
      setDailySaving(false);
    }
  }

  function placeCard(category, draggedSelection = null) {
    const moveSelection = draggedSelection || selected;
    if (!moveSelection) return;
    if (movingCardIdsRef.current.has(moveSelection.card.id)) return;
    movingCardIdsRef.current.add(moveSelection.card.id);
    window.setTimeout(() => movingCardIdsRef.current.delete(moveSelection.card.id), 400);

    const moveNumber = moves + 1;
    setMoves(moveNumber);
    const correct = moveSelection.card.category === category;
    setSelected(null);

    if (correct) {
      setHistory((value) => [...value, game]);
      setGame((current) => {
        const next = {
          ...current,
          tableau: current.tableau.map((column) => [...column]),
          waste: [...current.waste],
          placed: [...current.placed, moveSelection.card],
        };

        if (moveSelection.source === 'waste') {
          next.waste.pop();
        } else {
          const column = next.tableau[moveSelection.source];
          column.pop();
          if (column.length) column[column.length - 1] = { ...column[column.length - 1], faceUp: true };
        }
        return next;
      });
      setHint(false);
    } else {
      setMistakes((value) => value + 1);
      setWrongCardId(moveSelection.card.id);
      window.setTimeout(() => setWrongCardId(null), 450);
      setHint(true);
    }

    if (supabase && profileId) {
      void savePuzzleMove(moveSelection.card.id, category, correct, moveNumber);
    }
  }

  async function savePuzzleMove(cardId, category, correct, moveNumber) {
    try {
      let activeSessionId = sessionIdRef.current;
      if (!activeSessionId) {
        const { data, error } = await supabase.from('puzzle_sessions').insert({
          profile_id: profileId,
          stage: stageIndex + 1,
          moves: 0,
          hints_used: hintsUsed,
        }).select('id').single();
        if (error) throw error;
        activeSessionId = data.id;
        sessionIdRef.current = activeSessionId;
        setSessionId(activeSessionId);
      }

      const { error } = await supabase.from('puzzle_moves').insert({
        session_id: activeSessionId,
        card_id: cardId,
        selected_category: category,
        correct,
        move_number: moveNumber,
      });
      if (error) throw error;
      setGameSaveError('');
    } catch (error) {
      console.error('パズルの記録を保存できませんでした:', error.message);
      setGameSaveError('プレイは続けられますが、記録を保存できませんでした。通信を確認してください。');
    }
  }

  function undo() {
    const previous = history.at(-1);
    if (!previous) return;
    setGame(previous);
    setHistory((value) => value.slice(0, -1));
    setSelected(null);
  }

  function drawStock() {
    if (!game.stock.length && !game.waste.length) return;
    setHistory((value) => [...value, game]);
    setGame((current) => {
      if (current.stock.length) {
        const stock = [...current.stock];
        const card = stock.pop();
        return { ...current, stock, waste: [...current.waste, card] };
      }
      if (current.waste.length) {
        return { ...current, stock: [...current.waste].reverse(), waste: [] };
      }
      return current;
    });
    setSelected(null);
    setMoves((value) => value + 1);
  }

  function startStage(index) {
    if (index > unlockedStage) return;
    completedSavedRef.current = false;
    localStorage.setItem('puzzleStage', String(index));
    setChapterIndex(Math.floor(index / 50));
    setStageIndex(index);
    setSessionId(null);
    sessionIdRef.current = null;
    queuePuzzleProgressSave();
    setGameSaveError('');
    setGame(createGame(puzzleStages[index].cards));
    setSelected(null);
    setHint(false);
    setHistory([]);
    setMoves(0);
    setMistakes(0);
    setHintsUsed(0);
    setSeconds(0);
    setScreen('play');
  }

  function resetPuzzle() {
    startStage(stageIndex);
  }

  function openStageSelect() {
    setChapterIndex(Math.floor(stageIndex / 50));
    setScreen('stages');
  }

  function openTab(tab) {
    if (tab === 'home') {
      setScreen('home');
      return;
    }
    setScreen(tab);
  }

  function startCrossword() {
    setScreen('crosswordStages');
  }

  function startCrosswordStage(index) {
    if (index > crosswordUnlockedStage || index < 0 || index >= 500) return;
    const puzzle = generateCrossword(index);
    setCrosswordStageIndex(index);
    setCrosswordPuzzle(puzzle);
    localStorage.setItem('crosswordStage', String(index));
    queuePuzzleProgressSave();
    setCrosswordAnswers({});
    setCrosswordChecked(false);
    setActiveCrosswordClue(puzzle.clues.find((clue) => clue.direction === 'across')?.id || puzzle.clues[0]?.id || '');
    setScreen('crossword');
  }

  function startMemory() {
    setScreen('memoryStages');
  }

  function startMemoryStage(index) {
    if (index > memoryUnlockedStage || index < 0 || index >= 500) return;
    if (memoryTimeoutRef.current) window.clearTimeout(memoryTimeoutRef.current);
    const pairCount = memoryPairCount(index);
    const symbols = Array.from({ length: memorySymbolBank.length }, (_, offset) => memorySymbolBank[(offset + index * 7) % memorySymbolBank.length]).slice(0, pairCount);
    const cards = [...symbols, ...symbols].map((symbol, cardIndex) => ({ id: cardIndex, symbol }));
    for (let cardIndex = cards.length - 1; cardIndex > 0; cardIndex -= 1) {
      const swapIndex = Math.floor(Math.random() * (cardIndex + 1));
      [cards[cardIndex], cards[swapIndex]] = [cards[swapIndex], cards[cardIndex]];
    }
    setMemoryStageIndex(index);
    setMemorySymbolsForStage(symbols);
    localStorage.setItem('memoryStage', String(index));
    queuePuzzleProgressSave();
    setMemoryCards(cards);
    setMemoryOpen([]);
    setMemoryMatched([]);
    setMemoryMoves(0);
    setMemoryBusy(false);
    setScreen('memory');
  }

  function flipMemoryCard(card) {
    if (memoryBusy || memoryOpen.includes(card.id) || memoryMatched.includes(card.symbol)) return;
    if (!memoryOpen.length) {
      setMemoryOpen([card.id]);
      return;
    }

    const firstCard = memoryCards.find((item) => item.id === memoryOpen[0]);
    setMemoryOpen((open) => [...open, card.id]);
    setMemoryMoves((movesCount) => movesCount + 1);
    if (firstCard?.symbol === card.symbol) {
      setMemoryMatched((matched) => [...matched, card.symbol]);
      if (memoryMatched.length + 1 === memorySymbolsForStage.length && memoryStageIndex < 499) {
        const nextUnlocked = Math.max(memoryUnlockedStage, memoryStageIndex + 1);
        setMemoryUnlockedStage(nextUnlocked);
        localStorage.setItem('memoryUnlockedStage', String(nextUnlocked));
        queuePuzzleProgressSave();
      }
      setMemoryOpen([]);
      return;
    }

    setMemoryBusy(true);
    memoryTimeoutRef.current = window.setTimeout(() => {
      setMemoryOpen([]);
      setMemoryBusy(false);
      memoryTimeoutRef.current = null;
    }, 750);
  }

  function checkCrossword() {
    setCrosswordChecked(true);
    const complete = crosswordPuzzle.clues.every((clue) => clue.cells.every(
      ([row, column], index) => crosswordAnswers[`${row}-${column}`] === clue.answer[index],
    ));
    if (complete && crosswordStageIndex < 499) {
      const nextUnlocked = Math.max(crosswordUnlockedStage, crosswordStageIndex + 1);
      setCrosswordUnlockedStage(nextUnlocked);
      localStorage.setItem('crosswordUnlockedStage', String(nextUnlocked));
      queuePuzzleProgressSave();
    }
  }

  function updateCrosswordCell(row, column, value) {
    const cellKey = `${row}-${column}`;
    const character = Array.from(value).at(-1) || '';
    setCrosswordAnswers((answers) => ({ ...answers, [cellKey]: character }));
    setCrosswordChecked(false);

    if (character) {
      const activeEntry = crosswordPuzzle.clues.find((entry) => entry.id === activeCrosswordClue);
      const currentIndex = activeEntry?.cells.findIndex(([cellRow, cellColumn]) => cellRow === row && cellColumn === column) ?? -1;
      const nextCell = currentIndex >= 0 ? activeEntry.cells[currentIndex + 1] : null;
      if (nextCell) {
        window.requestAnimationFrame(() => crosswordCellRefs.current.get(`${nextCell[0]}-${nextCell[1]}`)?.focus());
      }
    }
  }

  function navigateCrosswordCell(event, row, column) {
    const activeEntry = crosswordPuzzle.clues.find((entry) => entry.id === activeCrosswordClue);
    if (!activeEntry) return;
    const cellIndex = activeEntry.cells.findIndex(([cellRow, cellColumn]) => cellRow === row && cellColumn === column);
    if (cellIndex < 0) return;

    if (event.key === 'Backspace' && !crosswordAnswers[`${row}-${column}`] && cellIndex > 0) {
      event.preventDefault();
      const previousCell = activeEntry.cells[cellIndex - 1];
      crosswordCellRefs.current.get(`${previousCell[0]}-${previousCell[1]}`)?.focus();
      return;
    }

    const direction = event.key === 'ArrowRight' || event.key === 'ArrowLeft'
      ? 'across'
      : event.key === 'ArrowDown' || event.key === 'ArrowUp'
        ? 'down'
        : null;
    if (!direction) return;

    event.preventDefault();
    const target = direction === activeEntry.direction
      ? activeEntry.cells[cellIndex + (event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1)]
      : [row + (event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0), column + (event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0)];
    if (!target || !crosswordPuzzle.cellKeys.has(`${target[0]}-${target[1]}`)) return;
    crosswordCellRefs.current.get(`${target[0]}-${target[1]}`)?.focus();
  }

  function focusCrosswordClue(clue) {
    setActiveCrosswordClue(clue.id);
    const firstEmptyCell = clue.cells.find(([row, column]) => !crosswordAnswers[`${row}-${column}`]);
    const targetCell = firstEmptyCell || clue.cells[0];
    window.requestAnimationFrame(() => crosswordCellRefs.current.get(`${targetCell[0]}-${targetCell[1]}`)?.focus());
  }

  function useHint() {
    setHintsUsed((value) => value + 1);
    setHint(true);
  }

  function selectCard(card, source) {
    setSelected({ card, source });
    setHint(false);
  }

  const availableCards = [
    ...game.tableau.flatMap((column, index) => {
      const topCard = column.at(-1);
      return topCard?.faceUp ? [{ card: topCard, source: index }] : [];
    }),
    ...(game.waste.length ? [{ card: game.waste.at(-1), source: 'waste' }] : []),
  ];

  return (
    <main className="app-shell">
      {!['loading', 'nameSetup', 'profileError'].includes(screen) && (
        <header className="topbar">
          <button className="brand" onClick={() => setScreen('home')} aria-label="ホームへ">
            <span className="brand-mark">✦</span><span>パズルクエスト</span>
          </button>
          <button className="avatar" aria-label="プロフィール">{displayName.slice(0, 1) || '？'}</button>
        </header>
      )}

      <div className={`scene scene-${screen}`} key={screen}>
        {screen === 'loading' && (
          <section className="onboarding-screen" role="status">
            <span className="onboarding-mark">🌱</span>
            <p className="eyebrow">SMOKE-FREE ADVENTURE</p>
            <h1>冒険の準備中</h1>
            <p>ログイン情報を確認しています。</p>
          </section>
        )}

        {screen === 'nameSetup' && (
          <section className="onboarding-screen">
            <span className="onboarding-mark">🌱</span>
            <p className="eyebrow">{authMode === 'login' ? 'WELCOME BACK' : 'WELCOME TO YOUR ADVENTURE'}</p>
            <h1>{authMode === 'login' ? 'ログイン' : authMode === 'profile' ? '名前を設定' : '冒険者登録'}</h1>
            <p>
              {authMode === 'login'
                ? '登録したメールアドレスとパスワードを入力してください。'
                : authMode === 'profile'
                  ? 'ゲーム内で表示する名前を設定してください。'
                  : '名前・メールアドレス・パスワードを登録して冒険を始めましょう。'}
            </p>
            <form className="name-setup-form" onSubmit={saveDisplayName}>
              {authMode !== 'profile' && (
                <>
                  {authMode === 'signup' && (
                    <>
                      <label htmlFor="player-name">プレイヤー名</label>
                      <input
                        id="player-name"
                        type="text"
                        value={nameInput}
                        onChange={(event) => setNameInput(event.target.value)}
                        placeholder="例：ゆう"
                        maxLength={16}
                        autoComplete="nickname"
                        autoFocus
                        required
                      />
                      <small>1〜16文字で入力できます</small>
                    </>
                  )}
                  <label htmlFor="player-email">メールアドレス</label>
                  <input
                    id="player-email"
                    type="email"
                    value={emailInput}
                    onChange={(event) => setEmailInput(event.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                  />
                </>
              )}
              {authMode === 'profile' && (
                <>
                  <label htmlFor="player-name">プレイヤー名</label>
                  <input
                    id="player-name"
                    type="text"
                    value={nameInput}
                    onChange={(event) => setNameInput(event.target.value)}
                    placeholder="例：ゆう"
                    maxLength={16}
                    autoComplete="nickname"
                    autoFocus
                    required
                  />
                  <small>1〜16文字で入力できます</small>
                </>
              )}
              {authMode !== 'profile' && (
                <>
                  <label htmlFor="player-password">パスワード</label>
                  <input
                    id="player-password"
                    type="password"
                    value={passwordInput}
                    onChange={(event) => setPasswordInput(event.target.value)}
                    placeholder={authMode === 'login' ? 'パスワード' : '8文字以上'}
                    autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                    minLength={8}
                    required
                  />
                  {authMode === 'signup' && <small>8文字以上で設定してください</small>}
                </>
              )}
              {authMessage && <p className="auth-message" role="status">{authMessage}</p>}
              {nameSaveError && <p className="name-save-error" role="alert">{nameSaveError}</p>}
              <button className="primary-cta" type="submit" disabled={nameSaving}>
                {nameSaving
                  ? '処理中…'
                  : authMode === 'login'
                    ? 'ログインする'
                    : authMode === 'profile'
                      ? '名前を保存する'
                      : '登録して冒険を始める'} <span>→</span>
              </button>
              {authMode !== 'profile' && (
                <button className="auth-mode-switch" type="button" onClick={() => changeAuthMode(authMode === 'signup' ? 'login' : 'signup')}>
                  {authMode === 'signup' ? 'すでにアカウントをお持ちの方はこちら' : '初めての方はこちらから新規登録'}
                </button>
              )}
            </form>
          </section>
        )}

        {screen === 'profileError' && (
          <section className="onboarding-screen" role="alert">
            <span className="onboarding-mark">⚠️</span>
            <p className="eyebrow">CONNECTION ERROR</p>
            <h1>ログインできませんでした</h1>
            <p>{profileLoadError}</p>
            <button className="primary-cta" onClick={() => window.location.reload()}>もう一度試す <span>↻</span></button>
          </section>
        )}

        {screen === 'home' && (
          <section className="home-screen">
            <div className="adventure-map-header">
              <div>
                <p className="eyebrow">YOUR ADVENTURE</p>
                <h1>冒険の道</h1>
                <p>ステージをクリアして、次の場所へ進もう。</p>
              </div>
              <button className="primary-cta map-continue" onClick={() => startStage(unlockedStage)}>
                つづきから <span>→</span>
              </button>
            </div>
            <div className="map-chapter-bar">
              <div>
                <span>CHAPTER {String(chapterIndex + 1).padStart(2, '0')}</span>
                <b>{puzzleStages[chapterIndex * 50].title.split(' ')[0]}</b>
              </div>
              <small>この章 {Math.min(50, Math.max(0, unlockedStage - chapterIndex * 50))} / 50 クリア</small>
            </div>
            <div className="home-map-scroll" ref={homeMapRef} aria-label="ステージマップ。上へ進むほど先のステージです">
              <span className="map-scenery map-scenery-one" aria-hidden="true">☁️</span>
              <span className="map-scenery map-scenery-two" aria-hidden="true">🌲</span>
              <span className="map-scenery map-scenery-three" aria-hidden="true">⛰️</span>
              <div className="stage-path">
                {[...puzzleStages.slice(chapterIndex * 50, (chapterIndex + 1) * 50)].reverse().map((puzzle, localIndex) => {
                  const index = (chapterIndex + 1) * 50 - 1 - localIndex;
                  const locked = index > unlockedStage;
                  const cleared = index < unlockedStage;
                  const current = index === unlockedStage;
                  const checkpoint = (index + 1) % 10 === 0;
                  return (
                    <button
                      className={`map-stage ${localIndex % 2 ? 'right' : 'left'} ${locked ? 'locked' : ''} ${cleared ? 'cleared' : ''} ${current ? 'current' : ''} ${checkpoint ? 'checkpoint' : ''}`}
                      key={puzzle.title}
                      disabled={locked}
                      onClick={() => startStage(index)}
                      ref={current ? homeCurrentStageRef : null}
                      aria-label={`ステージ ${index + 1}${checkpoint ? ' チェックポイント' : ''}${cleared ? ' クリア済み' : current ? ' 挑戦可能' : ' 未解放'}`}
                    >
                      <span className="map-stage-icon">{locked ? '🔒' : current ? '🧭' : checkpoint ? '🏰' : cleared ? '✓' : '✦'}</span>
                      <span className="map-stage-info">
                        <small>{current ? 'CHALLENGE NOW' : checkpoint ? 'CHECKPOINT' : 'STAGE'}</small>
                        <b>{String(index + 1).padStart(3, '0')}</b>
                        <em>{puzzle.title.split(' ')[0]}</em>
                      </span>
                      {current && <span className="map-player-tag">ここ！</span>}
                      {checkpoint && !current && <span className="map-checkpoint-tag">節目</span>}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="home-dashboard">
              <section className="home-streak">
                <p className="eyebrow">TODAY'S RECORD</p>
                <div className="streak-row"><strong>禁煙 {days}<small>日目</small></strong><span>🌿</span></div>
                <button className="record-link" onClick={() => { setDailyRecordError(''); setCheckOpen(true); }}>
                  {answeredToday ? '✓ 今日の記録を確認' : '今日の禁煙を記録する'} <span>→</span>
                </button>
              </section>
            </div>
          </section>
        )}

        {screen === 'puzzles' && (
          <section className="menu-screen puzzle-list-screen">
            <div className="section-title">
              <p className="eyebrow">CHOOSE A PUZZLE</p>
              <h1>パズル一覧</h1>
              <p>好きなパズルを選んで遊ぼう。</p>
            </div>
            <div className="puzzle-choice-list">
              <button className="puzzle-choice" onClick={openStageSelect}>
                <span className="puzzle-choice-icon word-puzzle-icon">🃏</span>
                <span className="puzzle-choice-copy"><small>WORD SOLITAIRE</small><b>ことばソリティア</b><em>カードをカテゴリーに分けるパズル</em></span>
                <span className="puzzle-choice-arrow">›</span>
              </button>
              <button className="puzzle-choice" onClick={startCrossword}>
                <span className="puzzle-choice-icon crossword-puzzle-icon">📝</span>
                <span className="puzzle-choice-copy"><small>MINI CROSSWORD · 500 STAGES</small><b>ミニクロスワード</b><em>ヒントを読んで、交差する言葉を完成させよう · {crosswordUnlockedStage + 1} / 500 面解放</em></span>
                <span className="puzzle-choice-arrow">›</span>
              </button>
              <button className="puzzle-choice" onClick={startMemory}>
                <span className="puzzle-choice-icon memory-puzzle-icon">🧠</span>
                <span className="puzzle-choice-copy"><small>MEMORY MATCH · 500 STAGES</small><b>神経衰弱</b><em>カードをめくって同じ絵柄のペアを揃えよう · {memoryUnlockedStage + 1} / 500 面解放</em></span>
                <span className="puzzle-choice-arrow">›</span>
              </button>
            </div>
          </section>
        )}

        {['crosswordStages', 'memoryStages'].includes(screen) && (() => {
          const isCrossword = screen === 'crosswordStages';
          const unlocked = isCrossword ? crosswordUnlockedStage : memoryUnlockedStage;
          const current = isCrossword ? crosswordStageIndex : memoryStageIndex;
          const title = isCrossword ? 'ミニクロスワード' : '神経衰弱';
          const onSelect = isCrossword ? startCrosswordStage : startMemoryStage;
          return (
            <section className="standalone-puzzle-screen">
              <button className="back-link" onClick={() => setScreen('puzzles')}>← パズル一覧</button>
              <div className="section-title">
                <p className="eyebrow">500 STAGES</p>
                <h1>{title}のステージ</h1>
                <p>クリアすると次のステージが解放されます。難易度は少しずつ上がります。</p>
              </div>
              <div className="puzzle-stage-summary">
                <b>{unlocked + 1} / 500 面 解放</b>
                <span>現在の難易度：{puzzleDifficulty(current)}</span>
              </div>
              <div className="puzzle-stage-grid" aria-label={`${title}のステージ一覧`}>
                {Array.from({ length: 500 }, (_, index) => (
                  <button
                    className={`puzzle-stage-tile ${index === current ? 'current' : ''} ${index < unlocked ? 'cleared' : ''}`}
                    key={index}
                    disabled={index > unlocked}
                    onClick={() => onSelect(index)}
                    aria-label={`ステージ ${index + 1}${index > unlocked ? ' ロック中' : ''}`}
                  >
                    {index > unlocked ? '🔒' : index < unlocked ? '✓' : index === current ? '▶' : ''} {index + 1}
                  </button>
                ))}
              </div>
            </section>
          );
        })()}

        {screen === 'crossword' && (
          <section className="standalone-puzzle-screen">
            <button className="back-link" onClick={() => setScreen('crosswordStages')}>← ステージ一覧</button>
            <div className="section-title">
              <p className="eyebrow">MINI CROSSWORD · STAGE {crosswordStageIndex + 1}</p>
              <h1>ミニクロスワード <span className="puzzle-level-badge">{puzzleDifficulty(crosswordStageIndex)}</span></h1>
              <p>ヒントを読んで、交差する言葉を完成させよう。問題はステージごとに変わります。</p>
            </div>
            <div className="crossword-layout">
              <div
                className="crossword-board"
                role="group"
                aria-label="クロスワード盤面"
                style={{ gridTemplateRows: `repeat(${crosswordPuzzle.rows}, minmax(0, 1fr))`, aspectRatio: `${crosswordPuzzle.columns} / ${crosswordPuzzle.rows}` }}
              >
                {Array.from({ length: crosswordPuzzle.rows }, (_, row) => (
                  <div className="crossword-row" key={row} style={{ gridTemplateColumns: `repeat(${crosswordPuzzle.columns}, minmax(0, 1fr))` }}>
                    {Array.from({ length: crosswordPuzzle.columns }, (_, column) => {
                      const key = `${row}-${column}`;
                      const cellEntries = crosswordPuzzle.clues.filter((clue) => clue.cells.some(([cellRow, cellColumn]) => cellRow === row && cellColumn === column));
                      const clueNumber = crosswordPuzzle.clues.find((clue) => clue.row === row && clue.column === column)?.label.match(/\d+$/)?.[0];
                      const inActiveClue = cellEntries.some((clue) => clue.id === activeCrosswordClue);
                      const incorrect = crosswordChecked && cellEntries.some((clue) => {
                        const cellIndex = clue.cells.findIndex(([cellRow, cellColumn]) => cellRow === row && cellColumn === column);
                        return cellIndex >= 0 && crosswordAnswers[key] !== clue.answer[cellIndex];
                      });

                      if (!cellEntries.length) return <span className="crossword-block" key={key} aria-hidden="true" />;
                      return (
                        <label className={`crossword-cell ${inActiveClue ? 'active' : ''} ${incorrect ? 'incorrect' : ''}`} key={key}>
                          {clueNumber && <small>{clueNumber}</small>}
                          <input
                            aria-label={`行${row + 1}列${column + 1}`}
                            ref={(element) => {
                              if (element) crosswordCellRefs.current.set(key, element);
                              else crosswordCellRefs.current.delete(key);
                            }}
                            value={crosswordAnswers[key] || ''}
                            onChange={(event) => updateCrosswordCell(row, column, event.target.value)}
                            onFocus={() => {
                              const clue = crosswordPuzzle.clues.find((item) => item.id === activeCrosswordClue && item.cells.some(([r, c]) => r === row && c === column));
                              if (!clue) {
                                const nextClue = cellEntries[0];
                                if (nextClue) setActiveCrosswordClue(nextClue.id);
                              }
                            }}
                            onKeyDown={(event) => navigateCrosswordCell(event, row, column)}
                            maxLength={1}
                            inputMode="text"
                            autoComplete="off"
                          />
                        </label>
                      );
                    })}
                  </div>
                ))}
              </div>
              <div className="crossword-clues">
                {['across', 'down'].map((direction) => (
                  <section className="crossword-clue-group" key={direction}>
                    <h2>{direction === 'across' ? 'ヨコのカギ' : 'タテのカギ'}</h2>
                    {crosswordPuzzle.clues.filter((clue) => clue.direction === direction).map((clue) => (
                      <button
                        className={`crossword-clue ${activeCrosswordClue === clue.id ? 'active' : ''}`}
                        key={clue.id}
                        onClick={() => focusCrosswordClue(clue)}
                      >
                        <b>{clue.label}</b><span>{clue.clue}</span>
                      </button>
                    ))}
                  </section>
                ))}
              </div>
            </div>
            {crosswordChecked && crosswordPuzzle.clues.every((clue) => clue.cells.every(([row, column], index) => crosswordAnswers[`${row}-${column}`] === clue.answer[index])) ? (
              <div className="puzzle-success" role="status">
                <b>🎉 ステージ {crosswordStageIndex + 1} クリア！</b><span>クロスワード完成、おめでとう！</span>
                <button className="secondary-cta" onClick={() => startCrosswordStage(crosswordStageIndex)}>もう一度遊ぶ</button>
                {crosswordStageIndex < 499 && <button className="primary-cta" onClick={() => startCrosswordStage(crosswordStageIndex + 1)}>次のステージへ →</button>}
              </div>
            ) : (
              <>
                {crosswordChecked && <p className="crossword-feedback" role="status">まだ空欄か、違う文字があるみたい。ヒントを見直してみよう。</p>}
                <button className="primary-cta crossword-check" onClick={checkCrossword}>答えをチェック <span>✓</span></button>
              </>
            )}
          </section>
        )}

        {screen === 'memory' && (
          <section className="standalone-puzzle-screen">
            <button className="back-link" onClick={() => setScreen('memoryStages')}>← ステージ一覧</button>
            <div className="section-title">
              <p className="eyebrow">MEMORY MATCH · STAGE {memoryStageIndex + 1}</p>
              <h1>神経衰弱 <span className="puzzle-level-badge">{puzzleDifficulty(memoryStageIndex)}</span></h1>
              <p>同じ絵柄のカードを見つけて、すべてのペアを揃えよう。</p>
            </div>
            <div className="memory-status"><span>手数 <b>{memoryMoves}</b></span><span>ペア <b>{memoryMatched.length} / {memorySymbolsForStage.length}</b></span></div>
            <div className="memory-board" style={{ gridTemplateColumns: `repeat(${memorySymbolsForStage.length > 12 ? 6 : memorySymbolsForStage.length > 8 ? 5 : 4}, minmax(0, 1fr))` }}>
              {memoryCards.map((card) => {
                const revealed = memoryOpen.includes(card.id) || memoryMatched.includes(card.symbol);
                return (
                  <button
                    className={`memory-card ${revealed ? 'revealed' : ''} ${memoryMatched.includes(card.symbol) ? 'matched' : ''}`}
                    key={card.id}
                    onClick={() => flipMemoryCard(card)}
                    aria-label={revealed ? `カード ${card.symbol}` : '伏せたカード'}
                    aria-pressed={revealed}
                    disabled={memoryBusy || memoryMatched.includes(card.symbol)}
                  >
                    <span>{revealed ? card.symbol : '✦'}</span>
                  </button>
                );
              })}
            </div>
            {memoryMatched.length === memorySymbolsForStage.length && (
              <div className="puzzle-success" role="status">
                <b>🎉 ステージ {memoryStageIndex + 1} クリア！</b><span>{memoryMoves}手で全{memorySymbolsForStage.length}ペア発見！</span>
                <button className="secondary-cta" onClick={() => startMemoryStage(memoryStageIndex)}>もう一度遊ぶ</button>
                {memoryStageIndex < 499 && <button className="primary-cta" onClick={() => startMemoryStage(memoryStageIndex + 1)}>次のステージへ →</button>}
              </div>
            )}
          </section>
        )}

        {screen === 'collection' && (
          <section className="menu-screen">
            <div className="section-title">
              <p className="eyebrow">COLLECTION</p>
              <h1>モンスター</h1>
              <p>冒険に登場することばを図鑑でチェックしよう。</p>
            </div>
            <div className="collection-grid">
              {Object.entries(categoryWords).map(([name, words]) => (
                <article className="collection-card" key={name}>
                  <span>{words[0][1]}</span>
                  <div><b>{name}</b><small>{words.length}種類のことば</small></div>
                  <strong>›</strong>
                </article>
              ))}
            </div>
          </section>
        )}

        {screen === 'shop' && (
          <section className="menu-screen menu-empty">
            <span className="menu-feature-icon">🛒</span>
            <p className="eyebrow">ADVENTURE SHOP</p>
            <h1>ショップ</h1>
            <p>冒険を助けるアイテムは、今後のアップデートで追加予定です。</p>
            <button className="secondary-cta" onClick={openStageSelect}>ステージに挑戦する</button>
          </section>
        )}

        {screen === 'gacha' && (
          <section className="menu-screen menu-empty">
            <span className="menu-feature-icon">🎁</span>
            <p className="eyebrow">REWARD DRAW</p>
            <h1>ガチャ</h1>
            <p>ガチャ機能は準備中です。現在、課金やゲーム内通貨の消費はありません。</p>
            <button className="secondary-cta" onClick={openStageSelect}>ステージに挑戦する</button>
          </section>
        )}

        {screen === 'friends' && (
          <section className="menu-screen">
            <div className="section-title">
              <p className="eyebrow">FRIENDS</p>
              <h1>フレンド</h1>
              <p>みんなの禁煙記録を見て、いっしょに続けよう。</p>
            </div>
            <div className="friends-panel">
              {friends.length ? friends.map((friend, index) => (
                <div className="friend" key={friend.id}>
                  <span className={index === 0 ? 'friend-a' : ''}>{(friend.display_name || 'ユ').slice(0, 1)}</span>
                  <div><b>{friend.id === profileId ? displayName : friend.display_name}</b><small>禁煙 {friend.smoke_free_days}日目</small></div>
                  <strong>{index + 1}位</strong>
                </div>
              )) : (
                <div className="friend"><span>{displayName.slice(0, 1) || 'ユ'}</span><div><b>{displayName || 'あなた'}</b><small>禁煙 {days}日目</small></div><strong>1位</strong></div>
              )}
            </div>
            <button className="secondary-cta friends-share" onClick={() => setShareOpen(true)}>進捗を共有する</button>
          </section>
        )}

        {screen === 'profile' && (
          <section className="menu-screen">
            <div className="section-title">
              <p className="eyebrow">PLAYER PROFILE</p>
              <h1>プロフィール</h1>
              <p>あなたの禁煙とパズルの冒険記録。</p>
            </div>
            <div className="profile-card">
              <div className="profile-avatar">{displayName.slice(0, 1) || 'ユ'}</div>
              <div><small>プレイヤー</small><h2>{displayName || 'あなた'}</h2></div>
            </div>
            <div className="profile-stats">
              <div><small>禁煙継続</small><b>{days}<span>日</span></b></div>
              <div><small>挑戦中</small><b>{String(stageIndex + 1).padStart(3, '0')}<span> / 500</span></b></div>
              <div><small>解放済み</small><b>{unlockedStage + 1}<span> ステージ</span></b></div>
            </div>
            <button className="record-link profile-record" onClick={() => { setDailyRecordError(''); setCheckOpen(true); }}>
              {answeredToday ? '✓ 今日の記録を確認' : '今日の禁煙を記録する'} <span>→</span>
            </button>
          </section>
        )}

        {screen === 'progress' && (
          <section className="menu-screen progress-screen">
            <div className="section-title">
              <p className="eyebrow">YOUR PUZZLE JOURNEY</p>
              <h1>パズルの進捗</h1>
              <p>それぞれの冒険の進み具合を確認して、続きから挑戦しよう。</p>
            </div>
            {progressSaveError && <p className="daily-record-error" role="alert">{progressSaveError}</p>}
            <div className="progress-puzzle-list">
              {[
                {
                  id: 'word',
                  icon: '🃏',
                  name: 'ことばソリティア',
                  detail: puzzleStages[unlockedStage].title,
                  unlocked: unlockedStage + 1,
                  stage: unlockedStage,
                  action: () => {
                    setChapterIndex(Math.floor(unlockedStage / 50));
                    setScreen('stages');
                  },
                },
                {
                  id: 'crossword',
                  icon: '📝',
                  name: 'ミニクロスワード',
                  detail: `${puzzleDifficulty(crosswordUnlockedStage)}・${5 + Math.floor(crosswordUnlockedStage / 35)}語から挑戦`,
                  unlocked: crosswordUnlockedStage + 1,
                  stage: crosswordUnlockedStage,
                  action: () => setScreen('crosswordStages'),
                },
                {
                  id: 'memory',
                  icon: '🧠',
                  name: '神経衰弱',
                  detail: `${puzzleDifficulty(memoryUnlockedStage)}・${memoryPairCount(memoryUnlockedStage)}ペアから挑戦`,
                  unlocked: memoryUnlockedStage + 1,
                  stage: memoryUnlockedStage,
                  action: () => setScreen('memoryStages'),
                },
              ].map((puzzle) => (
                <article className="progress-puzzle-card" key={puzzle.id}>
                  <div className={`progress-puzzle-icon ${puzzle.id}-puzzle-icon`}>{puzzle.icon}</div>
                  <div className="progress-puzzle-info">
                    <div className="progress-puzzle-heading">
                      <h2>{puzzle.name}</h2>
                      <b>{puzzle.unlocked} <span>/ 500</span></b>
                    </div>
                    <p>{puzzle.detail}</p>
                    <div
                      className="progress-track"
                      role="progressbar"
                      aria-label={`${puzzle.name}の解放進捗`}
                      aria-valuemin={0}
                      aria-valuemax={500}
                      aria-valuenow={puzzle.unlocked}
                    >
                      <span style={{ width: `${puzzle.unlocked / 5}%` }} />
                    </div>
                    <small>解放済み {puzzle.unlocked} / 500 ステージ</small>
                  </div>
                  <button className="progress-continue" onClick={puzzle.action}>続きへ <span>→</span></button>
                </article>
              ))}
            </div>
          </section>
        )}

        {screen === 'stages' && (
          <section className="stage-select-screen">
            <button className="back-link" onClick={() => setScreen('home')}>← ホームへ戻る</button>
            <div className="section-title">
              <p className="eyebrow">CHOOSE YOUR ADVENTURE</p>
              <h1>ステージ選択</h1>
              <p>クリアしたステージの先へ進もう。次のステージはクリアすると解放されます。</p>
            </div>
            <div className="chapter-list">
              {Array.from({ length: 10 }, (_, index) => (
                <button
                  key={index}
                  className={chapterIndex === index ? 'active' : ''}
                  disabled={index * 50 > unlockedStage}
                  onClick={() => setChapterIndex(index)}
                >
                  {index * 50 > unlockedStage ? '🔒' : `CH.${String(index + 1).padStart(2, '0')}`}
                </button>
              ))}
            </div>
            <div className="chapter-heading"><span>CHAPTER {String(chapterIndex + 1).padStart(2, '0')}</span><b>{puzzleStages[chapterIndex * 50].title.split(' ')[0]}</b><small>{unlockedStage + 1} / 500 解放</small></div>
            <div className="stage-grid">
              {puzzleStages.slice(chapterIndex * 50, (chapterIndex + 1) * 50).map((puzzle, localIndex) => {
                const index = chapterIndex * 50 + localIndex;
                const locked = index > unlockedStage;
                const cleared = index < unlockedStage;
                return (
                  <button
                    className={`stage-tile ${locked ? 'locked' : ''} ${cleared ? 'cleared' : ''} ${index === stageIndex ? 'current' : ''}`}
                    key={puzzle.title}
                    disabled={locked}
                    onClick={() => startStage(index)}
                  >
                    <span>{locked ? '🔒' : cleared ? '✓' : '✦'}</span>
                    <small>STAGE</small>
                    <b>{String(index + 1).padStart(3, '0')}</b>
                    <em>{puzzle.title.split(' ')[0]}</em>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {screen === 'play' && (
        <section className="game-card">
        <div className="game-heading">
          <div><button className="back-link game-back" onClick={openStageSelect}>← ステージ選択</button><p className="eyebrow">STAGE {String(stageIndex + 1).padStart(3, '0')} ・ WORD SOLITAIRE</p><h2>{currentPuzzle.title}</h2></div>
          <div className="game-actions">
            <button onClick={useHint}>ヒント</button>
            <button onClick={undo} disabled={!history.length}>アンドゥ</button>
          </div>
        </div>

        {complete ? (
          <div className="complete"><p>ステージクリア！結果画面へ移動中…</p></div>
        ) : (
          <>
            <div className="stage-nav">
              <button disabled={stageIndex === 0} onClick={() => startStage(stageIndex - 1)}>← 前のステージ</button>
              <label>
                ステージ
                <select value={stageIndex} onChange={(event) => startStage(Number(event.target.value))}>
                  {puzzleStages.map((puzzle, index) => (
                    <option key={puzzle.title} value={index} disabled={index > unlockedStage}>
                      {String(index + 1).padStart(3, '0')} - {puzzle.title}{index > unlockedStage ? ' 🔒' : ''}
                    </option>
                  ))}
                </select>
              </label>
              <button disabled={stageIndex >= unlockedStage} onClick={() => startStage(stageIndex + 1)}>次のステージ →</button>
            </div>
            <div className="game-status">
              <span>手数 <b>{moves}</b></span>
              <span>ミス <b>{mistakes}</b></span>
              <span>タイム <b>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</b></span>
            </div>
            {gameSaveError && <p className="game-save-error" role="status">{gameSaveError}</p>}
            {hint && (
              <div className="hint" onClick={() => setHint(false)}>
                {selected
                  ? `${selected.card.word}は「${selected.card.category}」に置けます`
                  : availableCards.length
                    ? `表向きの「${availableCards[0].card.word}」は「${availableCards[0].card.category}」へ`
                    : '山札をめくって次のカードを出しましょう'}
              </div>
            )}
            <div className="category-grid">
              {categories.map((category) => (
                <button
                  className="category foundation"
                  style={{ '--category': category.color }}
                  aria-label={category.name}
                  key={category.name}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    const dragged = availableCards.find(({ card }) => String(card.id) === event.dataTransfer.getData('text/plain'));
                    if (dragged) placeCard(category.name, dragged);
                  }}
                  onClick={() => placeCard(category.name)}
                >
                  <span>{category.name}<small> {game.placed.filter((card) => card.category === category.name).length}/{cards.filter((card) => card.category === category.name).length}</small></span>
                  <div className="dropzone">
                    {game.placed.filter((card) => card.category === category.name).slice(-2).map((card) => (
                      <span className="placed-card" key={card.id}>{card.emoji} {card.word}</span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
            <div className="solitaire-board">
              <div className="draw-row">
                <button className="stock-pile" onClick={drawStock} aria-label="山札をめくる">
                  {game.stock.length ? <><span>✦</span><small>山札 {game.stock.length}</small></> : <><span>↻</span><small>山札を戻す</small></>}
                </button>
                <div className="waste-pile">
                  <small>めくったカード</small>
                  {game.waste.length ? (
                    <button
                      className={`word-card waste-card ${selected?.card.id === game.waste.at(-1).id ? 'selected' : ''}`}
                      data-category={game.waste.at(-1).category}
                      onClick={() => selectCard(game.waste.at(-1), 'waste')}
                      draggable
                      onDragStart={(event) => event.dataTransfer.setData('text/plain', String(game.waste.at(-1).id))}
                    >
                      <span className="card-emoji">{game.waste.at(-1).emoji}</span>
                      <strong>{game.waste.at(-1).word}</strong>
                    </button>
                  ) : <div className="empty-slot">山札をめくる</div>}
                </div>
                <p className="board-help">山札をめくるか、場の一番上のカードをカテゴリーへ移動</p>
              </div>
              <div className="tableau">
                {game.tableau.map((column, columnIndex) => (
                  <div className="tableau-column" key={columnIndex}>
                    {column.length ? column.map((card, cardIndex) => {
                      const isTop = cardIndex === column.length - 1;
                      const candidate = isTop && card.faceUp;
                      return (
                        <button
                          className={`word-card tableau-card ${card.faceUp ? 'face-up' : 'face-down'} ${selected?.card.id === card.id ? 'selected' : ''} ${wrongCardId === card.id ? 'wrong' : ''}`}
                          key={card.id}
                          data-category={card.category}
                          style={{ '--card-offset': `${cardIndex * 24}px` }}
                          disabled={!candidate}
                          onClick={() => candidate && selectCard(card, columnIndex)}
                          draggable={candidate}
                          onDragStart={(event) => {
                            if (!candidate) return;
                            event.dataTransfer.setData('text/plain', String(card.id));
                          }}
                        >
                          {card.faceUp ? <><span className="card-emoji">{card.emoji}</span><strong>{card.word}</strong></> : <span className="card-back">✕</span>}
                        </button>
                      );
                    }) : <div className="empty-slot">空</div>}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
        </section>
        )}

        {screen === 'result' && (
          <section className="result-screen">
            <div className="result-glow" />
            <div className="result-emblem">✦</div>
            <p className="eyebrow">STAGE {String(stageIndex + 1).padStart(3, '0')} COMPLETE</p>
            <h1>ステージクリア！</h1>
            <p className="result-message">いいひらめき！次の冒険が解放されたよ。</p>
            <div className="result-score">
              <div><small>手数</small><b>{moves}</b></div>
              <div><small>ミス</small><b>{mistakes}</b></div>
              <div><small>タイム</small><b>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</b></div>
            </div>
            <div className="result-actions">
              {stageIndex < puzzleStages.length - 1 && <button className="primary-cta" disabled={stageIndex + 1 > unlockedStage} onClick={() => startStage(stageIndex + 1)}>次のステージへ <span>→</span></button>}
              <button className="secondary-cta" onClick={openStageSelect}>ステージ選択へ</button>
              <button className="text-cta" onClick={() => setScreen('home')}>ホームへ</button>
            </div>
          </section>
        )}
      </div>

      {!['play', 'loading', 'nameSetup', 'profileError'].includes(screen) && (
        <nav className="bottom-nav" aria-label="メインメニュー">
          {bottomTabs.map((tab) => (
            <button
              key={tab.id}
              className={screen === tab.id || (tab.id === 'home' && ['stages', 'result'].includes(screen)) || (tab.id === 'puzzles' && ['crossword', 'memory', 'crosswordStages', 'memoryStages'].includes(screen)) ? 'active' : ''}
              onClick={() => openTab(tab.id)}
              aria-current={screen === tab.id ? 'page' : undefined}
            >
              <span className="bottom-nav-icon" aria-hidden="true">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      )}

      {!['loading', 'nameSetup', 'profileError', 'crossword', 'memory', 'crosswordStages', 'memoryStages', 'progress'].includes(screen) && (
        <button className={`share-fab ${screen === 'home' ? 'share-fab-home' : ''}`} onClick={() => setShareOpen(true)}>共有する</button>
      )}

      {checkOpen && (
        <div className="modal-backdrop" onClick={() => !dailySaving && setCheckOpen(false)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <button className="close" onClick={() => !dailySaving && setCheckOpen(false)} disabled={dailySaving} aria-label="閉じる">×</button>
            <p className="eyebrow">今日の記録</p>
            {answeredToday ? (
              <>
                <h2>今日は記録済みです</h2>
                <p>{smokeFreeToday === null ? '今日の禁煙記録を保存しました。' : smokeFreeToday ? '「禁煙できた」と記録しました。' : '「まだきびしい」と記録しました。'}</p>
                <button className="yes daily-close" onClick={() => setCheckOpen(false)}>閉じる</button>
              </>
            ) : (
              <>
                <h2>今日は禁煙できましたか？</h2>
                <p>「できた」を選ぶと今日の記録に保存されます。</p>
                {dailyRecordError && <p className="daily-record-error" role="alert">{dailyRecordError}</p>}
                <div className="modal-actions" aria-busy={dailySaving}>
                  <button className="yes daily-yes" onClick={() => answerDaily(true)} disabled={dailySaving}>
                    {dailySaving ? '保存中…' : 'できた！'}
                  </button>
                  <button className="daily-no" onClick={() => answerDaily(false)} disabled={dailySaving}>
                    まだきびしい
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {shareOpen && (
        <div className="modal-backdrop" onClick={() => setShareOpen(false)}>
          <div className="modal share-modal" onClick={(event) => event.stopPropagation()}>
            <button className="close" onClick={() => setShareOpen(false)}>×</button>
            <p className="eyebrow">みんなの進捗</p>
            <h2>今日のがんばり</h2>
            {friends.length ? friends.map((friend, index) => (
              <div className="friend" key={friend.id}>
                <span className={index === 0 ? 'friend-a' : ''}>{(friend.display_name || 'ユ').slice(0, 1)}</span>
                <div><b>{friend.id === profileId ? displayName : friend.display_name}</b><small>禁煙 {friend.smoke_free_days}日目</small></div>
                <strong>{friend.smoke_free_days >= 7 ? '3/3' : friend.smoke_free_days >= 3 ? '2/3' : '1/3'}</strong>
              </div>
            )) : (
              <div className="friend"><span>{displayName.slice(0, 1) || 'ユ'}</span><div><b>{displayName || 'あなた'}</b><small>禁煙 {days}日目</small></div><strong>{stages.filter((stage) => stage.unlocked).length}/3</strong></div>
            )}
            <button className="yes share-copy" onClick={() => setShareOpen(false)}>閉じる</button>
          </div>
        </div>
      )}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
