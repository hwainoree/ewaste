import test from 'node:test';
import assert from 'node:assert/strict';
import { rgbToHex, contrastingInk } from '../apps/color-playground/color.js';
test('color playground converts clamped RGB inputs to hex and readable ink', () => {
 assert.equal(rgbToHex(255, 117, 73), '#ff7549'); assert.equal(rgbToHex(-2, 999, 0), '#00ff00'); assert.equal(contrastingInk(0,0,0), '#ffffff'); assert.equal(contrastingInk(255,255,255), '#23271f');
});
