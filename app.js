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
  { fen: "r2qkb1r/pp2nppp/3p4/2pNN1B1/2BnP3/3P4/PPP2PPP/R2bK2R w KQkq - 1 9", sol: "Nf6+", rating: 1350, title: "Légal's Tactical Strike (Check & Mate Threat)" },
  { fen: "r1b1k2r/ppppqppp/2n5/4P3/2B5/5N2/PPP2PPP/RN1Q1RK1 b kq - 0 7", sol: "Nxe5", rating: 1100, title: "Win the Unprotected Center Pawn" },
  { fen: "5rk1/pp4pp/4p3/2R3Q1/3n4/8/PP3PPP/6K1 w - - 0 1", sol: "Rc7", rating: 1450, title: "Seventh Rank Invasion & Mate Threat" },
  { fen: "r1bq1rk1/ppp2ppp/2np1n2/2b1p1B1/2B1P3/2NP1N2/PPP2PPP/R2Q1RK1 w - - 0 7", sol: "Nd5", rating: 1300, title: "Pin & Pressure the f6 Knight" },
  { fen: "4r1k1/pp3ppp/8/8/8/2B5/PP3PPP/4R1K1 w - - 0 1", sol: "Rxe8#", rating: 1050, title: "Open File Back-Rank Mate" },
  { fen: "r3k2r/ppp2ppp/2n5/3np1B1/2B5/2N5/PPP2PPP/R3K2R w KQkq - 0 10", sol: "Bxd5", rating: 1200, title: "Capture the Centralized Knight" },
  { fen: "2r3k1/5ppp/p7/1p6/8/1P2Q3/P4PPP/6K1 w - - 0 1", sol: "Qe8+", rating: 1150, title: "Queen Back-Rank Deflection" },
  { fen: "r1b2rk1/pp1p1ppp/2n2q2/2b5/4P3/2N2N2/PPP2PPP/R1BQ1RK1 w - - 0 9", sol: "Nd5", rating: 1400, title: "Central Outpost Tempo on the Queen" },
  { fen: "6k1/pp3pp1/7p/8/8/1P4P1/P3rPBP/5K2 b - - 0 1", sol: "Rxb2", rating: 1250, title: "Rook Raid on the Second Rank" },
  { fen: "3r2k1/pp3ppp/8/8/8/4B3/PP3PPP/3R2K1 w - - 0 1", sol: "Rxd8#", rating: 1000, title: "Clean Rook Finish (Mate in 1)" }
);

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

const ACHIEVEMENTS = new Array(
  { id: "first_win", title: "First Victory", desc: "Win your first game on LXC.chess" },
  { id: "ddlc_win", title: "Literature Club President", desc: "Win a match using the DDLC theme & pieces" },
  { id: "marvel_win", title: "Earth's Mightiest Tactician", desc: "Win a match using the Marvel piece set" },
  { id: "puzzle_master", title: "Tactical Sharpness", desc: "Solve a Daily or Normal Tactical Puzzle" },
  { id: "club_1500", title: "Club Tactician", desc: "Defeat a 1500+ Elo bot" },
  { id: "gm_2600", title: "Grandmaster Slayer", desc: "Defeat a 2600+ Elo bot" },
  { id: "online_gg", title: "Friendly Rivalry", desc: "Complete an online match with a friend" }
);

let game = new Chess();
let selectedBot = BOTS.at(9);
let activeMatchBot = BOTS.at(9);
let playerColor = "w";
let mode = "bot";
let activePuzzle = null;
let isDailyPuzzle = false;
let matchInProgress = false;
let onlineRoomId = null;
let incomingInvite = null;
let selectedSq = null;
let pendingPromo = null;
let reviewMode = false;
let reviewFrames = new Array();
let reviewIdx = 0;
let wTime = 0, bTime = 0, incTime = 0, clockTimer = null;

let profile = JSON.parse(localStorage.getItem("lxc_profile") || "null") || {
  uid: null, username: "Guest",
  elos: { bullet: 1200, blitz: 1200, rapid: 1200, classical: 1200, puzzle: 1200 },
  dailyDoneDate: "", streak: 0, defeated: new Array(), achievements: new Array(), archive: new Array()
};
if (!profile.elos) {
  const base = profile.elo || 1200;
  profile.elos = { bullet: base, blitz: base, rapid: base, classical: base, puzzle: base };
}

function getTimeCategory() {
  const v = document.getElementById("selTime") ? document.getElementById("selTime").value : "0";
  if (v === "60|0") return "bullet";
  if (v === "180|2") return "blitz";
  if (v === "600|0") return "rapid";
  return "classical";
}

