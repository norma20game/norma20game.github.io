// 장면 만들기. art 폴더의 배경 위에 인물을 겹친다.
import { quiet, voiceOf } from './voca.js';
import { NAMES } from './engine.js';
import { WORLD } from './world.js';

// 그림 파일 이름. 멤버는 engine.js의 NAMES와 같은 순서다
const MATES = ['sora', 'ren', 'mio', 'takumi', 'kai', 'yuzuki', 'nagi', 'aoi', 'ryo', 'shiori', 'kenji', 'fumi', 'chika', 'daiki'];
const NPC = ['mom', 'dad', 'teacher', 'suit', 'boss', 'friend', 'transfer', 'senior', 'fan', 'partner', 'kid', 'star', 'rookie', 'doctor'];

/* ---------- 그림 파일: 배경 384 x 256, 인물 256 x 256 (art 폴더) ---------- */
const FILES = {};
const file = (n) => FILES[n] ||= Object.assign(new Image(), { src: `art/${n}.png` });
/** 그림을 다 받을 때까지 기다린다. 하나가 실패해도 게임은 계속된다 */
export const ready = (names) => Promise.all(names.map((n) => file(n).decode().catch(() => {})));
const PLACES = ['home', 'school', 'club', 'room', 'street', 'stage', 'music', 'park', 'door', 'office', 'shop', 'hospital', 'arena', 'sea', 'dusk', 'market', 'bath', 'rain', 'field', 'stadium', 'downpour', 'festival', 'festeve', 'haku', 'hakubig', ...Object.values(WORLD).map((w) => w.bg)];
const AGES = ['06', '16', '26', '40', '60'], MOODS = ['flat', 'smile', 'sad'], PLAYS = ['guitar', 'mic', 'keys'];
const ICONS = ['practice', 'write', 'live', 'promo', 'work', 'rest', 'band', 'ticket', 'study']; // 활동과 달력의 아이콘. 64 x 64
/** 다음 화면이 바로 뜨도록 나머지를 미리 받아 둔다 */
export const preload = () => ready([...PLACES.map((p) => `bg_${p}`), 'set_haku', ...['me', 'he'].flatMap((w) => [...AGES.flatMap((a) => MOODS.map((m) => `${w}${a}_${m}`)), ...PLAYS.map((p) => `${w}26_${p}`)]), ...[...MATES, ...NPC, 'friend_teen', 'love_chair', 'love_wash', 'love_chair_mid', 'love_wash_mid', 'partner_mid'].map((n) => `np_${n}`), ...ICONS.map((n) => `ic_${n}`)]);

/* 주인공의 모습. 여자는 me16_flat, 남자는 he16_flat처럼 이름의 앞만 다르다 */
let hero = 'me';
/** 지금 그릴 주인공을 정한다. 고르는 칸이 없던 때의 저장은 여자로 그린다 */
export const cast = (sex) => { hero = sex === 'm' ? 'he' : 'me'; };
const W = 384, CX = 125; // CX: 인물 그림에서 몸의 가운데
const RIM = { stage: '#c9a2ff', arena: '#ffc2f0', street: '#ffc890', door: '#ffc890', room: '#ffc890', club: '#ffc890', music: '#ffd9a0', office: '#cfe0ff', dusk: '#ffc890', stadium: '#ffb48a', downpour: '#a9c8ff', seoul: '#ffb0e6', london: '#ffe2b8', newyork: '#ffd48a', festeve: '#ffc890' }; // 어두운 곳에서 몸 가장자리에 닿는 빛
const layer = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
function rim(img, color) { const [c, g] = layer(img.width, img.height); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); return c; }

