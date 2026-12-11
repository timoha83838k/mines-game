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
let isAnimating = false; // Флаг для блокировки кликов во время анимации

// DOM элементы
const gridEl = document.getElementById('grid');
const balanceEl = document.getElementById('balance');
const betInput = document.getElementById('betInput');
const minesCountEl = document.getElementById('minesCount');
const mainBtn = document.getElementById('mainBtn');
const multiplierTrack = document.getElementById('multiplierTrack');

// SVG иконки
const GEM_SVG = `<svg class="gem-icon" viewBox="0 0 24 24"><path d="M12 2L2 12l10 10 10-10L12 2zm0 3.5L18.5 12 12 18.5 5.5 12 12 5.5z"/></svg>`;
const MINE_SVG = `<svg class="mine-icon" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>`;
const STAR_SVG = `<svg viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>`;

// Инициализация поля
function createGrid() {
    gridEl.innerHTML = '';
    for (let i = 0; i < GRID_SIZE; i++) {
        const cell = document.createElement('div');
        cell.classList.add('cell');
        cell.dataset.index = i;
        cell.addEventListener('click', () => handleCellClick(cell, i));
        gridEl.appendChild(cell);
    }
}

// Обновление баланса
function updateBalance() {
    balanceEl.textContent = balance.toLocaleString('ru-RU').replace(',', '.');
}

// Смена ставки
function setBet(type) {
    if (isGameActive) return;
    let val = parseFloat(betInput.value) || 0;
    if (type === 'half') val = Math.max(1, Math.floor(val / 2));
    if (type === 'double') val = val * 2;
    if (type === 'max') val = Math.floor(balance);
    betInput.value = val;
}