function getActiveElo() {
  if (mode === "puzzle") return profile.elos.puzzle;
  return profile.elos[getTimeCategory()] || 1200;
}

let audioCtx = null;
function playSfx(kind) {
  const chk = document.getElementById("chkSound");
  if (chk && !chk.checked) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    const now = audioCtx.currentTime;
    if (kind === "move") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.06);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now); osc.stop(now + 0.07);
    } else if (kind === "capture") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.11);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now); osc.stop(now + 0.12);
    } else if (kind === "check") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.setValueAtTime(660, now + 0.08);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now); osc.stop(now + 0.22);
    } else if (kind === "win") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(554, now + 0.1);
      osc.frequency.setValueAtTime(659, now + 0.2);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.start(now); osc.stop(now + 0.45);
    }
  } catch (e) {}
}

function setBotQuote(event) {
  const bubble = document.getElementById("botSpeech");
  if (!bubble) return;
  const theme = document.getElementById("selBoard").value;
  const pieces = document.getElementById("selPieces").value;
  const isDdlc = theme === "ddlc" || pieces === "ddlc";
  const isMarvel = theme === "marvel" || pieces === "marvel";
  const lines = {
    start: isMarvel ? "Avengers assemble! Show me your endgame strategy." : (isDdlc ? "Welcome to the Literature Club! Let's write a poem on the 64 squares~" : "Good luck! Show me what you've got."),
    capture: isMarvel ? "Direct hit! That piece just got snapped off the board." : (isDdlc ? "Ehehe~ That piece belongs in my poem now!" : "Ooh, nice exchange! Things are heating up."),
    check: isMarvel ? "Incoming! Your King is under fire—Check!" : (isDdlc ? "Careful! Your King's heart is beating fast—Check!" : "Check! Watch your King closely."),
    win: isMarvel ? "Victory! Worthy of lifting Mjolnir!" : (isDdlc ? "Amazing match! You're a true Literature Club Grandmaster~" : "Well played! You earned that victory."),
loss: isMarvel ? "We'll get 'em in the sequel. Rematch?" : (isDdlc ? "Don't worry, every great writer revises their draft. Rematch?" : "Good game! Want to run it back?")
};
bubble.textContent = lines[event] || lines.start;
}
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
playSfx("win");
alert("Doki Doki Literature Club theme & pieces equipped!");
};
window.setMarvelTheme = function () {
document.getElementById("selBoard").value = "marvel";
document.getElementById("selPieces").value = "marvel";
applyTheme();
playSfx("win");
alert("Marvel Stark Tech board & Avengers vs Villains pieces equipped!");
};window.applyTheme = function () {
  const b = document.getElementById("selBoard").value;
  const r = document.documentElement.style;
  const themes = {
    wood: new Array("#F0D9B5", "#B58863"),
    green: new Array("#EEEED2", "#769656"),
    blue: new Array("#DEE3E6", "#8CA2AD"),
    marvel: new Array("#F5E6D3", "#9E2A2B"),
    ddlc: new Array("#FFEEF5", "#E498BA"),
    cyber: new Array("#1E293B", "#0F172A"),
    ice: new Array("#E0F2FE", "#38BDF8"),
    volcano: new Array("#44403C", "#1C1917"),
    emerald: new Array("#ECFDF5", "#047857")
  };
  if (themes[b]) {
    r.setProperty("--light", themes[b].at(0));
    r.setProperty("--dark", themes[b].at(1));
  } else {
    r.setProperty("--light", document.getElementById("colLight").value);
    r.setProperty("--dark", document.getElementById("colDark").value);
  }
  renderBoard();
};

const PIECE_PATHS = {
  p: "M32 82 L68 82 L64 73 L36 73 Z M39 73 L43 48 L57 48 L61 73 Z M50 22 A14 14 0 1 0 50 50 A14 14 0 1 0 50 22 Z",
  r: "M27 82 L73 82 L68 72 L32 72 Z M35 72 L38 38 L62 38 L65 72 Z M31 38 L31 22 L40 22 L40 29 L46 29 L46 22 L54 22 L54 29 L60 29 L60 22 L69 22 L69 38 Z",
  n: "M27 82 L73 82 L68 72 L32 72 Z M36 72 L36 48 L28 38 L44 20 L65 30 L69 48 L54 50 L64 72 Z",
  b: "M27 82 L73 82 L68 72 L32 72 Z M36 72 L42 46 L58 46 L64 72 Z M50 18 C36 28 36 44 50 48 C64 44 64 28 50 18 Z M50 10 A5 5 0 1 0 50 20 A5 5 0 1 0 50 10 Z",
  q: "M26 82 L74 82 L69 72 L31 72 Z M33 72 L24 32 L40 46 L50 24 L60 46 L76 32 L67 72 Z",
  k: "M26 82 L74 82 L69 72 L31 72 Z M34 72 L32 38 L68 38 L66 72 Z M47 14 L53 14 L53 38 L47 38 Z M40 21 L60 21 L60 27 L40 27 Z"
};

