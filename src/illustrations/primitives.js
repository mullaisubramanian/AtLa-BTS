export const COLORS = {
  TQ: '#12a89a',
  TQD: '#0a6e66',
  RED: '#e5583f',
  AMB: '#e3a03a',
  INK: '#0d1f22',
};

export const CHARACTERS = {
  ME: { shirt: '#55707c', pants: '#2e3a40', skin: '#b47450' },
  FR: { shirt: '#c98f3c', pants: '#34404a', skin: '#a8694a', hair: '#141110' },
  OW: { shirt: '#5b5486', pants: '#2f3340', skin: '#9b6545', hair: '#2a2522' },
};

export function person(x, y, s, o = {}) {
  const sh = o.shirt || '#55707c';
  const pa = o.pants || '#2e3a40';
  const sk = o.skin || '#b67b57';
  const ha = o.hair || '#1c1715';
  const pose = o.pose || 'stand';
  const legs = [
    ['-5 -70', '-7 0'],
    ['5 -70', '7 0'],
  ];
  const armR =
    pose === 'point'
      ? 'M14 -114 L34 -142'
      : pose === 'hold'
        ? 'M14 -114 L21 -92 L8 -86'
        : 'M14 -114 L18 -77';
  const handR = pose === 'point' ? [34, -142] : pose === 'hold' ? [8, -86] : [18, -77];

  return `<g transform="translate(${x} ${y}) scale(${s})">
  ${o.long ? `<path d="M-11 -137 Q-12 -151 0 -151 Q12 -151 11 -137 L12 -110 Q0 -106 -12 -110Z" fill="${ha}"/>` : ''}
  ${legs.map(([a, b]) => `<path d="M${a} L${b}" stroke="${pa}" stroke-width="9" stroke-linecap="round"/>`).join('')}
  <ellipse cx="-9" cy="1" rx="7" ry="3.5" fill="#1d2326"/><ellipse cx="9" cy="1" rx="7" ry="3.5" fill="#1d2326"/>
  <path d="M-14 -114 L-18 -77" stroke="${sh}" stroke-width="7" stroke-linecap="round"/>
  <path d="M-14 -118 Q-16 -92 -11 -66 L11 -66 Q16 -92 14 -118 Q0 -123 -14 -118Z" fill="${sh}"/>
  <path d="${armR}" stroke="${sh}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <circle cx="-18" cy="-76" r="3.6" fill="${sk}"/><circle cx="${handR[0]}" cy="${handR[1]}" r="3.6" fill="${sk}"/>
  <rect x="-3" y="-128" width="6" height="9" fill="${sk}"/>
  <circle cx="0" cy="-137" r="9.5" fill="${sk}"/>
  <path d="M-9.6 -138 Q-10 -148 0 -148 Q10 -148 9.6 -138 Q6 -143 0 -143 Q-6 -143 -9.6 -138Z" fill="${ha}"/>
  </g>`;
}

export function textEl(x, y, t, o = {}) {
  return `<text x="${x}" y="${y}" font-family="Inter,system-ui,sans-serif" font-size="${o.s || 14}" font-weight="${o.w || 600}" fill="${o.c || COLORS.INK}" text-anchor="${o.a || 'start'}">${t}</text>`;
}

export function rectEl(x, y, w, h, f, rx = 0, ex = '') {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${ex}/>`;
}

export function toast(x, y, w, t, sub, dot) {
  return `<g filter="url(#sh)">${rectEl(x, y, w, 58, '#fff', 12)}</g><circle cx="${x + 22}" cy="${y + 29}" r="6" fill="${dot}"/>${textEl(x + 38, y + 25, t, { s: 13.5, w: 700 })}${textEl(x + 38, y + 43, sub, { s: 12, w: 500, c: '#6b7a7d' })}`;
}

export function pill(x, y, t, bg, fg = '#fff') {
  const w = Math.round(t.length * 7.6 + 30);
  return rectEl(x, y, w, 32, bg, 16) + textEl(x + w / 2, y + 21, t, { s: 13, w: 700, c: fg, a: 'middle' });
}

export function desk(x, y, w, top, front) {
  return rectEl(x + 14, y + 12, w - 28, 120, front) + rectEl(x, y, w, 13, top, 4);
}

export function room(wall, floor) {
  return rectEl(0, 0, 800, 500, wall) + rectEl(0, 386, 800, 114, floor);
}

export function chart(x, y, w, h, pts, col) {
  const P = pts.map((v, i) => `${x + (i * w) / (pts.length - 1)},${y + h - v * h}`).join(' ');
  return `<polygon points="${x},${y + h} ${P} ${x + w},${y + h}" fill="${col}" opacity=".12"/><polyline points="${P}" fill="none" stroke="${col}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>`;
}
