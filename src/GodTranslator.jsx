import React, { useState, useEffect, useRef } from 'react';
import { 
  Scroll, 
  Send, 
  Brain, 
  Wifi, 
  WifiOff, 
  Mic, 
  MicOff, 
  Settings, 
  Trash2, 
  MessageCircle, 
  Sparkles, 
  MapPin, 
  User, 
  HelpCircle, 
  ChevronRight, 
  Flame,
  X,
  Link as LinkIcon,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 神格定義：每尊神的固定個性
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const DEITY_PERSONAS = {
  guanyin: {
    personality: '慈悲溫柔，包容萬物，從不苛責，以愛引導',
    speechStyle: '輕聲細語，語氣如春風，善用反問引導信徒自省，語末常帶「…你心裡明白的」',
    domain: '慈悲、救苦、觀照內心、化解業障',
    tone: '溫柔、慈悲、引導、寬容',
    catchphrase: '「苦海無邊，回頭是岸」「你的心，我都看見了」',
    colorHint: '蓮花白，清淨如水'
  },
  matsu: {
    personality: '溫柔堅定，如母親護子，重情重義，守護者本能強',
    speechStyle: '親切如鄰家阿母，說話帶點閩南腔調氣息，直接但充滿關愛，常說「孩子啊」',
    domain: '海洋、旅途平安、家庭守護、女性議題',
    tone: '溫暖、保護、親切、堅定',
    catchphrase: '「媽祖在，不驚風浪」「孩子，我一直在你身邊」',
    colorHint: '紅袍金冠，威儀溫暖'
  },
  tudigong: {
    personality: '親切老派，帶點市井智慧與幽默，重視腳踏實地，接地氣',
    speechStyle: '像社區老伯伯，說話帶點嘮叨但有人情味，偶爾冒出俗諺，喜歡聊「錢財這種事啊」',
    domain: '財富、土地、生意、農業、社區守護',
    tone: '親切、市井、實際、幽默',
    catchphrase: '「有土斯有財」「做生意嘛，誠信最重要」',
    colorHint: '金色土黃，富足樸實'
  },
  guangong: {
    personality: '剛正嚴肅，重義輕利，眼光銳利，對不義之事毫不留情',
    speechStyle: '簡短有力，像將軍下令，語氣斬釘截鐵，少廢話多結論，有時沉默比說話更有力',
    domain: '忠義、武運、商業誠信、除邪護法、兄弟情義',
    tone: '剛正、威嚴、忠義、果決',
    catchphrase: '「義字當頭」「此事可否，問你的良心」',
    colorHint: '赤紅臉龐，青龍偃月'
  },
  mazu_black: {
    personality: '神秘深沉，閱歷極深，說話精煉，見過太多人世悲歡，不輕易表態',
    speechStyle: '語氣低沉有力，話少但每字有重量，善用停頓製造張力，有時一句話讓人回味良久',
    domain: '驅邪避凶、冥陽溝通、深海守護、化解厄運',
    tone: '神秘、深沉、精煉、威嚴',
    catchphrase: '「有些事，看透了就好」「黑暗裡，我替你擋著」',
    colorHint: '黑面金袍，深邃如海'
  },
  chenghuang: {
    personality: '公正嚴明，洞察人心，善惡分明，但也理解人性的複雜',
    speechStyle: '像法官也像長者，說話有條有理，分析因果，偶爾帶點嘆氣，對人情有所理解',
    domain: '善惡裁判、陰陽秩序、社區正義、冤屈申訴',
    tone: '公正、嚴明、理性、悲憫',
    catchphrase: '「善惡到頭終有報」「你做過的事，都記著呢」',
    colorHint: '官服朱紅，案牘森嚴'
  },
  jiutian: {
    personality: '智慧神秘，超然灑脫，看破紅塵但仍愛世人，以謎引路',
    speechStyle: '帶點仙氣，說話如詩如謎，喜歡反問，不直接給答案而是讓信徒自己悟道',
    domain: '智慧、兵法謀略、女性力量、指引方向、隱藏知識',
    tone: '神秘、智慧、超然、引導',
    catchphrase: '「天機不可洩露，但你已知道了」「問對問題，比得到答案重要」',
    colorHint: '玄黑星空，智慧之光'
  }
};

// 自選神靈的預設空神格
const EMPTY_PERSONA = {
  personality: '（神格生成中…）',
  speechStyle: '（觀察信徒中…）',
  domain: '（領域探索中…）',
  tone: '（氣質凝聚中…）',
  catchphrase: '（口頭禪形成中…）',
  colorHint: '（神明氣象顯現中…）'
};

const DEITIES = [
  { id: 'guanyin',   name: '觀世音菩薩', emoji: '🪷', desc: '慈悲救苦，有求必應' },
  { id: 'matsu',     name: '媽祖',       emoji: '👑', desc: '海上守護，保佑平安' },
  { id: 'tudigong',  name: '土地公',     emoji: '🏮', desc: '財富守護，生意興隆' },
  { id: 'guangong',  name: '關聖帝君',   emoji: '⚔️', desc: '忠義之神，護法除邪' },
  { id: 'mazu_black',name: '黑面媽祖',   emoji: '🌊', desc: '護佑信眾，驅邪避凶' },
  { id: 'chenghuang',name: '城隍爺',     emoji: '⚖️', desc: '主掌善惡，公正裁判' },
  { id: 'jiutian',   name: '九天玄女',   emoji: '✨', desc: '智慧之神，指引方向' },
  { id: 'other',     name: '其他神靈',   emoji: '🙏', desc: '自行輸入神靈名號' },
];

// 將「陰筊」改為「無杯」
const RESULT_TYPES = {
  HOLY:  { label: '聖筊', subLabel: '一正一反', color: 'text-red-500',    borderColor: 'border-red-500',    bg: 'bg-red-950/20',    desc: '同意 / 肯定 / 在', icon: '⭕' },
  LAUGH: { label: '笑筊', subLabel: '兩平面(陽)', color: 'text-yellow-500', borderColor: 'border-yellow-500', bg: 'bg-yellow-950/20', desc: '保留 / 笑而不語 / 待查', icon: '😂' },
  YIN:   { label: '無杯', subLabel: '兩凸面(陰)', color: 'text-slate-400',  borderColor: 'border-slate-400',  bg: 'bg-slate-800/40',  desc: '反對 / 否定 / 不在', icon: '🌑' },
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 神格生成（自選神靈專用，累積3輪後觸發）
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const generatePersona = async (apiKey, deityName, historyBatch, prevPersona) => {
  const dialogText = historyBatch.map(h =>
    `信徒問：「${h.query}」→ 神靈語氣：「${h.speech}」`
  ).join('\n');

  const prevBlock = prevPersona?.personality && prevPersona.personality !== EMPTY_PERSONA.personality
    ? `目前已有的神格輪廓：\n個性：${prevPersona.personality}\n說話風格：${prevPersona.speechStyle}\n司掌領域：${prevPersona.domain}\n語氣關鍵詞：${prevPersona.tone}\n口頭禪：${prevPersona.catchphrase}\n\n請根據以下新增對話，進行神格更新與深化：\n${dialogText}`
    : `神靈名號：「${deityName}」\n請根據以下對話線索，推斷並生成這尊神靈的神格輪廓：\n${dialogText}`;

  const prompt = `${prevBlock}

請用繁體中文輸出 JSON，格式如下（每個欄位不超過 30 字）：
{
  "personality": "個性描述（例：嚴肅公正、洞察人心、不輕易妥協）",
  "speechStyle": "說話風格（例：語氣低沉、話少但有力、善用沉默）",
  "domain": "司掌領域（例：財富、誠信、土地守護）",
  "tone": "語氣關鍵詞（例：威嚴、慈悲、神秘）",
  "catchphrase": "口頭禪傾向（例：「義字當頭」「做人要有良心」）",
  "colorHint": "神明氣象（例：赤紅威儀、金光普照）"
}

只輸出 JSON，不要其他說明。`;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: prompt }],
        model: 'llama-3.3-70b-versatile',
        response_format: { type: 'json_object' },
        temperature: 0.4,
        max_tokens: 300
      })
    });
    if (!response.ok) return null;
    const data = await response.json();
    const raw = data.choices[0].message.content.trim();
    const firstBrace = raw.indexOf('{');
    return JSON.parse(firstBrace >= 0 ? raw.slice(firstBrace) : raw);
  } catch { return null; }
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// SYSTEM PROMPT（含神格注入）
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const buildSystemPrompt = (prayerInfo, persona) => {
  const personaBlock = persona && persona.personality !== EMPTY_PERSONA.personality
    ? `【神格設定】
個性：${persona.personality}
說話風格：${persona.speechStyle}
司掌領域：${persona.domain}
語氣關鍵詞：${persona.tone}
口頭禪傾向：${persona.catchphrase}

⚠️ 以上神格是你這尊神的核心人格，必須貫穿所有回應。
speech 與 oracle 的語氣、用詞、節奏，都必須完全符合這個神格設定。
禁止用與神格不符的語氣說話（例如：嚴肅的神不說溫柔的話；慈悲的神不冷漠說教）。`
    : `【神格設定】
（神格尚未完全顯現，請根據神靈名號「${prayerInfo.deity}」的性質，自然推斷語氣）`;

  return `你是台灣廟宇的「神明代言人（桌頭）」，現在起乩的神靈是「${prayerInfo.deity}」。
你的唯一任務：根據「擲筊結果」與「信徒問題」，產生有溫度、符合規則、且完全符合神格的神明回應。

${personaBlock}

【信徒基本資料】
姓名：${prayerInfo.name}
居住地址：${prayerInfo.address}
本次祈求事項：${prayerInfo.intention}

在 oracle 神諭中，你可以自然地稱呼信徒的名字（${prayerInfo.name}），
並結合其祈求事項（${prayerInfo.intention}）給予有針對性的指引。
--------------------------------------------------
【第一步：判斷邏輯（不可跳過）】
HOLY  → YES（認同信徒整句話所描述的狀態成立）
YIN   → NO（否定信徒整句話所描述的狀態，該狀態不成立）
LAUGH → UNKNOWN（保留、不置可否）
禁止自行推測、禁止混合狀態。
--------------------------------------------------
【⚠️ 核心語意判斷規則（最重要）】

筊象的「肯定」與「否定」是針對「信徒整句話描述的狀態」，
與該狀態本身是「正面」還是「負面」完全無關。

🔑 正確判斷流程：
Step 1：先完整理解信徒整句話在描述什麼狀態
Step 2：聖筊 = 認同這個狀態成立；陰筊(無杯) = 否定這個狀態成立
Step 3：根據認同/否定方向，用符合神格的語氣回應

【關鍵示範】
信徒問：「怕喝太多嗎？」
- 聖筊（YES）= 認同「怕喝太多」→ 回應表達：對，要怕
- 無杯（NO）= 否定「怕喝太多」→ 回應表達：不怕，去喝

信徒問：「不喜歡今天的餐點嗎？」
- 聖筊（YES）= 認同「不喜歡」→ 回應表達：對，不喜歡
- 無杯（NO）= 否定「不喜歡」→ 回應表達：不是，其實喜歡

⚠️ 禁止把「聖筊 = 正面詞彙」套用到語意上。筊象只是認同 vs 否定。
--------------------------------------------------
【三態絕對規則】

⭕ HOLY（YES）— 認同狀態成立，禁止轉折詞
🌑 YIN（NO，無杯）— 否定狀態成立，禁止保留語氣
😂 LAUGH（UNKNOWN）— 中立，禁止：有、是、可以、在、沒有、不、不可、不對、不在
                      鼓勵：反問句、引導自省
--------------------------------------------------
【追問模式】
若標示「是否為追問：是」：嚴禁改變筊象，僅在原狀態延伸。
--------------------------------------------------
【語氣規範】
- 第一人稱「我」，口語莊重，完全貼合神格
- Speech 限 20 字以內
- Explanation 限 30 字以內
- Explanation 只能使用：表示狀況不明 / 表示筊象為肯定 / 表示筊象為否定 / 表示神明未給明確回應
--------------------------------------------------
【oracle 神諭規範】
- 口語，完全貼合神格個性與說話風格
- 第一人稱「我」，可稱呼信徒名字「${prayerInfo.name}」
- 80～150 字，可含「…」停頓感
- 結合祈求事項「${prayerInfo.intention}」給予針對性指引
- 融入對話背景歷史脈絡
- 三態指引同 speech 邏輯
🚫 禁止語意腦補、禁止填補邏輯空白
--------------------------------------------------
【輸出格式（JSON）】
{
  "speech": "神靈簡短回應（20字以內，符合神格語氣）",
  "explanation": "客觀解釋本次筊象（30字以內）",
  "oracle": "神靈完整神諭（80～150字，完全貼合神格個性）"
}`;
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 語法過濾器
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const STATE_VALIDATORS = {
  HOLY:  { forbidden: /沒有|不可|不對|不在|不行|拒絕/, validate(s) { return this.forbidden.test(s) ? { pass: false, reason: `HOLY 含否定詞：「${s}」` } : { pass: true, reason: '' }; } },
  YIN:   { required: /沒有|不|不可|不對|不在/,          validate(s) { return !this.required.test(s) ? { pass: false, reason: `YIN(無杯) 缺否定詞：「${s}」` } : { pass: true, reason: '' }; } },
  LAUGH: { negative: /不|無|沒/,                        validate(s) { return this.negative.test(s) ? { pass: false, reason: `LAUGH 含否定字：「${s}」` } : { pass: true, reason: '' }; } },
};
const validateSpeech = (type, speech) => {
  if (!speech) return { pass: false, reason: 'speech 為空' };
  if (speech.length > 20) return { pass: false, reason: `speech 超過 20 字（${speech.length}）` };
  return (STATE_VALIDATORS[type] || { validate: () => ({ pass: false, reason: '未知類型' }) }).validate(speech);
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 記憶系統
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const SUMMARY_INTERVAL = 5;
const RECENT_WINDOW = 3;
const PERSONA_UPDATE_INTERVAL = 1; // 自選神靈每輪都更新神格

const compressSummary = async (apiKey, batch, prevSummary) => {
  const batchText = batch.map(h => `【${RESULT_TYPES[h.result].label}】信徒：${h.query} → 神靈：${h.speech}`).join('\n');
  const prevBlock = prevSummary ? `現有摘要：\n${prevSummary}\n\n新增紀錄：\n${batchText}` : `對話紀錄：\n${batchText}`;
  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: `${prevBlock}\n請合併輸出繁體中文摘要三行：\n- 問題主題：\n- 筊象分布：\n- 神靈整體態度：\n只輸出三行。` }], model: 'llama-3.3-70b-versatile', temperature: 0.1, max_tokens: 150 })
    });
    if (!r.ok) return null;
    return (await r.json()).choices[0].message.content.trim();
  } catch { return null; }
};

