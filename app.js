const firebaseConfig = {
  apiKey: "AIzaSyDocCZzmfM8iLWFsMhDKWgHeOKYMI1q4ng",
  authDomain: ["lxc-chess", "firebaseapp", "com"].join("."),
  databaseURL: "https://" + ["lxc-chess-default-rtdb", "europe-west1", "firebasedatabase", "app"].join("."),
  projectId: "lxc-chess",
  storageBucket: ["lxc-chess", "firebasestorage", "app"].join("."),
  messagingSenderId: "304644236881",
  appId: "1:304644236881:web:3b4db07e605ad2fb743a70"
};

let auth = null, db = null;
try { firebase.initializeApp(firebaseConfig); auth = firebase.auth(); db = firebase.database(); } catch (e) {}

const BOTS = new Array(
  { elo: 100, name: "Barnaby", avatar: "😴", tier: 1, depth: 1, blunder: 0.75 },
  { elo: 200, name: "Tilly", avatar: "🎲", tier: 1, depth: 1, blunder: 0.65 },
  { elo: 300, name: "Ollie", avatar: "🐣", tier: 1, depth: 1, blunder: 0.55 },
  { elo: 400, name: "Pip", avatar: "🐾", tier: 1, depth: 1, blunder: 0.48 },
  { elo: 500, name: "Rosie", avatar: "🌷", tier: 1, depth: 1, blunder: 0.42 },
  { elo: 600, name: "Charlie", avatar: "🎈", tier: 1, depth: 1, blunder: 0.35 },
  { elo: 700, name: "Leo", avatar: "⚡", tier: 2, depth: 2, blunder: 0.28 },
  { elo: 800, name: "Nora", avatar: "🧭", tier: 2, depth: 2, blunder: 0.22 },
  { elo: 900, name: "Sam", avatar: "🏰", tier: 2, depth: 2, blunder: 0.17 },
  { elo: 1000, name: "Maya", avatar: "🛡️", tier: 2, depth: 2, blunder: 0.12 },
  { elo: 1100, name: "Enzo", avatar: "🎯", tier: 2, depth: 2, blunder: 0.08 },
  { elo: 1200, name: "Chloe", avatar: "🐴", tier: 2, depth: 2, blunder: 0.05 },
  { elo: 1300, name: "Marcus", avatar: "🗼", tier: 3, depth: 2, blunder: 0.03 },
  { elo: 1400, name: "Viktor", avatar: "⚔️", tier: 3, depth: 3, blunder: 0.01 },
  { elo: 1500, name: "Iris", avatar: "🔮", tier: 3, depth: 3, blunder: 0.0 },
  { elo: 1600, name: "Damon", avatar: "🧱", tier: 3, depth: 3, blunder: 0.0 },
  { elo: 1700, name: "Freya", avatar: "🔥", tier: 3, depth: 3, blunder: 0.0 },
  { elo: 1800, name: "Aurelius", avatar: "👑", tier: 3, depth: 3, blunder: 0.0 },
  { elo: 1900, name: "Soren", avatar: "🐺", tier: 4, depth: 3, blunder: 0.0 },
  { elo: 2000, name: "Elena", avatar: "💎", tier: 4, depth: 3, blunder: 0.0 },
  { elo: 2100, name: "Julian", avatar: "🎓", tier: 4, depth: 3, blunder: 0.0 },
  { elo: 2200, name: "Selena", avatar: "🌙", tier: 4, depth: 3, blunder: 0.0 },
  { elo: 2300, name: "Nikolai", avatar: "❄️", tier: 4, depth: 3, blunder: 0.0 },
  { elo: 2400, name: "Astrid", avatar: "⭐", tier: 4, depth: 4, blunder: 0.0 },
  { elo: 2500, name: "Magnus-Lite", avatar: "🦁", tier: 5, depth: 4, blunder: 0.0 },
  { elo: 2600, name: "GM Kael", avatar: "🏆", tier: 5, depth: 4, blunder: 0.0 },
  { elo: 2700, name: "GM Valencia", avatar: "🌟", tier: 5, depth: 4, blunder: 0.0 },
  { elo: 2800, name: "GM Vesper", avatar: "👁️", tier: 5, depth: 4, blunder: 0.0 },
  { elo: 2900, name: "AETHER-9", avatar: "🧠", tier: 5, depth: 4, blunder: 0.0 },
  { elo: 3000, name: "OMEGA-LXC", avatar: "🤖", tier: 5, depth: 4, blunder: 0.0 }
);

