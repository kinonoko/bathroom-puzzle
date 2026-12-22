/* =====================================================================
   1. Web Audio API 純程式音效 + 自訂 BGM 系統
   ===================================================================== */
const SoundManager = {
  ctx: null,
  masterGain: null,
  enabled: true,
  bgmStarted: false,
  bgmAudio: new Audio('sound/BGM.aac'), // 若使用其他檔名或格式，請同步修改這裡

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? 1 : 0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },

  toggle() {
    this.enabled = !this.enabled;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.enabled ? 1 : 0, this.ctx.currentTime, 0.05);
    }
    if (this.bgmAudio) {
      this.bgmAudio.muted = !this.enabled;
    }
    return this.enabled;
  },

  startAmbientBGM() {
    if (this.bgmStarted) return;
    this.bgmStarted = true;
    try {
      this.bgmAudio.loop = true;
      this.bgmAudio.volume = 0.35;
      this.bgmAudio.muted = !this.enabled;
      this.bgmAudio.playbackRate = 1.0;
      this.bgmAudio.play().catch((err) => {
        console.log('BGM 播放失敗原因：', err);
      });
    } catch (e) {}
  },

  setTruthHighBGM(isHigh) {
    try {
      if (this.bgmAudio) {
        this.bgmAudio.playbackRate = isHigh ? 0.85 : 1.0;
      }
    } catch (e) {}
  },

  // 開始遊戲：07:00 電子鬧鐘
  playGameStart() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      [0, 0.25, 0.50].forEach((offset) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1046, now + offset);
        gain.gain.setValueAtTime(0.50, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.20);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.21);
      });
    } catch (e) {}
  },

  // 打字機微音
  playTypeTick() {
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150 + Math.random() * 45, t);
      gain.gain.setValueAtTime(0.50, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.04);
    } catch (e) {}
  },

  // 水滴聲
  playWaterDrip() {
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(980 + Math.random() * 120, t);
      osc.frequency.exponentialRampToValueAtTime(300, t + 0.11);
      gain.gain.setValueAtTime(0.06, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.13);
    } catch (e) {}
  },

  // 死亡衝擊音
  playDeathSound() {
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(130, t);
      osc.frequency.exponentialRampToValueAtTime(22, t + 0.85);
      gain.gain.setValueAtTime(0.28, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.9);

      const bufferSize = this.ctx.sampleRate * 0.25;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.18, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      noise.connect(noiseGain);
      noiseGain.connect(this.masterGain);
      noise.start(t);
    } catch (e) {}
  },

  // 心跳聲
  playHeartbeat() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      [0, 0.22].forEach((offset, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(idx === 0 ? 70 : 58, now + offset);
        osc.frequency.exponentialRampToValueAtTime(32, now + offset + 0.16);
        gain.gain.setValueAtTime(idx === 0 ? 0.22 : 0.15, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.18);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.18);
      });
    } catch (e) {}
  },

  // 甦醒短音
  playAwakenChime() {
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(480, t + 0.45);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.7);
    } catch (e) {}
  },

  // 質變故障雜訊
  playGlitchBurst() {
    if (!this.ctx) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(80, t);
      osc.frequency.setValueAtTime(440, t + 0.06);
      osc.frequency.setValueAtTime(110, t + 0.14);
      osc.frequency.setValueAtTime(620, t + 0.22);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.36);
    } catch (e) {}
  }
};

// 背景隨機滴水音效
setInterval(() => {
  if (GameState.started && !GameState.isDead && !GameState.isEnding) {
    if (Math.random() < 0.35) {
      SoundManager.playWaterDrip();
    }
  }
}, 4500);

/* =====================================================================
   2. 遊戲狀態、物品清單與線索一覽（對齊 PDF (1)）
   ===================================================================== */
const GameState = {
  started: false,
  deaths: 0,
  truth: 0,              // 全域真相值 (0 ~ 7+)
  mutated: false,        // truth >= 5 (超過 70%) 標題質變為「浴逝」
  currentSceneId: 'opening',
  traumaSet: new Set(),  // 已觸發死亡的選項 id
  seenDeaths: new Set(), // 已觸發過的死亡 key
  inventory: {},         // 永久持有的物品與線索
  clues: new Set(),      // 用來判斷條件的線索 key
  isDead: false,
  isEnding: false,
  storyPageIndex: 0,     // 林如安的故事分頁索引
  infiniteLoopLocked: false, // 達成壞結局後鎖定真實重置，直到達成真結局為止

  flags: {
    hasAmulet: false,
    laptopCharged: false,
    deskSafeDone: false,
    roadFileDone: false,
    bathSoundDone: false,
    recordingOpened: false,
    recordingListened: false,
    trashDone: false,
    emptyFridgeDone: false,
    truthFromData: false,
    truthFromHead: false
  }
};

// 物品清單（永久持有）
const ItemData = {
  amulet: {
    name: '物品：平安符',
    desc: '小小的紅色布包上繡著「平安」二字，將它攥在手心，你感到了些許安心。'
  }
};

// 線索一覽
const ClueData = {
  phone_pw: {
    name: '線索：手機密碼',
    desc: '手機突然多出了不知道要輸入什麼的密碼鎖。'
  },
  laptop_world: {
    name: '線索：筆電世界',
    desc: '在被吸進筆電的世界裡時看見了各種企劃書和聊天對話，如果有辦法看清內容的話，或許對調查有幫助？'
  },
  wall_text: {
    name: '線索：牆上文字',
    desc: '在顛倒的視角中，隱約看見牆上的血跡寫著歪曲的「ΣO」字樣。'
  },
  empty_fridge: {
    name: '線索：空冰箱',
    desc: '冰箱裡不尋常的沒有任何東西，再怎麼忙都應該要有一兩樣東西的。'
  },
  mystery_str: {
    name: '線索：神秘字串',
    desc: '筆電的桌面上只剩下一個文字檔案，裡面寫著「fu06xu;3jo4au4a83g412」，是什麼意思呢？'
  },
  bath_clue: {
    name: '線索：浴室',
    desc: '浴室裡隱約有著液體緩緩滴落的聲響，如果更仔細聆聽的話，在錯落的滴答聲中似乎聽見了低頻的嗡鳴聲。'
  },
  exhaust_fan: {
    name: '線索：抽風機',
    desc: '安靜的浴室內規律且不停運轉的低鳴聲，聽起來就像是……抽風機的聲音。'
  },
  painkiller: {
    name: '線索：止痛藥',
    desc: '客廳垃圾桶最上方丟著好幾包止痛藥。看到它們的當下，頭和腸胃猛然襲來一陣劇烈刺痛。'
  },
  phone_rec: {
    name: '線索：手機錄音',
    desc: '手機裡有一條長達43分鐘的錄音，錄音前段是你的聲音。你的聲音逐漸變得氣息不穩，在兩聲沉悶的撞擊聲後徹底沒了聲音，後面42分鐘只有抽風機默默運轉的噪音，以及隱約的、幾乎聽不到的呼吸聲。'
  }
};

function addItem(key) {
  if (ItemData[key] && !GameState.inventory['item_' + key]) {
    GameState.inventory['item_' + key] = ItemData[key];
  }
}

function addClue(key) {
  if (ClueData[key]) {
    GameState.clues.add(key);
    GameState.inventory['clue_' + key] = ClueData[key];
  }
}

/* =====================================================================
   3. 死亡數甦醒過場文本（完全對齊 PDF (2)）
   ===================================================================== */
