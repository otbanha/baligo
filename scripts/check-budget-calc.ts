// 旅費預算計算器的計算檢查。用法：node scripts/check-budget-calc.ts
import assert from 'node:assert/strict';
import { ACTIVITIES, ATTRACTIONS, estimate, type Input } from '../src/lib/budgetCalc.ts';

const base: Input = { days: 5, people: 2, transport: 'van5', vanDays: 3, meal: 'balanced', picked: new Set(), spa: 0, club: 0, rate: 17000 };
const run = (o: Partial<Input> = {}) => estimate({ ...base, ...o });

assert.deepEqual(run().total, [60 + 120 + 100, 60 + 240 + 100]);
assert.equal(run({ transport: 'scooter' }).parts.transport[0], 15);
assert.equal(run({ transport: 'scooter', people: 3 }).parts.transport[0], 20); // 3 人要 2 台機車
assert.equal(run({ people: 6 }).parts.transport[0], 40); // 6 人要 2 台 5 人座
assert.equal(run({ days: 2 }).rideDays, 2); // 包車天數不超過旅遊天數
assert.equal(run({ picked: new Set(['tanah-lot']), rate: 15000 }).parts.tickets[0], 5);
assert.deepEqual(run({ picked: new Set(['rafting', 'jimbaran']), spa: 1, club: 2 }).parts.activities, [50 + 15 + 30 + 40, 50 + 60 + 100 + 80]);
const ids = [...ATTRACTIONS, ...ACTIVITIES].map((x) => x.id);
assert.equal(new Set(ids).size, ids.length);
console.log('budget calc ok');
