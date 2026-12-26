import {
  COLORS,
  CHARACTERS,
  person,
  textEl as T,
  rectEl as R,
  toast,
  pill,
  desk,
  room,
  chart,
} from './primitives';

const { TQ, TQD, RED, AMB, INK } = COLORS;
const { ME, FR, OW } = CHARACTERS;

export function execB() {
  return (
    room('#e9ebea', '#dcdfdd') +
    R(570, 56, 180, 130, '#39444b', 8) +
    `<path d="M660 56v130M570 121h180" stroke="#59646a" stroke-width="5"/><circle cx="715" cy="88" r="9" fill="#cfd6d7"/>` +
    pill(40, 40, 'Year 7 · same desk', '#fff', INK) +
    pill(40, 82, '9:40 PM', '#cdd3d3', INK) +
    R(332, 204, 200, 124, '#2d3438', 10) +
    R(340, 212, 184, 106, '#e8ebeb', 5) +
    [0, 1, 2, 3, 4, 5].map((i) => R(350, 222 + i * 16, 164, 8, i ? '#d3d8d8' : '#b9c1c1', 3)).join('') +
    R(422, 328, 20, 8, '#2d3438') +
    person(255, 452, 1.62, ME) +
    desk(168, 334, 394, '#8b9193', '#a8aeaf') +
    toast(538, 232, 248, 'AI made this report in 2 min', 'Shared by your team lead', RED) +
    toast(538, 302, 248, 'Promotion: not selected', 'Q3 review', RED) +
    toast(538, 372, 248, 'Appraisal: 3%', 'Same as last year', AMB)
  );
}

export function execA() {
  return (
    room('#e8f5f2', '#d3ebe6') +
    R(610, 56, 140, 104, '#c6ebe5', 8) +
    `<circle cx="700" cy="96" r="16" fill="#ffe3a0"/>` +
    pill(40, 40, 'Year 7 · new role', TQD) +
    pill(40, 82, '6:00 PM · done for the day', '#fff', TQD) +
    `<g filter="url(#sh)">${R(300, 64, 280, 200, '#fff', 16)}</g>` +
    T(324, 98, 'Operations dashboard', { s: 15, w: 800 }) +
    T(324, 118, 'Updates itself every morning', { s: 12, w: 500, c: '#6b7a7d' }) +
    chart(326, 140, 228, 100, [0.1, 0.18, 0.28, 0.36, 0.55, 0.7, 0.92], TQ) +
    person(232, 452, 1.62, { ...ME, pose: 'point' }) +
    pill(40, 150, 'Promoted · AI Ops Lead', TQ) +
    toast(538, 302, 248, 'Offer: Senior Manager', 'From a bigger company', TQ) +
    toast(538, 372, 248, 'Your automation went live', 'Now used by 3 teams', TQ)
  );
}

export function freshB() {
  const st = [
    ['Applied', '#8a9799'],
    ['No response', AMB],
    ['Rejected', RED],
    ['Applied', '#8a9799'],
    ['Rejected', RED],
    ['No response', AMB],
    ['Rejected', RED],
    ['Applied', '#8a9799'],
    ['No response', AMB],
    ['Rejected', RED],
    ['No response', AMB],
    ['Rejected', RED],
  ];
  return (
    room('#eeedeb', '#e0dedb') +
    st
      .map(([t, c], i) => {
        const x = 40 + (i % 3) * 122;
        const y = 40 + Math.floor(i / 3) * 62;
        return R(x, y, 112, 52, '#fff', 8) + R(x + 12, y + 12, 60, 7, '#dfe1e0', 3) + T(x + 12, y + 40, t, { s: 11.5, w: 700, c });
      })
      .join('') +
    pill(424, 40, '87 applications · 0 offers', INK) +
    R(604, 112, 150, 104, '#fff', 4, 'stroke="#cdbf9a" stroke-width="6"') +
    T(679, 152, 'MBA', { a: 'middle', s: 19, w: 800 }) +
    T(679, 176, '2 years', { a: 'middle', s: 12, w: 500, c: '#6b7a7d' }) +
    T(679, 196, '+ an education loan', { a: 'middle', s: 11.5, w: 600, c: RED }) +
    person(520, 452, 1.62, { ...FR, pose: 'hold' }) +
    R(527, 300, 11, 18, '#1d2326', 2) +
    toast(40, 300, 268, 'Rejected: no work experience', 'Third time this week', RED) +
    toast(40, 372, 268, '"Do you have experience?"', 'Asked in every interview', AMB)
  );
}