function getWakeTextByDeaths(d) {
  if (d === 0) {
    return `後腦傳出像是被鈍器重擊的劇痛，視線逐漸聚焦。艱難地舉起冰涼僵硬的手關掉還在鳴響的鬧鐘，看到大大的7:00，整個人立刻嚇得彈起身。\n\n再不出門就要趕不上回家的高鐵了！！！`;
  } else if (d === 1) {
    return `「哈...哈...」你忍不住大喘著粗氣試圖平復呼吸，全身彷彿還定格在方才的可怕遭遇中，止不住的顫抖。\n\n「是惡夢嗎...？」你僥倖地想著。\n\n定睛一看時間依舊定格在 7:00 。不，這肯定有什麼不對勁。`;
  } else if (d === 2) {
    return `死亡的餘韻還纏繞在咽喉，胸腔裡的心跳卻固執地鼓動著，殘酷地將靈魂拽回名為「活著」的深淵。\n\n冰冷的軀幹裡流動著滾燙的血液，你知道自己又重新活過來了。\n\n時間還是熟悉的 7:00 。`;
  } else if (d <= 5) {
    return `意識伴隨著鬧鐘聲回到軀體，不斷重複的死亡讓你瀕臨崩潰。\n\n「為什麼......」你緊抓著胸前，感受著底下有力的節奏一下下敲擊在手中。\n\n就算不得不接受了被困在早晨的現實，你還是沒辦法習慣反覆經歷死亡的折磨。\n\n儘管思想還陷入在一片混亂中，身體卻已早一步下了床，準備繼續探索。`;
  } else if (d <= 10) {
    return `你再次緩緩睜開了眼皮。一樣的時間，一樣的地點。你開始習慣了一再循環的現象。\n\n「我逃得出去嗎？為什麼要逃？」你忍不住開始思考掙扎的意義。「一切只不過是一直在重蹈覆轍而已。」\n\n腦海深處有道聲音在懇求自己不要放棄，繼續堅持。不知為何身體又自主地下了床，機械式地邁開了腳步。`;
  } else if (d <= 15) {
    return `你拖著行屍走肉般的軀殼，身體宛若被絲線操控著，一靜一動都不由自我意識掌控。\n\n這一切的意義是什麼？為什麼要把我困在這裡？`;
  } else if (d <= 20) {
    return `… … … … … … … … … … … …\n\n你無話可說，只是麻木的站立、行走。\n\n快點結束這個遊戲吧。\n\n… … … … … … … … … … … …`;
  } else if (d <= 25) {
    return `… … … … … … … … … … … … … … … … … … … … … … …\n… … … … … … … … … … … … … … … … … … … … … … …\n… … … … … … … … … … … … … … … … … … … … … … …\n… … … … … … … … … … … … … … … … … … … … … … …`;
  } else {
    return `fu/31j6ul4y94b;4ji3n3xk7…\n194wji su3z;4eji4ji3nj04ji3fu.6su3xk7\nb;4ji3y4u.6187…\n1j6ul4y94183ji32k7wj/4dj32; yji4su32k7xk4fm4xk7\n… … …\nsu31j4u/ e9 d042l45k4ek7\n5/4t;6u.6j06g41j4dk3s/6d042l45k4tj04jp6y42k7\nc8 …su3dk35p cp3sk7……\nk4ai6…\n逾昜ｽ邇ｩ蠕鈴幕蠢 ^^`;
  }
}

/* =====================================================================
   4. 所有死亡事件定義（完全對齊 PDF (3)）
   ===================================================================== */
const Deaths = {
  death_pocket: {
    desc: '你慌亂地起身，拿起椅子上掛著的外套翻找著口袋。指尖剛一碰到冰冷的鑰匙，漆黑裡卻突然爆出一股強勁的吸力。指尖在恍惚間便消失無蹤，在你還沒來得及抽手之前，全身在毫秒內被捲入黑暗，徒留一件外套掉落在地...\n\n死因：多啦O夢的異次元口袋。'
  },
  death_void: {
    desc: '你二話不說拿起背包就打開門，外面卻彷彿虛空一般一片漆黑。剛想關上門，身後突然一股推力，將你一把推入萬丈深淵。你在無盡的下墜中逐漸閉上眼，停止呼吸，身體變得冰冷，意識開始出走...\n\n死因：意外墜落門外的虛空。'
  },
  death_floor: {
    desc: '「反正都要來不及了，不如就慢慢準備，到時候再買自由座就好了。」你這麼想著，慢悠悠地下床，卻驚見地面化作無數眼睛，踩在上面還黏膩膩的。剛想邁出腳步就發現動彈不得，身體從腳跟開始緩慢溶解，與地面融合，直到一根髮絲都不留...\n\n死因：和受汙染的地板融為一體。'
  },
  death_no_escape: {
    desc: '你深吸一口氣後，直接奪門而出。身旁一襲黑影竄出，將你禁錮住後鑽入你的嘴裡。等再次睜開眼，映入眼簾的是你手持染血的刀，地面上屍橫遍野，全都是你所愛之人，就連寵物都沒逃過。在刀尖指向自己的心臟時，腦裡傳來低沉的話語…「不 可 以 逃 跑 喔！」\n\n死因：選擇逃離'
  },
  death_data: {
    desc: '你走近筆電，卻發現螢幕還亮著。剛想仔細看畫面上的東西時，螢幕隨之發出一陣強烈的白光，將你吸收進充滿文字的空間，到處都飄著【企劃書】的字樣和聊天對話框。你還未來得及做出反應，這個空間就像關機一樣變成一片漆黑，而你也被黑暗吞噬...\n\n死因：淪為數據碎片。',
    onDeath: () => {
      addClue('laptop_world');
      if (!GameState.flags.truthFromData) {
        GameState.flags.truthFromData = true;
        increaseTruth(1);
      }
    }
  },
  death_head: {
    desc: '你走到餐桌旁，看著桌上一疊的資料和企劃案和見底的咖啡罐。突然一陣天旋地轉，眼前的景象上下倒置並不斷上升，直到傳來一聲撞擊才停下。失去意識的前一秒，你看見牆上扭曲的血痕，而地面上那個沒了頭的身體正倒在一片血泊中...\n\n死因：被未知力量拔去頭顱。',
    onDeath: () => {
      addClue('wall_text');
      if (!GameState.flags.truthFromHead) {
        GameState.flags.truthFromHead = true;
        increaseTruth(1);
      }
    }
  },
  death_soup: {
    desc: '你用湯匙舀了一口蛋花湯起來喝，吞入口的瞬間腹部傳來劇烈灼燒。鍋裡的湯變成了黑紅色的不明液體，上頭還飄著各種人體部位。你想催吐，卻只有血液不斷的噴湧而出，隨著血液一起吐出口腔的還有內臟。沒過多久你的腹部變成了一個洞，而你也倒在地上失去了意識...\n\n死因：誤飲詛咒死水。'
  },
  death_fridge: {
    desc: '剛打開冰箱迎面看見的不是食物，而是一大片的紫色觸手，上面還沾有黏液。你驚恐的關上冰箱門，觸手擋住了縫隙，你被它的怪力推的往後一步，隨後滿是黏液的觸手將你整個人拖入冰箱裡慢慢食用...\n\n死因：被觸手吞噬。'
  },
  death_tangyuan: {
    desc: '你舀起一湯匙，吹了吹還在冒煙的湯圓後一口吞下。軟嫩的湯圓皮在口中爆開，滾燙的花生餡料噴濺在口腔中，被湯圓皮黏住的嘴唇無法張開，口腔黏膜逐漸被侵蝕，喉嚨口被堵住無法呼吸。炙熱的花生餡在身體內狂舞，直到全身都被融化...\n\n死因：被湯圓暗殺。'
  },
  death_wash_face: {
    desc: '你再次捧起了水，對著臉拍過去、搓揉。搓著搓著，你的視線變得模糊，繼續搓著，你開始聞不到空氣中的異味。你停不下來，只是不斷重複洗臉的動作，直到整張臉都被當成污漬洗淨，不見皮肉...\n\n死因：過度清潔。'
  }
};

/* =====================================================================
   5. 所有地點與事件（完全對齊 PDF (4) (5) (6) (7) (8)）
   ===================================================================== */
