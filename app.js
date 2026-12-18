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
try {
  firebase.initializeApp(firebaseConfig);
  auth = firebase.auth();
  db = firebase.database();
} catch (e) { console.warn("Firebase init:", e); }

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
let selectedBot = BOTS[9];
let playerColor = "w";
let mode = "bot";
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

window.goPage = function (id, btn) {
  document.querySelectorAll(".page").forEach(function (p) { p.classList.remove("active"); });
  document.getElementById(id).classList.add("active");
  if (btn) {
    document.querySelectorAll("nav button").forEach(function (b) { b.classList.remove("active"); });
    btn.classList.add("active");
  }
  if (id === "p-trophies") renderTrophies();
};

window.toggleModal = function (id, show) {
  document.getElementById(id).classList.toggle("open", show);
};

window.updateEvalVisibility = function () {
  const bar = document.getElementById("evalBar");
  const allowed = document.getElementById("chkEval").checked;
  if (mode === "online" && !reviewMode) {
    bar.classList.add("locked");
  } else {
    bar.classList.toggle("locked", !allowed);
  }
};

window.setDdlcTheme = function () {
  document.getElementById("selBoard").value = "ddlc";
  document.getElementById("selPieces").value = "ddlc";
  applyTheme();
  alert("Doki Doki Literature Club theme & pieces equipped!");
};