export function freshA() {
  return (
    room('#eef8f5', '#d8ede8') +
    `<g filter="url(#sh)">${R(470, 50, 290, 204, '#fff', 16)}</g>` +
    T(492, 84, 'Live project · client hiring drive', { s: 13.5, w: 800 }) +
    ['Sourced 120 candidates', 'Shortlisted 15', 'Interviews scheduled']
      .map(
        (t, i) =>
          `<circle cx="500" cy="${114 + i * 32}" r="8" fill="${TQ}"/><path d="M496 ${114 + i * 32}l3 3 5-6" stroke="#fff" stroke-width="2" fill="none"/>` +
          T(516, 119 + i * 32, t, { s: 13.5, w: 600, c: TQD })
      )
      .join('') +
    T(492, 232, 'Guided by a senior HR lead', { s: 12, w: 500, c: '#6b7a7d' }) +
    person(175, 455, 1.46, { shirt: '#3f8f86', skin: '#c99172', hair: '#2a1a12', long: true }) +
    person(405, 455, 1.46, { shirt: '#6f6299', skin: '#9c6646' }) +
    person(290, 452, 1.62, FR) +
    desk(96, 334, 428, '#7d8b88', '#9aaba7') +
    [150, 262, 374].map((x) => R(x, 292, 62, 42, '#c9d2d4', 4)).join('') +
    toast(40, 40, 276, 'Offer letter: Marketing Associate', 'Hired from the Studio', TQ) +
    toast(40, 110, 276, 'Portfolio: 3 live projects', '9 simulations cleared', TQ)
  );
}

export function bizB() {
  const col = (x, h, n, tag, empty) =>
    R(x, 96, 148, 226, '#f3f4f6', 10) +
    T(x + 12, 86, h, { s: 13, w: 800 }) +
    (empty ? T(x + 74, 210, empty, { s: 12, w: 500, c: '#9aa3a2', a: 'middle' }) : '') +
    Array.from(
      { length: n },
      (_, i) =>
        R(x + 10, 106 + i * 36, 128, 28, '#fff', 6) +
        R(x + 20, 116 + i * 36, 54, 7, '#dcdfe0', 3) +
        (tag ? R(x + 92, 113 + i * 36, 38, 14, '#fde3dd', 7) + T(x + 111, 124 + i * 36, tag, { s: 9, w: 700, c: RED, a: 'middle' }) : '')
    ).join('');

  return (
    room('#ecedf0', '#dfe0e4') +
    `<g filter="url(#sh)">${R(40, 40, 516, 300, '#fff', 16)}</g>` +
    col(56, 'To do · 38', 6, 'Late') +
    col(216, 'Doing · 3', 2, '') +
    col(376, 'Done · 0', 0, '', 'Nothing yet') +
    person(670, 452, 1.62, OW) +
    toast(572, 40, 214, '42 leads not followed up', 'Sales team stretched', RED) +
    toast(40, 368, 252, 'Sales down this quarter', 'Nobody knows why', AMB) +
    toast(306, 368, 252, 'Invoices done by hand', 'Every single month', AMB)
  );
}

export function bizA() {
  const col = (x, h, n, ok) =>
    R(x, 96, 148, 226, '#f2f7f6', 10) +
    T(x + 12, 86, h, { s: 13, w: 800 }) +
    Array.from(
      { length: n },
      (_, i) =>
        R(x + 10, 106 + i * 36, 128, 28, '#fff', 6) +
        R(x + 20, 116 + i * 36, 54, 7, '#dcdfe0', 3) +
        (ok ? R(x + 84, 113 + i * 36, 46, 14, '#d6f1ec', 7) + T(x + 107, 124 + i * 36, 'AUTO', { s: 9, w: 700, c: TQD, a: 'middle' }) : '')
    ).join('');

  return (
    room('#e9f6f3', '#d4ebe6') +
    `<g filter="url(#sh)">${R(40, 40, 516, 300, '#fff', 16)}</g>` +
    col(56, 'To do · 4', 2, 0) +
    col(216, 'Doing · 6', 3, 0) +
    col(376, 'Done · 31', 6, 1) +
    R(578, 24, 206, 162, INK, 14) +
    T(598, 52, 'AtLa team on this', { s: 13, w: 800, c: '#fff' }) +
    [
      ['AI engineer', TQ],
      ['Growth marketer', '#7d8cf0'],
      ['Sales ops', AMB],
      ['Data analyst', '#e98a76'],
    ]
      .map(
        ([r, c], i) =>
          `<circle cx="606" cy="${80 + i * 27}" r="9" fill="${c}"/>` +
          T(622, 85 + i * 27, r, { s: 12.5, w: 600, c: '#d4e6e3' })
      )
      .join('') +
    person(680, 452, 1.62, { ...OW, pose: 'hold' }) +
    R(684, 298, 22, 30, '#2a3336', 3) +
    R(687, 301, 16, 24, '#bfe9e2', 2) +
    toast(40, 368, 252, 'Every lead followed up', 'AI replies in minutes', TQ) +
    toast(306, 368, 252, 'Sales up month on month', 'On one live dashboard', TQ)
  );
}

export const SCENES = { execB, execA, freshB, freshA, bizB, bizA };
