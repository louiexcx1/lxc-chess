import { initializeApp } from "https://gstatic.com";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged } from "https://gstatic.com";
import { getDatabase, ref, set, get, push, onValue, update } from "https://gstatic.com";

const firebaseConfig = {
  apiKey: "AIzaSyDocCZzmfM8iLWFsMhDKWgHeOKYMI1q4ng",
  authDomain: "https://firebaseapp.com",
  databaseURL: "https://firebasedatabase.app",
  projectId: "lxc-chess",
  storageBucket: "lxc-chess.firebasestorage.app",
  messagingSenderId: "304644236881",
  appId: "1:304644236881:web:3b4db07e605ad2fb743a70"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

// --- 30-BOT LADDER (100 to 3000 ELO) ---
const BOTS = [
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
];

const OPENINGS = {
  "e4 e5 Nf3 Nc6 Bc4": "Italian Game",
  "e4 e5 Nf3 Nc6 Bb5": "Ruy Lopez",
  "e4 c5": "Sicilian Defense",
  "e4 e6": "French Defense",
  "e4 c6": "Caro-Kann Defense",
  "d4 d5 c4": "Queen's Gambit",
  "d4 Nf6 c4 g6": "King's Indian Defense",
  "e4 d5": "Scandinavian Defense"
};

const ACHIEVEMENTS = [
  { id: "first_win", title: "First Victory", desc: "Win your first game on LXC.chess" },
  { id: "ddlc_win", title: "Literature Club President", desc: "Win a match using the DDLC theme & pieces" },
  { id: "club_1500", title: "Club Tactician", desc: "Defeat a 1500+ Elo bot" },
  { id: "gm_2600", title: "Grandmaster Slayer", desc: "Defeat a 2600+ Elo bot" },
  { id: "online_gg", title: "Friendly Rivalry", desc: "Complete an online match with a friend" }
];

let game = new Chess();
let selectedBot = BOTS[9]; // Maya 1000
let playerColor = "w";
let mode = "bot"; // "bot" | "local" | "online"
let onlineRoomId = null;
let incomingInvite = null;
let selectedSq = null;
let pendingPromo = null;
let reviewMode = false;
let reviewFrames = [];
let reviewIdx = 0;

let profile = JSON.parse(localStorage.getItem("lxc_profile") || "null") || {
  uid: null, username: "Guest", elo: 1200, defeated: [], achievements: [], archive: []
};

// --- NAVIGATION & MODALS ---
window.goPage = (id, btn) => {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  if (btn) {
    document.querySelectorAll("nav button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  }
  if (id === "p-trophies") renderTrophies();
};
window.toggleModal = (id, show) => document.getElementById(id).classList.toggle("open", show);

// --- FAIR-PLAY EVAL LOCK ---
window.updateEvalVisibility = () => {
  const bar = document.getElementById("evalBar");
  const allowed = document.getElementById("chkEval").checked;
  // Strictly lock Eval Bar during active Online Friend matches; unlock in Review or Bot/Local
  if (mode === "online" && !reviewMode) {
    bar.classList.add("locked");
  } else {
    bar.classList.toggle("locked", !allowed);
  }
};

// --- THEMES & DDLC / CUSTOM SVG PIECES ---
window.setDdlcTheme = () => {
  document.getElementById("selBoard").value = "ddlc";
  document.getElementById("selPieces").value = "ddlc";
  applyTheme();
  alert("🌸 Doki Doki Literature Club theme & pieces equipped!");
};

window.applyTheme = () => {
  const b = document.getElementById("selBoard").value;
  const r = document.documentElement.style;
  if (b === "wood") { r.setProperty("--light", "#F0D9B5"); r.setProperty("--dark", "#B58863"); }
  else if (b === "green") { r.setProperty("--light", "#EEEED2"); r.setProperty("--dark", "#769656"); }
  else if (b === "blue") { r.setProperty("--light", "#DEE3E6"); r.setProperty("--dark", "#8CA2AD"); }
  else if (b === "ddlc") { r.setProperty("--light", "#FFEEF5"); r.setProperty("--dark", "#E498BA"); }
  else {
    r.setProperty("--light", document.getElementById("colLight").value);
    r.setProperty("--dark", document.getElementById("colDark").value);
  }
  renderBoard();
};

function getPieceSvg(type, color) {
  const style = document.getElementById("selPieces").value;
  const isW = color === "w";
  let fill = isW ? "#FFFDF9" : "#2B2927";
  let stroke = isW ? "#222" : "#DDD";
  let accent = "#81B64C";

  if (style === "ddlc") {
    fill = isW ? "#FFF0F6" : "#3B1E40";
    stroke = isW ? "#B94B7D" : "#FF87B9";
    const map = { q: "#41B973", b: "#9B5FE0", n: "#FF7DAF", r: "#EB555F", k: "#5F9BE6", p: "#F59BBE" };
    accent = map[type] || "#F59BBE";
  } else if (style === "custom") {
    fill = isW ? document.getElementById("colW").value : document.getElementById("colB").value;
    accent = document.getElementById("colAcc").value;
  }

  const label = type.toUpperCase();
  const bow = style === "ddlc" ? `<polygon points="50,48 34,40 37,54" fill="${accent}" stroke="${stroke}" stroke-width="2"/><polygon points="50,48 66,40 63,54" fill="${accent}" stroke="${stroke}" stroke-width="2"/>` : "";
  return `<svg class="piece" viewBox="0 0 100 100">
    <ellipse cx="50" cy="88" rx="28" ry="6" fill="rgba(0,0,0,0.28)"/>
    <path d="M26 84 L74 84 L68 74 L32 74 Z" fill="${fill}" stroke="${stroke}" stroke-width="4"/>
    <path d="M35 74 L41 44 L59 44 L65 74 Z" fill="${fill}" stroke="${stroke}" stroke-width="4"/>
    <circle cx="50" cy="30" r="15" fill="${accent}" stroke="${stroke}" stroke-width="4"/>
    ${bow}
    <text x="50" y="66" text-anchor="middle" font-size="16" font-weight="900" fill="${stroke}">${label}</text>
  </svg>`;
}

// --- BOARD RENDERING & TAP-TO-MOVE ---
function renderBoard() {
  const boardEl = document.getElementById("board");
  boardEl.innerHTML = "";
  const state = reviewMode ? reviewFrames[reviewIdx].board : game.board();
  const legal = (!reviewMode && selectedSq) ? game.moves({ square: selectedSq, verbose: true }).map(m => m.to) : [];
  const hist = game.history({ verbose: true });
  const last = hist.length ? hist[hist.length - 1] : null;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const br = playerColor === "w" ? r : 7 - r;
      const bc = playerColor === "w" ? c : 7 - c;
      const sqName = "abcdefgh"[bc] + (8 - br);
      const cell = state[br][bc];

      const div = document.createElement("div");
      div.className = "sq " + ((br + bc) % 2 === 0 ? "light" : "dark");
      if (last && (last.from === sqName || last.to === sqName)) div.classList.add("last");
      if (selectedSq === sqName) div.classList.add("sel");
      if (cell && cell.type === "k" && game.in_check() && cell.color === game.turn()) div.classList.add("check");

      if (cell) div.innerHTML = getPieceSvg(cell.type, cell.color);
      if (legal.includes(sqName)) {
        const dot = document.createElement("div");
        dot.className = "dot";
        div.appendChild(dot);
      }
      div.onclick = () => onSquareTap(sqName);
      boardEl.appendChild(div);
    }
  }
  updateOpening();
}

function onSquareTap(sq) {
  if (reviewMode || game.game_over()) return;
  if (mode === "bot" && game.turn() !== playerColor) return;
  if (mode === "online" && game.turn() !== playerColor) return;

  const piece = game.get(sq);
  if (selectedSq) {
    const moves = game.moves({ square: selectedSq, verbose: true });
    const match = moves.find(m => m.to === sq);
    if (match) {
      if (match.flags.includes("p")) {
        pendingPromo = { from: selectedSq, to: sq };
        toggleModal("promoModal", true);
        return;
      }
      executeMove({ from: selectedSq, to: sq });
      return;
    }
  }

if (piece && piece.color === game.turn()) {
selectedSq = sq;
} else {
selectedSq = null;
}
renderBoard();
}
window.finishPromo = (promoPiece) => {
toggleModal("promoModal", false);
if (pendingPromo) {
executeMove({ from: pendingPromo.from, to: pendingPromo.to, promotion: promoPiece.toLowerCase() });
pendingPromo = null;
}
};
function executeMove(moveObj) {
const res = game.move(moveObj);
if (!res) return;
selectedSq = null;
updateEvalBar();
renderBoard();
if (mode === "online" && onlineRoomId) {
update(ref(db, rooms/${onlineRoomId}), { fen: game.fen(), lastMove: moveObj, pgn: game.pgn() });
}
if (checkEndState()) return;
if (mode === "bot" && game.turn() !== playerColor) {
document.getElementById("statusTxt").innerText = ${selectedBot.name} is thinking...;
setTimeout(() => {
const aiMove = pickBotMove();
if (aiMove) game.move(aiMove);
updateEvalBar();
renderBoard();
checkEndState();
}, 260);
} else {
document.getElementById("statusTxt").innerText = game.turn() === "w" ? "White's Turn" : "Black's Turn";
}
}
// --- FAST MINIMAX + QUIESCENCE ENGINE (100 - 3000 ELO) ---
const VALS = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
function evalStatic(g) {
if (g.in_checkmate()) return g.turn() === "w" ? -99999 : 99999;
if (g.in_draw()) return 0;
let score = 0;
const b = g.board();
for (let r = 0; r < 8; r++) {
for (let c = 0; c < 8; c++) {
const p = b[r][c];
if (!p) continue;
const centerBonus = (3.5 - Math.abs(3.5 - r)) + (3.5 - Math.abs(3.5 - c));
const v = VALS[p.type] + centerBonus * 6;
score += p.color === "w" ? v : -v;
}
}
return score;
}
function minimax(g, depth, alpha, beta, maxW) {
if (depth === 0 || g.game_over()) return evalStatic(g);
const moves = g.moves({ verbose: true });
moves.sort((a, b) => (b.captured ? 10 : 0) - (a.captured ? 10 : 0));
if (maxW) {
let best = -Infinity;
for (const m of moves) {
g.move(m);
best = Math.max(best, minimax(g, depth - 1, alpha, beta, false));
g.undo();
alpha = Math.max(alpha, best);
if (beta <= alpha) break;
}
return best;
} else {
let best = Infinity;
for (const m of moves) {
g.move(m);
best = Math.min(best, minimax(g, depth - 1, alpha, beta, true));
g.undo();
beta = Math.min(beta, best);
if (beta <= alpha) break;
}
return best;
}
}
function pickBotMove() {
const moves = game.moves({ verbose: true });
if (!moves.length) return null;
if (Math.random() < selectedBot.blunder) return moves[Math.floor(Math.random() * moves.length)];
const aiWhite = game.turn() === "w";
let bestMove = moves[0];
let bestVal = aiWhite ? -Infinity : Infinity;
for (const m of moves) {
game.move(m);
const val = minimax(game, selectedBot.depth - 1, -Infinity, Infinity, !aiWhite);
game.undo();
if (aiWhite ? val > bestVal : val < bestVal) { bestVal = val; bestMove = m; }
}
return bestMove;
}
function updateEvalBar() {
const cp = evalStatic(game);
const pct = Math.max(5, Math.min(95, 50 + cp / 25));
document.getElementById("evalFill").style.height = pct + "%";
document.getElementById("evalTxt").innerText = (cp >= 0 ? "+" : "") + (cp / 100).toFixed(1);
}
function updateOpening() {
const hist = game.history().slice(0, 6).join(" ");
let found = "Opening Theory";
for (const [seq, name] of Object.entries(OPENINGS)) {
if (hist.startsWith(seq)) found = name;
}
document.getElementById("openingTxt").innerText = hist ? found : "Starting Position";
}
function checkEndState() {
if (!game.game_over()) return false;
document.getElementById("btnReview").disabled = false;
let msg = "Draw!";
let won = false;
if (game.in_checkmate()) {
won = game.turn() !== playerColor;
msg = won ? "Checkmate! You Win! 🎉" : "Checkmate! You Lost.";
}
document.getElementById("statusTxt").innerText = msg;
if (won) {
unlockAchievement("first_win");
if (document.getElementById("selBoard").value === "ddlc") unlockAchievement("ddlc_win");
if (mode === "bot") {
if (!profile.defeated.includes(selectedBot.elo)) profile.defeated.push(selectedBot.elo);
if (selectedBot.elo >= 1500) unlockAchievement("club_1500");
if (selectedBot.elo >= 2600) unlockAchievement("gm_2600");
profile.elo += 12;
renderBotList();
}
}
if (mode === "online") unlockAchievement("online_gg");
profile.archive.unshift(${new Date().toLocaleDateString()} • ${mode === "bot" ? selectedBot.name : "Match"} • ${msg});
saveProfile();
return true;
}
// --- GAME MODES & CONTROLS ---
function setupMatch(newMode) {
mode = newMode;
reviewMode = false;
document.getElementById("reviewBar").style.display = "none";
document.getElementById("btnReview").disabled = true;
document.getElementById("chatCard").style.display = mode === "online" ? "block" : "none";
const c = document.getElementById("selColor").value;
playerColor = c === "r" ? (Math.random() < 0.5 ? "w" : "b") : c;
game = new Chess();
selectedSq = null;
updateEvalVisibility();
updateEvalBar();
renderBoard();
goPage("p-game");
if (mode === "bot" && playerColor === "b") {
setTimeout(() => { game.move(pickBotMove()); renderBoard(); }, 300);
}
}
window.startBotGame = () => {
document.getElementById("topName").innerText = ${selectedBot.avatar} ${selectedBot.name} (${selectedBot.elo});
setupMatch("bot");
};
window.startLocal2P = () => {
document.getElementById("topName").innerText = "👥 Player 2";
setupMatch("local");
};
window.undoMove = () => {
if (mode === "online" || reviewMode) return;
game.undo();
if (mode === "bot") game.undo();
renderBoard();
};
window.resignGame = () => {
if (game.game_over()) return;
document.getElementById("statusTxt").innerText = "You Resigned.";
document.getElementById("btnReview").disabled = false;
};
window.copyPgn = () => {
navigator.clipboard.writeText(game.pgn());
alert("PGN copied to clipboard!");
};
// --- POST-GAME REVIEW + COACHES ---
window.startReview = () => {
const hist = game.history({ verbose: true });
if (!hist.length) return;
reviewMode = true;
updateEvalVisibility(); // Unlocks eval bar in Review!
const replay = new Chess();
reviewFrames = [{ board: replay.board(), note: "Starting Position" }];
const coach = document.getElementById("selCoach").value;
let goodMoves = 0;
hist.forEach((m, i) => {
const before = evalStatic(replay);
replay.move(m);
const after = evalStatic(replay);
const swing = m.color === "w" ? (after - before) : (before - after);
let badge = "★ Good Move";
if (swing < -220) badge = "?? Blunder";
else if (swing < -100) badge = "? Mistake";
else { badge = "!! Great / Best"; goodMoves++; }
const prefix = coach === "monika" ? "🌸 Monika: " : (coach === "gm" ? "👑 GM: " : "⚔ Coach: ");
reviewFrames.push({
board: replay.board(),
note: ${prefix}Move ${i + 1} (${m.san}) — ${badge} (${swing >= 0 ? "+" : ""}${(swing / 100).toFixed(1)})
});
});
const acc = Math.round((goodMoves / hist.length) * 100);
document.getElementById("revAccuracy").innerText = Match Accuracy: ${acc}%;
document.getElementById("reviewBar").style.display = "block";
reviewIdx = reviewFrames.length - 1;
document.getElementById("revNote").innerText = reviewFrames[reviewIdx].note;
renderBoard();
};
window.stepReview = (dir) => {
reviewIdx = Math.max(0, Math.min(reviewFrames.length - 1, reviewIdx + dir));
document.getElementById("revNote").innerText = reviewFrames[reviewIdx].note;
renderBoard();
};
// --- FIREBASE ACCOUNTS, FRIENDS & LIVE CHAT ---
window.registerUser = async () => {
const u = document.getElementById("authUser").value.trim();
const p = document.getElementById("authPass").value;
if (!u || p.length < 6) return alert("Enter a username and 6+ char password.");
try {
const cred = await createUserWithEmailAndPassword(auth, ${u.toLowerCase()}@lxc.chess, p);
profile.uid = cred.user.uid;
profile.username = u;
await set(ref(db, users/${u.toLowerCase()}), { uid: cred.user.uid, username: u, elo: profile.elo, online: true });
saveProfile();
toggleModal("authModal", false);
} catch (e) { alert(e.message); }
};
window.loginUser = async () => {
const u = document.getElementById("authUser").value.trim();
const p = document.getElementById("authPass").value;
try {
const cred = await signInWithEmailAndPassword(auth, ${u.toLowerCase()}@lxc.chess, p);
profile.uid = cred.user.uid;
profile.username = u;
saveProfile();
toggleModal("authModal", false);
listenForInvites();
} catch (e) { alert(e.message); }
};
window.addFriend = async () => {
const f = document.getElementById("txtFriend").value.trim().toLowerCase();
if (!f || !profile.uid) return alert("Sign in first to add friends!");
const snap = await get(ref(db, users/${f}));
if (!snap.exists()) return alert("User not found.");
await set(ref(db, friends/${profile.username.toLowerCase()}/${f}), snap.val().username);
document.getElementById("txtFriend").value = "";
loadFriends();
};
function loadFriends() {
if (!profile.uid) return;
onValue(ref(db, friends/${profile.username.toLowerCase()}), snap => {
const box = document.getElementById("friendsBox");
box.innerHTML = "";
const data = snap.val() || {};
Object.values(data).forEach(fname => {
const row = document.createElement("div");
row.className = "bot-row";
row.innerHTML = <span>🟢 <strong>${fname}</strong></span><button class="btn btn-sm" onclick="challengeFriend('${fname}')">⚔ Challenge</button>;
box.appendChild(row);
});
});
}
window.challengeFriend = async (fname) => {
const roomId = "room_" + Date.now();
await set(ref(db, rooms/${roomId}), { fen: new Chess().fen(), white: profile.username, black: fname, chat: {} });
await set(ref(db, invites/${fname.toLowerCase()}), { from: profile.username, roomId });
joinOnlineRoom(roomId, "w", fname);
};
function listenForInvites() {
if (!profile.uid) return;
onValue(ref(db, invites/${profile.username.toLowerCase()}), snap => {
const inv = snap.val();
const card = document.getElementById("inviteCard");
if (inv) {
incomingInvite = inv;
document.getElementById("inviteTxt").innerText = ${inv.from} challenged you to an Online Match!;
card.style.display = "block";
} else {
card.style.display = "none";
}
});
}
window.acceptInvite = async () => {
if (!incomingInvite) return;
const { from, roomId } = incomingInvite;
await set(ref(db, invites/${profile.username.toLowerCase()}), null);
joinOnlineRoom(roomId, "b", from);
};
window.declineInvite = async () => {
await set(ref(db, invites/${profile.username.toLowerCase()}), null);
};
function joinOnlineRoom(roomId, color, oppName) {
onlineRoomId = roomId;
setupMatch("online");
playerColor = color;
document.getElementById("topName").innerText = 🟢 ${oppName} (Online);
renderBoard();
onValue(ref(db, rooms/${roomId}), snap => {
const data = snap.val();
if (!data) return;
if (data.fen && data.fen !== game.fen()) {
game.load(data.fen);
renderBoard();
checkEndState();
}
const chatBox = document.getElementById("chatMsgs");
chatBox.innerHTML = "";
Object.values(data.chat || {}).forEach(m => {
const line = document.createElement("div");
line.innerHTML = <strong>${m.u}:</strong> ${m.t};
chatBox.appendChild(line);
});
chatBox.scrollTop = chatBox.scrollHeight;
});
}
window.sendChat = async (quickText) => {
const input = document.getElementById("txtChat");
const text = quickText || input.value.trim();
if (!text || !onlineRoomId) return;
input.value = "";
await push(ref(db, rooms/${onlineRoomId}/chat), { u: profile.username, t: text });
};
// --- UI INIT ---
window.renderBotList = () => {
const tier = document.getElementById("selTier").value;
const list = document.getElementById("botList");
list.innerHTML = "";
BOTS.filter(b => tier === "all" || String(b.tier) === tier).forEach(b => {
const div = document.createElement("div");
div.className = "bot-row" + (selectedBot.elo === b.elo ? " sel" : "");
const beaten = profile.defeated.includes(b.elo) ? <span style="color:var(--green);font-weight:800;">✔ BEATEN</span> : "";
div.innerHTML = <span>${b.avatar} <strong>${b.name}</strong> (${b.elo})</span>${beaten};
div.onclick = () => {
selectedBot = b;
document.getElementById("lblBotBtn").innerText = ${b.name} (${b.elo});
renderBotList();
};
list.appendChild(div);
});
};
function unlockAchievement(id) {
if (!profile.achievements.includes(id)) profile.achievements.push(id);
}
function renderTrophies() {
const box = document.getElementById("achBox");
box.innerHTML = ACHIEVEMENTS.map(a => <div class="ach ${profile.achievements.includes(a.id) ? "on" : ""}"><strong>${a.title}</strong><div style="font-size:0.8rem;color:#bbb;">${a.desc}</div></div>).join("");
document.getElementById("archiveBox").innerHTML = profile.archive.length ? profile.archive.join("
") : "No games yet.";
}
function saveProfile() {
localStorage.setItem("lxc_profile", JSON.stringify(profile));
document.getElementById("hdrUser").innerText = ${profile.username} (${profile.elo});
}
onAuthStateChanged(auth, user => {
if (user) {
profile.uid = user.uid;
saveProfile();
loadFriends();
listenForInvites();
}
});
saveProfile();
renderBotList();
renderBoard();
