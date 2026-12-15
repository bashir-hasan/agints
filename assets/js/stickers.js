// Aggie stickers (our own drawings), shared by the stranger chat and the chatrooms.
(() => {
  const NAMES = { wave: 'Hi!', love: 'Love it', laugh: 'Haha', wow: 'Wow', sad: 'Sad', cool: 'Cool', party: 'Party', sleep: 'Sleepy', thanks: 'Thank you', dance: 'Dance', hug: 'Hug', think: 'Hmm' };
  const stickerName = (n) => NAMES[n] || n;
  function stickerSvg(n) {
    const eyesN = '<ellipse cx="-46" cy="-28" rx="30" ry="35" fill="#fff"/><ellipse cx="46" cy="-28" rx="30" ry="35" fill="#fff"/><circle cx="-40" cy="-22" r="15" fill="#16151d"/><circle cx="52" cy="-22" r="15" fill="#16151d"/>';
    const happy = '<path d="M-70 -24 Q-46 -54 -22 -24 M22 -24 Q46 -54 70 -24" stroke="#16151d" stroke-width="11" fill="none" stroke-linecap="round"/>';
    const closed = '<path d="M-70 -30 Q-46 -10 -22 -30 M22 -30 Q46 -10 70 -30" stroke="#16151d" stroke-width="10" fill="none" stroke-linecap="round"/>';
    const heart = (x) => `<path transform="translate(${x} -30) scale(2.2)" d="M0 8 C-14 -4 -8 -16 0 -8 C8 -16 14 -4 0 8Z" fill="#e0245e"/>`;
    const smile = '<path d="M-34 18 Q0 66 34 18Z" fill="#5A0D14"/>', big = '<path d="M-44 14 Q0 90 44 14Z" fill="#5A0D14"/><ellipse cx="0" cy="48" rx="20" ry="10" fill="#FF8F9E"/>';
    const o = '<ellipse cx="0" cy="36" rx="16" ry="20" fill="#5A0D14"/>', sad = '<path d="M-30 46 Q0 18 30 46" stroke="#5A0D14" stroke-width="10" fill="none" stroke-linecap="round"/>';
    const cheeks = '<ellipse cx="-86" cy="22" rx="20" ry="12" fill="#FFB3BE" opacity=".7"/><ellipse cx="86" cy="22" rx="20" ry="12" fill="#FFB3BE" opacity=".7"/>';
    const P = {
      wave: [eyesN, smile, '<g class="s-wave"><path d="M110 20 L165 -50" stroke="#E0451D" stroke-width="22" stroke-linecap="round"/><circle cx="165" cy="-50" r="19" fill="#FFD3C2"/></g>'],
      love: [heart(-46) + heart(46), smile, '<path class="s-pop" transform="translate(120 -120) scale(2)" d="M0 8 C-14 -4 -8 -16 0 -8 C8 -16 14 -4 0 8Z" fill="#ff5b8a"/>'],
      laugh: [happy, big, '<path class="s-pop" d="M-100 -20 q-10 20 0 30" stroke="#8fd3ff" stroke-width="8" fill="none"/><path class="s-pop" d="M100 -20 q10 20 0 30" stroke="#8fd3ff" stroke-width="8" fill="none"/>'],
      wow: ['<ellipse cx="-46" cy="-30" rx="32" ry="40" fill="#fff"/><ellipse cx="46" cy="-30" rx="32" ry="40" fill="#fff"/><circle cx="-46" cy="-30" r="12" fill="#16151d"/><circle cx="46" cy="-30" r="12" fill="#16151d"/>', o, '<g class="s-pop" fill="#FFC83D"><path d="M120 -110 l8 22 22 8 -22 8 -8 22 -8 -22 -22 -8 22 -8z"/></g>'],
      sad: [eyesN, sad, '<path class="s-drip" d="M-58 4 q-10 18 0 26 q10 -8 0 -26z" fill="#8fd3ff"/>'],
      cool: ['<path d="M-90 -50 H90 V-30 Q90 0 60 0 H30 Q10 0 6 -30 H-6 Q-10 0 -30 0 H-60 Q-90 0 -90 -30Z" fill="#16151d"/>', smile, ''],
      party: [happy, big, '<path d="M-20 -122 L20 -122 L0 -200Z" fill="#7c5cff"/><circle cx="0" cy="-202" r="10" fill="#FFC83D"/><g class="s-pop"><rect x="-130" y="-120" width="10" height="18" fill="#7ee2a8" transform="rotate(20 -125 -110)"/><rect x="120" y="-100" width="10" height="18" fill="#8fb8ff"/><circle cx="-110" cy="-60" r="7" fill="#FFC83D"/></g>'],
      sleep: [closed, '<ellipse cx="0" cy="36" rx="10" ry="12" fill="#5A0D14"/>', '<g class="s-zz" fill="#6b6478" font-family="Inter,sans-serif" font-weight="800"><text x="96" y="-90" font-size="48">z</text><text x="130" y="-130" font-size="36">z</text></g>'],
      thanks: [happy, smile, '<g class="s-pop"><circle cx="-60" cy="96" r="22" fill="#FFD3C2"/><circle cx="60" cy="96" r="22" fill="#FFD3C2"/></g>'],
      dance: [happy, big, '<g class="s-pop" fill="#ff5b2e" font-family="Inter,sans-serif" font-size="56"><text x="-170" y="-80">♪</text><text x="120" y="-110">♫</text></g>'],
      hug: [closed, smile, '<path d="M-118 30 Q-60 120 0 96 Q60 120 118 30" stroke="#E0451D" stroke-width="22" fill="none" stroke-linecap="round"/>' + heart(0).replace('translate(0 -30)', 'translate(120 -110)')],
      think: ['<ellipse cx="-46" cy="-28" rx="30" ry="35" fill="#fff"/><ellipse cx="46" cy="-28" rx="30" ry="35" fill="#fff"/><circle cx="-34" cy="-44" r="14" fill="#16151d"/><circle cx="58" cy="-44" r="14" fill="#16151d"/>', '<path d="M-24 40 H24" stroke="#5A0D14" stroke-width="10" stroke-linecap="round"/>', '<text class="s-pop" x="110" y="-100" font-size="80" font-family="Bricolage,Inter,sans-serif" font-weight="800" fill="#16151d">?</text>'],
    };
    const [eyes, mouth, extra] = P[n] || P.wave;
    return `<svg class="stk-svg s-${n}" viewBox="-200 -220 400 360" role="img" aria-hidden="true"><g class="s-body"><circle r="135" fill="#FFF3EC"/><circle r="125" fill="#FF6A3D"/>${cheeks}${eyes}${mouth}</g>${extra}</svg>`;
  }
  window.agintsSticker = { svg: stickerSvg, name: stickerName };
})();