const Scenes = {
  // 最初開局（死亡數 = 0）
  opening: {
    location: '【 臥室 】',
    time: '07:00',
    text: () => getWakeTextByDeaths(GameState.deaths),
    choices: () => [
      { id: 'open_ticket', label: '尋找高鐵票', action: 'death_pocket', isFatal: true },
      { id: 'open_rush', label: '抓起背包就衝出門', action: 'death_void', isFatal: true },
      { id: 'open_slow', label: '慢慢地做準備', action: 'death_floor', isFatal: true }
    ]
  },

  // 死亡後清醒過場 → 自動轉入【地點：臥室】
  wakeup_transition: {
    location: '【 清醒 】',
    time: '07:00',
    text: () => getWakeTextByDeaths(GameState.deaths),
    choices: () => [
      { id: 'enter_bedroom_after_wake', label: '下床環顧臥室', action: 'bedroom' }
    ]
  },

  // 【地點：臥室】（PDF 5）
  bedroom: {
    location: '【 臥室 】',
    time: '07:00',
    text: () => {
      const t = GameState.truth;
      if (t >= 7) {
        return `紅色與黑色的不明物體充滿了整間臥室，還散發著某種異樣的味道，空氣中的嗡鳴震耳欲聾。\n\n快！快跑去浴室！！`;
      } else if (t >= 3) {
        return `不知道是否為錯覺，總感覺四周變昏暗了些，視野所及之處彷若蒙上一層薄薄的灰。\n\n揉揉眼睛後視線變清晰了一點。但周遭的溫度是不是變低了？`;
      } else if (t >= 2 && !GameState.flags.hasAmulet) {
        return `你再次認真觀察臥室佈置，試圖找出除手機以外的線索。\n\n視線掃過床頭櫃，發現一個憑空冒出來的平安符。`;
      } else {
        return `柔軟的床、散落在地的棉被、放在枕頭旁的手機，一切都和平時沒兩樣。`;
      }
    },
    choices: () => {
      const list = [
        { id: 'bed_phone', label: '觀察床邊', action: 'event_phone' },
        { id: 'bed_living', label: '觀察客廳', action: 'living_room' },
        { id: 'bed_kitchen', label: '觀察廚房', action: 'kitchen' },
        { id: 'bed_bath', label: '觀察浴室', action: 'bathroom' }
      ];
      if (GameState.truth >= 2 && !GameState.flags.hasAmulet) {
        list.push({ id: 'bed_amulet', label: '拿起平安符', action: 'event_amulet' });
      }
      return list;
    }
  },

  // 【事件：平安符】
  event_amulet: {
    location: '【 事件：平安符 】',
    time: '07:00',
    text: () => `這個小平安符是國小時和父母一起去公廟拿到的，一直被掛在書包上，直到某一天突然消失。\n\n他們都說：平安符消失是幫你擋了一次煞，消了一個災。\n\n現在它又出現了，這次平安符也會保佑自己嗎？`,
    onEnter: () => {
      GameState.flags.hasAmulet = true;
      addItem('amulet');
    },
    choices: () => [{ id: 'amulet_back', label: '返回', action: 'bedroom' }]
  },

  // 【事件：手機】
  event_phone: {
    location: '【 事件：手機 】',
    time: '07:00',
    text: () => `你打開螢幕，看著手機上刺眼的 7:00 想滑開鎖定螢幕，卻突然跳出輸入密碼的畫面。\n\n輸入了幾組想得到的數字，全都顯示錯誤，你懊惱地撓了撓頭。\n\n「我明明就沒有設定什麼莫名其妙的密碼，難不成是昨晚一時糊塗亂改密碼嗎...？」`,
    onEnter: () => {
      addClue('phone_pw');
    },
    choices: () => {
      const list = [];
      if (GameState.clues.has('wall_text') && GameState.clues.has('mystery_str')) {
        list.push({ id: 'phone_enter_pw', label: '輸入密碼', action: 'event_password' });
      }
      list.push({ id: 'phone_close', label: '關閉手機', action: 'bedroom' });
      return list;
    }
  },

  // 【事件：輸入密碼】
  event_password: {
    location: '【 事件：輸入密碼 】',
    time: '07:00',
    isPasswordPrompt: true,
    text: () => `密碼是？\n\n____ (請輸入四位數字)`,
    choices: () => [{ id: 'pw_back', label: '返回', action: 'bedroom' }]
  },

  // 【事件：輸入失敗】
  event_pw_fail: {
    location: '【 事件：輸入失敗 】',
    time: '07:00',
    isPasswordPrompt: true,
    text: () => `密碼錯誤，請重新再試一次！\n\n____ (請輸入四位數字)`,
    choices: () => [{ id: 'pw_fail_back', label: '返回臥室', action: 'bedroom' }]
  },

  // 【事件：輸入成功】
  event_pw_success: {
    location: '【 事件：輸入成功 】',
    time: '07:00',
    text: () => `螢幕已解鎖！`,
    choices: () => {
      const list = [
        { id: 'open_chat', label: '打開通訊軟體', action: 'event_chat' }
      ];
      if (GameState.truth >= 5) {
        list.push({ id: 'open_rec', label: '打開錄音功能', action: 'event_recording' });
      }
      list.push({ id: 'unlock_back', label: '返回', action: 'bedroom' });
      return list;
    }
  },

  // 【事件：聊天紀錄】
  event_chat: {
    location: '【 事件：聊天紀錄 】',
    time: '07:00',
    text: () => `有來自母親的許多未接來電，以及好友阿成的貼圖洗版。`,
    choices: () => [
      { id: 'chat_back', label: '返回', action: 'event_pw_success' },
      { id: 'chat_close', label: '關閉手機', action: 'bedroom' }
    ]
  },

  // 【事件：錄音】
  event_recording: {
    location: '【 事件：錄音 】',
    time: '07:00',
    text: () => `你打開了錄音軟體，最上方有一條長達43分鐘的錄音。`,
    onEnter: () => {
      if (!GameState.flags.recordingOpened) {
        GameState.flags.recordingOpened = true;
        increaseTruth(1);
      }
    },
    choices: () => [
      { id: 'listen_rec', label: '聽錄音', action: 'event_listen_recording' },
      { id: 'rec_back', label: '返回', action: 'event_pw_success' },
      { id: 'rec_close', label: '關閉手機', action: 'bedroom' }
    ]
  },

  // 聽錄音 → 獲得【手機錄音】
  event_listen_recording: {
    location: '【 線索：手機錄音 】',
    time: '07:00',
    text: () => `手機裡有一條長達43分鐘的錄音，錄音前段是你的聲音。你的聲音逐漸變得氣息不穩，在兩聲沉悶的撞擊聲後徹底沒了聲音，後面42分鐘只有抽風機默默運轉的噪音，以及隱約的、幾乎聽不到的呼吸聲。`,
    onEnter: () => {
      addClue('phone_rec');
      GameState.flags.recordingListened = true;
    },
    choices: () => [
      { id: 'listen_back', label: '返回', action: 'event_pw_success' },
      { id: 'listen_close', label: '關閉手機', action: 'bedroom' }
    ]
  },

  // 【地點：客廳】（PDF 6）
  living_room: {
    location: '【 客廳 】',
    time: '07:00',
    text: () => {
      const t = GameState.truth;
      if (t >= 7) {
        return `客廳到處都是紅色的血肉狀物體，地板正在崩裂，空氣中的嗡鳴聲震耳欲聾。\n\n快！快跑去浴室！！`;
      } else if (t >= 5) {
        return `電視櫃上的照片貌似變得…很詭異，臉的部分全都被塗黑，其他地方被畫滿了紅色的哭臉標記。\n\n空氣裡總有種嗡鳴聲在迴盪。`;
      } else if (t >= 3) {
        return `客廳的燈光不時的閃爍著，無聲的空間充滿壓迫感。\n\n你無法解釋是什麼讓你感到不舒服，只是盡量控制著自己不要輕易反胃。`;
      } else {
        return `客廳一如既往的雜亂，你堅稱這是亂中有序，這樣才有家的感覺。似乎沒有什麼和平常不一樣的。\n\n地上落著一雙襪子、電視櫃上的照片、沙發上還放著昨晚忘記收的筆電以及充電線、桌上還有幾罐喝完的咖啡罐和幾疊文件。\n\n昨晚真的很累呢...`;
      }
    },
    choices: () => {
      const list = [
        { id: 'lr_door', label: '走向門口', action: 'event_door' },
        {
          id: 'lr_laptop_fatal',
          label: '檢查筆電',
          action: 'death_data',
          isFatal: true,
          traumaText: '回憶起上次的經歷，先想辦法讓電腦開啟的時間延長吧。'
        },
        {
          id: 'lr_desk_fatal',
          label: '觀察桌面',
          action: 'death_head',
          isFatal: true,
          traumaText: '你懼怕同樣的死亡再次發生。如果有東西能帶來安心感的話，或許就有勇氣再嘗試一次了吧。'
        },
        { id: 'lr_photo', label: '觀察照片', action: 'event_photo' },
        { id: 'lr_trash', label: '查看垃圾桶', action: 'event_trash' }
      ];

      if (GameState.flags.hasAmulet && GameState.seenDeaths.has('death_data')) {
        list.push({ id: 'lr_charge', label: '幫筆電充電', action: 'event_charge' });
      }
      if (GameState.flags.hasAmulet && GameState.flags.laptopCharged) {
        list.push({ id: 'lr_laptop_safe', label: '再次檢查筆電', action: 'event_laptop' });
      }
      if (GameState.flags.hasAmulet) {
        list.push({ id: 'lr_desk_safe', label: '再次觀察桌面', action: 'event_desk_safe' });
      }
      list.push({ id: 'lr_back', label: '回到臥室', action: 'bedroom' });
      return list;
    }
  },

  // 【事件：照片】
  event_photo: {
    location: '【 事件：照片 】',
    time: '07:00',
    text: () => {
      if (GameState.truth >= 5) {
        return `原本可愛的兩張照片全都變得可怖，人臉被塗黑，小狗的身體扭曲變形，一旁還畫滿了紅色哭臉。\n\n真讓人不舒服……你立刻移開視線。`;
      }
      return `左邊的照片裡是你抱著一隻白色的馬爾濟斯快樂的微笑著，照片裡的男孩笑得十分幸福，懷裡的小狗也正對著鏡頭歪頭。\n\n右邊的照片裡是看起來更年長的你躺在咖啡色貴賓犬旁邊，沒有一個人或狗看著鏡頭，這樣的畫面看起來十分平靜。\n\n真想變年輕呢，回到那個更輕鬆的童年時刻。`;
    },
    choices: () => [{ id: 'photo_end', label: '結束觀察', action: 'living_room' }]
  },

  // 【事件：垃圾桶】（客廳.pdf 新增）
  event_trash: {
    location: '【 事件：垃圾桶 】',
    time: '07:00',
    onEnter: () => {
      addClue('painkiller');
      if (!GameState.flags.trashDone) {
        GameState.flags.trashDone = true;
        increaseTruth(1);
      }
    },
    text: () => `雖然不知道為什麼要翻看垃圾桶，但落在最上方的是止痛藥，還是好幾包。\n\n在看到止痛藥的當下，頭和腸胃猛然襲來一陣刺痛。你疼到止不住的喘息，冷汗不停的滴落。`,
    choices: () => [{ id: 'trash_end', label: '結束觀察', action: 'living_room' }]
  },

  // 【事件：門口】
  event_door: {
    location: '【 事件：門口 】',
    time: '07:00',
    text: () => `個人套房的門口，一直以來都盡責的守著門內的平靜。\n\n儘管個人套房不如家，但也算得上是合格的避風港。`,
    choices: () => [
      {
        id: 'door_open_fatal',
        label: '打開大門',
        action: 'death_no_escape',
        isFatal: true,
        traumaText: '不可以打開不可以打開不可以不可以不可以不可以！！！！！'
      },
      { id: 'door_back', label: '返回客廳', action: 'living_room' }
    ]
  },

  // 【事件：充電】
  event_charge: {
    location: '【 事件：充電 】',
    time: '07:00',
    text: () => `你抓緊手中的平安符，再次朝著筆電走去，你把一旁充電線的插頭放入插座，筆電的電量在緩慢增加中。`,
    onEnter: () => {
      GameState.flags.laptopCharged = true;
    },
    choices: () => [
      { id: 'charge_open', label: '打開筆電', action: 'event_laptop' },
      { id: 'charge_back', label: '返回', action: 'living_room' }
    ]
  },

  // 【事件：筆電】
  event_laptop: {
    location: '【 事件：筆電 】',
    time: '07:00',
    text: () => `你抓緊手中的平安符，再次朝著筆電走去，又被吸入了筆電中，但這次沒有陷入虛無。\n\n你忐忑地解鎖螢幕，曾經在桌面上的東西都消失了，只剩下一個寫著ROAD的文字檔案。`,
    choices: () => [
      { id: 'laptop_file', label: '打開檔案', action: 'event_road_file' },
      { id: 'laptop_close', label: '關閉筆電', action: 'living_room' }
    ]
  },

  // 【事件：檔案】
  event_road_file: {
    location: '【 事件：檔案 】',
    time: '07:00',
    text: () => `你打開了名為ROAD的檔案，一片白茫茫中有十分微小的黑色。你把他選取後放大，看到了「fu06xu;3jo4au4a83g412」的字串。\n\n會是什麼意思呢？`,
    onEnter: () => {
      addClue('mystery_str');
      GameState.flags.roadFileDone = true;
    },
    choices: () => [{ id: 'file_end', label: '結束觀察', action: 'living_room' }]
  },

  // 【事件：企劃書與咖啡罐】
  event_desk_safe: {
    location: '【 事件：企劃書與咖啡罐 】',
    time: '07:00',
    text: () => `你再次向著桌面走去，手裡的平安符在隱隱發燙。這次沒有發生任何事情，你還活著。\n\n桌上的企劃書寫著「聖誕快閃活動」、「產品行銷方案」等等，咖啡罐全都是空的。不知道為什麼，聞到咖啡的味道讓你感到有些反胃。`,
    onEnter: () => {
      if (!GameState.flags.deskSafeDone) {
        GameState.flags.deskSafeDone = true;
        increaseTruth(1);
      }
    },
    choices: () => [{ id: 'desk_end', label: '結束觀察', action: 'living_room' }]
  },

  // 【地點：廚房】（廚房.pdf 更新）
  kitchen: {
    location: '【 廚房 】',
    time: '07:00',
    text: () => {
      if (GameState.truth >= 7) {
        return `原本屬於廚房的空間變成一片虛空，空氣中的嗡鳴震耳欲聾。\n\n快！快跑去浴室！！`;
      } else {
        return `灶台上有一個鍋子，桌上放著一個小碗，除此之外所有用具都被妥善收納，整齊的像是完全沒有被使用過。\n\n冰箱突然發出運作的聲響，嚇了你一跳。`;
      }
    },
    choices: () => {
      const list = [
        { id: 'kit_pot', label: '觀察鍋子', action: 'event_pot' },
        { id: 'kit_tangyuan', label: '觀察桌子', action: 'event_tangyuan' },
        { id: 'kit_fridge', label: '觀察冰箱', action: 'event_fridge' }
      ];
      if (GameState.flags.hasAmulet && GameState.seenDeaths.has('death_fridge')) {
        list.push({ id: 'kit_fridge_exorcise', label: '再次打開冰箱', action: 'event_fridge_exorcise' });
      }
      list.push({ id: 'kit_back', label: '回到臥室', action: 'bedroom' });
      return list;
    }
  },

  // 【事件：冰箱】（廚房.pdf 更新）
  event_fridge: {
    location: '【 事件：冰箱 】',
    time: '07:00',
    text: () => `白色的大型冰箱。你並不是一個常常煮飯的人，裡面常常放著飲料和水果。\n\n偶爾發出巨大的運作聲響，不禁讓人懷疑他到底還能不能正常使用，與此同時還能起到不定時嚇死人的作用。`,
    choices: () => [
      {
        id: 'fridge_open_fatal',
        label: '打開冰箱',
        action: 'death_fridge',
        isFatal: true,
        traumaText: '想到上次可怕的經歷，你暫時不想再打開一次冰箱了。除非有東西可以除魔？'
      },
      { id: 'fridge_back', label: '返回', action: 'kitchen' }
    ]
  },

  // 【事件：冰箱驅魔】（廚房.pdf 新增）
  event_fridge_exorcise: {
    location: '【 事件：冰箱驅魔 】',
    time: '07:00',
    text: () => `你握著平安符再次靠近白色的大型冰箱，眼前的冰箱先是劇烈晃動，接著像是沒電似的忽地停下。\n\n安全了……吧…？`,
    choices: () => [
      { id: 'fridge_exorcise_open', label: '打開冰箱', action: 'event_empty_fridge' },
      { id: 'fridge_exorcise_back', label: '返回', action: 'kitchen' }
    ]
  },

  // 【事件：空冰箱】（廚房.pdf 新增）
  event_empty_fridge: {
    location: '【 事件：空冰箱 】',
    time: '07:00',
    onEnter: () => {
      addClue('empty_fridge');
      if (!GameState.flags.emptyFridgeDone) {
        GameState.flags.emptyFridgeDone = true;
        increaseTruth(1);
      }
    },
    text: () => `你緩緩打開冰箱門，先打開了小縫隙，瞇起眼睛往內部看去，確認沒有紫色物體後才敢全開。\n\n意外的，冰箱裡什麼東西都沒有。照道理來說這不應該發生，再怎麼樣都應該要有一兩樣東西在裡面才對。`,
    choices: () => [{ id: 'empty_fridge_back', label: '返回', action: 'kitchen' }]
  },

  // 【事件：鍋子】
  event_pot: {
    location: '【 事件：鍋子 】',
    time: '07:00',
    text: () => `你走近看了眼鍋子裡，看起來是一鍋蛋花湯，雖然冷掉了，但聞起來依舊美味，要嘗一口嗎？`,
    choices: () => [
      {
        id: 'pot_drink_fatal',
        label: '嘗一口蛋花湯',
        action: 'death_soup',
        isFatal: true,
        traumaText: '一看見蛋花湯你的胃就開始翻江倒海，想起穿腸破肚的經驗，你發誓絕對不會再喝一滴。'
      },
      { id: 'pot_back', label: '返回廚房', action: 'kitchen' }
    ]
  },

  // 【事件：湯圓】（41bd4e2f.pdf 新增）
  event_tangyuan: {
    location: '【 事件：湯圓 】',
    time: '07:00',
    text: () => `你走近看桌上的小碗，熱騰騰的水氣向你撲來，那是一碗湯圓。\n\n五顆完美的白色湯圓，不知道內餡是什麼？`,
    choices: () => [
      {
        id: 'tangyuan_eat_fatal',
        label: '吃湯圓',
        action: 'death_tangyuan',
        isFatal: true,
        traumaText: '吃湯圓也是有危險的呢。'
      },
      { id: 'tangyuan_back', label: '返回', action: 'kitchen' }
    ]
  },

  // 【地點：浴室】（PDF 8）
  bathroom: {
    location: '【 浴室 】',
    time: '07:00',
    text: () => {
      const t = GameState.truth;
      if (t >= 7) {
        return `這裡是一切的來源，越靠近浴室內低鳴聲越大。\n\n你，真的準備好踏入浴室了嗎？`;
      } else if (t >= 5) {
        return `浴室的門不知道什麼時候被打開了，門把沒有被破壞的痕跡，他就只是這樣憑空被打開了。\n\n想進去浴室卻被一股未知的力量拒之門外，浴室內部也看不清，再怎麼推門也沒有用。\n\n或許是少了什麼…？`;
      } else if (t >= 3) {
        return `門鎖貌似有鬆動的跡象，但還是無法開啟。\n\n裡面有股淡淡的怪味飄散出來。`;
      } else if (t >= 1) {
        return `浴室內好像有一點聲音，不知道是錯覺還是什麼，你總覺得一靠近浴室就頭痛。`;
      } else {
        return `你轉動浴室的門把，但門紋絲不動，看起來是從裡面鎖起來了。\n\n「昨晚洗澡還順手鎖門了嗎？我沒有浴室門的鑰匙啊……」\n\n房東安裝的鎖內側是旋鈕，但外側需要鑰匙才能開，但你早弄丟了鑰匙。\n\n可惡，沒想過會發生這種狀況…早知道當初就跟房東再要一把鑰匙了。`;
      }
    },
    onEnter: () => {
      if (GameState.truth >= 1) {
        addClue('bath_clue');
      }
    },
    choices: () => {
      const list = [{ id: 'bath_back', label: '回到臥室', action: 'bedroom' }];
      if (GameState.truth >= 3) {
        list.push({ id: 'bath_listen', label: '聆聽浴室裡的聲音', action: 'event_bath_sound' });
      }
      if (GameState.truth >= 7) {
        list.push({ id: 'bath_enter', label: '踏入浴室', action: 'event_enter_bath' });
        list.push({ id: 'bath_refuse', label: '不踏入浴室', action: 'ending_bad' });
      }
      return list;
    }
  },

  // 【事件：浴室聲響】
  event_bath_sound: {
    location: '【 事件：浴室聲響 】',
    time: '07:00',
    text: () => `你趴在浴室的門上，仔細聆聽著浴室裡的聲音。你閉上眼睛，同時忍不住閉氣，專注在安靜的浴室內那一點點的低鳴聲。那是規律的、不停運轉的聲音，聽起來就像是……抽風機的聲音。`,
    onEnter: () => {
      addClue('exhaust_fan');
      if (!GameState.flags.bathSoundDone) {
        GameState.flags.bathSoundDone = true;
        increaseTruth(1);
      }
    },
    choices: () => [{ id: 'sound_back', label: '返回', action: 'bathroom' }]
  },

  // 【事件：踏入浴室】
  event_enter_bath: {
    location: '【 事件：踏入浴室 】',
    time: '07:00',
    text: () => `你鼓起勇氣，踏入了浴室裡。沒有回頭路了，一切的真相都在這裡。`,
    choices: () => [
      { id: 'go_mirror', label: '走向鏡子', action: 'event_mirror' },
      { id: 'look_down', label: '向下看', action: 'ending_true' }
    ]
  },

  // 【事件：鏡子】
  event_mirror: {
    location: '【 事件：鏡子 】',
    time: '07:00',
    text: () => `你向前走向鏡子，你看起來很憔悴。\n\n蒼白的皮膚掛著兩個黑眼圈、眼裡滿是血絲、淡紫色的嘴唇，無一不透露著你的疲態。`,
    choices: () => [
      { id: 'mirror_wash', label: '洗臉', action: 'event_wash_1' },
      { id: 'mirror_back', label: '返回', action: 'event_enter_bath' }
    ]
  },

  // 【事件：洗臉】
  event_wash_1: {
    location: '【 事件：洗臉 】',
    time: '07:00',
    text: () => `你打開水龍頭，雙手捧著冰涼的水往臉上潑。\n\n你變得清醒了一點。`,
    choices: () => [
      { id: 'wash_again_1', label: '再洗一次臉', action: 'event_wash_2' },
      { id: 'wash_back_1', label: '返回', action: 'bathroom' }
    ]
  },

  // 【事件：再洗一次】
  event_wash_2: {
    location: '【 事件：再洗一次 】',
    time: '07:00',
    text: () => `你沒有把水龍頭關起來，雙手持續地對著臉潑水，把臉埋入掌心。\n\n你又變得清醒了，或許。`,
    choices: () => [
      { id: 'wash_again_2', label: '再洗一次臉', action: 'event_wash_3' },
      { id: 'wash_back_2', label: '返回', action: 'bathroom' }
    ]
  },

  // 【事件：再再洗一次】
  event_wash_3: {
    location: '【 事件：再再洗一次 】',
    time: '07:00',
    text: () => `你盯著不停流出的水柱，雙手止不住地顫抖，依舊捧著水對著冰冷的臉頰拍下去。\n\n為什麼要一直洗臉？\n\n你覺得或許該停下了。`,
    choices: () => [
      {
        id: 'wash_fatal',
        label: '再洗一次臉',
        action: 'death_wash_face',
        isFatal: true,
        traumaText: '已經夠乾淨了，除非你希望再體驗一次。'
      },
      { id: 'wash_back_3', label: '返回', action: 'bathroom' }
    ]
  }
};