const PUZZLES = new Array(
  { fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", sol: "Qxf7#", rating: 900, title: "Scholar's Mate Finish (Mate in 1)" },
  { fen: "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1", sol: "Rd8#", rating: 1000, title: "Back Rank Checkmate (Mate in 1)" },
  { fen: "r2qkb1r/pp2nppp/3p4/2pNN1B1/2BnP3/3P4/PPP2PPP/R2bK2R w KQkq - 1 9", sol: "Nf6+", rating: 1350, title: "Légal's Tactical Strike" },
  { fen: "r1b1k2r/ppppqppp/2n5/4P3/2B5/5N2/PPP2PPP/RN1Q1RK1 b kq - 0 7", sol: "Nxe5", rating: 1100, title: "Win the Center Pawn" },
  { fen: "5rk1/pp4pp/4p3/2R3Q1/3n4/8/PP3PPP/6K1 w - - 0 1", sol: "Rc7", rating: 1450, title: "Seventh Rank Invasion" },
  { fen: "4r1k1/pp3ppp/8/8/8/2B5/PP3PPP/4R1K1 w - - 0 1", sol: "Rxe8#", rating: 1050, title: "Open File Back-Rank Mate" },
  { fen: "2r3k1/5ppp/p7/1p6/8/1P2Q3/P4PPP/6K1 w - - 0 1", sol: "Qe8+", rating: 1150, title: "Queen Back-Rank Deflection" },
  { fen: "3r2k1/pp3ppp/8/8/8/4B3/PP3PPP/3R2K1 w - - 0 1", sol: "Rxd8#", rating: 1000, title: "Clean Rook Finish" }
);

const OPENINGS = {
  "e4 e5 Nf3 Nc6 Bc4": "Italian Game", "e4 e5 Nf3 Nc6 Bb5": "Ruy Lopez",
  "e4 c5": "Sicilian Defense", "e4 e6": "French Defense", "e4 c6": "Caro-Kann Defense",
  "d4 d5 c4": "Queen's Gambit", "d4 Nf6 c4 g6": "King's Indian Defense", "e4 d5": "Scandinavian Defense"
};

const ACHIEVEMENTS = new Array(
  { id: "first_win", title: "First Victory", desc: "Win your first game on LXC.chess" },
  { id: "ddlc_win", title: "Literature Club President", desc: "Win using the DDLC theme & pieces" },
  { id: "marvel_win", title: "Earth's Mightiest Tactician", desc: "Win using the Marvel piece set" },
  { id: "puzzle_master", title: "Tactical Sharpness", desc: "Solve a Daily or Normal Tactical Puzzle" },
  { id: "club_1500", title: "Club Tactician", desc: "Defeat a 1500+ Elo bot" },
  { id: "gm_2600", title: "Grandmaster Slayer", desc: "Defeat a 2600+ Elo bot" },
  { id: "online_gg", title: "Friendly Rivalry", desc: "Complete an online match with a friend" }
);

let game = new Chess(), selectedBot = BOTS.at(9), activeMatchBot = BOTS.at(9), playerColor = "w", mode = "bot";
let activePuzzle = null, isDailyPuzzle = false, matchInProgress = false, onlineRoomId = null, incomingInvite = null;
let selectedSq = null, pendingPromo = null, reviewMode = false, reviewFrames = new Array(), reviewIdx = 0;
let wTime = 0, bTime = 0, incTime = 0, clockTimer = null;

let profile = JSON.parse(localStorage.getItem("lxc_profile") || "null") || {
  uid: null, username: "Guest", elos: { bullet: 1200, blitz: 1200, rapid: 1200, classical: 1200, puzzle: 1200 },
  dailyDoneDate: "", streak: 0, defeated: new Array(), achievements: new Array(), archive: new Array()
};
if (!profile.elos) profile.elos = { bullet: 1200, blitz: 1200, rapid: 1200, classical: 1200, puzzle: 1200 };

function getTimeCategory() {
  const v = document.getElementById("selTime") ? document.getElementById("selTime").value : "0";
  return v === "60|0" ? "bullet" : v === "180|2" ? "blitz" : v === "600|0" ? "rapid" : "classical";
}
function getActiveElo() { return mode === "puzzle" ? profile.elos.puzzle : (profile.elos[getTimeCategory()] || 1200); }

let audioCtx = null;
function playSfx(kind) {
  const chk = document.getElementById("chkSound");
  if (chk && !chk.checked) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain(), now = audioCtx.currentTime;
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.type = kind === "capture" ? "sawtooth" : "triangle";
    osc.frequency.setValueAtTime(kind === "win" ? 520 : kind === "check" ? 600 : 180, now);
    osc.frequency.exponentialRampToValueAtTime(kind === "win" ? 780 : 75, now + 0.12);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.start(now); osc.stop(now + 0.15);
  } catch (e) {}
}

