const suits = [
  { name: "Spades", symbol: "♠", color: "black" },
  { name: "Hearts", symbol: "♥", color: "red" },
  { name: "Diamonds", symbol: "♦", color: "red" },
  { name: "Clubs", symbol: "♣", color: "black" },
];

const ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

const baseRules = {
  A: "引いた人以外がグイ",
  2: "指名された人がグイ",
  3: "引いた人がグイ",
  4: "女子がグイ",
  5: "引いた人の左右がグイ",
  6: "男子がグイ",
  7: "出たら片手を上げて、一番遅い人がグイ",
  8: "連帯責任の相棒を決める",
  9: "好きなゲームをする",
  10: "次のターン、3枚引く",
  J: "好きなルールを作る",
  Q: "クエスチョンマスター",
  K: "キングスカップに注ぐ",
  JOKER: "ジョーカー",
};

const compactRules = {
  A: ["みんなでグイ", "引いた人以外"],
  2: ["指名でグイ", "選ばれた人"],
  3: ["自分がグイ", "引いた人"],
  4: ["女子がグイ", "対象の人"],
  5: ["左右がグイ", "引いた人の両隣"],
  6: ["男子がグイ", "対象の人"],
  7: ["遅い人がグイ", "片手を上げる"],
  8: ["相棒を決める", "次の8で解除"],
  9: ["ゲームをする", "好きなゲーム"],
  10: ["次の人は3枚", "引き切るまで継続"],
  J: ["ルール作成", "好きなルール"],
  Q: ["Question Master", "質問に答えたらグイ"],
  K: ["King Count", "4枚目はショット"],
  JOKER: ["Joker Count", "2枚目はショット2杯"],
};

const state = {
  players: [],
  currentPlayerIndex: 0,
  deck: [],
  history: [],
  partner: "",
  questionMaster: "",
  kingCount: 0,
  jokerCount: 0,
  drawsRemainingThisTurn: 1,
  nextTurnDraws: 1,
  gameEnded: false,
};

const el = {
  setupScreen: document.querySelector("#setupScreen"),
  gameScreen: document.querySelector("#gameScreen"),
  setupForm: document.querySelector("#setupForm"),
  playerCount: document.querySelector("#playerCount"),
  decreasePlayers: document.querySelector("#decreasePlayers"),
  increasePlayers: document.querySelector("#increasePlayers"),
  playerNameFields: document.querySelector("#playerNameFields"),
  currentPlayerName: document.querySelector("#currentPlayerName"),
  drawButton: document.querySelector("#drawButton"),
  resetButton: document.querySelector("#resetButton"),
  deckStatus: document.querySelector("#deckStatus"),
  drawnCard: document.querySelector("#drawnCard"),
  cardFront: document.querySelector(".card-front"),
  cardRank: document.querySelector("#cardRank"),
  cardSuit: document.querySelector("#cardSuit"),
  cardCornerTop: document.querySelector("#cardCornerTop"),
  cardCornerBottom: document.querySelector("#cardCornerBottom"),
  ruleKicker: document.querySelector("#ruleKicker"),
  ruleTitle: document.querySelector("#ruleTitle"),
  ruleText: document.querySelector("#ruleText"),
  specialNotice: document.querySelector("#specialNotice"),
  ruleBoard: document.querySelector(".rule-board"),
  roundSummary: document.querySelector("#roundSummary"),
  summaryKicker: document.querySelector("#summaryKicker"),
  summaryTitle: document.querySelector("#summaryTitle"),
  summaryText: document.querySelector("#summaryText"),
  partnerStatus: document.querySelector("#partnerStatus"),
  questionMasterStatus: document.querySelector("#questionMasterStatus"),
  kingCountStatus: document.querySelector("#kingCountStatus"),
  jokerCountStatus: document.querySelector("#jokerCountStatus"),
  historyList: document.querySelector("#historyList"),
  historyCount: document.querySelector("#historyCount"),
  toast: document.querySelector("#toast"),
  impactOverlay: document.querySelector("#impactOverlay"),
  impactKicker: document.querySelector("#impactKicker"),
  impactText: document.querySelector("#impactText"),
};

function clampPlayerCount(value) {
  return Math.max(1, Math.min(12, Number(value) || 1));
}

function renderNameFields() {
  const count = clampPlayerCount(el.playerCount.value);
  el.playerCount.value = count;
  const existingValues = [...el.playerNameFields.querySelectorAll("input")].map((input) => input.value);

  el.playerNameFields.innerHTML = "";
  for (let i = 0; i < count; i += 1) {
    const wrapper = document.createElement("label");
    wrapper.className = "name-field";
    wrapper.textContent = `Player ${i + 1}`;

    const input = document.createElement("input");
    input.type = "text";
    input.maxLength = 24;
    input.placeholder = `Player ${i + 1}`;
    input.value = existingValues[i] || `Player ${i + 1}`;
    input.autocomplete = "off";

    wrapper.append(input);
    el.playerNameFields.append(wrapper);
  }
}

