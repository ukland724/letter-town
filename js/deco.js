// 스티커: 사진 위에 겹쳐 씌운다. 사진 파일은 건드리지 않는다. 놀이를 한 판 끝낼 때마다 하나씩 모은다.
(() => {
  const S = window.Store;
  // 처음 놓이는 자리. x · y · s 는 인형 너비를 1로 본 가운데 위치와 크기
  const SPOT = { head: { x: 0.5, y: 0.17, s: 0.5 }, eyes: { x: 0.5, y: 0.5, s: 0.46 }, face: { x: 0.5, y: 0.63, s: 0.44 }, neck: { x: 0.5, y: 0.87, s: 0.3 } };
  const star = (x, y, r, fill, extra = '') => `<path d="M${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.5 : r; return `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join('L')}Z" fill="${fill}" stroke-linejoin="round" ${extra}/>`;
  const heart = (x, y, r, fill, extra = '') => `<path d="M${x} ${y + r * 0.9}C${x - r * 1.5} ${y - r * 0.1} ${x - r * 0.8} ${y - r * 1.1} ${x} ${y - r * 0.35}C${x + r * 0.8} ${y - r * 1.1} ${x + r * 1.5} ${y - r * 0.1} ${x} ${y + r * 0.9}Z" fill="${fill}" ${extra}/>`;
  const flower = (x, y, r, c) => `<g fill="${c}">${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(x + r * Math.sin(a * Math.PI / 180)).toFixed(1)}" cy="${(y - r * Math.cos(a * Math.PI / 180)).toFixed(1)}" r="${r * 0.72}"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="${r * 0.6}" fill="#FFD65A"/>`;
  const ITEMS = [
    ['crown', 'head', '왕관', `<path d="M12 78L6 32L30 52L50 18L70 52L94 32L88 78Z" fill="#FFC93C" stroke="#E39A12" stroke-width="4" stroke-linejoin="round"/><path d="M12 78H88V88H12Z" fill="#F2A91E"/><circle cx="50" cy="66" r="7" fill="#F2695C"/><circle cx="27" cy="68" r="5" fill="#2F9BD6"/><circle cx="73" cy="68" r="5" fill="#2F9BD6"/><circle cx="50" cy="18" r="6" fill="#F2695C"/>`],
    ['starspecs', 'eyes', '별 안경', `${star(26, 50, 25, '#FFD65A', 'fill-opacity=".45" stroke="#F2695C" stroke-width="6"')}${star(74, 50, 25, '#FFD65A', 'fill-opacity=".45" stroke="#F2695C" stroke-width="6"')}<path d="M43 46Q50 40 57 46" fill="none" stroke="#F2695C" stroke-width="6" stroke-linecap="round"/>`],
    ['cat', 'face', '고양이 수염', `<path d="M50 44L41 34H59Z" fill="#F08BB4" stroke="#F08BB4" stroke-width="5" stroke-linejoin="round"/><path d="M50 46V54M50 54Q42 64 35 56M50 54Q58 64 65 56M24 44L2 36M24 52H0M24 60L2 68M76 44L98 36M76 52H100M76 60L98 68" fill="none" stroke="#3B3B4F" stroke-width="4" stroke-linecap="round"/>`],
    ['party', 'head', '고깔모자', `<path d="M50 14L22 90Q50 100 78 90Z" fill="#2F9BD6"/><path d="M42 36L62 46L66 58L35 45ZM31 65L72 75L77 87L26 78Z" fill="#FFD65A"/><circle cx="50" cy="14" r="10" fill="#F2695C"/>`],
    ['bow', 'neck', '나비넥타이', `<path d="M50 50L10 26Q4 50 10 74ZM50 50L90 26Q96 50 90 74Z" fill="#F2695C" stroke="#C9402F" stroke-width="4" stroke-linejoin="round"/><rect x="40" y="38" width="20" height="24" rx="8" fill="#C9402F"/>`],
    ['blush', 'face', '하트 볼', `${heart(12, 42, 12, '#FF7D9C')}${heart(88, 42, 12, '#FF7D9C')}`],
    ['ribbon', 'head', '리본', `<path d="M50 56Q20 18 8 36Q0 60 12 80Q30 82 50 56ZM50 56Q80 18 92 36Q100 60 88 80Q70 82 50 56Z" fill="#F08BB4" stroke="#D8628F" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="57" r="11" fill="#D8628F"/><circle cx="24" cy="50" r="4" fill="#fff"/><circle cx="76" cy="50" r="4" fill="#fff"/><circle cx="22" cy="66" r="4" fill="#fff"/><circle cx="78" cy="66" r="4" fill="#fff"/>`],
    ['round', 'eyes', '동그란 안경', `<g fill="#fff" fill-opacity=".25" stroke="#3B3B4F" stroke-width="6"><circle cx="26" cy="50" r="20"/><circle cx="74" cy="50" r="20"/></g><path d="M46 48Q50 43 54 48" fill="none" stroke="#3B3B4F" stroke-width="6"/>`],
    ['medal', 'neck', '금메달', `<path d="M24 0L44 46H58L38 0Z" fill="#2F9BD6"/><path d="M76 0L56 46H42L62 0Z" fill="#F2695C"/><circle cx="50" cy="68" r="27" fill="#FFC93C" stroke="#E39A12" stroke-width="5"/>${star(50, 68, 15, '#fff')}`],
    ['flowers', 'head', '꽃 화관', `<path d="M6 70Q50 34 94 70" fill="none" stroke="#57B35C" stroke-width="8" stroke-linecap="round"/>${flower(12, 66, 10, '#F08BB4')}${flower(31, 54, 11, '#F29A2E')}${flower(50, 49, 13, '#F2695C')}${flower(69, 54, 11, '#F29A2E')}${flower(88, 66, 10, '#8F6BC9')}`],
    ['heartspecs', 'eyes', '하트 안경', `${heart(26, 50, 23, '#FF7D9C', 'fill-opacity=".5" stroke="#E0457B" stroke-width="6"')}${heart(74, 50, 23, '#FF7D9C', 'fill-opacity=".5" stroke="#E0457B" stroke-width="6"')}<path d="M44 45H56" stroke="#E0457B" stroke-width="6"/>`],
    ['clown', 'face', '빨간 코', `<circle cx="50" cy="38" r="15" fill="#F2433A"/><circle cx="45" cy="32" r="4.500" fill="#fff" opacity=".8"/>`],
    ['wizard', 'head', '마법사 모자', `<path d="M58 4L24 80H78Q72 34 58 4Z" fill="#6B4FB3"/><ellipse cx="50" cy="82" rx="48" ry="11" fill="#54399A"/>${star(50, 58, 11, '#FFD65A')}${star(60, 32, 6, '#FFD65A')}`],
    ['scarf', 'neck', '목도리', `<path d="M6 30Q50 58 94 30V52Q50 80 6 52Z" fill="#57B35C"/><path d="M58 58H82V96H58Z" fill="#3E9447"/><path d="M58 70H82M58 82H82" stroke="#FFD65A" stroke-width="6"/><path d="M24 40V62M42 46V68" stroke="#FFD65A" stroke-width="6"/>`],
    ['mustache', 'face', '콧수염', `<path d="M50 50Q38 36 24 46Q14 54 4 44Q8 68 28 66Q44 64 50 54Q56 64 72 66Q92 68 96 44Q86 54 76 46Q62 36 50 50Z" fill="#5B3A29"/>`],
    ['chef', 'head', '요리사 모자', `<path d="M24 60Q4 54 10 36Q16 22 32 28Q36 10 52 12Q66 10 70 28Q88 22 92 38Q94 54 76 60V86H24Z" fill="#fff" stroke="#C9CEDD" stroke-width="4" stroke-linejoin="round"/><path d="M24 74H76" stroke="#C9CEDD" stroke-width="4"/>`],
    ['shades', 'eyes', '선글라스', `<path d="M4 38H96" stroke="#23263C" stroke-width="7" stroke-linecap="round"/><path d="M6 40H46Q46 68 27 68Q8 68 6 40ZM54 40H94Q92 68 73 68Q54 68 54 40Z" fill="#23263C"/><path d="M14 46L24 60M62 46L72 60" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`],
    ['unicorn', 'head', '유니콘 뿔', `<path d="M50 4L36 78H64Z" fill="#FFE9A8" stroke="#F2A91E" stroke-width="4" stroke-linejoin="round"/><path d="M46 26L56 32M43 42L59 50M40 58L62 68" stroke="#F2A91E" stroke-width="4" stroke-linecap="round"/>${flower(28, 80, 10, '#F08BB4')}${flower(50, 84, 11, '#8F6BC9')}${flower(72, 80, 10, '#2F9BD6')}`],
    // 둘째 묶음. free 는 아무 데나, 같은 것을 여러 번 붙인다
    ['star', 'free', '별', star(50, 52, 46, '#FFD23F', 'stroke="#E39A12" stroke-width="5"')],
    ['heart', 'free', '하트', heart(50, 50, 44, '#FF5D86', 'stroke="#D93A66" stroke-width="5"')],
    ['santa', 'head', '산타 모자', `<path d="M14 74Q20 18 62 16Q84 20 90 56L80 58Q74 44 66 42Q78 56 82 74Z" fill="#E0382F" stroke="#B5261F" stroke-width="3" stroke-linejoin="round"/><rect x="6" y="70" width="84" height="20" rx="10" fill="#fff" stroke="#C9CEDD" stroke-width="3"/><circle cx="87" cy="60" r="11" fill="#fff" stroke="#C9CEDD" stroke-width="3"/>`],
    ['butterfly', 'free', '나비', `<g fill="#8F6BC9" stroke="#6B4FB3" stroke-width="3"><ellipse cx="27" cy="34" rx="22" ry="24"/><ellipse cx="73" cy="34" rx="22" ry="24"/></g><g fill="#F08BB4" stroke="#D8628F" stroke-width="3"><ellipse cx="32" cy="72" rx="16" ry="18"/><ellipse cx="68" cy="72" rx="16" ry="18"/></g><path d="M50 26V84" stroke="#3B3B4F" stroke-width="9" stroke-linecap="round"/><path d="M50 24Q46 10 36 8M50 24Q54 10 64 8" fill="none" stroke="#3B3B4F" stroke-width="4" stroke-linecap="round"/><circle cx="27" cy="32" r="8" fill="#FFD65A"/><circle cx="73" cy="32" r="8" fill="#FFD65A"/>`],
    ['bunny', 'head', '토끼 귀', `<g fill="#fff" stroke="#C9CEDD" stroke-width="4"><ellipse cx="28" cy="42" rx="14" ry="38" transform="rotate(-10 28 42)"/><ellipse cx="72" cy="42" rx="14" ry="38" transform="rotate(10 72 42)"/></g><g fill="#F7A8C4"><ellipse cx="28" cy="44" rx="7" ry="26" transform="rotate(-10 28 44)"/><ellipse cx="72" cy="44" rx="7" ry="26" transform="rotate(10 72 44)"/></g><path d="M10 88Q50 64 90 88" fill="none" stroke="#F08BB4" stroke-width="8" stroke-linecap="round"/>`],
    ['rainbow', 'free', '무지개', `<g fill="none" stroke-width="9"><path d="M8 74A42 42 0 0 1 92 74" stroke="#F2433A"/><path d="M17 74A33 33 0 0 1 83 74" stroke="#FFC93C"/><path d="M26 74A24 24 0 0 1 74 74" stroke="#57B35C"/><path d="M35 74A15 15 0 0 1 65 74" stroke="#2F9BD6"/></g><g fill="#fff" stroke="#C9CEDD" stroke-width="3"><ellipse cx="20" cy="78" rx="19" ry="12"/><ellipse cx="80" cy="78" rx="19" ry="12"/></g>`],
    ['hero', 'eyes', '영웅 가면', `<path fill-rule="evenodd" d="M4 34Q28 24 50 38Q72 24 96 34Q98 70 74 70Q58 70 50 58Q42 70 26 70Q2 70 4 34ZM16 48Q26 62 40 52Q30 40 16 48ZM84 48Q74 62 60 52Q70 40 84 48Z" fill="#2F66B5" stroke="#1F4783" stroke-width="4" stroke-linejoin="round"/>`],
    ['puppy', 'face', '강아지 코', `<ellipse cx="50" cy="36" rx="17" ry="12" fill="#3B3B4F"/><ellipse cx="44" cy="31" rx="5" ry="3" fill="#fff" opacity=".7"/><path d="M50 48V56M50 56Q40 66 30 58M50 56Q60 66 70 58" fill="none" stroke="#3B3B4F" stroke-width="4" stroke-linecap="round"/><path d="M42 62H58V76Q58 86 50 86Q42 86 42 76Z" fill="#FF7D9C" stroke="#E0457B" stroke-width="3"/>`],
    ['berry', 'free', '딸기', `<path d="M50 94Q10 66 14 38Q30 22 50 30Q70 22 86 38Q90 66 50 94Z" fill="#F2433A" stroke="#C42C25" stroke-width="4" stroke-linejoin="round"/><path d="M50 34L28 38L36 24L24 14L44 18L50 4L56 18L76 14L64 24L72 38Z" fill="#57B35C" stroke="#3E9447" stroke-width="3" stroke-linejoin="round"/><g fill="#FFE38A"><circle cx="34" cy="52" r="3.500"/><circle cx="52" cy="50" r="3.500"/><circle cx="68" cy="54" r="3.500"/><circle cx="42" cy="68" r="3.500"/><circle cx="60" cy="68" r="3.500"/></g>`],
    ['pearls', 'neck', '진주 목걸이', `<path d="M8 24Q50 92 92 24" fill="none" stroke="#C9CEDD" stroke-width="3"/><g fill="#fff" stroke="#B9A6DB" stroke-width="3"><circle cx="11" cy="28" r="7"/><circle cx="22" cy="42" r="8"/><circle cx="35" cy="53" r="8"/><circle cx="65" cy="53" r="8"/><circle cx="78" cy="42" r="8"/><circle cx="89" cy="28" r="7"/></g>${heart(50, 66, 17, '#F08BB4', 'stroke="#D8628F" stroke-width="3"')}`],
    ['antlers', 'head', '사슴 뿔', `<g fill="none" stroke="#8A5A36" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M36 82Q20 56 18 18M22 48L4 34M20 32L34 18"/><path d="M64 82Q80 56 82 18M78 48L96 34M80 32L66 18"/></g><path d="M22 88Q50 72 78 88" fill="none" stroke="#E0382F" stroke-width="8" stroke-linecap="round"/><circle cx="50" cy="80" r="8" fill="#FFC93C"/>`],
    ['blossom', 'free', '꽃', flower(50, 50, 28, '#F08BB4')],
    ['cap', 'head', '야구 모자', `<path d="M16 72Q14 26 52 26Q86 28 84 72Z" fill="#2F9BD6" stroke="#1C6FA0" stroke-width="4" stroke-linejoin="round"/><path d="M16 72Q50 58 98 76Q94 90 66 84Q40 78 16 82Z" fill="#1C6FA0"/><circle cx="51" cy="26" r="5" fill="#1C6FA0"/>${star(46, 50, 13, '#FFD65A')}`],
    ['moon', 'free', '달님', `<path d="M64 8A44 44 0 1 0 92 66A36 36 0 0 1 64 8Z" fill="#FFD65A" stroke="#E39A12" stroke-width="4" stroke-linejoin="round"/><circle cx="36" cy="50" r="4" fill="#3B3B4F"/><path d="M36 66Q44 74 54 68" fill="none" stroke="#3B3B4F" stroke-width="4" stroke-linecap="round"/>`],
    ['beard', 'face', '산타 수염', `<path d="M8 36Q30 30 50 44Q70 30 92 36Q98 66 78 80Q66 98 50 92Q34 98 22 80Q2 66 8 36Z" fill="#fff" stroke="#C9CEDD" stroke-width="4" stroke-linejoin="round"/><path d="M36 56Q50 70 64 56Z" fill="#E0574A"/>`],
    ['candy', 'free', '사탕', `<path d="M28 50L4 32V68ZM72 50L96 32V68Z" fill="#8FD16A" stroke="#57B35C" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="50" r="26" fill="#FF7D9C" stroke="#E0457B" stroke-width="4"/><path d="M50 28Q66 40 50 50Q34 60 50 72" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`],
    ['headphones', 'head', '헤드폰', `<path d="M14 78V60Q16 18 50 18Q84 18 86 60V78" fill="none" stroke="#3B3B4F" stroke-width="9"/><rect x="4" y="58" width="20" height="34" rx="9" fill="#8F6BC9" stroke="#6B4FB3" stroke-width="3"/><rect x="76" y="58" width="20" height="34" rx="9" fill="#8F6BC9" stroke="#6B4FB3" stroke-width="3"/>`, { y: 0.3, s: 0.8 }],
    ['snow', 'free', '눈송이', `<g fill="none" stroke="#5DB9EA" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M50 50V8M38 18L50 28L62 18" transform="rotate(${a} 50 50)"/>`).join('')}</g>`],
    ['ski', 'eyes', '스키 고글', `<path d="M0 50H100" stroke="#F2695C" stroke-width="12"/><path d="M8 34Q50 22 92 34Q98 70 72 70Q60 70 50 58Q40 70 28 70Q2 70 8 34Z" fill="#7FD0F2" fill-opacity=".85" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><path d="M20 42L32 58M34 38L42 50" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`],
    ['note', 'free', '음표', `<path d="M36 76V20L82 10V66" fill="none" stroke="#2F66B5" stroke-width="9" stroke-linejoin="round"/><path d="M36 32L82 22" stroke="#2F66B5" stroke-width="9"/><ellipse cx="25" cy="78" rx="15" ry="11" fill="#2F66B5"/><ellipse cx="71" cy="68" rx="15" ry="11" fill="#2F66B5"/>`],
    ['bell', 'neck', '방울', `<path d="M8 20Q50 48 92 20" fill="none" stroke="#E0382F" stroke-width="13" stroke-linecap="round"/><circle cx="50" cy="60" r="25" fill="#FFC93C" stroke="#E39A12" stroke-width="5"/><path d="M27 58H73" stroke="#E39A12" stroke-width="5"/><circle cx="50" cy="68" r="5" fill="#5B3A29"/><path d="M50 70V84" stroke="#5B3A29" stroke-width="4"/>`],
    ['bolt', 'free', '번개', `<path d="M60 4L16 56H44L34 96L84 38H54Z" fill="#FFD23F" stroke="#E8932B" stroke-width="5" stroke-linejoin="round"/>`],
    ['balloon', 'free', '풍선', `<path d="M50 70Q40 82 52 98" fill="none" stroke="#6B6F86" stroke-width="3"/><ellipse cx="50" cy="38" rx="29" ry="34" fill="#2F9BD6" stroke="#1C6FA0" stroke-width="4"/><path d="M50 70L43 79H57Z" fill="#1C6FA0"/><ellipse cx="39" cy="24" rx="6" ry="10" fill="#fff" opacity=".6"/>`],
    ['dino', 'head', '공룡 뿔', `<path d="M10 84Q12 46 50 42Q88 46 90 84Z" fill="#57B35C" stroke="#3E9447" stroke-width="4" stroke-linejoin="round"/><path d="M18 56L16 30L36 44ZM40 42L50 14L60 42ZM64 44L84 30L82 56Z" fill="#FFC93C" stroke="#E39A12" stroke-width="4" stroke-linejoin="round"/><circle cx="32" cy="68" r="6" fill="#8FD16A"/><circle cx="66" cy="64" r="7" fill="#8FD16A"/>`],
    // 셋째 묶음
    ['catears', 'head', '고양이 귀', `<path d="M10 74L16 22L46 52ZM90 74L84 22L54 52Z" fill="#F2A24A" stroke="#C97A22" stroke-width="4" stroke-linejoin="round"/><path d="M19 58L21 36L34 50ZM81 58L79 36L66 50Z" fill="#F7A8C4"/><path d="M8 84Q50 52 92 84" fill="none" stroke="#C97A22" stroke-width="8" stroke-linecap="round"/>`],
    ['icecream', 'free', '아이스크림', `<path d="M28 52L50 97L72 52Z" fill="#E9B26A" stroke="#B97F38" stroke-width="4" stroke-linejoin="round"/><path d="M38 56L58 80M62 56L42 80" stroke="#B97F38" stroke-width="3"/><circle cx="36" cy="42" r="19" fill="#F9A9C3"/><circle cx="64" cy="42" r="19" fill="#FFF0B8"/><circle cx="50" cy="26" r="19" fill="#A8E0C8"/><circle cx="50" cy="7" r="6" fill="#F2433A"/>`],
    ['flowerspecs', 'eyes', '꽃 안경', `${[26, 74].map((x) => `<g fill="#8F6BC9">${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="${(x + 17 * Math.sin(a * Math.PI / 180)).toFixed(1)}" cy="${(50 - 17 * Math.cos(a * Math.PI / 180)).toFixed(1)}" r="8"/>`).join('')}</g><circle cx="${x}" cy="50" r="16" fill="#fff" fill-opacity=".75"/>`).join('')}<path d="M46 48H54" stroke="#6B4FB3" stroke-width="6" stroke-linecap="round"/>`],
    ['chick', 'free', '병아리', `<circle cx="50" cy="54" r="38" fill="#FFD94F" stroke="#E3A81E" stroke-width="4"/><path d="M50 16Q42 8 46 2M50 16Q56 8 60 6" fill="none" stroke="#E3A81E" stroke-width="5" stroke-linecap="round"/><circle cx="35" cy="48" r="5" fill="#34374F"/><circle cx="65" cy="48" r="5" fill="#34374F"/><path d="M40 58H60L50 70Z" fill="#F2842E" stroke="#F2842E" stroke-width="3" stroke-linejoin="round"/><circle cx="25" cy="60" r="6" fill="#FFAE8A"/><circle cx="75" cy="60" r="6" fill="#FFAE8A"/>`],
    ['car', 'free', '자동차', `<path d="M6 70V52Q8 46 22 44L32 26H66L80 44Q94 46 94 56V70Z" fill="#F2433A" stroke="#B72E27" stroke-width="4" stroke-linejoin="round"/><path d="M31 44L38 32H48V44ZM53 44V32H63L71 44Z" fill="#CBEBFA"/><circle cx="28" cy="72" r="12" fill="#34374F"/><circle cx="72" cy="72" r="12" fill="#34374F"/><circle cx="28" cy="72" r="5" fill="#fff"/><circle cx="72" cy="72" r="5" fill="#fff"/><circle cx="88" cy="56" r="4" fill="#FFD65A"/>`],
    ['ladybug', 'free', '무당벌레', `<circle cx="50" cy="24" r="17" fill="#34374F"/><path d="M42 12L34 3M58 12L66 3" stroke="#34374F" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="58" r="36" fill="#F2433A" stroke="#34374F" stroke-width="4"/><path d="M50 22V94" stroke="#34374F" stroke-width="4"/><g fill="#34374F"><circle cx="32" cy="46" r="7"/><circle cx="68" cy="46" r="7"/><circle cx="30" cy="70" r="7"/><circle cx="70" cy="70" r="7"/></g><circle cx="43" cy="19" r="4" fill="#fff"/><circle cx="57" cy="19" r="4" fill="#fff"/>`],
    ['rocket', 'free', '로켓', `<path d="M36 78L50 99L64 78Z" fill="#FFB02E"/><path d="M30 52L12 74L32 76ZM70 52L88 74L68 76Z" fill="#F2433A" stroke="#B72E27" stroke-width="3" stroke-linejoin="round"/><path d="M50 3Q78 32 68 80H32Q22 32 50 3Z" fill="#F4F6FB" stroke="#9AA3BD" stroke-width="4" stroke-linejoin="round"/><path d="M50 3Q63 16 67 32H33Q37 16 50 3Z" fill="#F2433A"/><circle cx="50" cy="49" r="11" fill="#7FD0F2" stroke="#2F66B5" stroke-width="4"/>`],
    ['tulip', 'free', '튤립', `<path d="M50 50V96" stroke="#3E9447" stroke-width="7" stroke-linecap="round"/><path d="M50 92Q20 88 18 58Q44 62 50 92ZM50 92Q80 88 82 58Q56 62 50 92Z" fill="#57B35C"/><path d="M24 12L38 24L50 6L62 24L76 12Q84 56 50 56Q16 56 24 12Z" fill="#F2695C" stroke="#C9402F" stroke-width="4" stroke-linejoin="round"/>`],
    ['tiara', 'head', '공주 왕관', `<path d="M8 84Q50 62 92 84L86 56L72 66L64 36L54 56L50 22L46 56L36 36L28 66L14 56Z" fill="#E6E0F8" stroke="#A592D6" stroke-width="4" stroke-linejoin="round"/>${heart(50, 62, 9, '#FF5D86')}<circle cx="50" cy="20" r="6" fill="#7FD0F2"/><circle cx="36" cy="34" r="5" fill="#F08BB4"/><circle cx="64" cy="34" r="5" fill="#F08BB4"/>`],
    ['cake', 'free', '케이크', `<path d="M50 20V38" stroke="#2F9BD6" stroke-width="7"/><path d="M50 3Q60 14 50 20Q40 14 50 3Z" fill="#FFB02E"/><rect x="12" y="44" width="76" height="46" rx="8" fill="#F6D7A7" stroke="#C99550" stroke-width="4"/><path d="M12 46Q12 36 22 36H78Q88 36 88 46V56Q80 68 72 56Q64 68 56 56Q48 68 40 56Q32 68 24 56Q16 66 12 56Z" fill="#F9A9C3" stroke="#E07BA0" stroke-width="3"/><circle cx="28" cy="78" r="5" fill="#F2433A"/><circle cx="50" cy="78" r="5" fill="#F2433A"/><circle cx="72" cy="78" r="5" fill="#F2433A"/>`],
    ['fish', 'free', '물고기', `<path d="M68 50L96 26V74Z" fill="#F2842E" stroke="#C9631A" stroke-width="4" stroke-linejoin="round"/><ellipse cx="42" cy="50" rx="37" ry="27" fill="#FFA63F" stroke="#C9631A" stroke-width="4"/><path d="M42 26Q54 50 42 74M58 31Q68 50 58 69" fill="none" stroke="#fff" stroke-width="6"/><circle cx="24" cy="44" r="6" fill="#fff"/><circle cx="23" cy="44" r="3.500" fill="#34374F"/>`],
    ['pig', 'face', '돼지 코', `<ellipse cx="50" cy="42" rx="25" ry="18" fill="#F9A9C3" stroke="#E07BA0" stroke-width="4"/><ellipse cx="41" cy="42" rx="4.500" ry="7" fill="#C9557F"/><ellipse cx="59" cy="42" rx="4.500" ry="7" fill="#C9557F"/>`, { y: 0.67, s: 0.36 }],
    ['sun', 'free', '해님', `<g stroke="#FFA62B" stroke-width="8" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M50 14V5" transform="rotate(${a} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="29" fill="#FFD23F" stroke="#FFA62B" stroke-width="4"/><circle cx="40" cy="46" r="4" fill="#34374F"/><circle cx="60" cy="46" r="4" fill="#34374F"/><path d="M39 57Q50 68 61 57" fill="none" stroke="#34374F" stroke-width="4" stroke-linecap="round"/>`],
    ['panda', 'free', '판다', `<circle cx="20" cy="24" r="15" fill="#34374F"/><circle cx="80" cy="24" r="15" fill="#34374F"/><circle cx="50" cy="54" r="40" fill="#fff" stroke="#C9CEDD" stroke-width="4"/><ellipse cx="33" cy="50" rx="11" ry="13" fill="#34374F" transform="rotate(25 33 50)"/><ellipse cx="67" cy="50" rx="11" ry="13" fill="#34374F" transform="rotate(-25 67 50)"/><circle cx="35" cy="48" r="4" fill="#fff"/><circle cx="65" cy="48" r="4" fill="#fff"/><ellipse cx="50" cy="65" rx="7" ry="5" fill="#34374F"/><path d="M42 74Q50 82 58 74" fill="none" stroke="#34374F" stroke-width="4" stroke-linecap="round"/>`],
    ['lei', 'neck', '꽃 목걸이', `${[[8, 22, '#F08BB4'], [22, 42, '#FFA62B'], [40, 55, '#F2695C'], [60, 55, '#8F6BC9'], [78, 42, '#2F9BD6'], [92, 22, '#F08BB4']].map(([x, y, c]) => flower(x, y, 10, c)).join('')}`, { s: 0.42 }],
    ['pirate', 'head', '해적 모자', `<path d="M4 76Q14 28 50 24Q86 28 96 76Q50 58 4 76Z" fill="#34374F" stroke="#FFC93C" stroke-width="4" stroke-linejoin="round"/><path d="M36 58L64 40M36 40L64 58" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="45" r="11" fill="#fff"/><circle cx="46" cy="44" r="3" fill="#34374F"/><circle cx="54" cy="44" r="3" fill="#34374F"/>`],
    ['donut', 'free', '도넛', `<circle cx="50" cy="50" r="42" fill="#E0A458" stroke="#B97F38" stroke-width="4"/><path fill-rule="evenodd" d="M50 14Q82 14 85 46Q88 60 78 66Q74 82 58 80Q46 90 34 80Q18 76 18 62Q10 50 18 38Q24 14 50 14ZM50 36A14 14 0 1 0 50 64A14 14 0 1 0 50 36Z" fill="#F58FB5"/><circle cx="50" cy="50" r="14" fill="#fff" stroke="#B97F38" stroke-width="4"/><g stroke-width="5" stroke-linecap="round"><path d="M30 30L36 34M70 58L76 54" stroke="#FFD65A"/><path d="M62 24L68 28M28 62L32 68" stroke="#7FD0F2"/><path d="M50 74H56M24 46V52M74 38V44" stroke="#fff"/></g>`],
    ['frog', 'free', '개구리', `<circle cx="27" cy="26" r="17" fill="#6CC24A" stroke="#3E9447" stroke-width="4"/><circle cx="73" cy="26" r="17" fill="#6CC24A" stroke="#3E9447" stroke-width="4"/><ellipse cx="50" cy="58" rx="44" ry="34" fill="#6CC24A" stroke="#3E9447" stroke-width="4"/><circle cx="27" cy="26" r="9" fill="#fff"/><circle cx="73" cy="26" r="9" fill="#fff"/><circle cx="28" cy="27" r="5" fill="#34374F"/><circle cx="72" cy="27" r="5" fill="#34374F"/><path d="M24 62Q50 88 76 62" fill="none" stroke="#2C6E34" stroke-width="5" stroke-linecap="round"/><circle cx="18" cy="60" r="6" fill="#F7A8A0"/><circle cx="82" cy="60" r="6" fill="#F7A8A0"/>`],
    ['goggles', 'eyes', '물안경', `<path d="M0 50H100" stroke="#34374F" stroke-width="7"/><g fill="#7FD0F2" fill-opacity=".6" stroke="#2F66B5" stroke-width="7"><ellipse cx="27" cy="50" rx="20" ry="16"/><ellipse cx="73" cy="50" rx="20" ry="16"/></g><path d="M18 46L26 40M64 46L72 40" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`],
    ['tree', 'free', '크리스마스 나무', `<rect x="42" y="80" width="16" height="17" fill="#8A5A36"/><path d="M50 14L74 42H64L82 64H70L90 86H10L30 64H18L36 42H26Z" fill="#3FA052" stroke="#2C6E34" stroke-width="4" stroke-linejoin="round"/>${star(50, 13, 12, '#FFD23F', 'stroke="#E39A12" stroke-width="2"')}<circle cx="42" cy="48" r="5" fill="#F2433A"/><circle cx="60" cy="58" r="5" fill="#FFD65A"/><circle cx="34" cy="74" r="5" fill="#7FD0F2"/><circle cx="66" cy="76" r="5" fill="#F2433A"/><circle cx="49" cy="70" r="5" fill="#F08BB4"/>`],
    ['bearears', 'head', '곰 귀', `<g fill="#A8713F" stroke="#7A4E28" stroke-width="4"><circle cx="20" cy="50" r="19"/><circle cx="80" cy="50" r="19"/></g><circle cx="20" cy="51" r="10" fill="#F0C79A"/><circle cx="80" cy="51" r="10" fill="#F0C79A"/><path d="M8 84Q50 48 92 84" fill="none" stroke="#7A4E28" stroke-width="8" stroke-linecap="round"/>`],
    ['whale', 'free', '고래', `<path d="M44 24V14M44 14Q34 2 26 12M44 14Q54 2 62 12" fill="none" stroke="#7FD0F2" stroke-width="6" stroke-linecap="round"/><path d="M6 58Q8 28 44 28Q72 28 78 56Q86 52 82 36Q90 42 97 34Q98 58 86 68Q76 90 44 90Q8 90 6 58Z" fill="#3E8FD0" stroke="#23649C" stroke-width="4" stroke-linejoin="round"/><path d="M8 66Q32 76 66 68Q62 86 42 87Q14 86 8 66Z" fill="#DDF1FB"/><circle cx="24" cy="54" r="5" fill="#fff"/><circle cx="23" cy="54" r="3" fill="#34374F"/>`],
    ['gem', 'free', '보석', `<path d="M26 16H74L94 40L50 92L6 40Z" fill="#6FD3EE" stroke="#2C93B8" stroke-width="4" stroke-linejoin="round"/><path d="M26 16L36 40L50 16L64 40L74 16M6 40H94M36 40L50 92L64 40" fill="none" stroke="#2C93B8" stroke-width="3" stroke-linejoin="round"/><path d="M16 36L26 24" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`],
    ['watermelon', 'free', '수박', `<path d="M4 34H96Q92 84 50 86Q8 84 4 34Z" fill="#3FA052" stroke="#2C6E34" stroke-width="4" stroke-linejoin="round"/><path d="M12 34H88Q82 74 50 76Q18 74 12 34Z" fill="#fff"/><path d="M17 34H83Q78 69 50 70Q22 69 17 34Z" fill="#F2554C"/><g fill="#34374F"><ellipse cx="34" cy="46" rx="3" ry="5"/><ellipse cx="50" cy="44" rx="3" ry="5"/><ellipse cx="66" cy="46" rx="3" ry="5"/><ellipse cx="42" cy="59" rx="3" ry="5"/><ellipse cx="58" cy="59" rx="3" ry="5"/></g>`],
    ['starneck', 'neck', '별 목걸이', `<path d="M8 20Q50 84 92 20" fill="none" stroke="#E39A12" stroke-width="5" stroke-linecap="round"/>${star(50, 64, 24, '#FFD23F', 'stroke="#E39A12" stroke-width="4"')}`],
    ['plane', 'free', '비행기', `<path d="M40 44L26 10H40L64 44ZM40 58L26 92H40L64 58Z" fill="#2F9BD6" stroke="#1C6FA0" stroke-width="4" stroke-linejoin="round"/><path d="M12 46L4 24H16L28 44Z" fill="#F2433A" stroke="#B72E27" stroke-width="3" stroke-linejoin="round"/><path d="M8 50Q10 40 30 40H78Q96 42 96 51Q96 60 78 62H30Q10 62 8 50Z" fill="#F4F6FB" stroke="#9AA3BD" stroke-width="4"/><g fill="#7FD0F2"><circle cx="40" cy="50" r="4"/><circle cx="53" cy="50" r="4"/><circle cx="66" cy="50" r="4"/><path d="M78 44Q88 45 90 51H78Z"/></g>`],
    ['straw', 'head', '밀짚모자', `<path d="M24 74Q22 26 50 26Q78 26 76 74Z" fill="#F3CF7A" stroke="#C99A3C" stroke-width="4"/><path d="M23 60Q50 70 77 60V76H23Z" fill="#F2433A"/><ellipse cx="50" cy="80" rx="48" ry="12" fill="#F3CF7A" stroke="#C99A3C" stroke-width="4"/>${flower(70, 64, 8, '#fff')}`],
    ['bee', 'free', '꿀벌', `<g fill="#DDF1FB" stroke="#8DB9D0" stroke-width="3"><ellipse cx="42" cy="26" rx="14" ry="21" transform="rotate(-18 42 26)"/><ellipse cx="66" cy="26" rx="14" ry="21" transform="rotate(18 66 26)"/></g><ellipse cx="52" cy="60" rx="38" ry="27" fill="#FFD23F" stroke="#34374F" stroke-width="4"/><path d="M48 34V86M64 36V84" stroke="#34374F" stroke-width="9"/><path d="M90 60L99 60" stroke="#34374F" stroke-width="5" stroke-linecap="round"/><circle cx="28" cy="54" r="4.500" fill="#34374F"/><path d="M22 66Q28 72 35 67" fill="none" stroke="#34374F" stroke-width="4" stroke-linecap="round"/>`],
    ['tiger', 'face', '호랑이 수염', `<g fill="none" stroke="#34374F" stroke-width="6" stroke-linecap="round"><path d="M4 28L22 34M2 44H20M4 60L22 54M96 28L78 34M98 44H80M96 60L78 54"/></g><path d="M50 46L40 34H60Z" fill="#F2695C" stroke="#F2695C" stroke-width="5" stroke-linejoin="round"/><path d="M50 48V56M50 56Q40 66 32 58M50 56Q60 66 68 58" fill="none" stroke="#34374F" stroke-width="4" stroke-linecap="round"/><path d="M40 62L44 72L47 63ZM60 62L56 72L53 63Z" fill="#fff" stroke="#34374F" stroke-width="2" stroke-linejoin="round"/>`],
    ['snowman', 'free', '눈사람', `<circle cx="50" cy="70" r="27" fill="#fff" stroke="#A9BBD6" stroke-width="4"/><circle cx="50" cy="36" r="20" fill="#fff" stroke="#A9BBD6" stroke-width="4"/><path d="M32 20H68M38 20V4H62V20Z" fill="#34374F" stroke="#34374F" stroke-width="5" stroke-linejoin="round"/><path d="M33 50Q50 60 67 50" fill="none" stroke="#F2433A" stroke-width="8" stroke-linecap="round"/><circle cx="43" cy="33" r="3" fill="#34374F"/><circle cx="57" cy="33" r="3" fill="#34374F"/><path d="M49 37L64 41L49 43Z" fill="#F2842E"/><circle cx="50" cy="70" r="3.500" fill="#34374F"/><circle cx="50" cy="82" r="3.500" fill="#34374F"/>`],
    ['octopus', 'free', '문어', `<g fill="none" stroke="#E0567F" stroke-width="12" stroke-linecap="round"><path d="M26 58Q22 80 8 82M40 64Q40 86 28 94M60 64Q60 86 72 94M74 58Q78 80 92 82"/></g><path d="M18 46Q18 8 50 8Q82 8 82 46Q82 70 50 70Q18 70 18 46Z" fill="#F2769B" stroke="#E0567F" stroke-width="4"/><circle cx="38" cy="42" r="8" fill="#fff"/><circle cx="62" cy="42" r="8" fill="#fff"/><circle cx="39" cy="43" r="4" fill="#34374F"/><circle cx="61" cy="43" r="4" fill="#34374F"/><circle cx="50" cy="57" r="5" fill="#A83259"/>`],
    ['clover', 'free', '네잎클로버', `<path d="M50 50Q54 78 68 96" fill="none" stroke="#3E9447" stroke-width="6" stroke-linecap="round"/>${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a} 50 48)">${heart(50, 26, 19, '#57B35C', 'stroke="#3E9447" stroke-width="3"')}</g>`).join('')}`],
    ['hairband', 'head', '리본 머리띠', `<path d="M6 86Q50 38 94 86" fill="none" stroke="#2F9BD6" stroke-width="10" stroke-linecap="round"/><path d="M68 48L42 28Q38 48 46 66ZM68 48L92 24Q100 44 92 64Z" fill="#7FD0F2" stroke="#2F9BD6" stroke-width="4" stroke-linejoin="round"/><circle cx="68" cy="48" r="8" fill="#2F9BD6"/>`],
    ['train', 'free', '기차', `<path d="M20 30V12H36V30" fill="#34374F"/><circle cx="46" cy="8" r="6" fill="#C9CEDD"/><path d="M10 30H54V18H92V74H10Z" fill="#2F9BD6" stroke="#1C6FA0" stroke-width="4" stroke-linejoin="round"/><rect x="62" y="28" width="22" height="20" rx="3" fill="#FFF0B8"/><path d="M10 56H92" stroke="#FFD23F" stroke-width="7"/><g fill="#F2433A" stroke="#34374F" stroke-width="4"><circle cx="26" cy="80" r="12"/><circle cx="52" cy="80" r="12"/><circle cx="78" cy="80" r="12"/></g>`],
    ['ball', 'free', '축구공', `<circle cx="50" cy="50" r="43" fill="#fff" stroke="#34374F" stroke-width="4"/><path d="M50 32L67 45L61 65H39L33 45Z" fill="#34374F"/><path d="M50 32V9M67 45L90 38M61 65L75 84M39 65L25 84M33 45L10 38" stroke="#34374F" stroke-width="4"/><path d="M38 10L50 17L62 10ZM91 38L84 50L92 62ZM9 38L16 50L8 62ZM76 84L63 82L58 92ZM24 84L37 82L42 92Z" fill="#34374F"/>`],
    ['umbrella', 'free', '우산', `<path d="M50 48V84Q50 95 60 95Q70 95 70 85" fill="none" stroke="#8A5A36" stroke-width="6" stroke-linecap="round"/><path d="M50 4V14" stroke="#8A5A36" stroke-width="5" stroke-linecap="round"/><path d="M5 54Q8 12 50 12Q92 12 95 54Q84 44 73 54Q62 44 50 54Q38 44 27 54Q16 44 5 54Z" fill="#FFC93C" stroke="#E39A12" stroke-width="4" stroke-linejoin="round"/><path d="M27 54Q30 24 50 12Q70 24 73 54Q62 44 50 54Q38 44 27 54Z" fill="#F2695C"/>`],
    ['present', 'free', '선물 상자', `<path d="M50 30Q22 28 26 12Q38 2 50 30Q62 2 74 12Q78 28 50 30Z" fill="#FFD23F" stroke="#E39A12" stroke-width="4" stroke-linejoin="round"/><rect x="14" y="46" width="72" height="48" rx="5" fill="#57B35C" stroke="#3E9447" stroke-width="4"/><rect x="8" y="30" width="84" height="20" rx="5" fill="#6CC96F" stroke="#3E9447" stroke-width="4"/><path d="M50 30V94" stroke="#FFD23F" stroke-width="12"/>`],
    ['paw', 'free', '발자국', `<g fill="#A8713F"><ellipse cx="50" cy="68" rx="26" ry="22"/><ellipse cx="16" cy="44" rx="10" ry="14" transform="rotate(-20 16 44)"/><ellipse cx="38" cy="24" rx="11" ry="15"/><ellipse cx="62" cy="24" rx="11" ry="15"/><ellipse cx="84" cy="44" rx="10" ry="14" transform="rotate(20 84 44)"/></g>`],
  ].map(([id, spot, name, art, at]) => ({ id, spot, name, art, at }));
  const FREE = ['crown', 'starspecs', 'cat', 'star', 'heart', 'santa', 'catears', 'icecream', 'flowerspecs', 'chick', 'car', 'ladybug', 'rocket', 'tulip']; // 처음부터 있는 것
  const MAX = 15; // 한 얼굴에 붙일 수 있는 수
  const byId = (id) => ITEMS.find((x) => x.id === id);
  const pic = (id) => `<svg viewBox="0 0 100 100" aria-hidden="true">${byId(id).art}</svg>`;

  // 기록: got 모은 것 · set 붙인 것들 [{id, x, y, s}], 뒤에 있을수록 위에 보인다
  // on · at 은 자리마다 하나씩만 쓰던 예전 판의 기록. 처음 한 번 set 으로 옮기고 지우지는 않는다
  const of = (kid) => {
    S.data.deco ??= {};
    const d = S.data.deco[kid] ??= { got: [] };
    if (!d.set) {
      d.set = ['neck', 'face', 'eyes', 'head'].filter((s) => byId(d.on?.[s])).map((s) => ({ id: d.on[s], ...SPOT[s], ...d.at?.[s] }));
    }
    FREE.forEach((x) => { if (!d.got.includes(x)) d.got.push(x); }); // 나중에 늘린 것도 쓰던 기기에 들어온다
    return d;
  };
  // 아무 데나 붙이는 것은 겹치지 않게 얼굴 둘레를 돌아가며 놓는다
  const RING = [[0.2, 0.62], [0.8, 0.62], [0.16, 0.36], [0.84, 0.36], [0.5, 0.3], [0.32, 0.8], [0.68, 0.8], [0.32, 0.16], [0.68, 0.16], [0.5, 0.98]];
  // 붙이기. 쓰는 것(모자 · 안경 …)은 다시 누르면 떼고, free 는 누를 때마다 하나 더. 꽉 찼으면 null
  const put = (kid, id) => {
    const { set } = of(kid), it = byId(id), had = set.findIndex((x) => x.id === id);
    if (it.spot !== 'free' && had >= 0) { set.splice(had, 1); S.save(); return false; }
    if (set.length >= MAX) return null;
    const [x, y] = RING.find(([a, b]) => !set.some((q) => Math.hypot(q.x - a, q.y - b) < 0.1)) || RING[set.length % RING.length];
    set.push({ id, ...(it.spot === 'free' ? { x, y, s: 0.2 } : SPOT[it.spot]), ...it.at }); S.save();
    return true;
  };
  const give = (kid) => { // 다음 스티커 하나. 다 모았으면 null
    const d = of(kid), next = ITEMS.find((x) => !d.got.includes(x.id));
    if (!next) return null;
    d.got.push(next.id); S.save();
    return next;
  };
  const layer = (kid) => `<div class="deco">${of(kid).set.map((p, i) => (byId(p.id) ? `<span data-i="${i}" style="--x:${p.x};--y:${p.y};--s:${p.s}">${pic(p.id)}</span>` : '')).join('')}</div>`;

  // ── 꾸미기 방 ──
  const room = () => {
    const P = window.Play, V = window.Voice, A = window.Art, { $, $$, me, go, bar, setKid, kidNow } = P.kit;
    const app = document.getElementById('app');
    app.className = 'dress';
    app.innerHTML = `${bar('꾸미기 방', P.town)}<main><section class="mirror"></section>
      <section class="closet"><div class="row"><button class="big lite" data-a="small" aria-label="작게">－</button><button class="big lite" data-a="large" aria-label="크게">＋</button><button class="big lite" data-a="off">떼기</button><button class="big lite" data-a="clear">다 떼기</button>${me.who === 'both' ? '<button class="big go" data-a="swap">바꾸기</button>' : ''}<b class="count" aria-label="붙인 스티커 수"></b></div><div class="tray-s"></div></section></main>`;
    setKid(); P.kit.wireBack(P.town);
    let last = -1; // 고른 스티커가 set 에서 몇 번째인지
    const id = () => kidNow().id, set = () => of(id()).set;
    const mark = () => {
      $$('.mirror .deco span').forEach((x) => x.classList.toggle('sel', +x.dataset.i === last));
      $$('[data-a=small],[data-a=large],[data-a=off]').forEach((x) => { x.disabled = last < 0; });
      $('[data-a=clear]').disabled = !set().length;
      $('.count').textContent = `${set().length} / ${MAX}`;
    };
    const draw = (mood) => {
      const b = A.buddy(kidNow()), d = of(id());
      $('.mirror').replaceChildren(b);
      if (mood) b.mood('happy', 1200);
      $('.tray-s').innerHTML = [...ITEMS.filter((x) => d.got.includes(x.id)), ...ITEMS.filter((x) => !d.got.includes(x.id))].map((x) => (d.got.includes(x.id)
        ? `<button class="stk" data-s="${x.id}" aria-pressed="${d.set.some((q) => q.id === x.id)}" aria-label="${x.name}">${pic(x.id)}</button>`
        : '<span class="stk lock" aria-label="아직 못 모은 스티커">?</span>')).join('');
      mark();
    };
    const move = (i, p) => {
      const lim = (v, a, z) => Math.min(z, Math.max(a, v)), q = Object.assign(set()[i], { x: lim(p.x, 0.05, 0.95), y: lim(p.y, 0, 1.25), s: lim(p.s, 0.1, 0.95) });
      const el = $(`.mirror [data-i="${i}"]`); for (const k of ['x', 'y', 's']) el.style.setProperty(`--${k}`, q[k]);
    };
    // 여러 개가 겹쳐 있어도 손가락에 가장 가까운 것을 잡는다
    const mirror = $('.mirror'); let from = null;
    mirror.addEventListener('pointerdown', (e) => {
      if (from) return;
      const near = $$('.mirror .deco span').map((el) => { const r = el.getBoundingClientRect(); return { el, d: Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) / Math.max(24, r.width / 2) }; }).filter((x) => x.d < 1.2).sort((a, b) => a.d - b.d)[0];
      if (!near) { last = -1; mark(); return; }
      e.preventDefault(); mirror.setPointerCapture(e.pointerId); last = +near.el.dataset.i; from = { id: e.pointerId, x: e.clientX, y: e.clientY, p: { ...set()[last] } }; mark();
    });
    mirror.addEventListener('pointermove', (e) => { if (from?.id !== e.pointerId) return; const w = $('.mirror .buddy').offsetWidth; move(last, { ...from.p, x: from.p.x + (e.clientX - from.x) / w, y: from.p.y + (e.clientY - from.y) / w }); });
    const end = (e) => { if (from?.id === e.pointerId) { from = null; S.save(); } };
    mirror.addEventListener('pointerup', end); mirror.addEventListener('pointercancel', end);
    $('.closet').addEventListener('click', (e) => {
      const s = e.target.closest('[data-s]')?.dataset.s, a = e.target.closest('[data-a]')?.dataset.a;
      if (from) return;
      if (s) {
        const did = put(id(), s), y = $('.tray-s').scrollTop;
        if (did === null) { V.fx.soft(); const c = $('.count'); c.classList.remove('full'); void c.offsetWidth; c.classList.add('full'); return; }
        last = did ? set().length - 1 : -1;
        if (did) V.fx.yay(); else V.fx.soft();
        draw(did); $('.tray-s').scrollTop = y;
      } else if (a === 'swap') { me.turn++; go(room); } else if (a === 'clear') { of(id()).set = []; last = -1; S.save(); V.fx.soft(); draw(); } else if (a && last >= 0) {
        if (a === 'off') { const y = $('.tray-s').scrollTop; set().splice(last, 1); last = -1; S.save(); V.fx.soft(); draw(); $('.tray-s').scrollTop = y; return; }
        const p = set()[last]; move(last, { ...p, s: p.s * (a === 'large' ? 1.15 : 1 / 1.15) }); S.save(); V.fx.pop();
      }
    });
    draw();
  };

  window.Deco = { ITEMS, FREE, MAX, of, put, give, pic, layer, room };
})();