/** 장면 하나를 <canvas>에 그린다. people은 뒤에 선 사람부터 적는다. o: { place, people: [{ img, x, drop, flip }], w, h, left } */
export async function paint(canvas, o) {
  const { place, people = [], w = W, h = 220, left = 0 } = o;
  canvas.width = w * 3; canvas.height = h * 3; // 점 하나를 3칸으로 크게 찍어 어떤 화면에서도 점 크기가 고르다
  const names = [...(place ? [`bg_${place}`] : []), ...(o.set ? [o.set] : []), ...people.map((p) => p.img)];
  if (!names.every((n) => file(n).complete)) await ready(names);
  const [c, g] = layer(w, h);
  if (place && file(`bg_${place}`).width) g.drawImage(file(`bg_${place}`), -left, -Math.round((256 - h) * (o.view ? 0.05 : 0.65)));
  if (o.set && file(o.set).width) g.drawImage(file(o.set), -left, -Math.round((256 - h) * 0.65)); // 배경과 인물 사이에 세우는 것
  for (const p of people) {
    const im = file(p.img);
    if (!im.width) continue; // 받지 못한 그림은 건너뛴다
    g.save(); g.translate(p.x - left, 5 + (p.drop || 0));
    if (p.flip) g.scale(-1, 1); // 그림은 모두 오른쪽을 본다. 뒤집으면 왼쪽을 본다
    if (RIM[place]) { const r = rim(im, RIM[place]); g.globalAlpha = 0.75; g.drawImage(r, -CX - 1, 0); g.drawImage(r, -CX + 1, 0); g.drawImage(r, -CX, -1); g.globalAlpha = 1; }
    g.drawImage(im, -CX, 0); g.restore();
  }
  const out = canvas.getContext('2d'); out.imageSmoothingEnabled = false; out.drawImage(c, 0, 0, w * 3, h * 3);
}
/** 멤버 카드에 넣을 얼굴. 인물 그림에서 머리 둘레만 잘라 온다 */
export async function face(canvas, { img }) {
  canvas.width = canvas.height = 288;
  if (!file(img).complete) await ready([img]);
  const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false;
  if (file(img).width) g.drawImage(file(img), 74, img.includes('chika') ? 11 : 0, 96, 96, 0, 0, 288, 288);
}
/** 활동 그림. 배경에서 물건이 있는 자리만 잘라 온다: [배경, x, y, 크기] */
const CROP = { to_play: ['music', 25, 104, 92], to_write: ['room', 152, 72, 70], to_stage: ['stage', 142, 34, 104], to_charm: ['street', 128, 34, 78], to_mental: ['park', 32, 136, 72], to_body: ['field', 150, 90, 100], practice: ['room', 54, 112, 62], write: ['room', 152, 72, 70], live: ['stage', 142, 34, 104], promo: ['street', 262, 30, 76], work: ['shop', 296, 138, 76], rest: ['park', 32, 136, 72], street: ['street', 30, 96, 88], cover: ['stage', 274, 62, 66],
  record: ['music', 25, 104, 92], diner: ['home', 130, 88, 90], quiet: ['room', 148, 12, 78], grandma: ['sea', 92, 36, 100],
  mv: ['arena', 142, 36, 100], short: ['street', 128, 34, 78], daily: ['club', 292, 100, 80], stream: ['room', 196, 78, 74], first: ['room', 290, 104, 82] };
export async function thumb(canvas, k) {
  const [bg, x, y, z] = CROP[k], im = file(`bg_${bg}`);
  canvas.width = canvas.height = z * 3;
  if (!im.complete) await ready([`bg_${bg}`]);
  const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false;
  if (im.width) g.drawImage(im, x, y, z, z, 0, 0, z * 3, z * 3);
}

