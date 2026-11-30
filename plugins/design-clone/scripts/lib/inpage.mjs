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

  function visible(el) {
    if (!el || SKIP.has(el.tagName)) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    if (r.right <= 0 || r.left >= document.documentElement.scrollWidth) return false;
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

  // Style statistics of the visible page, for the tokens.
  function stats() {
    const s = { colors: {}, pairs: {}, fontSizes: {}, lineHeights: {}, families: {}, weights: {}, spacing: {}, radii: {}, shadows: {}, borderWidths: {} };
    for (const el of elements()) {
      if (!visible(el)) continue;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const chars = directChars(el);
      const heading = isHeading(el);
      const button = isButtonLike(el, cs);
      const link = el.tagName === "A";
      const bg = ownBg(cs);
      if (chars) {
        const c = bump(s.colors, cs.color, "text", chars);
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
        // many small pieces (a long list, a FAQ).
        const tall = bh > H();
        const fewAndBig = kids.length >= 2 && kids.length <= 10 && covered / kids.length >= 100;
        if ((isMain || (plain && tall)) && fewAndBig && covered >= bh * 0.6) {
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
    blocks.forEach((el, i) => {
      const box = absBox(el);
      const first = i === 0, last = i === blocks.length - 1;
      let name;
      if ((el.tagName === "HEADER" || el.getAttribute("role") === "banner" || (first && el.querySelector("nav") && box.h < 260)) && !out.some((s) => s.name === "header")) name = "header";
      else if ((el.tagName === "FOOTER" || el.getAttribute("role") === "contentinfo" || (last && el.querySelector("footer"))) && !out.some((s) => s.name === "footer")) name = "footer";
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
      const chars = directChars(d);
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

  // A brand-free description of a section's content, to build it from: what kind of block,
  // how long its text runs, how big its images are. No text is copied.
  function outline({ attr, name }) {
    const el = sectionEl(attr, name);
    if (!el || !visible(el)) return null;
    const items = [];
    for (const d of elements(el, 3000)) {
      if (d === el || !visible(d)) continue;
      const dcs = getComputedStyle(d);
      const r = d.getBoundingClientRect();
      const text = (d.innerText || "").replace(/\s+/g, " ").trim();
      if (isHeading(d)) items.push({ kind: `h${d.tagName[1] || 2}`, chars: text.length, size: px(dcs.fontSize) });
      else if (d.tagName === "P" && text) items.push({ kind: "paragraph", chars: text.length });
      else if (isButtonLike(d, dcs)) items.push({ kind: "button", chars: text.length, w: Math.round(r.width), h: Math.round(r.height) });
      else if (/^(UL|OL)$/.test(d.tagName)) items.push({ kind: "list", items: d.querySelectorAll(":scope > li").length });
      else if (/^(IMG|PICTURE|VIDEO|CANVAS)$/.test(d.tagName) || (/url\(/.test(dcs.backgroundImage) && r.width * r.height >= 2500)) {
        if (d.tagName === "IMG" && d.closest("picture")) continue;
        items.push({ kind: d.tagName === "VIDEO" ? "video" : "image", w: Math.round(r.width), h: Math.round(r.height), logo: Boolean(d.closest("header, nav, footer, [role=banner]") && r.height <= 120) });
      } else if (d.tagName === "svg" && r.width >= 32 && r.height >= 32) items.push({ kind: "graphic", w: Math.round(r.width), h: Math.round(r.height) });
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
      if (el.id) ids.add(el.id);
      for (const c of el.classList || []) classes.add(c);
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
      return { src: f.src || "", width: Math.round(r.width), height: Math.round(r.height), visible: visible(f), badge: Boolean(f.closest(".grecaptcha-badge")) };
    });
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
    for (const el of elements(document.body, 12000)) {
      const cs = getComputedStyle(el);
      const fixed = cs.position === "fixed" || cs.position === "sticky";
      const dialog = el.matches("[aria-modal=true], dialog[open]");
      if (!fixed && !dialog) continue;
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      const label = `${el.id} ${typeof el.className === "string" ? el.className : ""} ${el.getAttribute("aria-label") || ""} ${el.getAttribute("role") || ""}`;
      const text = (el.innerText || "").slice(0, 600);
      const headerLike = el.matches("header, nav, [role=banner], [role=navigation]") || (r.top <= 2 && r.height <= 200 && el.querySelector("nav, a[href]"));
      const cover = (r.width * Math.min(r.height, H())) / (W() * H());
      if (OVERLAY.test(label) && !headerLike) hide(el, "overlay");
      else if (dialog) hide(el, "dialog");
      else if (fixed && cs.position === "fixed" && !headerLike && /cookie|consent|privacy|accept all|we use/i.test(text)) hide(el, "consent");
      else if (cs.position === "fixed" && !headerLike && cover >= 0.35) hide(el, "overlay");
      else if (cs.position === "fixed" && el.tagName === "IFRAME" && r.right >= W() - 4 && r.bottom >= H() - 4 && r.width <= 480) hide(el, "chat");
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

  // Animations and transitions finish at once, so a screenshot shows the resting state.
  function stillMotion() {
    let style = document.getElementById("__dc-motion");
    if (!style) {
      style = document.createElement("style");
      style.id = "__dc-motion";
      document.documentElement.appendChild(style);
    }
    style.textContent = "*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:0s!important;transition-delay:0s!important;scroll-behavior:auto!important;caret-color:transparent!important}";
    return true;
  }

  // ---- hover and focus ----------------------------------------------------------------------

  const STATE_PROPS = ["color", "backgroundColor", "borderTopColor", "borderBottomColor", "borderTopWidth", "textDecorationLine", "textDecorationColor", "textUnderlineOffset", "boxShadow", "outlineStyle", "outlineColor", "outlineWidth", "outlineOffset", "opacity", "transform", "filter", "backgroundImage", "fontWeight"];

  // One element of each distinct look among the links and buttons, marked for probing.
  function probes() {
    const seen = new Map();
    let i = 0;
    for (const el of document.querySelectorAll("a[href], button, [role=button], input[type=submit], input[type=button]")) {
      if (!visible(el)) continue;
      const cs = getComputedStyle(el);
      const kind = isButtonLike(el, cs) ? "button" : "link";
      const key = [kind, cs.color, cs.backgroundColor, cs.borderTopColor, cs.borderTopWidth, cs.borderTopLeftRadius, cs.fontSize, cs.fontWeight, cs.paddingTop, cs.paddingLeft, cs.textDecorationLine].join("|");
      if (seen.has(key) || seen.size >= 16) continue;
      const ref = `p${i++}`;
      el.setAttribute("data-dc-probe", ref);
      const section = el.closest("[data-dc-ref]")?.getAttribute("data-dc-ref") || null;
      seen.set(key, { ref, kind, section, chars: (el.innerText || el.value || "").trim().length, base: readState(ref) });
    }
    return [...seen.values()];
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

  window.__dc = { stats, findSections, resolveSections, cloneSections, profile, outline, facts, cssFacts, hideOverlays, stillMotion, probes, readState, probeBox, focusProbe, blurAll, frames };
  return true;
}
