import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatMonth } from './months.ts';

test('formatMonth writes month and year as the CV does (I-10)', () => {
  assert.equal(formatMonth('2024-05', 'pt-BR'), 'mai/2024');
  assert.equal(formatMonth('2024-05', 'en'), 'May 2024');
  assert.equal(formatMonth('2019-09', 'pt-BR'), 'set/2019');
  assert.equal(formatMonth('2023-02', 'en'), 'Feb 2023');
});

test('formatMonth covers every month in both languages', () => {
  const pt = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const en = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  for (let m = 1; m <= 12; m++) {
    const month = `2020-${String(m).padStart(2, '0')}`;
    assert.equal(formatMonth(month, 'pt-BR'), `${pt[m - 1]}/2020`);
    assert.equal(formatMonth(month, 'en'), `${en[m - 1]} 2020`);
  }
});

test('formatMonth rejects a malformed month', () => {
  assert.throws(() => formatMonth('2024-13', 'en'), /YYYY-MM/);
  assert.throws(() => formatMonth('05/2024', 'pt-BR'), /YYYY-MM/);
});