/* ---------- 게임 상태 → 장면 ---------- */
/** 주인공. 나이와 기분, 연주하는 악기로 그림 파일을 고른다 */
export function me(age, { mood = 'flat', play = '', x = W / 2 } = {}) {
  const a = age < 13 ? '06' : age < 20 ? '16' : age < 33 ? '26' : age < 56 ? '40' : '60';
  const face = mood === 'sad' || mood === 'down' ? 'sad' : mood === 'smile' ? 'smile' : 'flat';
  const drop = age < 13 ? 76 - age * 5 : age < 16 ? 10 : 0; // 어릴수록 키가 작다
  return { img: `${hero}${a}_${a === '26' && play && face !== 'sad' ? play : face}`, x, drop };
}
/** 멤버. 쉰여섯부터는 머리가 희끗한 그림을 쓴다 */
export const mate = (name, age) => ({ img: `np_${MATES[Math.max(0, NAMES.indexOf(name))]}${age < 56 ? '' : '_old'}` });
/** 주변 인물. 친구는 열세 살부터 자란 그림을 쓴다. 중학생 또래는 조금 작게 보이도록 아래로 내린다 */
const npc = (id, age) => {
  if (id === 'friend' && age < 13) return { img: 'np_friend', drop: 72 - age * 4 };
  if (['friend', 'transfer', 'senior'].includes(id)) return { img: `np_${id === 'friend' ? 'friend_teen' : id}`, drop: age < 16 ? 12 : 0 };
  return { img: `np_${id}${id === 'dad' && age >= 28 ? '_old' : ''}`, drop: id === 'kid' ? 46 : 0 };
};
const MINE = { 기타: 'guitar', 베이스: 'guitar', 드럼: '', 키보드: 'keys', 보컬: 'mic', 노래: 'mic' }; // 주인공이 연주하는 그림은 기타, 노래, 건반 세 장이다
const BACK = [[], [[272, 4]], [[222, 2], [306, 8]], [[318, 0], [205, 4], [262, 14]]]; // 멤버 수마다 서는 자리 [x, 아래로 내리는 양]
const WIDE = ['치카', '유즈키', '아오이', '소라', '시오리']; // 머리 모양이 큰 사람은 남을 가리지 않게 맨 뒤에 선다
/** 하쿠가 부르는 길에서는 같은 공연장에 하쿠가 나오는 화면을 세운 그림을 쓴다 */
const HAKU = { stage: 'haku', arena: 'hakubig' };
const OPEN = ['stadium', 'downpour', ...Object.values(WORLD).map((w) => w.bg)]; // 지붕 없는 곳에는 배경 위에 하쿠의 화면(set_haku)을 겹친다
const noOne = (s, place) => { const h = voiceOf(s) === 'haku'; return { place: h && HAKU[place] || place, people: [], set: h && OPEN.includes(place) ? 'set_haku' : '' }; };
/** 연주하는 모두. 주인공이 맨 앞에 서고 멤버는 뒤에서 주인공을 본다 */
const playing = (s, age, mood, place, play = true) => {
  if (play && quiet(s)) { if (!['club', 'room'].includes(place)) return noOne(s, place); play = false; } // 내가 노래하지 않는 길에서는 무대만 보인다
  const big = (m) => (WIDE.indexOf(m.name) + 1 || 9), all = s.members.slice(0, 3).sort((a, b) => big(a) - big(b));
  return { place, people: [...all.map((m, i) => ({ ...mate(m.name, age), x: BACK[all.length][i][0], drop: BACK[all.length][i][1], flip: true })), me(age, { mood, play: play ? MINE[s.part] ?? 'mic' : '', x: [W / 2, 112, 100, 90][all.length] })] };
};
/** 둘이 있는 장면. 상대는 오른쪽에서 이쪽을 본다 */
const withOne = (place, mine, other) => ({ place, people: other ? [{ ...other, x: 276, flip: true }, { ...mine, x: 112 }] : [{ ...mine, x: W / 2 }] });