/* =====================================================================
   6. 結局與《林如安的故事》完整分頁文本（完全對齊 PDF & PDF (9)）
   ===================================================================== */
const Endings = {
  bad: {
    tag: 'BAD ENDING —— 壞結局',
    title: '【壞結局：無盡輪迴】',
    desc: `你在最後的關頭選擇了退縮，四周的不詳壟罩著你。\n你再次被迫陷入輪迴，不停的死亡後重生，以此往復，直到你鼓起勇氣打開通往真相之門的時候才能再次獲得自由……`
  },
  true: {
    tag: 'TRUE ENDING —— 真結局',
    title: '【真結局：真相】',
    desc: `你看見了自己的屍體臥倒在浴室地磚上，空氣裡有股淡淡的臭味，上方的抽風機還在運轉著。\n\n暖黃的燈光映照著冰涼的屍體，紅褐色的乾涸血液閃著光。你感覺自己的身體開始慢慢的消逝……\n\n【是否閱讀林如安的故事？】`
  }
};

const LinRuanStoryPages = [
  // 第 1 頁：自我介紹、聖誕前夕的忙碌與最後的工作（PDF 9, p.1-p.3）
  {
    title: '【林如安的故事（1 / 4）】',
    text: `我是林如安，男性，今年32，單身，職業是行銷企劃。\n如果要我簡單自我介紹的話，應該會是這樣的。\n\n自從大學畢業後，我就在北部租了房開始工作，很偶爾才回家一趟。今年父親檢查出胃癌，年邁的母親也不好隨時照顧他，身為獨生子的我打算做完今年就回南部，隨便找個離家近的工作方便照顧兩老。\n\n「媽，我聖誕節當天早上回去。不用接我，天氣這麼冷，你們在家裡就好了。」電話裡的母親說著要提早到高鐵站等，我趕忙拒絕對方。\n\n「好，有。我有在好好吃飯。」桌上的筆電跳著公司發過來的信件，叮咚叮咚的通知聲響了好幾下。\n\n「你也早點睡，晚安。」掛掉視訊電話後，我又打開新的一罐咖啡，對著信件裡的要求在企劃書上塗改。\n\n在寒冷的12月裡，宣告的是一年的結束，也是新年的開始。成堆的企劃案被送到手裡，有突然的聖誕節快閃活動想法、年底要推出的新產品、明年的行銷方案、客戶的反饋報告，還有各大品牌的合作通知等等。\n\n12月對於我來說是一年中最繁忙的時刻，尤其今年還要在辭職前做好工作和交接準備，要觀望家附近的工作。要說有多忙呢，幾乎每天都只能睡3個小時左右的時間，也不一定有空檔可以吃飯，近幾天感覺到身體的疲勞感快把我壓垮了。\n\n但我不能停下，這樣才能及時做好所有事情，想想回家後幾個月的空閒時間，雖然不是什麼都不用做，但在那個時候就可以休息了。\n\n離聖誕節越接近的時候其實越清閒，事情都差不多做了結尾。該處理的方案減少了，能休息的時間自然也多了起來。終於可以稍微多睡一點，飯吃多一點了。\n\n「如安呀，這邊突然又有一個企劃說不滿意，希望能在平安夜之前改好，新的組長也還不熟悉這個，能不能麻煩你......」上司拿著資料夾，有點不好意思地看著我。\n\n「我會努力看看。」我也不好推託，想著要改的地方不多便接下了。\n\n沒想到這會是造成悲劇的重要節點。\n\n12/25 00:00\n注意到時間的當下，我剛和客戶聯絡完，對方覺得大方向都很好，但還是有細節希望能夠修正，同意再給我一點時間。\n\n等到對方終於點頭滿意時，分針已經默默轉了一圈半了。等我收拾好東西回到家裡時，也接近半夜3點了。\n\n肚子發出抗議，晚餐因為沒時間所以沒有吃，現在胃裡只有為了撐起精神灌下的咖啡液體，以及一些應付肚子的餅乾。`
  },
  // 第 2 頁：最後的浴室意外（PDF 9, p.3-p.4）
  {
    title: '【林如安的故事（2 / 4）】',
    text: `腦袋也傳來陣痛，疲憊的身體和咖啡因勾起的精神在打架，我拖著無力的身軀勉強打開門進了屋子裡。\n\n胡亂丟下襪子和包包，我逕直走進廚房想吃點什麼。家裡的冰箱沒有食物，我只好又走回客廳吃下止痛藥，試圖以此壓下身體傳來的各種不適。\n\n打開被丟在沙發上的筆電，確認沒有任何工作消息後將筆電關機並插上充電線，隨後看向桌上的凌亂。看著疊成好幾堆的企劃書和沒有收拾的空罐，現在的我實在是沒有心力可以整理，於是只是這樣看著發呆，沒多久後便走去浴室裡想洗澡。\n\n盤算著洗好澡後還有多久可以睡，溫熱的水沒過我的胸口，我差點要昏睡在水蒸氣中。\n\n把睏意努力甩出頭腦後，我站起身放水，擦乾身體後穿上衣服。拿起手機打開錄音，打算先練習明早要傳給爸媽什麼語音訊息。\n\n突然間，眼前一黑，雙腿一時沒了力，我慌亂地伸出手摸索著支撐點。\n\n腳底的地板一片濕滑，在我身形不穩的時候，腳下一滑……\n\n「咚！咚。」沉悶的聲響傳來，後腦傳來鈍痛，我好像撞到了浴缸的邊緣。\n\n身體動不了，手機的錄音還開著，浴缸裡的水放乾了，頭底下漸漸有溫熱液體流出。\n\n磁磚慢慢被染紅，模糊的視線被浴室的燈光亮的更看不清。四周一片寂靜，張了張嘴也沒力氣發出聲音，只聽得到抽風機運轉的低鳴。\n\n我還沒吃飽呢，也還沒回家，爸媽該怎麼辦呢。會有人發現我死掉的吧，會嗎？一個人死掉好可憐。咖啡跟Ruby都還在家裡等我，對不起啊，是哥哥的錯，哥哥要先離開你們了。\n\n好想睡覺……早知道就早點辭職了，如果我在11月以前就辭職的話，就不用這麼辛苦了。不用每天熬夜，不用每天餓肚子，不用每天要死要活的……\n\n眼眶內濕潤了不少，些許淚滴流了下來。好痛。\n\n現在幾點了？動不了，不知道。我差不多要睡著了……\n\n爸媽，對不起，我來不及回家了。\n\n我愛你們……\n\n我闔上了沉重的眼皮。`
  },
  // 第 3 頁：父母的等待與阿成的尋找（PDF 9, p.4-p.6）
  {
    title: '【林如安的故事（3 / 4）】',
    text: `「小安還沒回來嗎？」媽媽再次拿起了手機，看著聊天室裡幾通無回應的電話紀錄。\n\n「如安可能又突然要加班了，先不要打擾他吧。」爸爸拍著老伴的肩膀安慰。\n\n「這也不是他第一次這樣了，你知道他的。」男人低聲說著，不知道是說給對方還是自己聽的，接著又回到了電視機前坐著。\n\n「阿成，麻煩你幫我注意一下小安。跟他說來不及回家沒關係，要照顧好自己。」女人再次打了電話，這次是打給兒子最好的朋友，拜託著對方。\n\n暖光照亮只有兩人的客廳，桌上的剩菜被包起。\n\n聖誕節的夜晚，他們沒有等來掛念的人。\n\n——\n\n「沒問題的阿姨，我會看看林如安那傢伙的！不用客氣，包在我身上。」掛完電話後，我拿起手機向林如安發送一堆訊息。\n\n貼圖洗禮完沒有得到回應，正常。這人常常工作到太專注直接忽視外在的一切。\n\n：看到訊息回一下，不然我要改成打電話咯\n：啊！你還是先回阿姨吧，他們很擔心你\n\n還記得幾天前對方和自己抱怨聖誕節都要到了自己卻還沒能好好休息，還有客戶突然要修改很多東西巴拉巴拉。每天都在勸好友辭職，也是真的希望他能過好生活。\n\n：阿姨，我有傳訊息給他了，很久沒回的話我再去他的套房找他。\n\n我轉頭在電子郵件裡尋找林如安的工作用信箱，之前好像有發給他一些東西過。要是他真的出了什麼事情的話，用工作信箱最好確認了！不管再怎麼忙，工作信箱只要有動靜他就一定會回覆，最快可以秒讀秒回，最久半天內也會有回音。也只有這種時候會對他工作狂的性子感到慶幸……\n\n12/27\n昨晚夢到了林如安，他張著眼睛躺在地板上，嘴裡咕噥著不知道說什麼。\n\n工作信箱沒有回覆，訊息也都沒有已讀。\n\n你到底出了什麼事啊林如安……\n\n抵達套房門口的時候我的心臟都快跳到喉嚨了。敲了敲門果然沒有人應，現在正在等待警察到場。\n\n當我們破門而入的時候，現場並沒有什麼聞到臭味。房間也都好好的，沒有什麼可能遭遇襲擊的痕跡。\n\n我不停的呼喚林如安的名字，臥室、客廳、廚房，哪裡都沒看見他。最後一個沒打開的空間是浴室。\n\n上鎖的浴室裡還是亮著的，我聽到裡面抽風機運作的聲音，沒有聽到水聲。我又叫了幾聲，依舊沒有回應，於是警方再次破門而入。\n\n一打開門便有股味道飄了出來。門後方好像有什麼東西擋住了，不好推開。\n\n我聽到了警方的聲音，對講機裡傳來的交談聲。他們對我說了些什麼，我沒有聽清，但我看到了。\n\n躺在地板的男性。`
  },
  // 第 4 頁：相驗報告（PDF 9, p.7）
  {
    title: '【林如安的故事（4 / 4）—— 報告】',
    text: `報告：\n\n姓名：林如安\n性別：男\n年齡：32\n死亡時間：推估為 12/25 04:27\n直接死因：猛烈撞擊後腦\n死亡方式：意外（排除外力介入）\n發現地點：租屋套房浴室（門自內側反鎖，抽風機持續運轉）\n\n現場備註：胃部排空，體內檢出過量咖啡因成分；生前疑因嚴重低血糖及過度疲勞引發暈眩滑倒。推估陳屍逾兩日後由友人報警破門發現。\n\n額外註解：由於氣溫寒冷，加上抽風機持續運作，屍臭味大幅減少，導致屍體被發現的難度增加。\n\n請大家注意身體健康。`
  }
];