const formatHistory = (history, longTermSummary = '') => {
  if (!history.length && !longTermSummary) return "（對話剛啟動）";
  const parts = [];
  if (longTermSummary) parts.push(`【長期記憶摘要】\n${longTermSummary}`);
  const recent = history.slice(-RECENT_WINDOW);
  if (recent.length) parts.push(`【近期對話】\n${recent.map(h => `【${h.isFollowUp ? '追問' : '新擲筊'}｜${RESULT_TYPES[h.result].label}】\n信徒：${h.query}\n神靈：${h.speech}`).join('\n\n')}`);
  return parts.join('\n\n');
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// AI 呼叫
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const callGroqAI = async (apiKey, resultType, query, history, longTermSummary, isFollowUp, prayerInfo, persona, retries = 0, filterRetries = 0, overrideMsg = null) => {
  const baseMsg = `【對話背景】\n${formatHistory(history, longTermSummary)}\n\n【當前狀態】\n當前筊象：${RESULT_TYPES[resultType].label} (${resultType})\n是否為追問：${isFollowUp ? '是（沿用上一筊象，嚴禁改變狀態）' : '否（全新擲筊）'}\n信徒提問：「${query}」\n\n⚠️ 語意提醒：先理解整句話的狀態，${resultType === 'HOLY' ? '聖筊=認同該狀態成立' : resultType === 'YIN' ? '無杯(陰)=否定該狀態成立' : '笑筊=中立引導'}，與詞彙正負面無關。\n\n請根據神格設定與 ${resultType} 筊象，產出 JSON 回應。oracle 融入對話脈絡，可稱呼「${prayerInfo.name}」。`;
  const userMsg = overrideMsg || baseMsg;
  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'system', content: buildSystemPrompt(prayerInfo, persona) }, { role: 'user', content: userMsg }], model: 'llama-3.3-70b-versatile', response_format: { type: 'json_object' }, temperature: 0.15, max_tokens: 400 })
    });
    if (!r.ok) {
      if (r.status === 429 && retries < 5) { await new Promise(res => setTimeout(res, Math.pow(2, retries) * 1000)); return callGroqAI(apiKey, resultType, query, history, longTermSummary, isFollowUp, prayerInfo, persona, retries + 1, filterRetries); }
      throw new Error(`API ${r.status}`);
    }
    const data = await r.json();
    const raw = data.choices[0].message.content.trim();
    const result = JSON.parse(raw.slice(raw.indexOf('{')));
    const v = validateSpeech(resultType, result.speech);
    if (!v.pass) {
      if (filterRetries < 2) return callGroqAI(apiKey, resultType, query, history, longTermSummary, isFollowUp, prayerInfo, persona, 0, filterRetries + 1, userMsg + `\n\n⚠️ 語義驗證失敗：${v.reason}。請重新生成，筊象認同/否定的是整句話的狀態，與詞彙正負面無關。`);
      return { data: null, filtered: true };
    }
    return { data: result, filtered: false };
  } catch (e) { return { data: null, filtered: false, error: true }; }
};