// 사건 이름 → [장소, 함께 있는 사람, 내가 연주하는 것]
const AT = {
  k_sound: ['park'], k_inst: ['home', 'mom'], k_piano1: ['home', 'mom'], k_piano2: ['school', 'teacher', 'keys'], k_guitar1: ['room', '', 'guitar'], k_guitar2: ['room', '', 'guitar'], k_pots1: ['home', 'mom'], k_pots2: ['club'], k_soccer1: ['park', 'friend'], k_soccer2: ['park', 'friend'],
  k_bath: ['bath', 'mom'], k_rain: ['rain', 'friend'], k_market: ['market'], k_record: ['music', 'dad'], k_diner: ['home', 'mom'], k_quiet: ['room'], k_grandma: ['dusk'],
  k_radio: ['room'], k_lunch: ['school', '', 'mic'], k_tape: ['room'], k_organ: ['street', 'friend'], k_piano4: ['school', 'kid', 'keys'], k_piano5: ['school', 'teacher', 'keys'], k_guitar4: ['room', '', 'guitar'], k_guitar5: ['room', '', 'guitar'], k_pots4: ['field', 'teacher'], k_pots5: ['club', 'teacher'], k_soccer4: ['rain', 'friend'], k_soccer5: ['field', 'friend'],
  k_tree: ['stage', 'friend'], k_capsule: ['park', 'friend'], k_brave: ['stage'], k_ear: ['school', 'teacher'], k_sleeper: ['school'], k_open: ['school', 'transfer'], k_stubborn: ['school', 'teacher'], k_count: ['park', 'friend'],
  k_first: ['stage'], k_video: ['room'], k_junior: ['school'], k_oldpal: ['school', 'friend'], k_drawer: ['room'],
  p_capsule: ['park', 'friend'], p_video: ['stage', 'star'], p_organ: ['music'], p_junior: ['club', 'rookie'],
  k_youth: ['school'], k_recital: ['school', 'friend', 'mic'], k_piano3: ['school', 'teacher'], k_guitar3: ['school', 'senior', 'guitar'], k_pots3: ['school', 'friend'], k_soccer3: ['park', 'friend'], k_song: ['school', 'transfer'], k_kept: ['school'], k_turned: ['club', 'friend'], k_quit: ['street'],
  p_teacher: ['stage', 'teacher', 'mic'], p_guitar: ['room', '', 'guitar'], p_pots: ['home', 'mom'], p_soccer: ['park', 'friend'], p_kept: ['room'], p_turned: ['music'], p_quit: ['street', 'rookie'],
  b_van: ['street', '@'], b_birthday: ['door', '@'], b_fan: ['stage', 'fan'], b_school: ['school', '*'], b_recruit: ['club', 'rookie'], b_better: ['club', 'star'],
  s_zero: ['room'], s_family: ['room'], s_trend: ['room'], s_ghost: ['room'], s_producer: ['office', 'suit'], s_busk: ['street', '', 'mic'], s_lonely: ['stage'], s_fake: ['room'], s_cover: ['room', '', 'mic'], s_help: ['room'],
  c_exam: ['school', 'teacher'], c_parents: ['home', 'dad'], c_plagiar: ['room'], c_throat: ['hospital', 'doctor'], c_radio: ['room'], c_boss: ['shop', 'boss'], c_rival: ['stage', 'star'], c_letter: ['room'], c_gear: ['music'], c_friend: ['home', 'friend'], c_theft: ['street'],
  l_back: ['stage'], l_wedding: ['home', 'friend', 'mic'], l_partner: ['home', 'partner'], l_child: ['home', 'partner'], a_chair: ['stage', 'partner'], a_laundry: ['street', 'partner'], a_date: ['park', 'partner'], a_apart: ['room'], a_propose: ['market', 'partner'], a_wedding: ['home', 'partner'], a_word: ['home', 'partner'], a_years: ['sea', 'partner'], a_fold: ['stage', 'partner'], a_school: ['home'], a_stop: ['door', 'partner'], a_bakery: ['home', 'partner'], a_menu: ['market', 'partner'], a_mother: ['hospital', 'partner'], a_tickets: ['room', 'partner'], a_cups: ['home', 'partner'], lb_wed: ['club', '@'], l_kid2: ['music', 'kid'], l_ad: ['office', 'suit'], l_festival: ['festival', '*'], l_ai: ['room'], l_cover: ['room'], l_critic: ['room'], l_rookie: ['stage', 'rookie'], l_school: ['school', 'kid', 'mic'], l_disk: ['room'], l_parent: ['hospital', 'dad'], l_ear: ['hospital', 'doctor'], r_stairs: ['stage'], r_seats: ['stage'], r_calendar: ['club', '*'], r_peer: ['room'], r_shirt: ['stage', 'fan'], r_encore: ['stage', '', 'mic'], r_page: ['room'], r_tell: ['room'], r_band: ['club', '*'], r_solo: ['club'], r_monday: ['home'], r_sixty: ['street'], l_house: ['stage', 'boss'], l_book: ['room'], l_fan: ['stage', 'fan'], l_hand: ['room', '', 'guitar'],
  t_night: ['room'], t_twin: ['room'], t_one: ['room'], t_old: ['room'], t_claim: ['office', 'suit'], t_box: ['door'], t_cook: ['home', '@'], t_dot: ['park'],
  m_meeting: ['office', 'suit'], m_anime: ['room'], m_yearend: ['arena', 'star', 'mic'], m_renew: ['office', 'suit'], lb_baby: ['club', '@'], lb_move: ['street', '@'], lb_ill: ['hospital', '@'], ls_manager: ['office', 'suit'], ls_dinner: ['home'], ls_key: ['club', '', 'mic'], ls_wall: ['room'], ls_duet: ['stage', 'star', 'mic'],
  graduation: ['school'], tosolo: ['street', 'suit'], toband: ['club', 'rookie'], breakup: ['club', '*'], lostself: ['room'], leaving: ['street', '@'], burnout: ['room'], burnout2: ['room'], broke: ['street'], broke2: ['street'], dome: ['arena', 'suit'], round: ['arena', 'suit'], stadium: ['stadium', 'suit'], ten: ['office', 'suit'],
  w1_ask: ['office', 'suit'], w2_ask: ['room'], w3_ask: ['office', 'suit'], n_wax: ['office', 'suit'], n_book: ['school', 'teacher'], n_movie: ['office', 'suit'], n_prize: ['arena', 'star'], n_disguise: ['street', 'fan'], n_rookie: ['door', 'rookie'], n_like: ['room'],
  v_first: ['room'], v_human: ['room'], v_who: ['room'], v_live1: ['stage', '', 'mic'], v_live2: ['stage', '', 'mic'], v_live3: ['stage', '', 'mic'],
  v_h1: ['room'], v_h2: ['room'], v_h3: ['office', 'suit'], v_h4: ['stage', '', 'mic'], v_d1: ['room'], v_d2: ['room'], v_d3: ['hospital', 'doctor'], v_d4: ['room'], v_m1: ['room'], v_m2: ['hakubig', '', 'mic'], v_m3: ['stage', '', 'mic'], v_m4: ['door', 'rookie'],
  sm_ask: ['club', '@'], sm_out: ['office', '@'], sm_hid: ['club', '@'], sm_clash: ['club', '@'], sm_stay: ['club', '@'], sm_go: ['door', '@'], mk_face: ['room'], mk_rumor: ['room'], mk_fake: ['door'], mk_last: ['stage', '', 'mic'],
  j_drink: ['door', 'friend'], j_taiban: ['stage', 'star'], j_cheki: ['stage', 'fan'], j_oneman: ['club', '*'], j_acsta: ['room'], j_color: ['club', '@'], j_fanname: ['room'], j_lottery: ['room'], j_karaoke: ['room', '', 'mic'], j_shop: ['music', 'fan'], j_onetake: ['room', '', 'mic'], j_voca: ['room'], j_tour: ['office', 'suit'], j_tour2: ['office', 'suit'], j_tv: ['arena', 'star'], j_countdown: ['arena', '*'], ask: ['office', 'suit'], askroom: ['room'], askhome: ['home'], askguest: ['park'], askclub: ['club', 'boss'], j_release: ['street', '*'], j_edition: ['office', 'suit'], j_chart: ['music'], j_towel: ['stage', '*'], j_nightbus: ['stage', 'fan'], j_cafe: ['street', 'fan'], j_flower: ['door'], j_ema: ['park'], j_postcard: ['room'], j_theory: ['room'], j_utaite: ['room'], j_timetable: ['festival', '*'], j_bon: ['market', '', 'mic'], j_chorus: ['school'], j_citypop: ['dusk'], j_vinyl: ['music'],
  thirty: ['home'], forty: ['office', 'rookie'], reunion: ['room'], fifty: ['office', 'rookie'], major: ['office', 'suit'],
};
const PICK = { practice: ['club', 'play'], write: ['room'], live: ['stage', 'play'], promo: ['street'], work: ['shop'], rest: ['park'],
  mv: ['arena', 'play'], cover: ['room'], short: ['street'], daily: ['club', 'all'], stream: ['room'] };

