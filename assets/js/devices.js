/* Векторные «рендеры» устройств — заглушки до фотосъёмки товаров.
   Каждый вызов даёт уникальные id градиентов, поэтому их можно ставить на страницу сколько угодно раз. */
(function () {
  let uid = 0;
  const MONO = "'Onest',system-ui,sans-serif";

  function shade(hex, p) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const t = p < 0 ? 0 : 255, k = Math.abs(p) / 100;
    r = Math.round((t - r) * k + r); g = Math.round((t - g) * k + g); b = Math.round((t - b) * k + b);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  const shadow = (u, cx, cy, rx, ry) =>
    `<radialGradient id="sh${u}"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>` +
    `</defs><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#sh${u})"/>`;

  /* ---------- Портативная рация ---------- */
  function radio(o = {}) {
    const u = ++uid, c = o.color || '#2B2E34', sc = o.scol || '#FF8A3D', scr = o.screen || 'CH 01';
    const keys = o.keys !== false, led = o.led || '#FF5A1F', brand = o.brand || '';
    const gH = keys ? 98 : 136, by = 138 + gH + 14, sy = by + 12;
    let ribs = '', knurl = '', kp = '';
    for (let i = 0; i < 6; i++) ribs += `<rect x="50" y="${30 + i * 15}" width="28" height="2" fill="#000" opacity=".4"/>`;
    for (let i = 0; i < 7; i++) knurl += `<rect x="${121.5 + i * 4}" y="55" width="1.6" height="66" fill="#000" opacity=".45"/>`;
    if (keys) for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) {
      const x = 48 + k * 36, y = sy + 62 + r * 21;
      kp += `<rect x="${x}" y="${y}" width="32" height="16" rx="5" fill="${shade(c, -38)}"/><rect x="${x}" y="${y}" width="32" height="5" rx="2.5" fill="#fff" opacity=".07"/>`;
    }
    let bars = '';
    for (let i = 0; i < 4; i++) bars += `<rect x="${58 + i * 5}" y="${sy + 30 - i * 4}" width="3" height="${6 + i * 4}" rx="1" fill="${sc}" opacity="${i < 3 ? .9 : .3}"/>`;
    return `<svg viewBox="0 0 200 420" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>
<linearGradient id="rb${u}" x1="0" x2="1"><stop offset="0" stop-color="${shade(c, -30)}"/><stop offset=".1" stop-color="${shade(c, 26)}"/><stop offset=".32" stop-color="${c}"/><stop offset=".86" stop-color="${shade(c, -32)}"/><stop offset="1" stop-color="${shade(c, -60)}"/></linearGradient>
<linearGradient id="rv${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".22" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
<linearGradient id="ra${u}" x1="0" x2="1"><stop offset="0" stop-color="#34373D"/><stop offset=".3" stop-color="#191B1E"/><stop offset="1" stop-color="#060607"/></linearGradient>
<linearGradient id="rs${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(sc, -78)}"/><stop offset="1" stop-color="${shade(sc, -88)}"/></linearGradient>
<pattern id="rg${u}" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.55" fill="#000" fill-opacity=".8"/><circle cx="3" cy="3" r=".6" fill="#fff" fill-opacity=".07"/></pattern>
${shadow(u, 100, 404, 86, 11)}
<rect x="50" y="6" width="28" height="124" rx="13" fill="url(#ra${u})"/>${ribs}
<rect x="54" y="10" width="5" height="112" rx="2.5" fill="#fff" opacity=".09"/>
<rect x="118" y="50" width="32" height="76" rx="9" fill="url(#ra${u})"/>${knurl}
<rect x="118" y="50" width="32" height="8" rx="4" fill="#fff" opacity=".12"/>
<rect x="88" y="96" width="20" height="24" rx="5" fill="#121315"/>
<circle cx="98" cy="106" r="9" fill="${led}" opacity=".22"/><circle cx="98" cy="106" r="4" fill="${led}"/>
<rect x="17" y="176" width="16" height="88" rx="7" fill="url(#ra${u})"/>
<rect x="19" y="274" width="12" height="30" rx="5" fill="url(#ra${u})"/>
<rect x="28" y="116" width="144" height="286" rx="32" fill="url(#rb${u})"/>
<rect x="28" y="116" width="144" height="286" rx="32" fill="url(#rv${u})"/>
<rect x="29.5" y="117.5" width="141" height="283" rx="30.5" fill="none" stroke="#fff" stroke-opacity=".1"/>
<rect x="44" y="136" width="112" height="${gH + 4}" rx="20" fill="#0A0B0C"/>
<rect x="50" y="142" width="100" height="${gH - 8}" rx="15" fill="url(#rg${u})"/>
<text x="100" y="${by + 3}" text-anchor="middle" font-family="Onest,sans-serif" font-weight="700" font-size="9" letter-spacing="2.4" fill="#fff" fill-opacity=".42">${brand}</text>
<rect x="44" y="${sy}" width="112" height="48" rx="10" fill="#050607"/>
<rect x="50" y="${sy + 6}" width="100" height="36" rx="6" fill="url(#rs${u})"/>
<rect x="50" y="${sy + 6}" width="100" height="36" rx="6" fill="${sc}" opacity=".06"/>
${bars}
<text x="144" y="${sy + 31}" text-anchor="end" font-family="${MONO}" font-weight="700" font-size="${scr.length > 6 ? 14 : 17}" fill="${sc}">${scr}</text>
${kp}
</svg>`;
  }

  /* ---------- Автомобильная рация ---------- */
  function car(o = {}) {
    const u = ++uid, sc = o.scol || '#FF8A3D', scr = o.screen || 'CH 12', c = o.color || '#2A2D32';
    let fins = '', btn = '', dash = '';
    for (let i = 0; i < 22; i++) fins += `<rect x="${46 + i * 14}" y="28" width="6" height="16" rx="2" fill="#0A0B0C"/>`;
    for (let i = 0; i < 4; i++) btn += `<rect x="${150 + i * 38}" y="140" width="32" height="18" rx="6" fill="#0E0F11"/><rect x="${150 + i * 38}" y="140" width="32" height="5" rx="2.5" fill="#fff" opacity=".06"/>`;
    return `<svg viewBox="0 0 400 230" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>
<linearGradient id="cb${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c, 18)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -55)}"/></linearGradient>
<radialGradient id="ck${u}" cx=".4" cy=".35"><stop offset="0" stop-color="#4A4E55"/><stop offset=".6" stop-color="#1C1E21"/><stop offset="1" stop-color="#0A0B0C"/></radialGradient>
<linearGradient id="cs${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(sc, -76)}"/><stop offset="1" stop-color="${shade(sc, -90)}"/></linearGradient>
<pattern id="cg${u}" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.3" fill="#000" fill-opacity=".85"/></pattern>
${shadow(u, 200, 214, 178, 9)}
<rect x="36" y="22" width="328" height="30" rx="8" fill="#141517"/>${fins}
<rect x="18" y="40" width="364" height="160" rx="20" fill="url(#cb${u})"/>
<rect x="19.5" y="41.5" width="361" height="157" rx="18.5" fill="none" stroke="#fff" stroke-opacity=".1"/>
<rect x="30" y="54" width="340" height="132" rx="14" fill="#16181B"/>
<circle cx="88" cy="120" r="44" fill="#0B0C0D"/>
<circle cx="88" cy="120" r="38" fill="url(#ck${u})"/>
<circle cx="88" cy="120" r="38" fill="none" stroke="#000" stroke-width="5" stroke-dasharray="2 3" opacity=".5"/>
<circle cx="88" cy="120" r="24" fill="#202226"/>
<rect x="86" y="92" width="4" height="14" rx="2" fill="${sc}"/>
<rect x="148" y="70" width="156" height="58" rx="8" fill="#050607"/>
<rect x="154" y="76" width="144" height="46" rx="5" fill="url(#cs${u})"/>
<text x="164" y="94" font-family="${MONO}" font-size="9" fill="${sc}" opacity=".75">${o.sub || '146.520 FM'}</text>
<text x="290" y="114" text-anchor="end" font-family="${MONO}" font-weight="700" font-size="22" fill="${sc}">${scr}</text>
${btn}
<rect x="316" y="70" width="42" height="104" rx="8" fill="#0B0C0D"/>
<rect x="320" y="74" width="34" height="96" rx="6" fill="url(#cg${u})"/>
<circle cx="132" cy="70" r="4" fill="#FF5A1F"/><circle cx="132" cy="70" r="8" fill="#FF5A1F" opacity=".25"/>
<text x="150" y="176" font-family="Onest,sans-serif" font-weight="700" font-size="9" letter-spacing="2.4" fill="#fff" fill-opacity=".4">${o.brand || ''}</text>
</svg>`;
  }

  /* ---------- Диктофон ---------- */
  function dict(o = {}) {
    const u = ++uid, silver = o.tone !== 'black';
    const g = silver ? ['#8B8E93', '#F3F4F5', '#C7CACE', '#A3A6AB', '#6A6D72'] : ['#0F1012', '#4A4D53', '#24262A', '#18191C', '#050506'];
    return `<svg viewBox="0 0 140 380" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>
<linearGradient id="db${u}" x1="0" x2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset=".18" stop-color="${g[1]}"/><stop offset=".45" stop-color="${g[2]}"/><stop offset=".8" stop-color="${g[3]}"/><stop offset="1" stop-color="${g[4]}"/></linearGradient>
<pattern id="dg${u}" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.1" fill="#000" fill-opacity=".7"/></pattern>
${shadow(u, 70, 366, 52, 8)}
<rect x="32" y="16" width="76" height="344" rx="20" fill="url(#db${u})"/>
<rect x="33" y="17" width="74" height="342" rx="19" fill="none" stroke="#fff" stroke-opacity="${silver ? .5 : .12}"/>
<rect x="104" y="70" width="6" height="200" rx="3" fill="#000" opacity=".25"/>
<rect x="48" y="34" width="44" height="44" rx="10" fill="#000" opacity="${silver ? .12 : .4}"/>
<rect x="52" y="38" width="36" height="36" rx="8" fill="url(#dg${u})"/>
<rect x="44" y="98" width="52" height="34" rx="6" fill="#07090A"/>
<circle cx="54" cy="109" r="3" fill="#FF3B30"/>
<text x="61" y="112" font-family="${MONO}" font-size="8" fill="#FF8A3D">REC</text>
<text x="90" y="126" text-anchor="end" font-family="${MONO}" font-weight="700" font-size="10" fill="#FF8A3D">${o.screen || '00:42'}</text>
<circle cx="70" cy="176" r="18" fill="#000" opacity="${silver ? .14 : .45}"/>
<circle cx="70" cy="176" r="14" fill="${silver ? '#2A2C30' : '#0A0B0C'}"/>
<circle cx="70" cy="176" r="6" fill="#FF3B30"/>
<rect x="56" y="216" width="28" height="64" rx="14" fill="#000" opacity="${silver ? .16 : .45}"/>
<rect x="60" y="222" width="20" height="24" rx="10" fill="${silver ? '#F5F6F7' : '#3A3D42'}"/>
<text x="70" y="330" text-anchor="middle" font-family="Onest,sans-serif" font-weight="700" font-size="9" letter-spacing="1.6" fill="${silver ? '#000' : '#fff'}" fill-opacity=".38">${o.brand || 'EDIC'}</text>
</svg>`;
  }

  /* ---------- Антенна ---------- */
  function ant(o = {}) {
    const u = ++uid;
    let coil = '';
    for (let i = 0; i < 9; i++) coil += `<rect x="61" y="${156 + i * 7}" width="18" height="3" rx="1.5" fill="#000" opacity=".5"/>`;
    return `<svg viewBox="0 0 140 440" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>
<linearGradient id="aw${u}" x1="0" x2="1"><stop offset="0" stop-color="#0A0B0C"/><stop offset=".4" stop-color="#5A5E66"/><stop offset="1" stop-color="#0A0B0C"/></linearGradient>
<linearGradient id="ab${u}" x1="0" x2="1"><stop offset="0" stop-color="#101113"/><stop offset=".3" stop-color="#3C4047"/><stop offset="1" stop-color="#08090A"/></linearGradient>
${shadow(u, 70, 424, 62, 9)}
<path d="M118 408c18 4 20 16 22 30" fill="none" stroke="#1A1B1E" stroke-width="5" stroke-linecap="round"/>
<ellipse cx="70" cy="412" rx="56" ry="12" fill="#08090A"/>
<rect x="14" y="388" width="112" height="24" fill="url(#ab${u})"/>
<ellipse cx="70" cy="388" rx="56" ry="12" fill="#2A2D32"/>
<ellipse cx="70" cy="386" rx="40" ry="8" fill="#16181B"/>
<rect x="60" y="340" width="20" height="46" rx="5" fill="url(#ab${u})"/>
<rect x="66" y="320" width="8" height="24" rx="3" fill="#B8BBC0"/>
<rect x="67.5" y="22" width="5" height="300" rx="2.5" fill="url(#aw${u})"/>
<rect x="60" y="150" width="20" height="70" rx="8" fill="url(#ab${u})"/>${coil}
<circle cx="70" cy="18" r="7" fill="#FF5A1F"/>
</svg>`;
  }

  /* ---------- Гарнитура ---------- */
  function headset() {
    const u = ++uid;
    return `<svg viewBox="0 0 240 260" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>
<linearGradient id="hb${u}" x1="0" x2="1"><stop offset="0" stop-color="#3A3D43"/><stop offset=".4" stop-color="#1C1E21"/><stop offset="1" stop-color="#08090A"/></linearGradient>
${shadow(u, 130, 246, 90, 8)}
<path d="M70 40c-30 0-44 26-38 54 5 22 22 32 22 54" fill="none" stroke="#1C1E21" stroke-width="10" stroke-linecap="round"/>
<circle cx="70" cy="58" r="30" fill="url(#hb${u})"/><circle cx="70" cy="58" r="14" fill="#0A0B0C"/><circle cx="70" cy="58" r="5" fill="#FF5A1F"/>
<path d="M54 150c0 10 8 14 16 14 10 0 12 6 12 12" fill="none" stroke="#1C1E21" stroke-width="4"/>
<path d="M82 178c6 6 12-6 18 0s12-6 18 0 12-6 18 0 12-6 18 0" fill="none" stroke="#2A2D32" stroke-width="4" stroke-linecap="round"/>
<rect x="150" y="150" width="58" height="84" rx="14" fill="url(#hb${u})"/>
<rect x="160" y="164" width="38" height="30" rx="8" fill="#FF5A1F"/>
<rect x="160" y="204" width="38" height="4" rx="2" fill="#000" opacity=".5"/><rect x="160" y="212" width="38" height="4" rx="2" fill="#000" opacity=".5"/>
</svg>`;
  }

  /* ---------- Усилитель GSM ---------- */
  function booster() {
    const u = ++uid;
    let fins = '';
    for (let i = 0; i < 10; i++) fins += `<rect x="${64 + i * 18}" y="196" width="8" height="26" rx="3" fill="#000" opacity=".08"/>`;
    return `<svg viewBox="0 0 300 270" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>
<linearGradient id="bb${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBFBFA"/><stop offset="1" stop-color="#C9C9C5"/></linearGradient>
<linearGradient id="ba${u}" x1="0" x2="1"><stop offset="0" stop-color="#0A0B0C"/><stop offset=".4" stop-color="#40444B"/><stop offset="1" stop-color="#0A0B0C"/></linearGradient>
${shadow(u, 150, 252, 130, 9)}
<rect x="62" y="18" width="16" height="110" rx="8" fill="url(#ba${u})"/>
<rect x="222" y="18" width="16" height="110" rx="8" fill="url(#ba${u})"/>
<rect x="36" y="110" width="228" height="128" rx="18" fill="url(#bb${u})"/>
<rect x="37" y="111" width="226" height="126" rx="17" fill="none" stroke="#fff"/>
<rect x="56" y="130" width="110" height="46" rx="8" fill="#0C0D0F"/>
<text x="68" y="150" font-family="${MONO}" font-size="9" fill="#2BD576">900 / 1800</text>
<text x="68" y="166" font-family="${MONO}" font-weight="700" font-size="12" fill="#2BD576">GAIN 70dB</text>
<circle cx="196" cy="146" r="5" fill="#2BD576"/><circle cx="214" cy="146" r="5" fill="#2BD576"/><circle cx="232" cy="146" r="5" fill="#FF5A1F"/>
${fins}
</svg>`;
  }

  /* ---------- Аккумулятор ---------- */
  function battery() {
    const u = ++uid;
    return `<svg viewBox="0 0 170 270" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>
<linearGradient id="tb${u}" x1="0" x2="1"><stop offset="0" stop-color="#121315"/><stop offset=".25" stop-color="#3B3E45"/><stop offset="1" stop-color="#07080A"/></linearGradient>
${shadow(u, 85, 256, 70, 8)}
<rect x="46" y="14" width="18" height="14" rx="3" fill="#D9B45A"/><rect x="106" y="14" width="18" height="14" rx="3" fill="#D9B45A"/>
<rect x="22" y="24" width="126" height="220" rx="20" fill="url(#tb${u})"/>
<rect x="22" y="92" width="126" height="78" fill="#FF5A1F"/>
<text x="85" y="128" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="16" fill="#fff">Li-ion</text>
<text x="85" y="150" text-anchor="middle" font-family="${MONO}" font-size="11" fill="#fff" opacity=".85">2200 mAh</text>
<rect x="36" y="196" width="98" height="4" rx="2" fill="#fff" opacity=".1"/><rect x="36" y="206" width="70" height="4" rx="2" fill="#fff" opacity=".1"/>
</svg>`;
  }

  /* ---------- Ретранслятор (стойка 19") ---------- */
  function rack(o = {}) {
    const u = ++uid;
    let leds = '', grid = '';
    for (let i = 0; i < 4; i++) leds += `<circle cx="${262 + i * 16}" cy="84" r="4" fill="${i === 3 ? '#FF5A1F' : '#2BD576'}"/>`;
    for (let i = 0; i < 12; i++) grid += `<rect x="${260 + i * 9}" y="110" width="4" height="40" rx="2" fill="#000" opacity=".55"/>`;
    return `<svg viewBox="0 0 420 210" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>
<linearGradient id="kb${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3D43"/><stop offset="1" stop-color="#0E0F11"/></linearGradient>
${shadow(u, 210, 194, 196, 9)}
<rect x="6" y="40" width="30" height="140" rx="6" fill="#1A1C1F"/><rect x="384" y="40" width="30" height="140" rx="6" fill="#1A1C1F"/>
<circle cx="21" cy="62" r="5" fill="#08090A"/><circle cx="21" cy="158" r="5" fill="#08090A"/><circle cx="399" cy="62" r="5" fill="#08090A"/><circle cx="399" cy="158" r="5" fill="#08090A"/>
<rect x="30" y="36" width="360" height="148" rx="12" fill="url(#kb${u})"/>
<rect x="31" y="37" width="358" height="146" rx="11" fill="none" stroke="#fff" stroke-opacity=".09"/>
<rect x="56" y="64" width="170" height="60" rx="8" fill="#050607"/>
<rect x="62" y="70" width="158" height="48" rx="5" fill="#1C0E06"/>
<text x="74" y="88" font-family="${MONO}" font-size="9" fill="#FF8A3D" opacity=".8">REPEATER · DMR</text>
<text x="212" y="110" text-anchor="end" font-family="${MONO}" font-weight="700" font-size="18" fill="#FF8A3D">TS1 TS2</text>
<rect x="56" y="138" width="40" height="22" rx="6" fill="#0C0D0F"/><rect x="104" y="138" width="40" height="22" rx="6" fill="#0C0D0F"/><rect x="152" y="138" width="40" height="22" rx="6" fill="#0C0D0F"/>
${leds}${grid}
<text x="56" y="56" font-family="Onest,sans-serif" font-weight="700" font-size="9" letter-spacing="2.4" fill="#fff" fill-opacity=".4">${o.brand || ''}</text>
</svg>`;
  }

  const API = { radio, car, dict, ant, headset, booster, battery, rack };
  window.DEV = API;

  window.renderDevices = function (root) {
    (root || document).querySelectorAll('[data-dev]').forEach(el => {
      if (el.dataset.done) return;
      let o = {};
      try { o = el.dataset.o ? JSON.parse(el.dataset.o) : {}; } catch (e) {}
      const fn = API[el.dataset.dev];
      if (fn) { el.innerHTML = fn(o); el.dataset.done = 1; }
    });
  };
})();
