import { ENEMY_INTENTS } from './config.js';

export const ENEMY_DEFINITIONS = {
    slime: {
        id: 'slime',
        name: '史莱姆',
        maxHp: 50,
        icon: '🟢',
        actions: [
            {
                intent: ENEMY_INTENTS.ATTACK,
                value: 6,
                description: '攻击 6',
                weight: 50,
                execute: (gameState) => {
                    gameState.dealDamageToPlayer(6);
                    return { type: 'attack', value: 6 };
                }
            },
            {
                intent: ENEMY_INTENTS.DEFEND,
                value: 5,
                description: '防御 5',
                weight: 30,
                execute: (gameState) => {
                    gameState.addEnemyShield(5);
                    return { type: 'shield', value: 5 };
                }
            },
            {
                intent: ENEMY_INTENTS.ATTACK,
                value: 12,
                description: '重击 12',
                weight: 20,
                execute: (gameState) => {
                    gameState.dealDamageToPlayer(12);
                    return { type: 'attack', value: 12 };
                }
            }
        ]
    },
    goblin: {
        id: 'goblin',
        name: '哥布林',
        maxHp: 35,
        icon: '👺',
        actions: [
            {
                intent: ENEMY_INTENTS.ATTACK,
                value: 8,
                description: '攻击 8',
                weight: 60,
                execute: (gameState) => {
                    gameState.dealDamageToPlayer(8);
                    return { type: 'attack', value: 8 };
                }
            },
            {
                intent: ENEMY_INTENTS.ATTACK,
                value: 4,
                description: '连击 4x2',
                weight: 25,
                execute: (gameState) => {
                    gameState.dealDamageToPlayer(4);
                    setTimeout(() => {
                        gameState.dealDamageToPlayer(4);
                    }, 300);
                    return { type: 'attack', value: 8, special: 'double' };
                }
            },
            {
                intent: ENEMY_INTENTS.HEAL,
                value: 5,
                description: '回复 5',
                weight: 15,
                execute: (gameState) => {
                    gameState.healEnemy(5);
                    return { type: 'heal', value: 5 };
                }
            }
        ]
    },
};

export const createEnemy = (enemyId = 'slime') => {
    const definition = ENEMY_DEFINITIONS[enemyId];
    if (!definition) {
        throw new Error(`Unknown enemy id: ${enemyId}`);
    }
    return {
        ...definition,
        currentHp: definition.maxHp,
        shield: 0,
        nextAction: null
    };
};

export const selectRandomEnemyAction = (enemy) => {
    const totalWeight = enemy.actions.reduce((sum, action) => sum + action.weight, 0);
    let random = Math.random() * totalWeight;
    
    for (const action of enemy.actions) {
        random -= action.weight;
        if (random <= 0) {
            return action;
        }
    }
    return enemy.actions[0];
};

export const getIntentIcon = (intentType) => {
    switch (intentType) {
        case ENEMY_INTENTS.ATTACK:
            return '⚔️';
        case ENEMY_INTENTS.DEFEND:
            return '🛡️';
        case ENEMY_INTENTS.HEAL:
            return '💚';
        case ENEMY_INTENTS.BUFF:
            return '✨';
        case ENEMY_INTENTS.DEBUFF:
            return '💀';
        default:
            return '❓';
    }
};
