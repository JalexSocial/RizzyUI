import test from 'node:test';
import assert from 'node:assert/strict';
import { focusInsideNestedTrap } from '../nestedTrapFocus.js';

// A dialog's focus trap pulls focus back until the content's nested trap is active.
function setup({ pullsBackFor }) {
  const doc = { activeElement: null };
  const outside = { ownerDocument: doc };
  const item = { ownerDocument: doc };
  const content = { ownerDocument: doc, contains: (el) => el === item };
  let attempts = 0;
  const focus = () => {
    attempts++;
    doc.activeElement = attempts <= pullsBackFor ? outside : item;
  };
  return { doc, item, content, focus, attempts: () => attempts };
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

test('retries until focus stays inside the content', async () => {
  const s = setup({ pullsBackFor: 2 });
  focusInsideNestedTrap({ container: s.content, focus: s.focus });
  await wait(120);
  assert.equal(s.doc.activeElement, s.item);
  assert.equal(s.attempts(), 3);
});

test('does nothing when focus is already inside, and stops once the content closes', async () => {
  const s = setup({ pullsBackFor: 100 });
  s.doc.activeElement = s.item;
  focusInsideNestedTrap({ container: s.content, focus: s.focus });
  assert.equal(s.attempts(), 0);

  s.doc.activeElement = null;
  let open = true;
  focusInsideNestedTrap({ container: () => s.content, focus: s.focus, isOpen: () => open });
  open = false;
  await wait(80);
  assert.equal(s.attempts(), 1);
});

test('gives up after the timeout', async () => {
  const s = setup({ pullsBackFor: 1000 });
  focusInsideNestedTrap({ container: s.content, focus: s.focus, timeoutMs: 50 });
  await wait(150);
  const count = s.attempts();
  await wait(60);
  assert.equal(s.attempts(), count);
  assert.ok(count >= 2 && count < 10);
});