window.applyTheme = function () {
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

function createPieceSvg(type, color) {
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

  const ns = ["http:/", ["www", "w3", "org"].join("."), "2000", "svg"].join("/");
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", "piece");
  svg.setAttribute("viewBox", "0 0 100 100");

  const base = document.createElementNS(ns, "path");
  base.setAttribute("d", "M26 84 L74 84 L68 74 L32 74 Z");
  base.setAttribute("fill", fill);
  base.setAttribute("stroke", stroke);
  base.setAttribute("stroke-width", "4");

  const body = document.createElementNS(ns, "path");
  body.setAttribute("d", "M35 74 L41 44 L59 44 L65 74 Z");
  body.setAttribute("fill", fill);
  body.setAttribute("stroke", stroke);
  body.setAttribute("stroke-width", "4");

  const head = document.createElementNS(ns, "circle");
  head.setAttribute("cx", "50");
  head.setAttribute("cy", "30");
  head.setAttribute("r", "15");
  head.setAttribute("fill", accent);
  head.setAttribute("stroke", stroke);
  head.setAttribute("stroke-width", "4");

  const txt = document.createElementNS(ns, "text");
  txt.setAttribute("x", "50");
  txt.setAttribute("y", "66");
  txt.setAttribute("text-anchor", "middle");
  txt.setAttribute("font-size", "16");
  txt.setAttribute("font-weight", "900");
  txt.setAttribute("fill", stroke);
  txt.textContent = type.toUpperCase();

  svg.appendChild(base);
  svg.appendChild(body);
  svg.appendChild(head);

  if (style === "ddlc") {
    const bow = document.createElementNS(ns, "polygon");
    bow.setAttribute("points", "50,48 34,40 37,54 50,48 66,40 63,54");
    bow.setAttribute("fill", accent);
    bow.setAttribute("stroke", stroke);
    bow.setAttribute("stroke-width", "2");
    svg.appendChild(bow);
  }

  svg.appendChild(txt);
  return svg;
}

function renderBoard() {
  const boardEl = document.getElementById("board");
  boardEl.innerHTML = "";
  const state = reviewMode ? reviewFrames[reviewIdx].board : game.board();
  const legal = (!reviewMode && selectedSq)
    ? game.moves({ square: selectedSq, verbose: true }).map(function (m) { return m.to; })
    : [];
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

      if (cell) div.appendChild(createPieceSvg(cell.type, cell.color));
      if (legal.includes(sqName)) {
        const dot = document.createElement("div");
        dot.className = "dot";
        div.appendChild(dot);
      }
      div.onclick = function () { onSquareTap(sqName); };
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
    const match = moves.find(function (m) { return m.to === sq; });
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
window.finishPromo = function (promoPiece) {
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
db.ref("rooms/" + onlineRoomId).update({ fen: game.fen(), lastMove: moveObj, pgn: game.pgn() });
}
if (checkEndState()) return;
if (mode === "bot" && game.turn() !== playerColor) {
document.getElementById("statusTxt").textContent = selectedBot.name + " is thinking...";
setTimeout(function () {
const aiMove = pickBotMove();
if (aiMove) game.move(aiMove);
updateEvalBar();
renderBoard();
checkEndState();
}, 260);
} else {
document.getElementById("statusTxt").textContent = game.turn() === "w" ? "White's Turn" : "Black's Turn";
}
}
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
moves.sort(function (a, b) { return (b.captured ? 10 : 0) - (a.captured ? 10 : 0); });
if (maxW) {
let best = -Infinity;
for (let i = 0; i < moves.length; i++) {
g.move(moves[i]);
best = Math.max(best, minimax(g, depth - 1, alpha, beta, false));
g.undo();
alpha = Math.max(alpha, best);
if (beta <= alpha) break;
}
return best;
} else {
let best = Infinity;
for (let i = 0; i < moves.length; i++) {
g.move(moves[i]);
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
for (let i = 0; i < moves.length; i++) {
game.move(moves[i]);
const val = minimax(game, selectedBot.depth - 1, -Infinity, Infinity, !aiWhite);
game.undo();
if (aiWhite ? val > bestVal : val < bestVal) { bestVal = val; bestMove = moves[i]; }
}
return bestMove;
}
function updateEvalBar() {
const cp = evalStatic(game);
const pct = Math.max(5, Math.min(95, 50 + cp / 25));
document.getElementById("evalFill").style.height = pct + "%";
document.getElementById("evalTxt").textContent = (cp >= 0 ? "+" : "") + (cp / 100).toFixed(1);
}
function updateOpening() {
const hist = game.history().slice(0, 6).join(" ");
let found = "Opening Theory";
Object.keys(OPENINGS).forEach(function (seq) {
if (hist.startsWith(seq)) found = OPENINGS[seq];
});
document.getElementById("openingTxt").textContent = hist ? found : "Starting Position";
}
function checkEndState() {
if (!game.game_over()) return false;
document.getElementById("btnReview").disabled = false;
let msg = "Draw!";
let won = false;
if (game.in_checkmate()) {
won = game.turn() !== playerColor;
msg = won ? "Checkmate! You Win!" : "Checkmate! You Lost.";
}
document.getElementById("statusTxt").textContent = msg;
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
profile.archive.unshift(new Date().toLocaleDateString() + " - " + (mode === "bot" ? selectedBot.name : "Match") + " - " + msg);
saveProfile();
return true;
}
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
setTimeout(function () { game.move(pickBotMove()); renderBoard(); }, 300);
}
}
window.startBotGame = function () {
document.getElementById("topName").textContent = selectedBot.avatar + " " + selectedBot.name + " (" + selectedBot.elo + ")";
setupMatch("bot");
};
window.startLocal2P = function () {
document.getElementById("topName").textContent = "Player 2";
setupMatch("local");
};
window.undoMove = function () {
if (mode === "online" || reviewMode) return;
game.undo();
if (mode === "bot") game.undo();
renderBoard();
};
window.resignGame = function () {
if (game.game_over()) return;
document.getElementById("statusTxt").textContent = "You Resigned.";
document.getElementById("btnReview").disabled = false;
};
window.copyPgn = function () {
navigator.clipboard.writeText(game.pgn());
alert("PGN copied to clipboard!");
};
window.startReview = function () {
const hist = game.history({ verbose: true });
if (!hist.length) return;
reviewMode = true;
updateEvalVisibility();
const replay = new Chess();
reviewFrames = [{ board: replay.board(), note: "Starting Position" }];
const coach = document.getElementById("selCoach").value;
let goodMoves = 0;
hist.forEach(function (m, i) {
const before = evalStatic(replay);
replay.move(m);
const after = evalStatic(replay);
const swing = m.color === "w" ? (after - before) : (before - after);
let badge = "Good Move";
if (swing < -220) badge = "?? Blunder";
else if (swing < -100) badge = "? Mistake";
else { badge = "!! Great / Best"; goodMoves++; }
const prefix = coach === "monika" ? "Monika: " : (coach === "gm" ? "GM: " : "Coach: ");
reviewFrames.push({
board: replay.board(),
note: prefix + "Move " + (i + 1) + " (" + m.san + ") - " + badge + " (" + (swing >= 0 ? "+" : "") + (swing / 100).toFixed(1) + ")"
});
});
const acc = Math.round((goodMoves / hist.length) * 100);
document.getElementById("revAccuracy").textContent = "Match Accuracy: " + acc + "%";
document.getElementById("reviewBar").style.display = "block";
reviewIdx = reviewFrames.length - 1;
document.getElementById("revNote").textContent = reviewFrames[reviewIdx].note;
renderBoard();
};
window.stepReview = function (dir) {
reviewIdx = Math.max(0, Math.min(reviewFrames.length - 1, reviewIdx + dir));
document.getElementById("revNote").textContent = reviewFrames[reviewIdx].note;
renderBoard();
};
window.registerUser = async function () {
const u = document.getElementById("authUser").value.trim();
const p = document.getElementById("authPass").value;
if (!u || p.length < 6) return alert("Enter a username and 6+ char password.");
try {
const cred = await auth.createUserWithEmailAndPassword(u.toLowerCase() + "@lxc.chess", p);
profile.uid = cred.user.uid;
profile.username = u;
await db.ref("users/" + u.toLowerCase()).set({ uid: cred.user.uid, username: u, elo: profile.elo, online: true });
saveProfile();
toggleModal("authModal", false);
} catch (e) { alert(e.message); }
};
window.loginUser = async function () {
const u = document.getElementById("authUser").value.trim();
const p = document.getElementById("authPass").value;
try {
const cred = await auth.signInWithEmailAndPassword(u.toLowerCase() + "@lxc.chess", p);
profile.uid = cred.user.uid;
profile.username = u;
saveProfile();
toggleModal("authModal", false);
listenForInvites();
} catch (e) { alert(e.message); }
};
window.addFriend = async function () {
const f = document.getElementById("txtFriend").value.trim().toLowerCase();
if (!f || !profile.uid) return alert("Sign in first to add friends!");
const snap = await db.ref("users/" + f).get();
if (!snap.exists()) return alert("User not found.");
await db.ref("friends/" + profile.username.toLowerCase() + "/" + f).set(snap.val().username);
document.getElementById("txtFriend").value = "";
loadFriends();
};
function loadFriends() {
if (!profile.uid) return;
db.ref("friends/" + profile.username.toLowerCase()).on("value", function (snap) {
const box = document.getElementById("friendsBox");
box.innerHTML = "";
const data = snap.val() || {};
Object.values(data).forEach(function (fname) {
const row = document.createElement("div");
row.className = "bot-row";
const lbl = document.createElement("span");
lbl.textContent = "Online: " + fname;
const btn = document.createElement("button");
btn.className = "btn btn-sm";
btn.textContent = "Challenge";
btn.onclick = function () { challengeFriend(fname); };
row.appendChild(lbl);
row.appendChild(btn);
box.appendChild(row);
});
});
}
window.challengeFriend = async function (fname) {
const roomId = "room_" + Date.now();
await db.ref("rooms/" + roomId).set({ fen: new Chess().fen(), white: profile.username, black: fname, chat: {} });
await db.ref("invites/" + fname.toLowerCase()).set({ from: profile.username, roomId: roomId });
joinOnlineRoom(roomId, "w", fname);
};
function listenForInvites() {
if (!profile.uid) return;
db.ref("invites/" + profile.username.toLowerCase()).on("value", function (snap) {
const inv = snap.val();
const card = document.getElementById("inviteCard");
if (inv) {
incomingInvite = inv;
document.getElementById("inviteTxt").textContent = inv.from + " challenged you to an Online Match!";
card.style.display = "block";
} else {
card.style.display = "none";
}
});
}
window.acceptInvite = async function () {
if (!incomingInvite) return;
const from = incomingInvite.from;
const roomId = incomingInvite.roomId;
await db.ref("invites/" + profile.username.toLowerCase()).set(null);
joinOnlineRoom(roomId, "b", from);
};
window.declineInvite = async function () {
await db.ref("invites/" + profile.username.toLowerCase()).set(null);
};
function joinOnlineRoom(roomId, color, oppName) {
onlineRoomId = roomId;
setupMatch("online");
playerColor = color;
document.getElementById("topName").textContent = oppName + " (Online)";
renderBoard();
db.ref("rooms/" + roomId).on("value", function (snap) {
const data = snap.val();
if (!data) return;
if (data.fen && data.fen !== game.fen()) {
game.load(data.fen);
renderBoard();
checkEndState();
}
const chatBox = document.getElementById("chatMsgs");
chatBox.innerHTML = "";
Object.values(data.chat || {}).forEach(function (m) {
const line = document.createElement("div");
line.textContent = m.u + ": " + m.t;
chatBox.appendChild(line);
});
chatBox.scrollTop = chatBox.scrollHeight;
});
}
window.sendChat = async function (quickText) {
const input = document.getElementById("txtChat");
const text = quickText || input.value.trim();
if (!text || !onlineRoomId) return;
input.value = "";
await db.ref("rooms/" + onlineRoomId + "/chat").push({ u: profile.username, t: text });
};
window.renderBotList = function () {
const tier = document.getElementById("selTier").value;
const list = document.getElementById("botList");
list.innerHTML = "";
BOTS.filter(function (b) { return tier === "all" || String(b.tier) === tier; }).forEach(function (b) {
const div = document.createElement("div");
div.className = "bot-row" + (selectedBot.elo === b.elo ? " sel" : "");
const title = document.createElement("span");
title.textContent = b.avatar + " " + b.name + " (" + b.elo + ")";
div.appendChild(title);
if (profile.defeated.includes(b.elo)) {
const badge = document.createElement("span");
badge.style.color = "var(--green)";
badge.style.fontWeight = "800";
badge.textContent = "BEATEN";
div.appendChild(badge);
}
div.onclick = function () {
selectedBot = b;
document.getElementById("lblBotBtn").textContent = b.name + " (" + b.elo + ")";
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
box.innerHTML = "";
ACHIEVEMENTS.forEach(function (a) {
const card = document.createElement("div");
card.className = "ach" + (profile.achievements.includes(a.id) ? " on" : "");
const h = document.createElement("div");
h.style.fontWeight = "700";
h.textContent = a.title;
const d = document.createElement("div");
d.style.fontSize = "0.8rem";
d.style.color = "#bbb";
d.textContent = a.desc;
card.appendChild(h);
card.appendChild(d);
box.appendChild(card);
});
const arch = document.getElementById("archiveBox");
arch.innerHTML = "";
if (!profile.archive.length) {
arch.textContent = "No games yet.";
} else {
profile.archive.forEach(function (entry) {
const row = document.createElement("div");
row.textContent = entry;
arch.appendChild(row);
});
}
}
function saveProfile() {
localStorage.setItem("lxc_profile", JSON.stringify(profile));
document.getElementById("hdrUser").textContent = profile.username + " (" + profile.elo + ")";
}
if (auth) {
  auth.onAuthStateChanged(function (user) {
    if (user) {
      profile.uid = user.uid;
      saveProfile();
      loadFriends();
      listenForInvites();
    }
  });
}
saveProfile();
renderBotList();
renderBoard();
