/* ==========================================================================
   ELVION LIGHTING — Architectural SVG Luminaire & Beam Simulation Renderer
   Strict neutral monochrome palette: brushed silver, anodized aluminum, charcoal, white.
   Zero external images — crisp vector rendering for cards, hero, and modal preview.
   ========================================================================== */

(function () {
  function getFinishPalette(finish) {
    const f = String(finish || "Black").toLowerCase();
    if (f.includes("white")) {
      return {
        bodyTop: "#f4f4f5",
        bodyMid: "#d4d4d8",
        bodyDark: "#a1a1aa",
        rim: "#ffffff",
        stroke: "#71717a",
        baffle: "#27272a",
        inner: "#18181b"
      };
    }
    if (f.includes("metal") || f.includes("silver")) {
      return {
        bodyTop: "#e4e4e7",
        bodyMid: "#a1a1aa",
        bodyDark: "#52525b",
        rim: "#f4f4f5",
        stroke: "#71717a",
        baffle: "#3f3f46",
        inner: "#1f1f23"
      };
    }
    // Matte Black (default)
    return {
      bodyTop: "#44444a",
      bodyMid: "#222226",
      bodyDark: "#101012",
      rim: "#5c5c64",
      stroke: "#09090b",
      baffle: "#151518",
      inner: "#09090b"
    };
  }

  let uidCounter = 0;
  function uid(prefix) {
    uidCounter += 1;
    return `${prefix}-${uidCounter}`;
  }

  function renderFixtureSVG(type, options = {}) {
    const finish = options.finish || "Black";
    const shape = (options.variant || "").toLowerCase();
    const p = getFinishPalette(finish);
    const id = uid("elv");

    const commonDefs = `
      <defs>
        <linearGradient id="${id}-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${p.bodyTop}"/>
          <stop offset="52%" stop-color="${p.bodyMid}"/>
          <stop offset="100%" stop-color="${p.bodyDark}"/>
        </linearGradient>
        <linearGradient id="${id}-cyl" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="${p.bodyDark}"/>
          <stop offset="28%" stop-color="${p.bodyTop}"/>
          <stop offset="65%" stop-color="${p.bodyMid}"/>
          <stop offset="100%" stop-color="${p.bodyDark}"/>
        </linearGradient>
        <radialGradient id="${id}-lens" cx="50%" cy="42%" r="58%">
          <stop offset="0%" stop-color="#f4f4f5" stop-opacity="0.96"/>
          <stop offset="55%" stop-color="#d4d4d8" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="#71717a" stop-opacity="0.1"/>
        </radialGradient>
        <linearGradient id="${id}-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#e4e4e7" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#e4e4e7" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="${id}-beam-up" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stop-color="#e4e4e7" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="#e4e4e7" stop-opacity="0"/>
        </linearGradient>
      </defs>
    `;

    switch (type) {
      case "cob-recessed":
        return `
          <svg viewBox="0 0 280 200" fill="none" aria-hidden="true">
            ${commonDefs}
            <!-- Ceiling datum line -->
            <line x1="28" y1="54" x2="252" y2="54" stroke="currentColor" stroke-opacity="0.16" stroke-width="1"/>
            <!-- Soft architectural beam -->
            <polygon points="108,118 172,118 228,194 52,194" fill="url(#${id}-beam)"/>
            <!-- Heatsink fins behind ceiling -->
            <g fill="url(#${id}-cyl)" stroke="${p.stroke}" stroke-width="0.6" opacity="0.88">
              <rect x="94" y="24" width="92" height="30" rx="4"/>
              <line x1="108" y1="24" x2="108" y2="54" stroke="${p.bodyDark}" stroke-width="1.2"/>
              <line x1="124" y1="24" x2="124" y2="54" stroke="${p.bodyDark}" stroke-width="1.2"/>
              <line x1="140" y1="24" x2="140" y2="54" stroke="${p.bodyDark}" stroke-width="1.2"/>
              <line x1="156" y1="24" x2="156" y2="54" stroke="${p.bodyDark}" stroke-width="1.2"/>
              <line x1="172" y1="24" x2="172" y2="54" stroke="${p.bodyDark}" stroke-width="1.2"/>
            </g>
            <!-- Outer trim flange -->
            <ellipse cx="140" cy="108" rx="68" ry="20" fill="url(#${id}-metal)" stroke="${p.stroke}" stroke-width="0.8"/>
            <ellipse cx="140" cy="105" rx="52" ry="14" fill="${p.baffle}"/>
            <ellipse cx="140" cy="101" rx="34" ry="9" fill="${p.inner}"/>
            <!-- Recessed optical lens -->
            <ellipse cx="140" cy="100" rx="22" ry="6" fill="url(#${id}-lens)"/>
            <!-- Housing body perspective -->
            <path d="M84 54 L84 100 A56 16 0 0 0 196 100 L196 54 Z" fill="url(#${id}-cyl)" stroke="${p.stroke}" stroke-width="0.7" opacity="0.92"/>
            <ellipse cx="140" cy="110" rx="68" ry="19" fill="url(#${id}-metal)" stroke="${p.stroke}" stroke-width="0.8"/>
            <ellipse cx="140" cy="110" rx="50" ry="13.5" fill="${p.baffle}" stroke="${p.rim}" stroke-opacity="0.35" stroke-width="0.7"/>
            <ellipse cx="140" cy="108" rx="26" ry="7.2" fill="url(#${id}-lens)"/>
          </svg>
        `;

      case "cob-adjustable":
        return `
          <svg viewBox="0 0 280 200" fill="none" aria-hidden="true">
            ${commonDefs}
            <line x1="28" y1="48" x2="252" y2="48" stroke="currentColor" stroke-opacity="0.16" stroke-width="1"/>
            <!-- Mounting base plate -->
            <rect x="116" y="48" width="48" height="12" rx="2" fill="url(#${id}-cyl)" stroke="${p.stroke}" stroke-width="0.7"/>
            <!-- Gimbal bracket -->
            <path d="M126 60 L126 88 C126 95 154 95 154 88 L154 60" stroke="url(#${id}-metal)" stroke-width="6" stroke-linecap="round"/>
            <!-- Tilted cylindrical spotlight head -->
            <g transform="translate(140 94) rotate(-26)">
              <polygon points="-22,42 22,42 74,126 -74,126" fill="url(#${id}-beam)"/>
              <rect x="-26" y="-22" width="52" height="64" rx="5" fill="url(#${id}-cyl)" stroke="${p.stroke}" stroke-width="0.8"/>
              <line x1="-26" y1="-8" x2="26" y2="-8" stroke="${p.rim}" stroke-opacity="0.28" stroke-width="1"/>
              <line x1="-26" y1="2" x2="26" y2="2" stroke="${p.rim}" stroke-opacity="0.22" stroke-width="1"/>
              <ellipse cx="0" cy="42" rx="26" ry="7.5" fill="${p.baffle}" stroke="${p.rim}" stroke-opacity="0.4" stroke-width="0.8"/>
              <ellipse cx="0" cy="42" rx="16" ry="4.5" fill="url(#${id}-lens)"/>
            </g>
            <!-- Pivot hinge screw -->
            <circle cx="140" cy="86" r="4" fill="${p.rim}" stroke="${p.stroke}" stroke-width="0.7"/>
          </svg>
        `;

      case "track-spot":
        return `
          <svg viewBox="0 0 280 200" fill="none" aria-hidden="true">
            ${commonDefs}
            <!-- Track rail bar -->
            <rect x="28" y="34" width="224" height="18" rx="2" fill="url(#${id}-metal)" stroke="${p.stroke}" stroke-width="0.8"/>
            <line x1="28" y1="45" x2="252" y2="45" stroke="${p.inner}" stroke-width="2.2" stroke-opacity="0.7"/>
            <!-- Adapter box -->
            <rect x="112" y="52" width="56" height="16" rx="2" fill="${p.baffle}" stroke="${p.stroke}" stroke-width="0.8"/>
            <line x1="140" y1="68" x2="140" y2="88" stroke="${p.bodyMid}" stroke-width="5"/>
            <!-- Directional spotlight head -->
            <g transform="translate(140 98) rotate(24)">
              <polygon points="-24,48 24,48 76,130 -76,130" fill="url(#${id}-beam)"/>
              <rect x="-27" y="-26" width="54" height="74" rx="5" fill="url(#${id}-cyl)" stroke="${p.stroke}" stroke-width="0.8"/>
              <rect x="-27" y="-26" width="54" height="16" rx="4" fill="${p.baffle}" opacity="0.55"/>
              <ellipse cx="0" cy="48" rx="27" ry="8" fill="${p.baffle}" stroke="${p.rim}" stroke-opacity="0.4" stroke-width="0.8"/>
              <ellipse cx="0" cy="48" rx="17" ry="5" fill="url(#${id}-lens)"/>
            </g>
            <circle cx="140" cy="88" r="4.5" fill="${p.rim}" stroke="${p.stroke}" stroke-width="0.7"/>
          </svg>
        `;

      case "track-rail":
        return `
          <svg viewBox="0 0 280 200" fill="none" aria-hidden="true">
            ${commonDefs}
            <!-- Suspension rods -->
            <line x1="68" y1="12" x2="68" y2="44" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>
            <line x1="212" y1="12" x2="212" y2="44" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>
            <!-- Continuous architectural rail -->
            <rect x="24" y="44" width="232" height="16" rx="2" fill="url(#${id}-metal)" stroke="${p.stroke}" stroke-width="0.8"/>
            <line x1="24" y1="54" x2="256" y2="54" stroke="${p.inner}" stroke-width="2" stroke-opacity="0.72"/>
            <!-- Left head -->
            <g transform="translate(86 86) rotate(-18)">
              <polygon points="-14,32 14,32 48,108 -48,108" fill="url(#${id}-beam)"/>
              <rect x="-15" y="-14" width="30" height="46" rx="3" fill="url(#${id}-cyl)" stroke="${p.stroke}" stroke-width="0.7"/>
              <ellipse cx="0" cy="32" rx="15" ry="4.5" fill="url(#${id}-lens)"/>
            </g>
            <rect x="74" y="60" width="24" height="10" rx="1" fill="${p.baffle}"/>
            <!-- Center head -->
            <g transform="translate(144 86) rotate(4)">
              <polygon points="-14,32 14,32 42,108 -42,108" fill="url(#${id}-beam)"/>
              <rect x="-15" y="-14" width="30" height="46" rx="3" fill="url(#${id}-cyl)" stroke="${p.stroke}" stroke-width="0.7"/>
              <ellipse cx="0" cy="32" rx="15" ry="4.5" fill="url(#${id}-lens)"/>
            </g>
            <rect x="132" y="60" width="24" height="10" rx="1" fill="${p.baffle}"/>
            <!-- Right head -->
            <g transform="translate(202 86) rotate(22)">
              <polygon points="-14,32 14,32 48,108 -48,108" fill="url(#${id}-beam)"/>
              <rect x="-15" y="-14" width="30" height="46" rx="3" fill="url(#${id}-cyl)" stroke="${p.stroke}" stroke-width="0.7"/>
              <ellipse cx="0" cy="32" rx="15" ry="4.5" fill="url(#${id}-lens)"/>
            </g>
            <rect x="190" y="60" width="24" height="10" rx="1" fill="${p.baffle}"/>
          </svg>
        `;

      case "indoor-wall-updown":
      case "outdoor-wall-updown":
        return `
          <svg viewBox="0 0 280 200" fill="none" aria-hidden="true">
            ${commonDefs}
            <!-- Subtle architectural wall surface line -->
            <rect x="44" y="18" width="192" height="164" rx="4" fill="currentColor" fill-opacity="0.025" stroke="currentColor" stroke-opacity="0.08"/>
            <!-- Upward grazing cone -->
            <polygon points="116,66 164,66 196,18 84,18" fill="url(#${id}-beam-up)"/>
            <!-- Downward grazing cone -->
            <polygon points="116,134 164,134 196,182 84,182" fill="url(#${id}-beam)"/>
            <!-- Wall sconce fixture -->
            ${
              type === "outdoor-wall-updown"
                ? `<rect x="114" y="64" width="52" height="72" rx="4" fill="url(#${id}-cyl)" stroke="${p.stroke}" stroke-width="0.9"/>
                   <rect x="122" y="68" width="36" height="4" rx="2" fill="url(#${id}-lens)"/>
                   <rect x="122" y="128" width="36" height="4" rx="2" fill="url(#${id}-lens)"/>
                   <line x1="114" y1="100" x2="166" y2="100" stroke="${p.rim}" stroke-opacity="0.25" stroke-width="1"/>`
                : `<rect x="118" y="64" width="44" height="72" rx="22" fill="url(#${id}-cyl)" stroke="${p.stroke}" stroke-width="0.9"/>
                   <ellipse cx="140" cy="68" rx="16" ry="4" fill="url(#${id}-lens)"/>
                   <ellipse cx="140" cy="132" rx="16" ry="4" fill="url(#${id}-lens)"/>`
            }
          </svg>
        `;

      case "indoor-wall-linear":
        return `
          <svg viewBox="0 0 280 200" fill="none" aria-hidden="true">
            ${commonDefs}
            <rect x="44" y="22" width="192" height="156" rx="4" fill="currentColor" fill-opacity="0.025" stroke="currentColor" stroke-opacity="0.08"/>
            <!-- Soft linear wall halo -->
            <rect x="52" y="72" width="176" height="56" rx="28" fill="#e4e4e7" fill-opacity="0.14"/>
            <!-- Slender brushed aluminum linear bar -->
            <rect x="64" y="92" width="152" height="16" rx="3" fill="url(#${id}-metal)" stroke="${p.stroke}" stroke-width="0.8"/>
            <rect x="70" y="97" width="140" height="6" rx="2" fill="url(#${id}-lens)"/>
            <!-- Center wall mount standoff -->
            <rect x="124" y="108" width="32" height="8" rx="1" fill="${p.baffle}"/>
          </svg>
        `;

      case "outdoor-wall-single":
        return `
          <svg viewBox="0 0 280 200" fill="none" aria-hidden="true">
            ${commonDefs}
            <rect x="44" y="18" width="192" height="164" rx="4" fill="currentColor" fill-opacity="0.025" stroke="currentColor" stroke-opacity="0.08"/>
            <!-- Single downward wash -->
            <polygon points="108,108 172,108 214,182 66,182" fill="url(#${id}-beam)"/>
            <!-- Hooded architectural block -->
            <rect x="104" y="66" width="72" height="44" rx="3" fill="url(#${id}-metal)" stroke="${p.stroke}" stroke-width="0.9"/>
            <rect x="104" y="66" width="72" height="10" rx="2" fill="${p.rim}" opacity="0.22"/>
            <rect x="114" y="105" width="52" height="5" rx="2" fill="url(#${id}-lens)"/>
          </svg>
        `;

      case "surface-cylinder":
        if (shape.includes("square")) {
          return `
            <svg viewBox="0 0 280 200" fill="none" aria-hidden="true">
              ${commonDefs}
              <line x1="28" y1="44" x2="252" y2="44" stroke="currentColor" stroke-opacity="0.16" stroke-width="1"/>
              <polygon points="96,118 184,118 228,190 52,190" fill="url(#${id}-beam)"/>
              <rect x="94" y="44" width="92" height="72" rx="3" fill="url(#${id}-cyl)" stroke="${p.stroke}" stroke-width="0.9"/>
              <rect x="102" y="110" width="76" height="6" rx="2" fill="url(#${id}-lens)"/>
            </svg>
          `;
        }
        return `
          <svg viewBox="0 0 280 200" fill="none" aria-hidden="true">
            ${commonDefs}
            <line x1="28" y1="44" x2="252" y2="44" stroke="currentColor" stroke-opacity="0.16" stroke-width="1"/>
            <polygon points="104,120 176,120 220,192 60,192" fill="url(#${id}-beam)"/>
            <!-- Surface cylinder body -->
            <path d="M98 44 L98 114 A42 12 0 0 0 182 114 L182 44 Z" fill="url(#${id}-cyl)" stroke="${p.stroke}" stroke-width="0.9"/>
            <ellipse cx="140" cy="114" rx="42" ry="12" fill="${p.baffle}" stroke="${p.rim}" stroke-opacity="0.35" stroke-width="0.8"/>
            <ellipse cx="140" cy="114" rx="28" ry="8" fill="url(#${id}-lens)"/>
          </svg>
        `;

      case "surface-panel":
        if (shape.includes("square")) {
          return `
            <svg viewBox="0 0 280 200" fill="none" aria-hidden="true">
              ${commonDefs}
              <line x1="28" y1="46" x2="252" y2="46" stroke="currentColor" stroke-opacity="0.16" stroke-width="1"/>
              <polygon points="72,88 208,88 248,188 32,188" fill="url(#${id}-beam)"/>
              <polygon points="62,64 140,46 218,64 218,86 140,104 62,86" fill="url(#${id}-metal)" stroke="${p.stroke}" stroke-width="0.8"/>
              <polygon points="72,84 140,100 208,84 140,68" fill="url(#${id}-lens)"/>
            </svg>
          `;
        }
        return `
          <svg viewBox="0 0 280 200" fill="none" aria-hidden="true">
            ${commonDefs}
            <line x1="28" y1="46" x2="252" y2="46" stroke="currentColor" stroke-opacity="0.16" stroke-width="1"/>
            <polygon points="64,90 216,90 254,190 26,190" fill="url(#${id}-beam)"/>
            <!-- Wide low-profile drum fixture -->
            <path d="M58 58 L58 84 A82 18 0 0 0 222 84 L222 58 Z" fill="url(#${id}-cyl)" stroke="${p.stroke}" stroke-width="0.8"/>
            <ellipse cx="140" cy="58" rx="82" ry="18" fill="url(#${id}-metal)" stroke="${p.stroke}" stroke-width="0.7"/>
            <ellipse cx="140" cy="84" rx="82" ry="18" fill="${p.baffle}" stroke="${p.rim}" stroke-opacity="0.35" stroke-width="0.7"/>
            <ellipse cx="140" cy="84" rx="70" ry="14" fill="url(#${id}-lens)"/>
          </svg>
        `;

      case "recessed-deep":
        return `
          <svg viewBox="0 0 280 200" fill="none" aria-hidden="true">
            ${commonDefs}
            <line x1="28" y1="62" x2="252" y2="62" stroke="currentColor" stroke-opacity="0.18" stroke-width="1"/>
            <polygon points="96,118 184,118 228,192 52,192" fill="url(#${id}-beam)"/>
            <!-- Deep baffle cut-away above ceiling -->
            <rect x="102" y="28" width="76" height="34" rx="3" fill="url(#${id}-cyl)" stroke="${p.stroke}" stroke-width="0.7" opacity="0.85"/>
            <!-- Seamless bezel ring -->
            <ellipse cx="140" cy="108" rx="74" ry="20" fill="url(#${id}-metal)" stroke="${p.stroke}" stroke-width="0.8"/>
            <ellipse cx="140" cy="108" rx="56" ry="15" fill="${p.baffle}"/>
            <ellipse cx="140" cy="104" rx="38" ry="10" fill="${p.inner}"/>
            <ellipse cx="140" cy="102" rx="22" ry="6" fill="url(#${id}-lens)"/>
          </svg>
        `;

      case "recessed-slim":
      default:
        return `
          <svg viewBox="0 0 280 200" fill="none" aria-hidden="true">
            ${commonDefs}
            <line x1="28" y1="74" x2="252" y2="74" stroke="currentColor" stroke-opacity="0.18" stroke-width="1"/>
            <polygon points="74,106 206,106 250,192 30,192" fill="url(#${id}-beam)"/>
            <!-- Ultra-slim heatsink disk -->
            <rect x="78" y="64" width="124" height="10" rx="2" fill="url(#${id}-cyl)" stroke="${p.stroke}" stroke-width="0.6" opacity="0.85"/>
            <!-- Flush trim ring -->
            <ellipse cx="140" cy="96" rx="82" ry="18" fill="url(#${id}-metal)" stroke="${p.stroke}" stroke-width="0.8"/>
            <ellipse cx="140" cy="96" rx="68" ry="14" fill="url(#${id}-lens)"/>
          </svg>
        `;
    }
  }

  /* ------------------------------------------------------------------------
     Interactive Beam & Mood Preview SVG (strictly silver/grey architectural light)
     ------------------------------------------------------------------------ */
  function renderBeamPreviewSVG(product, state) {
    const {
      room = "dark",
      beam = "24°",
      wattage = "12W",
      finish = "Black",
      variant = ""
    } = state;

    const p = getFinishPalette(finish);
    const id = uid("beam");

    // Extract numeric wattage to scale relative lumen intensity subtly
    const wNum = parseInt(String(wattage).replace(/\D/g, ""), 10) || 12;
    const intensity = Math.min(0.68, Math.max(0.26, 0.22 + wNum * 0.014));

    const beamDeg = parseInt(String(beam).replace(/\D/g, ""), 10) || 24;
    const spreadHalf = beamDeg <= 15 ? 48 : beamDeg <= 24 ? 86 : 132;
    const floorRx = beamDeg <= 15 ? 60 : beamDeg <= 24 ? 102 : 148;

    const isDark = room === "dark";
    const wallTop = isDark ? "#131316" : "#ececef";
    const wallBot = isDark ? "#0d0d0f" : "#d9d9de";
    const floorColor = isDark ? "#08080a" : "#cfcfd6";
    const beamRgb = isDark ? "244, 244, 245" : "255, 255, 255";
    const gridStroke = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.07)";
    const labelColor = isDark ? "#a1a1aa" : "#52525b";

    const mode = product.previewMode || "cone";

    let sceneSVG = "";

    if (mode === "wall-updown") {
      sceneSVG = `
        <!-- Up-down architectural grazing beams -->
        <polygon points="184,126 216,126 ${200 + spreadHalf * 0.72},24 ${200 - spreadHalf * 0.72},24" fill="url(#${id}-up)"/>
        <polygon points="184,192 216,192 ${200 + spreadHalf * 0.72},296 ${200 - spreadHalf * 0.72},296" fill="url(#${id}-down)"/>
        <ellipse cx="200" cy="40" rx="${floorRx * 0.56}" ry="14" fill="rgba(${beamRgb}, ${(intensity * 0.48).toFixed(2)})"/>
        <ellipse cx="200" cy="284" rx="${floorRx * 0.6}" ry="14" fill="rgba(${beamRgb}, ${(intensity * 0.5).toFixed(2)})"/>
        <!-- Fixture -->
        <rect x="178" y="124" width="44" height="68" rx="${product.category === "outdoor-wall" ? 4 : 22}" fill="url(#${id}-cyl)" stroke="${p.stroke}" stroke-width="1"/>
        <rect x="184" y="126" width="32" height="4" rx="2" fill="rgba(255,255,255,0.85)"/>
        <rect x="184" y="186" width="32" height="4" rx="2" fill="rgba(255,255,255,0.85)"/>
      `;
    } else if (mode === "wall-single") {
      sceneSVG = `
        <!-- Single-direction downward facade wash -->
        <polygon points="172,150 228,150 ${200 + spreadHalf * 0.85},294 ${200 - spreadHalf * 0.85},294" fill="url(#${id}-down)"/>
        <ellipse cx="200" cy="292" rx="${floorRx * 0.8}" ry="18" fill="rgba(${beamRgb}, ${(intensity * 0.55).toFixed(2)})"/>
        <rect x="166" y="106" width="68" height="46" rx="4" fill="url(#${id}-metal)" stroke="${p.stroke}" stroke-width="1"/>
        <rect x="176" y="146" width="48" height="5" rx="2" fill="rgba(255,255,255,0.88)"/>
      `;
    } else if (mode === "wall-linear") {
      sceneSVG = `
        <!-- Linear ambient wall wash -->
        <rect x="${200 - spreadHalf * 0.95}" y="90" width="${spreadHalf * 1.9}" height="140" rx="68" fill="url(#${id}-halo)"/>
        <rect x="116" y="150" width="168" height="16" rx="3" fill="url(#${id}-metal)" stroke="${p.stroke}" stroke-width="1"/>
        <rect x="122" y="155" width="156" height="6" rx="2" fill="rgba(255,255,255,0.9)"/>
      `;
    } else if (mode === "multi-cone") {
      const offsets = [-96, 0, 96];
      const miniSpread = spreadHalf * 0.58;
      sceneSVG = `
        <rect x="48" y="28" width="304" height="12" rx="2" fill="url(#${id}-metal)" stroke="${p.stroke}" stroke-width="0.9"/>
        ${offsets
          .map(
            (dx) => `
          <polygon points="${200 + dx - 10},64 ${200 + dx + 10},64 ${200 + dx + miniSpread},280 ${200 + dx - miniSpread},280" fill="url(#${id}-down)"/>
          <ellipse cx="${200 + dx}" cy="280" rx="${miniSpread * 0.92}" ry="14" fill="rgba(${beamRgb}, ${(intensity * 0.45).toFixed(2)})"/>
          <rect x="${200 + dx - 12}" y="40" width="24" height="28" rx="3" fill="url(#${id}-cyl)" stroke="${p.stroke}" stroke-width="0.8"/>
          <ellipse cx="${200 + dx}" cy="68" rx="10" ry="3" fill="rgba(255,255,255,0.85)"/>
        `
          )
          .join("")}
      `;
    } else if (mode === "angled-cone") {
      sceneSVG = `
        <!-- Ceiling rail / mount -->
        <rect x="120" y="24" width="160" height="10" rx="2" fill="url(#${id}-metal)" stroke="${p.stroke}" stroke-width="0.8"/>
        <g transform="translate(184 52) rotate(-14)">
          <polygon points="-18,30 18,30 ${spreadHalf},246 ${-spreadHalf},246" fill="url(#${id}-down)"/>
          <rect x="-20" y="-12" width="40" height="44" rx="4" fill="url(#${id}-cyl)" stroke="${p.stroke}" stroke-width="1"/>
          <ellipse cx="0" cy="32" rx="16" ry="4.5" fill="rgba(255,255,255,0.9)"/>
        </g>
        <ellipse cx="238" cy="282" rx="${floorRx * 0.85}" ry="18" fill="rgba(${beamRgb}, ${(intensity * 0.56).toFixed(2)})"/>
      `;
    } else if (mode === "wide-wash") {
      const wideHalf = Math.max(spreadHalf, 128);
      sceneSVG = `
        <line x1="0" y1="36" x2="400" y2="36" stroke="${gridStroke}" stroke-width="1"/>
        <polygon points="150,52 250,52 ${200 + wideHalf},282 ${200 - wideHalf},282" fill="url(#${id}-down)"/>
        <ellipse cx="200" cy="282" rx="${Math.min(182, wideHalf * 1.05)}" ry="22" fill="rgba(${beamRgb}, ${(intensity * 0.48).toFixed(2)})"/>
        <rect x="144" y="34" width="112" height="16" rx="3" fill="url(#${id}-cyl)" stroke="${p.stroke}" stroke-width="1"/>
        <rect x="154" y="47" width="92" height="4" rx="2" fill="rgba(255,255,255,0.92)"/>
      `;
    } else {
      // Standard downlight / COB / cylinder ceiling cone
      const isSurface =
        product.category === "surface-led" ||
        String(variant).toLowerCase().includes("surface");
      sceneSVG = `
        <line x1="0" y1="36" x2="400" y2="36" stroke="${gridStroke}" stroke-width="1"/>
        <polygon points="178,${isSurface ? 72 : 46} 222,${isSurface ? 72 : 46} ${200 + spreadHalf},282 ${200 - spreadHalf},282" fill="url(#${id}-down)"/>
        <ellipse cx="200" cy="282" rx="${floorRx}" ry="20" fill="rgba(${beamRgb}, ${(intensity * 0.58).toFixed(2)})"/>
        ${
          isSurface
            ? `<rect x="172" y="36" width="56" height="36" rx="3" fill="url(#${id}-cyl)" stroke="${p.stroke}" stroke-width="1"/>
               <ellipse cx="200" cy="72" rx="24" ry="6" fill="${p.baffle}"/>
               <ellipse cx="200" cy="72" rx="15" ry="4" fill="rgba(255,255,255,0.9)"/>`
            : `<rect x="166" y="32" width="68" height="12" rx="2" fill="url(#${id}-metal)" stroke="${p.stroke}" stroke-width="0.9"/>
               <ellipse cx="200" cy="44" rx="24" ry="6" fill="${p.baffle}"/>
               <ellipse cx="200" cy="44" rx="14" ry="3.5" fill="rgba(255,255,255,0.92)"/>`
        }
      `;
    }

    return `
      <svg viewBox="0 0 400 320" fill="none" role="img" aria-label="Simulated ${beam} beam spread for ${product.name} in ${room} room backdrop">
        <defs>
          <linearGradient id="${id}-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${wallTop}"/>
            <stop offset="100%" stop-color="${wallBot}"/>
          </linearGradient>
          <linearGradient id="${id}-down" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="rgba(${beamRgb}, ${intensity.toFixed(2)})"/>
            <stop offset="65%" stop-color="rgba(${beamRgb}, ${(intensity * 0.28).toFixed(2)})"/>
            <stop offset="100%" stop-color="rgba(${beamRgb}, 0)"/>
          </linearGradient>
          <linearGradient id="${id}-up" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stop-color="rgba(${beamRgb}, ${intensity.toFixed(2)})"/>
            <stop offset="70%" stop-color="rgba(${beamRgb}, ${(intensity * 0.22).toFixed(2)})"/>
            <stop offset="100%" stop-color="rgba(${beamRgb}, 0)"/>
          </linearGradient>
          <radialGradient id="${id}-halo" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stop-color="rgba(${beamRgb}, ${(intensity * 0.72).toFixed(2)})"/>
            <stop offset="100%" stop-color="rgba(${beamRgb}, 0)"/>
          </radialGradient>
          <linearGradient id="${id}-cyl" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="${p.bodyDark}"/>
            <stop offset="32%" stop-color="${p.bodyTop}"/>
            <stop offset="70%" stop-color="${p.bodyMid}"/>
            <stop offset="100%" stop-color="${p.bodyDark}"/>
          </linearGradient>
          <linearGradient id="${id}-metal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${p.bodyTop}"/>
            <stop offset="100%" stop-color="${p.bodyDark}"/>
          </linearGradient>
        </defs>

        <!-- Room backdrop -->
        <rect x="0" y="0" width="400" height="270" fill="url(#${id}-wall)"/>
        <rect x="0" y="270" width="400" height="50" fill="${floorColor}"/>
        <line x1="0" y1="270" x2="400" y2="270" stroke="${gridStroke}" stroke-width="1"/>

        <!-- Subtle architectural reference markings -->
        <line x1="200" y1="0" x2="200" y2="320" stroke="${gridStroke}" stroke-dasharray="3 6" stroke-width="1"/>

        ${sceneSVG}

        <!-- Subtle readout labels inside preview -->
        <text x="16" y="302" fill="${labelColor}" font-size="11" font-family="ui-monospace, monospace" letter-spacing="0.06em">
          ${beam} · ${wattage} · ${finish.toUpperCase()}
        </text>
        <text x="384" y="302" fill="${labelColor}" font-size="10" text-anchor="end" font-family="ui-monospace, monospace" letter-spacing="0.08em">
          CONCEPTUAL PREVIEW
        </text>
      </svg>
    `;
  }

  /* Hero Architectural Beam Graphic */
  function renderHeroStageSVG(beam = "24°") {
    const beamDeg = parseInt(String(beam).replace(/\D/g, ""), 10) || 24;
    const spread = beamDeg <= 15 ? 58 : beamDeg <= 24 ? 104 : 154;
    const rx = beamDeg <= 15 ? 74 : beamDeg <= 24 ? 118 : 162;

    return `
      <svg viewBox="0 0 380 340" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="hero-beam-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f4f4f5" stop-opacity="0.46"/>
            <stop offset="55%" stop-color="#d4d4d8" stop-opacity="0.16"/>
            <stop offset="100%" stop-color="#d4d4d8" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="hero-cyl" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#18181b"/>
            <stop offset="30%" stop-color="#52525b"/>
            <stop offset="66%" stop-color="#27272a"/>
            <stop offset="100%" stop-color="#09090b"/>
          </linearGradient>
          <radialGradient id="hero-floor-pool" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.34"/>
            <stop offset="60%" stop-color="#d4d4d8" stop-opacity="0.12"/>
            <stop offset="100%" stop-color="#d4d4d8" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <!-- Subtle ceiling plane -->
        <line x1="20" y1="42" x2="360" y2="42" stroke="currentColor" stroke-opacity="0.16"/>
        <!-- Light cone -->
        <polygon points="164,98 216,98 ${190 + spread},300 ${190 - spread},300" fill="url(#hero-beam-grad)"/>
        <!-- Floor light pool -->
        <ellipse cx="190" cy="300" rx="${rx}" ry="22" fill="url(#hero-floor-pool)"/>
        <!-- Suspended pendant architectural cylinder -->
        <line x1="190" y1="0" x2="190" y2="42" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>
        <rect x="160" y="42" width="60" height="54" rx="4" fill="url(#hero-cyl)" stroke="rgba(255,255,255,0.18)" stroke-width="0.8"/>
        <line x1="160" y1="54" x2="220" y2="54" stroke="rgba(255,255,255,0.16)" stroke-width="0.8"/>
        <ellipse cx="190" cy="96" rx="30" ry="7.5" fill="#111113" stroke="rgba(255,255,255,0.22)" stroke-width="0.8"/>
        <ellipse cx="190" cy="96" rx="18" ry="4.5" fill="#f4f4f5" fill-opacity="0.92"/>
        <!-- Technical degree indicator arcs -->
        <path d="M168,148 A36,36 0 0 0 212,148" stroke="currentColor" stroke-opacity="0.26" stroke-dasharray="2 3" stroke-width="1"/>
        <text x="190" y="166" text-anchor="middle" fill="currentColor" fill-opacity="0.58" font-size="11" font-family="ui-monospace, monospace" letter-spacing="0.08em">${beam}</text>
      </svg>
    `;
  }

  window.ELVION_SVG = {
    renderFixtureSVG,
    renderBeamPreviewSVG,
    renderHeroStageSVG
  };
})();
