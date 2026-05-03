import { CONFIG, GAME_STATE } from './config.js';
import { createStartingDeck, shuffleDeck } from './cards.js';
import { createEnemy, selectRandomEnemyAction } from './enemies.js';

export class GameState {
    constructor() {
        this.listeners = [];
        this.reset();
    }

    reset() {
        this.currentState = GAME_STATE.START;
        this.turn = 0;
        
        this.player = {
            maxHp: CONFIG.PLAYER_MAX_HP,
            currentHp: CONFIG.PLAYER_MAX_HP,
            energy: CONFIG.PLAYER_MAX_ENERGY,
            maxEnergy: CONFIG.PLAYER_MAX_ENERGY,
            shield: 0
        };
        
        this.enemy = null;
        
        this.deck = [];
        this.hand = [];
        this.discard = [];
        this.drawPile = [];
        
        this.battleLog = [];
    }

    subscribe(callback) {
        this.listeners.push(callback);
        return () => {
            this.listeners = this.listeners.filter(l => l !== callback);
        };
    }

    notify() {
        this.listeners.forEach(callback => callback(this));
    }

    addLog(message) {
        this.battleLog.push({
            message,
            timestamp: Date.now()
        });
        if (this.battleLog.length > 50) {
            this.battleLog.shift();
        }
    }

    startBattle(enemyId = 'slime') {
        this.reset();
        this.currentState = GAME_STATE.BATTLE;
        this.enemy = createEnemy(enemyId);
        
        this.deck = createStartingDeck();
        this.drawPile = shuffleDeck([...this.deck]);
        
        this.addLog(`战斗开始！遭遇了 ${this.enemy.name}！`);
        
        this.startPlayerTurn();
    }

    startPlayerTurn() {
        this.turn++;
        this.currentState = GAME_STATE.PLAYER_TURN;
        this.player.energy = this.player.maxEnergy;
        this.player.shield = 0;
        
        this.enemy.nextAction = selectRandomEnemyAction(this.enemy);
        
        this.drawCards(CONFIG.DRAW_COUNT_PER_TURN);
        
        this.addLog(`--- 第 ${this.turn} 回合 ---`);
        this.addLog(`你的回合，能量已恢复至 ${this.player.energy}/${this.player.maxEnergy}`);
        
        this.notify();
    }

    drawCards(count) {
        let cardsDrawn = 0;
        
        for (let i = 0; i < count; i++) {
            if (this.hand.length >= CONFIG.MAX_HAND_SIZE) {
                this.addLog('手牌已满！');
                break;
            }
            
            if (this.drawPile.length === 0) {
                if (this.discard.length === 0) {
                    this.addLog('没有更多牌可以抽取了！');
                    break;
                }
                this.drawPile = shuffleDeck([...this.discard]);
                this.discard = [];
                this.addLog('弃牌堆已洗入抽牌堆');
            }
            
            const card = this.drawPile.pop();
            this.hand.push(card);
            cardsDrawn++;
        }
        
        if (cardsDrawn > 0) {
            this.addLog(`抽取了 ${cardsDrawn} 张牌`);
        }
        
        this.notify();
    }

    canPlayCard(card) {
        return (
            this.currentState === GAME_STATE.PLAYER_TURN &&
            this.player.energy >= card.cost
        );
    }

    playCard(card) {
        if (!this.canPlayCard(card)) {
            return { success: false, message: '无法打出此卡牌' };
        }
        
        const cardIndex = this.hand.findIndex(c => c.instanceId === card.instanceId);
        if (cardIndex === -1) {
            return { success: false, message: '卡牌不在手牌中' };
        }
        
        this.player.energy -= card.cost;
        
        const result = card.effect(this);
        
        this.hand.splice(cardIndex, 1);
        this.discard.push(card);
        
        this.addLog(`打出了 ${card.name}，${result.type === 'attack' ? '造成' : result.type === 'shield' ? '获得' : result.type === 'heal' ? '恢复' : '抽取'} ${result.value} 点${result.type === 'attack' ? '伤害' : result.type === 'shield' ? '护盾' : result.type === 'heal' ? '生命' : '牌'}`);
        
        this.notify();
        
        return { 
            success: true, 
            result,
            victory: this.currentState === GAME_STATE.VICTORY
        };
    }

    endTurn() {
        if (this.currentState !== GAME_STATE.PLAYER_TURN) {
            return;
        }
        
        this.addLog('你结束了回合');
        this.currentState = GAME_STATE.ENEMY_TURN;
        this.notify();
        
        setTimeout(() => {
            this.executeEnemyTurn();
        }, 500);
    }

    executeEnemyTurn() {
        if (!this.enemy.nextAction) {
            this.startPlayerTurn();
            return;
        }
        
        const action = this.enemy.nextAction;
        this.addLog(`${this.enemy.name} 行动：${action.description}`);
        
        this.enemy.shield = 0;
        const result = action.execute(this);
        
        if (this.currentState === GAME_STATE.DEFEAT) {
            return;
        }
        
        setTimeout(() => {
            this.startPlayerTurn();
        }, 1000);
    }

    dealDamageToEnemy(damage) {
        let remainingDamage = damage;
        
        if (this.enemy.shield > 0) {
            if (remainingDamage <= this.enemy.shield) {
                this.enemy.shield -= remainingDamage;
                remainingDamage = 0;
            } else {
                remainingDamage -= this.enemy.shield;
                this.enemy.shield = 0;
            }
        }
        
        if (remainingDamage > 0) {
            this.enemy.currentHp = Math.max(0, this.enemy.currentHp - remainingDamage);
        }
        
        if (this.enemy.currentHp <= 0) {
            this.currentState = GAME_STATE.VICTORY;
            this.addLog(`你击败了 ${this.enemy.name}！`);
            this.notify();
        }
    }

    dealDamageToPlayer(damage) {
        let remainingDamage = damage;
        
        if (this.player.shield > 0) {
            if (remainingDamage <= this.player.shield) {
                this.player.shield -= remainingDamage;
                remainingDamage = 0;
            } else {
                remainingDamage -= this.player.shield;
                this.player.shield = 0;
            }
        }
        
        if (remainingDamage > 0) {
            this.player.currentHp = Math.max(0, this.player.currentHp - remainingDamage);
        }
        
        if (this.player.currentHp <= 0) {
            this.currentState = GAME_STATE.DEFEAT;
            this.addLog('你被击败了...');
            this.notify();
        }
    }

    addPlayerShield(amount) {
        this.player.shield += amount;
    }

    addEnemyShield(amount) {
        this.enemy.shield += amount;
    }

    healPlayer(amount) {
        this.player.currentHp = Math.min(this.player.maxHp, this.player.currentHp + amount);
    }

    healEnemy(amount) {
        this.enemy.currentHp = Math.min(this.enemy.maxHp, this.enemy.currentHp + amount);
    }

    getState() {
        return {
            currentState: this.currentState,
            turn: this.turn,
            player: { ...this.player },
            enemy: this.enemy ? { ...this.enemy, nextAction: this.enemy.nextAction ? { ...this.enemy.nextAction } : null } : null,
            deck: [...this.deck],
            hand: [...this.hand],
            discard: [...this.discard],
            drawPile: [...this.drawPile],
            battleLog: [...this.battleLog]
        };
    }
}

export const gameState = new GameState();
