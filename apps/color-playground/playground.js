import { rgbToHex, contrastingInk } from './color.js';
const ids = ['red', 'green', 'blue'];
function update() {
 const values = ids.map(id => Number(document.getElementById(id).value));
 ids.forEach((id,i) => { document.getElementById(`${id}-value`).value = values[i]; });
 const hex = rgbToHex(...values); document.getElementById('hex').value = hex;
 document.getElementById('rgb').textContent = `rgb(${values.join(', ')})`;
 const swatch = document.getElementById('swatch'); swatch.style.backgroundColor = hex; swatch.style.color = contrastingInk(...values);
}
document.getElementById('color-form').addEventListener('input', update);
document.getElementById('color-form').addEventListener('submit', event => event.preventDefault());
document.getElementById('color-form').addEventListener('reset', () => setTimeout(update, 0));
document.getElementById('copy').addEventListener('click', async () => {
 const hex = document.getElementById('hex').value;
 try { await navigator.clipboard.writeText(hex); document.getElementById('copy-status').textContent = `Copied ${hex}.`; }
 catch { document.getElementById('copy-status').textContent = `Clipboard unavailable. Select and copy ${hex} from the swatch.`; }
});
update();
