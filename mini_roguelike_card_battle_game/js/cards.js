import { CARD_TYPES } from './config.js';

export const CARD_DEFINITIONS = {
    strike: {
        id: 'strike',
        name: '打击',
        type: CARD_TYPES.ATTACK,
        cost: 1,
        icon: '⚔️',
        description: '造成 6 点伤害',
        effect: (gameState) => {
            gameState.dealDamageToEnemy(6);
            return { type: 'attack', value: 6 };
        }
    },
    heavyStrike: {
        id: 'heavyStrike',
        name: '重击',
        type: CARD_TYPES.ATTACK,
        cost: 2,
        icon: '🗡️',
        description: '造成 12 点伤害',
        effect: (gameState) => {
            gameState.dealDamageToEnemy(12);
            return { type: 'attack', value: 12 };
        }
    },
    quickStrike: {
        id: 'quickStrike',
        name: '快攻',
        type: CARD_TYPES.ATTACK,
        cost: 0,
        icon: '💨',
        description: '造成 3 点伤害',
        effect: (gameState) => {
            gameState.dealDamageToEnemy(3);
            return { type: 'attack', value: 3 };
        }
    },
    defend: {
        id: 'defend',
        name: '防御',
        type: CARD_TYPES.DEFENSE,
        cost: 1,
        icon: '🛡️',
        description: '获得 5 点护盾',
        effect: (gameState) => {
            gameState.addPlayerShield(5);
            return { type: 'shield', value: 5 };
        }
    },
    ironWall: {
        id: 'ironWall',
        name: '铁壁',
        type: CARD_TYPES.DEFENSE,
        cost: 2,
        icon: '🏰',
        description: '获得 10 点护盾',
        effect: (gameState) => {
            gameState.addPlayerShield(10);
            return { type: 'shield', value: 10 };
        }
    },
    heal: {
        id: 'heal',
        name: '治疗',
        type: CARD_TYPES.HEAL,
        cost: 1,
        icon: '💚',
        description: '恢复 8 点生命',
        effect: (gameState) => {
            gameState.healPlayer(8);
            return { type: 'heal', value: 8 };
        }
    },
    bandage: {
        id: 'bandage',
        name: '绷带',
        type: CARD_TYPES.HEAL,
        cost: 0,
        icon: '🩹',
        description: '恢复 4 点生命',
        effect: (gameState) => {
            gameState.healPlayer(4);
            return { type: 'heal', value: 4 };
        }
    },
    draw: {
        id: 'draw',
        name: '抽牌',
        type: CARD_TYPES.DRAW,
        cost: 1,
        icon: '📜',
        description: '抽 2 张牌',
        effect: (gameState) => {
            gameState.drawCards(2);
            return { type: 'draw', value: 2 };
        }
    },
};

export const createCard = (cardId) => {
    const definition = CARD_DEFINITIONS[cardId];
    if (!definition) {
        throw new Error(`Unknown card id: ${cardId}`);
    }
    return {
        ...definition,
        instanceId: `${cardId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
};

export const createStartingDeck = () => {
    const deck = [];
    for (let i = 0; i < 5; i++) {
        deck.push(createCard('strike'));
    }
    for (let i = 0; i < 4; i++) {
        deck.push(createCard('defend'));
    }
    deck.push(createCard('heal'));
    return deck;
};

export const shuffleDeck = (deck) => {
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
};