function createPieceSvg(type, color) {
  const style = document.getElementById("selPieces").value;
  const isW = color === "w";
  let fill = isW ? "#FAF8F2" : "#25272D";
  let stroke = isW ? "#222226" : "#DCDCE2";
  let accent = isW ? "#D6CFC2" : "#555966";
  let badgeTxt = "";

  if (style === "marvel") {
    const wColors = { k: "#D92B2B", q: "#1D4ED8", r: "#64748B", n: "#EF4444", b: "#7C3AED", p: "#2563EB" };
    const bColors = { k: "#581C87", q: "#991B1B", r: "#374151", n: "#111827", b: "#15803D", p: "#166534" };
    const wBadges = { k: "IM", q: "CA", r: "TH", n: "SM", b: "DS", p: "A" };
    const bBadges = { k: "TH", q: "SW", r: "UL", n: "VN", b: "LK", p: "H" };
    fill = isW ? wColors[type] : bColors[type];
    stroke = isW ? "#FACC15" : "#F87171";
    accent = isW ? "#38BDF8" : "#A855F7";
    badgeTxt = isW ? wBadges[type] : bBadges[type];
  } else if (style === "ddlc") {
    fill = isW ? "#FFF0F6" : "#3B1E40";
    stroke = isW ? "#B94B7D" : "#FF87B9";
    const map = { q: "#41B973", b: "#9B5FE0", n: "#FF7DAF", r: "#EB555F", k: "#5F9BE6", p: "#F59BBE" };
    accent = map[type] || "#F59BBE";
  } else if (style === "neon") {
    fill = isW ? "#0F172A" : "#1E1B4B";
    stroke = isW ? "#22D3EE" : "#F472B6";
    accent = stroke;
  } else if (style === "royal") {
    fill = isW ? "#FFFBEB" : "#18181B";
    stroke = "#D97706";
    accent = "#F59E0B";
  } else if (style === "glass") {
    fill = isW ? "rgba(255,255,255,0.78)" : "rgba(30,41,59,0.82)";
    stroke = isW ? "#0284C7" : "#94A3B8";
    accent = "#38BDF8";
  } else if (style === "minimal") {
    fill = isW ? "#F8FAFC" : "#0F172A";
    stroke = isW ? "#334155" : "#CBD5E1";
    badgeTxt = type.toUpperCase();
  } else if (style === "custom") {
    fill = isW ? document.getElementById("colW").value : document.getElementById("colB").value;
    accent = document.getElementById("colAcc").value;
  }

  const ns = ["http:/", ["www", "w3", "org"].join("."), "2000", "svg"].join("/");
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", "piece");
  svg.setAttribute("viewBox", "0 0 100 100");

  if (style === "minimal") {
    const circ = document.createElementNS(ns, "circle");
    circ.setAttribute("cx", "50");
    circ.setAttribute("cy", "50");
    circ.setAttribute("r", "36");
    circ.setAttribute("fill", fill);
    circ.setAttribute("stroke", stroke);
    circ.setAttribute("stroke-width", "5");
    svg.appendChild(circ);
  } else {
    const shape = document.createElementNS(ns, "path");
    shape.setAttribute("d", PIECE_PATHS[type]);
    shape.setAttribute("fill", fill);
    shape.setAttribute("stroke", stroke);
    shape.setAttribute("stroke-width", "4.2");
    shape.setAttribute("stroke-linejoin", "round");
    svg.appendChild(shape);
  }

  if (style === "ddlc" || style === "custom") {
    const bow = document.createElementNS(ns, "polygon");
    bow.setAttribute("points", "50,64 34,56 37,70 50,64 66,56 63,70");
    bow.setAttribute("fill", accent);
    bow.setAttribute("stroke", stroke);
    bow.setAttribute("stroke-width", "2.2");
    svg.appendChild(bow);
  }

  if (style === "marvel") {
    const core = document.createElementNS(ns, "circle");
    core.setAttribute("cx", "50");
    core.setAttribute("cy", "58");
    core.setAttribute("r", "12");
    core.setAttribute("fill", accent);
    core.setAttribute("stroke", stroke);
    core.setAttribute("stroke-width", "2.5");
    svg.appendChild(core);
  }

  if (badgeTxt) {
    const txt = document.createElementNS(ns, "text");
    txt.setAttribute("x", "50");
    txt.setAttribute("y", style === "minimal" ? "58" : "62");
    txt.setAttribute("text-anchor", "middle");
    txt.setAttribute("font-size", style === "minimal" ? "26" : "11");
    txt.setAttribute("font-weight", "900");
    txt.setAttribute("fill", style === "marvel" ? "#FFFFFF" : stroke);
    txt.textContent = badgeTxt;
    svg.appendChild(txt);
  }
  return svg;
}

