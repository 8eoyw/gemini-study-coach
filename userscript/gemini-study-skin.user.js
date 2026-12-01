// ==UserScript==
// @name         Gemini 學習介面
// @name:zh-CN   Gemini 学习界面
// @name:en      Gemini Study Skin
// @namespace    study-coach
// @version      1.1.0
// @description  把 Gemini 對話排成課程閱讀版面，課末練習變成題目下方的作答格。搭配 study-coach skill 使用效果完整。
// @description:zh-CN  把 Gemini 对话排成课程阅读版面，课末练习变成题目下方的作答格。搭配 study-coach skill 使用效果完整。
// @description:en  Turns Gemini chats into a lesson-style reading layout with inline answer fields for end-of-lesson quizzes. Works best with the study-coach skill.
// @homepageURL  https://github.com/8eoyw/gemini-study-coach
// @supportURL   https://github.com/8eoyw/gemini-study-coach/issues
// @updateURL    https://raw.githubusercontent.com/8eoyw/gemini-study-coach/main/userscript/gemini-study-skin.user.js
// @downloadURL  https://raw.githubusercontent.com/8eoyw/gemini-study-coach/main/userscript/gemini-study-skin.user.js
// @license      MIT
// @match        https://gemini.google.com/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(() => {
  'use strict';
  if (window.__slCleanup) window.__slCleanup(); // 重複載入時先拆掉舊版

  const CSS = `
  body{
    --sl-w: 960px; --sl-fs: 17px;
    --sl-text:#262626; --sl-strong:#111111; --sl-head:#1a1a1a; --sl-body-w:400;
    --sl-accent:#1a5fd0; --sl-accent-soft:rgba(26,95,208,.08);
    --sl-line:rgba(0,0,0,.14); --sl-border:rgba(0,0,0,.09); --sl-zebra:rgba(0,0,0,.022);
    --sl-surface:rgba(0,0,0,.028); --sl-surface-strong:rgba(0,0,0,.06); --sl-code:#1d4f9e;
    --sl-ok:#137333; --sl-ok-bg:rgba(19,115,51,.08);
    --sl-bad:#c5221f; --sl-bad-bg:rgba(197,34,31,.07);
    --sl-amber:#b26a00; --sl-green:#137333;
    --sl-ink:#1f1f1f; --sl-ink-on:#ffffff;
    --sl-panel:#ffffff; --sl-text-dim:rgba(0,0,0,.56);
  }
  body.dark-theme{
    /* 深色底：內文不用接近純白（#e3e3e3 會發光、看起來偏粗），改柔和白＋Noto Sans TC DemiLight */
    --sl-text:#d4d4d4; --sl-strong:#f2f2f2; --sl-head:#ececec; --sl-body-w:350;
    --sl-accent:#8ab4f8; --sl-accent-soft:rgba(138,180,248,.10);
    --sl-line:rgba(255,255,255,.22); --sl-border:rgba(255,255,255,.10); --sl-zebra:rgba(255,255,255,.022);
    --sl-surface:rgba(255,255,255,.035); --sl-surface-strong:rgba(255,255,255,.09); --sl-code:#b6cdf5;
    --sl-ok:#81c995; --sl-ok-bg:rgba(129,201,149,.10);
    --sl-bad:#f28b82; --sl-bad-bg:rgba(242,139,130,.10);
    --sl-amber:#f2b44c; --sl-green:#81c995;
    --sl-ink:#e8eaed; --sl-ink-on:#1b1c1e;
    --sl-panel:#1b1c1e; --sl-text-dim:rgba(255,255,255,.58);
  }

  /* ---- 欄寬：沿用 Gemini 的置中（跟輸入框對齊），所有區塊同一寬度、同一左緣；寬度可在目錄面板切換 ---- */
  .markdown-main-panel > *{ max-width:var(--sl-w) !important; margin-left:auto !important; margin-right:auto !important; }
  .markdown-main-panel > div, .markdown-main-panel > response-element, .markdown-main-panel > code-block,
  .markdown-main-panel > table-block, .markdown-main-panel > .sl-fig{ width:100% !important; box-sizing:border-box; }
  /* 表格：一律撐滿欄寬、不置中、不外擴；放不下就在欄內橫向捲動，不裁切 */
  .markdown-main-panel table-block, .markdown-main-panel .table-block-component,
  .markdown-main-panel .table-block, .markdown-main-panel .table-content{
    width:100% !important; max-width:100% !important; margin-left:0 !important; margin-right:0 !important;
  }
  .markdown-main-panel .table-block{ overflow:visible !important; }
  /* Gemini 用左右內距把表格擠到中間（窄表格 281px、寬表格 72px），歸零才會跟內文同一左緣 */
  .markdown-main-panel .horizontal-scroll-wrapper, .markdown-main-panel .table-content{
    padding-left:0 !important; padding-right:0 !important;
  }
  /* 只在最內層捲動；外層加 overflow 會多出一條垂直捲軸、吃掉 12px */
  .markdown-main-panel .table-content{ overflow-x:auto !important; }
  .markdown-main-panel table{ width:100% !important; max-width:none !important; margin:0 !important; }
  .markdown-main-panel th, .markdown-main-panel td{ max-width:none !important; }
  user-query .query-content, user-query-content{ max-width:var(--sl-w) !important; }
  .sl-hide{ display:none !important; }

  /* ---- 字體、字級、字重、行距（Gemini 直接在 p 上指定字型，所以要寫在 p/li/td 上） ---- */
  .markdown-main-panel p, .markdown-main-panel li, .markdown-main-panel td, .markdown-main-panel th,
  .markdown-main-panel blockquote{
    font-family:"Google Sans Flex","Google Sans","Noto Sans TC","Microsoft JhengHei",sans-serif !important;
    font-size:var(--sl-fs) !important; font-weight:var(--sl-body-w) !important; color:var(--sl-text) !important;
    letter-spacing:.03em !important;
  }
  .markdown-main-panel td, .markdown-main-panel th{ font-size:calc(var(--sl-fs) - 1px) !important; }
  .markdown-main-panel p, .markdown-main-panel li{ line-height:1.9 !important; }
  /* 粗體 700 在 Noto Sans TC 上很重，降到 Medium 500，靠亮一階的顏色強調 */
  .markdown-main-panel b, .markdown-main-panel strong, .markdown-main-panel th{ font-weight:500 !important; color:var(--sl-strong) !important; }
  .markdown-main-panel h1, .markdown-main-panel h2, .markdown-main-panel h3{ font-weight:500 !important; letter-spacing:.02em; }
  .markdown-main-panel h1, .markdown-main-panel h2{ color:var(--sl-head) !important; }
  .markdown-main-panel > p{ margin-top:.3em !important; margin-bottom:1em !important; }
  .markdown-main-panel li{ margin:.3em 0 !important; }
  .markdown-main-panel li::marker{ color:var(--sl-text-dim); }
  .markdown-main-panel li ul, .markdown-main-panel li ol{ padding-left:1.25em !important; margin:.2em 0 !important; }
  .markdown-main-panel code:not(pre code){
    background:none !important; border:none !important; padding:0 !important;
    font-family:inherit !important; font-size:1em !important; color:var(--sl-code) !important;
  }
  .markdown-main-panel .katex{ font-size:1.05em !important; }
  /* 公式裡的 \\text{KB} 之類文字改用內文字體，不要夾一段數學襯線體 */
  .markdown-main-panel .katex .text, .markdown-main-panel .katex .text *{
    font-family:"Google Sans Flex","Google Sans","Noto Sans TC",sans-serif !important; font-style:normal !important;
  }

  /* ---- 標題 ---- */
  .markdown-main-panel h1, .markdown-main-panel h2{ box-sizing:border-box; }
  .markdown-main-panel h1{
    font-size:1.6em !important; line-height:1.4 !important;
    padding:16px 20px !important; margin-top:1.6em !important; margin-bottom:.9em !important;
    border-left:4px solid var(--sl-accent); border-radius:10px; background:var(--sl-surface);
  }
  .markdown-main-panel h2{
    font-size:1.28em !important; margin-top:2em !important; padding-top:1em !important;
    border-top:1px solid var(--sl-border);
  }
  .markdown-main-panel h2::before{
    content:""; display:inline-block; width:.42em; height:.42em; border-radius:50%;
    background:var(--sl-accent); margin-right:.6em; vertical-align:.13em;
  }
  .markdown-main-panel h2.sl-h-quiz::before{ background:var(--sl-amber); }
  .markdown-main-panel h2.sl-h-key::before{ background:var(--sl-green); }

  /* ---- 字級層次（參考 GPT 課程：大標、小字出處、放大導言、放大重點句、縮小旁註、大數字分數） ---- */
  .markdown-main-panel p.sl-caption{
    font-size:calc(var(--sl-fs) - 3px) !important; color:var(--sl-text-dim) !important;
    margin-top:-.2em !important; margin-bottom:.8em !important; letter-spacing:.02em !important;
  }
  .markdown-main-panel p.sl-lead{
    font-size:calc(var(--sl-fs) + 2px) !important; color:var(--sl-strong) !important;
    line-height:1.8 !important; margin-bottom:1.4em !important;
  }
  .markdown-main-panel p.sl-note{ font-size:calc(var(--sl-fs) - 2px) !important; color:var(--sl-text-dim) !important; }
  .markdown-main-panel blockquote{
    margin:1.3em auto !important; padding:12px 18px !important; border:none !important;
    border-left:3px solid var(--sl-accent) !important; border-radius:0 8px 8px 0; background:var(--sl-accent-soft);
  }
  .markdown-main-panel blockquote p{
    font-size:calc(var(--sl-fs) + 1px) !important; color:var(--sl-strong) !important; margin:0 !important;
  }
  .markdown-main-panel .katex-display{ margin:1.2em 0 !important; }
  .markdown-main-panel .katex-display > .katex{ font-size:1.25em !important; }
  .sl-score{ margin-left:.5em; font-size:1.7em; font-weight:500; letter-spacing:.03em; vertical-align:-.1em; color:var(--sl-accent); }
  .sl-score.sl-full{ color:var(--sl-ok); }
  .markdown-main-panel h3{ color:var(--sl-accent) !important; font-size:1.05em !important; margin-top:1.4em !important; }

  /* ---- 表格 ---- */
  .markdown-main-panel table{
    border-collapse:separate !important; border-spacing:0 !important;
    border:1px solid var(--sl-border) !important; border-radius:10px; overflow:hidden;
  }
  .markdown-main-panel th{ background:var(--sl-surface) !important; }
  .markdown-main-panel th, .markdown-main-panel td{
    padding:9px 14px !important; border:none !important; border-bottom:1px solid var(--sl-border) !important;
    line-height:1.6 !important; vertical-align:top;
  }
  .markdown-main-panel tr:last-child td{ border-bottom:none !important; }
  /* Gemini 用每格的 ::after 畫列分隔線，左右各內縮 12px，欄與欄之間會斷開；拿掉，只留整條的 border-bottom */
  .markdown-main-panel td::after, .markdown-main-panel th::after{ display:none !important; }
  .markdown-main-panel tbody tr:nth-child(even) td{ background:var(--sl-zebra); }
  /* 6 欄以上的表格字級略縮 */
  .markdown-main-panel table-block.sl-wide th, .markdown-main-panel table-block.sl-wide td{ font-size:calc(var(--sl-fs) - 2px) !important; padding:8px 11px !important; }
  .markdown-main-panel td.sl-ok{ color:var(--sl-ok) !important; background:var(--sl-ok-bg) !important; font-weight:600; text-align:center; }
  .markdown-main-panel td.sl-bad{ color:var(--sl-bad) !important; background:var(--sl-bad-bg) !important; font-weight:600; text-align:center; }

  /* ---- 引用 chip：預設隱藏 ---- */
  body:not(.sl-show-src) source-inline-chip,
  body:not(.sl-show-src) sources-carousel-inline,
  body:not(.sl-show-src) source-footnote{ display:none !important; }

  /* ---- SVG 圖 ---- */
  .sl-fig{ box-sizing:border-box; margin:1.2em auto 1.4em; padding:14px 8px 6px; text-align:center; color:inherit; }
  .sl-fig svg, .sl-fig img{ display:block; margin:0 auto; width:100%; height:auto; overflow:visible; }
  .sl-fig-src{ display:block; margin:6px 0 0 auto; font:inherit; font-size:12px; background:none; border:none;
    color:var(--sl-text-dim); cursor:pointer; opacity:.6; }
  .sl-fig-src:hover{ opacity:1; text-decoration:underline; }

  /* ---- 課末練習：題目下方直接作答 ---- */
  .sl-field{ display:flex; flex-wrap:wrap; align-items:baseline; gap:6px 10px; margin:.45em 0 .3em; }
  .sl-field .sl-lab{ color:var(--sl-text-dim); }
  .sl-field input{
    font:inherit; color:inherit; background:transparent; width:7.5em; max-width:100%;
    border:none; border-bottom:1.5px solid var(--sl-line); border-radius:0; padding:1px 4px; outline:none;
  }
  .sl-field input:focus{ border-bottom-color:var(--sl-accent); }
  .sl-chip{
    font:inherit; font-size:.95em; min-width:2.6em; padding:2px 12px; cursor:pointer;
    border:1px solid var(--sl-line); border-radius:7px; background:transparent; color:inherit;
  }
  .sl-chip:hover{ border-color:var(--sl-accent); }
  .sl-chip.sl-sel{ border-color:var(--sl-accent); background:var(--sl-accent-soft); color:var(--sl-accent); font-weight:600; }

  /* 考卷式版面：圓圈題號、題與題之間分隔線、題型小標籤、作答區淺底 */
  .sl-quiz-meta{ max-width:var(--sl-w); margin:-.3em auto .4em !important; color:var(--sl-text-dim); font-size:14px; }
  .markdown-main-panel ol.sl-quiz-ol{ list-style:none !important; padding-left:0 !important; counter-reset:slq;
    border-top:1px solid var(--sl-border); margin-top:.4em !important; }
  .markdown-main-panel ol.sl-quiz-ol > li.sl-q{ counter-increment:slq; position:relative;
    padding:20px 4px 18px 50px !important; margin:0 !important; border-bottom:1px solid var(--sl-border); }
  .markdown-main-panel ol.sl-quiz-ol > li.sl-q::marker{ content:""; }
  .markdown-main-panel ol.sl-quiz-ol > li.sl-q::before{ content:counter(slq); position:absolute; left:6px; top:21px;
    width:28px; height:28px; line-height:25px; box-sizing:border-box; text-align:center;
    border:1.5px solid var(--sl-line); border-radius:50%; font-size:14px; font-weight:600; }
  .markdown-main-panel li.sl-q .sl-field{ margin:12px 0 0; padding:10px 14px; background:var(--sl-surface); border-radius:8px; }
  .markdown-main-panel li.sl-q .sl-field::before{ content:attr(data-label); font-size:13px; color:var(--sl-text-dim); margin-right:6px; }
  .markdown-main-panel li.sl-q li.sl-opt{ list-style:none; cursor:pointer; margin:3px 0 !important; padding:5px 10px !important;
    border:1px solid transparent; border-radius:7px; }
  /* Gemini 用 ::before 畫清單圓點，固定在最左邊，會撞到選中框；選項已有 A. B.，拿掉圓點 */
  .markdown-main-panel li.sl-q li.sl-opt::before{ display:none !important; }
  .markdown-main-panel li.sl-q li.sl-opt:hover{ background:var(--sl-surface); }
  .markdown-main-panel li.sl-q li.sl-opt.sl-sel{ border-color:var(--sl-accent); background:var(--sl-accent-soft); color:var(--sl-accent); }
  .sl-fallback{ max-width:var(--sl-w); margin:.8em auto 0; }
  .sl-quiz-actions{ box-sizing:border-box; max-width:var(--sl-w); margin:1.2em auto 2.2em;
    display:flex; flex-wrap:wrap; align-items:center; gap:8px; }
  .sl-quiz-actions.sl-indent{ padding-left:50px; } /* 跟題目下方的作答格同一左緣（讓出題號圓圈的寬度） */
  /* 三個按鈕同高、同圓角、同字級；主按鈕是低調實心，其餘是無框按鈕（不用底線文字，避免高低不一） */
  .sl-send, .sl-link{
    font:inherit; font-size:14px; letter-spacing:.03em; height:36px; padding:0 16px; box-sizing:border-box;
    display:inline-flex; align-items:center; border-radius:8px; cursor:pointer;
  }
  .sl-send{ border:1px solid var(--sl-line); background:var(--sl-surface-strong); color:var(--sl-strong); font-weight:500; }
  .sl-send:hover{ border-color:var(--sl-accent); }
  .sl-send:disabled{ opacity:.45; cursor:default; }
  .sl-link{ border:1px solid transparent; background:none; color:var(--sl-text-dim); }
  .sl-link:hover{ background:var(--sl-surface); color:var(--sl-text); }
  .sl-link:disabled{ display:none; }
  .sl-sent{ color:var(--sl-text-dim); font-size:14px; margin-left:8px; }

  /* ---- 右側課程目錄 ---- */
  #sl-panel{
    position:fixed; top:76px; right:16px; width:230px; max-height:calc(100vh - 160px); overflow:auto;
    background:var(--sl-panel); border:1px solid var(--sl-border); border-radius:12px;
    padding:12px 14px; font-size:13px; z-index:50; color:var(--sl-text); letter-spacing:.02em;
    font-family:"Google Sans Flex","Google Sans","Noto Sans TC","Microsoft JhengHei",sans-serif;
  }
  #sl-panel.sl-min .sl-body{ display:none; }
  #sl-panel .sl-top{ display:flex; justify-content:space-between; align-items:center; gap:8px; font-weight:600; }
  #sl-panel .sl-tog{ cursor:pointer; color:var(--sl-text-dim); font-weight:400; user-select:none; }
  #sl-panel .sl-prog{ height:4px; border-radius:2px; background:var(--sl-border); margin:10px 0 4px; overflow:hidden; }
  #sl-panel .sl-prog > i{ display:block; height:100%; background:var(--sl-accent); }
  #sl-panel .sl-sub{ color:var(--sl-text-dim); margin-bottom:8px; }
  #sl-panel .sl-review{ margin:0 0 10px; padding:8px 10px; border-radius:8px; background:var(--sl-surface); }
  #sl-panel .sl-review-t{ font-weight:600; color:var(--sl-amber); margin-bottom:3px; }
  #sl-panel .sl-review-i{ padding:2px 0; line-height:1.5; }
  #sl-panel a{ display:block; padding:4px 6px; border-radius:6px; color:inherit; text-decoration:none; cursor:pointer;
    white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  #sl-panel a:hover{ background:var(--sl-accent-soft); }
  #sl-panel a.sl-l1{ font-weight:600; margin-top:6px; }
  #sl-panel a.sl-l2{ padding-left:16px; color:var(--sl-text-dim); }
  #sl-panel label{ display:flex; gap:6px; align-items:center; margin-top:10px; color:var(--sl-text-dim); cursor:pointer; }
  #sl-panel .sl-wrow{ display:flex; align-items:center; gap:6px; margin-top:10px; color:var(--sl-text-dim); }
  #sl-panel .sl-wrow > span:first-child{ min-width:4.6em; }
  #sl-panel .sl-wrow button{ font:inherit; font-size:12px; padding:2px 10px; cursor:pointer; color:inherit;
    background:transparent; border:1px solid var(--sl-border); border-radius:6px; }
  #sl-panel .sl-wrow button.sl-on{ border-color:var(--sl-accent); color:var(--sl-accent); }
  @media (max-width:1400px){ #sl-panel{ display:none; } }
  `;

  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const panels = () => [...document.querySelectorAll('.markdown-main-panel')];

  // ---------- 繁簡雙語 ----------
  // 格式標記（skill 輸出、這裡解析）繁體簡體都認；介面文字跟著 Gemini 介面語言切換。
  // 改任何標記前先看 README 的「格式約定」：skill 和腳本要一起改。
  const HANS = /^zh-(cn|sg|hans)/i.test(document.documentElement.lang || '');
  const T = HANS ? {
    toc: '课程目录', collapse: '收起', expand: '展开', src: '显示引用来源', width: '版面宽度', size: '字号',
    w: { s: '窄', m: '中', l: '宽' }, f: { s: '小', m: '中', l: '大' }, none: '尚未排课',
    prog: (c, t) => `第 ${c} 课 / 共 ${t} 课`, cur: (c) => `第 ${c} 课`,
    answer: '作答', pick: '点选上方选项', picked: '已选 ', send: '送出答案', allNo: '全部不会',
    skip: '跳过练习，直接下一课', sent: '已送出', srcCode: '源代码', review: '待复习', meta: (n) => `共 ${n} 题・空着的题目会送出「不会」`,
  } : {
    toc: '課程目錄', collapse: '收合', expand: '展開', src: '顯示引用來源', width: '版面寬度', size: '字級',
    w: { s: '窄', m: '中', l: '寬' }, f: { s: '小', m: '中', l: '大' }, none: '尚未排課',
    prog: (c, t) => `第 ${c} 課 / 共 ${t} 課`, cur: (c) => `第 ${c} 課`,
    answer: '作答', pick: '點選上方選項', picked: '已選 ', send: '送出答案', allNo: '全部不會',
    skip: '跳過練習，直接下一課', sent: '已送出', srcCode: '原始碼', review: '待複習', meta: (n) => `共 ${n} 題・空著的題目會送出「不會」`,
  };
  // 送回 Gemini 的字（不會／繼續）跟著課程內容的字體走：內容是簡體就送簡體
  const hansText = (str) => (str.match(/[课练对应记说觉会续题]/g) || []).length > (str.match(/[課練對應記說覺會續題]/g) || []).length;
  const topBlock = (node) => node.closest('.markdown-main-panel > *') || node;

  // Gemini 開了 Trusted Types，解析 SVG 要經過自己的 policy（名稱重複會失敗，存在 window 重用）
  let policy = window.__slPolicy || null;
  if (!policy && window.trustedTypes) {
    try { policy = window.trustedTypes.createPolicy('sl-svg', { createHTML: (s) => s }); window.__slPolicy = policy; } catch (e) { policy = null; }
  }

  // ---------- 選擇器（多候選，Gemini 改版時只要改這裡；參考 Gemini Helper、gemini-inline-ui） ----------
  const SEL = {
    editor: 'rich-textarea .ql-editor, rich-textarea [contenteditable="true"], .ql-editor[contenteditable="true"]',
    send: 'button.send-button, button[aria-label*="Send" i], button[aria-label*="傳送"], button[aria-label*="送出"], button[aria-label*="提交"]',
    stop: 'button[aria-label*="Stop" i], button[aria-label*="停止"], button mat-icon[fonticon="stop"]',
  };
  // 生成中：停止鈕看得見（比「DOM 停 N 毫秒」可靠，Gemini 思考時會停很久）
  const isGenerating = () => [...document.querySelectorAll(SEL.stop)].some((b) => b.offsetParent !== null);

  // ---------- 送出訊息到 Gemini 輸入框 ----------
  async function send(text) {
    const ed = document.querySelector(SEL.editor);
    if (!ed) return;
    ed.focus();
    document.execCommand('selectAll', false, null);
    document.execCommand('insertText', false, text);
    if (!ed.textContent.includes(text.slice(0, 8))) { // execCommand 失敗時的備援
      ed.textContent = text;
      ed.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }));
    }
    for (let i = 0; i < 20; i++) {
      await sleep(100);
      const btn = [...document.querySelectorAll(SEL.send)].find((b) => !b.disabled && b.offsetParent !== null);
      if (btn) { btn.click(); return; }
    }
    ed.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true }));
  }

  // ---------- 標題分類、批改上色 ----------
  function decorate(md) {
    // 每次都重新判斷：Gemini 串流時會重畫元素、洗掉我們加的 class，不能靠「處理過」的標記跳過
    md.querySelectorAll('h2').forEach((h) => {
      const t = h.textContent;
      if (/[練练][習习]|[測测][驗验]|小[測测]|作答|重考/.test(t)) h.classList.add('sl-h-quiz');
      else if (/必[記记]|重[點点]整理|公式整理/.test(t)) h.classList.add('sl-h-key');
    });
    // 字級層次：H1 下一行「對應：…」縮成小字出處，再下一段是導言（放大）；「註：」段落縮小
    md.querySelectorAll('h1').forEach((h) => {
      let n = h.nextElementSibling;
      if (n && n.tagName === 'P' && /^\s*[對对][應应]/.test(n.textContent)) { n.classList.add('sl-caption'); n = n.nextElementSibling; }
      if (n && n.tagName === 'P' && n.textContent.length < 180) n.classList.add('sl-lead');
    });
    md.querySelectorAll(':scope > p').forEach((p) => {
      if (/^\s*([註注]|[補补]充|[備备][註注]|待[複复][習习])[：:]/.test(p.textContent)) p.classList.add('sl-note');
    });
    // 批改分數變大數字：「## 第 1 課批改：2 / 4」
    md.querySelectorAll('h2').forEach((h) => {
      if (h.querySelector('.sl-score')) return;
      // 冒號可有可無：串流中被重畫過的標題可能只剩「第 1 課批改2 / 4」
      const m = h.textContent.match(/^\s*(.*?批改)\s*[：:]?\s*(\d+)\s*\/\s*(\d+)\s*$/);
      if (!m) return; // 串流中分數還沒寫完就先不動
      h.textContent = m[1];
      h.appendChild(el('span', 'sl-score' + (m[2] === m[3] ? ' sl-full' : ''), `${m[2]} / ${m[3]}`));
    });
    md.querySelectorAll('table-block:not([data-sl])').forEach((tb) => {
      const t = tb.querySelector('table');
      if (!t || !t.rows.length) return; // 串流中還沒長出表格
      tb.dataset.sl = '1';
      if (t.rows[0].cells.length >= 6) tb.classList.add('sl-wide');
    });
    md.querySelectorAll('td').forEach((td) => {
      const t = td.textContent.trim();
      if (/^(✓|✔|✅|對|正確)/.test(t)) td.classList.add('sl-ok');
      else if (/^(✗|✘|❌|×|錯|錯誤)/.test(t)) td.classList.add('sl-bad');
    });
  }

  // ---------- ```svg 程式碼區塊 → 圖 ----------
  function sanitizeSvg(root) {
    root.querySelectorAll('script, foreignObject, iframe, object, embed, image').forEach((n) => n.remove());
    for (const n of [root, ...root.querySelectorAll('*')]) {
      for (const a of [...n.attributes]) {
        const name = a.name.toLowerCase();
        if (name.startsWith('on') || /javascript:/i.test(a.value) ||
            ((name === 'href' || name === 'xlink:href') && !a.value.trim().startsWith('#'))) n.removeAttribute(a.name);
      }
    }
  }
  function renderSvgBlocks(md) {
    md.querySelectorAll('code-block:not([data-sl-svg])').forEach((cb) => {
      const src = (cb.querySelector('code') || cb).textContent.trim();
      if (!/^(<\?xml[^>]*>\s*)?<svg[\s>]/i.test(src) || !/<\/svg>$/i.test(src)) return; // 串流中還沒寫完就先跳過
      let svg = null;
      try {
        const doc = new DOMParser().parseFromString(policy ? policy.createHTML(src) : src, 'image/svg+xml');
        if (!doc.querySelector('parsererror')) {
          svg = document.importNode(doc.documentElement, true);
          sanitizeSvg(svg);
        }
      } catch (e) { svg = null; }
      const fig = el('div', 'sl-fig');
      fig.dataset.slWidget = '1';
      if (svg) {
        const w = parseFloat(svg.getAttribute('width')), h = parseFloat(svg.getAttribute('height'));
        if (!svg.getAttribute('viewBox') && w && h) svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
        svg.removeAttribute('width'); svg.removeAttribute('height');
        if (w) svg.style.maxWidth = w + 'px';
        fig.appendChild(svg);
      } else {
        const img = el('img');
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
        fig.appendChild(img);
      }
      const tog = el('button', 'sl-fig-src', T.srcCode);
      tog.onclick = () => cb.classList.toggle('sl-hide');
      fig.appendChild(tog);
      cb.dataset.slSvg = '1';
      cb.classList.add('sl-hide');
      cb.after(fig);
    });
  }

  // ---------- 段落開頭的制式標籤（直覺說明：、卡住的地方：、記法：…）看起來像機器人，藏起來 ----------
  const LABEL_RE = /^\s*(直[覺觉][說说]明|直[覺觉]理解|直[覺觉]|白[話话][說说]明|白[話话]|[說说]明|解[說说]|卡住的地方|[錯错]在哪[裡里]?|完整推[導导]|正[確确]推[導导]|推[導导]|[記记]法|[記记][憶忆]法|口[訣诀]|重[點点]|核心[觀观]念|核心概念|[結结][論论]|小[結结]|小例子|例子|[舉举]例|[範范]例|原理|[為为]什[麼么]|做法|步[驟骤])\s*[：:]?\s*$/;
  // 粗體是否在段落（p/li）最開頭；Gemini 有時把句子包在 <span> 裡，要一層層往上看
  const atBlockStart = (b) => {
    for (let node = b; node; node = node.parentElement) {
      if (/^(P|LI)$/.test(node.tagName)) return true;
      if (node.classList && node.classList.contains('markdown-main-panel')) return false;
      let prev = node.previousSibling;
      while (prev && prev.nodeType === 3 && !prev.textContent.trim()) prev = prev.previousSibling;
      if (prev) return false;
    }
    return false;
  };
  const labelText = (b) => b.textContent.replace(/[：:]\s*$/, '').trim();
  const hasColon = (b) => /[：:]\s*$/.test(b.textContent) ||
    (b.nextSibling && b.nextSibling.nodeType === 3 && /^\s*[：:]/.test(b.nextSibling.textContent));
  function stripLabels(mds) {
    const cands = [];
    mds.forEach((md) => md.querySelectorAll('b, strong').forEach((b) => {
      if (b.closest('li.sl-q, table, h1, h2, h3') || !atBlockStart(b) || !hasColon(b)) return;
      const t = labelText(b);
      // 純中文短標籤才算（「第 1 題」「VPN 3」這種帶數字英文的是內容，不動）
      if (/^([對对][應应]|[註注]|待[複复][習习]|作答|下一步)$/.test(t)) return; // 格式約定的標記，不是制式標籤
      if (t.length >= 2 && t.length <= 8 && /^[一-鿿（）()、]+$/.test(t)) cands.push({ b, t });
    }));
    const freq = {};
    cands.forEach(({ t }) => { freq[t] = (freq[t] || 0) + 1; });
    cands.forEach(({ b, t }) => {
      if (b.classList.contains('sl-hide') || !(LABEL_RE.test(t) || freq[t] >= 2)) return; // 已知標籤，或同一標籤出現兩次以上
      b.classList.add('sl-hide');
      const n = b.nextSibling;
      if (n && n.nodeType === 3) n.textContent = n.textContent.replace(/^\s*[：:]\s*/, '');
    });
  }

  // ---------- 課末練習：題目下方直接作答 ----------
  const BLANK = /＿+|_{2,}/;
  function parseAnswerLine(text) {
    const body = text.replace(/^[\s\S]*?作答[：:]\s*/, '').trim();
    const parts = body.split(/(?:^|\s)(\d{1,2})[.．、]\s*/).filter((s) => s !== undefined);
    const items = [];
    for (let i = 1; i < parts.length; i += 2) items.push({ n: parts[i], tpl: (parts[i + 1] || '').trim() });
    return items.filter((it) => BLANK.test(it.tpl) || it.tpl === '');
  }
  const answerLine = (md) => {
    const cand = [...md.querySelectorAll('p, pre, code-block')].filter((p) => /作答[：:]/.test(p.textContent) && BLANK.test(p.textContent));
    return cand[cand.length - 1];
  };

  function makeField(it, li, onEnter) {
    const segs = (it.tpl || '＿').split(BLANK);
    const row = el('div', 'sl-field');
    row.dataset.label = T.answer;
    row.dataset.slWidget = '1';
    const single = segs.length === 2 && !segs[0].trim() && !segs[1].trim();
    // 選擇題（選項寫成子清單）：整行選項直接點選
    const optLis = li ? [...li.querySelectorAll(':scope > ul > li, :scope > ol > li')]
      .filter((o) => /^\s*[A-F][.．、)）]/.test(o.textContent)) : [];
    if (single && optLis.length >= 2) {
      let picked = '';
      const shown = el('span', 'sl-lab', T.pick);
      row.appendChild(shown);
      optLis.forEach((o) => {
        const L = o.textContent.trim()[0];
        o.classList.add('sl-opt');
        o.onclick = () => {
          if (o.dataset.slLocked) return;
          picked = picked === L ? '' : L;
          optLis.forEach((x) => x.classList.toggle('sl-sel', x.textContent.trim()[0] === picked));
          shown.textContent = picked ? T.picked + picked : T.pick;
        };
      });
      return { row, segs, vals: () => [picked], lock: () => optLis.forEach((o) => { o.dataset.slLocked = '1'; }) };
    }
    const letters = li ? [...li.innerText.matchAll(/(?:^|\n)\s*([A-F])[.．、)）]\s*\S/g)].map((m) => m[1]) : [];
    if (single && letters.length >= 2) { // 選擇題（選項寫在同一段）：A/B/C/D 點選
      let picked = '';
      const chips = letters.map((L) => {
        const c = el('button', 'sl-chip', L);
        c.type = 'button';
        c.onclick = () => { picked = picked === L ? '' : L; chips.forEach((x) => x.classList.toggle('sl-sel', x.textContent === picked)); };
        row.appendChild(c);
        return c;
      });
      return { row, segs, vals: () => [picked], lock: () => chips.forEach((c) => { c.disabled = true; }) };
    }
    const inputs = [];
    segs.forEach((s, i) => {
      if (s.trim()) row.appendChild(el('span', 'sl-lab', s.trim()));
      if (i < segs.length - 1) {
        const inp = el('input');
        inp.type = 'text';
        inp.placeholder = '　';
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); onEnter(); } });
        inp.addEventListener('input', () => { // 長答案（例如最終 TLB 內容）自動加寬
          const w = [...inp.value].reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? 1 : 0.58), 0);
          inp.style.width = Math.max(7.5, Math.min(40, w + 1.5)) + 'em';
        });
        row.appendChild(inp);
        inputs.push(inp);
      }
    });
    return { row, segs, vals: () => inputs.map((x) => x.value.trim()), lock: () => inputs.forEach((x) => { x.disabled = true; }) };
  }

  function enhanceQuiz(md) {
    if (md.querySelector('.sl-quiz-actions')) return;
    const line = answerLine(md);
    if (!line) return;
    const items = parseAnswerLine(line.textContent);
    if (!items.length) return;
    const host = topBlock(line);
    const H = hansText(md.textContent); // 送回去的「不會／繼續」跟內容同字體

    // 找「作答：」上方、同一小節內的題目清單
    let lis = [], qol = null, qh = null;
    for (let s = host.previousElementSibling; s; s = s.previousElementSibling) {
      if (/^H[12]$/.test(s.tagName)) { qh = s; break; }
      if (!qol && s.tagName === 'OL') { qol = s; lis = [...s.children].filter((c) => c.tagName === 'LI'); }
    }
    if (qol) { qol.classList.add('sl-quiz-ol'); lis.forEach((li) => li.classList.add('sl-q')); }
    // 題目開頭的「（單選）」「（填數值）」這類題型標籤是廢話，藏起來（作答格本身就看得出題型）
    const TYPE_RE = /^\s*[（(]\s*([單单][選选]|多[選选]|[複复][選选]|[選选][擇择]|填[數数]值|填空|[數数]值|[簡简]答|[簡简]短|追[蹤踪]|[計计]算|推[導导]|是非|判[斷断])[^）)]{0,8}[）)]\s*$/;
    lis.forEach((li) => {
      const b = li.querySelector(':scope > p:first-child > b:first-child, :scope > p:first-child > strong:first-child');
      if (!b || !TYPE_RE.test(b.textContent)) return;
      b.classList.add('sl-hide');
      const n = b.nextSibling; // 標籤後面的空格一併去掉，題目才不會縮排一格
      if (n && n.nodeType === 3) n.textContent = n.textContent.replace(/^\s+/, '');
    });
    if (qh) {
      const meta = el('div', 'sl-quiz-meta', T.meta(items.length));
      meta.dataset.slWidget = '1';
      qh.after(meta);
    }
    const pickLi = (it, idx) => (lis.length === items.length ? lis[idx] : lis[+it.n - 1]) || null;

    let submit = () => {};
    const fields = items.map((it, idx) => ({ it, li: pickLi(it, idx), ...makeField(it, pickLi(it, idx), () => submit()) }));
    let fallback = null;
    fields.forEach((f) => {
      if (f.li) { f.li.appendChild(f.row); return; }
      if (!fallback) { fallback = el('div', 'sl-fallback'); fallback.dataset.slWidget = '1'; host.after(fallback); }
      f.row.prepend(el('span', 'sl-lab', f.it.n + '.'));
      fallback.appendChild(f.row);
    });

    const compose = (allUnknown) => '作答：' + fields.map(({ it, segs, vals }) => {
      const v = vals();
      if (allUnknown || v.every((x) => !x)) return `${it.n}. ${H ? '不会' : '不會'}`;
      let s = '';
      segs.forEach((seg, i) => { s += seg.trim(); if (i < segs.length - 1) s += v[i] || '？'; });
      return `${it.n}. ${s}`;
    }).join('　');

    const bar = el('div', 'sl-quiz-actions' + (qol && !fallback ? ' sl-indent' : ''));
    bar.dataset.slWidget = '1';
    const bSend = el('button', 'sl-send', T.send);
    const bNone = el('button', 'sl-link', T.allNo);
    const bSkip = el('button', 'sl-link', T.skip);
    const note = el('span', 'sl-sent');
    const fire = (txt) => {
      send(txt);
      fields.forEach((f) => f.lock());
      [bSend, bNone, bSkip].forEach((b) => { b.disabled = true; });
      note.textContent = T.sent;
    };
    submit = () => fire(compose(false));
    bSend.onclick = submit;
    bNone.onclick = () => fire(compose(true));
    bSkip.onclick = () => fire(H ? '继续' : '繼續');
    bar.append(bSend, bNone, bSkip, note);
    (fallback || host).after(bar);

    host.classList.add('sl-hide'); // 原始「作答：＿」行
    const hint = host.nextElementSibling && host.nextElementSibling !== bar ? host.nextElementSibling : bar.nextElementSibling;
    if (hint && /不[會会]的[寫写]|跳[過过][練练][習习]/.test(hint.textContent) && hint.tagName === 'P') hint.classList.add('sl-hide');
  }

  // 「下一步：回覆『開始』…」→ 按鈕（只看最後一則）
  function enhanceNext(md) {
    if (md.querySelector('.sl-next, .sl-quiz-actions')) return;
    const next = [...md.querySelectorAll('p')].filter((p) => /^\s*下一步/.test(p.textContent) && /『[^』]+』/.test(p.textContent));
    const p = next[next.length - 1];
    if (!p) return;
    const bar = el('div', 'sl-quiz-actions sl-next');
    bar.dataset.slWidget = '1';
    [...p.textContent.matchAll(/『([^』]+)』/g)].forEach((m, i) => {
      const b = el('button', i === 0 ? 'sl-send' : 'sl-link', m[1]);
      b.onclick = () => send(m[1]);
      bar.appendChild(b);
    });
    p.after(bar);
  }

  // ---------- 右側目錄與進度 ----------
  let panel, listBox, progBar, progText, reviewBox;
  const store = {
    get: (k, d) => { try { return localStorage.getItem(k) ?? d; } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* 無痕或封鎖儲存時就不記 */ } },
  };
  const WIDTHS = { s: 820, m: 960, l: 1120 };
  const SIZES = { s: 16, m: 17, l: 18 };
  const LEGACY = { 窄: 's', 寬: 'l', 宽: 'l', 小: 's', 中: 'm', 大: 'l' }; // 早期版本存的是中文名稱
  let tog, wBtns = [], fBtns = [];
  function applySize(k) {
    k = LEGACY[k] || k;
    if (!SIZES[k]) k = 'm';
    document.body.style.setProperty('--sl-fs', SIZES[k] + 'px');
    fBtns.forEach((b) => b.classList.toggle('sl-on', b.dataset.k === k));
    store.set('sl-fs', k);
  }
  function setMin(min, remember) {
    panel.classList.toggle('sl-min', min);
    tog.textContent = min ? T.expand : T.collapse;
    if (remember) store.set('sl-panel-min', min ? '1' : '0');
  }
  function applyWidth(k) {
    k = LEGACY[k] || k;
    if (!WIDTHS[k]) k = 'm';
    document.body.style.setProperty('--sl-w', WIDTHS[k] + 'px');
    wBtns.forEach((b) => b.classList.toggle('sl-on', b.dataset.k === k));
    store.set('sl-width', k);
  }
  // 目錄展開時若會蓋到內文就自動收起（只在建立、換寬度、視窗縮放時檢查，不跟使用者手動展開搶）
  function fitPanel() {
    if (!panel || panel.classList.contains('sl-min')) return;
    const p = document.querySelector('.markdown-main-panel > p');
    if (!p) return;
    const pr = panel.getBoundingClientRect();
    if (pr.width && p.getBoundingClientRect().right > pr.left - 8) setMin(true, false);
  }
  let resizeTimer = null;
  const onResize = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(fitPanel, 200); };
  window.addEventListener('resize', onResize);

  function ensurePanel() {
    if (panel && document.body.contains(panel)) return;
    panel = el('div');
    panel.id = 'sl-panel';
    const top = el('div', 'sl-top');
    top.appendChild(el('span', null, T.toc));
    tog = el('span', 'sl-tog', T.collapse);
    tog.onclick = () => setMin(!panel.classList.contains('sl-min'), true);
    top.appendChild(tog);
    const body = el('div', 'sl-body');
    const prog = el('div', 'sl-prog');
    progBar = el('i');
    prog.appendChild(progBar);
    progText = el('div', 'sl-sub');
    reviewBox = el('div', 'sl-review');
    listBox = el('div');
    const lab = el('label');
    const cb = el('input');
    cb.type = 'checkbox';
    cb.onchange = () => document.body.classList.toggle('sl-show-src', cb.checked);
    lab.append(cb, el('span', null, T.src));
    const wrow = el('div', 'sl-wrow');
    wrow.appendChild(el('span', null, T.width));
    wBtns = Object.keys(WIDTHS).map((k) => {
      const b = el('button', null, T.w[k]);
      b.type = 'button';
      b.dataset.k = k;
      b.onclick = () => { applyWidth(k); fitPanel(); };
      wrow.appendChild(b);
      return b;
    });
    const frow = el('div', 'sl-wrow');
    frow.appendChild(el('span', null, T.size));
    fBtns = Object.keys(SIZES).map((k) => {
      const b = el('button', null, T.f[k]);
      b.type = 'button';
      b.dataset.k = k;
      b.onclick = () => applySize(k);
      frow.appendChild(b);
      return b;
    });
    body.append(prog, progText, reviewBox, listBox, lab, wrow, frow);
    panel.append(top, body);
    document.body.appendChild(panel);
    document.body.classList.add('sl-panel-on');
    applyWidth(store.get('sl-width', 'm'));
    applySize(store.get('sl-fs', 'm'));
    setMin(store.get('sl-panel-min', '0') === '1', false);
    requestAnimationFrame(fitPanel);
  }

  function updatePanel(mds) {
    ensurePanel();
    let total = 0;
    for (const md of mds) {
      for (const tb of md.querySelectorAll('table')) {
        const n = [...tb.querySelectorAll('tbody tr')].filter((tr) => /第\s*\d+\s*[課课]/.test(tr.cells[0]?.textContent || '')).length;
        if (n > total) total = n;
      }
    }
    const heads = [];
    mds.forEach((md) => md.querySelectorAll('h1, h2').forEach((h) => heads.push(h)));
    let cur = 0;
    heads.forEach((h) => { const m = h.tagName === 'H1' && h.textContent.match(/^\s*第\s*(\d+)\s*[課课]/); if (m) cur = Math.max(cur, +m[1]); });
    progBar.style.width = total ? Math.min(100, (cur / total) * 100) + '%' : '0%';
    progText.textContent = total ? T.prog(cur || 0, total) : (cur ? T.cur(cur) : T.none);
    // 待複習：取對話裡最新的一行「待複習：A（第 1 課）、B（第 2 課）」
    let review = '';
    mds.forEach((md) => md.querySelectorAll('p').forEach((p) => {
      const m = p.textContent.match(/^\s*待[複复][習习]\s*[：:]\s*(.+)$/);
      if (m) review = m[1].trim().replace(/[。.]$/, '');
    }));
    const items = review && !/^[無无](?:[（(][^）)]*[）)])?$/.test(review)
      ? review.split(/[、，,；;](?![^（(]*[）)])/).map((x) => x.trim()).filter(Boolean) : [];
    reviewBox.replaceChildren();
    reviewBox.style.display = items.length ? '' : 'none';
    if (items.length) {
      reviewBox.appendChild(el('div', 'sl-review-t', `${T.review}（${items.length}）`));
      items.forEach((x) => reviewBox.appendChild(el('div', 'sl-review-i', x)));
    }
    const lastMd = [...mds].reverse().find((md) => md.querySelector('h1, h2')) || mds[mds.length - 1];
    listBox.replaceChildren();
    heads.forEach((h) => {
      const isH1 = h.tagName === 'H1';
      if (!isH1 && !lastMd.contains(h)) return;
      const a = el('a', isH1 ? 'sl-l1' : 'sl-l2', h.textContent.replace(/^\s*\d+\.\s*/, '').trim());
      a.title = h.textContent.trim();
      a.onclick = () => h.scrollIntoView({ behavior: 'smooth', block: 'start' });
      listBox.appendChild(a);
    });
  }

  // ---------- 主迴圈（等串流停 700ms 才處理） ----------
  let timer = null;
  function run() {
    const mds = panels();
    if (!mds.length) { if (panel) panel.remove(); document.body.classList.remove('sl-panel-on'); return; }
    mds.forEach((md) => decorate(md));
    updatePanel(mds);
    if (isGenerating()) { clearTimeout(timer); timer = setTimeout(run, 1200); return; } // 寫完才加作答與圖
    mds.forEach((md) => renderSvgBlocks(md));
    stripLabels(mds);
    const quizMd = [...mds].reverse().find((md) => answerLine(md));
    if (quizMd) enhanceQuiz(quizMd);
    enhanceNext(mds[mds.length - 1]);
  }
  const mine = (n) => n && n.closest && (n.closest('#sl-panel') || n.closest('[data-sl-widget]'));
  const obs = new MutationObserver((muts) => {
    const ours = (m) => mine(m.target) ||
      (m.addedNodes.length > 0 && [...m.addedNodes].every((x) => x.dataset && x.dataset.slWidget));
    if (muts.every(ours)) return;
    clearTimeout(timer);
    timer = setTimeout(run, 700);
  });
  obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  window.__slCleanup = () => {
    obs.disconnect(); clearTimeout(timer); style.remove();
    if (panel) panel.remove();
    document.querySelectorAll('[data-sl-widget]').forEach((e) => e.remove());
    document.querySelectorAll('.sl-hide').forEach((e) => e.classList.remove('sl-hide'));
    document.querySelectorAll('.sl-wide-wrap').forEach((e) => e.classList.remove('sl-wide-wrap'));
    document.querySelectorAll('.sl-quiz-ol, .sl-q').forEach((e) => e.classList.remove('sl-quiz-ol', 'sl-q'));
    document.querySelectorAll('.sl-opt').forEach((e) => { e.classList.remove('sl-opt', 'sl-sel'); e.onclick = null; delete e.dataset.slLocked; });
    document.body.classList.remove('sl-panel-on');
    document.body.style.removeProperty('--sl-w');
    document.body.style.removeProperty('--sl-fs');
    window.removeEventListener('resize', onResize);
    document.querySelectorAll('[data-sl-svg]').forEach((e) => { delete e.dataset.slSvg; });
    document.querySelectorAll('[data-sl]').forEach((e) => { delete e.dataset.sl; e.classList.remove('sl-h-quiz', 'sl-h-key', 'sl-ok', 'sl-bad', 'sl-wide'); });
    document.querySelectorAll('.sl-h-quiz, .sl-h-key, .sl-ok, .sl-bad').forEach((e) => e.classList.remove('sl-h-quiz', 'sl-h-key', 'sl-ok', 'sl-bad'));
    document.querySelectorAll('.sl-caption, .sl-lead, .sl-note').forEach((e) => e.classList.remove('sl-caption', 'sl-lead', 'sl-note'));
  };
  run();
})();