/* =====================================================================
   7. 流程控制、打字機、密碼輸入與事件監聽
   ===================================================================== */
let typewriterTimer = null;
let isTypewriting = false;
let currentFullText = '';

const elTitleScreen = document.getElementById('title-screen');
const elPlayArea = document.getElementById('play-area');
const elStartBtn = document.getElementById('start-game-btn');
const elHudTitle = document.getElementById('hud-title');
const elHudLoop = document.getElementById('hud-loop');
const elAudioBtn = document.getElementById('audio-toggle-btn');
const elRestartBtn = document.getElementById('restart-btn');
const elSceneLoc = document.getElementById('scene-location');
const elSceneTime = document.getElementById('scene-time');
const elDialogBox = document.getElementById('dialog-box');
const elTypeText = document.getElementById('typewriter-text');
const elCursor = document.getElementById('terminal-cursor');
const elChoices = document.getElementById('choices-container');
const elTraumaBox = document.getElementById('trauma-box');
const elItemsList = document.getElementById('items-list');

const elDeathOverlay = document.getElementById('death-overlay');
const elDeathReason = document.getElementById('death-reason');
const elDeathFlash = document.getElementById('death-flash');
const elEndingOverlay = document.getElementById('ending-overlay');
const elEndingTag = document.getElementById('ending-tag');
const elEndingTitle = document.getElementById('ending-title');
const elEndingDesc = document.getElementById('ending-desc');
const elEndingRestart = document.getElementById('ending-restart-btn');
const elItemModal = document.getElementById('item-modal');
const elModalTitle = document.getElementById('modal-item-title');
const elModalDesc = document.getElementById('modal-item-desc');
const elModalClose = document.getElementById('modal-close-btn');