function createDeck() {
  const deck = [];
  suits.forEach((suit) => {
    ranks.forEach((rank) => {
      deck.push({
        rank,
        suit: suit.symbol,
        suitName: suit.name,
        color: suit.color,
        label: `${rank}${suit.symbol}`,
      });
    });
  });

  deck.push({ rank: "JOKER", suit: "★", suitName: "Joker Black", color: "black", label: "JOKER★" });
  deck.push({ rank: "JOKER", suit: "☆", suitName: "Joker Gold", color: "red", label: "JOKER☆" });

  return shuffle(deck);
}

function shuffle(cards) {
  const shuffled = [...cards];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function startGame(event) {
  event.preventDefault();
  const inputs = [...el.playerNameFields.querySelectorAll("input")];
  const players = inputs.map((input, index) => input.value.trim() || `Player ${index + 1}`);

  state.players = players;
  state.currentPlayerIndex = 0;
  state.deck = createDeck();
  state.history = [];
  state.partner = "";
  state.questionMaster = "";
  state.kingCount = 0;
  state.jokerCount = 0;
  state.drawsRemainingThisTurn = 1;
  state.nextTurnDraws = 1;
  state.gameEnded = false;

  el.setupScreen.classList.remove("screen-active");
  el.gameScreen.classList.add("screen-active");
  el.gameScreen.classList.remove("game-ended");
  document.body.classList.remove("setup-mode");
  document.body.classList.add("game-mode");
  window.scrollTo(0, 0);
  resetCardVisual();
  renderGame();
}

function resetCardVisual() {
  el.drawnCard.classList.remove("is-flipped", "draw-pulse");
  el.cardFront.classList.remove("is-red", "is-joker");
  el.cardFront.removeAttribute("data-rank");
  el.cardRank.textContent = "?";
  el.cardSuit.textContent = "?";
  el.cardCornerTop.textContent = "";
  el.cardCornerBottom.textContent = "";
  el.summaryKicker.textContent = "Next pour";
  el.summaryTitle.textContent = "カードを引く";
  el.summaryText.textContent = "お題はここにも表示されます。";
}

function currentPlayer() {
  return state.players[state.currentPlayerIndex] || "Player";
}

function drawCard() {
  if (state.gameEnded) return;
  if (state.deck.length === 0) {
    endGame();
    return;
  }

  const player = currentPlayer();
  const card = state.deck.shift();
  const result = resolveRule(card, player);
  state.drawsRemainingThisTurn = Math.max(0, state.drawsRemainingThisTurn - 1);

  state.history.unshift({
    player,
    card: card.label,
    rule: result.rule,
    special: result.special,
  });

  showCard(card);
  renderRule(card, player, result);
  renderGame();
  window.scrollTo(0, 0);

  if (result.isFinalKing || result.isFinalJoker) {
    triggerGoldMoment(result.special);
  }

  if (state.deck.length === 0) {
    endGame();
    return;
  }

  if (state.drawsRemainingThisTurn === 0) {
    state.currentPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;
    state.drawsRemainingThisTurn = state.nextTurnDraws;
    state.nextTurnDraws = 1;
  }
  window.setTimeout(renderGame, 500);
}

function resolveRule(card, player) {
  let rule = baseRules[card.rank];
  let special = "";
  let isFinalKing = false;
  let isFinalJoker = false;

  if (card.rank === "8") {
    if (state.partner) {
      special = `前の相棒「${state.partner}」は解除。${player} が新しい相棒を決めてください。`;
    } else {
      special = `${player} が連帯責任の相棒を決めてください。`;
    }
    state.partner = `${player} の相棒`;
  }

  if (card.rank === "Q") {
    if (state.questionMaster) {
      special = `前のクエスチョンマスター「${state.questionMaster}」は解除。`;
    }
    state.questionMaster = player;
    rule = `${player} がクエスチョンマスター`;
    special = `${special} 次にQが出るまで、質問に答えた人がグイ。`.trim();
  }

  if (card.rank === "K") {
    state.kingCount += 1;
    if (state.kingCount < 4) {
      rule = `K ${state.kingCount}枚目`;
      special = "キングスカップに注ぐ、またはカウントだけ表示。";
    } else {
      rule = "4枚目のK";
      special = `${player} がショットをグイ`;
      isFinalKing = true;
    }
  }

  if (card.rank === "JOKER") {
    state.jokerCount += 1;
    if (state.jokerCount < 2) {
      rule = "JOKER 1枚目";
      special = "カウントだけ表示。次のJOKERにご注意を。";
    } else {
      rule = "2枚目のJOKER";
      special = `${player} がショット2杯`;
      isFinalJoker = true;
    }
  }

  if (card.rank === "10") {
    state.nextTurnDraws = 3;
    special = "次のプレイヤーは3枚引き切るまでターン継続。";
  }

  return { rule, special, isFinalKing, isFinalJoker };
}

function showCard(card) {
  el.drawnCard.classList.remove("is-flipped", "draw-pulse");
  void el.drawnCard.offsetWidth;

  el.cardRank.textContent = card.rank;
  el.cardSuit.textContent = card.suit;
  el.cardCornerTop.innerHTML = `${card.rank}<br>${card.suit}`;
  el.cardCornerBottom.innerHTML = `${card.rank}<br>${card.suit}`;
  el.cardFront.classList.toggle("is-red", card.color === "red");
  el.cardFront.classList.toggle("is-joker", card.rank === "JOKER");
  el.cardFront.dataset.rank = card.rank;
  el.drawnCard.classList.add("is-flipped", "draw-pulse");
}

function renderRule(card, player, result) {
  const summary = compactSummary(card, player, result);
  el.ruleKicker.textContent = `${player} が引いたカード`;
  el.ruleTitle.textContent = card.label;
  el.ruleText.textContent = result.rule;
  el.specialNotice.textContent = result.special;
  el.summaryKicker.textContent = `${player} / ${card.label}`;
  el.summaryTitle.textContent = summary.title;
  el.summaryText.textContent = summary.text;
  el.roundSummary.classList.remove("flash");
  void el.roundSummary.offsetWidth;
  el.roundSummary.classList.add("flash");
}

function compactSummary(card, player, result) {
  if (result.isFinalKing) return { title: "4枚目のK", text: `${player} がショット` };
  if (result.isFinalJoker) return { title: "2枚目JOKER", text: `${player} が2杯` };

  if (card.rank === "K") return { title: `K ${state.kingCount}枚目`, text: "4枚目はショット" };
  if (card.rank === "JOKER") return { title: `JOKER ${state.jokerCount}枚目`, text: "2枚目はショット2杯" };

  const compact = compactRules[card.rank] || [result.rule, result.special || "通常ルール"];
  return {
    title: compact[0],
    text: result.special ? compact[1] : compact[1],
  };
}

function triggerGoldMoment(message) {
  el.drawnCard.classList.add("gold-burst");
  el.ruleBoard.classList.add("gold-burst");
  el.roundSummary.classList.add("gold-burst");
  showImpact(message);
  showToast(message);
  window.setTimeout(() => {
    el.drawnCard.classList.remove("gold-burst");
    el.ruleBoard.classList.remove("gold-burst");
    el.roundSummary.classList.remove("gold-burst");
  }, 1300);
}

function showImpact(message) {
  el.impactKicker.textContent = "Special Shot";
  el.impactText.textContent = message;
  el.impactOverlay.classList.remove("show");
  void el.impactOverlay.offsetWidth;
  el.impactOverlay.classList.add("show");
}

function showToast(message) {
  el.toast.textContent = message;
  el.toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    el.toast.classList.remove("show");
  }, 2800);
}

