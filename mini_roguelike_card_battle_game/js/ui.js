import { gameState } from './state.js';
import { CARD_TYPES, GAME_STATE } from './config.js';
import { getIntentIcon } from './enemies.js';
import { gameTest } from './test.js';

class GameUI {
    constructor() {
        this.elements = {};
        this.selectedCard = null;
        this.isTestMode = false;
        this.unsubscribe = null;
    }

    init() {
        this.cacheElements();
        this.bindEvents();
        this.subscribeToState();
        this.showScreen('start');
    }

    cacheElements() {
        this.elements = {
            startScreen: document.getElementById('start-screen'),
            battleScreen: document.getElementById('battle-screen'),
            resultScreen: document.getElementById('result-screen'),
            startBtn: document.getElementById('start-btn'),
            testBtn: document.getElementById('test-btn'),
            testResults: document.getElementById('test-results'),
            endTurnBtn: document.getElementById('end-turn-btn'),
            restartBtn: document.getElementById('restart-btn'),
            
            turnNumber: document.getElementById('turn-number'),
            
            playerHealthText: document.getElementById('player-health-text'),
            playerHealthFill: document.getElementById('player-health-fill'),
            playerShield: document.getElementById('player-shield'),
            playerShieldValue: document.getElementById('player-shield-value'),
            energyText: document.getElementById('energy-text'),
            
            enemyName: document.querySelector('.enemy-name'),
            enemySprite: document.querySelector('.enemy-sprite'),
            enemyHealthText: document.getElementById('enemy-health-text'),
            enemyHealthFill: document.getElementById('enemy-health-fill'),
            enemyShield: document.getElementById('enemy-shield'),
            enemyShieldValue: document.getElementById('enemy-shield-value'),
            enemyIntent: document.getElementById('enemy-intent'),
            intentIcon: document.querySelector('.intent-icon'),
            intentText: document.querySelector('.intent-text'),
            
            handContainer: document.getElementById('hand-container'),
            drawDeckCount: document.getElementById('draw-deck-count'),
            discardDeckCount: document.getElementById('discard-deck-count'),
            
            battleLog: document.getElementById('battle-log'),
            
            resultContent: document.getElementById('result-content'),
            damagePopupContainer: document.getElementById('damage-popup-container'),
            
            playerContainer: document.querySelector('.player-container'),
            enemyContainer: document.querySelector('.enemy-container')
        };
    }

    bindEvents() {
        this.elements.startBtn.addEventListener('click', () => this.handleStartBattle());
        this.elements.testBtn.addEventListener('click', () => this.handleRunTests());
        this.elements.endTurnBtn.addEventListener('click', () => this.handleEndTurn());
        this.elements.restartBtn.addEventListener('click', () => this.handleRestart());
    }

    async handleRunTests() {
        this.elements.testBtn.disabled = true;
        this.elements.testBtn.textContent = '运行中...';
        this.elements.testResults.style.display = 'none';
        
        this.unsubscribeFromState();
        this.isTestMode = true;
        
        const results = await gameTest.runAllTests();
        
        gameState.reset();
        this.isTestMode = false;
        this.subscribeToState();
        this.showScreen('start');
        
        this.displayTestResults(results);
        
        this.elements.testBtn.disabled = false;
        this.elements.testBtn.textContent = '运行自检';
    }

    displayTestResults(results) {
        const { results: testResults, passCount, failCount, total } = results;
        
        let html = '';
        
        testResults.forEach(result => {
            if (result.expected === '' && result.actual === '') {
                html += `<div class="test-item info"><strong>${result.name}</strong></div>`;
            } else {
                const statusClass = result.passed ? 'pass' : 'fail';
                const statusIcon = result.passed ? '✅' : '❌';
                html += `
                    <div class="test-item ${statusClass}">
                        <div>${statusIcon} <strong>${result.name}</strong></div>
                        ${!result.passed ? `<div style="margin-top: 5px; font-size: 0.85rem;">` : ''}
                        ${!result.passed ? `<div>预期: ${result.expected}</div>` : ''}
                        ${!result.passed ? `<div>实际: ${result.actual}</div>` : ''}
                        ${!result.passed && result.message ? `<div>说明: ${result.message}</div>` : ''}
                        ${!result.passed ? `</div>` : ''}
                    </div>
                `;
            }
        });
        
        html += `
            <div class="test-summary">
                总计: <strong>${total}</strong> 项测试 | 
                <span class="test-pass-count">通过: ${passCount}</span> | 
                <span class="test-fail-count">失败: ${failCount}</span>
            </div>
        `;
        
        this.elements.testResults.innerHTML = html;
        this.elements.testResults.style.display = 'block';
    }