const elConfirmModal = document.getElementById('confirm-modal');
const elConfirmCancel = document.getElementById('confirm-cancel-btn');
const elConfirmOk = document.getElementById('confirm-ok-btn');

// 開始遊戲按鈕
elStartBtn.addEventListener('click', () => {
  SoundManager.init();
  SoundManager.startAmbientBGM();
  SoundManager.playGameStart();

  GameState.started = true;
  elTitleScreen.style.display = 'none';
  elPlayArea.style.display = 'flex';
  renderScene('opening');
});

elAudioBtn.addEventListener('click', () => {
  SoundManager.init();
  const state = SoundManager.toggle();
  elAudioBtn.textContent = state ? '[ 聲音: 開 ]' : '[ 聲音: 關 ]';
});

elRestartBtn.addEventListener('click', () => {
  if (GameState.infiniteLoopLocked) {
    SoundManager.playGlitchBurst();
    elModalTitle.textContent = '系統警告';
    elModalDesc.textContent = '【無盡輪迴已開始。】';
    elItemModal.style.display = 'flex';
    return;
  }
  SoundManager.playTypeTick();
  elConfirmModal.style.display = 'flex';
});

elConfirmCancel.addEventListener('click', () => {
  SoundManager.playTypeTick();
  elConfirmModal.style.display = 'none';
});

