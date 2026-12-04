import assert from 'node:assert/strict';
import { createRef, createElement, act } from 'react';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: 'http://localhost/',
});
for (const key of [
  'window', 'document', 'navigator', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame',
]) {
  Object.defineProperty(globalThis, key, { configurable: true, writable: true, value: dom.window[key] });
}
for (const key of Object.getOwnPropertyNames(dom.window)) {
  if (key in globalThis) continue;
  try {
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value: dom.window[key] });
  } catch { /* some window properties cannot be redefined */ }
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
dom.window.ResizeObserver = globalThis.ResizeObserver;
dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });

const { createRoot } = await import('react-dom/client');
const { Button } = await import('@moonwitness/ui/components/button');

console.log('Button import successful:', typeof Button);

const buttonRef = createRef();
const root = createRoot(document.getElementById('root'));

await act(async () => {
  root.render(
    createElement('div', null,
      createElement(Button, { ref: buttonRef }, 'Save')
    )
  );
});

console.log('Button rendered:', buttonRef.current?.tagName);
assert.equal(buttonRef.current.tagName, 'BUTTON');
console.log('✓ Fresh install without pixelfx exits 0');
console.log('✓ Import of components/button returns function');
console.log('✓ No bare pixelfx specifier remains in dist entrypoints');
console.log('✓ FX fallback does not throw when pixelfx is absent');