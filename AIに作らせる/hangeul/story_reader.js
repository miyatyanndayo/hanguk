/**
 * TOPIK 1級〜中級基礎 読解リーダー＆タップ辞書・文法解説モジュール（story_reader.js）
 * 物語を自然な文章レイアウトで表示し、単語タップ時に単語解説・和訳・文法・音声再生を表示します。
 */
(function () {
  if (window.__STORY_READER_INITIALIZED__) return;
  window.__STORY_READER_INITIALIZED__ = true;

  // 活用形 → 辞書原形マッピング（不規則・縮約・連体形対応）
  const CONJ_TO_BASE = {
    "작은": "작다", "예쁜": "예쁘다", "더운": "덥다", "추운": "춥다", "좋은": "좋다",
    "바빠요": "바쁘다", "일어나요": "일어나다", "말해요": "말하다", "가서": "가다",
    "만나요": "만나다", "만나고": "만나다", "맛있는": "맛있다", "맛있어요": "맛있다",
    "사요": "사다", "가요": "가다", "먹어요": "먹다", "먹고": "먹다", "많고": "많다",
    "적어요": "적다", "오고": "오다", "일해요": "일하다", "안녕하세요": "안녕하세요",
    "죄송합니다": "죄송하다", "감사합니다": "감사하다", "가지": "가다", "않아요": "않다",
    "마셔요": "마시다", "괜찮아요": "괜찮다", "춥지": "춥다", "읽고": "읽다",
    "써요": "쓰다", "배워요": "배우다", "자요": "자다", "맑은": "맑다",
    "아름다운": "아름답다", "있었어요": "있다", "착하고": "착하다", "귀여운": "귀엽다",
    "살았어요": "살다", "따뜻한": "따뜻하다", "주셨어요": "주다", "사는": "살다",
    "들고": "들다", "주세요": "주다", "작지만": "작다", "부지런해서": "부지런하다",
    "기쁘게": "기쁘다", "대답하고": "대답하다", "출발했어요": "출발하다", "밝고": "밝다",
    "시원해서": "시원하다", "부르면서": "부르다", "걸었어요": "걷다", "도착했는데": "도착하다",
    "없어서": "없다", "건너야": "건너다", "했어요": "하다", "크고": "크다",
    "센": "세다", "건넜어요": "건너다", "질문했어요": "질문하다", "깊어요": "깊다",
    "큰": "크다", "웃으면서": "웃다", "대답했어요": "대답하다", "얕아서": "얕다",
    "걷기에": "걷다", "편해요": "편하다", "내려간": "내려가다", "놀라면서": "놀라다",
    "위험해요": "위험하다", "깊고": "깊다", "빨라서": "빠르다", "무서워요": "무섭다",
    "옳은지": "옳다", "몰라서": "모르다", "두렵고": "두렵다", "걱정했어요": "걱정하다",
    "듣고": "듣다", "모였어요": "모이다", "따뜻하게": "따뜻하다", "작아서": "작다",
    "달라요": "다르다", "놓아서": "놓다", "만들어요": "만들다", "무거운": "무겁다",
    "옮겼어요": "옮기다", "부지런한": "부지런하다", "가벼운": "가볍다", "모아서": "모으다",
    "놓았어요": "놓다", "도와서": "돕다", "안전하고": "안전하다", "멋있는": "멋있다",
    "만들었어요": "만들다", "건너서": "건너다", "주었어요": "주다", "고마워하시면서": "고마워하다",
    "달고": "달다", "꺼냈어요": "꺼내다", "잡은": "잡다", "주었고": "주다",
    "준비한": "준비하다", "노란색": "노란색", "파란색": "파란색", "앉아서": "앉다",
    "믿고": "믿다", "돕는": "돕다", "행복한": "행복하다", "웃는": "웃다", "많아요": "많다"
  };

  // 後ろから外す助詞リスト（長い順）
  const PARTICLES = [
    "에서는", "에게는", "에서도", "에게서", "께서는",
    "하고", "부터", "까지", "에서", "에게", "한테", "으로", "보다", "처럼", "만큼", "마다", "밖에", "에는",
    "은", "는", "이", "가", "을", "를", "에", "의", "도", "만", "로", "와", "과", "께", "들"
  ];

  // スタイル注入
  const style = document.createElement("style");
  style.textContent = `
    #story-reader-view {
      max-width: 760px;
      margin: 16px auto 160px;
      padding: 0 14px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Hiragino Sans", "Noto Sans JP", sans-serif;
    }
    .sr-controls {
      background: #ffffff;
      border-radius: 16px;
      padding: 14px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
      border: 1px solid #e5e7eb;
      margin-bottom: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .sr-row {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
    }
    .sr-select {
      flex: 1;
      min-width: 220px;
      padding: 10px 12px;
      border-radius: 10px;
      border: 1px solid #d1d5db;
      font-size: 14px;
      font-weight: 600;
      color: #1f2937;
      background: #f9fafb;
    }
    .sr-toggle-btn {
      padding: 8px 12px;
      border-radius: 10px;
      border: 1px solid #d1d5db;
      background: #ffffff;
      color: #374151;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .sr-toggle-btn.active {
      background: #eff6ff;
      border-color: #3b82f6;
      color: #1d4ed8;
    }
    /* 本のページ風のストーリー本文エリア */
    .sr-story-paper {
      background: #ffffff;
      border-radius: 18px;
      padding: 24px 22px 28px;
      border: 1px solid #e5e7eb;
      box-shadow: 0 2px 12px rgba(0,0,0,0.04);
    }
    .sr-story-title {
      font-size: 17px;
      font-weight: 800;
      color: #111827;
      padding-bottom: 14px;
      margin-bottom: 18px;
      border-bottom: 1px solid #f3f4f6;
    }
    .sr-sent-line {
      padding: 6px 8px;
      margin: 0 -8px 6px;
      border-radius: 10px;
      transition: background 0.15s;
    }
    .sr-sent-line.active-sentence {
      background: #eff6ff;
    }
    .sr-ko-text {
      font-size: 20px;
      line-height: 1.9;
      color: #111827;
      font-weight: 500;
      word-break: keep-all;
    }
    .sr-token {
      display: inline-block;
      padding: 0 2px;
      border-radius: 5px;
      cursor: pointer;
      transition: background 0.15s, color 0.15s;
    }
    .sr-token:hover {
      background: #dbeafe;
      color: #1d4ed8;
    }
    .sr-token.selected {
      background: #2563eb;
      color: #ffffff;
    }
    .sr-ja-sub {
      margin-top: 2px;
      margin-bottom: 8px;
      padding-left: 4px;
      font-size: 14px;
      color: #6b7280;
      line-height: 1.5;
    }
    .sr-ja-sub.hidden {
      display: none;
    }
    .sr-mini-btn {
      border: 1px solid #e5e7eb;
      background: #ffffff;
      color: #374151;
      border-radius: 8px;
      padding: 4px 9px;
      font-size: 12px;
      cursor: pointer;
      font-weight: 600;
    }
    .sr-mini-btn:hover {
      background: #f3f4f6;
    }
    /* 下部ポップアップ解説ドロワー */
    #sr-inspector {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      background: #ffffff;
      border-top: 2px solid #2563eb;
      box-shadow: 0 -6px 24px rgba(0,0,0,0.14);
      z-index: 9999;
      max-height: 58vh;
      overflow-y: auto;
      padding: 14px 16px 20px;
      display: none;
    }
    #sr-inspector.open {
      display: block;
    }
    .sr-insp-inner {
      max-width: 760px;
      margin: 0 auto;
    }
    .sr-insp-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
    }
    .sr-insp-badge {
      font-size: 12px;
      font-weight: 700;
      color: #1d4ed8;
      background: #dbeafe;
      padding: 3px 10px;
      border-radius: 999px;
    }
    .sr-close-btn {
      border: none;
      background: #f3f4f6;
      color: #374151;
      border-radius: 999px;
      width: 28px;
      height: 28px;
      font-size: 16px;
      cursor: pointer;
      font-weight: bold;
    }
    .sr-word-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 12px 14px;
      margin-bottom: 12px;
    }
    .sr-word-main {
      display: flex;
      align-items: baseline;
      gap: 8px;
      flex-wrap: wrap;
    }
    .sr-word-ko {
      font-size: 22px;
      font-weight: 800;
      color: #111827;
    }
    .sr-word-pron {
      font-size: 14px;
      color: #6b7280;
    }
    .sr-word-id {
      font-size: 11px;
      background: #e0e7ff;
      color: #3730a3;
      padding: 2px 7px;
      border-radius: 6px;
      font-weight: 700;
    }
    .sr-word-ja {
      font-size: 16px;
      font-weight: 700;
      color: #2563eb;
      margin-top: 4px;
    }
    .sr-word-hint {
      font-size: 12px;
      color: #059669;
      margin-top: 4px;
      font-weight: 600;
    }
    .sr-word-ex {
      margin-top: 8px;
      padding-top: 6px;
      border-top: 1px solid #e2e8f0;
      font-size: 13px;
      color: #374151;
    }
    .sr-gram-title-head {
      font-size: 13px;
      font-weight: 800;
      color: #1f2937;
      margin-bottom: 6px;
    }
    .sr-gram-item {
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-radius: 10px;
      padding: 10px 12px;
      margin-bottom: 8px;
    }
    .sr-gram-pat {
      font-size: 13px;
      font-weight: 800;
      color: #b45309;
    }
    .sr-gram-sub {
      font-size: 12px;
      font-weight: 700;
      color: #78350f;
      margin-top: 1px;
    }
    .sr-gram-desc {
      font-size: 13px;
      color: #374151;
      margin-top: 4px;
      line-height: 1.5;
    }
  `;
  document.head.appendChild(style);

  // 韓国語音声読み上げ
  function speakKo(text) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ko-KR";
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  }

  // トークンから辞書データ（VOCAB_DATA）を検索
  function lookupWord(rawToken) {
    const clean = rawToken.replace(/[.,!?'"~()「」『』]/g, "").trim();
    if (!clean) return null;

    const vocabList = window.VOCAB_DATA || [];
    const findInVocab = (target) => vocabList.find((v) => v.ko === target);

    // 1. そのまま一致
    let hit = findInVocab(clean);
    if (hit) return { entry: hit, note: "" };

    // 2. 活用形マッピング一致
    if (CONJ_TO_BASE[clean]) {
      hit = findInVocab(CONJ_TO_BASE[clean]);
      if (hit) {
        return {
          entry: hit,
          note: `活用形：「${clean}」 ← 原形「${hit.ko}」`
        };
      }
    }

    // 3. 助詞を外して検索（例：사과하고 → 사과 + 하고）
    for (const p of PARTICLES) {
      if (clean.length > p.length && clean.endsWith(p)) {
        const stem = clean.slice(0, -p.length);
        hit = findInVocab(stem);
        if (hit) {
          return {
            entry: hit,
            note: `語構成：「${stem}」（名詞）＋「-${p}」（助詞）`
          };
        }
        if (CONJ_TO_BASE[stem]) {
          hit = findInVocab(CONJ_TO_BASE[stem]);
          if (hit) {
            return {
              entry: hit,
              note: `語構成：「${stem}」（原形：${hit.ko}）＋「-${p}」`
            };
          }
        }
      }
    }

    // 4. 簡易語幹＋다復元
    const endings = ["았어요", "었어요", "했어요", "아요", "어요", "해요", "고", "서", "면", "지만", "지"];
    for (const end of endings) {
      if (clean.length > end.length && clean.endsWith(end)) {
        const base = clean.slice(0, -end.length) + "다";
        hit = findInVocab(base);
        if (hit) {
          return {
            entry: hit,
            note: `活用形：「${clean}」 ← 原形「${hit.ko}」`
          };
        }
      }
    }

    return { entry: null, raw: clean, note: "" };
  }

  let currentStoryIndex = 0;
  let showAllJa = false;

  function renderStoryView() {
    const container = document.getElementById("story-reader-view");
    if (!container) return;

    const stories = window.STORY_DATA || [];
    if (stories.length === 0) {
      container.innerHTML = `<div class="sr-story-paper">ストーリーデータ（story_data.js）が読み込まれていません。</div>`;
      return;
    }

    if (currentStoryIndex >= stories.length) currentStoryIndex = 0;
    const story = stories[currentStoryIndex];

    const optionsHtml = stories
      .map((s, idx) => `<option value="${idx}" ${idx === currentStoryIndex ? "selected" : ""}>${s.chapter} ／ ${s.section}</option>`)
      .join("");

    const sentencesHtml = story.sentences
      .map((sent, sIdx) => {
        const tokensHtml = sent.ko
          .split(/\s+/)
          .map((tok, tIdx) => `<span class="sr-token" data-sidx="${sIdx}" data-tidx="${tIdx}" data-tok="${tok.replace(/"/g, "&quot;")}">${tok}</span>`)
          .join(" ");

        return `
          <div class="sr-sent-line" id="sr-sent-card-${sIdx}">
            <div class="sr-ko-text">${tokensHtml}</div>
            <div class="sr-ja-sub ${showAllJa ? "" : "hidden"}">${sent.ja}</div>
          </div>
        `;
      })
      .join("");

    container.innerHTML = `
      <div class="sr-controls">
        <div class="sr-row">
          <select class="sr-select" id="sr-story-select">${optionsHtml}</select>
        </div>
        <div class="sr-row">
          <span style="font-size:12px; color:#6b7280;">💡 単語をタップすると解説・和訳・文法が出ます</span>
          <div style="display:flex; gap:6px;">
            <button class="sr-toggle-btn ${showAllJa ? "active" : ""}" id="sr-toggle-ja">日本語訳を表示</button>
            <button class="sr-toggle-btn" id="sr-play-all">🔊 全文再生</button>
          </div>
        </div>
      </div>
      <div class="sr-story-paper">
        <div class="sr-story-title">${story.section}</div>
        ${sentencesHtml}
      </div>
    `;

    // イベント登録
    document.getElementById("sr-story-select").addEventListener("change", (e) => {
      currentStoryIndex = Number(e.target.value);
      closeInspector();
      renderStoryView();
    });

    document.getElementById("sr-toggle-ja").addEventListener("click", () => {
      showAllJa = !showAllJa;
      renderStoryView();
    });

    document.getElementById("sr-play-all").addEventListener("click", () => {
      const fullText = story.sentences.map((s) => s.ko).join(" ");
      speakKo(fullText);
    });

    container.querySelectorAll(".sr-token").forEach((tokEl) => {
      tokEl.addEventListener("click", () => {
        container.querySelectorAll(".sr-token").forEach((el) => el.classList.remove("selected"));
        tokEl.classList.add("selected");
        const sIdx = Number(tokEl.dataset.sidx);
        const rawTok = tokEl.dataset.tok;
        openInspector(sIdx, rawTok);
      });
    });
  }

  function openInspector(sIdx, rawTok) {
    const stories = window.STORY_DATA || [];
    const story = stories[currentStoryIndex];
    if (!story) return;
    const sent = story.sentences[sIdx];

    document.querySelectorAll(".sr-sent-line").forEach((c) => c.classList.remove("active-sentence"));
    const card = document.getElementById(`sr-sent-card-${sIdx}`);
    if (card) card.classList.add("active-sentence");

    let wordHtml = "";
    if (rawTok) {
      const res = lookupWord(rawTok);
      const cleanTok = rawTok.replace(/[.,!?'"~()「」『』]/g, "");
      if (res && res.entry) {
        const w = res.entry;
        wordHtml = `
          <div class="sr-word-box">
            <div class="sr-word-main">
              <span class="sr-word-ko">${w.ko}</span>
              ${w.pron ? `<span class="sr-word-pron">${w.pron}</span>` : ""}
              <span class="sr-word-id">#${w.id} ${w.cat}</span>
              <button class="sr-mini-btn" id="sr-insp-speak-word">🔊 単語</button>
            </div>
            <div class="sr-word-ja">${w.ja}</div>
            ${res.note ? `<div class="sr-word-hint">${res.note}</div>` : ""}
            <div class="sr-word-ex">
              <div><strong>例文：</strong>${w.exKo}</div>
              <div style="color:#6b7280;">${w.exJa}</div>
            </div>
          </div>
        `;
        setTimeout(() => {
          const b = document.getElementById("sr-insp-speak-word");
          if (b) b.onclick = () => speakKo(w.ko);
        }, 0);
      } else {
        wordHtml = `
          <div class="sr-word-box">
            <div class="sr-word-main">
              <span class="sr-word-ko">${cleanTok}</span>
              <button class="sr-mini-btn" id="sr-insp-speak-word">🔊 発音</button>
            </div>
            <div class="sr-word-ja" style="color:#4b5563; font-size:14px;">基本表現・固有名詞または複合活用です（下の文の訳と文法を参照してください）</div>
          </div>
        `;
        setTimeout(() => {
          const b = document.getElementById("sr-insp-speak-word");
          if (b) b.onclick = () => speakKo(cleanTok);
        }, 0);
      }
    }

    const gramList = (sent.grammar || [])
      .map(
        (g) => `
        <div class="sr-gram-item">
          <div class="sr-gram-pat">${g.pattern}</div>
          <div class="sr-gram-sub">${g.title}</div>
          <div class="sr-gram-desc">${g.desc}</div>
        </div>
      `
      )
      .join("");

    const insp = document.getElementById("sr-inspector");
    const body = document.getElementById("sr-insp-body");
    body.innerHTML = `
      ${wordHtml}
      <div style="margin-bottom:10px; padding:10px 12px; background:#f3f4f6; border-radius:10px; font-size:13px;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div style="font-weight:700; color:#111827;">${sent.ko}</div>
          <button class="sr-mini-btn" id="sr-insp-speak-sent" style="flex-shrink:0;">🔊 この文</button>
        </div>
        <div style="color:#4b5563; margin-top:4px;">${sent.ja}</div>
      </div>
      <div class="sr-gram-title-head">✏️ この文で使われている文法</div>
      ${gramList || `<div style="font-size:13px; color:#6b7280;">この文の文法メモはありません。</div>`}
    `;

    const speakSentBtn = document.getElementById("sr-insp-speak-sent");
    if (speakSentBtn) speakSentBtn.onclick = () => speakKo(sent.ko);

    insp.classList.add("open");
  }

  function closeInspector() {
    const insp = document.getElementById("sr-inspector");
    if (insp) insp.classList.remove("open");
    document.querySelectorAll(".sr-token").forEach((el) => el.classList.remove("selected"));
    document.querySelectorAll(".sr-sent-line").forEach((c) => c.classList.remove("active-sentence"));
  }

  // 既存ナビゲーションバーへの「📚 読解」タブ自動注入
  function mountStoryTab() {
    const allButtons = Array.from(document.querySelectorAll("button, a, div[role='tab']"));
    const vocabTab = allButtons.find((el) => el.textContent && el.textContent.includes("単語") && el.parentElement);

    const view = document.createElement("div");
    view.id = "story-reader-view";
    view.style.display = "none";

    const inspector = document.createElement("div");
    inspector.id = "sr-inspector";
    inspector.innerHTML = `
      <div class="sr-insp-inner">
        <div class="sr-insp-top">
          <span class="sr-insp-badge">📖 単語＆文法解説</span>
          <button class="sr-close-btn" id="sr-insp-close" title="閉じる">×</button>
        </div>
        <div id="sr-insp-body"></div>
      </div>
    `;
    document.body.appendChild(inspector);
    document.getElementById("sr-insp-close").addEventListener("click", closeInspector);

    if (vocabTab && vocabTab.parentElement) {
      const navBar = vocabTab.parentElement;
      const storyTab = vocabTab.cloneNode(false);
      storyTab.id = "nav-tab-story";
      storyTab.textContent = "📚 読解";
      storyTab.style.cursor = "pointer";
      navBar.appendChild(storyTab);

      navBar.parentElement.insertBefore(view, navBar.nextSibling);

      Array.from(navBar.children).forEach((tab) => {
        if (tab === storyTab) return;
        tab.addEventListener("click", () => {
          view.style.display = "none";
          closeInspector();
          Array.from(navBar.parentElement.children).forEach((sib) => {
            if (sib !== navBar && sib !== view && sib.dataset.srHidden === "1") {
              sib.style.display = "";
              delete sib.dataset.srHidden;
            }
          });
        });
      });

      storyTab.addEventListener("click", (e) => {
        e.stopPropagation();

        Array.from(navBar.children).forEach((t) => {
          t.classList.remove("active");
          if (t !== storyTab) {
            t.style.background = "transparent";
            t.style.boxShadow = "none";
          }
        });
        storyTab.classList.add("active");
        storyTab.style.background = "#ffffff";
        storyTab.style.boxShadow = "0 1px 4px rgba(0,0,0,0.08)";

        Array.from(navBar.parentElement.children).forEach((sib) => {
          if (sib !== navBar && sib !== view && sib.style.display !== "none") {
            sib.dataset.srHidden = "1";
            sib.style.display = "none";
          }
        });

        view.style.display = "block";
        renderStoryView();
      });
    } else {
      document.body.appendChild(view);
      view.style.display = "block";
      renderStoryView();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountStoryTab);
  } else {
    mountStoryTab();
  }
})();