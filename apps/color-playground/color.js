export function rgbToHex(...values) { return '#' + values.map(value => Math.min(255, Math.max(0, Math.round(Number(value) || 0))).toString(16).padStart(2, '0')).join(''); }
export function contrastingInk(r, g, b) {
 const rgb = [r,g,b].map(v => { const s = v / 255; return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4; });
 const luminance = .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];
 return luminance > .179 ? '#23271f' : '#ffffff';
}
