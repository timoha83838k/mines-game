// --- ЗАЩИТА ОТ КОПИРОВАНИЯ И КОНТЕКСТНОГО МЕНЮ ---
document.addEventListener('contextmenu', event => event.preventDefault());
document.addEventListener('copy', event => event.preventDefault());
document.addEventListener('cut', event => event.preventDefault());
document.addEventListener('selectstart', event => event.preventDefault());

// Константы и состояние игры
const GRID_SIZE = 25;
let balance = 6357; 
let currentBet = 10;
let minesCount = 3;
let isGameActive = false;
let safeCellsRevealed = 0;
let totalSafeCells = GRID_SIZE - minesCount;
let minesLocations = [];
let currentMultiplier = 1.00;
let isAnimating = false;
const MAX_MULTIPLIER = 1000; 

// ДЕМО РЕЖИМ
let isDemoMode = false;
let demoBalance = 10000;

// АВТО РЕЖИМ
let isAutoMode = false;
let autoStopStars = 3; 
let autoInterval = null;

// DOM элементы
const gridEl = document.getElementById('grid');
const balanceEl = document.getElementById('balance');
const betInput = document.getElementById('betInput');
const minesCountEl = document.getElementById('minesCount');
const mainBtn = document.getElementById('mainBtn');
const multiplierTrack = document.getElementById('multiplierTrack');
const demoBadge = document.getElementById('demoBadge');
const tabMain = document.getElementById('tabMain');
const tabDemo = document.getElementById('tabDemo');

// Профиль
const profileBtn = document.getElementById('profileBtn');
const profileModal = document.getElementById('profileModal');
const closeProfileBtn = document.getElementById('closeProfileBtn');
const profileBalanceEl = document.getElementById('profileBalance');
const copyRefBtn = document.getElementById('copyRefBtn');
const refLinkInput = document.getElementById('refLinkInput');

// Переключатели Ручная/Авто
const manualControls = document.getElementById('manualControls');
const autoControls = document.getElementById('autoControls');
const modeManual = document.getElementById('modeManual');
const modeAuto = document.getElementById('modeAuto');
const modeManual2 = document.getElementById('modeManual2');
const modeAuto2 = document.getElementById('modeAuto2');

// Модалки
const questionBtn = document.getElementById('questionBtn');
const rulesModal = document.getElementById('rulesModal');
const closeRulesBtn = document.getElementById('closeRulesBtn');
const shieldBtn = document.getElementById('shieldBtn');
const fairModal = document.getElementById('fairModal');
const closeFairBtn = document.getElementById('closeFairBtn');

// Иконки
const GEM_IMG = `<img src="IMG_0802-no-bg-HD-carve.photos.png" class="game-icon" alt="star">`;
const MINE_IMG = `<img src="IMG_0808.png" class="game-icon" alt="bomb">`;
const STAR_SVG = `<svg viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>`;

// Предзагрузка картинок
function preloadImages() {
    const imagesToLoad = ['IMG_0802-no-bg-HD-carve.photos.png', 'IMG_0808.png', 'IMG_0818.png'];
    imagesToLoad.forEach(src => {
        const img = new Image();
        img.src = src;
    });
}
preloadImages();

// --- ПРОФИЛЬ ---
profileBtn.addEventListener('click', () => {
    // Обновляем баланс в профиле при открытии
    profileBalanceEl.textContent = balance.toLocaleString('ru-RU').replace(',', '.');
    profileModal.style.display = 'flex';
});

closeProfileBtn.addEventListener('click', () => {
    profileModal.style.display = 'none';
});

// Закрытие по клику на фон
profileModal.addEventListener('click', (e) => {
    if (e.target === profileModal) profileModal.style.display = 'none';
});

// Копирование реферальной ссылки
copyRefBtn.addEventListener('click', () => {
    refLinkInput.select();
    refLinkInput.setSelectionRange(0, 99999); // Для мобильных
    
    try {
        document.execCommand('copy');
        copyRefBtn.textContent = 'Скопировано!';
        setTimeout(() => {
            copyRefBtn.textContent = 'Поделиться';
        }, 1500);
    } catch (err) {
        alert('Не удалось скопировать. Выделите текст вручную.');
    }
});

// --- ФУНКЦИЯ КОНФЕТТИ ---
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
        
        if (Math.random() > 0.5) {
            piece.style.borderRadius = '50%';
        }

        container.appendChild(piece);

        setTimeout(() => {
            piece.remove();
        }, (animDuration + animDelay) * 1000);
    }
}

