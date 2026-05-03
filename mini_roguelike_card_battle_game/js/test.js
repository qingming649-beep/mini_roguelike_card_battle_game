import { gameState } from './state.js';
import { createCard, CARD_DEFINITIONS } from './cards.js';
import { GAME_STATE } from './config.js';

export class GameTest {
    constructor() {
        this.results = [];
        this.passCount = 0;
        this.failCount = 0;
    }

    reset() {
        this.results = [];
        this.passCount = 0;
        this.failCount = 0;
        gameState.reset();
    }

    addResult(testName, passed, expected, actual, message = '') {
        const result = {
            name: testName,
            passed,
            expected,
            actual,
            message
        };
        this.results.push(result);
        
        if (passed) {
            this.passCount++;
            console.log(`✅ PASS: ${testName}`);
        } else {
            this.failCount++;
            console.log(`❌ FAIL: ${testName}`);
            console.log(`   预期: ${expected}`);
            console.log(`   实际: ${actual}`);
            if (message) {
                console.log(`   说明: ${message}`);
            }
        }
        
        return passed;
    }

    assertEqual(actual, expected, testName, message = '') {
        const passed = actual === expected;
        return this.addResult(testName, passed, expected, actual, message);
    }

    assertTrue(condition, testName, message = '') {
        return this.addResult(testName, condition, true, condition, message);
    }

    assertFalse(condition, testName, message = '') {
        return this.addResult(testName, !condition, false, condition, message);
    }

    assertGreaterThan(actual, expected, testName, message = '') {
        const passed = actual > expected;
        return this.addResult(testName, passed, `> ${expected}`, actual, message);
    }

    assertLessThan(actual, expected, testName, message = '') {
        const passed = actual < expected;
        return this.addResult(testName, passed, `< ${expected}`, actual, message);
    }