elConfirmOk.addEventListener('click', () => {
  SoundManager.playTypeTick();
  elConfirmModal.style.display = 'none';
  fullReset();
});

elDialogBox.addEventListener('click', skipTypewriter);
elDeathOverlay.addEventListener('click', awakenFromDeath);

elEndingRestart.addEventListener('click', () => {
  elEndingOverlay.style.display = 'none';
  fakeResetToTitle();
});

elModalClose.addEventListener('click', () => {
  elItemModal.style.display = 'none';
});

function increaseTruth(delta) {
  GameState.truth = GameState.truth + delta;
  // 真相值 >= 5（超過 70%）：標題抽搐質變為暗紅「浴逝」
  if (GameState.truth >= 5 && !GameState.mutated) {
    GameState.mutated = true;
    triggerTruthMutation();
  }
}

function triggerTruthMutation() {
  SoundManager.playGlitchBurst();
  SoundManager.playHeartbeat();
  SoundManager.setTruthHighBGM(true);

  document.body.classList.add('truth-high');
  elHudTitle.textContent = '浴䶮';
  elHudTitle.classList.add('mutated');

  setTimeout(() => {
    elHudTitle.textContent = '浴逝';
  }, 400);
}

function renderScene(sceneId) {
  const scene = Scenes[sceneId];
  if (!scene) return;

  GameState.currentSceneId = sceneId;
  elSceneLoc.textContent = scene.location;
  elSceneTime.textContent = scene.time;
  elTraumaBox.style.display = 'none';

  if (scene.onEnter) {
    scene.onEnter();
  }

  updateInventoryBar();
  updateHud();

  const text = typeof scene.text === 'function' ? scene.text() : scene.text;
  startTypewriter(text, () => {
    renderChoices(scene);
  });
}

function startTypewriter(text, onComplete) {
  if (typewriterTimer) clearInterval(typewriterTimer);
  isTypewriting = true;
  currentFullText = text;
  elTypeText.textContent = '';
  elChoices.innerHTML = '';
  elCursor.style.display = 'inline-block';

  let i = 0;
  const speed = 24;

  typewriterTimer = setInterval(() => {
    if (i < text.length) {
      elTypeText.textContent += text.charAt(i);
      try {
        if (i % 3 === 0 && text.charAt(i).trim()) {
          SoundManager.playTypeTick();
        }
      } catch (err) {}
      i++;
    } else {
      finishTypewriter(onComplete);
    }
  }, speed);
}

function skipTypewriter() {
  if (!isTypewriting) return;
  if (typewriterTimer) clearInterval(typewriterTimer);
  elTypeText.textContent = currentFullText;
  finishTypewriter(() => {
    const scene = Scenes[GameState.currentSceneId];
    renderChoices(scene);
  });
}

function finishTypewriter(callback) {
  if (typewriterTimer) clearInterval(typewriterTimer);
  isTypewriting = false;
  elCursor.style.display = 'inline-block';
  if (callback) callback();
}

function renderChoices(scene) {
  elChoices.innerHTML = '';

  // 手機四位數密碼輸入介面
  if (scene.isPasswordPrompt) {
    const wrap = document.createElement('div');
    wrap.style.display = 'flex';
    wrap.style.gap = '10px';
    wrap.style.flexWrap = 'wrap';
    wrap.style.marginBottom = '10px';

    const input = document.createElement('input');
    input.type = 'text';
    input.maxLength = 4;
    input.placeholder = '輸入4位數字';
    input.style.background = '#080808';
    input.style.border = '1px solid #666';
    input.style.color = '#00ff77';
    input.style.fontFamily = 'var(--font-pixel)';
    input.style.fontSize = '1.15rem';
    input.style.padding = '10px 14px';
    input.style.letterSpacing = '4px';
    input.style.width = '180px';

    const submit = document.createElement('button');
    submit.className = 'choice-btn';
    submit.style.padding = '10px 20px';
    submit.textContent = '[ 確認密碼 ]';
    submit.addEventListener('click', () => {
      SoundManager.playTypeTick();
      if (input.value.trim() === '1203') {
        renderScene('event_pw_success');
      } else {
        renderScene('event_pw_fail');
      }
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') submit.click();
    });

    wrap.appendChild(input);
    wrap.appendChild(submit);
    elChoices.appendChild(wrap);
    setTimeout(() => input.focus(), 50);
  }

  const choices = typeof scene.choices === 'function' ? scene.choices() : scene.choices;
  if (!choices || choices.length === 0) return;

  choices.forEach((choice, idx) => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';

    const isTrauma = GameState.traumaSet.has(choice.id);

    if (isTrauma) {
      btn.classList.add('trauma-struck');
      btn.innerHTML = `
        <span class="choice-prefix">[!]</span>
        <span class="choice-label">${choice.label}</span>
        <span class="trauma-badge">[ 創傷記憶 ]</span>
      `;
      btn.addEventListener('click', () => {
        triggerTraumaRecoil(choice.traumaText || '【創傷】那股令人窒息的痛楚浮上心頭，你下意識地縮回了手，絕對不要再去送死。');
      });
    } else {
      btn.innerHTML = `
        <span class="choice-prefix">[${idx + 1}]</span>
        <span class="choice-label">${choice.label}</span>
      `;
      btn.addEventListener('click', () => {
        handleChoiceClick(choice);
      });
    }

    elChoices.appendChild(btn);
  });
}

function handleChoiceClick(choice) {
  SoundManager.playTypeTick();

  if (choice.isFatal) {
    triggerDeath(choice.id, choice.action);
    return;
  }

  if (choice.action === 'ending_bad') {
    showEnding('bad');
    return;
  }
  if (choice.action === 'ending_true') {
    showEnding('true');
    return;
  }

  renderScene(choice.action);
}

