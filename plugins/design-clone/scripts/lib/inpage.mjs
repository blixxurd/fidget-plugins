// Runs inside the browser page. install() is passed to page.evaluate whole, so it must not use
// anything outside itself; it puts its helpers on window.__dc, and the Node side calls them
// with page.evaluate(([name, arg]) => window.__dc[name](arg), [name, arg]).
//
// Nothing here clicks, types or submits. hideOverlays() hides banners with CSS; it never
// presses a button on them.

export function install() {
  if (window.__dc) return true;
  const W = () => window.innerWidth;
  const H = () => window.innerHeight;
  const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "LINK", "META", "HEAD", "TITLE", "BR", "WBR", "SOURCE", "TRACK", "PARAM"]);
  const TRANSPARENT = /^(transparent|rgba\(0, 0, 0, 0\)|rgb\(0 0 0 \/ 0\))$/;
  // An element's id and class as written in the markup. Never el.id or el.className: a form
  // control named "id" or "className" shadows them on its form, and on SVG className is an
  // object, not a string.
  const attrOf = (el, name) => {
    try {
      return Element.prototype.getAttribute.call(el, name) || "";
    } catch {
      return "";
    }
  };
  const idOf = (el) => attrOf(el, "id");
  const classesOf = (el) => attrOf(el, "class").split(/\s+/).filter(Boolean);

  // Whether an element clips its content (overflow other than visible), cached for the pass.
  const clipCache = new WeakMap();
  function clips(a) {
    let v = clipCache.get(a);
    if (v === undefined) {
      const cs = getComputedStyle(a);
      v = cs.overflowX !== "visible" || cs.overflowY !== "visible";
      clipCache.set(a, v);
    }
    return v;
  }
  // Cut off by an ancestor that clips: a collapsed menu (height 0, overflow hidden) or a
  // panel scrolled out of view.
  function clippedAway(el, r) {
    let i = 0;
    for (let a = el.parentElement; a && a !== document.body && a !== document.documentElement && i < 20; a = a.parentElement, i++) {
      if (!clips(a)) continue;
      const p = a.getBoundingClientRect();
      if (p.width < 1 || p.height < 1 || r.bottom <= p.top || r.top >= p.bottom || r.right <= p.left || r.left >= p.right) return true;
    }
    return false;
  }

  function visible(el) {
    if (!el || SKIP.has(el.tagName)) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    // Off-canvas (a slide-out menu parked beside the page) or collapsed is not on screen.
    if (r.right <= 0 || r.left >= W() || clippedAway(el, r)) return false;
    if (el.closest("[inert]")) return false;
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true, checkOpacity: true, checkVisibilityCSS: true })) return false;
    if (el.closest("[data-dc-hidden]")) return false;
    return true;
  }

  function directChars(el) {
    let n = 0;
    for (const c of el.childNodes) if (c.nodeType === 3) n += c.textContent.replace(/\s+/g, " ").trim().length;
    if (el.tagName === "INPUT" && /^(submit|button)$/i.test(el.type)) n += (el.value || "").length;
    return n;
  }

  const px = (v) => parseFloat(v) || 0;
  const isHeading = (el) => /^H[1-6]$/.test(el.tagName) || el.getAttribute("role") === "heading";
  const ownBg = (cs) => (TRANSPARENT.test(cs.backgroundColor) ? null : cs.backgroundColor);
  function isButtonLike(el, cs) {
    if (el.tagName === "BUTTON" || el.getAttribute("role") === "button") return true;
    if (el.tagName === "INPUT" && /^(submit|button|reset)$/i.test(el.type)) return true;
    if (el.tagName === "A") {
      const hasBox = ownBg(cs) || (px(cs.borderTopWidth) > 0 && cs.borderTopStyle !== "none");
      return Boolean(hasBox && px(cs.paddingLeft) >= 6 && px(cs.paddingTop) >= 3);
    }
    return false;
  }

  function elements(root = document.body, limit = 8000) {
    const out = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT, {
      acceptNode: (n) => (SKIP.has(n.tagName) || n.closest("svg") && n.tagName !== "svg" ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    if (root !== document.body) out.push(root);
    let n;
    while ((n = walker.nextNode()) && out.length < limit) out.push(n);
    return out;
  }

  function rootBackground() {
    for (const el of [document.documentElement, document.body]) {
      const bg = ownBg(getComputedStyle(el));
      if (bg) return bg;
    }
    return "rgb(255, 255, 255)";
  }

  function bump(obj, key, field, by = 1) {
    if (key == null || key === "") return;
    const o = (obj[key] ??= {});
    if (field) o[field] = (o[field] || 0) + by;
    return o;
  }

  // Icon fonts draw pictures with letters; their text is not type.
  const ICON_FONT = /\bicon|awesome|material symbols|material icons|glyph|dashicons|ionicons|feather|fontello|icomoon|remixicon|phosphor|bootstrap-icons|lucide|tabler|boxicons|typicons|entypo|linearicons|simple-line|themify|et-line|socicon|^"?fa[srbl]?"?$|font ?awesome|fa-(solid|regular|brands)/i;
  const firstFamily = (stack) => String(stack).split(",")[0].trim().replace(/^["']|["']$/g, "");
  function isIconText(el, cs) {
    if (ICON_FONT.test(firstFamily(cs.fontFamily))) return true;
    const t = [...el.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join("").trim();
    return Boolean(t) && /^[\uE000-\uF8FF\s]+$/.test(t);
  }

  // Characters of type an element sets directly: none when the text is too small to read
  // (font-size: 0 hides a label) or drawn in an icon font.
  function typeChars(el, cs) {
    const n = directChars(el);
    return n && (px(cs.fontSize) < 6 || isIconText(el, cs)) ? 0 : n;
  }

  // A CSS color as sRGB 0-255 with alpha, read back from a 1x1 canvas, so the browser does the
  // parsing: oklch(), color(display-p3 ...), lab() and the rest come out as sRGB, as they are
  // shown. Null for a value the browser doesn't take as a color.
  const rgbaCache = new Map();
  let paint = null;
  function rgba(color) {
    if (!color) return null;
    if (rgbaCache.has(color)) return rgbaCache.get(color);
    let out = null;
    try {
      paint ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
      paint.fillStyle = "#010203";
      paint.fillStyle = color;
      if (paint.fillStyle !== "#010203" || /^#010203$/i.test(color)) {
        paint.clearRect(0, 0, 1, 1);
        paint.fillRect(0, 0, 1, 1);
        const d = paint.getImageData(0, 0, 1, 1).data;
        out = { r: d[0], g: d[1], b: d[2], a: d[3] / 255 };
      }
    } catch {
      const m = String(color).match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
      if (m) out = { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4] };
    }
    rgbaCache.set(color, out);
    return out;
  }

  // The background a text actually sits on, as sRGB: the backgrounds of the element and its
  // ancestors laid over each other, from the white page up. A translucent band over a dark
  // section reads as dark; a translucent one over the page reads as nearly the page.
  const bgCache = new Map();
  function effectiveBg(el) {
    const chain = [];
    let under = null;
    for (let a = el; a; a = a.parentElement) {
      if (bgCache.has(a)) {
        under = bgCache.get(a);
        break;
      }
      chain.push(a);
    }
    under ??= { r: 255, g: 255, b: 255 };
    for (const a of chain.reverse()) {
      const c = rgba(ownBg(getComputedStyle(a)));
      if (c && c.a > 0) under = { r: c.r * c.a + under.r * (1 - c.a), g: c.g * c.a + under.g * (1 - c.a), b: c.b * c.a + under.b * (1 - c.a) };
      bgCache.set(a, under);
    }
    return under;
  }
  // Whether a text sits on a picture rather than a flat color: a background image or gradient
  // on it or an ancestor, or an image, video or canvas laid under its middle, below the
  // nearest opaque flat background. Its computed background then says nothing about how light
  // it is; the Node side reads that off the screenshot instead.
  const layerCache = new Map();
  function layerOf(a) {
    let f = layerCache.get(a);
    if (!f) {
      const cs = getComputedStyle(a);
      const c = rgba(ownBg(cs));
      const media = [...a.querySelectorAll("img, video, canvas")].slice(0, 60).filter((m) => {
        const ms = getComputedStyle(m);
        return ms.visibility !== "hidden" && Number(ms.opacity) > 0.2;
      }).map((m) => ({ m, r: m.getBoundingClientRect() })).filter((x) => x.r.width >= 40 && x.r.height >= 20);
      f = { picture: /url\(|gradient\(/i.test(cs.backgroundImage || ""), opaque: Boolean(c && c.a >= 0.99), media };
      layerCache.set(a, f);
    }
    return f;
  }
  function imageBehind(el) {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (let a = el, i = 0; a && a !== document.documentElement && i < 25; a = a.parentElement, i++) {
      const f = layerOf(a);
      if (f.picture) return true;
      if (a !== el && f.media.some(({ m, r: mr }) => !el.contains(m) && !m.contains(el) && cx >= mr.left && cx <= mr.right && cy >= mr.top && cy <= mr.bottom)) return true;
      if (f.opaque) return false;
    }
    return false;
  }

  // Relative luminance (WCAG) of an sRGB color: 0 for black, 1 for white.
  function luminance(c) {
    if (!c) return 1;
    const f = (v) => {
      const x = v / 255;
      return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }

  // Style statistics of the visible page, for the tokens. Hidden text, text too small to read
  // and icon-font glyphs are left out.
  function stats() {
    const s = { colors: {}, pairs: {}, fontSizes: {}, lineHeights: {}, families: {}, weights: {}, spacing: {}, radii: {}, shadows: {}, borderWidths: {} };
    for (const el of elements()) {
      if (!visible(el)) continue;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const chars = typeChars(el, cs);
      const heading = isHeading(el);
      const button = isButtonLike(el, cs);
      const link = el.tagName === "A";
      const bg = ownBg(cs);
      if (chars) {
        const c = bump(s.colors, cs.color, "text", chars);
        // How light the background under this text is, summed per character, so a color used
        // mostly on dark bands can be told from one used on the page itself. Text on a
        // picture is left to the screenshot: a few of its boxes are kept, and the Node side
        // (extract.mjs backdropLight) adds their brightness for all of it.
        if (imageBehind(el)) {
          c.bgPendingChars = (c.bgPendingChars || 0) + chars;
          if ((c.bgSamples ??= []).length < 40) c.bgSamples.push({ ...absBox(el), chars, fallback: luminance(effectiveBg(el)) });
        } else c.bgLum = (c.bgLum || 0) + luminance(effectiveBg(el)) * chars;
        if (link) c.link = (c.link || 0) + 1;
        if (heading) c.heading = (c.heading || 0) + 1;
        const size = String(Math.round(px(cs.fontSize) * 10) / 10);
        const f = bump(s.fontSizes, size, "chars", chars);
        f.count = (f.count || 0) + 1;
        if (heading) f.heading = (f.heading || 0) + chars;
        else if (!button) f.body = (f.body || 0) + chars;
        if (cs.lineHeight !== "normal") bump(s.lineHeights, String(Math.round((px(cs.lineHeight) / px(cs.fontSize)) * 100) / 100), "count");
        const fam = bump(s.families, cs.fontFamily, "chars", chars);
        if (heading) fam.heading = (fam.heading || 0) + chars;
        else fam.body = (fam.body || 0) + chars;
        const wkey = `w${parseInt(cs.fontWeight, 10) || 400}`;
        fam[wkey] = (fam[wkey] || 0) + chars;
        bump(s.weights, cs.fontWeight, "chars", chars);
      }
      if (bg) {
        const c = bump(s.colors, bg, "bg");
        c.bgArea = (c.bgArea || 0) + Math.round(r.width * Math.min(r.height, 4000));
        if (button) c.button = (c.button || 0) + 1;
        if (chars || button) bump(s.pairs, `${bg}|${cs.color}`, "count");
      } else if (button) bump(s.colors, cs.color, "button");
      for (const m of (cs.backgroundImage || "").matchAll(/(rgba?\([^)]*\)|#[0-9a-f]{3,8})/gi)) bump(s.colors, m[1], "bg");
      for (const side of ["Top", "Right", "Bottom", "Left"]) {
        const w = px(cs[`border${side}Width`]);
        if (w > 0 && cs[`border${side}Style`] !== "none" && !TRANSPARENT.test(cs[`border${side}Color`])) {
          bump(s.colors, cs[`border${side}Color`], "border");
          bump(s.borderWidths, String(w), "count");
        }
      }
      for (const prop of ["marginTop", "marginRight", "marginBottom", "marginLeft", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "rowGap", "columnGap"]) {
        const v = cs[prop];
        if (!v || v === "normal" || v === "auto") continue;
        const n = px(v);
        if (n > 0 && n <= 400) bump(s.spacing, String(Math.round(n)), "count");
      }
      for (const corner of ["borderTopLeftRadius", "borderTopRightRadius", "borderBottomRightRadius", "borderBottomLeftRadius"]) {
        const v = cs[corner].split(" ")[0];
        if (px(v) > 0) bump(s.radii, v.endsWith("%") ? v : String(Math.round(px(v))), "count");
      }
      if (cs.boxShadow && cs.boxShadow !== "none") bump(s.shadows, cs.boxShadow, "count");
    }
    const bodyCs = getComputedStyle(document.body);
    return { ...s, rootBg: rootBackground(), bodyColor: bodyCs.color, bodyFamily: bodyCs.fontFamily, bodySize: px(bodyCs.fontSize) };
  }

  // ---- sections -----------------------------------------------------------------------------

  // The children of el that stack as vertical bands: visible, at least 24px tall and 200px
  // wide, none beside another. Sections are bands of the page, so a narrow centered column
  // counts, and a row of columns is not a split.
  function bands(el) {
    const kids = [...el.children].filter((k) => {
      if (!visible(k)) return false;
      const r = k.getBoundingClientRect();
      return r.height >= 24 && r.width >= 200;
    });
    const rs = kids.map((k) => k.getBoundingClientRect());
    for (let i = 0; i < rs.length; i++) {
      for (let j = i + 1; j < rs.length; j++) {
        const overlapY = Math.min(rs[i].bottom, rs[j].bottom) - Math.max(rs[i].top, rs[j].top);
        const overlapX = Math.min(rs[i].right, rs[j].right) - Math.max(rs[i].left, rs[j].left);
        if (overlapY > 4 && overlapX < Math.min(rs[i].width, rs[j].width) * 0.5) return [];
      }
    }
    return kids;
  }

  function hasOwnLook(el) {
    const cs = getComputedStyle(el);
    return Boolean(ownBg(cs) || cs.backgroundImage !== "none" || cs.boxShadow !== "none" || px(cs.borderTopWidth) > 0 || px(cs.borderBottomWidth) > 0);
  }

  function pathOf(el) {
    const parts = [];
    while (el && el !== document.body && el.parentElement) {
      parts.unshift(`:nth-child(${[...el.parentElement.children].indexOf(el) + 1})`);
      el = el.parentElement;
    }
    return parts.length ? "body > " + parts.join(" > ") : "body";
  }

  function absBox(el) {
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) };
  }

  // The page's top-level visual blocks, in order: descend through single wrappers, then open
  // up <main> and tall plain wrappers into their own blocks.
  function findSections() {
    let container = document.body;
    for (let i = 0; i < 10; i++) {
      const kids = bands(container);
      const ch = container.getBoundingClientRect().height || 1;
      if (kids.length === 1 && kids[0].getBoundingClientRect().height >= ch * 0.6 && !/^(HEADER|FOOTER)$/.test(kids[0].tagName)) container = kids[0];
      else break;
    }
    let blocks = bands(container);
    const keep = (b) => /^(HEADER|FOOTER|NAV)$/.test(b.tagName) || ["banner", "contentinfo", "navigation"].includes(b.getAttribute("role"));
    for (let pass = 0; pass < 6; pass++) {
      const next = [];
      let changed = false;
      for (const b of blocks) {
        const kids = bands(b);
        const bh = b.getBoundingClientRect().height || 1;
        const covered = kids.reduce((s, k) => s + k.getBoundingClientRect().height, 0);
        const isMain = b.tagName === "MAIN" || b.getAttribute("role") === "main";
        const plain = !hasOwnLook(b) && !keep(b);
        // A plain wrapper around one block is that block.
        if ((isMain || plain) && kids.length === 1 && kids[0].getBoundingClientRect().height >= bh * 0.85) {
          next.push(kids[0]);
          changed = true;
          continue;
        }
        // <main>, or a tall plain wrapper, opens into its bands, unless that would cut it into
        // many small pieces (a long list, a FAQ). A wrapper far taller than the window opens
        // too, even with a background of its own: it is the page's body, not one section.
        const tall = bh > H();
        const veryTall = bh > H() * 2.5 && !keep(b) && kids.length >= 3;
        const fewAndBig = kids.length >= 2 && kids.length <= (veryTall ? 30 : 10) && covered / kids.length >= 100;
        if ((isMain || (plain && tall) || veryTall) && fewAndBig && covered >= bh * 0.6) {
          next.push(...kids);
          changed = true;
        } else next.push(b);
      }
      blocks = next;
      if (!changed) break;
    }
    // Blocks drawn on top of each other (a fixed header over the hero) stay separate; blocks
    // fully inside another are dropped.
    blocks = blocks.filter((b, i) => !blocks.some((o, j) => j !== i && o.contains(b)));
    const out = [];
    let n = 0;
    // The footer: a <footer> or contentinfo band; else a band near the end that holds a real
    // footer (not a quote's attribution); else, of the last two bands, one full of links.
    const isFooter = (el) => el.tagName === "FOOTER" || el.getAttribute("role") === "contentinfo";
    const holdsFooter = (el) => [...el.querySelectorAll("footer, [role=contentinfo]")].some((f) => !f.closest("blockquote, figure, article, aside") && f.getBoundingClientRect().height >= el.getBoundingClientRect().height * 0.5);
    let footerAt = blocks.findIndex(isFooter);
    if (footerAt < 0) footerAt = blocks.findIndex((b, i) => i >= blocks.length - 2 && holdsFooter(b));
    if (footerAt < 0 && blocks.length >= 3) {
      const tail = [blocks.length - 1, blocks.length - 2].map((i) => [i, blocks[i].querySelectorAll("a[href]").length]).sort((a, b) => b[1] - a[1])[0];
      if (tail[1] >= 3) footerAt = tail[0];
    }
    blocks.forEach((el, i) => {
      const box = absBox(el);
      const first = i === 0;
      let name;
      if ((el.tagName === "HEADER" || el.getAttribute("role") === "banner" || (first && el.querySelector("nav") && box.h < 260)) && !out.some((s) => s.name === "header")) name = "header";
      else if (i === footerAt && !out.some((s) => s.name === "footer")) name = "footer";
      else if (el.tagName === "NAV" && !out.some((s) => s.name === "nav")) name = "nav";
      else {
        n++;
        name = n === 1 && box.y < H() * 1.2 && box.h >= 160 && box.h <= H() * 1.5 ? "hero" : `section-${n}`;
      }
      el.setAttribute("data-dc-ref", name);
      out.push({ name, path: pathOf(el), box, tag: el.tagName.toLowerCase() });
    });
    return out;
  }

  // The same blocks at another width: by the path found at the first width.
  function resolveSections(list) {
    return list.map((s) => {
      let el = null;
      try { el = document.querySelector(s.path); } catch {}
      if (el) el.setAttribute("data-dc-ref", s.name);
      return { name: s.name, found: Boolean(el), hidden: !el || !visible(el), box: el && visible(el) ? absBox(el) : null };
    });
  }

  function cloneSections() {
    return [...document.querySelectorAll("[data-dc-section]")].map((el) => ({
      name: el.getAttribute("data-dc-section"),
      hidden: !visible(el),
      box: visible(el) ? absBox(el) : null,
    }));
  }

  // Shingles of each section's structure, for giving one section the same name on every page.
  function sectionSigs() {
    const out = {};
    const STRUCT = /^(SECTION|ARTICLE|ASIDE|NAV|HEADER|FOOTER|H[1-6]|UL|OL|LI|FORM|IMG|PICTURE|FIGURE|P|A|BUTTON|INPUT|BLOCKQUOTE|TIME)$/;
    const tagOf = (el) => (STRUCT.test(el.tagName) ? el.tagName.toLowerCase() : el.children.length >= 2 ? "div+" : "div");
    for (const el of document.querySelectorAll("[data-dc-ref]")) {
      const set = new Set([`root:${tagOf(el)}`]);
      for (const d of elements(el, 1500)) {
        if (d === el || !visible(d)) continue;
        const p = d.parentElement;
        set.add(`${p === el ? "^" : tagOf(p)}>${tagOf(d)}`);
      }
      out[el.getAttribute("data-dc-ref")] = [...set];
    }
    return out;
  }

  function renameSections(map) {
    const els = [...document.querySelectorAll("[data-dc-ref]")];
    for (const el of els) {
      const from = el.getAttribute("data-dc-ref");
      if (map[from]) el.setAttribute("data-dc-ref", map[from]);
    }
    return true;
  }

  function sectionEl(attr, name) {
    return document.querySelector(`[${attr}="${CSS.escape(name)}"]`);
  }

  // What the self-check compares: size, background, padding, text styles, radii, shadows, counts.
  function profile({ attr, name }) {
    const el = sectionEl(attr, name);
    if (!el || !visible(el)) return null;
    const cs = getComputedStyle(el);
    let bg = null;
    for (let a = el; a && !bg; a = a.parentElement) bg = ownBg(getComputedStyle(a));
    const texts = {}, radii = {}, shadows = {};
    const counts = { img: 0, button: 0, heading: 0, link: 0, input: 0 };
    for (const d of elements(el, 4000)) {
      if (!visible(d)) continue;
      const dcs = getComputedStyle(d);
      const chars = typeChars(d, dcs);
      if (chars) {
        const t = {
          size: Math.round(px(dcs.fontSize) * 10) / 10,
          weight: parseInt(dcs.fontWeight, 10) || 400,
          family: dcs.fontFamily.split(",")[0].trim().replace(/^["']|["']$/g, ""),
          color: dcs.color,
          lineHeight: dcs.lineHeight === "normal" ? null : Math.round(px(dcs.lineHeight)),
          tag: isHeading(d) ? "heading" : isButtonLike(d, dcs) ? "button" : d.tagName === "A" ? "link" : "text",
        };
        const key = [t.size, t.weight, t.family, t.color, t.lineHeight, t.tag].join("|");
        (texts[key] ??= { ...t, chars: 0 }).chars += chars;
      }
      const rad = dcs.borderTopLeftRadius.split(" ")[0];
      if (px(rad) > 0) radii[rad] = (radii[rad] || 0) + 1;
      if (dcs.boxShadow !== "none") shadows[dcs.boxShadow] = (shadows[dcs.boxShadow] || 0) + 1;
      const r = d.getBoundingClientRect();
      if (/^(IMG|PICTURE|VIDEO|CANVAS)$/.test(d.tagName) || (d.tagName === "svg" && r.width >= 32 && r.height >= 32) || (/url\(/.test(dcs.backgroundImage) && r.width * r.height >= 2500)) counts.img++;
      if (isButtonLike(d, dcs)) counts.button++;
      else if (d.tagName === "A") counts.link++;
      if (isHeading(d)) counts.heading++;
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(d.tagName) && !/^(submit|button|hidden)$/i.test(d.type || "")) counts.input++;
    }
    return {
      box: absBox(el),
      bg: bg || rootBackground(),
      padding: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map(px),
      texts: Object.values(texts),
      radii,
      shadows,
      counts,
    };
  }

  // Icon-sized: up to 64 px each way, and not a speck (a spacer or a tracking pixel).
  const iconSized = (r) => Math.max(r.width, r.height) <= 64 && Math.min(r.width, r.height) >= 6;
  // A logo: in the header, nav, footer or a banner, no taller than 120 px, and either inside a
  // link to the home page or called a logo or brand in its own or a near ancestor's id, class
  // or alt text.
  function logoish(d, r) {
    if (r.height > 120 || !d.closest("header, nav, footer, [role=banner]")) return false;
    const a = d.closest("a[href]");
    if (a) {
      try {
        const u = new URL(attrOf(a, "href"), location.href);
        if (u.origin === location.origin && /^\/(index\.\w+)?$/.test(u.pathname)) return true;
      } catch {}
    }
    for (let x = d, i = 0; x && i < 4; x = x.parentElement, i++) if (/logo|brand/i.test(`${idOf(x)} ${attrOf(x, "class")} ${attrOf(x, "alt")} ${attrOf(x, "aria-label")}`)) return true;
    return false;
  }

  // A brand-free description of a section's content, to build it from: what kind of block,
  // how long its text runs, how big its images are. No text is copied.
  function outline({ attr, name }) {
    const el = sectionEl(attr, name);
    if (!el || !visible(el)) return null;
    const items = [];
    for (const d of elements(el, 3000)) {
      // The section itself counts only when it is the image (a band that is one photo).
      if ((d === el && !/^(IMG|PICTURE|VIDEO|CANVAS)$/.test(d.tagName)) || !visible(d)) continue;
      const dcs = getComputedStyle(d);
      const r = d.getBoundingClientRect();
      const text = (d.innerText || "").replace(/\s+/g, " ").trim();
      if (isHeading(d)) items.push({ kind: `h${d.tagName[1] || 2}`, chars: text.length, size: px(dcs.fontSize) });
      else if (d.tagName === "P" && text) items.push({ kind: "paragraph", chars: text.length });
      else if (isButtonLike(d, dcs)) items.push({ kind: "button", chars: text.length, w: Math.round(r.width), h: Math.round(r.height) });
      else if (/^(UL|OL)$/.test(d.tagName)) items.push({ kind: "list", items: d.querySelectorAll(":scope > li").length });
      else if (/^(IMG|PICTURE|VIDEO|CANVAS|svg)$/.test(d.tagName) || (/url\(/.test(dcs.backgroundImage) && (r.width * r.height >= 2500 || (iconSized(r) && !text)))) {
        if (d.tagName === "IMG" && d.closest("picture")) continue;
        const logo = logoish(d, r);
        const size = { w: Math.round(r.width), h: Math.round(r.height), box: absBox(d) };
        // An icon: an image or SVG up to 64 px that isn't the logo. Its placeholder is a glyph
        // in its color, so it stays in the layout score; a photo's is a flat box.
        if (d.tagName !== "VIDEO" && !logo && iconSized(r)) items.push({ kind: "icon", ...size });
        else if (d.tagName === "svg") {
          if (logo || (r.width >= 32 && r.height >= 32)) items.push({ kind: "graphic", ...size, logo });
        } else if (Math.min(r.width, r.height) >= 6) items.push({ kind: d.tagName === "VIDEO" ? "video" : "image", ...size, logo });
      }
      else if (/^(INPUT|SELECT|TEXTAREA)$/.test(d.tagName) && d.type !== "hidden") items.push({ kind: "field", type: d.type || d.tagName.toLowerCase(), w: Math.round(r.width) });
    }
    // The widest row of side-by-side children: cards, columns, logos.
    let row = null;
    for (const d of elements(el, 3000)) {
      const kids = [...d.children].filter(visible);
      if (kids.length < 2) continue;
      const tops = kids.map((k) => Math.round(k.getBoundingClientRect().top));
      const sameRow = kids.filter((k, i) => Math.abs(tops[i] - tops[0]) <= 4);
      if (sameRow.length >= 2 && (!row || sameRow.length > row.count)) {
        const rs = sameRow.map((k) => k.getBoundingClientRect());
        row = { count: sameRow.length, itemWidth: Math.round(rs[0].width), gap: Math.round(rs[1].left - rs[0].right), rows: Math.ceil(kids.length / sameRow.length) };
      }
    }
    return { items: items.slice(0, 80), row };
  }

  // Icon-sized links of a section, for its social icons: each one's box, the icon's color, its
  // own background, and the probe that measured its hover look. The address goes back to Node
  // only to tell the platform, which is all that is kept; the site's icon markup is never read.
  function iconLinks({ attr, name }) {
    const el = sectionEl(attr, name);
    if (!el || !visible(el)) return [];
    // The look key probes() uses, so an icon link finds the probe that measured its look.
    const lookKey = (a, cs) => [isButtonLike(a, cs) ? "button" : "link", cs.color, cs.backgroundColor, cs.borderTopColor, cs.borderTopWidth, cs.borderTopLeftRadius, cs.fontSize, cs.fontWeight, cs.paddingTop, cs.paddingLeft, cs.textDecorationLine].join("|");
    const probed = new Map();
    for (const p of document.querySelectorAll("[data-dc-probe]")) probed.set(lookKey(p, getComputedStyle(p)), p.getAttribute("data-dc-probe"));
    const out = [];
    for (const a of el.querySelectorAll("a[href]")) {
      if (out.length >= 40 || !visible(a)) continue;
      const r = a.getBoundingClientRect();
      if (r.width < 8 || r.height < 8 || r.width > 96 || r.height > 96) continue;
      const cs = getComputedStyle(a);
      const g = glyphIn(a);
      out.push({
        href: a.href,
        // The link's box, and the glyph's own: null when the link draws it some way the page
        // doesn't show (a pseudo-element), and the Node side finds it in the screenshot.
        box: absBox(a),
        iconBox: g.el ? absBox(g.el) : null,
        iconKind: g.kind,
        // The glyph's color, when its style says it for sure; otherwise null, and the Node side
        // reads it off the screenshot.
        color: g.color,
        bg: ownBg(cs),
        radius: ownBg(cs) ? cs.borderTopLeftRadius : null,
        probe: probed.get(lookKey(a, cs)) || null,
      });
    }
    return out;
  }

  // Each section's images, SVGs, videos and canvases with their boxes, shown or not (moved
  // aside, see-through, never loaded), so the Node side can find a row of them the screenshot
  // shows blank: a carousel, a lazy row, an animation that never ran. Ones hidden on purpose
  // (visibility, a closed menu) and the overlays hidden for screenshots are left out.
  function sectionMedia({ attr }) {
    const out = {};
    for (const sec of document.querySelectorAll(`[${attr}]`)) {
      const list = [];
      for (const m of sec.querySelectorAll("img, svg, video, canvas")) {
        if (list.length >= 200) break;
        if (m.localName === "svg" && m.parentElement?.closest("svg")) continue;
        if (m.closest("[data-dc-hidden]")) continue;
        if (m.checkVisibility && !m.checkVisibility({ visibilityProperty: true })) continue;
        const r = m.getBoundingClientRect();
        if (r.width < 16 || r.height < 12) continue;
        list.push({ kind: m.localName === "img" ? "image" : m.localName, ...absBox(m) });
      }
      if (list.length) out[attrOf(sec, attr)] = list;
    }
    return out;
  }

  // The glyph a link shows and its color: an inline SVG (the fill, or stroke, of its largest
  // painted shape, currentColor resolved), an <img> or an element painted with a CSS image or
  // mask (their color comes from the screenshot), or an icon-font character (its text color).
  // A filter, blend mode or opacity between the glyph and the link changes what is painted,
  // so the color is then left to the screenshot too.
  const NOT_DRAWN = new Set(["defs", "clippath", "mask", "symbol", "pattern", "marker", "lineargradient", "radialgradient", "filter"]);
  function glyphIn(a) {
    const sized = (e) => {
      const r = e.getBoundingClientRect();
      return r.width >= 4 && r.height >= 4 && visible(e);
    };
    const painted = (v, cs) => {
      if (!v || v === "none" || TRANSPARENT.test(v) || /^url\(/.test(v)) return null;
      return /currentcolor/i.test(v) ? cs.color : v;
    };
    const altered = (e) => {
      for (let x = e; x && x !== a.parentElement; x = x.parentElement) {
        const xs = getComputedStyle(x);
        if ((xs.filter && xs.filter !== "none") || (xs.mixBlendMode && xs.mixBlendMode !== "normal") || Number(xs.opacity) < 0.98) return true;
      }
      return false;
    };
    const svg = [...a.querySelectorAll("svg")].find(sized);
    if (svg) {
      let best = null;
      for (const s of svg.querySelectorAll("path, circle, rect, polygon, polyline, ellipse, line, text, use")) {
        let hidden = false;
        for (let x = s.parentElement; x && x !== svg; x = x.parentElement) if (NOT_DRAWN.has((x.localName || "").toLowerCase())) hidden = true;
        if (hidden) continue;
        const sr = s.getBoundingClientRect();
        const area = sr.width * sr.height;
        if (!area) continue;
        const scs = getComputedStyle(s);
        if (scs.display === "none" || scs.visibility === "hidden" || Number(scs.opacity) < 0.05) continue;
        // A <use> draws a shape kept elsewhere, in colors its style may not say: unsure.
        const fill = s.localName === "use" ? undefined : Number(scs.fillOpacity) > 0.05 ? painted(scs.fill, scs) : null;
        const stroke = s.localName === "use" ? undefined : parseFloat(scs.strokeWidth) >= 1 && Number(scs.strokeOpacity) > 0.05 ? painted(scs.stroke, scs) : null;
        if (fill === null && stroke === null) continue;
        if (!best || area > best.area) best = { area, color: fill ?? stroke ?? null };
      }
      return { el: svg, kind: "svg", color: best?.color && !altered(svg) && Number(getComputedStyle(svg).opacity) >= 0.98 ? best.color : null };
    }
    const img = [...a.querySelectorAll("img")].find(sized);
    if (img) return { el: img, kind: "img", color: null };
    const urlOf = (cs) => /url\(/.test(`${cs.backgroundImage} ${cs.maskImage || ""} ${cs.webkitMaskImage || ""}`);
    for (const e of a.querySelectorAll("*")) if (sized(e) && urlOf(getComputedStyle(e))) return { el: e, kind: "css", color: null };
    // An icon font: an element whose only content is a ::before character.
    const pseudo = (e) => {
      const c = getComputedStyle(e, "::before").content;
      return c && c !== "none" && c !== "normal" && c !== '""';
    };
    for (const e of a.querySelectorAll("*")) {
      if (sized(e) && !e.textContent.trim() && pseudo(e)) return { el: e, kind: "font", color: altered(e) ? null : getComputedStyle(e, "::before").color };
    }
    if (!a.textContent.trim() && pseudo(a)) return { el: null, kind: "font", color: altered(a) ? null : getComputedStyle(a, "::before").color };
    // Letters only (an "f" or "in" set as text): the link's own text color.
    if (a.textContent.trim()) return { el: null, kind: "text", color: altered(a) ? null : getComputedStyle(a).color };
    return { el: null, kind: null, color: null };
  }

  // ---- page facts for discovery ---------------------------------------------------------------

  function links() {
    const out = { nav: [], footer: [], body: [] };
    for (const a of document.querySelectorAll("a[href]")) {
      const href = a.href;
      if (!href || href.startsWith("javascript:")) continue;
      if (a.closest("nav, header, [role=navigation], [role=banner]")) out.nav.push(href);
      else if (a.closest("footer, [role=contentinfo]")) out.footer.push(href);
      else out.body.push(href);
    }
    return out;
  }

  // Shingles of the page's structure below its header and footer, for grouping templates.
  function signature(sections) {
    const set = new Set();
    const middle = sections.filter((s) => s.name !== "header" && s.name !== "footer" && s.name !== "nav");
    set.add(`blocks:${Math.min(middle.length, 12)}`);
    const STRUCT = /^(SECTION|ARTICLE|ASIDE|MAIN|H[1-6]|UL|OL|LI|FORM|IMG|PICTURE|FIGURE|TABLE|P|A|BUTTON|INPUT|TEXTAREA|SELECT|VIDEO|BLOCKQUOTE|PRE|DL|NAV|TIME)$/;
    const tagOf = (el) => (STRUCT.test(el.tagName) ? el.tagName.toLowerCase() : el.children.length >= 2 ? "div+" : "div");
    for (const s of middle) {
      const root = document.querySelector(`[data-dc-ref="${CSS.escape(s.name)}"]`);
      if (!root) continue;
      for (const el of elements(root, 2500)) {
        if (!visible(el)) continue;
        const p = el.parentElement, g = p?.parentElement;
        if (!p) continue;
        set.add(`${g ? tagOf(g) : ""}>${tagOf(p)}>${tagOf(el)}`);
      }
    }
    for (const sel of ["form", "article", "table", "h1", "time", "aside", "pre", "video", "input"]) {
      const n = document.querySelectorAll(`body ${sel}`).length;
      if (n) set.add(`has:${sel}:${n > 3 ? "many" : n}`);
    }
    return [...set];
  }

  function namesAndAssets() {
    const classes = new Set(), ids = new Set(), assets = new Set();
    for (const el of document.querySelectorAll("*")) {
      // Never the names this code adds itself.
      const id = idOf(el);
      if (id && !id.startsWith("__dc")) ids.add(id);
      for (const c of classesOf(el)) if (!c.startsWith("__dc")) classes.add(c);
      for (const attr of ["src", "href", "poster", "data-src"]) {
        const v = el.getAttribute?.(attr);
        if (v && !/^(#|mailto:|tel:|javascript:|data:)/.test(v)) {
          try { assets.add(new URL(v, location.href).href); } catch {}
        }
      }
    }
    return { classes: [...classes].slice(0, 5000), ids: [...ids].slice(0, 2000), assets: [...assets].slice(0, 2000) };
  }

  function frames() {
    return [...document.querySelectorAll("iframe")].map((f) => {
      const r = f.getBoundingClientRect();
      return { src: f.src || "", width: Math.round(r.width), height: Math.round(r.height), box: absBox(f), visible: visible(f), badge: Boolean(f.closest(".grecaptcha-badge")) };
    });
  }

  // The page's visible text, for the scanner's copied-text check. Never goes into a deliverable.
  function visibleText() {
    return (document.body?.innerText || "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, 400000);
  }

  // Where a site writes its own names: titles, meta descriptions, headings, navigation, alt text.
  function nameSources() {
    const meta = (sel) => document.querySelector(sel)?.getAttribute("content") || "";
    const texts = [document.title, meta('meta[property="og:title"]'), meta('meta[property="og:site_name"]'), meta('meta[property="og:description"]'), meta('meta[name="description"]')];
    for (const el of document.querySelectorAll("h1, h2, h3, h4, nav a, header a, footer a, [role=navigation] a")) texts.push((el.innerText || "").trim());
    for (const img of document.querySelectorAll("img[alt]")) texts.push(img.alt);
    return texts.filter(Boolean).map((t) => t.slice(0, 300)).slice(0, 3000);
  }

  function facts() {
    const sections = findSections();
    const meta = (sel) => document.querySelector(sel)?.getAttribute("content") || null;
    return {
      title: document.title,
      siteName: meta('meta[property="og:site_name"]') || meta('meta[name="application-name"]'),
      lang: document.documentElement.lang || null,
      links: links(),
      sections,
      signature: signature(sections),
      stats: stats(),
      frames: frames(),
      text: (document.body?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 4000),
      nameSources: nameSources(),
      height: document.documentElement.scrollHeight,
      ...namesAndAssets(),
    };
  }

  // CSS custom properties and @font-face rules from the stylesheets the page can read, and the
  // addresses of the ones it can't (cross-origin), to fetch from Node.
  function cssFacts() {
    const props = {}, fontFaces = [], unreadable = [], sheets = [];
    const walk = (rules, sheetHref) => {
      for (const r of rules) {
        if (r.style && r.constructor.name !== "CSSFontFaceRule") {
          for (let i = 0; i < r.style.length; i++) {
            const name = r.style[i];
            if (name.startsWith("--")) (props[name] ??= []).push({ value: r.style.getPropertyValue(name).trim(), selector: r.selectorText || "", sheet: sheetHref });
          }
        }
        if (r.constructor.name === "CSSFontFaceRule") {
          fontFaces.push({ family: r.style.getPropertyValue("font-family").replace(/^["']|["']$/g, "").trim(), src: r.style.getPropertyValue("src"), weight: r.style.getPropertyValue("font-weight"), style: r.style.getPropertyValue("font-style"), sheet: sheetHref });
        }
        if (r.cssRules) walk(r.cssRules, sheetHref);
      }
    };
    for (const sheet of document.styleSheets) {
      if (sheet.href) sheets.push(sheet.href);
      let rules;
      try { rules = sheet.cssRules; } catch { unreadable.push(sheet.href); continue; }
      if (rules) walk(rules, sheet.href || "inline");
    }
    const rootCs = getComputedStyle(document.documentElement);
    const computed = {};
    for (const name of Object.keys(props)) computed[name] = rootCs.getPropertyValue(name).trim();
    const loaded = [...document.fonts].filter((f) => f.status === "loaded").map((f) => ({ family: f.family.replace(/^["']|["']$/g, ""), weight: f.weight, style: f.style }));
    const inline = [...document.querySelectorAll("style")].map((s) => s.textContent || "");
    return { props, computed, fontFaces, unreadable: unreadable.filter(Boolean), sheets, loaded, inline };
  }

  // ---- getting the page ready for a screenshot ----------------------------------------------

  const OVERLAY = /cookie|consent|gdpr|ccpa|onetrust|cookiebot|didomi|usercentrics|truste|osano|termly|iubenda|quantcast|klaro|cmp-|privacy-banner|newsletter-popup|popup|modal|lightbox|intercom|drift|crisp|hubspot-messages|zendesk|tawk|livechat|chat-widget|olark|tidio|freshchat|qualified/i;

  // Display ads: frames from ad servers, the usual ad slot markup, and ad containers named so.
  const AD_HOST = /(^|\.)(doubleclick\.net|googlesyndication\.com|googleadservices\.com|adservice\.google\.[a-z.]+|amazon-adsystem\.com|adnxs\.com|criteo\.(com|net)|taboola\.com|outbrain\.com|pubmatic\.com|rubiconproject\.com|openx\.net|adsrvr\.org|moatads\.com|teads\.tv|sharethrough\.com|media\.net|yieldmo\.com|3lift\.com|triplelift\.com|33across\.com|gumgum\.com|kargo\.com|casalemedia\.com|indexww\.com|smartadserver\.com|adform\.net|lijit\.com|sovrn\.com|carbonads\.(com|net)|buysellads\.(com|net)|ezoic\.net|ezojs\.com|mediavine\.com|adthrive\.com|raptive\.com|freestar\.(com|io)|primis\.tech|connatix\.com|nativo\.com|zergnet\.com|revcontent\.com|mgid\.com|adsafeprotected\.com|serving-sys\.com|flashtalking\.com|innovid\.com|springserve\.com|spotxchange\.com|adsystem\.com|adroll\.com|bidswitch\.net|yieldlove\.com|seedtag\.com|kevel\.co|adzerk\.net|ads-twitter\.com)$/i;
  const AD_WORDS = new Set(["ad", "ads", "advert", "adverts", "advertisement", "advertisements", "advertising", "adslot", "adunit", "adbox", "adcontainer", "adwrapper", "adzone", "adspace", "adsense", "adsbygoogle", "dfp", "taboola", "outbrain", "sponsorad", "googlead", "googleads"]);
  const AD_ID = /^(div-gpt-ad|gpt-ad|google_ads|dfp-|ad-slot|adslot|ad_unit|aswift_)/i;
  const AD_LABEL = /^(advertisement|advertisements|ad|ads|sponsored|sponsored content|anzeige|publicit[eé]|publicidad|pubblicit[aà])$/i;
  const tokensOf = (el) => `${idOf(el)} ${attrOf(el, "class")}`.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  function frameHost(f) {
    try {
      return new URL(f.src, location.href).hostname;
    } catch {
      return "";
    }
  }
  // Content an ad container never holds: a heading, or real reading text.
  function holdsContent(el) {
    if (el.querySelector("h1, h2, article, main")) return true;
    const text = (el.innerText || "").replace(/advertisement|sponsored/gi, "").replace(/\s+/g, " ").trim();
    return text.length > 160;
  }
  function isAd(el) {
    if (el === document.body || el === document.documentElement) return false;
    if (el.tagName === "IFRAME") return AD_HOST.test(frameHost(el)) || /^(google_ads_iframe|aswift_)/i.test(idOf(el));
    if (el.matches("ins.adsbygoogle, [data-ad-slot], [data-ad-unit], [data-adunit], [data-ad-client], [data-google-query-id], [aria-label='Advertisement' i], [data-ad]")) return !holdsContent(el);
    if (AD_ID.test(idOf(el))) return !holdsContent(el);
    const t = tokensOf(el);
    if (t.some((w) => AD_WORDS.has(w)) || t.join("").match(/^(sponsorad|googlead)/)) return !holdsContent(el);
    if (el.children.length <= 1 && (el.textContent || "").length < 40 && AD_LABEL.test((el.innerText || "").trim()) && el.getBoundingClientRect().height < 48) return true;
    return false;
  }
  // The ad and the box around it that holds nothing else, so no empty slot is left behind.
  function adBox(el) {
    let box = el;
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const others = [...p.children].filter((c) => c !== box && visible(c) && !(c.innerText || "").trim().match(AD_LABEL) && (c.innerText || "").trim());
      if (others.length || holdsContent(p) || p.getBoundingClientRect().height > box.getBoundingClientRect().height + 80) break;
      box = p;
    }
    return box;
  }

  // Holds a visible close control: a button or link that says close, dismiss, no thanks or
  // shows a cross, by its text, label, title, id or class. Never clicked.
  const CLOSE_TEXT = /^(×|✕|✖|╳|x|close|dismiss|no,? thanks|not now)$/i;
  function closable(el) {
    for (const b of [...el.querySelectorAll("button, [role=button], a, [aria-label], [class*=close i], [class*=dismiss i]")].slice(0, 200)) {
      if (!visible(b)) continue;
      if (CLOSE_TEXT.test((b.innerText || b.textContent || "").trim()) || /close|dismiss/i.test(`${attrOf(b, "aria-label")} ${attrOf(b, "title")} ${idOf(b)} ${attrOf(b, "class")}`)) return true;
    }
    return false;
  }
  // A see-through but painted color: a dimming layer.
  function translucent(color) {
    const m = /rgba?\(([^)]+)\)/.exec(color || "");
    if (!m) return false;
    const parts = m[1].split(/[\s,/]+/).filter(Boolean);
    const a = parts.length > 3 ? parseFloat(parts[3]) : 1;
    return a >= 0.2 && a < 1;
  }

  function describe(el) {
    const r = el.getBoundingClientRect();
    return { tag: el.tagName.toLowerCase(), box: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } };
  }

  // Cookie banners, consent dialogs, newsletter pop-ups and chat bubbles: hidden with CSS for
  // the screenshots. Never clicked, never accepted.
  function hideOverlays() {
    const hidden = [];
    const hide = (el, reason) => {
      if (el.hasAttribute("data-dc-hidden")) return;
      el.setAttribute("data-dc-hidden", reason);
      hidden.push({ reason, ...describe(el) });
    };
    // Ads first, wherever they sit: in the page or floating over it.
    for (const el of [...document.querySelectorAll("iframe"), ...elements(document.body, 12000)]) {
      if (el.closest("[data-dc-hidden]") || !el.isConnected) continue;
      if (isAd(el)) hide(el.tagName === "IFRAME" ? adBox(el) : el, "ad");
    }
    // The reCAPTCHA badge, an invisible CAPTCHA's corner logo: not part of the design.
    for (const el of document.querySelectorAll(".grecaptcha-badge, iframe[src*='recaptcha'][src*='size=invisible']")) if (!el.closest("[data-dc-hidden]")) hide(el.closest(".grecaptcha-badge") || el, "badge");
    for (const el of elements(document.body, 12000)) {
      if (el.closest("[data-dc-hidden]")) continue;
      const cs = getComputedStyle(el);
      const fixed = cs.position === "fixed" || cs.position === "sticky";
      const dialog = el.matches("[aria-modal=true], dialog[open], [role=dialog], [role=alertdialog]");
      // A backdrop laid over the whole page without being fixed: a translucent layer straight
      // under the body, as big as the window or more.
      const layer = cs.position === "absolute" && el.parentElement === document.body;
      if (!fixed && !dialog && !layer) continue;
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      const label = `${idOf(el)} ${attrOf(el, "class")} ${attrOf(el, "aria-label")} ${attrOf(el, "role")}`;
      const text = (el.innerText || "").slice(0, 600);
      const navLike = el.matches("header, nav, [role=banner], [role=navigation]") || Boolean(el.querySelector("nav, [role=navigation]"));
      const headerLike = navLike || (r.top <= 2 && r.height <= 200 && el.querySelector("a[href]"));
      const cover = (r.width * Math.min(r.height, H())) / (W() * H());
      // A bar along the top or bottom of the window that can be closed or holds an ad: a promo
      // or sticky ad bar, not the site's header.
      const edgeBar = fixed && !navLike && (r.top <= 2 || r.bottom >= H() - 2) && r.height <= Math.max(200, H() * 0.25) && (closable(el) || [...el.querySelectorAll("*")].slice(0, 400).some(isAd));
      if (layer && !dialog) {
        if (cover >= 0.9 && translucent(cs.backgroundColor)) hide(el, "overlay");
      } else if (OVERLAY.test(label) && !headerLike) hide(el, "overlay");
      else if (dialog) hide(el, "dialog");
      else if (fixed && cs.position === "fixed" && !headerLike && /cookie|consent|privacy|accept all|we use/i.test(text)) hide(el, "consent");
      else if (edgeBar) hide(el, "bar");
      else if (cs.position === "fixed" && !headerLike && cover >= 0.3) hide(el, "overlay");
      else if (cs.position === "sticky" && !headerLike && cover >= 0.3 && closable(el)) hide(el, "overlay");
      else if (cs.position === "fixed" && el.tagName === "IFRAME" && r.right >= W() - 4 && r.bottom >= H() - 4 && r.width <= 480) hide(el, "chat");
      else if (fixed && !headerLike && r.height <= 320 && el.querySelector("iframe") && !el.querySelector("nav, h1, h2")) hide(el, "floating");
    }
    let style = document.getElementById("__dc-style");
    if (!style) {
      style = document.createElement("style");
      style.id = "__dc-style";
      document.documentElement.appendChild(style);
    }
    let css = "[data-dc-hidden]{display:none!important}";
    if (hidden.length) {
      for (const el of [document.documentElement, document.body]) {
        if (getComputedStyle(el).overflowY === "hidden") css += `${el === document.body ? "body" : "html"}{overflow-y:visible!important}`;
      }
    }
    style.textContent = css;
    return hidden;
  }

  // Animations and transitions finish at once, so a screenshot shows the resting state. A
  // looping one (a marquee, a ticker) is dropped first, so what it moves sits where the page
  // puts it: run once at no length, a marquee that fills forwards would end its loop moved
  // out of sight.
  function stillMotion() {
    let style = document.getElementById("__dc-motion");
    if (!style) {
      for (const a of document.getAnimations?.() || []) {
        try {
          if (a.effect?.getTiming?.().iterations === Infinity) a.cancel();
        } catch {}
      }
      style = document.createElement("style");
      style.id = "__dc-motion";
      document.documentElement.appendChild(style);
    }
    style.textContent = "*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:0s!important;transition-delay:0s!important;scroll-behavior:auto!important;caret-color:transparent!important}";
    return true;
  }

  // ---- hover and focus ----------------------------------------------------------------------

  const STATE_PROPS = ["color", "backgroundColor", "borderTopColor", "borderBottomColor", "borderTopWidth", "textDecorationLine", "textDecorationColor", "textUnderlineOffset", "boxShadow", "outlineStyle", "outlineColor", "outlineWidth", "outlineOffset", "opacity", "transform", "filter", "backgroundImage", "fontWeight"];

  // One element of each distinct look among the links and buttons, marked for probing. Looks
  // are taken in turn from each section, so the header's many links don't use up the budget.
  const MAX_PROBES = 40;
  function probes() {
    const bySection = new Map();
    const seen = new Set();
    for (const el of document.querySelectorAll("a[href], button, [role=button], input[type=submit], input[type=button]")) {
      if (!visible(el)) continue;
      const cs = getComputedStyle(el);
      const kind = isButtonLike(el, cs) ? "button" : "link";
      const key = [kind, cs.color, cs.backgroundColor, cs.borderTopColor, cs.borderTopWidth, cs.borderTopLeftRadius, cs.fontSize, cs.fontWeight, cs.paddingTop, cs.paddingLeft, cs.textDecorationLine].join("|");
      if (seen.has(key)) continue;
      seen.add(key);
      const section = el.closest("[data-dc-ref]")?.getAttribute("data-dc-ref") || null;
      if (!bySection.has(section)) bySection.set(section, []);
      bySection.get(section).push({ el, kind, section });
    }
    const picked = [];
    const queues = [...bySection.values()];
    for (let round = 0; picked.length < MAX_PROBES && queues.some((q) => q.length); round++) {
      for (const q of queues) if (q.length && picked.length < MAX_PROBES) picked.push(q.shift());
    }
    return picked.map(({ el, kind, section }, i) => {
      const ref = `p${i}`;
      el.setAttribute("data-dc-probe", ref);
      // The painted color behind it (null over a picture), to tell a look that hides its own
      // content.
      let backdrop = null;
      if (!imageBehind(el)) {
        const b = effectiveBg(el.parentElement || el);
        backdrop = `rgb(${Math.round(b.r)}, ${Math.round(b.g)}, ${Math.round(b.b)})`;
      }
      return { ref, kind, section, chars: (el.innerText || el.value || "").trim().length, base: readState(ref), backdrop };
    });
  }

  function readState(ref) {
    const el = document.querySelector(`[data-dc-probe="${ref}"]`);
    if (!el) return null;
    const cs = getComputedStyle(el);
    const out = {};
    for (const p of STATE_PROPS) out[p] = cs[p];
    out.fontSize = cs.fontSize;
    out.padding = `${cs.paddingTop} ${cs.paddingRight} ${cs.paddingBottom} ${cs.paddingLeft}`;
    out.radius = cs.borderTopLeftRadius;
    // An icon's own color (an SVG's fill, an icon font's), which need not follow the link's:
    // a link whose color turns white while its SVG keeps its fill.
    const g = glyphIn(el);
    if ((g.kind === "svg" || g.kind === "font") && g.color) out.iconColor = g.color;
    return out;
  }

  function probeBox(ref) {
    const el = document.querySelector(`[data-dc-probe="${ref}"]`);
    if (!el) return null;
    el.scrollIntoView({ block: "center", inline: "nearest" });
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const top = document.elementFromPoint(x, y);
    return { x, y, reachable: Boolean(top && (top === el || el.contains(top) || top.contains(el))) };
  }

  function focusProbe(ref) {
    const el = document.querySelector(`[data-dc-probe="${ref}"]`);
    if (!el) return false;
    el.focus({ preventScroll: true });
    return document.activeElement === el;
  }

  function blurAll() {
    document.activeElement?.blur?.();
    return true;
  }

  // ---- measuring, for the dc measure and shot commands ---------------------------------------

  function scopeEl({ attr, name }) {
    return name ? sectionEl(attr, name) : document.body;
  }

  // Visible elements in a section (or the page) matching a selector, with what a builder needs.
  function measureEls({ attr, name, selector, limit = 60 }) {
    const root = scopeEl({ attr, name });
    if (!root) return { error: `no section "${name}"` };
    let list;
    try {
      list = selector ? [...root.querySelectorAll(selector)] : elements(root, 4000).filter((d) => directChars(d) || /^(IMG|PICTURE|VIDEO|SVG|svg|BUTTON|INPUT|HR)$/.test(d.tagName));
    } catch (e) {
      return { error: `bad selector: ${e.message}` };
    }
    const out = [];
    for (const el of list) {
      if (!visible(el) || out.length >= limit) continue;
      const cs = getComputedStyle(el);
      const b = absBox(el);
      const text = (el.innerText || "").replace(/\s+/g, " ").trim();
      let lines = null;
      if (directChars(el)) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const tops = new Set([...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1).map((r) => Math.round(r.top)));
        lines = tops.size;
      }
      out.push({
        tag: el.tagName.toLowerCase(),
        box: b,
        chars: text.length,
        lines,
        font: directChars(el) ? `${cs.fontSize}/${cs.lineHeight} ${cs.fontWeight} ${firstFamily(cs.fontFamily)}${cs.letterSpacing !== "normal" ? ` ls ${cs.letterSpacing}` : ""}${cs.textTransform !== "none" ? ` ${cs.textTransform}` : ""}` : null,
        color: cs.color,
        background: ownBg(cs) || (cs.backgroundImage !== "none" ? cs.backgroundImage.slice(0, 120) : null),
        border: px(cs.borderTopWidth) || px(cs.borderBottomWidth) ? `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor} / bottom ${cs.borderBottomWidth} ${cs.borderBottomColor}` : null,
        radius: cs.borderTopLeftRadius !== "0px" ? cs.borderTopLeftRadius : null,
        padding: `${cs.paddingTop} ${cs.paddingRight} ${cs.paddingBottom} ${cs.paddingLeft}`,
        margin: `${cs.marginTop} ${cs.marginRight} ${cs.marginBottom} ${cs.marginLeft}`,
        gap: cs.display.includes("flex") || cs.display.includes("grid") ? `${cs.display} gap ${cs.rowGap} ${cs.columnGap}` : null,
        shadow: cs.boxShadow !== "none" ? cs.boxShadow : null,
      });
    }
    return { count: out.length, elements: out };
  }

  function boxOf({ attr, name, selector }) {
    const root = scopeEl({ attr, name });
    if (!root) return null;
    let el = root;
    if (selector) {
      try {
        el = [...root.querySelectorAll(selector)].find(visible) || null;
      } catch {
        return null;
      }
    }
    return el && visible(el) ? absBox(el) : null;
  }

  // The clone's logo placeholders in a section: assets/logo-mark.svg as an image, or pasted
  // inline (the template's bar is the one rect 100000 wide).
  function logoMarks({ attr, name }) {
    const root = scopeEl({ attr, name });
    if (!root) return [];
    const els = [...root.querySelectorAll("img")].filter((i) => /(^|\/)logo-mark\.svg([?#]|$)/.test(i.getAttribute("src") || ""));
    for (const r of root.querySelectorAll('svg rect[width="100000"]')) {
      let top = r.closest("svg");
      while (top?.parentElement?.closest("svg")) top = top.parentElement.closest("svg");
      if (top && !els.includes(top)) els.push(top);
    }
    return els.filter(visible).slice(0, 6).map(absBox).filter((b) => b.w >= 4 && b.h >= 4);
  }

  window.__dc = { stats, findSections, resolveSections, cloneSections, sectionSigs, renameSections, profile, outline, iconLinks, sectionMedia, facts, cssFacts, hideOverlays, stillMotion, probes, readState, probeBox, focusProbe, blurAll, frames, visibleText, nameSources, measureEls, boxOf, logoMarks };
  return true;
}