/** 연인. 마흔부터는 중년 모습이다. 남자 주인공의 연인은 만난 곳에 따라 다르다: 의자를 접어 주던 사람과 빨래방에서 만난 사람 */
const lover = (s, age) => ({ img: `np_${hero === 'me' ? 'partner' : s.love?.from === '빨래방에서 만난' ? 'love_wash' : 'love_chair'}${age < 40 ? '' : '_mid'}` });

export function eventScene(s, id, age, mood = 'flat') {
  if (id.startsWith('x_')) return playing(s, age, mood, s.show?.small ? 'stage' : WORLD[s.show?.kind] ? WORLD[s.show.kind].bg : s.show?.kind === 'stadium' ? (id === 'x_rain' || s.seen.includes('x_rain') ? 'downpour' : 'stadium') : 'arena'); // 스타디움은 노을로 시작해 비가 온 뒤로는 끝까지 밤이다
  if (id === 'r_show') return playing(s, age, mood, s.fans >= 70000 ? 'arena' : 'stage');
  let [place, who = '', pose = ''] = AT[id] || [s.route === 'solo' ? 'room' : 'club', '@'];
  if (place === 'festival' && s.phase === 'outcome') place = 'festeve'; // 무대가 끝나면 해가 진다
  if (who === '*') return playing(s, age, mood, place);
  if (pose === 'mic' && quiet(s)) { pose = ''; if (!who && ['stage', 'arena', 'festival', 'festeve'].includes(place)) return noOne(s, place); }
  if (place === 'hakubig') return { place, people: [{ ...me(age, { mood, play: 'mic' }), x: 70 }] }; // 가운데의 하쿠를 가리지 않게 옆에 선다
  const m = who === '@' && (s.target ? { name: s.target } : s.members[0]);
  const other = m ? mate(m.name, age) : who === 'partner' ? lover(s, age) : NPC.includes(who) ? npc(who, age) : null;
  return withOne(place, me(age, { mood, play: PLAYS.includes(pose) ? pose : '' }), other);
}
export function pickScene(s, k, age, mood = 'flat') {
  let [place, pose] = PICK[k] || [s.route === 'solo' ? 'room' : 'club'];
  if (place === 'arena' && s.fans < 70000) place = 'stage'; // 큰 공연장은 거기에 설 만큼 알려진 뒤에만 나온다
  if (pose === 'play' || !k) return playing(s, age, mood, place, !!k); // 아직 고르지 않았으면 모두 함께 서 있기만 한다
  if (pose === 'all') return s.members.length ? playing(s, age, mood, place, false) : withOne('room', me(age, { mood }));
  if (k === 'cover') return withOne(place, me(age, { mood, play: quiet(s) ? '' : 'mic' }));
  return withOne(place, me(age, { mood: k === 'rest' ? 'smile' : mood }), k === 'rest' && s.members[0] ? mate(s.members[0].name, age) : null);
}
/** 달력의 그림. at은 [장소, 함께 있는 사람], who는 이야기 속 멤버의 이름 */
export function dayScene(s, { at: [place, with_ = ''], who }, age, mood = 'flat') {
  if (with_ === '-') return { place, people: [], view: true }; // 월드 투어의 마지막 도시는 풍경부터 보여 준다. view: 건물이 잘리지 않게 하늘 쪽을 보인다
  if (with_ === '*') return playing(s, age, mood, place, place === 'stage');
  const name = who || s.members[0]?.name;
  return withOne(place, me(age, { mood }), with_ === '@' ? name && mate(name, age) : with_ ? npc(with_, age) : null);
}
/** 이름을 짓는 화면 */
/** 처음에 고르는 두 사람 */
export const whoScene = (sex) => { cast(sex); return { place: sex === 'm' ? 'dusk' : 'park', w: 240, h: 200, left: 72, people: [me(16, { mood: 'smile' })] }; };
export const nameScene = () => ({ place: 'park', people: [me(6, { mood: 'smile' })] });