function triggerTraumaRecoil(text) {
  SoundManager.playHeartbeat();
  elTraumaBox.textContent = text;
  elTraumaBox.style.display = 'block';
  elTraumaBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function triggerDeath(choiceId, deathKey) {
  GameState.isDead = true;
  GameState.deaths++;
  GameState.traumaSet.add(choiceId);
  GameState.seenDeaths.add(deathKey);

  SoundManager.playDeathSound();

  const deathInfo = Deaths[deathKey] || {
    desc: '意識被無盡的黑暗吞噬。'
  };

  if (deathInfo.onDeath) {
    deathInfo.onDeath();
  }

  elDeathReason.textContent = deathInfo.desc;
  elDeathFlash.style.opacity = '1';
  elDeathOverlay.style.display = 'flex';

  setTimeout(() => {
    elDeathFlash.style.transition = 'opacity 0.6s ease';
    elDeathFlash.style.opacity = '0';
  }, 100);
}

function awakenFromDeath() {
  GameState.isDead = false;
  elDeathOverlay.style.display = 'none';

  SoundManager.playAwakenChime();
  SoundManager.playHeartbeat();

  updateHud();
  renderScene('wakeup_transition');
}

function updateHud() {
  if (GameState.deaths > 0) {
    elHudLoop.classList.add('visible');
    elHudLoop.textContent = `輪迴 / 死亡次數：${GameState.deaths}`;
  } else {
    elHudLoop.classList.remove('visible');
  }

  if (GameState.truth >= 5 && !GameState.mutated) {
    GameState.mutated = true;
    triggerTruthMutation();
  }
}

function updateInventoryBar() {
  const keys = Object.keys(GameState.inventory);
  elItemsList.innerHTML = '';
  if (keys.length === 0) {
    elItemsList.innerHTML = '<span style="color:#444; font-size:0.8rem;">(尚無)</span>';
    return;
  }
  keys.forEach(k => {
    const item = GameState.inventory[k];
    const chip = document.createElement('span');
    chip.className = 'item-chip';
    chip.textContent = `[ ${item.name} ]`;
    chip.title = '點擊查看詳情';
    chip.addEventListener('click', () => {
      showItemModal(item);
    });
    elItemsList.appendChild(chip);
  });
}

function showItemModal(item) {
  SoundManager.playTypeTick();
  elModalTitle.textContent = item.name;
  elModalDesc.textContent = item.desc;
  elItemModal.style.display = 'flex';
}

function showEnding(type) {
  GameState.isEnding = true;
  elEndingOverlay.style.overflowY = 'auto';
  elEndingOverlay.style.justifyContent = 'flex-start';
  elEndingOverlay.style.paddingTop = '48px';
  elEndingOverlay.style.paddingBottom = '48px';

  let extraWrap = document.getElementById('ending-choice-wrap');
  if (extraWrap) extraWrap.remove();

  if (type === 'true') {
    GameState.infiniteLoopLocked = false; // 達成真結局，解除無盡輪迴重置鎖定
    const end = Endings.true;
    elEndingTag.textContent = end.tag;
    elEndingTitle.textContent = end.title;
    elEndingDesc.textContent = `${end.desc}\n\n恭喜您一共死亡了${GameState.deaths}次`;
    elEndingTitle.style.color = '#77ffaa';
    elEndingRestart.style.display = 'none';
    SoundManager.playAwakenChime();

    extraWrap = document.createElement('div');
    extraWrap.id = 'ending-choice-wrap';
    extraWrap.style.display = 'flex';
    extraWrap.style.gap = '16px';
    extraWrap.style.justifyContent = 'center';
    extraWrap.style.flexWrap = 'wrap';

    const btnYes = document.createElement('button');
    btnYes.className = 'ending-restart-btn';
    btnYes.textContent = '【是】閱讀林如安的故事';
    btnYes.addEventListener('click', () => {
      SoundManager.playTypeTick();
      GameState.storyPageIndex = 0;
      showLinRuanStoryPage();
    });

    const btnNo = document.createElement('button');
    btnNo.className = 'ending-restart-btn';
    btnNo.textContent = '【否】關閉視窗';
    btnNo.addEventListener('click', () => {
      SoundManager.playTypeTick();
      elEndingOverlay.style.display = 'none';
      GameState.isEnding = false;
      // 保留「查看林如安的故事」按鈕在當前浴室畫面，方便隨時再次開啟
      renderScene('event_enter_bath');
    });

    extraWrap.appendChild(btnYes);
    extraWrap.appendChild(btnNo);
    elEndingOverlay.appendChild(extraWrap);
  } else {
    GameState.infiniteLoopLocked = true; // 達成壞結局，鎖定真實重置
    const end = Endings.bad;
    elEndingTag.textContent = end.tag;
    elEndingTitle.textContent = end.title;
    elEndingDesc.textContent = `${end.desc}\n\n恭喜您一共死亡了${GameState.deaths}次`;
    elEndingTitle.style.color = '#ff4455';
    elEndingRestart.style.display = 'inline-block';
    elEndingRestart.textContent = '[ 重新開始輪迴（重置） ]';
    SoundManager.playDeathSound();
  }

  elEndingOverlay.style.display = 'flex';
  elEndingOverlay.scrollTop = 0;
}

function showLinRuanStoryPage() {
  const page = LinRuanStoryPages[GameState.storyPageIndex];
  elEndingTag.textContent = 'TRUE ENDING —— 後日談';
  elEndingTitle.textContent = page.title;
  elEndingTitle.style.color = '#ffffff';
  elEndingDesc.textContent = page.text;
  elEndingRestart.style.display = 'none';

  let extraWrap = document.getElementById('ending-choice-wrap');
  if (extraWrap) extraWrap.remove();

  extraWrap = document.createElement('div');
  extraWrap.id = 'ending-choice-wrap';
  extraWrap.style.display = 'flex';
  extraWrap.style.gap = '16px';
  extraWrap.style.justifyContent = 'center';
  extraWrap.style.flexWrap = 'wrap';

  if (GameState.storyPageIndex > 0) {
    const prevBtn = document.createElement('button');
    prevBtn.className = 'ending-restart-btn';
    prevBtn.textContent = '< (上一頁)';
    prevBtn.addEventListener('click', () => {
      SoundManager.playTypeTick();
      GameState.storyPageIndex--;
      showLinRuanStoryPage();
    });
    extraWrap.appendChild(prevBtn);
  }

  if (GameState.storyPageIndex < LinRuanStoryPages.length - 1) {
    const nextBtn = document.createElement('button');
    nextBtn.className = 'ending-restart-btn';
    nextBtn.textContent = '> (下一頁)';
    nextBtn.addEventListener('click', () => {
      SoundManager.playTypeTick();
      GameState.storyPageIndex++;
      showLinRuanStoryPage();
    });
    extraWrap.appendChild(nextBtn);
  } else {
    const doneBtn = document.createElement('button');
    doneBtn.className = 'ending-restart-btn';
    doneBtn.textContent = '[ 結束故事（重置） ]';
    doneBtn.addEventListener('click', () => {
      SoundManager.playTypeTick();
      elEndingOverlay.style.display = 'none';
      fullReset();
    });
    extraWrap.appendChild(doneBtn);
  }

  elEndingOverlay.appendChild(extraWrap);
  elEndingOverlay.scrollTop = 0;
}

// 虛假的重置：回到初始畫面、真相值歸零，但保留死亡數並鎖定真實重置
function fakeResetToTitle() {
  SoundManager.setTruthHighBGM(false);

  let extraWrap = document.getElementById('ending-choice-wrap');
  if (extraWrap) extraWrap.remove();

  GameState.started = false;
  // GameState.deaths 故意不歸零，繼續累計
  GameState.infiniteLoopLocked = true;
  GameState.truth = 0;
  GameState.mutated = false;
  GameState.currentSceneId = 'opening';
  GameState.traumaSet.clear();
  GameState.seenDeaths.clear();
  GameState.inventory = {};
  GameState.clues.clear();
  GameState.isDead = false;
  GameState.isEnding = false;
  GameState.storyPageIndex = 0;
  GameState.flags = {
    hasAmulet: false,
    laptopCharged: false,
    deskSafeDone: false,
    roadFileDone: false,
    bathSoundDone: false,
    recordingOpened: false,
    recordingListened: false,
    trashDone: false,
    emptyFridgeDone: false,
    truthFromData: false,
    truthFromHead: false
  };

  document.body.classList.remove('truth-high');
  elHudTitle.textContent = '浴室';
  elHudTitle.classList.remove('mutated');
  updateHud();

  elPlayArea.style.display = 'none';
  elTitleScreen.style.display = 'flex';
}

function fullReset() {
  SoundManager.setTruthHighBGM(false);

  let extraWrap = document.getElementById('ending-choice-wrap');
  if (extraWrap) extraWrap.remove();

  GameState.started = false;
  GameState.deaths = 0;
  GameState.infiniteLoopLocked = false;
  GameState.truth = 0;
  GameState.mutated = false;
  GameState.currentSceneId = 'opening';
  GameState.traumaSet.clear();
  GameState.seenDeaths.clear();
  GameState.inventory = {};
  GameState.clues.clear();
  GameState.isDead = false;
  GameState.isEnding = false;
  GameState.storyPageIndex = 0;
  GameState.flags = {
    hasAmulet: false,
    laptopCharged: false,
    deskSafeDone: false,
    roadFileDone: false,
    bathSoundDone: false,
    recordingOpened: false,
    recordingListened: false,
    trashDone: false,
    emptyFridgeDone: false,
    truthFromData: false,
    truthFromHead: false
  };

  document.body.classList.remove('truth-high');
  elHudTitle.textContent = '浴室';
  elHudTitle.classList.remove('mutated');
  elHudLoop.classList.remove('visible');

  elPlayArea.style.display = 'none';
  elTitleScreen.style.display = 'flex';
}