window.goPage = function (id, btn) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  if (btn) { document.querySelectorAll("nav button").forEach(b => b.classList.remove("active")); btn.classList.add("active"); }
  if (id === "p-trophies") renderTrophies();
};
window.toggleModal = function (id, show) { document.getElementById(id).classList.toggle("open", show); };
window.updateEvalVisibility = function () {
  const bar = document.getElementById("evalBar"), allowed = document.getElementById("chkEval").checked;
  bar.classList.toggle("locked", (mode === "online" && !reviewMode) || !allowed);
};
window.setDdlcTheme = function () {
  document.getElementById("selBoard").value = "ddlc"; document.getElementById("selPieces").value = "ddlc";
  applyTheme(); playSfx("win"); alert("Doki Doki Literature Club theme & pieces equipped!");
};
window.setMarvelTheme = function () {
  document.getElementById("selBoard").value = "marvel"; document.getElementById("selPieces").value = "marvel";
  applyTheme(); playSfx("win"); alert("Marvel Stark Tech board & Avengers vs Villains pieces equipped!");
};
window.applyTheme = function () {
  const b = document.getElementById("selBoard").value, r = document.documentElement.style;
  const t = { wood: new Array("#F0D9B5","#B58863"), green: new Array("#EEEED2","#769656"), blue: new Array("#DEE3E6","#8CA2AD"), marvel: new Array("#F5E6D3","#9E2A2B"), ddlc: new Array("#FFEEF5","#E498BA"), cyber: new Array("#1E293B","#0F172A"), ice: new Array("#E0F2FE","#38BDF8"), volcano: new Array("#44403C","#1C1917"), emerald: new Array("#ECFDF5","#047857") };
  r.setProperty("--light", t[b] ? t[b].at(0) : document.getElementById("colLight").value);
  r.setProperty("--dark", t[b] ? t[b].at(1) : document.getElementById("colDark").value);
  renderBoard();
};

const PATHS = {
  p: "M32 82 L68 82 L64 73 L36 73 Z M39 73 L43 48 L57 48 L61 73 Z M50 22 A14 14 0 1 0 50 50 A14 14 0 1 0 50 22 Z",
  r: "M27 82 L73 82 L68 72 L32 72 Z M35 72 L38 38 L62 38 L65 72 Z M31 38 L31 22 L40 22 L40 29 L46 29 L46 22 L54 22 L54 29 L60 29 L60 22 L69 22 L69 38 Z",
  n: "M27 82 L73 82 L68 72 L32 72 Z M36 72 L36 48 L28 38 L44 20 L65 30 L69 48 L54 50 L64 72 Z",
  b: "M27 82 L73 82 L68 72 L32 72 Z M36 72 L42 46 L58 46 L64 72 Z M50 18 C36 28 36 44 50 48 C64 44 64 28 50 18 Z M50 10 A5 5 0 1 0 50 20 A5 5 0 1 0 50 10 Z",
  q: "M26 82 L74 82 L69 72 L31 72 Z M33 72 L24 32 L40 46 L50 24 L60 46 L76 32 L67 72 Z",
  k: "M26 82 L74 82 L69 72 L31 72 Z M34 72 L32 38 L68 38 L66 72 Z M47 14 L53 14 L53 38 L47 38 Z M40 21 L60 21 L60 27 L40 27 Z"
};