function updateMaterialAndCaptures() {
  const start = { p: 8, n: 2, b: 2, r: 2, q: 1 };
  const curW = { p: 0, n: 0, b: 0, r: 0, q: 0 };
  const curB = { p: 0, n: 0, b: 0, r: 0, q: 0 };
  const b = game.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const cell = b.at(r).at(c);
      if (!cell || cell.type === "k") continue;
      if (cell.color === "w") curW[cell.type]++;
      else curB[cell.type]++;
    }
  }
  const iconsW = { q: "♕", r: "♖", b: "♗", n: "♘", p: "♙" };
  const iconsB = { q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
  const pts = { q: 9, r: 5, b: 3, n: 3, p: 1 };
  let wLost = "", bLost = "", wScore = 0, bScore = 0;
  new Array("q", "r", "b", "n", "p").forEach(function (t) {
    for (let i = 0; i < Math.max(0, start[t] - curW[t]); i++) wLost += iconsW[t];
    for (let i = 0; i < Math.max(0, start[t] - curB[t]); i++) bLost += iconsB[t];
    wScore += curW[t] * pts[t];
    bScore += curB[t] * pts[t];
  });
  const diff = wScore - bScore;
  const wCapStr = bLost + (diff > 0 ? " +" + diff : "");
  const bCapStr = wLost + (diff < 0 ? " +" + (-diff) : "");
  document.getElementById("botCap").textContent = playerColor === "w" ? wCapStr : bCapStr;
  document.getElementById("topCap").textContent = playerColor === "w" ? bCapStr : wCapStr;
}

function updateMoveStrip() {
  const strip = document.getElementById("moveStrip");
  if (!strip) return;
  strip.innerHTML = "";
  const hist = game.history();
  for (let i = 0; i < hist.length; i += 2) {
    const pill = document.createElement("span");
    pill.className = "move-pill";
    const num = Math.floor(i / 2) + 1;
    pill.textContent = num + ". " + hist.at(i) + (hist.at(i + 1) ? " " + hist.at(i + 1) : "");
    strip.appendChild(pill);
  }
  strip.scrollLeft = strip.scrollWidth;
}

function renderBoard() {
  const boardEl = document.getElementById("board");
  boardEl.innerHTML = "";
  const state = reviewMode ? reviewFrames.at(reviewIdx).board : game.board();
  const legal = (!reviewMode && matchInProgress && selectedSq)
    ? game.moves({ square: selectedSq, verbose: true }).map(function (m) { return m.to; })
    : new Array();
  const hist = game.history({ verbose: true });
  const last = hist.length ? hist.at(hist.length - 1) : null;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const br = playerColor === "w" ? r : 7 - r;
      const bc = playerColor === "w" ? c : 7 - c;
      const sqName = "abcdefgh".charAt(bc) + (8 - br);
      const cell = state.at(br).at(bc);
      const isLight = (br + bc) % 2 === 0;

      const div = document.createElement("div");
      div.className = "sq " + (isLight ? "light" : "dark");
      if (last && (last.from === sqName || last.to === sqName)) div.classList.add("last");
      if (selectedSq === sqName) div.classList.add("sel");
      if (cell && cell.type === "k" && game.in_check() && cell.color === game.turn()) div.classList.add("check");

      if (c === 0) {
        const cr = document.createElement("span");
        cr.className = "coord-r";
        cr.style.color = isLight ? "var(--dark)" : "var(--light)";
        cr.textContent = String(8 - br);
        div.appendChild(cr);
      }
      if (r === 7) {
        const cf = document.createElement("span");
        cf.className = "coord-f";
        cf.style.color = isLight ? "var(--dark)" : "var(--light)";
        cf.textContent = "abcdefgh".charAt(bc);
        div.appendChild(cf);
      }

      if (cell) div.appendChild(createPieceSvg(cell.type, cell.color));
      if (legal.includes(sqName)) {
        const marker = document.createElement("div");
        marker.className = cell ? "cap-ring" : "dot";
        div.appendChild(marker);
      }
      div.onclick = function () { onSquareTap(sqName); };
      boardEl.appendChild(div);
    }
  }
  updateOpening();
  updateMaterialAndCaptures();
  updateMoveStrip();
}