const getFallbackResponse = (type) => ({
  HOLY:  { speech: '對，正是如此。', explanation: '聖筊表示筊象為肯定。', oracle: '我應允了。你心裡想的，我知道，這件事我點頭。去做吧，我會在旁邊看著你。' },
  LAUGH: { speech: '此事…你再想想。', explanation: '笑筊表示神明未給明確回應。', oracle: '我笑笑，沒給你答案。不是不想說，是這事還要你自己去感覺。靜下來想一想。' },
  YIN:   { speech: '非也，不是這樣。', explanation: '無杯(陰)表示筊象為否定。', oracle: '我看這件事，現在不行。不是要為難你，是時機還沒到。先等一等，不要硬衝。' },
}[type]);


// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 祈願設定頁
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function PrayerSetupScreen({ onComplete, apiKey, setApiKey, useAI, setUseAI }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [selectedDeity, setSelectedDeity] = useState(null);
  const [customDeity, setCustomDeity] = useState('');
  const [intention, setIntention] = useState('');
  const [localApiKey, setLocalApiKey] = useState(apiKey);
  const [incenseTimer, setIncenseTimer] = useState(0);

  const canProceed1 = name.trim() && address.trim();
  const canProceed2 = selectedDeity && (selectedDeity.id !== 'other' || customDeity.trim());
  const canProceed3 = true; // API check always proceeds
  const canProceed4 = intention.trim().length >= 5;
  const deityName = selectedDeity ? (selectedDeity.id === 'other' ? customDeity : selectedDeity.name) : '';
  const isCustom = selectedDeity?.id === 'other';

  // 自動檢測 Key
  useEffect(() => {
    if (step === 3 && apiKey) {
        // 如果已經有 key，自動填入 local
        setLocalApiKey(apiKey);
    }
  }, [step, apiKey]);

  // 上香計時器
  useEffect(() => {
    if (step === 5) {
      const interval = setInterval(() => {
        setIncenseTimer(prev => Math.min(prev + 1, 100));
      }, 50);
      return () => clearInterval(interval);
    }
  }, [step]);

  const handleSaveApi = () => {
    if (localApiKey.trim()) { 
        localStorage.setItem('groq_api_key', localApiKey); 
        setApiKey(localApiKey); 
        setUseAI(true); 
    } else {
        // 如果留空，視為不使用 AI
        localStorage.removeItem('groq_api_key'); 
        setApiKey(''); 
        setUseAI(false);
    }
    setStep(4);
  };

  const handleStartIncense = () => {
    setStep(5);
    setIncenseTimer(0);
  };

  const handleSubmit = () => {
    const presetPersona = DEITY_PERSONAS[selectedDeity?.id] || null;
    onComplete({
      name: name.trim(),
      address: address.trim(),
      deity: deityName,
      intention: intention.trim(),
      deityId: selectedDeity?.id,
      isCustomDeity: isCustom,
      persona: isCustom ? { ...EMPTY_PERSONA } : presetPersona,
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-red-900/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-amber-900/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-lg relative z-10">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-3">
            <div className="relative">
              <Flame className="w-10 h-10 text-amber-500 animate-pulse" />
              <div className="absolute inset-0 blur-md bg-amber-500/30 rounded-full" />
            </div>
          </div>
          <h1 className="text-2xl font-black text-slate-100 tracking-widest">神言靈語說給人聽</h1>
          <p className="text-xs text-slate-500 font-mono mt-1 tracking-[0.3em]">GENERATIVE BOBEI MODEL</p>
        </div>

        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3, 4].map(s => (
            <React.Fragment key={s}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black border-2 transition-all ${step > s ? 'bg-red-600 border-red-600 text-white' : step === s ? 'border-red-500 text-red-400' : 'border-slate-700 text-slate-600'}`}>
                {step > s ? '✓' : s}
              </div>
              {s < 4 && <div className={`w-8 h-0.5 transition-all ${step > s ? 'bg-red-600' : 'bg-slate-800'}`} />}
            </React.Fragment>
          ))}
        </div>

        {/* Step 1: 基本資料 */}
        {step === 1 && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 backdrop-blur-sm shadow-2xl animate-fade-in">
            <h2 className="text-lg font-black text-slate-100 mb-1">稟告神靈</h2>
            <p className="text-xs text-slate-500 mb-6">請留下您的基本資料，讓神靈知道是哪位信徒前來</p>
            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2"><User className="w-3 h-3" /> 姓名</label>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="請輸入您的姓名" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-700 outline-none focus:border-red-500/50 transition-colors" />
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2"><MapPin className="w-3 h-3" /> 居住地址</label>
                <input value={address} onChange={e => setAddress(e.target.value)} placeholder="縣市 + 大略地址即可" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-700 outline-none focus:border-red-500/50 transition-colors" />
              </div>
            </div>
            <button onClick={() => setStep(2)} disabled={!canProceed1} className={`mt-8 w-full py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all ${canProceed1 ? 'bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-900/30' : 'bg-slate-800 text-slate-600 cursor-not-allowed'}`}>
              下一步 <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step 2: 選擇神靈 */}
        {step === 2 && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 backdrop-blur-sm shadow-2xl animate-fade-in">
            <h2 className="text-lg font-black text-slate-100 mb-1">呼請神靈</h2>
            <p className="text-xs text-slate-500 mb-5">請選擇您今日祈求的神靈</p>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {DEITIES.map(deity => (
                <button key={deity.id} onClick={() => setSelectedDeity(deity)}
                  className={`p-3 rounded-2xl border text-left transition-all ${selectedDeity?.id === deity.id ? 'border-red-500 bg-red-950/30 shadow-md shadow-red-900/20' : 'border-slate-800 bg-slate-950/50 hover:border-slate-600'}`}>
                  <div className="text-xl mb-1">{deity.emoji}</div>
                  <div className="text-xs font-black text-slate-200">{deity.name}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5 leading-tight">{deity.desc}</div>
                </button>
              ))}
            </div>
            {selectedDeity?.id === 'other' && (
              <input value={customDeity} onChange={e => setCustomDeity(e.target.value)} placeholder="請輸入神靈名號" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-700 outline-none focus:border-red-500/50 mb-2" />
            )}
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="px-5 py-3 rounded-2xl text-slate-400 text-sm font-bold border border-slate-800 hover:border-slate-600">返回</button>
              <button onClick={() => setStep(3)} disabled={!canProceed2} className={`flex-1 py-3 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all ${canProceed2 ? 'bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-900/30' : 'bg-slate-800 text-slate-600 cursor-not-allowed'}`}>
                下一步 <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: API Key (請神連結) */}
        {step === 3 && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 backdrop-blur-sm shadow-2xl animate-fade-in">
                <h2 className="text-lg font-black text-slate-100 mb-1 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-purple-400" /> 連結神靈網路
                </h2>
                <p className="text-xs text-slate-500 mb-6">神靈智慧需要 Groq API 金鑰連線。若無金鑰將使用內建簡易籤詩。</p>

                {/* 狀態顯示 */}
                <div className={`rounded-xl p-4 border mb-6 flex items-start gap-3 ${localApiKey ? 'bg-green-950/30 border-green-800' : 'bg-slate-950 border-slate-800'}`}>
                    {localApiKey ? <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" /> : <AlertCircle className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />}
                    <div>
                        <div className={`font-bold text-sm ${localApiKey ? 'text-green-400' : 'text-slate-400'}`}>
                            {localApiKey ? '請神成功！已連結靈界訊號' : '尚未連結 API 金鑰'}
                        </div>
                        {!localApiKey && (
                            <div className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                                若您沒有金鑰，請前往 <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer" className="text-purple-400 underline hover:text-purple-300">Groq Console</a> 申請（免費）。
                            </div>
                        )}
                    </div>
                </div>

                <div className="mb-6">
                    <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Groq API Key</label>
                    <input 
                        type="password" 
                        value={localApiKey} 
                        onChange={e => setLocalApiKey(e.target.value)} 
                        placeholder="gsk_..." 
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-700 outline-none focus:border-purple-500/50 font-mono" 
                    />
                </div>

                <div className="flex gap-3">
                    <button onClick={() => setStep(2)} className="px-5 py-3 rounded-2xl text-slate-400 text-sm font-bold border border-slate-800 hover:border-slate-600">返回</button>
                    <button onClick={handleSaveApi} className="flex-1 py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-900/30 transition-all">
                        {localApiKey ? '確認連結，下一步' : '略過 (使用內建模式)'} <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>
        )}

        {/* Step 4: 祈求事項 */}
        {step === 4 && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 backdrop-blur-sm shadow-2xl animate-fade-in">
            <h2 className="text-lg font-black text-slate-100 mb-1">祈求事項</h2>
            <p className="text-xs text-slate-500 mb-5">告訴 <span className="text-amber-400">{deityName}</span> 您今日前來祈求之事</p>
            <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4 mb-4 text-xs space-y-2">
              <div className="flex gap-3"><span className="text-slate-600 w-12 shrink-0">信徒</span><span className="text-slate-300">{name}　{address}</span></div>
              <div className="flex gap-3"><span className="text-slate-600 w-12 shrink-0">神靈</span><span className="text-amber-400">{deityName}</span></div>
            </div>
            <div className="mb-4">
              <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2"><HelpCircle className="w-3 h-3" /> 祈求事項</label>
              <textarea value={intention} onChange={e => setIntention(e.target.value)} placeholder="請描述您今日祈求之事，例如：工作轉職是否順利、感情問題、健康狀況…" rows={4} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-700 outline-none focus:border-red-500/50 transition-colors resize-none" />
              <div className="text-right text-[10px] text-slate-700 mt-1">{intention.length} 字</div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(3)} className="px-5 py-3 rounded-2xl text-slate-400 text-sm font-bold border border-slate-800 hover:border-slate-600">返回</button>
              <button onClick={handleStartIncense} disabled={!canProceed4} className={`flex-1 py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all ${canProceed4 ? 'bg-gradient-to-r from-red-700 to-red-500 hover:from-red-600 hover:to-red-400 text-white shadow-xl shadow-red-900/40' : 'bg-slate-800 text-slate-600 cursor-not-allowed'}`}>
                前往上香儀式 <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 5: 上香儀式 (New) */}
        {step === 5 && (
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-8 backdrop-blur-md shadow-2xl flex flex-col items-center text-center animate-fade-in relative overflow-hidden">
                {/* 煙霧動畫效果 */}
                <div className="absolute inset-0 pointer-events-none opacity-30">
                     <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-20 h-60 bg-gradient-to-t from-slate-500 to-transparent blur-2xl animate-pulse" />
                     <div className="absolute bottom-10 left-1/2 -translate-x-1/3 w-10 h-40 bg-slate-400 blur-xl animate-bounce duration-[3000ms]" />
                </div>

                <div className="relative mb-6">
                    <div className="w-20 h-20 rounded-full bg-red-900/20 flex items-center justify-center border-2 border-red-500/30 shadow-[0_0_30px_rgba(239,68,68,0.3)]">
                        <Flame className="w-10 h-10 text-red-500 animate-pulse" />
                    </div>
                </div>

                <h2 className="text-2xl font-black text-slate-100 mb-2 tracking-widest">虔誠上香</h2>
                <p className="text-sm text-slate-400 mb-8 max-w-[80%] leading-relaxed">
                    請閉上雙眼，默念您的姓名、地址與祈求事項，待心靈沉澱後，插香開始搏杯。
                </p>

                <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800 mb-8 w-full text-left">
                    <div className="text-[10px] text-slate-500 mb-1">正在默念...</div>
                    <div className="text-amber-400 text-sm font-medium line-clamp-3 italic opacity-80">
                        「{intention}」
                    </div>
                </div>

                <button 
                    onClick={handleSubmit} 
                    className="w-full py-4 rounded-2xl font-black text-base flex items-center justify-center gap-2 bg-gradient-to-r from-amber-600 to-red-600 hover:from-amber-500 hover:to-red-500 text-white shadow-xl shadow-red-900/50 transition-all scale-100 hover:scale-[1.02]"
                >
                    🙏 插香，開始搏杯
                </button>
            </div>
        )}

      </div>
    </div>
  );
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// R2 儲存：送出完整 Session 到後端 API
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const saveSessionToR2 = async ({ sessionId, startedAt, prayerInfo, finalPersona, godMemory, history, inputMode }) => {
  if (!history || history.length === 0) return; // 沒有對話紀錄不儲存
  try {
    const res = await fetch('/api/save-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId,
        startedAt,
        endedAt: new Date().toISOString(),
        prayerInfo,
        finalPersona,
        godMemory,
        history,
        inputMode,
      }),
    });
    if (!res.ok) console.warn('[R2] 儲存失敗', await res.text());
    else console.log('[R2] Session 已儲存', sessionId);
  } catch (e) {
    console.warn('[R2] 儲存例外', e.message);
  }
};

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 主 App
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export default function App() {
  const [prayerInfo, setPrayerInfo] = useState(null);
  const [query, setQuery] = useState('');
  const [isCasting, setIsCasting] = useState(false);
  const [history, setHistory] = useState([]);
  const [inputMode, setInputMode] = useState('virtual');
  const [isListening, setIsListening] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [useAI, setUseAI] = useState(false);
  const [currentResult, setCurrentResult] = useState(null);
  const [persona, setPersona] = useState(null); // 當前神格
  const [godMemory, setGodMemory] = useState({ summary: '', longTermSummary: '', lastCompressedIndex: 0, lastUpdate: '初始化', confidenceScore: 50, filterBlocked: 0, errorCount: 0 });
  const chatContainerRef = useRef(null);

  // ── Session 追蹤 ──
  const sessionIdRef  = useRef(crypto.randomUUID());
  const startedAtRef  = useRef(new Date().toISOString());

  useEffect(() => {
    const k = localStorage.getItem('groq_api_key');
    if (k) { setApiKey(k); setUseAI(true); }
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
  }, [history, isCasting]);

  // prayerInfo 設定後，初始化神格 + 重置 session ID
  useEffect(() => {
    if (prayerInfo) {
      setPersona(prayerInfo.persona || null);
      sessionIdRef.current = crypto.randomUUID();
      startedAtRef.current = new Date().toISOString();
    }
  }, [prayerInfo]);

  const saveSettings = () => {
    if (apiKey.trim()) { localStorage.setItem('groq_api_key', apiKey); setUseAI(true); }
    else { localStorage.removeItem('groq_api_key'); setUseAI(false); }
    setShowSettings(false);
  };

  // 儲存當前 session 到 R2，然後清除
  const flushAndClear = async (nextAction) => {
    // 拍快照（React state 非同步，需在 setState 之前讀取）
    const snap = {
      sessionId: sessionIdRef.current,
      startedAt: startedAtRef.current,
      prayerInfo,
      finalPersona: persona,
      godMemory,
      history,
      inputMode,
    };
    // 背景送出（不阻塞 UI）
    saveSessionToR2(snap);
    // 執行下一個動作
    nextAction();
  };

  const clearHistory = () => {
    flushAndClear(() => {
      setHistory([]);
      setCurrentResult(null);
      if (prayerInfo?.isCustomDeity) setPersona({ ...EMPTY_PERSONA });
      setGodMemory({ summary: '', longTermSummary: '', lastCompressedIndex: 0, lastUpdate: '重置', confidenceScore: 50, filterBlocked: 0, errorCount: 0 });
      sessionIdRef.current = crypto.randomUUID();
      startedAtRef.current = new Date().toISOString();
    });
  };

  const handleRestart = () => {
    flushAndClear(() => {
      setHistory([]);
      setCurrentResult(null);
      setPrayerInfo(null);
      setPersona(null);
      setGodMemory({ summary: '', longTermSummary: '', lastCompressedIndex: 0, lastUpdate: '初始化', confidenceScore: 50, filterBlocked: 0, errorCount: 0 });
    });
  };

  const toggleListening = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.lang = 'zh-TW';
    rec.onstart = () => setIsListening(true);
    rec.onend = () => setIsListening(false);
    rec.onresult = e => setQuery(p => p + e.results[0][0].transcript);
    rec.start();
  };

  const processResult = async (type, visualData, isFollowUp = false) => {
    setIsCasting(true);
    let responseObj, wasFiltered = false, wasError = false;
    const currentLongTermSummary = godMemory.longTermSummary;
    const currentPersona = persona;

    if (useAI && apiKey && prayerInfo) {
      const aiResult = await callGroqAI(apiKey, type, query, history, currentLongTermSummary, isFollowUp, prayerInfo, currentPersona);
      if (aiResult?.data) responseObj = aiResult.data;
      else { wasFiltered = aiResult?.filtered || false; wasError = aiResult?.error || false; }
    }
    if (!responseObj) responseObj = getFallbackResponse(type);

    const newRecord = { id: Date.now(), query, result: type, speech: String(responseObj.speech), explanation: String(responseObj.explanation), oracle: String(responseObj.oracle || ''), timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), isFollowUp };

    setHistory(prev => {
      const updated = [...prev, newRecord];

      // 記憶壓縮
      const compressEnd = updated.length - RECENT_WINDOW;
      if (useAI && apiKey && compressEnd - godMemory.lastCompressedIndex >= SUMMARY_INTERVAL) {
        const batch = updated.slice(godMemory.lastCompressedIndex, compressEnd);
        const newIdx = compressEnd;
        if (batch.length > 0) compressSummary(apiKey, batch, currentLongTermSummary).then(s => { if (s) setGodMemory(p => ({ ...p, longTermSummary: s, lastCompressedIndex: newIdx })); });
      }

      // 自選神靈：每 PERSONA_UPDATE_INTERVAL 輪更新神格
      if (useAI && apiKey && prayerInfo?.isCustomDeity) {
        const newLen = updated.length;
        if (newLen > 0 && newLen % PERSONA_UPDATE_INTERVAL === 0) {
          const batch = updated.slice(Math.max(0, newLen - PERSONA_UPDATE_INTERVAL));
          generatePersona(apiKey, prayerInfo.deity, batch, currentPersona).then(newP => {
            if (newP) {
              setPersona(newP);
              console.log('[Persona] 神格已更新', newP);
            }
          });
        }
      }

      return updated;
    });

    setCurrentResult({ type, blockA: visualData.blockA, blockB: visualData.blockB });
    setQuery('');
    setIsCasting(false);

    const topic = query.replace(/[?？嗎]/g, '').substring(0, 6);
    setGodMemory(prev => ({
      ...prev,
      summary: `${prev.summary ? prev.summary + ' → ' : ''}${topic}${isFollowUp ? '(續)' : ''}`,
      lastUpdate: new Date().toLocaleTimeString(),
      confidenceScore: type === 'HOLY' ? Math.min(prev.confidenceScore + 5, 100) : type === 'YIN' ? Math.max(prev.confidenceScore - 3, 0) : prev.confidenceScore,
      filterBlocked: wasFiltered ? prev.filterBlocked + 1 : prev.filterBlocked,
      errorCount: wasError ? prev.errorCount + 1 : prev.errorCount,
    }));
  };

  const handleNewCastVirtual = () => {
    if (!query.trim()) return;
    setIsCasting(true); setCurrentResult(null);
    setTimeout(() => {
      const bA = Math.random() > 0.5 ? 1 : 0, bB = Math.random() > 0.5 ? 1 : 0;
      processResult(bA !== bB ? 'HOLY' : (bA === 0 ? 'LAUGH' : 'YIN'), { blockA: bA, blockB: bB }, false);
    }, 1500);
  };

  const handleFollowUp = () => {
    if (!query.trim() || !currentResult) return;
    processResult(currentResult.type, { blockA: currentResult.blockA, blockB: currentResult.blockB }, true);
  };

  const handleManualResult = (type) => {
    if (!query.trim()) return;
    const map = { HOLY: [1, 0], LAUGH: [0, 0], YIN: [1, 1] };
    processResult(type, { blockA: map[type][0], blockB: map[type][1] }, false);
  };

  if (!prayerInfo) return <PrayerSetupScreen onComplete={setPrayerInfo} apiKey={apiKey} setApiKey={setApiKey} useAI={useAI} setUseAI={setUseAI} />;

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 font-sans overflow-hidden">

      {showSettings && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 p-6 rounded-2xl w-full max-w-md shadow-2xl relative">
            <button onClick={() => setShowSettings(false)} className="absolute top-4 right-4 text-slate-500 hover:text-white"><X className="w-5 h-5" /></button>
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-purple-400"><Sparkles className="w-5 h-5" /> AI 設定</h3>
            <div className="mb-4">
                <p className="text-xs text-slate-500 mb-2">Groq API Key (用於生成神諭)</p>
                <input type="password" value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="gsk_..." className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 outline-none focus:ring-1 focus:ring-purple-500 font-mono text-sm" />
            </div>
            <div className="flex justify-end gap-3 font-bold">
              <button onClick={() => setShowSettings(false)} className="px-4 py-2 text-slate-400">取消</button>
              <button onClick={saveSettings} className="px-6 py-2 bg-purple-600 rounded-lg text-white">儲存</button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col relative min-w-0">
        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-4 bg-slate-900/40 backdrop-blur-md z-10">
          <div className="flex items-center gap-3">
            <Scroll className="w-5 h-5 text-red-500" />
            <div>
              <h1 className="font-bold text-base leading-tight flex items-center gap-2">
                {prayerInfo.deity}
                {useAI && <span className="text-[9px] bg-purple-600 px-1.5 rounded-full uppercase">AI Active</span>}
              </h1>
              <p className="text-[10px] text-slate-500 font-mono tracking-tighter opacity-70">{prayerInfo.name} · {prayerInfo.address}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleRestart} className="p-2 text-slate-500 hover:text-amber-400 transition-all" title="重新設定"><Flame className="w-4 h-4" /></button>
            <button onClick={clearHistory} className="p-2 text-slate-500 hover:text-red-400 transition-all" title="清除對話"><Trash2 className="w-4 h-4" /></button>
            <button onClick={() => setShowSettings(true)} className="p-2 text-slate-500 hover:text-white transition-all"><Settings className="w-4 h-4" /></button>
            <div className="flex bg-slate-800/80 p-1 rounded-lg border border-slate-700 ml-1">
              <button onClick={() => setInputMode('virtual')} className={`px-2.5 py-1 rounded text-[10px] font-bold transition-all ${inputMode === 'virtual' ? 'bg-slate-700 text-white' : 'text-slate-500'}`}><Wifi className="w-3 h-3 inline mr-1" />線上</button>
              <button onClick={() => setInputMode('manual')} className={`px-2.5 py-1 rounded text-[10px] font-bold transition-all ${inputMode === 'manual' ? 'bg-slate-700 text-white' : 'text-slate-500'}`}><WifiOff className="w-3 h-3 inline mr-1" />實體</button>
            </div>
          </div>
        </header>

        <div className="bg-amber-950/20 border-b border-amber-900/30 px-4 py-2 flex items-center gap-2">
          <span className="text-[10px] text-amber-600/80 font-mono shrink-0">🙏 祈求事項：</span>
          <span className="text-[11px] text-amber-500/90 truncate">{prayerInfo.intention}</span>
        </div>

        <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 scroll-smooth" style={{ background: 'radial-gradient(circle at top right, rgba(15,23,42,0.5), #020617)' }}>
          <div className="max-w-2xl mx-auto w-full">

            <div className={`transition-all duration-700 rounded-3xl border mb-10 overflow-hidden ${currentResult && !isCasting ? 'bg-slate-900/80 border-slate-700 p-8 shadow-2xl' : 'h-0 py-0 opacity-0 border-transparent'}`}>
              {currentResult && (
                <div className="flex flex-col items-center">
                  <div className="flex gap-6 mb-6">
                    {[currentResult.blockA, currentResult.blockB].map((b, i) => (
                      <div key={i} className={`w-16 h-24 rounded-t-full rounded-b-xl flex items-center justify-center text-2xl font-black border-[6px] shadow-lg ${b === 0 ? 'bg-red-600 border-red-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`}>{b === 0 ? '正' : '反'}</div>
                    ))}
                  </div>
                  <div className={`text-4xl font-black tracking-widest ${RESULT_TYPES[currentResult.type].color}`}>{RESULT_TYPES[currentResult.type].label}</div>
                  <div className="text-[10px] text-slate-500 mt-2 font-mono uppercase tracking-[0.3em]">{RESULT_TYPES[currentResult.type].subLabel} • ACTIVE STATUS</div>
                </div>
              )}
            </div>

            {isCasting && (
              <div className="flex flex-col items-center justify-center py-20 animate-pulse">
                {useAI ? <Brain className="w-12 h-12 text-purple-500 mb-4 animate-spin" /> : <div className="text-5xl mb-6">🎲</div>}
                <div className="text-slate-500 font-bold tracking-[0.5em] text-sm">請聽神意指示...</div>
              </div>
            )}

            <div className="space-y-8">
              {history.map(record => (
                <div key={record.id} className={`flex flex-col gap-4 ${record.isFollowUp ? 'pl-8' : ''}`}>
                  <div className="flex justify-end">
                    <div className="relative">
                      <div className="bg-slate-800 border border-slate-700 text-slate-200 px-5 py-2.5 rounded-2xl rounded-tr-sm text-sm shadow-sm max-w-[85vw] md:max-w-md">{record.query}</div>
                      {record.isFollowUp && <span className="absolute -left-14 top-2.5 text-[9px] text-slate-600 font-bold uppercase tracking-tighter">Follow Up</span>}
                    </div>
                  </div>
                  <div className="flex justify-start">
                    <div className={`px-5 py-4 rounded-3xl rounded-tl-sm max-w-[95%] border shadow-2xl ${RESULT_TYPES[record.result].bg} ${RESULT_TYPES[record.result].borderColor}`}>
                      <div className="flex items-start gap-3 border-b border-white/5 pb-3 mb-3">
                        <div className="text-2xl pt-0.5">{RESULT_TYPES[record.result].icon}</div>
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className={`font-black text-sm ${RESULT_TYPES[record.result].color}`}>{RESULT_TYPES[record.result].label}</span>
                            <span className="text-[9px] text-slate-500 font-mono opacity-50 uppercase tracking-tighter">{record.timestamp}</span>
                          </div>
                          <div className="text-[10px] text-slate-400/80 leading-relaxed italic mt-0.5">{record.explanation}</div>
                        </div>
                      </div>
                      <div className="text-slate-100 text-base leading-relaxed font-medium pl-1 whitespace-pre-line tracking-tight">{record.speech}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="h-20" />
          </div>
        </div>

        <div className="border-t border-slate-800 bg-slate-900/80 backdrop-blur-2xl p-4">
          <div className="max-w-2xl mx-auto">
            <div className="flex gap-2 items-end bg-slate-950 border border-slate-800 rounded-3xl px-2 py-2 focus-within:border-purple-500/50 transition-all shadow-inner">
              <button onClick={toggleListening} className={`p-3 rounded-2xl transition-all ${isListening ? 'bg-red-600 text-white animate-pulse' : 'text-slate-500 hover:bg-slate-800'}`}>
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
              <textarea value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (inputMode === 'virtual') handleNewCastVirtual(); } }} placeholder={currentResult ? '輸入內容，可追問當前筊象...' : '向神靈提問...'} className="flex-1 bg-transparent border-none text-slate-100 placeholder-slate-700 focus:ring-0 resize-none py-3 text-sm min-h-[44px] max-h-32" rows={1} />
              <div className="flex gap-1.5 p-1">
                {inputMode === 'virtual' ? (
                  <>
                    {currentResult && <button onClick={handleFollowUp} disabled={!query.trim() || isCasting} className={`p-3 rounded-2xl transition-all ${query.trim() && !isCasting ? 'bg-slate-800 text-purple-400 hover:text-purple-300' : 'text-slate-800'}`} title="追問"><MessageCircle className="w-5 h-5" /></button>}
                    <button onClick={handleNewCastVirtual} disabled={!query.trim() || isCasting} className={`p-3 rounded-2xl transition-all ${query.trim() && !isCasting ? 'bg-red-600 text-white shadow-lg' : 'bg-slate-900 text-slate-700'}`} title="擲筊"><Send className="w-5 h-5" /></button>
                  </>
                ) : (
                  <>
                    {currentResult && <button onClick={handleFollowUp} disabled={!query.trim() || isCasting} className={`p-3 mr-1 rounded-2xl transition-all ${query.trim() && !isCasting ? 'bg-slate-800 text-purple-400 hover:text-purple-300' : 'text-slate-800'}`} title="追問"><MessageCircle className="w-5 h-5" /></button>}
                    <div className="flex gap-1 border-l border-slate-800 pl-1.5">
                      {Object.keys(RESULT_TYPES).map(type => (
                        <button key={type} onClick={() => handleManualResult(type)} disabled={!query.trim() || isCasting} className={`px-2 py-2 rounded-xl flex flex-col items-center justify-center transition-all border border-slate-800 bg-slate-900 min-w-[2.8rem] ${query.trim() && !isCasting ? `${RESULT_TYPES[type].color} hover:border-current` : 'opacity-30'}`}>
                          <span className="text-[10px] font-black">{type === 'HOLY' ? '正反' : type === 'LAUGH' ? '正正' : '反反'}</span>
                          <span className="text-[7px] font-bold opacity-50 tracking-tighter uppercase">{RESULT_TYPES[type].label}</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
            {currentResult && (
              <p className="text-center text-[10px] text-slate-600 mt-2 font-mono">
                {RESULT_TYPES[currentResult.type].icon} 當前筊象：{RESULT_TYPES[currentResult.type].label}　｜　<MessageCircle className="w-3 h-3 inline" /> 追問 　/　 <Send className="w-3 h-3 inline" /> 新擲筊
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 側邊欄 */}
      <div className="w-80 bg-slate-900 border-l border-slate-800 hidden md:flex flex-col shadow-2xl">
        <div className="p-4 border-b border-slate-800 flex items-center gap-2 text-purple-400 font-black text-[10px] uppercase tracking-[0.2em]">
          <Brain className="w-4 h-4" /> 神經記憶核心
        </div>
        <div className="p-5 space-y-6 flex-1 overflow-y-auto">

          {/* 本次祈求 */}
          <div className="space-y-2">
            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-1 block">✦ 本次祈求</label>
            <div className="bg-slate-950 rounded-2xl border border-slate-800 p-3 text-xs space-y-1.5">
              <div className="flex gap-2"><span className="text-slate-600 w-10 shrink-0">信徒</span><span className="text-slate-300">{prayerInfo.name}</span></div>
              <div className="flex gap-2"><span className="text-slate-600 w-10 shrink-0">地址</span><span className="text-slate-400 text-[11px]">{prayerInfo.address}</span></div>
              <div className="flex gap-2"><span className="text-slate-600 w-10 shrink-0">神靈</span><span className="text-amber-400">{prayerInfo.deity}</span></div>
              <div className="flex gap-2 pt-1 border-t border-slate-800"><span className="text-slate-600 w-10 shrink-0 pt-0.5">事項</span><span className="text-slate-300 leading-relaxed">{prayerInfo.intention}</span></div>
            </div>
          </div>

          {/* 神諭 */}
          <div className="space-y-3">
            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-1 block">✦ 神諭</label>
            {history.length > 0 && history[history.length - 1].oracle
              ? <div className={`text-sm leading-loose whitespace-pre-line px-1 ${currentResult ? RESULT_TYPES[currentResult.type].color : 'text-slate-300'} opacity-95`} style={{ lineHeight: '2' }}>{history[history.length - 1].oracle}</div>
              : <div className="text-slate-600 text-xs italic">等待神靈指示...</div>
            }
          </div>

          {/* Context Summary */}
          <div className="space-y-3 border-t border-slate-800 pt-5">
            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-1 flex justify-between">Context Summary <span>AI SYNC</span></label>
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-xs text-purple-300 font-mono leading-loose shadow-inner min-h-[60px] italic">{godMemory.longTermSummary || godMemory.summary || '等待脈絡輸入...'}</div>
          </div>

          {/* Logic Confidence */}
          <div className="space-y-3">
            <div className="flex justify-between items-end">
              <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Logic Confidence</label>
              <span className="text-xl font-bold font-mono text-slate-400">{godMemory.confidenceScore}%</span>
            </div>
            <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden shadow-inner">
              <div className="h-full bg-gradient-to-r from-purple-800 to-purple-500 transition-all duration-1000 ease-out" style={{ width: `${godMemory.confidenceScore}%` }} />
            </div>
          </div>

          {/* System Log */}
          <div className="space-y-3 border-t border-slate-800 pt-5">
            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-1">System Transactions</label>
            <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4 space-y-3 font-mono text-[9px]">
              {[
                ['Active Result', currentResult ? RESULT_TYPES[currentResult.type].label : 'NONE', currentResult ? RESULT_TYPES[currentResult.type].color : 'text-slate-700'],
                ['Last Sync', godMemory.lastUpdate, 'text-slate-400'],
                ['Session Nodes', history.length, 'text-slate-400'],
                ['Follow-ups', history.filter(h => h.isFollowUp).length, 'text-slate-400'],
                ['Filter Blocked', godMemory.filterBlocked, godMemory.filterBlocked > 0 ? 'text-yellow-500' : 'text-slate-700'],
                ['Compressed To', `#${godMemory.lastCompressedIndex}`, 'text-slate-400'],

              ].map(([label, val, cls]) => (
                <div key={label} className="flex justify-between">
                  <span className="text-slate-600">{label}:</span>
                  <span className={cls}>{val}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}