    subscribeToState() {
        if (this.unsubscribe) {
            this.unsubscribe();
        }
        this.unsubscribe = gameState.subscribe(() => this.render());
    }

    unsubscribeFromState() {
        if (this.unsubscribe) {
            this.unsubscribe();
            this.unsubscribe = null;
        }
    }

    showScreen(screenName) {
        this.elements.startScreen.classList.remove('active');
        this.elements.battleScreen.classList.remove('active');
        this.elements.resultScreen.classList.remove('active');
        
        switch (screenName) {
            case 'start':
                this.elements.startScreen.classList.add('active');
                break;
            case 'battle':
                this.elements.battleScreen.classList.add('active');
                break;
            case 'result':
                this.elements.resultScreen.classList.add('active');
                break;
        }
    }

    handleStartBattle() {
        gameState.startBattle('slime');
        this.showScreen('battle');
    }

    handleEndTurn() {
        gameState.endTurn();
    }

    handleRestart() {
        this.showScreen('start');
    }

    handleCardClick(card) {
        if (gameState.canPlayCard(card)) {
            gameState.playCard(card);
        }
    }

    render() {
        const state = gameState.getState();
        
        if (state.currentState === GAME_STATE.VICTORY) {
            this.renderVictory();
            return;
        }
        
        if (state.currentState === GAME_STATE.DEFEAT) {
            this.renderDefeat();
            return;
        }
        
        if (state.currentState === GAME_STATE.START) {
            return;
        }
        
        this.renderPlayer(state);
        this.renderEnemy(state);
        this.renderHand(state);
        this.renderDeckInfo(state);
        this.renderTurnInfo(state);
        this.renderBattleLog(state);
    }

    renderPlayer(state) {
        const { player } = state;
        
        this.elements.playerHealthText.textContent = `${player.currentHp}/${player.maxHp}`;
        const playerHealthPercent = (player.currentHp / player.maxHp) * 100;
        this.elements.playerHealthFill.style.width = `${playerHealthPercent}%`;
        
        if (player.shield > 0) {
            this.elements.playerShield.style.display = 'flex';
            this.elements.playerShieldValue.textContent = player.shield;
        } else {
            this.elements.playerShield.style.display = 'none';
        }
        
        this.elements.energyText.textContent = `${player.energy}/${player.maxEnergy}`;
    }

    renderEnemy(state) {
        const { enemy } = state;
        if (!enemy) return;
        
        this.elements.enemyName.textContent = enemy.name;
        this.elements.enemySprite.textContent = enemy.icon;
        
        this.elements.enemyHealthText.textContent = `${enemy.currentHp}/${enemy.maxHp}`;
        const enemyHealthPercent = (enemy.currentHp / enemy.maxHp) * 100;
        this.elements.enemyHealthFill.style.width = `${enemyHealthPercent}%`;
        
        if (enemy.shield > 0) {
            this.elements.enemyShield.style.display = 'flex';
            this.elements.enemyShieldValue.textContent = enemy.shield;
        } else {
            this.elements.enemyShield.style.display = 'none';
        }
        
        if (enemy.nextAction) {
            this.elements.enemyIntent.style.display = 'flex';
            this.elements.intentIcon.textContent = getIntentIcon(enemy.nextAction.intent);
            this.elements.intentText.textContent = enemy.nextAction.description;
        } else {
            this.elements.enemyIntent.style.display = 'none';
        }
    }