function createPieceSvg(type, color) {
  const style = document.getElementById("selPieces").value, isW = color === "w";
  let fill = isW ? "#FAF8F2" : "#25272D", stroke = isW ? "#222226" : "#DCDCE2", badge = "";
  if (style === "marvel") {
    const wc = { k:"#D92B2B", q:"#1D4ED8", r:"#64748B", n:"#EF4444", b:"#7C3AED", p:"#2563EB" };
const bc = { k:"#581C87", q:"#991B1B", r:"#374151", n:"#111827", b:"#15803D", p:"#166534" };
const wb = { k:"IM", q:"CA", r:"TH", n:"SM", b:"DS", p:"A" }, bb = { k:"TH", q:"SW", r:"UL", n:"VN", b:"LK", p:"H" };
fill = isW ? wc[type] : bc[type]; stroke = isW ? "#FACC15" : "#F87171"; badge = isW ? wb[type] : bb[type];
} else if (style === "ddlc") {
fill = isW ? "#FFF0F6" : "#3B1E40"; stroke = isW ? "#B94B7D" : "#FF87B9";
} else if (style === "neon") { fill = isW ? "#0F172A" : "#1E1B4B"; stroke = isW ? "#22D3EE" : "#F472B6"; }
else if (style === "royal") { fill = isW ? "#FFFBEB" : "#18181B"; stroke = "#D97706"; }
else if (style === "glass") { fill = isW ? "rgba(255,255,255,0.78)" : "rgba(30,41,59,0.82)"; stroke = isW ? "#0284C7" : "#94A3B8"; }
else if (style === "minimal") { fill = isW ? "#F8FAFC" : "#0F172A"; stroke = isW ? "#334155" : "#CBD5E1"; badge = type.toUpperCase(); }
else if (style === "custom") { fill = isW ? document.getElementById("colW").value : document.getElementById("colB").value; }
const ns = ["http:/", ["www","w3","org"].join("."), "2000", "svg"].join("/");
const svg = document.createElementNS(ns, "svg");
svg.setAttribute("class", "piece"); svg.setAttribute("viewBox", "0 0 100 100");
const el = document.createElementNS(ns, style === "minimal" ? "circle" : "path");
if (style === "minimal") { el.setAttribute("cx","50"); el.setAttribute("cy","50"); el.setAttribute("r","36"); }
else el.setAttribute("d", PATHS[type]);
el.setAttribute("fill", fill); el.setAttribute("stroke", stroke); el.setAttribute("stroke-width", "4.2");
svg.appendChild(el);
if (badge) {
const t = document.createElementNS(ns, "text");
t.setAttribute("x","50"); t.setAttribute("y","58"); t.setAttribute("text-anchor","middle");
t.setAttribute("font-size", style === "minimal" ? "26" : "12"); t.setAttribute("font-weight","900");
t.setAttribute("fill", style === "marvel" ? "#FFF" : stroke); t.textContent = badge;
svg.appendChild(t);
}
return svg;
}
function renderBoard() {
const boardEl = document.getElementById("board"); boardEl.innerHTML = "";
const state = reviewMode ? reviewFrames.at(reviewIdx).board : game.board();
const legal = (!reviewMode && matchInProgress && selectedSq) ? game.moves({ square: selectedSq, verbose: true }).map(m => m.to) : new Array();
const hist = game.history({ verbose: true }), last = hist.length ? hist.at(hist.length - 1) : null;
for (let r = 0; r < 8; r++) {
for (let c = 0; c < 8; c++) {
const br = playerColor === "w" ? r : 7 - r, bc = playerColor === "w" ? c : 7 - c;
const sqName = "abcdefgh".charAt(bc) + (8 - br), cell = state.at(br).at(bc), isLight = (br + bc) % 2 === 0;
const div = document.createElement("div");
div.className = "sq " + (isLight ? "light" : "dark");
if (last && (last.from === sqName || last.to === sqName)) div.classList.add("last");
if (selectedSq === sqName) div.classList.add("sel");
if (cell && cell.type === "k" && game.in_check() && cell.color === game.turn()) div.classList.add("check");
if (cell) div.appendChild(createPieceSvg(cell.type, cell.color));
if (legal.includes(sqName)) { const m = document.createElement("div"); m.className = cell ? "cap-ring" : "dot"; div.appendChild(m); }
div.onclick = () => onSquareTap(sqName);
boardEl.appendChild(div);
}
}
const hStr = game.history().slice(0, 6).join(" ");
if (mode !== "puzzle") {
let found = hStr ? "Opening Theory" : "Starting Position";
Object.keys(OPENINGS).forEach(k => { if (hStr.startsWith(k)) found = OPENINGS[k]; });
document.getElementById("openingTxt").textContent = found;
}
}
function onSquareTap(sq) {
if (!matchInProgress || reviewMode || game.game_over()) return;
if ((mode === "bot" || mode === "online") && game.turn() !== playerColor) return;
const piece = game.get(sq);
if (selectedSq) {
const match = game.moves({ square: selectedSq, verbose: true }).find(m => m.to === sq);
if (match) {
if (match.flags.includes("p")) { pendingPromo = { from: selectedSq, to: sq }; toggleModal("promoModal", true); return; }
executeMove({ from: selectedSq, to: sq }); return;
}
}
selectedSq = (piece && piece.color === game.turn()) ? sq : null;
renderBoard();
}
window.finishPromo = function (p) {
toggleModal("promoModal", false);
if (pendingPromo) { executeMove({ from: pendingPromo.from, to: pendingPromo.to, promotion: p.toLowerCase() }); pendingPromo = null; }
};
function executeMove(moveObj) {
const res = game.move(moveObj); if (!res) return;
playSfx(game.in_check() ? "check" : res.captured ? "capture" : "move");
if (wTime > 0) { if (res.color === "w") wTime += incTime; else bTime += incTime; updateClocks(); }
selectedSq = null; updateEvalBar(); renderBoard();
if (mode === "puzzle") {
if (res.san === activePuzzle.sol || game.in_checkmate()) {
if (isDailyPuzzle) profile.dailyDoneDate = new Date().toISOString().slice(0, 10);
unlockAchievement("puzzle_master");
finishMatch(isDailyPuzzle ? "Daily Puzzle Solved!" : "Puzzle Solved!", "win");
} else { game.undo(); renderBoard(); document.getElementById("statusTxt").textContent = "Not quite! Try another move."; }
return;
}
if (mode === "online" && onlineRoomId) db.ref("rooms/" + onlineRoomId).update({ fen: game.fen(), lastMove: moveObj, pgn: game.pgn() });
if (checkEndState()) return;
if (mode === "bot" && game.turn() !== playerColor) {
document.getElementById("statusTxt").textContent = activeMatchBot.name + " is thinking...";
setTimeout(() => {
if (!matchInProgress) return;
const ai = pickBotMove();
if (ai) { const r = game.move(ai); playSfx(game.in_check() ? "check" : r.captured ? "capture" : "move"); }
updateEvalBar(); renderBoard(); checkEndState();
}, 250);
} else document.getElementById("statusTxt").textContent = game.turn() === "w" ? "White's Turn" : "Black's Turn";
}
const VALS = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
function evalStatic(g) {
if (g.in_checkmate()) return g.turn() === "w" ? -99999 : 99999;
if (g.in_draw()) return 0;
let s = 0, b = g.board();
for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const p = b.at(r).at(c); if (p) s += (p.color === "w" ? 1 : -1) * (VALS[p.type] + ((3.5 - Math.abs(3.5 - r)) + (3.5 - Math.abs(3.5 - c))) * 6); }
return s;
}
function minimax(g, d, a, b, maxW) {
if (d === 0 || g.game_over()) return evalStatic(g);
const moves = g.moves({ verbose: true });
let best = maxW ? -Infinity : Infinity;
for (let i = 0; i < moves.length; i++) {
g.move(moves.at(i)); const v = minimax(g, d - 1, a, b, !maxW); g.undo();
if (maxW) { best = Math.max(best, v); a = Math.max(a, best); } else { best = Math.min(best, v); b = Math.min(b, best); }
if (b <= a) break;
}
return best;
}
function pickBotMove() {
const moves = game.moves({ verbose: true }); if (!moves.length) return null;
if (Math.random() < activeMatchBot.blunder) return moves.at(Math.floor(Math.random() * moves.length));
const aiW = game.turn() === "w"; let bestM = moves.at(0), bestV = aiW ? -Infinity : Infinity;
for (let i = 0; i < moves.length; i++) {
game.move(moves.at(i)); const v = minimax(game, activeMatchBot.depth - 1, -Infinity, Infinity, !aiW); game.undo();
if (aiW ? v > bestV : v < bestV) { bestV = v; bestM = moves.at(i); }
}
return bestM;
}
function updateEvalBar() {
const cp = evalStatic(game);
document.getElementById("evalFill").style.height = Math.max(5, Math.min(95, 50 + cp / 25)) + "%";
document.getElementById("evalTxt").textContent = (cp >= 0 ? "+" : "") + (cp / 100).toFixed(1);
}
function finishMatch(txt, out) {
matchInProgress = false; selectedSq = null; clearInterval(clockTimer);
document.getElementById("btnResign").disabled = true; document.getElementById("btnUndo").disabled = true;
document.getElementById("btnReview").disabled = (mode === "puzzle"); document.getElementById("navActiveGame").style.display = "none";
let delta = 0, label = "";
if (mode === "bot" || mode === "online") {
const cat = getTimeCategory(); label = " " + cat.charAt(0).toUpperCase() + cat.slice(1);
const cur = profile.elos[cat] || 1200, opp = mode === "bot" ? activeMatchBot.elo : 1200;
delta = Math.round(32 * ((out === "win" ? 1 : out === "draw" ? 0.5 : 0) - (1 / (1 + Math.pow(10, (opp - cur) / 400)))));
profile.elos[cat] = Math.max(100, cur + delta);
} else if (mode === "puzzle" && out === "win") {
label = " Puzzle"; delta = 10; profile.elos.puzzle = (profile.elos.puzzle || 1200) + 10;
}
if (out === "win") {
playSfx("win"); profile.streak = (profile.streak || 0) + 1; unlockAchievement("first_win");
if (document.getElementById("selPieces").value === "ddlc") unlockAchievement("ddlc_win");
if (document.getElementById("selPieces").value === "marvel") unlockAchievement("marvel_win");
if (mode === "bot") { if (!profile.defeated.includes(activeMatchBot.elo)) profile.defeated.push(activeMatchBot.elo); if (activeMatchBot.elo >= 1500) unlockAchievement("club_1500"); if (activeMatchBot.elo >= 2600) unlockAchievement("gm_2600"); renderBotList(); }
} else if (out === "loss") profile.streak = 0;
const dStr = delta ? " (" + (delta > 0 ? "+" : "") + delta + label + " Elo)" : "";
document.getElementById("statusTxt").textContent = txt + dStr;
profile.archive.unshift(new Date().toLocaleDateString() + " - " + txt + dStr);
saveProfile(); renderBoard();
}
function checkEndState() {
if (!game.game_over()) return false;
if (game.in_checkmate()) { const won = game.turn() !== playerColor; finishMatch(won ? "Checkmate! You Win!" : "Checkmate! You Lost.", won ? "win" : "loss"); }
else finishMatch("Draw!", "draw");
return true;
}
function updateClocks() {
const top = document.getElementById("topClock"), bot = document.getElementById("botClock");
if (wTime === -1) { top.textContent = "∞"; bot.textContent = "∞"; return; }
const fmt = s => Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60);
top.textContent = fmt(playerColor === "w" ? bTime : wTime); bot.textContent = fmt(playerColor === "w" ? wTime : bTime);
}
function startClocks() {
clearInterval(clockTimer);
const val = document.getElementById("selTime").value;
if (val === "0" || mode === "puzzle") { wTime = -1; bTime = -1; updateClocks(); return; }
const p = val.split("|"); wTime = parseInt(p.at(0), 10); bTime = wTime; incTime = parseInt(p.at(1), 10); updateClocks();
clockTimer = setInterval(() => {
if (!matchInProgress) return;
if (game.turn() === "w") { wTime--; if (wTime <= 0) finishMatch("Time Out!", playerColor === "w" ? "loss" : "win"); }
else { bTime--; if (bTime <= 0) finishMatch("Time Out!", playerColor === "b" ? "loss" : "win"); }
updateClocks();
}, 1000);
}
function setupMatch(newMode, fen) {
mode = newMode; matchInProgress = true; reviewMode = false;
document.getElementById("reviewBar").style.display = "none"; document.getElementById("btnReview").disabled = true;
document.getElementById("btnResign").disabled = (mode === "puzzle"); document.getElementById("btnUndo").disabled = (mode === "online" || mode === "puzzle");
document.getElementById("navActiveGame").style.display = "block"; document.getElementById("chatCard").style.display = mode === "online" ? "block" : "none";
document.getElementById("botName").textContent = "♔ " + profile.username + " (" + getActiveElo() + ")";
game = fen ? new Chess(fen) : new Chess();
playerColor = fen ? game.turn() : (document.getElementById("selColor").value === "r" ? (Math.random() < 0.5 ? "w" : "b") : document.getElementById("selColor").value);
selectedSq = null; document.getElementById("statusTxt").textContent = mode === "puzzle" ? "Find the Best Move!" : "Your Turn";
updateEvalVisibility(); updateEvalBar(); startClocks(); renderBoard(); goPage("p-game", document.getElementById("navActiveGame"));
if (mode === "bot" && playerColor === "b") setTimeout(() => { if (matchInProgress) { game.move(pickBotMove()); renderBoard(); } }, 300);
}
window.startBotGame = function () { if (!matchInProgress || confirm("Abandon current match?")) { activeMatchBot = selectedBot; document.getElementById("topName").textContent = activeMatchBot.avatar + " " + activeMatchBot.name + " (" + activeMatchBot.elo + ")"; setupMatch("bot"); } };
window.startDailyPuzzle = function () {
const today = new Date().toISOString().slice(0, 10);
if (profile.dailyDoneDate === today) return alert("Already solved today's Daily Puzzle! Try Normal Puzzle anytime.");
activePuzzle = PUZZLES.at(Math.floor(Date.now() / 86400000) % PUZZLES.length); isDailyPuzzle = true;
document.getElementById("topName").textContent = "📅 Daily Puzzle (" + activePuzzle.rating + ")";
document.getElementById("openingTxt").textContent = activePuzzle.title; setupMatch("puzzle", activePuzzle.fen);
};
window.startNormalPuzzle = function () {
activePuzzle = PUZZLES.at(Math.floor(Math.random() * PUZZLES.length)); isDailyPuzzle = false;
document.getElementById("topName").textContent = "🧩 Tactical Puzzle (" + activePuzzle.rating + ")";
document.getElementById("openingTxt").textContent = activePuzzle.title; setupMatch("puzzle", activePuzzle.fen);
};
window.startLocal2P = function () { if (!matchInProgress || confirm("Abandon current match?")) { document.getElementById("topName").textContent = "👥 Player 2"; setupMatch("local"); } };
window.undoMove = function () { if (matchInProgress && mode !== "online" && mode !== "puzzle" && !reviewMode) { game.undo(); if (mode === "bot") game.undo(); renderBoard(); } };
window.resignGame = function () { if (matchInProgress && !reviewMode && mode !== "puzzle") { if (mode === "online" && onlineRoomId) db.ref("rooms/" + onlineRoomId).update({ resignedBy: profile.username }); finishMatch("You Resigned.", "loss"); } };
window.copyPgn = function () { navigator.clipboard.writeText(game.pgn()); alert("PGN copied!"); };
window.startReview = function () {
const hist = game.history({ verbose: true }); if (!hist.length) return;
reviewMode = true; updateEvalVisibility(); const replay = new Chess(); reviewFrames = new Array({ board: replay.board(), note: "Start" });
hist.forEach((m, i) => { const b = evalStatic(replay); replay.move(m); const a = evalStatic(replay), sw = m.color === "w" ? a - b : b - a; reviewFrames.push({ board: replay.board(), note: "Move " + (i + 1) + " (" + m.san + "): " + (sw < -200 ? "?? Blunder" : sw < -90 ? "? Mistake" : "!! Great") }); });
document.getElementById("reviewBar").style.display = "block"; reviewIdx = reviewFrames.length - 1; document.getElementById("revNote").textContent = reviewFrames.at(reviewIdx).note; renderBoard();
};
window.stepReview = function (d) { reviewIdx = Math.max(0, Math.min(reviewFrames.length - 1, reviewIdx + d)); document.getElementById("revNote").textContent = reviewFrames.at(reviewIdx).note; renderBoard(); };
window.registerUser = async function () {
const u = document.getElementById("authUser").value.trim(), p = document.getElementById("authPass").value;
if (!u || p.length < 6) return alert("Enter username and 6+ char password.");
try { const c = await auth.createUserWithEmailAndPassword(u.toLowerCase() + "@lxc.chess", p); profile.uid = c.user.uid; profile.username = u; await db.ref("users/" + u.toLowerCase()).set({ uid: c.user.uid, username: u, elos: profile.elos }); saveProfile(); toggleModal("authModal", false); } catch (e) { alert(e.message); }
};
window.loginUser = async function () {
const u = document.getElementById("authUser").value.trim(), p = document.getElementById("authPass").value;
try { const c = await auth.signInWithEmailAndPassword(u.toLowerCase() + "@lxc.chess", p); profile.uid = c.user.uid; profile.username = u; const s = await db.ref("users/" + u.toLowerCase()).get(); if (s.exists() && s.val().elos) profile.elos = s.val().elos; saveProfile(); toggleModal("authModal", false); listenForInvites(); } catch (e) { alert(e.message); }
};
window.addFriend = async function () {
const f = document.getElementById("txtFriend").value.trim().toLowerCase(); if (!f || !profile.uid) return alert("Sign in first!");
const s = await db.ref("users/" + f).get(); if (!s.exists()) return alert("User not found.");
await db.ref("friends/" + profile.username.toLowerCase() + "/" + f).set(s.val().username); document.getElementById("txtFriend").value = ""; loadFriends();
};
function loadFriends() {
if (!profile.uid) return;
db.ref("friends/" + profile.username.toLowerCase()).on("value", s => {
const box = document.getElementById("friendsBox"); box.innerHTML = "";
Object.values(s.val() || {}).forEach(fn => {
const r = document.createElement("div"); r.className = "bot-row";
r.textContent = "🟢 " + fn;
const b = document.createElement("button"); b.className = "btn btn-sm"; b.textContent = "⚔ Challenge"; b.onclick = () => challengeFriend(fn);
r.appendChild(b); box.appendChild(r);
});
});
}
window.challengeFriend = async function (fn) {
const id = "room_" + Date.now();
await db.ref("rooms/" + id).set({ fen: new Chess().fen(), white: profile.username, black: fn, chat: {} });
await db.ref("invites/" + fn.toLowerCase()).set({ from: profile.username, roomId: id });
joinOnlineRoom(id, "w", fn);
};
function listenForInvites() {
if (!profile.uid) return;
db.ref("invites/" + profile.username.toLowerCase()).on("value", s => {
const inv = s.val(), card = document.getElementById("inviteCard");
if (inv) { incomingInvite = inv; document.getElementById("inviteTxt").textContent = inv.from + " challenged you!"; card.style.display = "block"; }
else card.style.display = "none";
});
}
window.acceptInvite = async function () { if (!incomingInvite) return; const from = incomingInvite.from, roomId = incomingInvite.roomId; await db.ref("invites/" + profile.username.toLowerCase()).set(null); joinOnlineRoom(roomId, "b", from); };
window.declineInvite = async function () { await db.ref("invites/" + profile.username.toLowerCase()).set(null); };
function joinOnlineRoom(id, col, opp) {
onlineRoomId = id; setupMatch("online"); playerColor = col; document.getElementById("topName").textContent = "🟢 " + opp; renderBoard();
db.ref("rooms/" + id).on("value", s => {
const d = s.val(); if (!d) return;
if (d.resignedBy && d.resignedBy !== profile.username && matchInProgress) { finishMatch(d.resignedBy + " Resigned! You Win!", "win"); return; }
if (d.fen && d.fen !== game.fen()) { game.load(d.fen); playSfx("move"); renderBoard(); checkEndState(); }
const cb = document.getElementById("chatMsgs"); cb.innerHTML = "";
Object.values(d.chat || {}).forEach(m => { const l = document.createElement("div"); l.textContent = m.u + ": " + m.t; cb.appendChild(l); });
});
}
window.sendChat = async function (qt) { const i = document.getElementById("txtChat"), t = qt || i.value.trim(); if (t && onlineRoomId) { i.value = ""; await db.ref("rooms/" + onlineRoomId + "/chat").push({ u: profile.username, t }); } };
window.renderBotList = function () {
const tier = document.getElementById("selTier").value, list = document.getElementById("botList"); list.innerHTML = "";
BOTS.filter(b => tier === "all" || String(b.tier) === tier).forEach(b => {
const d = document.createElement("div"); d.className = "bot-row" + (selectedBot.elo === b.elo ? " sel" : "");
d.textContent = b.avatar + " " + b.name + " (" + b.elo + ")" + (profile.defeated.includes(b.elo) ? " ✔" : "");
d.onclick = () => { selectedBot = b; document.getElementById("lblBotBtn").textContent = b.name + " (" + b.elo + ")"; renderBotList(); };
list.appendChild(d);
});
};
function unlockAchievement(id) { if (!profile.achievements.includes(id)) profile.achievements.push(id); }
function renderTrophies() {
const rb = document.getElementById("ratingsBox");
if (rb) rb.innerHTML = new Array("bullet","blitz","rapid","classical","puzzle").map(k => "" + k.toUpperCase() + ": " + (profile.elos[k] || 1200) + "").join("");
document.getElementById("achBox").innerHTML = ACHIEVEMENTS.map(a => "" + a.title + "" + a.desc + "").join("");
document.getElementById("archiveBox").innerHTML = profile.archive.length ? profile.archive.map(e => "" + e + "").join("") : "No games yet.";
}
window.saveProfile = function () {
localStorage.setItem("lxc_profile", JSON.stringify(profile));
const st = document.getElementById("hdrStreak"); if (st) st.textContent = "🔥" + (profile.streak || 0);
const cat = getTimeCategory();
document.getElementById("hdrUser").textContent = profile.username + " (" + (profile.elos[cat] || 1200) + " " + cat.charAt(0).toUpperCase() + cat.slice(1) + ")";
if (profile.uid && db) db.ref("users/" + profile.username.toLowerCase()).update({ elos: profile.elos });
};
if (auth) auth.onAuthStateChanged(u => { if (u) { profile.uid = u.uid; saveProfile(); loadFriends(); listenForInvites(); } });
saveProfile(); renderBotList(); renderBoard();
