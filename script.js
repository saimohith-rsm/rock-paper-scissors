/* ==============================
   Rock Paper Scissors — script.js
   Author: Sai Mohith
   Description: Game logic, UI interactivity, optional features:
     - countdown reveal
     - WebAudio click + result sounds
     - localStorage leaderboard
     - dark/light theme toggle
   ============================== */

(() => {
  // ---------- Cached DOM ----------
  const choices = Array.from(document.querySelectorAll('.choice'));
  const playerScoreEl = document.getElementById('player-score');
  const computerScoreEl = document.getElementById('computer-score');
  const resultTextEl = document.getElementById('resultText');
  const playerPreview = document.getElementById('playerPreview');
  const computerPreview = document.getElementById('computerPreview');
  const roundEl = document.getElementById('round');
  const playAgainBtn = document.getElementById('playAgainBtn');
  const restartBtn = document.getElementById('restartBtn');
  const toastEl = document.getElementById('toast');
  const countdownEl = document.getElementById('countdown');
  const winsEl = document.getElementById('wins');
  const lossesEl = document.getElementById('losses');
  const drawsEl = document.getElementById('draws');
  const themeToggle = document.getElementById('themeToggle');

  // ---------- Game state ----------
  let playerScore = 0;
  let computerScore = 0;
  let round = 1;
  let wins = 0, losses = 0, draws = 0;
  let busy = false; // prevents double clicks during countdown

  const CHOICES = ['rock','paper','scissors'];

  // ---------- LocalStorage keys ----------
  const LS_KEY = 'rps_stats_v1';

  function loadFromStorage(){
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      wins = data.wins || 0;
      losses = data.losses || 0;
      draws = data.draws || 0;
      playerScore = data.playerScore || 0;
      computerScore = data.computerScore || 0;
      round = data.round || 1;
    } catch(e){
      console.warn('Failed to load storage', e);
    }
  }

  function saveToStorage(){
    const data = { wins, losses, draws, playerScore, computerScore, round };
    localStorage.setItem(LS_KEY, JSON.stringify(data));
  }

  // ---------- Theme (persisted) ----------
  const THEME_KEY = 'rps_theme';
  function applyTheme(theme){
    if (theme === 'light') {
      document.documentElement.setAttribute('data-theme','light');
      themeToggle.checked = true;
    } else {
      document.documentElement.removeAttribute('data-theme');
      themeToggle.checked = false;
    }
    localStorage.setItem(THEME_KEY, theme);
  }
  const storedTheme = localStorage.getItem(THEME_KEY) || 'dark';
  applyTheme(storedTheme);

  themeToggle.addEventListener('change', () => {
    const theme = themeToggle.checked ? 'light' : 'dark';
    applyTheme(theme);
    showToast(`Switched to ${theme} mode`);
  });

  // ---------- Sounds: simple WebAudio (no external files) ----------
  const audioCtx = (typeof window.AudioContext !== 'undefined') ? new window.AudioContext() : null;
  function beep(freq = 440, length = 0.08, type='sine', gain=0.06){
    if (!audioCtx) return;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.value = gain;
    o.connect(g); g.connect(audioCtx.destination);
    o.start();
    setTimeout(()=>{ o.stop(); o.disconnect(); g.disconnect(); }, length * 1000);
  }
  function clickSound(){ beep(900,0.05,'square',0.05); }
  function winSound(){ beep(740,0.14,'sine',0.08); beep(1000,0.07,'sine',0.05); }
  function loseSound(){ beep(220,0.16,'sawtooth',0.08); }
  function drawSound(){ beep(440,0.09,'triangle',0.06); }

  // ---------- Utility: random computer choice ----------
  function randomChoice(){
    const idx = Math.floor(Math.random() * 3);
    return CHOICES[idx];
  }

  // ---------- Compare function ----------
  // returns 'win' | 'lose' | 'draw'
  function evaluate(player, computer) {
    if (player === computer) return 'draw';
    if (
      (player === 'rock' && computer === 'scissors') ||
      (player === 'paper' && computer === 'rock') ||
      (player === 'scissors' && computer === 'paper')
    ) return 'win';
    return 'lose';
  }

  // ---------- UI helpers ----------
  function setResultState(state, text){
    resultTextEl.classList.remove('result-win','result-lose','result-draw');
    if (state === 'win') resultTextEl.classList.add('result-win');
    if (state === 'lose') resultTextEl.classList.add('result-lose');
    if (state === 'draw') resultTextEl.classList.add('result-draw');
    resultTextEl.textContent = text;
  }

  function updateScores(){
    playerScoreEl.textContent = playerScore;
    computerScoreEl.textContent = computerScore;
    roundEl.textContent = round;
    winsEl.textContent = wins;
    lossesEl.textContent = losses;
    drawsEl.textContent = draws;
    saveToStorage();
  }

  function showChoicePreview(el, choice){
    if (!choice) { el.textContent = '—'; return; }
    // If images exist, show small images; else show capitalized text
    const imgPath = `assets/images/${choice}.png`;
    // Use an <img> tag (it will 404 if missing — user should provide images)
    el.innerHTML = `<img src="${imgPath}" alt="${choice}" style="width:64px;height:64px;object-fit:contain">`;
  }

  // toast helper
  let toastTimer = null;
  function showToast(message, ms = 1700){
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    toastEl.textContent = message;
    toastEl.style.opacity = '1';
    toastEl.style.transform = 'translateY(0)';
    toastTimer = setTimeout(()=> {
      toastEl.style.opacity = '0';
      toastEl.style.transform = 'translateY(12px)';
    }, ms);
  }

  // ---------- Countdown reveal ----------
  // returns a promise that resolves when countdown finished
  function doCountdown(seconds = 3){
    return new Promise(resolve => {
      countdownEl.style.opacity = '1';
      let s = seconds;
      countdownEl.textContent = `Revealing in ${s}...`;
      const t = setInterval(() => {
        s--;
        if (s <= 0) {
          clearInterval(t);
          countdownEl.textContent = '';
          countdownEl.style.opacity = '0';
          resolve();
        } else {
          countdownEl.textContent = `Revealing in ${s}...`;
        }
      }, 1000);
    });
  }

  // ---------- Main play function ----------
  async function playRound(playerChoice) {
    if (busy) return;
    busy = true;
    clickSound();

    // show immediate preview of player's choice, hide computer
    setResultState('','Waiting...');
    showChoicePreview(playerPreview, playerChoice);
    showChoicePreview(computerPreview, null);

    // Optionally do a short countdown
    await doCountdown(2); // 2-second countdown; change to 0 to disable

    // computer choice
    const computerChoice = randomChoice();

    // animate small glow on selected button
    highlightChoiceButton(playerChoice);
    highlightComputerChoice(computerChoice);

    // Evaluate
    const res = evaluate(playerChoice, computerChoice);

    if (res === 'win') {
      playerScore++;
      wins++;
      setResultState('win','You Win!');
      winSound();
      showToast('Round Won!');
    } else if (res === 'lose') {
      computerScore++;
      losses++;
      setResultState('lose','You Lose!');
      loseSound();
      showToast('Round Lost!');
    } else {
      draws++;
      setResultState('draw','Draw!');
      drawSound();
      showToast('Draw!');
    }

    // show previews
    showChoicePreview(computerPreview, computerChoice);
    round++;

    updateScores();

    // unlock after short delay
    setTimeout(()=> {
      busy = false;
      removeChoiceHighlights();
    }, 700);
  }

  // ---------- UI: highlight helpers ----------
  function highlightChoiceButton(choice){
    choices.forEach(btn => {
      const c = btn.dataset.choice;
      if (c === choice) {
        btn.style.boxShadow = '0 18px 50px rgba(0,180,216,0.14)';
        btn.style.transform = 'translateY(-8px) scale(1.02)';
      }
    });
  }
  function highlightComputerChoice(choice){
    // flash computer preview
    const el = computerPreview;
    el.style.boxShadow = '0 10px 40px rgba(58,12,163,0.12)';
    setTimeout(()=> el.style.boxShadow = '', 600);
  }
  function removeChoiceHighlights(){
    choices.forEach(btn => {
      btn.style.boxShadow = '';
      btn.style.transform = '';
    });
  }

  // ---------- Reset / Restart ----------
  function resetGame(preserveLeaderboard = true){
    playerScore = 0;
    computerScore = 0;
    round = 1;
    if (!preserveLeaderboard) { wins = 0; losses = 0; draws = 0; }
    playerPreview.innerHTML = '—';
    computerPreview.innerHTML = '—';
    setResultState('', 'Make your move');
    updateScores();
    showToast('Game reset');
  }

  // ---------- Event bindings ----------
  choices.forEach(btn => {
    btn.addEventListener('click', (e) => {
      // If busy (countdown running), ignore
      if (busy) { showToast('Wait a moment...'); return; }
      // require fresh audio context resume for some browsers
      if (audioCtx && audioCtx.state === 'suspended') { audioCtx.resume(); }
      const choice = btn.dataset.choice;
      // ensure we show immediate click feedback
      btn.classList.add('active');
      setTimeout(()=> btn.classList.remove('active'), 120);
      playRound(choice);
    });
  });

  playAgainBtn.addEventListener('click', () => {
    if (busy) return;
    setResultState('','Ready for next round');
    playerPreview.innerHTML = '—';
    computerPreview.innerHTML = '—';
    showToast('Next round ready');
  });

  restartBtn.addEventListener('click', () => {
    resetGame(true);
  });

  // right-click / long press restart (fully reset leaderboard)
  restartBtn.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (confirm('Reset everything including leaderboard?')) {
      resetGame(false);
    }
  });

  // keyboard accessibility: R to restart, 1/2/3 for choices
  document.addEventListener('keydown', (e) => {
    if (e.key === 'r' || e.key === 'R') resetGame(true);
    if (['1','2','3'].includes(e.key)) {
      const idx = parseInt(e.key,10) - 1;
      const choice = CHOICES[idx];
      if (choice) {
        // simulate click
        const btn = document.querySelector(`[data-choice="${choice}"]`);
        if (btn) btn.click();
      }
    }
  });

  // ---------- Initialization ----------
  function init(){
    loadFromStorage();
    updateScores();
    setResultState('','Make your move');
    // small friendly toast on load
    setTimeout(()=> showToast('Tap a choice to play! (1=Rock, 2=Paper, 3=Scissors)'), 800);
  }

  init();

})();