    renderHand(state) {
        const { hand, player } = state;
        
        this.elements.handContainer.innerHTML = '';
        
        hand.forEach((card, index) => {
            const cardElement = this.createCardElement(card, player.energy);
            this.elements.handContainer.appendChild(cardElement);
        });
        
        this.applyCardRotation(hand.length);
    }

    createCardElement(card, currentEnergy) {
        const canPlay = currentEnergy >= card.cost;
        
        const cardElement = document.createElement('div');
        cardElement.className = `card ${this.getCardTypeClass(card.type)} ${!canPlay ? 'disabled' : ''}`;
        cardElement.dataset.instanceId = card.instanceId;
        
        cardElement.innerHTML = `
            <div class="card-cost">${card.cost}</div>
            <div class="card-image">${card.icon}</div>
            <div class="card-name">${card.name}</div>
            <div class="card-description">${card.description}</div>
        `;
        
        if (canPlay) {
            cardElement.addEventListener('click', () => this.handleCardClick(card));
        }
        
        return cardElement;
    }

    getCardTypeClass(type) {
        switch (type) {
            case CARD_TYPES.ATTACK:
                return 'attack-card';
            case CARD_TYPES.DEFENSE:
                return 'defense-card';
            case CARD_TYPES.HEAL:
                return 'heal-card';
            case CARD_TYPES.DRAW:
                return 'draw-card';
            default:
                return '';
        }
    }

    applyCardRotation(cardCount) {
        const cards = this.elements.handContainer.querySelectorAll('.card');
        if (cards.length === 0) return;
        
        const maxRotation = 12;
        const step = cardCount > 1 ? (maxRotation * 2) / (cardCount - 1) : 0;
        
        cards.forEach((card, index) => {
            const rotation = cardCount > 1 
                ? -maxRotation + (index * step)
                : 0;
            
            card.style.transform = `rotate(${rotation}deg)`;
            card.style.zIndex = index + 1;
        });
    }

    renderDeckInfo(state) {
        this.elements.drawDeckCount.textContent = state.drawPile.length;
        this.elements.discardDeckCount.textContent = state.discard.length;
    }

    renderTurnInfo(state) {
        this.elements.turnNumber.textContent = `回合: ${state.turn}`;
    }

    renderBattleLog(state) {
        const logContainer = this.elements.battleLog;
        const shouldScroll = logContainer.scrollHeight - logContainer.scrollTop <= logContainer.clientHeight + 50;
        
        logContainer.innerHTML = state.battleLog.map(log => 
            `<div class="log-entry">${log.message}</div>`
        ).join('');
        
        if (shouldScroll) {
            logContainer.scrollTop = logContainer.scrollHeight;
        }
    }

    renderVictory() {
        this.showScreen('result');
        this.elements.resultContent.innerHTML = `
            <h2>🎉 胜利！</h2>
            <p>你击败了敌人！</p>
            <p>总回合数: ${gameState.getState().turn}</p>
        `;
        this.elements.resultContent.className = 'victory';
    }

    renderDefeat() {
        this.showScreen('result');
        this.elements.resultContent.innerHTML = `
            <h2>💀 失败</h2>
            <p>你被击败了...</p>
            <p>总回合数: ${gameState.getState().turn}</p>
        `;
        this.elements.resultContent.className = 'defeat';
    }

    showDamagePopup(element, value, type = 'damage') {
        const popup = document.createElement('div');
        popup.className = `damage-popup ${type}`;
        popup.textContent = type === 'damage' ? `-${value}` : `+${value}`;
        
        const rect = element.getBoundingClientRect();
        popup.style.left = `${rect.left + rect.width / 2}px`;
        popup.style.top = `${rect.top}px`;
        
        document.body.appendChild(popup);
        
        setTimeout(() => {
            popup.remove();
        }, 1000);
    }

    flashElement(element, type = 'damage') {
        const className = type === 'damage' ? 'flash-damage' : 'flash-heal';
        element.classList.add(className);
        
        setTimeout(() => {
            element.classList.remove(className);
        }, 300);
    }
}

export const gameUI = new GameUI();
