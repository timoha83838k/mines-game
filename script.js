// --- ЗАЩИТА ---
document.addEventListener('contextmenu', event => event.preventDefault());
document.addEventListener('copy', event => event.preventDefault());
document.addEventListener('cut', event => event.preventDefault());
document.addEventListener('selectstart', event => event.preventDefault());

// --- РАЗВОРОТ НА ВЕСЬ ЭКРАН ---
try {
    if (window.Telegram && window.Telegram.WebApp) {
        window.Telegram.WebApp.expand();
        window.Telegram.WebApp.ready();
        window.Telegram.WebApp.setHeaderColor('#06152A');
        window.Telegram.WebApp.setBackgroundColor('#06152A');
    }
} catch (e) {}

// Константы
const GRID_SIZE = 25;
const MIN_BET = 4;
let balance = 0; 
let currentBet = MIN_BET;
let minesCount = 3;
let isGameActive = false;
let safeCellsRevealed = 0;
let totalSafeCells = GRID_SIZE - minesCount;
let minesLocations = [];
let currentMultiplier = 1.00;
let isAnimating = false;
const MAX_MULTIPLIER = 1000; 

let isDemoMode = false;
let demoBalance = 10000;
let isAutoMode = false;
let autoStopStars = 3; 
let autoInterval = null;

let soundEnabled = true;
let audioCtx = null;
let audioBuffers = {};

const BACKEND_URL = 'https://mines-backend-elz7.onrender.com';

const gridEl = document.getElementById('grid');
const balanceEl = document.getElementById('balance');
const betInput = document.getElementById('betInput');
const minesCountEl = document.getElementById('minesCount');
const mainBtn = document.getElementById('mainBtn');
const multiplierTrack = document.getElementById('multiplierTrack');
const demoBadge = document.getElementById('demoBadge');
const tabMain = document.getElementById('tabMain');
const tabDemo = document.getElementById('tabDemo');
const soundToggleBtn = document.getElementById('soundToggleBtn');

const profileBtn = document.getElementById('profileBtn');
const profileModal = document.getElementById('profileModal');
const closeProfileBtn = document.getElementById('closeProfileBtn');
const profileBalanceEl = document.getElementById('profileBalance');
const copyRefBtn = document.getElementById('copyRefBtn');
const refLinkInput = document.getElementById('refLinkInput');

const claimBonusBtn = document.getElementById('claimBonusBtn');
const bonusTimerText = document.getElementById('bonusTimerText');
const bonusCard = document.querySelector('.bonus-card');

const manualControls = document.getElementById('manualControls');
const autoControls = document.getElementById('autoControls');
const modeManual = document.getElementById('modeManual');
const modeAuto = document.getElementById('modeAuto');
const modeManual2 = document.getElementById('modeManual2');
const modeAuto2 = document.getElementById('modeAuto2');

const questionBtn = document.getElementById('questionBtn');
const rulesModal = document.getElementById('rulesModal');
const closeRulesBtn = document.getElementById('closeRulesBtn');
const shieldBtn = document.getElementById('shieldBtn');
const fairModal = document.getElementById('fairModal');
const closeFairBtn = document.getElementById('closeFairBtn');

const depositBtn = document.getElementById('depositBtn');
const profileDepositBtn = document.getElementById('profileDepositBtn');
const depositModal = document.getElementById('depositModal');
const closeDepositBtn = document.getElementById('closeDepositBtn');
const depositBuyBtn = document.getElementById('depositBuyBtn');
const depositSendBtn = document.getElementById('depositSendBtn');
const depositPaidBtn = document.getElementById('depositPaidBtn');

const profileWithdrawBtn = document.getElementById('profileWithdrawBtn');
const withdrawModal = document.getElementById('withdrawModal');
const closeWithdrawBtn = document.getElementById('closeWithdrawBtn');

const GEM_IMG = `<img src="IMG_0802-no-bg-HD-carve.photos.png" class="game-icon" alt="star">`;
const MINE_IMG = `<img src="IMG_0808.png" class="game-icon" alt="bomb">`;
const STAR_SVG = `<svg viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>`;

