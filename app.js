const playerGrid = document.querySelector('#player-grid');
const addPlayerButton = document.querySelector('#add-player');
const playerModal = document.querySelector('#player-modal');
const savePlayerButton = document.querySelector('#save-player');
const closePlayerButton = document.querySelector('#player-modal [data-close]');
const playerName = document.querySelector('#player-name');
const playerRole = document.querySelector('#player-role');
const playerSanity = document.querySelector('#player-sanity');
const playerHealth = document.querySelector('#player-health');
const aiInput = document.querySelector('#ai-input');
const aiOutput = document.querySelector('#ai-output');
const aiSubmit = document.querySelector('#ai-submit');
const chipButtons = document.querySelectorAll('.chip');
const soundButtons = document.querySelectorAll('.sound');
const soundStatus = document.querySelector('#sound-status');
const tensionStart = document.querySelector('#tension-start');
const tensionTimer = document.querySelector('#tension-timer');
const notesInput = document.querySelector('#session-notes');
const saveNotes = document.querySelector('#save-notes');
const notesStatus = document.querySelector('#notes-status');
const drawClue = document.querySelector('#draw-clue');
const clueOutput = document.querySelector('#clue-output');
const panicMode = document.querySelector('#panic-mode');
const toggleDarkness = document.querySelector('#toggle-darkness');

const STORAGE_KEY = 'op-master-players';
const NOTES_KEY = 'op-session-notes';

const clueDeck = [
  'Uma gravação de áudio distorcida com sussurros reversos.',
  'Marcas de garras que brilham com energia paranormal.',
  'Um símbolo pintado com sangue seco escondido atrás do altar.',
  'Pegadas molhadas que desaparecem no meio do corredor.',
  'Um diário rasgado que menciona a Ordem 13 vezes.',
  'Um perfume cítrico incomum que só aparece perto da entidade.'
];

let tensionInterval = null;
let tensionSeconds = 0;

const loadPlayers = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
};

const savePlayers = (players) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(players));
};

const renderPlayers = () => {
  const players = loadPlayers();
  playerGrid.innerHTML = '';

  if (!players.length) {
    playerGrid.innerHTML = '<p class="muted">Nenhum agente cadastrado ainda.</p>';
    return;
  }

  players.forEach((player, index) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <h3>${player.name}</h3>
      <p class="muted">${player.role}</p>
      <div class="card__stats">
        <span>Sanidade: ${player.sanity}</span>
        <span>PV: ${player.health}</span>
        <span>Status: ${player.status}</span>
      </div>
      <div class="card__actions">
        <button class="secondary" data-action="stress">+ Estresse</button>
        <button class="secondary" data-action="heal">+ PV</button>
        <button class="ghost" data-action="remove">Remover</button>
      </div>
    `;

    card.querySelectorAll('button').forEach((button) => {
      button.addEventListener('click', () => handlePlayerAction(index, button.dataset.action));
    });

    playerGrid.appendChild(card);
  });
};

const handlePlayerAction = (index, action) => {
  const players = loadPlayers();
  const player = players[index];
  if (!player) return;

  if (action === 'stress') {
    player.sanity = Math.max(0, player.sanity - 5);
    player.status = player.sanity < 20 ? 'Instável' : player.status;
  }

  if (action === 'heal') {
    player.health = Math.min(100, player.health + 5);
  }

  if (action === 'remove') {
    players.splice(index, 1);
  }

  savePlayers(players);
  renderPlayers();
};

const openPlayerModal = () => {
  if (typeof playerModal.showModal === 'function') {
    playerModal.showModal();
    return;
  }

  playerModal.classList.add('dialog-fallback');
  playerModal.setAttribute('open', '');
};

const closePlayerModal = () => {
  if (typeof playerModal.close === 'function') {
    playerModal.close();
    return;
  }

  playerModal.removeAttribute('open');
};

addPlayerButton.addEventListener('click', () => {
  openPlayerModal();
});

if (closePlayerButton) {
  closePlayerButton.addEventListener('click', () => {
    closePlayerModal();
  });
}

playerModal.addEventListener('click', (event) => {
  if (event.target === playerModal && playerModal.classList.contains('dialog-fallback')) {
    closePlayerModal();
  }
});

savePlayerButton.addEventListener('click', (event) => {
  event.preventDefault();
  if (!playerName.value.trim() || !playerRole.value.trim()) {
    playerName.focus();
    return;
  }

  const players = loadPlayers();
  players.push({
    name: playerName.value.trim(),
    role: playerRole.value.trim(),
    sanity: Number(playerSanity.value),
    health: Number(playerHealth.value),
    status: 'Ativo'
  });
  savePlayers(players);
  closePlayerModal();
  playerName.value = '';
  playerRole.value = '';
  renderPlayers();
});

aiSubmit.addEventListener('click', () => {
  const query = aiInput.value.trim();
  if (!query) return;

  aiOutput.innerHTML = `
    <strong>Prompt enviado:</strong>
    <p>${query}</p>
    <hr />
    <p>Resposta sugerida (exemplo): combine pistas físicas e um testemunho emocional para guiar o grupo.</p>
  `;
});

chipButtons.forEach((chip) => {
  chip.addEventListener('click', () => {
    aiInput.value = `Preciso de: ${chip.textContent}`;
    aiInput.focus();
  });
});

soundButtons.forEach((button) => {
  button.addEventListener('click', () => {
    soundButtons.forEach((sound) => sound.classList.remove('active'));
    button.classList.add('active');
    soundStatus.textContent = `Trilha ativa: ${button.textContent}`;
  });
});

const updateTensionTimer = () => {
  tensionSeconds += 1;
  const minutes = String(Math.floor(tensionSeconds / 60)).padStart(2, '0');
  const seconds = String(tensionSeconds % 60).padStart(2, '0');
  tensionTimer.textContent = `${minutes}:${seconds}`;
};

tensionStart.addEventListener('click', () => {
  if (tensionInterval) {
    clearInterval(tensionInterval);
    tensionInterval = null;
    tensionStart.textContent = 'Iniciar tensão';
    return;
  }

  tensionInterval = setInterval(updateTensionTimer, 1000);
  tensionStart.textContent = 'Pausar tensão';
});

saveNotes.addEventListener('click', () => {
  localStorage.setItem(NOTES_KEY, notesInput.value);
  notesStatus.textContent = 'Diário salvo localmente.';
});

drawClue.addEventListener('click', () => {
  const clue = clueDeck[Math.floor(Math.random() * clueDeck.length)];
  clueOutput.textContent = clue;
});

panicMode.addEventListener('click', () => {
  document.body.classList.toggle('panic');
});

toggleDarkness.addEventListener('click', () => {
  document.body.classList.toggle('darkness');
});

document.querySelectorAll('[data-scroll]').forEach((button) => {
  button.addEventListener('click', () => {
    const target = document.querySelector(button.dataset.scroll);
    target?.scrollIntoView({ behavior: 'smooth' });
  });
});

const restoreNotes = () => {
  const stored = localStorage.getItem(NOTES_KEY);
  if (stored) {
    notesInput.value = stored;
    notesStatus.textContent = 'Diário recuperado do último acesso.';
  }
};

restoreNotes();
renderPlayers();