    async runAllTests() {
        this.reset();
        console.log('🧪 开始运行游戏自检...\n');

        this.addResult('=== 初始化测试 ===', true, '', '', '');
        
        gameState.startBattle('slime');
        const state = gameState.getState();
        
        this.assertEqual(state.currentState, GAME_STATE.PLAYER_TURN, '游戏状态应为玩家回合');
        this.assertEqual(state.turn, 1, '回合数应为1');
        this.assertEqual(state.player.currentHp, 80, '玩家初始血量应为80');
        this.assertEqual(state.player.maxHp, 80, '玩家最大血量应为80');
        this.assertEqual(state.player.energy, 3, '玩家初始能量应为3');
        this.assertEqual(state.enemy.currentHp, 50, '敌人初始血量应为50');
        this.assertEqual(state.enemy.maxHp, 50, '敌人最大血量应为50');
        this.assertEqual(state.hand.length, 5, '初始手牌应为5张');
        this.assertEqual(state.drawPile.length, 5, '抽牌堆剩余应为5张');
        this.assertEqual(state.discard.length, 0, '弃牌堆初始应为0张');

        this.addResult('\n=== 攻击牌测试 ===', true, '', '', '');
        
        const attackCard = createCard('strike');
        gameState.hand = [attackCard];
        gameState.player.energy = 1;
        gameState.enemy.currentHp = 50;
        
        const initialEnemyHp = gameState.enemy.currentHp;
        const initialEnergy = gameState.player.energy;
        const initialHandSize = gameState.hand.length;
        const initialDiscardSize = gameState.discard.length;
        
        const playResult = gameState.playCard(attackCard);
        
        this.assertTrue(playResult.success, '攻击牌应能成功打出');
        this.assertEqual(gameState.enemy.currentHp, initialEnemyHp - 6, '敌人血量应减少6点');
        this.assertEqual(gameState.player.energy, initialEnergy - 1, '能量应减少1点');
        this.assertEqual(gameState.hand.length, initialHandSize - 1, '手牌数量应减少1');
        this.assertEqual(gameState.discard.length, initialDiscardSize + 1, '弃牌堆数量应增加1');

        this.addResult('\n=== 防御牌测试 ===', true, '', '', '');
        
        gameState.reset();
        gameState.startBattle('slime');
        
        const defenseCard = createCard('defend');
        gameState.hand = [defenseCard];
        gameState.player.energy = 1;
        gameState.player.shield = 0;
        
        const initialShield = gameState.player.shield;
        gameState.playCard(defenseCard);
        
        this.assertEqual(gameState.player.shield, initialShield + 5, '护盾应增加5点');
        this.assertEqual(gameState.player.energy, 0, '能量应减少1点');

        this.addResult('\n=== 治疗牌测试 ===', true, '', '', '');
        
        gameState.reset();
        gameState.startBattle('slime');
        
        const healCard = createCard('heal');
        gameState.hand = [healCard];
        gameState.player.energy = 1;
        gameState.player.currentHp = 50;
        
        const initialHp = gameState.player.currentHp;
        gameState.playCard(healCard);
        
        this.assertEqual(gameState.player.currentHp, initialHp + 8, '血量应增加8点');

        this.addResult('\n=== 治疗不超过上限测试 ===', true, '', '', '');
        
        gameState.reset();
        gameState.startBattle('slime');
        
        const healCard2 = createCard('heal');
        gameState.hand = [healCard2];
        gameState.player.energy = 1;
        gameState.player.currentHp = 78;
        
        gameState.playCard(healCard2);
        
        this.assertEqual(gameState.player.currentHp, 80, '治疗不应超过最大血量80');

        this.addResult('\n=== 抽牌牌测试 ===', true, '', '', '');
        
        gameState.reset();
        gameState.startBattle('slime');
        
        const drawCard = createCard('draw');
        gameState.hand = [drawCard];
        gameState.player.energy = 1;
        gameState.drawPile = [createCard('strike'), createCard('defend')];
        
        const initialHandSize2 = gameState.hand.length;
        const initialDrawPileSize = gameState.drawPile.length;
        
        gameState.playCard(drawCard);
        
        this.assertEqual(gameState.hand.length, initialHandSize2 - 1 + 2, '手牌应增加1张（打出1张，抽2张）');
        this.assertEqual(gameState.drawPile.length, initialDrawPileSize - 2, '抽牌堆应减少2张');

        this.addResult('\n=== 弃牌堆测试 ===', true, '', '', '');
        
        gameState.reset();
        gameState.startBattle('slime');
        
        const testCard = createCard('strike');
        gameState.hand = [testCard];
        gameState.player.energy = 1;
        
        const initialDiscardSize2 = gameState.discard.length;
        gameState.playCard(testCard);
        
        this.assertEqual(gameState.discard.length, initialDiscardSize2 + 1, '打出的牌应进入弃牌堆');
        this.assertEqual(gameState.discard[0].id, 'strike', '弃牌堆中应为打击牌');

        this.addResult('\n=== 能量不足测试 ===', true, '', '', '');
        
        gameState.reset();
        gameState.startBattle('slime');
        
        const expensiveCard = createCard('heavyStrike');
        gameState.hand = [expensiveCard];
        gameState.player.energy = 1;
        
        const canPlay = gameState.canPlayCard(expensiveCard);
        this.assertFalse(canPlay, '能量不足时不能打出卡牌');
        
        const playResult2 = gameState.playCard(expensiveCard);
        this.assertFalse(playResult2.success, '能量不足时打出卡牌应失败');

        this.addResult('\n=== 护盾抵消伤害测试 ===', true, '', '', '');
        
        gameState.reset();
        gameState.startBattle('slime');
        
        gameState.player.shield = 10;
        gameState.player.currentHp = 80;
        
        gameState.dealDamageToPlayer(6);
        
        this.assertEqual(gameState.player.shield, 4, '护盾应减少6点（10-6=4）');
        this.assertEqual(gameState.player.currentHp, 80, '血量不应变化');

        this.addResult('\n=== 护盾不足时扣血测试 ===', true, '', '', '');
        
        gameState.reset();
        gameState.startBattle('slime');
        
        gameState.player.shield = 3;
        gameState.player.currentHp = 80;
        
        gameState.dealDamageToPlayer(6);
        
        this.assertEqual(gameState.player.shield, 0, '护盾应归零');
        this.assertEqual(gameState.player.currentHp, 77, '血量应减少3点（80-3=77）');

        this.addResult('\n=== 洗牌机制测试 ===', true, '', '', '');
        
        gameState.reset();
        gameState.startBattle('slime');
        
        const card1 = createCard('strike');
        const card2 = createCard('defend');
        gameState.discard = [card1, card2];
        gameState.drawPile = [];
        gameState.hand = [];
        
        gameState.drawCards(1);
        
        this.assertEqual(gameState.drawPile.length, 1, '弃牌堆应洗入抽牌堆（剩余1张）');
        this.assertEqual(gameState.hand.length, 1, '应抽取1张牌');
        this.assertEqual(gameState.discard.length, 0, '弃牌堆应被清空');

        this.addResult('\n=== 敌人意图显示测试 ===', true, '', '', '');
        
        gameState.reset();
        gameState.startBattle('slime');
        
        this.assertTrue(gameState.enemy.nextAction !== null, '敌人应有下一个行动意图');
        this.assertTrue(gameState.enemy.nextAction.intent !== undefined, '行动意图类型应存在');
        this.assertTrue(gameState.enemy.nextAction.description !== undefined, '行动描述应存在');

        this.addResult('\n=== 胜利条件测试 ===', true, '', '', '');
        
        gameState.reset();
        gameState.startBattle('slime');
        
        gameState.enemy.currentHp = 1;
        
        const killCard = createCard('strike');
        gameState.hand = [killCard];
        gameState.player.energy = 1;
        
        const killResult = gameState.playCard(killCard);
        
        this.assertTrue(killResult.victory, '敌人血量归零时应胜利');
        this.assertEqual(gameState.currentState, GAME_STATE.VICTORY, '游戏状态应为胜利');

        this.addResult('\n=== 失败条件测试 ===', true, '', '', '');
        
        gameState.reset();
        gameState.startBattle('slime');
        
        gameState.player.currentHp = 5;
        gameState.player.shield = 0;
        
        gameState.dealDamageToPlayer(10);
        
        this.assertEqual(gameState.player.currentHp, 0, '玩家血量应归零');
        this.assertEqual(gameState.currentState, GAME_STATE.DEFEAT, '游戏状态应为失败');

        this.addResult('\n=== 重新开始测试 ===', true, '', '', '');
        
        gameState.reset();
        
        const finalState = gameState.getState();
        this.assertEqual(finalState.currentState, GAME_STATE.START, '重置后状态应为开始');
        this.assertEqual(finalState.turn, 0, '回合数应为0');
        this.assertEqual(finalState.player.currentHp, 80, '玩家血量应重置为80');
        this.assertEqual(finalState.player.energy, 3, '玩家能量应重置为3');
        this.assertEqual(finalState.player.shield, 0, '护盾应归零');
        this.assertEqual(finalState.hand.length, 0, '手牌应清空');
        this.assertEqual(finalState.discard.length, 0, '弃牌堆应清空');
        this.assertEqual(finalState.drawPile.length, 0, '抽牌堆应清空');
        this.assertTrue(finalState.enemy === null, '敌人应为空');

        this.addResult('\n=== 测试完成 ===', true, '', '', '');
        
        console.log(`\n📊 测试结果: ${this.passCount} 通过, ${this.failCount} 失败`);
        
        return {
            results: this.results,
            passCount: this.passCount,
            failCount: this.failCount,
            total: this.results.filter(r => r.expected !== '').length
        };
    }
}

export const gameTest = new GameTest();