const SHOP_URL = 'https://telegram.me/Burger_Stars_bot?start=r5872065756';
const GAME_BOT_URL = 'https://t.me/star_mines_bot';
const ADMIN_URL = 'https://t.me/Chikotiliks0n';

let userId = 'guest';

// TELEGRAM
function initTelegramUser() {
    try {
        const tg = window.Telegram.WebApp;
        if (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) {
            const user = tg.initDataUnsafe.user;
            userId = String(user.id);
            document.getElementById('profileName').textContent = user.first_name || user.username || 'Игрок';
            const photoUrl = user.photo_url;
            if (photoUrl) {
                const headerAvatar = document.getElementById('headerAvatar');
                const headerPlaceholder = document.getElementById('headerAvatarPlaceholder');
                headerAvatar.src = photoUrl;
                headerAvatar.style.display = 'block';
                headerPlaceholder.style.display = 'none';
                
                const profileAvatar = document.getElementById('profileAvatar');
                const profilePlaceholder = document.getElementById('profileAvatarPlaceholder');
                profileAvatar.src = photoUrl;
                profileAvatar.style.display = 'block';
                profilePlaceholder.style.display = 'none';
            }
        }
    } catch (e) {}
}
initTelegramUser();

// ЗАГРУЗКА БАЛАНСА С СЕРВЕРА
async function loadBalance() {
    try {
        const res = await fetch(`${BACKEND_URL}/balance/${userId}`);
        const data = await res.json();
        balance = data.balance;
        updateBalance();
    } catch (e) {
        console.error('Ошибка загрузки баланса', e);
    }
}
loadBalance();

// АУДИО
async function initAudio() {
    if (audioCtx) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const loadSound = async (url, key) => {
        try {
            const response = await fetch(url);
            const arrayBuffer = await response.arrayBuffer();
            const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
            audioBuffers[key] = audioBuffer;
        } catch (e) {}
    };
    await Promise.all([
        loadSound('click.mp3.mp3', 'click'),
        loadSound('boom.mp3.mp3', 'boom'),
        loadSound('win.mp3.m4a', 'win')
    ]);
}
document.addEventListener('click', () => {
    if (!audioCtx) initAudio();
    else if (audioCtx.state === 'suspended') audioCtx.resume();
}, { once: true });

function playSound(key) {
    if (!soundEnabled || !audioCtx || !audioBuffers[key]) return;
    const source = audioCtx.createBufferSource();
    source.buffer = audioBuffers[key];
    if (key === 'click') {
        const gainNode = audioCtx.createGain();
        gainNode.gain.value = 0.5;
        source.connect(gainNode);
        gainNode.connect(audioCtx.destination);
    } else {
        source.connect(audioCtx.destination);
    }
    source.start(0);
}

// ЗВУК
soundToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    soundEnabled = !soundEnabled;
    if (soundEnabled) {
        soundToggleBtn.classList.remove('muted');
        soundToggleBtn.innerHTML = `<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>`;
    } else {
        soundToggleBtn.classList.add('muted');
        soundToggleBtn.innerHTML = `<path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>`;
    }
});

// ПРОФИЛЬ
profileBtn.addEventListener('click', () => {
    profileBalanceEl.textContent = balance.toLocaleString('ru-RU').replace(',', '.');
    profileModal.style.display = 'flex';
    updateBonusTimer();
});
closeProfileBtn.addEventListener('click', () => { profileModal.style.display = 'none'; });
profileModal.addEventListener('click', (e) => { if (e.target === profileModal) profileModal.style.display = 'none'; });

