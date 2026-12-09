/*
 * Eiki Ogawa Apps — 画面の組み立て
 * <body data-root="相対パス" data-page="home|app|support" data-app="slug">
 * に応じて、共通シェル（トップバー・サイドナビ・フッター）と各ページ本文を描画する。
 * データは assets/apps.js（window.APPS）。
 */
(function () {
  "use strict";

  var APPS = window.APPS || [];
  var DEV = window.DEVELOPER || {};
  var body = document.body;
  var ROOT = body.dataset.root || "";
  var PAGE = body.dataset.page || "home";
  var CURRENT = body.dataset.app || null;

  /* ---------- helpers ---------- */
  var ICONS = {
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    ext: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    arrow: '<path d="M5 12h14M13 5l7 7-7 7"/>',
    star: '<path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
    share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    ok: '<circle cx="12" cy="12" r="9.5"/><path d="m8 12.2 2.8 2.8L16 9.5"/>',
    clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 7v5l3.5 2"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    mail: '<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m21.5 7-9.5 6-9.5-6"/>',
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.2 9a3 3 0 0 1 5.8 1c0 2-3 2.6-3 4.5"/><path d="M12 17.5h.01"/>',
    shield: '<path d="M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6z"/>',
  };
  function icon(name, cls) {
    return '<svg class="i ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[name] + "</svg>";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function appUrl(a) { return ROOT + "apps/" + a.slug + "/"; }
  function img(a, file) { return ROOT + "assets/img/" + a.slug + "/" + file; }
  function storeUrl(a) { return a.appStoreId ? "https://apps.apple.com/jp/app/id" + a.appStoreId : null; }
  function bySlug(slug) { return APPS.filter(function (a) { return a.slug === slug; })[0]; }
  function vt(name) { return ' style="view-transition-name:' + name + '"'; }
  function store(key, val) {
    try {
      if (val === undefined) return window.localStorage.getItem(key);
      window.localStorage.setItem(key, val);
    } catch (e) { return null; }
  }

  function statusHtml(a) {
    return a.status === "live"
      ? '<span class="status live">' + icon("ok") + "配信中</span>"
      : '<span class="status soon">' + icon("clock") + "近日公開</span>";
  }
  function ratingHtml(a, withCount) {
    if (!a.rating) return "";
    return '<span class="rating">' + icon("star", "fill") + a.rating.toFixed(1) +
      (withCount ? ' <span class="n">(' + a.ratingCount.toLocaleString("ja-JP") + "件)</span>" : "") + "</span>";
  }
  function canAutoplay() {
    return !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  function storeButton(a, cls) {
    var url = storeUrl(a);
    if (!url) return '<span class="btn ' + (cls || "") + '" aria-disabled="true">' + icon("clock") + "近日公開</span>";
    return '<a class="btn primary ' + (cls || "") + '" href="' + url + '" target="_blank" rel="noopener">' +
      icon("download") + "App Store で入手</a>";
  }

  /* ---------- shell ---------- */
  function buildShell() {
    var content = document.getElementById("content");

    var nav = document.createElement("header");
    nav.className = "topnav";
    nav.innerHTML =
      '<button class="nav-menu-btn" type="button" aria-label="メニューを開く" aria-expanded="false">' + icon("menu") + "</button>" +
      '<a class="brand" href="' + ROOT + '"><span class="brand-mark">E</span><span class="brand-name">Eiki Ogawa <span class="brand-sub">Apps</span></span></a>' +
      '<div class="nav-search" role="search">' + icon("search") +
      '<label class="visually-hidden" for="q">アプリを検索</label>' +
      '<input id="q" type="search" placeholder="アプリを検索" autocomplete="off" aria-controls="sr" aria-expanded="false" />' +
      "<kbd>/</kbd>" +
      '<div class="search-results" id="sr" role="listbox"></div></div>' +
      '<nav class="nav-links" aria-label="グローバル">' +
      '<a href="' + ROOT + '#apps">アプリ一覧</a>' +
      '<a href="' + ROOT + 'support.html">サポート</a>' +
      '<a href="' + esc(DEV.appStoreUrl) + '" target="_blank" rel="noopener">App Store ' + icon("ext") + "</a></nav>";

    var layout = document.createElement("div");
    layout.className = "layout";

    var side = document.createElement("aside");
    side.className = "sidebar";
    side.setAttribute("aria-label", "サイドナビゲーション");
    side.innerHTML = sidebarHtml();

    var main = document.createElement("div");
    main.className = "main";
    var footer = document.createElement("footer");
    footer.className = "footer";
    footer.innerHTML =
      "<span>© 2026 " + esc(DEV.name) + "</span>" +
      "<nav>" +
      '<a href="' + ROOT + '#apps">アプリ一覧</a>' +
      '<a href="' + ROOT + 'support.html">サポート</a>' +
      '<a href="https://eik-awa.github.io/privacy_policy/" target="_blank" rel="noopener">プライバシーポリシー</a>' +
      '<a href="' + esc(DEV.appStoreUrl) + '" target="_blank" rel="noopener">App Store</a>' +
      "</nav>" +
      '<span class="tm">Apple、App Store、iPhone、iPad は Apple Inc. の商標です。</span>';

    var scrim = document.createElement("div");
    scrim.className = "scrim";

    /* スマホ用: 画面下に浮かぶメニューボタンと、詳細ページの入手バー */
    var fab = document.createElement("button");
    fab.className = "fab-menu";
    fab.type = "button";
    fab.setAttribute("aria-label", "メニューを開く");
    fab.innerHTML = icon("menu") + "<span>メニュー</span>";

    var curApp = CURRENT ? bySlug(CURRENT) : null;
    var dock = null;
    if (curApp) {
      dock = document.createElement("div");
      dock.className = "dock";
      dock.innerHTML =
        '<img class="dock-icon" src="' + img(curApp, "icon.webp") + '" alt="" width="40" height="40" />' +
        '<span class="dock-name"><b>' + esc(curApp.name) + "</b><small>" + esc(curApp.price || (curApp.status === "live" ? "無料（広告あり）" : "近日公開")) + "</small></span>" +
        storeButton(curApp, "dock-btn");
      body.classList.add("has-dock");
    }

    content.parentNode.insertBefore(nav, content);
    content.parentNode.insertBefore(layout, content);
    layout.appendChild(side);
    layout.appendChild(main);
    main.appendChild(content);
    main.appendChild(footer);
    body.appendChild(scrim);
    body.appendChild(fab);
    if (dock) body.appendChild(dock);

    var menuBtn = nav.querySelector(".nav-menu-btn");
    function setNav(open) {
      body.classList.toggle("nav-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
    }
    menuBtn.addEventListener("click", function () { setNav(!body.classList.contains("nav-open")); });
    fab.addEventListener("click", function () { setNav(!body.classList.contains("nav-open")); });
    /* 上のバーが画面から消えたら浮かぶメニューを出す */
    var fabShown = false;
    function onScroll() {
      var show = window.scrollY > 48;
      if (show !== fabShown) { fabShown = show; body.classList.toggle("scrolled", show); }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    scrim.addEventListener("click", function () { setNav(false); });
    side.addEventListener("click", function (e) { if (e.target.closest("a")) setNav(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setNav(false); });

    initSearch(nav);
  }

  function sidebarHtml() {
    function link(a) {
      var active = a.slug === CURRENT ? " active" : "";
      return '<a class="side-link' + active + '" href="' + appUrl(a) + '"' + (active ? ' aria-current="page"' : "") + ">" +
        '<img src="' + img(a, "icon.webp") + '" alt="" loading="lazy" width="22" height="22" />' + esc(a.name) +
        (a.status === "soon" ? '<span class="soon-dot">近日</span>' : "") + "</a>";
    }
    var games = APPS.filter(function (a) { return a.group === "game"; }).map(link).join("");
    var tools = APPS.filter(function (a) { return a.group === "tool"; }).map(link).join("");
    return '<a class="sidebar-title" href="' + ROOT + '">Eiki Ogawa Apps</a>' +
      '<a class="side-link' + (PAGE === "home" ? " active" : "") + '" href="' + ROOT + '">' + icon("home") + "ホーム</a>" +
      '<div class="side-group">ゲーム</div>' + games +
      '<div class="side-group">ツール</div>' + tools +
      '<div class="side-sep"></div>' +
      '<a class="side-link' + (PAGE === "support" ? " active" : "") + '" href="' + ROOT + 'support.html">' + icon("help") + "サポート</a>" +
      '<a class="side-link" href="https://eik-awa.github.io/privacy_policy/" target="_blank" rel="noopener">' + icon("shield") + "プライバシーポリシー</a>" +
      '<a class="side-link" href="' + esc(DEV.appStoreUrl) + '" target="_blank" rel="noopener">' + icon("ext") + "App Store で見る</a>";
  }

  /* ---------- search ---------- */
  function initSearch(nav) {
    var input = nav.querySelector("#q");
    var box = nav.querySelector("#sr");
    var idx = -1;
    var hits = [];

    function norm(s) { return String(s || "").toLowerCase().normalize("NFKC"); }
    function render() {
      var q = norm(input.value.trim());
      hits = APPS.filter(function (a) {
        if (!q) return true;
        return [a.name, a.nameEn, a.category, a.genre, a.subtitle, a.tagline].some(function (f) { return norm(f).indexOf(q) !== -1; });
      });
      idx = hits.length ? 0 : -1;
      box.innerHTML = hits.length
        ? hits.map(function (a, i) {
          return '<a role="option" href="' + appUrl(a) + '" class="' + (i === idx ? "active" : "") + '">' +
            '<img class="app-icon" src="' + img(a, "icon.webp") + '" alt="" width="32" height="32" />' +
            '<span><span class="sr-name">' + esc(a.name) + '</span><br><span class="sr-meta">' + esc(a.genre) + " · " + (a.status === "live" ? "配信中" : "近日公開") + "</span></span></a>";
        }).join("")
        : '<div class="sr-empty">「' + esc(input.value) + "」に一致するアプリはありません</div>";
    }
    function open(v) {
      box.classList.toggle("open", v);
      input.setAttribute("aria-expanded", String(v));
    }
    function highlight() {
      Array.prototype.forEach.call(box.querySelectorAll("a"), function (el, i) { el.classList.toggle("active", i === idx); });
    }
    input.addEventListener("focus", function () { render(); open(true); });
    input.addEventListener("input", function () { render(); open(true); });
    input.addEventListener("blur", function () { setTimeout(function () { open(false); }, 150); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" && hits.length) { idx = (idx + 1) % hits.length; highlight(); e.preventDefault(); }
      else if (e.key === "ArrowUp" && hits.length) { idx = (idx - 1 + hits.length) % hits.length; highlight(); e.preventDefault(); }
      else if (e.key === "Enter" && idx >= 0) { window.location.href = appUrl(hits[idx]); }
      else if (e.key === "Escape") { input.blur(); }
    });
    document.addEventListener("keydown", function (e) {
      var t = e.target;
      if (e.key === "/" && !(t.closest && t.closest("input, textarea, select, [contenteditable]"))) {
        e.preventDefault(); input.focus();
      }
    });
  }

  /* ---------- home ---------- */
  function renderHome(el) {
    var hai = bySlug("hainomiya");
    var rogue = bySlug("dungeon-rogue");
    var hero = bySlug("hitohude-hero");
    function rated(a) {
      return '<span class="badge dark">' + icon("star", "fill") + " " + a.rating.toFixed(1) + '</span><span class="badge dark">評価 ' + a.ratingCount.toLocaleString("ja-JP") + "件</span>";
    }

    el.innerHTML =
      '<h1 class="visually-hidden">Eiki Ogawa Apps</h1>' +
      brickWall() +

      '<section class="pickup" aria-labelledby="pickup-h">' +
      '<h2 class="section-label" id="pickup-h">ピックアップ</h2>' +
      '<div class="spotlight">' +
      spotVideoHtml(hero, "なぞって斬る") +
      spotHtml(rogue, [img(rogue, "icon.webp")], "百層の森へ", rated(rogue), phoneVideo(rogue)) +
      spotHtml(hai, [img(hai, "icon.webp")], "村の謎を調べる", rated(hai)) +
      '</div><div class="spot-dots" aria-hidden="true"></div></section>' +

      '<section class="container" id="apps" aria-labelledby="apps-h">' +
      '<div class="container-head"><div><h2 id="apps-h">アプリ<span class="count" id="apps-count">(' + APPS.length + ")</span></h2>" +
      "<p>アプリを選ぶと詳細ページに移動します。</p></div>" +
      '<div class="toolbar">' +
      '<div class="segmented" role="group" aria-label="種類で絞り込む">' +
      '<button type="button" data-filter="all" aria-pressed="true">すべて</button>' +
      '<button type="button" data-filter="game" aria-pressed="false">ゲーム</button>' +
      '<button type="button" data-filter="tool" aria-pressed="false">ツール</button></div>' +
      '<label class="visually-hidden" for="sort">並び順</label>' +
      '<select class="select" id="sort"><option value="rec">おすすめ順</option><option value="new">新しい順</option><option value="rating">評価の高い順</option><option value="name">名前順</option></select>' +
      '<div class="segmented icons" role="group" aria-label="表示切り替え">' +
      '<button type="button" data-view="cards" aria-pressed="true" aria-label="カード表示" title="カード表示">' + icon("grid") + "</button>" +
      '<button type="button" data-view="table" aria-pressed="false" aria-label="テーブル表示" title="テーブル表示">' + icon("list") + "</button></div>" +
      "</div></div>" +
      '<div class="container-body" id="apps-body"></div>' +
      "</section>" +

      '<div class="about">' +
      '<section class="container"><div class="container-head"><div><h2>開発者について</h2></div></div>' +
      '<div class="container-body"><p>' + esc(DEV.name) + " が個人で企画・開発している iOS アプリです。ゲームを中心に、日常で使える小さな道具も作っています。</p>" +
      "<p>すべて無料でダウンロードできます（一部のアプリには広告が表示されます）。</p>" +
      '<div class="about-actions"><a class="btn" href="' + esc(DEV.appStoreUrl) + '" target="_blank" rel="noopener">デベロッパーページ ' + icon("ext") + "</a></div></div></section>" +
      '<section class="container"><div class="container-head"><div><h2>サポート</h2></div></div>' +
      '<div class="container-body"><p>不具合の報告やご意見・ご要望は、メールで受け付けています。よくある質問もサポートページにまとめています。</p>' +
      '<div class="about-actions"><a class="btn" href="' + ROOT + 'support.html">サポートページ ' + icon("arrow") + "</a>" +
      '<a class="btn ghost" href="mailto:' + esc(DEV.email) + '">' + icon("mail") + "メールで問い合わせる</a></div></div></section>" +
      "</div>";

    initAppList(el);
    initSpotlight(el);
  }

  /* ページ最上部のアプリ一覧: アイコンだけをレンガ積みに並べ、横へゆっくり流す */
  function brickWall() {
    var rows = 3;
    var html = "";
    for (var r = 0; r < rows; r++) {
      var shift = (r * 3) % APPS.length;
      var seq = APPS.slice(shift).concat(APPS.slice(0, shift));
      // 1周期を画面幅より長くするため2回並べ、さらにループ用に全体を複製する（計4周）。
      // 読み上げ・Tab 移動の対象は1段目の最初の1周だけ。
      var tiles = "";
      for (var k = 0; k < seq.length * 4; k++) {
        var a = seq[k % seq.length];
        var primary = r === 0 && k < seq.length;
        tiles += '<a class="tile" href="' + appUrl(a) + '" title="' + esc(a.name) + '"' +
          (primary ? ' aria-label="' + esc(a.name) + '"' : ' tabindex="-1" aria-hidden="true"') + ">" +
          '<img class="app-icon" src="' + img(a, "icon.webp") + '" alt="" width="96" height="96" />' +
          (a.isNew ? '<span class="tile-new">NEW</span>' : "") + "</a>";
      }
      html += '<div class="brick-row' + (r % 2 ? " offset" : "") + '"><div class="brick-track">' + tiles + "</div></div>";
    }
    return '<nav class="container brickwall" aria-label="アプリ一覧">' + html + "</nav>";
  }

  /* ピックアップ用: 端末画面だけを切り抜いた縦長の動画 */
  function phoneVideo(a) {
    var v = a.video;
    if (!v || !v.phone) return "";
    return '<div class="spot-phone"><video src="' + img(a, v.phone) + '" poster="' + img(a, v.phonePoster) + '" muted loop playsinline preload="metadata"' +
      (canAutoplay() ? " autoplay" : "") + ' aria-hidden="true" tabindex="-1"></video></div>';
  }

  function spotHtml(a, bgs, cta, badges, media) {
    return '<a class="spot' + (media ? " has-phone" : "") + '" href="' + appUrl(a) + '">' + (media || "") +
      '<div class="spot-bg">' + bgs.map(function (s) { return '<img src="' + s + '" alt="" loading="lazy" />'; }).join("") + "</div>" +
      '<div class="badges">' + badges + "</div>" +
      '<div class="spot-head"><img class="app-icon" src="' + img(a, "icon.webp") + '" alt="" width="54" height="54" />' +
      '<div><div class="spot-en">' + esc(a.nameEn) + "</div><h3>" + esc(a.name) + "</h3></div></div>" +
      "<p>" + esc(a.tagline) + "</p>" +
      '<span class="spot-cta">' + esc(cta) + " " + icon("arrow") + "</span></a>";
  }

  /* 動画つきの横長ピックアップ（新作用）。左に文言、右に盤面の動画 */
  function spotVideoHtml(a, cta) {
    if (!a || !a.video || !a.video.board) return "";
    var v = a.video;
    return '<a class="spot spot-wide" href="' + appUrl(a) + '" style="--accent:' + esc(a.accent) + '">' +
      '<div class="spot-text">' +
      '<div class="badges"><span class="badge dark">NEW</span>' +
      '<span class="badge dark">' + icon(a.status === "live" ? "ok" : "clock") + (a.status === "live" ? "配信中" : "近日公開") + "</span></div>" +
      '<div class="spot-head"><img class="app-icon" src="' + img(a, "icon.webp") + '" alt="" width="54" height="54" />' +
      '<div><div class="spot-en">' + esc(a.nameEn) + "</div><h3>" + esc(a.name) + "</h3></div></div>" +
      '<p class="spot-sub">' + esc(a.subtitle) + "</p>" +
      "<p>" + esc(a.tagline) + "</p>" +
      '<span class="spot-cta">' + esc(cta) + " " + icon("arrow") + "</span></div>" +
      '<div class="spot-video"><video src="' + img(a, v.board) + '" poster="' + img(a, v.boardPoster) + '" muted loop playsinline preload="metadata"' +
      (canAutoplay() ? " autoplay" : "") + ' aria-hidden="true" tabindex="-1"></video></div></a>';
  }

  /*
   * ピックアップのループ（スマホ幅で横スクロールになるときだけ）
   * 前後に1周分の複製を置き、端の複製まで来たら同じ位置の本物へ瞬時に戻す。
   * 5秒ごとに次へ送る。触っている間と、その後しばらくは止める。
   */
  function initSpotlight(root) {
    var track = root.querySelector(".spotlight");
    var dotsEl = root.querySelector(".spot-dots");
    if (!track) return;
    var items = Array.prototype.slice.call(track.children);
    var n = items.length;
    if (n < 2) return;
    var mq = window.matchMedia ? window.matchMedia("(max-width: 860px)") : { matches: false };

    function clone(node) {
      var c = node.cloneNode(true);
      c.classList.add("spot-clone");
      c.setAttribute("aria-hidden", "true");
      c.setAttribute("tabindex", "-1");
      return c;
    }
    items.forEach(function (it) { track.appendChild(clone(it)); });
    items.slice().reverse().forEach(function (it) { track.insertBefore(clone(it), track.firstChild); });

    dotsEl.innerHTML = items.map(function () { return "<span></span>"; }).join("");
    var dots = Array.prototype.slice.call(dotsEl.children);

    function step() { return items[1].offsetLeft - items[0].offsetLeft; }
    function setW() { return step() * n; }
    function jump(left) {
      track.style.scrollSnapType = "none";
      track.style.scrollBehavior = "auto";
      track.scrollLeft = left;
      void track.offsetWidth;
      track.style.scrollSnapType = "";
      track.style.scrollBehavior = "";
    }
    function index() { return ((Math.round(track.scrollLeft / step()) % n) + n) % n; }
    function paint() {
      var k = index();
      dots.forEach(function (d, i) { d.classList.toggle("on", i === k); });
    }
    function wrap() {
      if (!mq.matches) return;
      var w = setW(), s = step(), x = track.scrollLeft;
      if (x < w - s / 2) jump(x + w);
      else if (x >= 2 * w - s / 2) jump(x - w);
      paint();
    }
    function reset() { if (mq.matches) { jump(setW()); paint(); } }

    var settle;
    track.addEventListener("scroll", function () {
      paint();
      clearTimeout(settle);
      settle = setTimeout(wrap, 140);
    }, { passive: true });

    var holdUntil = 0;
    function hold() { holdUntil = Date.now() + 7000; }
    ["pointerdown", "touchstart", "wheel", "focusin"].forEach(function (ev) { track.addEventListener(ev, hold, { passive: true }); });
    if (canAutoplay()) {
      setInterval(function () {
        if (!mq.matches || document.hidden || Date.now() < holdUntil) return;
        var r = track.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        track.scrollBy({ left: step(), behavior: "smooth" });
      }, 5000);
    }
    if (mq.addEventListener) mq.addEventListener("change", reset);
    window.addEventListener("resize", function () { clearTimeout(settle); settle = setTimeout(wrap, 140); });
    reset();
  }

  function initAppList(root) {
    var bodyEl = root.querySelector("#apps-body");
    var countEl = root.querySelector("#apps-count");
    var sortEl = root.querySelector("#sort");
    var state = { filter: "all", sort: "rec", view: store("apps-view") === "table" ? "table" : "cards" };
    // スマホ幅ではテーブルを使わず、常にリスト（カードをCSSで行に組み替えたもの）で見せる
    var narrow = window.matchMedia ? window.matchMedia("(max-width: 720px)") : { matches: false };

    function list() {
      var items = APPS.filter(function (a) { return state.filter === "all" || a.group === state.filter; });
      if (state.sort === "new") items.sort(function (a, b) { return b.order - a.order; });
      if (state.sort === "rating") items.sort(function (a, b) { return (b.rating || 0) - (a.rating || 0) || (b.ratingCount || 0) - (a.ratingCount || 0); });
      if (state.sort === "name") items.sort(function (a, b) { return a.name.localeCompare(b.name, "ja"); });
      return items;
    }
    function shots(a) {
      var land = a.screenshots[0].w > a.screenshots[0].h;
      var picks = land ? a.screenshots.slice(0, 1) : a.screenshots.slice(0, 3);
      return '<div class="card-shots' + (land ? " land" : "") + '">' + picks.map(function (s) {
        return '<img src="' + img(a, s.src) + '" alt="" loading="lazy" style="' + (land ? "width:100%;object-fit:cover" : "flex:1;min-width:0;object-fit:cover;object-position:top") + '" />';
      }).join("") + "</div>";
    }
    function render() {
      var items = list();
      countEl.textContent = "(" + items.length + ")";
      if (!items.length) { bodyEl.innerHTML = '<p class="empty">該当するアプリはありません</p>'; return; }
      if (state.view === "cards" || narrow.matches) {
        bodyEl.innerHTML = '<div class="cards">' + items.map(function (a) {
          return '<a class="card" href="' + appUrl(a) + '">' +
            '<div class="card-top"><img class="app-icon" src="' + img(a, "icon.webp") + '" alt="" width="60" height="60"' + vt("icon-" + a.slug) + " />" +
            '<div><div class="card-name">' + esc(a.name) + (a.isNew ? ' <span class="badge blue">NEW</span>' : "") + '</div><div class="card-cat">' + esc(a.genre) + "</div></div></div>" +
            shots(a) +
            '<p class="card-sub">' + esc(a.tagline) + "</p>" +
            '<div class="card-foot"><span class="card-foot-l">' + statusHtml(a) + ratingHtml(a, false) + '</span><span class="go">' + icon("arrow") + "</span></div></a>";
        }).join("") + "</div>";
      } else {
        bodyEl.innerHTML = '<div class="table-wrap"><table class="apps"><thead><tr>' +
          "<th>アプリ</th><th>ジャンル</th><th>ステータス</th><th>評価</th><th>対応端末</th><th>必要条件</th></tr></thead><tbody>" +
          items.map(function (a) {
            return '<tr data-href="' + appUrl(a) + '"><td><a class="t-app" href="' + appUrl(a) + '"><img class="app-icon" src="' + img(a, "icon.webp") + '" alt="" width="32" height="32"' + vt("icon-" + a.slug) + " />" + esc(a.name) + "</a></td>" +
              "<td>" + esc(a.genre) + "</td><td>" + statusHtml(a) + "</td><td>" + (ratingHtml(a, true) || "—") + "</td>" +
              "<td>" + esc(a.devices) + "</td><td>" + esc(a.requires || "—") + "</td></tr>";
          }).join("") + "</tbody></table></div>";
      }
    }
    function press(group, attr, val) {
      Array.prototype.forEach.call(root.querySelectorAll("[" + attr + "]"), function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute(attr) === val));
      });
    }

    root.querySelectorAll("[data-filter]").forEach(function (b) {
      b.addEventListener("click", function () { state.filter = b.dataset.filter; press(null, "data-filter", state.filter); render(); });
    });
    root.querySelectorAll("[data-view]").forEach(function (b) {
      b.addEventListener("click", function () { state.view = b.dataset.view; store("apps-view", state.view); press(null, "data-view", state.view); render(); });
    });
    sortEl.addEventListener("change", function () { state.sort = sortEl.value; render(); });
    bodyEl.addEventListener("click", function (e) {
      var tr = e.target.closest("tr[data-href]");
      if (tr && !e.target.closest("a")) window.location.href = tr.dataset.href;
    });

    press(null, "data-view", state.view);
    if (narrow.addEventListener) narrow.addEventListener("change", render);
    render();
  }

  /* ---------- app detail ---------- */
  function renderApp(el) {
    var a = bySlug(CURRENT);
    if (!a) { el.innerHTML = '<p class="empty">アプリが見つかりませんでした。<a href="' + ROOT + '">ホームへ戻る</a></p>'; return; }
    var i = APPS.indexOf(a);
    var prev = APPS[(i - 1 + APPS.length) % APPS.length];
    var next = APPS[(i + 1) % APPS.length];
    el.style.setProperty("--accent", a.accent);

    var tabs = a.video ? [["video", "動画"]] : [];
    tabs.push(["screenshots", "スクリーンショット"], ["overview", "概要"]);
    if (a.crew) tabs.push(["crew", "クルー"]);
    if (a.bestiary) tabs.push(["bestiary", "図鑑"]);
    tabs.push(["features", "特徴"], ["info", "詳細情報"]);

    var kv = [
      ["開発者", esc(DEV.name)],
      ["カテゴリ", esc(a.category)],
      ["ジャンル", esc(a.genre)],
      ["価格", esc(a.price || (a.status === "live" ? "無料（広告あり）" : "未定"))],
      ["対応端末", esc(a.devices)],
      ["必要条件", esc(a.requires || "未定")],
      ["年齢制限", esc(a.age || "未定")],
      ["評価", a.rating ? a.rating.toFixed(1) + "（" + a.ratingCount.toLocaleString("ja-JP") + "件）" : (a.status === "live" ? "評価数が少ないため非表示" : "—")],
      ["App Store", storeUrl(a) ? '<a href="' + storeUrl(a) + '" target="_blank" rel="noopener">id' + a.appStoreId + " " + icon("ext") + "</a>" : "公開準備中"],
    ];

    var others = APPS.filter(function (o) { return o !== a; });

    el.innerHTML =
      '<nav class="breadcrumb" aria-label="パンくず"><a href="' + ROOT + '">ホーム</a>' + icon("right") +
      '<a href="' + ROOT + '#apps">アプリ</a>' + icon("right") + "<span>" + esc(a.name) + "</span></nav>" +

      '<section class="container app-hero">' +
      '<div class="app-hero-bg" style="background-image:url(' + img(a, "icon.webp") + ')"></div>' +
      '<div class="app-hero-inner">' +
      '<img class="app-icon app-hero-icon" src="' + img(a, "icon.webp") + '" alt="' + esc(a.name) + ' のアイコン" width="128" height="128"' + vt("icon-" + a.slug) + " />" +
      '<div class="app-hero-text"><div class="en">' + esc(a.nameEn) + "</div><h1>" + esc(a.name) + "</h1>" +
      '<p class="sub">' + esc(a.subtitle) + "</p>" +
      '<div class="meta">' + statusHtml(a) + '<span class="sep"></span><span class="badge">' + esc(a.category) + "</span>" +
      (a.age ? '<span class="badge">' + esc(a.age) + "</span>" : "") +
      (a.rating ? '<span class="sep"></span>' + ratingHtml(a, true) : "") + "</div></div>" +
      '<div class="app-hero-actions">' + storeButton(a, "lg") +
      '<button class="btn lg" type="button" data-share>' + icon("share") + "共有</button>" +
      '<span class="note">' + (a.status === "live" ? "無料 · " + esc(a.devices) : "公開まで少々お待ちください") + "</span></div>" +
      "</div></section>" +

      '<nav class="tabs" aria-label="ページ内">' + tabs.map(function (t, k) {
        return '<a href="#' + t[0] + '"' + (k === 0 ? ' class="active"' : "") + ">" + t[1] + "</a>";
      }).join("") + "</nav>" +

      videoHtml(a) +
      '<section class="container" id="screenshots"><div class="container-head"><div><h2>スクリーンショット</h2><p>画像を選ぶと拡大して見られます。</p></div>' +
      '<div class="toolbar"><button class="icon-btn" type="button" data-scroll="-1" aria-label="前へ">' + icon("left") + "</button>" +
      '<button class="icon-btn" type="button" data-scroll="1" aria-label="次へ">' + icon("right") + "</button></div></div>" +
      '<div class="container-body" style="padding-left:0;padding-right:0"><div class="shots">' +
      a.screenshots.map(function (s, k) {
        var land = s.w > s.h;
        return '<button type="button" class="' + (land ? "land" : "") + '" data-shot="' + k + '" aria-label="' + esc(s.alt) + ' を拡大">' +
          '<img src="' + img(a, s.src) + '" alt="' + esc(s.alt) + '" width="' + s.w + '" height="' + s.h + '"' + (k > 1 ? ' loading="lazy"' : "") + " /></button>";
      }).join("") + "</div></div></section>" +

      '<section class="container" id="overview"><div class="container-head"><div><h2>概要</h2></div></div>' +
      '<div class="container-body overview"><div class="desc">' + a.description.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>" +
      '<aside class="for-you"><h3>こんな人におすすめ</h3><ul>' + (a.forYou || []).map(function (t) {
        return "<li>" + icon("ok") + "<span>" + esc(t) + "</span></li>";
      }).join("") + "</ul></aside></div></section>" +
      crewHtml(a) + bestiaryHtml(a) +

      '<section class="container" id="features"><div class="container-head"><div><h2>特徴</h2></div></div>' +
      '<div class="container-body"><div class="features">' + a.features.map(function (f, k) {
        return '<div class="feature"><span class="num">' + String(k + 1).padStart(2, "0") + "</span><div><h3>" + esc(f.title) + "</h3><p>" + esc(f.body) + "</p></div></div>";
      }).join("") + "</div></div></section>" +
      streamingHtml(a) +

      '<section class="container" id="info"><div class="container-head"><div><h2>詳細情報</h2></div></div>' +
      '<div class="container-body"><div class="kv">' + kv.map(function (p) {
        return '<div><div class="kv-label">' + p[0] + '</div><div class="kv-value">' + p[1] + "</div></div>";
      }).join("") + "</div>" +
      (a.status === "live" ? '<p class="kv-note">評価・必要条件は ' + esc(window.RATING_AS_OF || "") + " 時点の App Store の情報です。</p>" : "") +
      "</div></section>" +

      '<nav class="pager" aria-label="前後のアプリ">' +
      '<a class="prev" href="' + appUrl(prev) + '">' + icon("left") + '<img class="app-icon" src="' + img(prev, "icon.webp") + '" alt="" width="44" height="44" />' +
      '<span><span class="dir">前のアプリ</span><br><span class="nm">' + esc(prev.name) + "</span></span></a>" +
      '<a class="next" href="' + appUrl(next) + '"><span><span class="dir">次のアプリ</span><br><span class="nm">' + esc(next.name) + "</span></span>" +
      '<img class="app-icon" src="' + img(next, "icon.webp") + '" alt="" width="44" height="44" />' + icon("right") + "</a></nav>" +

      '<section class="container"><div class="container-head"><div><h2>ほかのアプリ</h2></div></div>' +
      '<div class="container-body"><div class="mini-cards">' + others.map(function (o) {
        return '<a class="mini" href="' + appUrl(o) + '"><img class="app-icon" src="' + img(o, "icon.webp") + '" alt="" width="40" height="40" loading="lazy" />' +
          '<span><span class="nm">' + esc(o.name) + '</span><br><span class="ct">' + esc(o.genre) + "</span></span></a>";
      }).join("") + "</div></div></section>" +

      '<dialog class="lightbox" aria-label="スクリーンショット">' +
      '<button class="lb-btn" type="button" data-lb="-1" aria-label="前の画像">' + icon("left") + "</button>" +
      '<figure><img alt="" /><figcaption></figcaption></figure>' +
      '<button class="lb-btn" type="button" data-lb="1" aria-label="次の画像">' + icon("right") + "</button>" +
      '<button class="lb-btn lb-close" type="button" aria-label="閉じる">' + icon("x") + "</button></dialog>";

    initShots(el, a);
    initTabs(el);
    initShare(el, a);
  }

  /* プレイ動画（音声なし・ループ） */
  /* 配信・動画投稿の可否(任意)。a.streaming に段落の配列を書くと「配信・動画投稿について」の節を出す。 */
  function streamingHtml(a) {
    if (!a.streaming || !a.streaming.length) return "";
    return '<section class="container" id="streaming"><div class="container-head"><div><h2>配信・動画投稿について</h2></div></div>' +
      '<div class="container-body"><div class="desc">' + a.streaming.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div></div></section>";
  }

  function videoHtml(a) {
    var v = a.video;
    if (!v) return "";
    return '<section class="container" id="video"><div class="container-head"><div><h2>プレイ動画</h2><p>実際の遊び方を30秒ほどで紹介します。</p></div></div>' +
      '<div class="container-body"><div class="promo-video" style="aspect-ratio:' + v.w + "/" + v.h + '">' +
      '<video src="' + img(a, v.src) + '" poster="' + img(a, v.poster) + '" width="' + v.w + '" height="' + v.h + '" muted loop playsinline disablepictureinpicture disableremoteplayback preload="auto"' +
      (canAutoplay() ? " autoplay" : "") + ' aria-label="' + esc(a.name) + ' のプレイ動画"></video></div></div></section>';
  }

  /* 深海戦航: クルー紹介 */
  function crewHtml(a) {
    if (!a.crew) return "";
    return '<section class="container abyss" id="crew"><div class="container-head"><div><h2>クルー紹介</h2><p>' + esc(a.crew.lead) + "</p></div></div>" +
      '<div class="container-body"><div class="crew">' + a.crew.members.map(function (m) {
        return '<article class="crew-card">' +
          '<div class="crew-art"><img src="' + img(a, "crew/" + m.id + ".webp") + '" alt="' + esc(m.label) + '" loading="lazy" width="320" height="301" /></div>' +
          '<div class="crew-body"><span class="role">' + esc(m.role) + "</span>" +
          "<h3>" + esc(m.label) + '</h3><div class="crew-name">' + esc(m.name) + "</div>" +
          '<p class="crew-desc">' + esc(m.desc) + "</p>" +
          '<div class="skill"><span class="skill-label">固有スキル</span><b>' + esc(m.skill) + "</b><span>" + esc(m.skillDesc) + "</span></div>" +
          "</div></article>";
      }).join("") + "</div></div></section>";
  }

  /* 深海戦航: 最初の海域の図鑑（ネタバレを避けるため1海域だけ） */
  var DMG_CLASS = { "徹甲": "kin", "熱量": "thr", "電磁": "em", "音響": "son", "生体": "bio" };
  function tags(list) {
    return list.length ? list.map(function (t) { return '<span class="dmg ' + (DMG_CLASS[t] || "") + '">' + esc(t) + "</span>"; }).join("") : '<span class="dmg none">なし</span>';
  }
  function bestiaryHtml(a) {
    if (!a.bestiary) return "";
    var b = a.bestiary;
    return '<section class="container abyss" id="bestiary"><div class="container-head"><div><h2>' + esc(b.title) + "</h2><p>" + esc(b.lead) + "</p></div></div>" +
      '<div class="container-body"><div class="bestiary">' + b.entries.map(function (e, k) {
        return '<article class="beast"><span class="beast-no">No.' + String(k + 1).padStart(3, "0") + "</span>" +
          '<div class="beast-art"><img src="' + img(a, "creatures/" + e.id + ".webp") + '" alt="' + esc(e.name) + '" loading="lazy" width="320" height="320" /></div>' +
          "<h3>" + esc(e.name) + "</h3><p>" + esc(e.memo) + "</p>" +
          '<dl><div><dt>弱点</dt><dd>' + tags(e.weak) + "</dd></div><div><dt>耐性</dt><dd>" + tags(e.resist) + "</dd></div></dl></article>";
      }).join("") +
      '</div><div class="unknown-bar"><span class="q">?</span><div><b>この先は未観測</b><p>' + esc(b.note) + "</p></div></div>" +
      "</div></section>";
  }

  function initShots(el, a) {
    var strip = el.querySelector(".shots");
    el.querySelectorAll("[data-scroll]").forEach(function (b) {
      b.addEventListener("click", function () {
        strip.scrollBy({ left: Number(b.dataset.scroll) * strip.clientWidth * 0.8, behavior: "smooth" });
      });
    });

    var dlg = el.querySelector(".lightbox");
    var im = dlg.querySelector("img");
    var cap = dlg.querySelector("figcaption");
    var cur = 0;
    function show(k) {
      cur = (k + a.screenshots.length) % a.screenshots.length;
      var s = a.screenshots[cur];
      im.src = img(a, s.src);
      im.alt = s.alt;
      cap.textContent = s.alt + "（" + (cur + 1) + " / " + a.screenshots.length + "）";
    }
    el.querySelectorAll("[data-shot]").forEach(function (b) {
      b.addEventListener("click", function () {
        show(Number(b.dataset.shot));
        if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
      });
    });
    dlg.querySelectorAll("[data-lb]").forEach(function (b) {
      b.addEventListener("click", function () { show(cur + Number(b.dataset.lb)); });
    });
    dlg.querySelector(".lb-close").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.tagName === "FIGURE") dlg.close(); });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") show(cur + 1);
      if (e.key === "ArrowLeft") show(cur - 1);
    });
  }

  function initTabs(el) {
    var links = Array.prototype.slice.call(el.querySelectorAll(".tabs a"));
    var sections = links.map(function (l) { return el.querySelector(l.getAttribute("href")); });
    function activate(id) {
      links.forEach(function (l) {
        var on = l.getAttribute("href") === "#" + id;
        l.classList.toggle("active", on);
        if (on && l.scrollIntoView) {
          var bar = l.parentNode;
          bar.scrollTo({ left: l.offsetLeft - bar.clientWidth / 2 + l.clientWidth / 2, behavior: "smooth" });
        }
      });
    }
    // 上端（トップバー＋タブの下）を越えた最後のセクションを現在地とする。
    // ページ最下部まで来たら最後のセクションを選ぶ。
    var current = null;
    var ticking = false;
    function update() {
      ticking = false;
      var line = 150;
      var id = sections[0] && sections[0].id;
      sections.forEach(function (s) { if (s && s.getBoundingClientRect().top <= line) id = s.id; });
      var doc = document.documentElement;
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) id = sections[sections.length - 1].id;
      if (id !== current) { current = id; activate(id); }
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  function initShare(el, a) {
    var btn = el.querySelector("[data-share]");
    var flash = document.createElement("div");
    flash.className = "flash";
    flash.setAttribute("role", "status");
    body.appendChild(flash);
    function toast(msg) {
      flash.innerHTML = icon("ok") + esc(msg);
      flash.classList.add("show");
      clearTimeout(toast.t);
      toast.t = setTimeout(function () { flash.classList.remove("show"); }, 2200);
    }
    btn.addEventListener("click", function () {
      var data = { title: a.name + " | Eiki Ogawa Apps", text: a.tagline, url: window.location.href };
      if (navigator.share) { navigator.share(data).catch(function () {}); return; }
      if (navigator.clipboard) {
        navigator.clipboard.writeText(data.url).then(function () { toast("リンクをコピーしました"); }, function () { toast(data.url); });
      } else { toast(data.url); }
    });
  }

  /* ---------- support ---------- */
  function renderSupport(el) {
    var slot = el.querySelector("[data-slot='support-apps']");
    if (!slot) return;
    slot.innerHTML = APPS.map(function (a) {
      return '<a class="mini" href="' + appUrl(a) + '"><img class="app-icon" src="' + img(a, "icon.webp") + '" alt="" width="40" height="40" loading="lazy" />' +
        '<span><span class="nm">' + esc(a.name) + '</span><br><span class="ct">' + (a.status === "live" ? "配信中" : "近日公開") + "</span></span></a>";
    }).join("");
    el.querySelectorAll("[data-mail]").forEach(function (n) {
      if (n.tagName === "A") n.href = "mailto:" + DEV.email;
      else n.textContent = DEV.email;
    });
  }

  /* ---------- boot ---------- */
  buildShell();
  var content = document.getElementById("content");
  if (PAGE === "home") renderHome(content);
  else if (PAGE === "app") renderApp(content);
  else if (PAGE === "support") renderSupport(content);
})();