// --- ФУНКЦИЯ ТРЯСКИ КНОПКИ ---
function shakeButton() {
    mainBtn.classList.add('shake');
    setTimeout(() => {
        mainBtn.classList.remove('shake');
    }, 400);
}

// --- ПЕРЕКЛЮЧАТЕЛИ РЕЖИМОВ ---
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

// --- МОДАЛЬНЫЕ ОКНА ---
questionBtn.addEventListener('click', () => { rulesModal.style.display = 'flex'; });
closeRulesBtn.addEventListener('click', () => { rulesModal.style.display = 'none'; });
shieldBtn.addEventListener('click', () => { fairModal.style.display = 'flex'; });
closeFairBtn.addEventListener('click', () => { fairModal.style.display = 'none'; });

rulesModal.addEventListener('click', (e) => { if (e.target === rulesModal) rulesModal.style.display = 'none'; });
fairModal.addEventListener('click', (e) => { if (e.target === fairModal) fairModal.style.display = 'none'; });

// Инициализация поля
function createGrid() {
    gridEl.innerHTML = '';
    for (let i = 0; i < GRID_SIZE; i++) {
        const cell = document.createElement('div');
        cell.classList.add('cell');
        cell.dataset.index = i;
        cell.innerHTML = '<div class="content"></div>';
        cell.addEventListener('click', () => {
            if (!isAutoMode) handleCellClick(cell, i);
        });
        gridEl.appendChild(cell);
    }
}

// Обновление баланса
function updateBalance() {
    const currentVal = isDemoMode ? demoBalance : balance;
    balanceEl.textContent = currentVal.toLocaleString('ru-RU').replace(',', '.');
}

// Переключение демо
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

// Смена ставки
function setBet(type) {
    if (isGameActive) return;
    let val = parseFloat(betInput.value) || 0;
    const currentBal = isDemoMode ? demoBalance : balance;
    if (type === 'half') val = Math.max(1, Math.floor(val / 2));
    if (type === 'double') val = val * 2;
    if (type === 'max') val = Math.floor(currentBal);
    betInput.value = val;
}

// Изменение количества мин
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

// ГЕНЕРАЦИЯ ЛЕНТЫ
function generateMultiplierTrack() {
    multiplierTrack.innerHTML = '';
    let currentM = 1.00;
    
    for (let i = 1; i <= totalSafeCells; i++) {
        let m = 1;
        for (let j = 0; j < i; j++) {
            m *= (GRID_SIZE - j) / (GRID_SIZE - minesCount - j);
        }
        currentM = m * 0.97; 

        if (currentM > MAX_MULTIPLIER) break;

        const card = document.createElement('div');
        card.classList.add('multiplier-card');
        card.dataset.step = i;
        
        if (i < safeCellsRevealed) card.classList.add('passed');
        if (i === safeCellsRevealed) card.classList.add('active');

        card.innerHTML = `
            <div class="stars-count">${STAR_SVG} ${i}</div>
            <div class="mult-value">x${currentM.toFixed(2)}</div>
        `;
        multiplierTrack.appendChild(card);
    }
}