function renderGame() {
  el.currentPlayerName.textContent = currentPlayer();
  const turnText = state.drawsRemainingThisTurn > 1 ? ` / このターン残り ${state.drawsRemainingThisTurn} 枚` : "";
  el.deckStatus.textContent = state.gameEnded ? "残り 0 枚" : `残り ${state.deck.length} 枚${turnText}`;
  el.partnerStatus.textContent = state.partner || "未設定";
  el.questionMasterStatus.textContent = state.questionMaster || "未設定";
  el.kingCountStatus.textContent = `${state.kingCount} / 4`;
  el.jokerCountStatus.textContent = `${state.jokerCount} / 2`;
  el.historyCount.textContent = `最新 ${Math.min(state.history.length, 2)} / ${state.history.length}`;
  el.drawButton.textContent = state.gameEnded ? "ゲーム終了" : "カードを引く";
  renderHistory();
}

function renderHistory() {
  el.historyList.innerHTML = "";
  state.history.slice(0, 2).forEach((item, index) => {
    const li = document.createElement("li");
    const card = document.createElement("span");
    const detail = document.createElement("span");

    card.className = "history-card";
    detail.className = "history-rule";
    card.textContent = `${state.history.length - index}. ${item.card}`;
    detail.textContent = `${item.player}: ${item.special || item.rule}`;

    li.append(card, detail);
    el.historyList.append(li);
  });
}

function endGame() {
  state.gameEnded = true;
  el.gameScreen.classList.add("game-ended");
  el.ruleKicker.textContent = "54枚すべて引き終わりました";
  el.ruleTitle.textContent = "ゲーム終了";
  el.ruleText.textContent = "今夜のキングスカップは閉店です。";
  el.specialNotice.textContent = "お疲れさまでした。";
  renderGame();
  showToast("ゲーム終了");
}

function resetToSetup() {
  el.gameScreen.classList.remove("screen-active", "game-ended");
  el.setupScreen.classList.add("screen-active");
  document.body.classList.remove("game-mode");
  document.body.classList.add("setup-mode");
  renderNameFields();
}

el.playerCount.addEventListener("input", renderNameFields);
el.decreasePlayers.addEventListener("click", () => {
  el.playerCount.value = clampPlayerCount(el.playerCount.value - 1);
  renderNameFields();
});
el.increasePlayers.addEventListener("click", () => {
  el.playerCount.value = clampPlayerCount(Number(el.playerCount.value) + 1);
  renderNameFields();
});
el.setupForm.addEventListener("submit", startGame);
el.drawButton.addEventListener("click", drawCard);
el.resetButton.addEventListener("click", resetToSetup);

document.body.classList.add("setup-mode");
renderNameFields();