function onSquareTap(sq) {
  if (!matchInProgress || reviewMode || game.game_over()) return;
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
if (game.in_check()) { playSfx("check"); setBotQuote("check"); }
else if (res.captured) { playSfx("capture"); setBotQuote("capture"); }
else { playSfx("move"); }
if (wTime > 0) {
if (res.color === "w") wTime += incTime;
else bTime += incTime;
updateClocks();
}
selectedSq = null;
updateEvalBar();
renderBoard();
if (mode === "puzzle") {
if (res.san === activePuzzle.sol || game.in_checkmate()) {
if (isDailyPuzzle) {
profile.dailyDoneDate = new Date().toISOString().slice(0, 10);
}
unlockAchievement("puzzle_master");
finishMatch(isDailyPuzzle ? "Daily Puzzle Solved!" : "Puzzle Solved!", "win");
} else {
game.undo();
renderBoard();
document.getElementById("statusTxt").textContent = "Not quite! Try another tactical move.";
}
return;
}
if (mode === "online" && onlineRoomId) {
db.ref("rooms/" + onlineRoomId).update({ fen: game.fen(), lastMove: moveObj, pgn: game.pgn() });
}
if (checkEndState()) return;
if (mode === "bot" && game.turn() !== playerColor) {
document.getElementById("statusTxt").textContent = activeMatchBot.name + " is thinking...";
setTimeout(function () {
if (!matchInProgress) return;
const aiMove = pickBotMove();
if (aiMove) {
const aiRes = game.move(aiMove);
if (game.in_check()) playSfx("check");
else if (aiRes && aiRes.captured) playSfx("capture");
else playSfx("move");
}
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
const p = b.at(r).at(c);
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
g.move(moves.at(i));
best = Math.max(best, minimax(g, depth - 1, alpha, beta, false));
g.undo();
alpha = Math.max(alpha, best);
if (beta <= alpha) break;
}
return best;
} else {
let best = Infinity;
for (let i = 0; i < moves.length; i++) {
g.move(moves.at(i));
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
if (Math.random() < activeMatchBot.blunder) return moves.at(Math.floor(Math.random() * moves.length));
const aiWhite = game.turn() === "w";
let bestMove = moves.at(0);
let bestVal = aiWhite ? -Infinity : Infinity;
for (let i = 0; i < moves.length; i++) {
game.move(moves.at(i));
const val = minimax(game, activeMatchBot.depth - 1, -Infinity, Infinity, !aiWhite);
game.undo();
if (aiWhite ? val > bestVal : val < bestVal) { bestVal = val; bestMove = moves.at(i); }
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
if (mode === "puzzle") return;
const hist = game.history().slice(0, 6).join(" ");
let found = "Opening Theory";
Object.keys(OPENINGS).forEach(function (seq) {
if (hist.startsWith(seq)) found = OPENINGS[seq];
});
document.getElementById("openingTxt").textContent = hist ? found : "Starting Position";
}
function finishMatch(resultText, outcome) {
matchInProgress = false;
selectedSq = null;
clearInterval(clockTimer);
document.getElementById("btnResign").disabled = true;
document.getElementById("btnUndo").disabled = true;
document.getElementById("btnReview").disabled = (mode === "puzzle");
document.getElementById("navActiveGame").style.display = "none";
let eloDelta = 0;
let catLabel = "";
if (mode === "bot" || mode === "online") {
const cat = getTimeCategory();
catLabel = " " + cat.charAt(0).toUpperCase() + cat.slice(1);
const curElo = profile.elos[cat] || 1200;
const oppElo = mode === "bot" ? activeMatchBot.elo : 1200;
const expected = 1 / (1 + Math.pow(10, (oppElo - curElo) / 400));
const score = outcome === "win" ? 1 : (outcome === "draw" ? 0.5 : 0);
eloDelta = Math.round(32 * (score - expected));
profile.elos[cat] = Math.max(100, curElo + eloDelta);
} else if (mode === "puzzle" && outcome === "win") {
catLabel = " Puzzle";
const curP = profile.elos.puzzle || 1200;
const pRat = activePuzzle ? activePuzzle.rating : 1200;
const expected = 1 / (1 + Math.pow(10, (pRat - curP) / 400));
eloDelta = Math.max(5, Math.round(28 * (1 - expected)));
profile.elos.puzzle = curP + eloDelta;
}
if (outcome === "win") {
playSfx("win");
setBotQuote("win");
profile.streak = (profile.streak || 0) + 1;
unlockAchievement("first_win");
if (document.getElementById("selBoard").value === "ddlc" || document.getElementById("selPieces").value === "ddlc") unlockAchievement("ddlc_win");
if (document.getElementById("selPieces").value === "marvel") unlockAchievement("marvel_win");
if (mode === "bot") {
if (!profile.defeated.includes(activeMatchBot.elo)) profile.defeated.push(activeMatchBot.elo);
if (activeMatchBot.elo >= 1500) unlockAchievement("club_1500");
if (activeMatchBot.elo >= 2600) unlockAchievement("gm_2600");
renderBotList();
}
} else if (outcome === "loss") {
setBotQuote("loss");
profile.streak = 0;
}
const deltaStr = eloDelta !== 0 ? " (" + (eloDelta > 0 ? "+" : "") + eloDelta + catLabel + " Elo)" : "";
document.getElementById("statusTxt").textContent = resultText + deltaStr;
if (mode === "online") unlockAchievement("online_gg");
profile.archive.unshift(new Date().toLocaleDateString() + " - " + (mode === "bot" ? activeMatchBot.name : (mode === "puzzle" ? "Puzzle" : "Match")) + " - " + resultText + deltaStr);
saveProfile();
renderBoard();
}
function checkEndState() {
if (!game.game_over()) return false;
if (game.in_checkmate()) {
const won = game.turn() !== playerColor;
finishMatch(won ? "Checkmate! You Win!" : "Checkmate! You Lost.", won ? "win" : "loss");
} else {
finishMatch("Draw!", "draw");
}
return true;
}
function fmtClock(sec) {
if (sec <= 0) return "0:00";
const m = Math.floor(sec / 60);
const s = sec % 60;
return m + ":" + (s < 10 ? "0" : "") + s;
}
function updateClocks() {
const topEl = document.getElementById("topClock");
const botEl = document.getElementById("botClock");
if (wTime === -1) { topEl.textContent = "∞"; botEl.textContent = "∞"; topEl.classList.remove("on"); botEl.classList.remove("on"); return; }
const isPlayerTurn = game.turn() === playerColor;
topEl.classList.toggle("on", matchInProgress && !isPlayerTurn);
botEl.classList.toggle("on", matchInProgress && isPlayerTurn);
topEl.textContent = fmtClock(playerColor === "w" ? bTime : wTime);
botEl.textContent = fmtClock(playerColor === "w" ? wTime : bTime);
}
function startClocks() {
clearInterval(clockTimer);
const val = document.getElementById("selTime").value;
if (val === "0" || mode === "puzzle") { wTime = -1; bTime = -1; updateClocks(); return; }
const parts = val.split("|");
wTime = parseInt(parts.at(0), 10);
bTime = wTime;
incTime = parseInt(parts.at(1), 10);
updateClocks();
clockTimer = setInterval(function () {
if (!matchInProgress) return;
if (game.turn() === "w") {
wTime--;
if (wTime <= 0) { updateClocks(); finishMatch(playerColor === "w" ? "Time Out! You Lost." : "Opponent Flagged! You Win!", playerColor === "w" ? "loss" : "win"); return; }
} else {
bTime--;
if (bTime <= 0) { updateClocks(); finishMatch(playerColor === "b" ? "Time Out! You Lost." : "Opponent Flagged! You Win!", playerColor === "b" ? "loss" : "win"); return; }
}
updateClocks();
}, 1000);
}
function setupMatch(newMode, customFen) {
mode = newMode;
matchInProgress = true;
reviewMode = false;
document.getElementById("reviewBar").style.display = "none";
document.getElementById("btnReview").disabled = true;
document.getElementById("btnResign").disabled = (mode === "puzzle");
document.getElementById("btnUndo").disabled = (mode === "online" || mode === "puzzle");
document.getElementById("navActiveGame").style.display = "block";
document.getElementById("chatCard").style.display = mode === "online" ? "block" : "none";
document.getElementById("botName").textContent = "♔ " + profile.username + " (" + getActiveElo() + ")";
game = customFen ? new Chess(customFen) : new Chess();
if (customFen) {
playerColor = game.turn();
} else {
const c = document.getElementById("selColor").value;
playerColor = c === "r" ? (Math.random() < 0.5 ? "w" : "b") : c;
}
selectedSq = null;
setBotQuote("start");
document.getElementById("statusTxt").textContent = mode === "puzzle" ? "Find the Best Move!" : "Your Turn";
updateEvalVisibility();
updateEvalBar();
startClocks();
renderBoard();
goPage("p-game", document.getElementById("navActiveGame"));
if (mode === "bot" && playerColor === "b") {
setTimeout(function () { if (matchInProgress) { game.move(pickBotMove()); renderBoard(); } }, 300);
}
}
window.startBotGame = function () {
if (matchInProgress && !confirm("Abandon current match and start a new game against " + selectedBot.name + "?")) return;
activeMatchBot = selectedBot;
document.getElementById("topName").textContent = activeMatchBot.avatar + " " + activeMatchBot.name + " (" + activeMatchBot.elo + ")";
setupMatch("bot");
};
window.startDailyPuzzle = function () {
const today = new Date().toISOString().slice(0, 10);
if (profile.dailyDoneDate === today) {
return alert("You already solved today's Daily Puzzle! Play Normal Puzzles anytime for unlimited tactical training.");
}
if (matchInProgress && !confirm("Abandon current match and play today's Daily Puzzle?")) return;
const dayNum = Math.floor(Date.now() / 86400000);
activePuzzle = PUZZLES.at(dayNum % PUZZLES.length);
isDailyPuzzle = true;
document.getElementById("topName").textContent = "📅 Daily Puzzle (" + activePuzzle.rating + ")";
document.getElementById("openingTxt").textContent = activePuzzle.title;
setupMatch("puzzle", activePuzzle.fen);
};
window.startNormalPuzzle = function () {
if (matchInProgress && !confirm("Abandon current match and start a Tactical Puzzle?")) return;
activePuzzle = PUZZLES.at(Math.floor(Math.random() * PUZZLES.length));
isDailyPuzzle = false;
document.getElementById("topName").textContent = "🧩 Tactical Puzzle (" + activePuzzle.rating + ")";
document.getElementById("openingTxt").textContent = activePuzzle.title;
setupMatch("puzzle", activePuzzle.fen);
};
window.startLocal2P = function () {
if (matchInProgress && !confirm("Abandon current match and start Pass & Play?")) return;
document.getElementById("topName").textContent = "👥 Player 2";
setupMatch("local");
};
window.undoMove = function () {
if (!matchInProgress || mode === "online" || mode === "puzzle" || reviewMode) return;
game.undo();
if (mode === "bot") game.undo();
renderBoard();
};
window.resignGame = function () {
if (!matchInProgress || reviewMode || mode === "puzzle") return;
if (mode === "online" && onlineRoomId) {
db.ref("rooms/" + onlineRoomId).update({ resignedBy: profile.username });
}
finishMatch("You Resigned.", "loss");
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
reviewFrames = new Array({ board: replay.board(), note: "Starting Position" });
const coach = document.getElementById("selCoach").value;
let goodMoves = 0;
hist.forEach(function (m, i) {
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
note: prefix + "Move " + (i + 1) + " (" + m.san + ") - " + badge + " (" + (swing >= 0 ? "+" : "") + (swing / 100).toFixed(1) + ")"
});
});
const acc = Math.round((goodMoves / hist.length) * 100);
document.getElementById("revAccuracy").textContent = "Match Accuracy: " + acc + "%";
document.getElementById("reviewBar").style.display = "block";
reviewIdx = reviewFrames.length - 1;
document.getElementById("revNote").textContent = reviewFrames.at(reviewIdx).note;
renderBoard();
};
window.stepReview = function (dir) {
reviewIdx = Math.max(0, Math.min(reviewFrames.length - 1, reviewIdx + dir));
document.getElementById("revNote").textContent = reviewFrames.at(reviewIdx).note;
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
await db.ref("users/" + u.toLowerCase()).set({ uid: cred.user.uid, username: u, elos: profile.elos, online: true });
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
const snap = await db.ref("users/" + u.toLowerCase()).get();
if (snap.exists() && snap.val().elos) profile.elos = snap.val().elos;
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
lbl.textContent = "🟢 " + fname;
const btn = document.createElement("button");
btn.className = "btn btn-sm";
btn.textContent = "⚔ Challenge";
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
document.getElementById("topName").textContent = "🟢 " + oppName + " (Online)";
renderBoard();
db.ref("rooms/" + roomId).on("value", function (snap) {
const data = snap.val();
if (!data) return;
if (data.resignedBy && data.resignedBy !== profile.username && matchInProgress) {
finishMatch(data.resignedBy + " Resigned! You Win!", "win");
return;
}
if (data.fen && data.fen !== game.fen()) {
game.load(data.fen);
playSfx("move");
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
badge.textContent = "✔ BEATEN";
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
  const rb = document.getElementById("ratingsBox");
  if (rb) {
    rb.innerHTML = "";
    new Array("bullet", "blitz", "rapid", "classical", "puzzle").forEach(function (k) {
      const tile = document.createElement("div");
      tile.style.cssText = "background:#23211E;padding:10px;border-radius:8px;border:1px solid #3A3732;display:flex;justify-content:space-between;font-weight:700;";
      tile.textContent = k.toUpperCase() + ": " + (profile.elos[k] || 1200);
      rb.appendChild(tile);
    });
  }
  const ab = document.getElementById("achBox");
  ab.innerHTML = "";
  ACHIEVEMENTS.forEach(function (a) {
    const card = document.createElement("div");
    card.className = "ach" + (profile.achievements.includes(a.id) ? " on" : "");
    const title = document.createElement("div");
    title.style.fontWeight = "800";
    title.textContent = a.title;
    const desc = document.createElement("div");
    desc.style.cssText = "font-size:0.8rem;color:#bbb;margin-top:2px;";
    desc.textContent = a.desc;
    card.appendChild(title);
    card.appendChild(desc);
    ab.appendChild(card);
  });
  const arch = document.getElementById("archiveBox");
  arch.innerHTML = "";
  if (!profile.archive.length) {
    arch.textContent = "No games yet.";
  } else {
    profile.archive.forEach(function (e) {
      const row = document.createElement("div");
      row.style.cssText = "padding:6px 0;border-bottom:1px solid #36332E;";
      row.textContent = e;
      arch.appendChild(row);
    });
  }
}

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
window.saveProfile = function () {
  localStorage.setItem("lxc_profile", JSON.stringify(profile));
  const st = document.getElementById("hdrStreak");
  if (st) st.textContent = "🔥" + (profile.streak || 0);
  const cat = getTimeCategory();
  document.getElementById("hdrUser").textContent = profile.username + " (" + (profile.elos[cat] || 1200) + " " + cat.charAt(0).toUpperCase() + cat.slice(1) + ")";
  if (profile.uid && db) {
    db.ref("users/" + profile.username.toLowerCase()).update({
      elos: profile.elos,
      streak: profile.streak || 0,
      defeated: profile.defeated || new Array(),
      achievements: profile.achievements || new Array(),
      archive: (profile.archive || new Array()).slice(0, 30),
      dailyDoneDate: profile.dailyDoneDate || ""
    });
  }
};

function syncFromCloud(uName) {
  if (!db || !uName || uName === "Guest") return;
  db.ref("users/" + uName.toLowerCase()).once("value", function (s) {
    const d = s.val();
    if (!d) return;
    if (d.elos) profile.elos = Object.assign(profile.elos, d.elos);
    if (typeof d.streak === "number") profile.streak = d.streak;
    if (Array.isArray(d.defeated)) profile.defeated = d.defeated;
    if (Array.isArray(d.achievements)) profile.achievements = d.achievements;
    if (Array.isArray(d.archive)) profile.archive = d.archive;
    if (d.dailyDoneDate) profile.dailyDoneDate = d.dailyDoneDate;
    localStorage.setItem("lxc_profile", JSON.stringify(profile));
    const st = document.getElementById("hdrStreak");
    if (st) st.textContent = "🔥" + (profile.streak || 0);
    const cat = getTimeCategory();
    document.getElementById("hdrUser").textContent = profile.username + " (" + (profile.elos[cat] || 1200) + " " + cat.charAt(0).toUpperCase() + cat.slice(1) + ")";
    renderBotList();
  });
}

if (auth) {
  auth.onAuthStateChanged(function (u) {
    if (u) {
      profile.uid = u.uid;
   if (u.email) profile.username = u.email.replace("@lxc.chess", "");
      syncFromCloud(profile.username);
      loadFriends();
      listenForInvites();
    }
  });
}


saveProfile();
renderBotList();
renderBoard();