// Изменение количества мин
document.getElementById('minusMine').addEventListener('click', () => {
    if (isGameActive || minesCount <= 1) return;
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

// Генерация ленты
function generateMultiplierTrack() {
    multiplierTrack.innerHTML = '';
    let currentM = 1.00;
    
    for (let i = 1; i <= totalSafeCells; i++) {
        let m = 1;
        for (let j = 0; j < i; j++) {
            m *= (GRID_SIZE - j) / (GRID_SIZE - minesCount - j);
        }
        currentM = (m * 0.97).toFixed(2);

        const card = document.createElement('div');
        card.classList.add('multiplier-card');
        card.dataset.step = i;
        
        if (i < safeCellsRevealed) card.classList.add('passed');
        if (i === safeCellsRevealed) card.classList.add('active');

        card.innerHTML = `
            <div class="stars-count">${STAR_SVG} ${i}</div>
            <div class="mult-value">x${currentM}</div>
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
    const winAmount = currentBet * currentMultiplier;
    mainBtn.textContent = `Забрать ${winAmount.toFixed(2)}`;
}

// НАЖАТИЕ НА ЕДИНСТВЕННУЮ КНОПКУ (Старт / Забрать)
mainBtn.addEventListener('click', () => {
    // ЗАЩИТА ОТ КЛИКОВ ВО ВРЕМЯ АНИМАЦИИ
    if (isAnimating) return;

    // ЕСЛИ ИГРА НЕ АКТИВНА - ЗАПУСКАЕМ
    if (!isGameActive) {
        currentBet = parseFloat(betInput.value);
        
        if (isNaN(currentBet) || currentBet < 1) {
            alert("Минимальная ставка 1!");
            return;
        }
        if (currentBet > balance) {
            alert("Недостаточно средств!");
            return;
        }

        balance -= currentBet;
        updateBalance();
        
        createGrid();
        isGameActive = true;
        safeCellsRevealed = 0;
        currentMultiplier = 1.00;
        
        generateMultiplierTrack();
        
        minesLocations = [];
        while (minesLocations.length < minesCount) {
            const rand = Math.floor(Math.random() * GRID_SIZE);
            if (!minesLocations.includes(rand)) {
                minesLocations.push(rand);
            }
        }

        // Меняем кнопку на СЕРУЮ с актуальной суммой (ставка * 1.00)
        mainBtn.classList.remove('cashout-active');
        mainBtn.classList.add('cashout-disabled');
        updateMainButtonText(); 
        
        multiplierTrack.scrollLeft = 0;
    } 
    // ЕСЛИ ИГРА АКТИВНА - ПРОБУЕМ ЗАБРАТЬ
    else {
        // Если кнопка серая (сделан 0 ходов), клик игнорируется
        if (mainBtn.classList.contains('cashout-disabled')) return;

        // Включаем блокировку кликов
        isAnimating = true;

        // Забираем выигрыш
        const winAmount = currentBet * currentMultiplier;
        balance += winAmount;
        updateBalance();
        
        isGameActive = false;
        mainBtn.classList.remove('cashout-active');
        mainBtn.classList.add('cashout-disabled'); // Блокируем визуально

        // Анимация раскрытия поля
        let delay = 0;
        document.querySelectorAll('.cell').forEach((cell, index) => {
            if (minesLocations.includes(index) && !cell.classList.contains('revealed')) {
                setTimeout(() => {
                    cell.classList.add('revealed', 'mine', 'reveal-anim');
                    cell.innerHTML = MINE_SVG;
                    cell.style.opacity = '0.5';
                    cell.classList.add('disabled');
                }, delay);
                delay += 30;
            } else {
                cell.classList.add('disabled');
            }
        });
        
        // Возвращаем кнопку "Начать игру" через секунду и снимаем блокировку
        setTimeout(() => {
            mainBtn.textContent = `Начать игру`;
            mainBtn.classList.remove('cashout-active', 'cashout-disabled');
            multiplierTrack.scrollLeft = 0;
            isAnimating = false; // Снимаем блокировку
        }, 1500);
    }
});

// Клик по ячейке
function handleCellClick(cell, index) {
    if (!isGameActive || isAnimating || cell.classList.contains('revealed')) return;

    cell.classList.add('revealed', 'disabled');

    if (minesLocations.includes(index)) {
        cell.classList.add('mine');
        cell.innerHTML = MINE_SVG;
        gameOver(false);
    } else {
        cell.innerHTML = GEM_SVG;
        safeCellsRevealed++;
        
        if (safeCellsRevealed > 0) {
            const activeCard = multiplierTrack.querySelector(`.multiplier-card[data-step="${safeCellsRevealed}"]`);
            if (activeCard) {
                currentMultiplier = parseFloat(activeCard.querySelector('.mult-value').textContent.replace('x', ''));
            }
            
            updateTrackHighlight();
            
            // АКТИВИРУЕМ КНОПКУ (делаем золотой) И ОБНОВЛЯЕМ СУММУ НА НЕЙ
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

// Завершение игры (Анимация раскрытия)
function gameOver(isWin) {
    if (isAnimating) return;
    isAnimating = true; // Блокируем клики

    isGameActive = false;
    mainBtn.classList.remove('cashout-active');
    mainBtn.classList.add('cashout-disabled');

    let delay = 0;
    document.querySelectorAll('.cell').forEach((cell, index) => {
        if (!cell.classList.contains('revealed')) {
            setTimeout(() => {
                if (minesLocations.includes(index)) {
                    cell.classList.add('revealed', 'mine', 'reveal-anim');
                    cell.innerHTML = MINE_SVG;
                } else {
                    cell.classList.add('revealed', 'reveal-anim');
                    cell.innerHTML = GEM_SVG;
                }
                cell.classList.add('disabled');
            }, delay);
            delay += 30;
        }
    });

    if (isWin) {
        const winAmount = currentBet * currentMultiplier;
        balance += winAmount;
        updateBalance();
    }
    
    updateMainButtonText();

    setTimeout(() => {
        mainBtn.textContent = `Начать игру`;
        mainBtn.classList.remove('cashout-active', 'cashout-disabled');
        multiplierTrack.scrollLeft = 0;
        isAnimating = false; // Снимаем блокировку
    }, 1500);
}

// Инициализация
createGrid();
updateBalance();
generateMultiplierTrack();