// Прокрутка
function scrollToActiveMultiplier() {
    const activeCard = multiplierTrack.querySelector('.multiplier-card.active');
    if (activeCard) {
        activeCard.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
}

// Обновление обводки
function updateTrackHighlight() {
    const cards = multiplierTrack.querySelectorAll('.multiplier-card');
    cards.forEach(card => {
        const step = parseInt(card.dataset.step);
        if (step < safeCellsRevealed) {
            card.classList.add('passed');
            card.classList.remove('active');
        } else if (step === safeCellsRevealed) {
            card.classList.remove('passed');
            card.classList.add('active');
        } else {
            card.classList.remove('passed', 'active');
        }
    });
    scrollToActiveMultiplier();
}

// Обновление текста на кнопке
function updateMainButtonText() {
    if (!isGameActive) {
        mainBtn.textContent = 'Начать игру';
        return;
    }
    const winAmount = currentBet * currentMultiplier;
    mainBtn.textContent = `Забрать ${winAmount.toFixed(2)}`;
}

// --- АВТО-ЛОГИКА ---
function autoPlayStep() {
    if (!isGameActive) {
        clearInterval(autoInterval);
        return;
    }

    if (safeCellsRevealed >= autoStopStars) {
        clearInterval(autoInterval);
        if (!mainBtn.classList.contains('cashout-disabled')) {
            mainBtn.click();
        }
        return;
    }

    const closedCells = Array.from(document.querySelectorAll('.cell:not(.revealed)'));
    if (closedCells.length === 0) {
        clearInterval(autoInterval);
        return;
    }

    const randomCell = closedCells[Math.floor(Math.random() * closedCells.length)];
    const index = parseInt(randomCell.dataset.index);
    
    openCell(randomCell, index);
}

// --- НАЖАТИЕ НА КНОПКУ (СТАРТ / ЗАБРАТЬ) ---
mainBtn.addEventListener('click', () => {
    if (isAnimating) return;

    if (!isGameActive) {
        currentBet = parseFloat(betInput.value);
        const currentBal = isDemoMode ? demoBalance : balance;
        
        if (isNaN(currentBet) || currentBet < 1) {
            alert("Минимальная ставка 1!");
            return;
        }
        if (currentBet > currentBal) {
            alert("Недостаточно средств!");
            return;
        }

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

        if (isDemoMode) { demoBalance -= currentBet; } else { balance -= currentBet; }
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

        if (isAutoMode) {
            autoInterval = setInterval(autoPlayStep, 300);
        }
    } 
    else {
        if (mainBtn.classList.contains('cashout-disabled')) return;
        
        if (isAutoMode) {
            clearInterval(autoInterval);
            autoInterval = null;
        }

        isAnimating = true;

        const winAmount = currentBet * currentMultiplier;
        if (isDemoMode) { demoBalance += winAmount; } else { balance += winAmount; }
        updateBalance();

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
            } else {
                cell.classList.add('disabled');
            }
        });
        
        setTimeout(() => {
            mainBtn.textContent = `Начать игру`;
            mainBtn.classList.remove('cashout-active', 'cashout-disabled');
            multiplierTrack.scrollLeft = 0;
            isAnimating = false;
        }, 1500);
    }
});

// Клик по ячейке (ручной режим)
function handleCellClick(cell, index) {
    if (!isGameActive) {
        shakeButton();
        return;
    }
    if (isAnimating || cell.classList.contains('revealed')) return;
    openCell(cell, index);
}

// --- ЛОГИКА ОТКРЫТИЯ ЯЧЕЙКИ ---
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
                    newMineIndex = rand;
                    break;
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
        
        gridEl.classList.add('shake-effect');
        setTimeout(() => gridEl.classList.remove('shake-effect'), 300);

        gameOver(false);
    } else {
        cell.classList.add('gem-bg');
        content.innerHTML = GEM_IMG;
        safeCellsRevealed++;
        
        if (safeCellsRevealed > 0) {
            const activeCard = multiplierTrack.querySelector(`.multiplier-card[data-step="${safeCellsRevealed}"]`);
            if (activeCard) {
                currentMultiplier = parseFloat(activeCard.querySelector('.mult-value').textContent.replace('x', ''));
            } else {
                currentMultiplier = MAX_MULTIPLIER;
            }
            
            updateTrackHighlight();
            
            if (mainBtn.classList.contains('cashout-disabled')) {
                mainBtn.classList.remove('cashout-disabled');
                mainBtn.classList.add('cashout-active');
            }
            updateMainButtonText();
        }

        if (safeCellsRevealed === totalSafeCells) {
            gameOver(true);
        }
    }
}

// Завершение игры
function gameOver(isWin) {
    if (isAnimating) return;
    isAnimating = true;
    
    if (isAutoMode && autoInterval) {
        clearInterval(autoInterval);
        autoInterval = null;
    }

    isGameActive = false;
    mainBtn.classList.remove('cashout-active');
    mainBtn.classList.add('cashout-disabled');

    let delay = 0;
    document.querySelectorAll('.cell').forEach((cell, index) => {
        if (!cell.classList.contains('revealed')) {
            setTimeout(() => {
                const content = cell.querySelector('.content');
                if (minesLocations.includes(index)) {
                    cell.classList.add('revealed', 'mine-bg');
                    content.innerHTML = MINE_IMG;
                } else {
                    cell.classList.add('revealed', 'gem-bg');
                    content.innerHTML = GEM_IMG;
                }
                cell.classList.add('disabled');
            }, delay);
            delay += 30;
        }
    });

    if (isWin) {
        const winAmount = currentBet * currentMultiplier;
        if (isDemoMode) { demoBalance += winAmount; } else { balance += winAmount; }
        updateBalance();
        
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

// Инициализация
createGrid();
updateBalance();
generateMultiplierTrack();
