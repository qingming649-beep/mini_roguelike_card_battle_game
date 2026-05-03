export const CONFIG = {
    PLAYER_MAX_HP: 80,
    PLAYER_MAX_ENERGY: 3,
    INITIAL_HAND_SIZE: 5,
    MAX_HAND_SIZE: 10,
    DRAW_COUNT_PER_TURN: 5,
};

export const CARD_TYPES = {
    ATTACK: 'attack',
    DEFENSE: 'defense',
    HEAL: 'heal',
    DRAW: 'draw',
};

export const ENEMY_INTENTS = {
    ATTACK: 'attack',
    DEFEND: 'defend',
    BUFF: 'buff',
    DEBUFF: 'debuff',
    HEAL: 'heal',
};

export const GAME_STATE = {
    START: 'start',
    BATTLE: 'battle',
    PLAYER_TURN: 'player_turn',
    ENEMY_TURN: 'enemy_turn',
    VICTORY: 'victory',
    DEFEAT: 'defeat',
};