// РЕФ
copyRefBtn.addEventListener('click', () => {
    const link = refLinkInput.value;
    const shareText = `Привет! Пару минут назад поднял 400 звезд в этом боте⭐️: ${link}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareText).then(() => {
            copyRefBtn.textContent = 'Скопировано!';
            setTimeout(() => { copyRefBtn.textContent = 'Поделиться'; }, 1500);
        }).catch(() => alert('Не удалось скопировать.'));
    } else {
        refLinkInput.select();
        document.execCommand('copy');
        copyRefBtn.textContent = 'Скопировано!';
        setTimeout(() => { copyRefBtn.textContent = 'Поделиться'; }, 1500);
    }
});

// БОНУС
const BONUS_COOLDOWN = 12 * 60 * 60 * 1000;
const BONUS_AMOUNT = 3;

function getLastBonusTime() {
    return parseInt(localStorage.getItem('lastBonusTime') || '0', 10);
}
function setLastBonusTime(t) {
    localStorage.setItem('lastBonusTime', t.toString());
}
function canClaimBonus() {
    return Date.now() - getLastBonusTime() >= BONUS_COOLDOWN;
}
function formatRemaining(ms) {
    const totalSec = Math.ceil(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}
function updateBonusTimer() {
    if (!bonusTimerText) return;
    if (canClaimBonus()) {
        bonusTimerText.textContent = 'Бонус доступен! Нажмите «Получить 3 ⭐»';
        claimBonusBtn.disabled = false;
        claimBonusBtn.style.opacity = '1';
        claimBonusBtn.textContent = 'Получить 3 ⭐';
    } else {
        const remaining = BONUS_COOLDOWN - (Date.now() - getLastBonusTime());
        bonusTimerText.textContent = `Доступно через: ${formatRemaining(remaining)}`;
        claimBonusBtn.disabled = true;
        claimBonusBtn.style.opacity = '0.5';
        claimBonusBtn.textContent = 'Уже получено';
    }
}
setInterval(() => { if (profileModal.style.display === 'flex') updateBonusTimer(); }, 1000);

claimBonusBtn.addEventListener('click', async () => {
    if (!canClaimBonus()) return;
    try {
        const res = await fetch(`${BACKEND_URL}/win`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, amount: BONUS_AMOUNT })
        });
        const data = await res.json();
        balance = data.balance;
        updateBalance();
        profileBalanceEl.textContent = balance.toLocaleString('ru-RU').replace(',', '.');
        setLastBonusTime(Date.now());
        bonusCard.classList.add('claiming');
        setTimeout(() => bonusCard.classList.remove('claiming'), 600);
        playSound('win');
        launchConfetti();
        updateBonusTimer();
    } catch (e) {
        alert('Ошибка начисления бонуса');
    }
});

// КОНФЕТТИ
function launchConfetti() {
    const container = document.getElementById('confetti-container');
    const colors = ['#00E5FF', '#FFD54A', '#FF3B5C', '#B8D8FF', '#ffffff', '#a855f7'];
    for (let i = 0; i < 50; i++) {
        const piece = document.createElement('div');
        piece.classList.add('confetti-piece');
        const left = Math.random() * 100;
        const animDuration = 1.2 + Math.random() * 0.5;
        const animDelay = Math.random() * 0.2;
        const color = colors[Math.floor(Math.random() * colors.length)];
        const width = 6 + Math.random() * 6;
        const height = 10 + Math.random() * 10;
        piece.style.left = `${left}vw`;
        piece.style.backgroundColor = color;
        piece.style.width = `${width}px`;
        piece.style.height = `${height}px`;
        piece.style.animationDuration = `${animDuration}s`;
        piece.style.animationDelay = `${animDelay}s`;
        if (Math.random() > 0.5) piece.style.borderRadius = '50%';
        container.appendChild(piece);
        setTimeout(() => piece.remove(), (animDuration + animDelay) * 1000);
    }
}

function shakeButton() {
    mainBtn.classList.add('shake');
    setTimeout(() => mainBtn.classList.remove('shake'), 400);
}

function switchToManual() {
    if (isGameActive) return;
    isAutoMode = false;
    manualControls.style.display = 'flex';
    autoControls.style.display = 'none';
    modeManual.classList.add('active');
    modeAuto.classList.remove('active');
}
function switchToAuto() {
    if (isGameActive) return;
    isAutoMode = true;
    manualControls.style.display = 'none';
    autoControls.style.display = 'flex';
    modeManual.classList.remove('active');
    modeAuto.classList.add('active');
}
modeManual.addEventListener('click', switchToManual);
modeManual2.addEventListener('click', switchToManual);
modeAuto.addEventListener('click', switchToAuto);
modeAuto2.addEventListener('click', switchToAuto);

questionBtn.addEventListener('click', () => { rulesModal.style.display = 'flex'; });
closeRulesBtn.addEventListener('click', () => { rulesModal.style.display = 'none'; });
shieldBtn.addEventListener('click', () => { fairModal.style.display = 'flex'; });
closeFairBtn.addEventListener('click', () => { fairModal.style.display = 'none'; });
rulesModal.addEventListener('click', (e) => { if (e.target === rulesModal) rulesModal.style.display = 'none'; });
fairModal.addEventListener('click', (e) => { if (e.target === fairModal) fairModal.style.display = 'none'; });

// ПОПОЛНЕНИЕ
function openDepositModal() {
    depositModal.style.display = 'flex';
}
depositBtn.addEventListener('click', openDepositModal);
profileDepositBtn.addEventListener('click', () => {
    profileModal.style.display = 'none';
    openDepositModal();
});
closeDepositBtn.addEventListener('click', () => { depositModal.style.display = 'none'; });
depositModal.addEventListener('click', (e) => { if (e.target === depositModal) depositModal.style.display = 'none'; });

depositBuyBtn.addEventListener('click', () => {
    if (window.Telegram && window.Telegram.WebApp) {
        window.Telegram.WebApp.openTelegramLink(SHOP_URL);
    } else {
        window.open(SHOP_URL, '_blank');
    }
});

depositSendBtn.addEventListener('click', () => {
    if (window.Telegram && window.Telegram.WebApp) {
        window.Telegram.WebApp.openTelegramLink(GAME_BOT_URL);
    } else {
        window.open(GAME_BOT_URL, '_blank');
    }
});

depositPaidBtn.addEventListener('click', () => {
    let userName = 'Игрок';
    try {
        const tg = window.Telegram.WebApp;
        if (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) {
            userName = tg.initDataUnsafe.user.username || tg.initDataUnsafe.user.first_name || 'Игрок';
        }
    } catch (e) {}
    const text = encodeURIComponent(`Здравствуйте! Я оплатил(а) звёзды в игре Mines.\nМой ID: ${userId}\nМой ник: @${userName}\nПрошу зачислить баланс.`);
    const url = `${ADMIN_URL}?text=${text}`;
    if (window.Telegram && window.Telegram.WebApp) {
        window.Telegram.WebApp.openTelegramLink(url);
    } else {
        window.open(url, '_blank');
    }
});

// ВЫВОД (выбор суммы 250/300/400/500) — с антиминусом через /withdraw
profileWithdrawBtn.addEventListener('click', () => {
    profileModal.style.display = 'none';
    withdrawModal.style.display = 'flex';
});
closeWithdrawBtn.addEventListener('click', () => { withdrawModal.style.display = 'none'; });
withdrawModal.addEventListener('click', (e) => { if (e.target === withdrawModal) withdrawModal.style.display = 'none'; });

document.querySelectorAll('[data-withdraw]').forEach(btn => {
    btn.addEventListener('click', async () => {
        const amount = parseInt(btn.getAttribute('data-withdraw'), 10);
        if (isDemoMode) {
            alert('Вывод доступен только для реального баланса.');
            return;
        }
        if (balance < amount) {
            alert(`Недостаточно средств. Нужно ${amount} ⭐, у вас ${Math.floor(balance)} ⭐.`);
            return;
        }
        try {
            const res = await fetch(`${BACKEND_URL}/withdraw`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, amount })
            });
            const data = await res.json();
            if (!res.ok) { alert(data.error || 'Ошибка вывода'); return; }
            balance = data.balance;
            updateBalance();
            profileBalanceEl.textContent = balance.toLocaleString('ru-RU').replace(',', '.');
        } catch (e) {
            alert('Ошибка при списании');
            return;
        }
        let userName = 'Игрок';
        try {
            const tg = window.Telegram.WebApp;
            if (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) {
                userName = tg.initDataUnsafe.user.username || tg.initDataUnsafe.user.first_name || 'Игрок';
            }
        } catch (e) {}
        const text = encodeURIComponent(`Здравствуйте! Я хочу вывести звёзды из игры Mines.\nСумма вывода: ${amount} ⭐\nМой ID: ${userId}\nМой ник: @${userName}\nПрошу помочь с выводом.`);
        const url = `${ADMIN_URL}?text=${text}`;
        withdrawModal.style.display = 'none';
        playSound('win');
        launchConfetti();
        if (window.Telegram && window.Telegram.WebApp) {
            window.Telegram.WebApp.openTelegramLink(url);
        } else {
            window.open(url, '_blank');
        }
    });
});

// ИГРА
function createGrid() {
    gridEl.innerHTML = '';
    for (let i = 0; i < GRID_SIZE; i++) {
        const cell = document.createElement('div');
        cell.classList.add('cell');
        cell.dataset.index = i;
        cell.innerHTML = '<div class="content"></div>';
        cell.addEventListener('click', () => { if (!isAutoMode) handleCellClick(cell, i); });
        gridEl.appendChild(cell);
    }
}
function updateBalance() {
    const currentVal = isDemoMode ? demoBalance : balance;
    balanceEl.textContent = currentVal.toLocaleString('ru-RU').replace(',', '.');
}

tabMain.addEventListener('click', () => {
    if (isGameActive) return;
    isDemoMode = false;
    tabMain.classList.add('active');
    tabDemo.classList.remove('active');
    demoBadge.style.display = 'none';
    updateBalance();
    updateMainButtonText();
});
tabDemo.addEventListener('click', () => {
    if (isGameActive) return;
    isDemoMode = true;
    tabDemo.classList.add('active');
    tabMain.classList.remove('active');
    demoBadge.style.display = 'block';
    updateBalance();
    updateMainButtonText();
});

function setBet(type) {
    if (isGameActive) return;
    let val = parseFloat(betInput.value) || 0;
    const currentBal = isDemoMode ? demoBalance : balance;
    if (type === 'half') val = Math.max(MIN_BET, Math.floor(val / 2));
    if (type === 'double') val = val * 2;
    if (type === 'max') val = Math.floor(currentBal);
    betInput.value = val;
}

document.getElementById('minusMine').addEventListener('click', () => {
    if (isGameActive || minesCount <= 2) return; 
    minesCount--;
    minesCountEl.textContent = minesCount;
    totalSafeCells = GRID_SIZE - minesCount;
    generateMultiplierTrack(); 
});
document.getElementById('plusMine').addEventListener('click', () => {
    if (isGameActive || minesCount >= 24) return;
    minesCount++;
    minesCountEl.textContent = minesCount;
    totalSafeCells = GRID_SIZE - minesCount;
    generateMultiplierTrack();
});

function generateMultiplierTrack() {
    multiplierTrack.innerHTML = '';
    let currentM = 1.00;
    for (let i = 1; i <= totalSafeCells; i++) {
        let m = 1;
        for (let j = 0; j < i; j++) m *= (GRID_SIZE - j) / (GRID_SIZE - minesCount - j);
        currentM = m * 0.97;
        if (currentM > MAX_MULTIPLIER) break;
        const card = document.createElement('div');
        card.classList.add('multiplier-card');
        card.dataset.step = i;
        if (i < safeCellsRevealed) card.classList.add('passed');
        if (i === safeCellsRevealed) card.classList.add('active');
        card.innerHTML = `<div class="stars-count">${STAR_SVG} ${i}</div><div class="mult-value">x${currentM.toFixed(2)}</div>`;
        multiplierTrack.appendChild(card);
    }
}
function scrollToActiveMultiplier() {
    const activeCard = multiplierTrack.querySelector('.multiplier-card.active');
    if (activeCard) activeCard.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
}
function updateTrackHighlight() {
    const cards = multiplierTrack.querySelectorAll('.multiplier-card');
    cards.forEach(card => {
        const step = parseInt(card.dataset.step);
        if (step < safeCellsRevealed) { card.classList.add('passed'); card.classList.remove('active'); }
        else if (step === safeCellsRevealed) { card.classList.remove('passed'); card.classList.add('active'); }
        else { card.classList.remove('passed', 'active'); }
    });
    scrollToActiveMultiplier();
}
function updateMainButtonText() {
    if (!isGameActive) { mainBtn.textContent = 'Начать игру'; return; }
    const winAmount = currentBet * currentMultiplier;
    mainBtn.textContent = `Забрать ${winAmount.toFixed(2)}`;
}

function autoPlayStep() {
    if (!isGameActive) { clearInterval(autoInterval); return; }
    if (safeCellsRevealed >= autoStopStars) {
        clearInterval(autoInterval);
        if (!mainBtn.classList.contains('cashout-disabled')) mainBtn.click();
        return;
    }
    const closedCells = Array.from(document.querySelectorAll('.cell:not(.revealed)'));
    if (closedCells.length === 0) { clearInterval(autoInterval); return; }
    const randomCell = closedCells[Math.floor(Math.random() * closedCells.length)];
    openCell(randomCell, parseInt(randomCell.dataset.index));
}

mainBtn.addEventListener('click', async () => {
    if (isAnimating) return;

    if (!isGameActive) {
        currentBet = parseFloat(betInput.value);
        if (isNaN(currentBet) || currentBet < MIN_BET) { alert(`Минимальная ставка ${MIN_BET}!`); return; }

        if (isAutoMode) {
            minesCount = parseInt(document.getElementById('autoMinesInput').value);
            autoStopStars = parseInt(document.getElementById('autoStarsInput').value);
            if (minesCount < 2 || minesCount > 24) { alert("Мины: от 2 до 24"); return; }
            if (autoStopStars < 1) { alert("Звезды: минимум 1"); return; }
            minesCountEl.textContent = minesCount;
            totalSafeCells = GRID_SIZE - minesCount;
        } else {
            minesCount = parseInt(minesCountEl.textContent);
            totalSafeCells = GRID_SIZE - minesCount;
        }

        if (isDemoMode) {
            if (currentBet > demoBalance) { alert("Недостаточно средств в демо!"); return; }
            demoBalance -= currentBet;
        } else {
            try {
                const res = await fetch(`${BACKEND_URL}/bet`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId, amount: currentBet })
                });
                const data = await res.json();
                if (!res.ok) { alert(data.error || 'Недостаточно средств'); return; }
                balance = data.balance;
            } catch (e) {
                alert('Ошибка связи с сервером');
                return;
            }
        }
        updateBalance();
        
        createGrid();
        isGameActive = true;
        safeCellsRevealed = 0;
        currentMultiplier = 1.00;
        generateMultiplierTrack();
        
        let allIndices = Array.from({length: GRID_SIZE}, (_, i) => i);
        for (let i = allIndices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [allIndices[i], allIndices[j]] = [allIndices[j], allIndices[i]];
        }
        minesLocations = allIndices.slice(0, minesCount);

        mainBtn.classList.remove('cashout-active');
        mainBtn.classList.add('cashout-disabled');
        mainBtn.textContent = `Забрать ${currentBet.toFixed(2)}`; 
        multiplierTrack.scrollLeft = 0;

        if (isAutoMode) autoInterval = setInterval(autoPlayStep, 300);
    } else {
        if (mainBtn.classList.contains('cashout-disabled')) return;
        if (isAutoMode) { clearInterval(autoInterval); autoInterval = null; }
        isAnimating = true;
        const winAmount = currentBet * currentMultiplier;
        if (isDemoMode) {
            demoBalance += winAmount;
        } else {
            try {
                const res = await fetch(`${BACKEND_URL}/win`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId, amount: winAmount })
                });
                const data = await res.json();
                balance = data.balance;
            } catch (e) {
                console.error(e);
            }
        }
        updateBalance();
        playSound('win');
        launchConfetti();
        
        isGameActive = false;
        mainBtn.classList.remove('cashout-active');
        mainBtn.classList.add('cashout-disabled');

        let delay = 0;
        document.querySelectorAll('.cell').forEach((cell, index) => {
            if (minesLocations.includes(index) && !cell.classList.contains('revealed')) {
                setTimeout(() => {
                    cell.classList.add('revealed', 'mine-bg');
                    cell.querySelector('.content').innerHTML = MINE_IMG;
                    cell.style.opacity = '0.5';
                    cell.classList.add('disabled');
                }, delay);
                delay += 30;
            } else cell.classList.add('disabled');
        });
        
        setTimeout(() => {
            mainBtn.textContent = `Начать игру`;
            mainBtn.classList.remove('cashout-active', 'cashout-disabled');
            multiplierTrack.scrollLeft = 0;
            isAnimating = false;
        }, 1500);
    }
});

function handleCellClick(cell, index) {
    if (!isGameActive) { shakeButton(); return; }
    if (isAnimating || cell.classList.contains('revealed')) return;
    openCell(cell, index);
}

function openCell(cell, index) {
    if (!isGameActive || isAnimating || cell.classList.contains('revealed')) return;

    if (isDemoMode && minesLocations.includes(index)) {
        if (Math.random() < 0.50) { 
            let newMineIndex = -1;
            let attempts = 0;
            while (attempts < 100) {
                const rand = Math.floor(Math.random() * GRID_SIZE);
                const cellToCheck = document.querySelector(`.cell[data-index="${rand}"]`);
                if (!minesLocations.includes(rand) && !cellToCheck.classList.contains('revealed')) {
                    newMineIndex = rand; break;
                }
                attempts++;
            }
            if (newMineIndex !== -1) {
                const oldIndex = minesLocations.indexOf(index);
                minesLocations[oldIndex] = newMineIndex;
            }
        }
    }

    cell.classList.add('revealed', 'disabled');
    const content = cell.querySelector('.content');

    if (minesLocations.includes(index)) {
        cell.classList.add('mine-bg', 'blast'); 
        content.innerHTML = MINE_IMG;
        playSound('boom');
        gridEl.classList.add('shake-effect');
        setTimeout(() => gridEl.classList.remove('shake-effect'), 300);
        gameOver(false);
    } else {
        cell.classList.add('gem-bg');
        content.innerHTML = GEM_IMG;
        playSound('click');
        safeCellsRevealed++;
        if (safeCellsRevealed > 0) {
            const activeCard = multiplierTrack.querySelector(`.multiplier-card[data-step="${safeCellsRevealed}"]`);
            if (activeCard) currentMultiplier = parseFloat(activeCard.querySelector('.mult-value').textContent.replace('x', ''));
            else currentMultiplier = MAX_MULTIPLIER;
            updateTrackHighlight();
            if (mainBtn.classList.contains('cashout-disabled')) {
                mainBtn.classList.remove('cashout-disabled');
                mainBtn.classList.add('cashout-active');
            }
            updateMainButtonText();
        }
        if (safeCellsRevealed === totalSafeCells) gameOver(true);
    }
}

function gameOver(isWin) {
    if (isAnimating) return;
    isAnimating = true;
    if (isAutoMode && autoInterval) { clearInterval(autoInterval); autoInterval = null; }
    isGameActive = false;
    mainBtn.classList.remove('cashout-active');
    mainBtn.classList.add('cashout-disabled');

    let delay = 0;
    document.querySelectorAll('.cell').forEach((cell, index) => {
        if (!cell.classList.contains('revealed')) {
            setTimeout(() => {
                const content = cell.querySelector('.content');
                if (minesLocations.includes(index)) { cell.classList.add('revealed', 'mine-bg'); content.innerHTML = MINE_IMG; }
                else { cell.classList.add('revealed', 'gem-bg'); content.innerHTML = GEM_IMG; }
                cell.classList.add('disabled');
            }, delay);
            delay += 30;
        }
    });

    if (isWin) {
        const winAmount = currentBet * currentMultiplier;
        if (isDemoMode) {
            demoBalance += winAmount;
            updateBalance();
        } else {
            fetch(`${BACKEND_URL}/win`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, amount: winAmount })
            }).then(r => r.json()).then(data => {
                balance = data.balance;
                updateBalance();
            }).catch(e => console.error(e));
        }
        playSound('win');
        launchConfetti();
    }
    updateMainButtonText();
    setTimeout(() => {
        mainBtn.textContent = `Начать игру`;
        mainBtn.classList.remove('cashout-active', 'cashout-disabled');
        multiplierTrack.scrollLeft = 0;
        isAnimating = false;
    }, 1500);
}

createGrid();
updateBalance();
generateMultiplierTrack();