const END = { world: ['newyork', 'play'], dome: ['arena', 'play'], era: ['arena', 'play'], longrun: ['arena', 'play'], reunion: ['club', 'play'], indie: ['stage', 'play'], house: ['stage', 'play'], owner: ['stage', 'rookie'], teacher: ['school', 'kid'], writer: ['room'], uploader: ['room'], screen: ['room'], weekend: ['club', 'play'], onehit: ['street', '', 'mic'], adult: ['home'], quit: ['street'] };
export function endScene(s) {
  const [spot, who, pose = ''] = END[s.ending.id], age = s.ending.age, place = s.ending.id === 'dome' && s.flags.stadium ? 'stadium' : spot;
  if (who === 'play' && quiet(s)) return withOne(place, me(s.retired || age, { mood: 'smile' })); // 결말에는 노래하지 않는 모습으로 선다
  if (who === 'play' && s.retired && !['reunion', 'weekend'].includes(s.ending.id)) return playing(s, s.retired, 'smile', place); // 무대 위의 모습은 은퇴하던 날로 남긴다
  if (who === 'play') return playing(s, age, 'smile', place);
  return withOne(place, me(age, { mood: s.ending.id === 'quit' ? 'flat' : 'smile', play: pose === 'mic' && quiet(s) ? '' : pose }), who ? npc(who, age) : null);
}
/** 태어난 집 */
export const bornScene = (s) => ({ place: { record: 'music', diner: 'home', quiet: 'room', grandma: 'sea' }[s.home] || 'home', people: [{ ...npc('dad', 0), x: 262, flip: true }, { ...npc('mom', 0), x: 128, drop: 8 }] });
/** 열여섯의 갈림길 양쪽 */
export const roadScene = (s, r) => (r === 'band'
  ? { place: 'club', w: 176, h: 208, left: 120, people: [{ ...mate(s.applicants[0].name, 16), x: 254, drop: 2, flip: true }, me(16, { mood: 'smile', x: 166 })] }
  : { place: 'room', w: 176, h: 208, left: 90, people: [me(16, { x: 178 })] });
