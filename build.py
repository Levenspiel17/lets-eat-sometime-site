#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Build the QR companion site for
  “Let’s Eat Sometime” Means Goodbye  (Levenspiel ESP)

Outputs (in this folder):
  index.html            — single page: hero · quiz · checklist · sample chapters · more books · QR · Family Pass · footer
  assets/quiz.js        — the “How Korean Are You?” quiz, ported from korean-culture-book/quiz-app
  assets/qr-lets-eat.png— QR code for https://lets-eat-sometime.vercel.app/
  favicon.svg, robots.txt, sitemap.xml, 404.html

Sources reused (never re-typed):
  korean-culture-book/build/master-manuscript.md   → 50 rule titles + 3 sample chapters
  korean-culture-book/01-toc-50-rules.md           → part names + one-line “insider truth” per rule
  korean-culture-book/quiz-app/index.html          → quiz data + scoring logic
  levenspiel-esp-hub/embed/family-pass-strip.html  → Family Pass footer banner
"""
from __future__ import annotations

import html
import re
from pathlib import Path

import segno

ROOT = Path(__file__).resolve().parent
WS = ROOT.parent
KC = WS / "korean-culture-book"
QUIZ_APP = KC / "quiz-app" / "index.html"
MANUSCRIPT = KC / "build" / "master-manuscript.md"
TOC = KC / "01-toc-50-rules.md"
FAMILY_STRIP = WS / "levenspiel-esp-hub" / "embed" / "family-pass-strip.html"

SITE_URL = "https://lets-eat-sometime.vercel.app/"
KINDLE_URL = "https://www.amazon.com/dp/B0HWWM6YM4"
PAPER_URL = "https://www.amazon.com/dp/B0HWYZDF8V"

# Editorial spot illustrations (assets/illustrations/*.jpg|webp) — flat, cream/navy/coral/green
PART_CHIPS = {
    1: "Food & Drink",
    2: "Cafés & Delivery",
    3: "Talk Like a Korean",
    4: "City & Transit",
    5: "Work & Money",
    6: "Quirks & Luck",
}
PART_SPOTS = {
    2: ("assets/illustrations/spot-cafe", 760, 475,
        "Editorial illustration: an iced Americano and an open laptop on a café table beside a snowy window."),
    4: ("assets/illustrations/spot-pink-seat", 760, 498,
        "Editorial illustration: a pink pregnancy-care seat left empty on a busy Seoul subway train."),
    6: ("assets/illustrations/spot-exam-day", 760, 507,
        "Editorial illustration: a bowl of steaming seaweed soup, golden yeot taffy, a pencil and an answer sheet on a cream table."),
}
CHAPTER_SPOTS = {
    28: ("assets/illustrations/spot-pink-seat", 760, 498,
         "Editorial illustration: a pink pregnancy-care seat left empty on a busy Seoul subway train.",
         "Rule #28 — the pink seat stays empty, even at rush hour."),
    46: ("assets/illustrations/spot-exam-day", 760, 507,
         "Editorial illustration: a bowl of steaming seaweed soup, golden yeot taffy, a pencil and an answer sheet on a cream table.",
         "Rule #46 — no seaweed soup before the exam; sticky yeot helps you pass."),
}


def esc(s: str) -> str:
    return html.escape(s, quote=True)


# ----------------------------------------------------------------------------
# 1. Parse the table of contents (parts, one-liners)
# ----------------------------------------------------------------------------
def parse_toc():
    txt = TOC.read_text(encoding="utf-8")
    parts = []          # [{'num':1,'title':'Eat First, Talk Later','sub':'Food & Drinking'}]
    lines = {}          # rule number -> insider line
    cur_part = None
    for line in txt.splitlines():
        m = re.match(r"^###\s+Part\s+(\d+)\s+—\s+(.+?)\s*$", line)
        if m:
            name = m.group(2)
            mm = re.match(r"^(.*?)\s*\((.+)\)\s*$", name)
            if mm:
                cur_part = {"num": int(m.group(1)), "title": mm.group(1).strip(), "sub": mm.group(2).strip()}
            else:
                cur_part = {"num": int(m.group(1)), "title": name.strip(), "sub": ""}
            parts.append(cur_part)
            continue
        m = re.match(r"^\|\s*(\d+)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*$", line)
        if m and cur_part is not None:
            num = int(m.group(1))
            lines[num] = {"part": cur_part["num"], "toc_title": m.group(2).strip(), "line": m.group(3).strip()}
    return parts, lines


# ----------------------------------------------------------------------------
# 2. Parse the manuscript (rule titles, chapters)
# ----------------------------------------------------------------------------
def manuscript_text() -> str:
    return MANUSCRIPT.read_text(encoding="utf-8")


def parse_rule_titles(txt: str):
    titles = {}
    for m in re.finditer(r"^## Rule #(\d+): (.+)$", txt, re.M):
        titles[int(m.group(1))] = m.group(2).strip()
    return titles


def extract_chapter(txt: str, n: int) -> str:
    m = re.search(r"^## Rule #%d: .+$" % n, txt, re.M)
    if not m:
        raise ValueError("rule %d not found" % n)
    rest = txt[m.end():]
    nxt = re.search(r"^(## |# )", rest, re.M)
    end = m.end() + (nxt.start() if nxt else len(rest))
    return txt[m.start():end].strip()


def md_inline(s: str) -> str:
    """Tiny inline Markdown: **bold**, *italic* (after escaping)."""
    s = esc(s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)", r"<em>\1</em>", s)
    return s


def render_paragraphs(block: str) -> str:
    """Render markdown paragraphs / bullet lists into HTML (no heading, no table)."""
    out = []
    para = []
    bullets = []

    def flush_para():
        if para:
            text = " ".join(x.strip() for x in para).strip()
            if text:
                out.append("<p>" + md_inline(text) + "</p>")
            para.clear()

    def flush_bullets():
        if bullets:
            out.append('<ul class="beat-list">' + "".join("<li>" + md_inline(b) + "</li>" for b in bullets) + "</ul>")
            bullets.clear()

    for raw in block.splitlines():
        line = raw.rstrip()
        if not line.strip():
            flush_para()
            flush_bullets()
            continue
        if line.startswith("- "):
            flush_para()
            bullets.append(line[2:].strip())
            continue
        if line.startswith("|"):
            ignore = True  # tables are handled separately
            continue
        para.append(line)
    flush_para()
    flush_bullets()
    return "\n".join(out)


def render_phrase_table(table_block: str) -> str:
    """Hangul | Romanization | Literal meaning | Real meaning  → dark phrase cards."""
    rows = []
    for line in table_block.splitlines():
        if not line.strip().startswith("|"):
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if all(re.match(r"^:?-{2,}:?$", c) for c in cells):
            continue
        rows.append(cells)
    if not rows:
        return ""
    head = [h.lower() for h in rows[0]]
    items = rows[1:] if "hangul" in head[0] else rows
    cards = []
    for cells in items:
        if len(cells) < 4:
            continue
        hangul, roman, lit, real = cells[0], cells[1], cells[2], cells[3]
        copy_text = f"{hangul} ({roman})"
        cards.append(
            '<div class="kr-phrase">'
            '<div class="kr-phrase-top">'
            f'<p class="kr-hangul" lang="ko">{esc(hangul)}</p>'
            f'<button type="button" class="kr-copy" data-copy="{esc(copy_text)}" data-label="Copy" aria-label="Copy Korean phrase: {esc(copy_text)}">Copy</button>'
            '</div>'
            f'<p class="kr-roman">{esc(roman)}</p>'
            '<dl class="kr-mean">'
            f'<div><dt>Literally</dt><dd>{md_inline(lit)}</dd></div>'
            f'<div><dt>Really means</dt><dd><strong>{md_inline(real)}</strong></dd></div>'
            '</dl>'
            '</div>'
        )
    return '<div class="kr-phrases">' + "".join(cards) + "</div>"


def render_chapter(txt: str, n: int, part_lookup: dict, rule_title: str) -> str:
    """One complete chapter → HTML (the five beats)."""
    block = extract_chapter(txt, n)
    # split into ### sections
    pieces = re.split(r"^###\s+(.+)$", block, flags=re.M)
    # pieces[0] is the '## Rule #N: title' heading line; then pairs heading, body
    body_parts = []
    seq = 1
    for i in range(1, len(pieces), 2):
        beat = pieces[i].strip()
        body = pieces[i + 1] if i + 1 < len(pieces) else ""
        # split table out of the body
        tbl_lines = [l for l in body.splitlines() if l.strip().startswith("|")]
        html_body = render_paragraphs(body)
        if tbl_lines:
            html_body += render_phrase_table("\n".join(tbl_lines))
        cls = "beat"
        if beat.lower().startswith("the fine print"):
            cls += " beat-fine"
        if beat.lower().startswith("korean phrase"):
            cls += " beat-phrase"
        body_parts.append(
            f'<section class="{cls}">'
            f'<h4 class="beat-name"><span class="beat-n">{seq:02d}</span> {esc(beat)}</h4>'
            f'{html_body}'
            '</section>'
        )
        seq += 1
    part = part_lookup.get(n, {})
    spot = CHAPTER_SPOTS.get(n)
    if spot:
        base, w, h, alt, cap = spot
        head = (
            '<header class="chapter-head has-spot">'
            '<div class="chapter-head-copy">'
            f'<p class="chapter-kicker">Rule #{n:02d} · Part {part.get("num", "")} — {esc(part.get("title", ""))}</p>'
            f'<h3 class="chapter-title">{esc(rule_title)}</h3>'
            '</div>'
            '<figure class="chapter-spot"><picture>'
            f'<source srcset="{base}.webp" type="image/webp">'
            f'<img src="{base}.jpg" width="{w}" height="{h}" alt="{esc(alt)}" loading="lazy">'
            '</picture>'
            f'<figcaption>{esc(cap)}</figcaption></figure>'
            '</header>'
        )
    else:
        head = (
            '<header class="chapter-head">'
            f'<p class="chapter-kicker">Rule #{n:02d} · Part {part.get("num", "")} — {esc(part.get("title", ""))}</p>'
            f'<h3 class="chapter-title">{esc(rule_title)}</h3>'
            '</header>'
        )
    return (
        f'<article class="chapter" id="panel-{n}" role="tabpanel" aria-labelledby="tab-{n}" tabindex="0">'
        + head
        + "\n".join(body_parts)
        + "</article>"
    )


# ----------------------------------------------------------------------------
# 3. Checklist HTML (50 rules)
# ----------------------------------------------------------------------------
def build_checklist(parts, infos, titles) -> str:
    out = []
    for p in parts:
        nums = sorted(n for n, info in infos.items() if info["part"] == p["num"])
        if not nums:
            continue
        items = []
        for n in nums:
            info = infos[n]
            title = titles.get(n, info["toc_title"])
            items.append(
                f'<li class="cl-item" data-rule="{n}">'
                '<label class="cl-label">'
                f'<input class="cl-input" type="checkbox" id="cl-{n}" data-rule="{n}" autocomplete="off">'
                '<span class="cl-box" aria-hidden="true"></span>'
                '<span class="cl-text">'
                f'<span class="cl-head"><span class="cl-num">{n:02d}</span><span class="cl-title">{esc(title)}</span></span>'
                f'<span class="cl-line">{esc(info["line"])}</span>'
                '</span>'
                '</label>'
                '</li>'
            )
        sub = f'<span class="clp-s">{esc(p["sub"])}</span>' if p["sub"] else ""
        spot = PART_SPOTS.get(p["num"])
        spot_html = ""
        if spot:
            base, w, h, alt = spot
            spot_html = (
                '<figure class="cl-part-spot"><picture>'
                f'<source srcset="{base}.webp" type="image/webp">'
                f'<img src="{base}.jpg" width="{w}" height="{h}" alt="{esc(alt)}" loading="lazy">'
                '</picture></figure>'
            )
        out.append(
            f'<section class="cl-part" data-part="{p["num"]}" data-part-label="{esc(PART_CHIPS.get(p["num"], p["title"]))}" aria-labelledby="clp-{p["num"]}">'
            '<div class="cl-part-head">'
            f'<h3 class="cl-part-title" id="clp-{p["num"]}">'
            f'<span class="clp-n">Part {p["num"]}</span>'
            f'<span class="clp-t">{esc(p["title"])}</span>{sub}'
            '</h3>'
            + spot_html +
            '</div>'
            '<ul class="cl-items">' + "".join(items) + '</ul>'
            '</section>'
        )
    return "\n".join(out)


def build_chips(parts) -> str:
    chips = ['<button type="button" class="cl-chip is-on" data-part="all" aria-pressed="true">All · 50</button>']
    for p in parts:
        label = PART_CHIPS.get(p["num"], p["title"])
        chips.append(
            f'<button type="button" class="cl-chip" data-part="{p["num"]}" aria-pressed="false">'
            f'{p["num"]} · {esc(label)}</button>'
        )
    return "".join(chips)


# ----------------------------------------------------------------------------
# 4. Quiz: take the mini-app's script and patch it into a site-ready quiz.js
# ----------------------------------------------------------------------------
RESULT_MORE_JS = r'''  /* ---------- result-screen book promo (added for the QR site) ---------- */
  var MORE_BOOKS = [
    { img: 'assets/books/ai-for-seniors.jpg', w: 400, h: 600,
      alt: 'Book cover: AI for Seniors Made Easy (Large Print)',
      title: 'AI for Seniors Made Easy', price: 'Kindle $9.99 · Paperback $16.99',
      url: 'https://www.amazon.com/dp/B0HX2TK5V9?utm_source=lets_eat&utm_medium=quiz_result&utm_campaign=more_books_ai_seniors' },
    { img: 'assets/books/did-we-really-1960s.jpg', w: 400, h: 600,
      alt: 'Book cover: Did We Really Do That?! — The 1960s (Large Print)',
      title: 'Did We Really Do That?! — The 1960s', price: 'Kindle $4.99 · Paperback $12.99',
      url: 'https://www.amazon.com/dp/B0HX3JWT6Y?utm_source=lets_eat&utm_medium=quiz_result&utm_campaign=more_books_1960s' },
    { img: 'assets/books/kpop-inc.jpg', w: 400, h: 320,
      alt: 'Book cover: Soft Power Case Study : K-POP INC.',
      title: 'Soft Power Case Study : K-POP INC.', price: 'Kindle $4.99 · Paperback $9.99',
      url: 'https://www.amazon.com/dp/B0FR4BPQ6M?utm_source=lets_eat&utm_medium=quiz_result&utm_campaign=more_books_kpop' }
  ];
  function resultMoreStrip(){
    var t = STR[state.lang];
    return '<div class="kq-more-strip">'
      + '<p class="kq-more-strip-t">' + esc(t.moreCta) + '</p>'
      + '<a class="kq-more-strip-btn" href="#more-books">' + esc(t.moreAllBtn) + ' <span aria-hidden="true">↓</span></a>'
      + '</div>';
  }
  function resultMoreHTML(){
    var t = STR[state.lang];
    var cards = '';
    for(var i = 0; i < MORE_BOOKS.length; i++){
      var b = MORE_BOOKS[i];
      cards += '<li><a class="kq-book" href="' + b.url + '" target="_blank" rel="noopener">'
        + '<img src="' + b.img + '" alt="' + esc(b.alt) + '" loading="lazy" width="' + b.w + '" height="' + b.h + '">'
        + '<span class="kq-book-t"><b>' + esc(b.title) + '</b><em>' + esc(b.price) + '</em></span>'
        + '<span class="kq-book-go" aria-hidden="true">Amazon ↗</span>'
        + '</a></li>';
    }
    return '<section class="kq-more" aria-labelledby="kqMoreTitle">'
      + '<p class="kq-more-kicker">' + esc(t.moreKicker) + '</p>'
      + '<h3 class="kq-more-title" id="kqMoreTitle">' + esc(t.moreCta) + '</h3>'
      + '<ul class="kq-books">' + cards + '</ul>'
      + '<div class="kq-more-actions">'
      +   '<a class="kq-more-btn" href="#more-books">' + esc(t.moreAllBtn) + ' <span aria-hidden="true">↓</span></a>'
      + '</div>'
      + '<div class="kq-fp">'
      +   '<div><p class="kq-fp-k">' + esc(t.fpTitle) + '</p>'
      +   '<p class="kq-fp-t">' + esc(t.fpLine) + '</p></div>'
      +   '<a class="kq-fp-go" href="https://levenspiel-esp.vercel.app/?utm_source=lets_eat&amp;utm_medium=quiz_result&amp;utm_campaign=family_pass" target="_blank" rel="noopener">' + esc(t.fpBtn) + '</a>'
      + '</div>'
      + '</section>';
  }
'''


def build_quiz_js() -> str:
    app = QUIZ_APP.read_text(encoding="utf-8")
    script = app.rsplit("<script>", 1)[1].split("</script>", 1)[0].strip("\n")

    def sub(old, new, count=1):
        nonlocal script
        if old not in script:
            raise SystemExit("quiz patch anchor not found: " + old[:80])
        script = script.replace(old, new, count)

    # quiz title elements: h1 → p (the page owns the only <h1>)
    sub("'<h1 class=\"wordmark\">' + t.titleHtml + '</h1>'",
        "'<p class=\"wordmark\">' + t.titleHtml + '</p>'")
    sub("'<h1 class=\"rail-title\">' + t.titleHtml + '</h1>'",
        "'<p class=\"rail-title\">' + t.titleHtml + '</p>'")
    # quiz intro hero wrapper → kq-hero (so the site hero class is untouched)
    sub("'<div class=\"hero\">'", "'<div class=\"kq-hero\">'")
    # language: scope to the quiz widget instead of <html>
    sub("document.documentElement.lang = state.lang;",
        "var kqRoot = document.getElementById('kq');\n    if (kqRoot) { kqRoot.setAttribute('lang', state.lang); }")
    # cover path on the result screen
    sub('src="cover.jpg"', 'src="assets/cover.jpg"')

    # PROMO — Kindle FREE promotion Dec 21–23, 2026 (PST) = until Dec 24, 2026 16:59 KST
    sub("bookCta: 'Get it on Amazon Kindle ($4.99 / Free on KU)',",
        "bookCta: '🎁 Get it FREE on Kindle (Dec 21–23 PST)',")
    sub("bookCta: 'Amazon Kindle에서 보기 ($4.99)',",
        "bookCta: '🎁 Kindle에서 무료로 받기 (12월 21–23 PST)',")

    # share-card strings (EN)
    sub("      again: 'Play again'\n    },",
        "      again: 'Play again',\n"
        "      shareKicker: 'Share my score',\n"
        "      shareBtn: 'Share my score — copy text & link',\n"
        "      shareDone: 'Copied — paste it on X, Instagram or KakaoTalk.',\n"
        "      shareFail: 'Press and hold the card above to copy it.',\n"
        "      moreKicker: 'More books by Levenspiel ESP',\n"
        "      moreCta: 'Loved the quiz? Explore more books by Levenspiel ESP',\n"
        "      moreAllBtn: 'See all books & details',\n"
        "      fpTitle: 'Levenspiel Family Pass',\n"
        "      fpLine: 'One Question Sunday & all books in one hub',\n"
        "      fpBtn: 'Open the Family Pass →'\n"
        "    },")
    # share-card strings (KO)
    sub("      again: '다시 풀기'\n    }",
        "      again: '다시 풀기',\n"
        "      shareKicker: '내 점수 공유하기',\n"
        "      shareBtn: '공유하기 — 텍스트·링크 복사',\n"
        "      shareDone: '복사됐어요 — X, 인스타그램, 카카오톡에 붙여 넣으세요.',\n"
        "      shareFail: '위 카드를 길게 눌러 복사해 주세요.',\n"
        "      moreKicker: 'Levenspiel ESP의 다른 책',\n"
        "      moreCta: '퀴즈, 재미있으셨나요? Levenspiel ESP의 다른 책도 둘러보세요',\n"
        "      moreAllBtn: '전체 책 보기',\n"
        "      fpTitle: 'Levenspiel Family Pass',\n"
        "      fpLine: '원 퀘스천 선데이 & 모든 책을 한곳에',\n"
        "      fpBtn: '패밀리 패스 열기 →'\n"
        "    }")

    # result screen: More Books by Levenspiel ESP + Family Pass promo right after the score
    sub(
        "  function screenResultHTML(){",
        RESULT_MORE_JS + "\n  function screenResultHTML(){"
    )
    sub(
        "      + bestLine\n      + '<section class=\"book\">'",
        "      + bestLine\n      + resultMoreStrip()\n      + '<section class=\"book\">'"
    )

    # result screen: add share card after result-actions
    sub(
        "      + '<div class=\"result-actions\">'\n"
        "      +   '<button type=\"button\" class=\"btn btn-primary\" id=\"againBtn\">' + ICON.replay + '<span>' + esc(t.again) + '</span></button>'\n"
        "      + '</div>'\n"
        "      + '</section>';",
        "      + '<div class=\"result-actions\">'\n"
        "      +   '<button type=\"button\" class=\"btn btn-primary\" id=\"againBtn\">' + ICON.replay + '<span>' + esc(t.again) + '</span></button>'\n"
        "      + '</div>'\n"
        "      + '<div class=\"share-box\">'\n"
        "      +   '<p class=\"share-kicker\">' + esc(t.shareKicker) + '</p>'\n"
        "      +   '<pre class=\"share-card\" id=\"shareCard\" tabindex=\"0\">' + esc(shareText(score, tier)) + '</pre>'\n"
        "      +   '<button type=\"button\" class=\"btn btn-share\" id=\"shareBtn\"><span>' + esc(t.shareBtn) + '</span></button>'\n"
        "      +   '<p class=\"share-done\" id=\"shareDone\" role=\"status\" aria-live=\"polite\"></p>'\n"
        "      + '</div>'\n"
        "      + '</section>';"
    )
    # result screen: full More Books cards + Family Pass banner right below the share box
    sub(
        "      +   '<p class=\"share-done\" id=\"shareDone\" role=\"status\" aria-live=\"polite\"></p>'\n"
        "      + '</div>'\n"
        "      + '</section>';",
        "      +   '<p class=\"share-done\" id=\"shareDone\" role=\"status\" aria-live=\"polite\"></p>'\n"
        "      + '</div>'\n"
        "      + resultMoreHTML()\n"
        "      + '</section>';"
    )

    # share helpers, inserted before the events block
    sub(
        "  /* ---------- events ---------- */",
        "  /* ---------- share card ---------- */\n"
        "  function shareText(score, tier){\n"
        "    var L = state.lang;\n"
        "    if(L === 'ko'){\n"
        "      return '한국인 불문율 퀴즈 — 10문제 중 ' + score + '점 · ' + tier.name.ko + '\\n'\n"
        "        + '《“Let’s Eat Sometime” Means Goodbye》 Levenspiel ESP\\n'\n"
        "        + '나도 풀어 보기: https://lets-eat-sometime.vercel.app/#quiz';\n"
        "    }\n"
        "    return 'How Korean Are You? I scored ' + score + '/10 — ' + tier.name.en + '\\n'\n"
        "      + '“Let’s Eat Sometime” Means Goodbye — 50 Unwritten Rules of Everyday Korea (Levenspiel ESP)\\n'\n"
        "      + 'Take the quiz: https://lets-eat-sometime.vercel.app/#quiz';\n"
        "  }\n"
        "  function copyShare(){\n"
        "    var el = document.getElementById('shareCard');\n"
        "    if(!el) return;\n"
        "    var text = el.textContent;\n"
        "    var done = document.getElementById('shareDone');\n"
        "    var t = STR[state.lang];\n"
        "    function ok(){ if(done) done.textContent = t.shareDone; }\n"
        "    function fail(){ if(done) done.textContent = t.shareFail; }\n"
        "    function fallback(){\n"
        "      try{\n"
        "        var ta = document.createElement('textarea');\n"
        "        ta.value = text; ta.setAttribute('readonly', '');\n"
        "        ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';\n"
        "        document.body.appendChild(ta); ta.select();\n"
        "        var good = document.execCommand('copy');\n"
        "        document.body.removeChild(ta);\n"
        "        if(good) ok(); else fail();\n"
        "      }catch(e){ fail(); }\n"
        "    }\n"
        "    if(navigator.clipboard && navigator.clipboard.writeText){\n"
        "      navigator.clipboard.writeText(text).then(ok, fallback);\n"
        "    } else { fallback(); }\n"
        "  }\n"
        "\n"
        "  /* ---------- events ---------- */"
    )
    sub("    if(t.closest && t.closest('#againBtn')){ startQuiz(); return; }",
        "    if(t.closest && t.closest('#againBtn')){ startQuiz(); return; }\n"
        "    if(t.closest && t.closest('#shareBtn')){ copyShare(); return; }")

    header = (
        "/* “How Korean Are You?” quiz — ported from korean-culture-book/quiz-app\n"
        "   (10 questions, EN/KO, best score kept in localStorage, progress in sessionStorage).\n"
        "   PROMO note: the result-screen Kindle CTA says FREE Dec 21–23 (PST) for the\n"
        "   “Let’s Eat Sometime” Means Goodbye launch promotion; after Dec 24, 2026 KST\n"
        "   revert bookCta.en/ko to the regular $4.99 line. */\n"
    )
    return header + script.strip() + "\n"


# ----------------------------------------------------------------------------
# 5. QR code
# ----------------------------------------------------------------------------
def build_qr():
    out = ROOT / "assets" / "qr-lets-eat.png"
    qr = segno.make(SITE_URL, error="h")
    qr.save(str(out), scale=14, border=4, dark="#111827", light="#FFFFFF")
    return out


# ----------------------------------------------------------------------------
# 6. index.html
# ----------------------------------------------------------------------------
PAGE = r"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#FAF6EC">
<title>“Let’s Eat Sometime” Means Goodbye — QR Companion: Quiz, 50-Rule Checklist &amp; Free Chapters</title>
<meta name="description" content="The QR companion to “Let’s Eat Sometime” Means Goodbye (Levenspiel ESP): take the “How Korean Are You?” quiz, tick off the 50 unwritten rules of everyday Korea, and read three complete chapters free. 🎁 FREE on Kindle Dec 21–23 (PST).">
<meta name="robots" content="index,follow">
<link rel="canonical" href="https://lets-eat-sometime.vercel.app/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Levenspiel ESP">
<meta property="og:url" content="https://lets-eat-sometime.vercel.app/">
<meta property="og:title" content="“Let’s Eat Sometime” Means Goodbye — QR Companion">
<meta property="og:description" content="How Korean are you? Take the 10-question quiz, tick all 50 unwritten rules, and read 3 chapters free.">
<meta property="og:image" content="https://lets-eat-sometime.vercel.app/assets/cover.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="“Let’s Eat Sometime” Means Goodbye — QR Companion">
<meta name="twitter:description" content="How Korean are you? Take the 10-question quiz, tick all 50 unwritten rules, and read 3 chapters free.">
<meta name="twitter:image" content="https://lets-eat-sometime.vercel.app/assets/cover.jpg">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/Fraunces.ttf" as="font" type="font/ttf" crossorigin>
<link rel="preload" href="fonts/AtkinsonHyperlegible-Regular.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="assets/style.css">
</head>
<body>

<header class="site-head">
  <div class="wrap head-in">
    <p class="head-brand"><span class="hb-book">“Let’s Eat Sometime” Means Goodbye</span><span class="dot"> · </span><span class="hb-qr">QR Companion</span></p>
    <nav class="head-nav" aria-label="On this page">
      <a href="#quiz">Quiz</a>
      <a href="#checklist">Checklist</a>
      <a href="#sample">Samples</a>
      <a href="#more-books">Books</a>
    </nav>
  </div>
</header>

<main id="main">

<!-- ══════════════════ HERO ══════════════════ -->
<section class="hero" aria-labelledby="page-title">
  <div class="wrap">
    <div class="hero-grid">
      <div class="hero-cover">
        <img src="assets/cover.jpg" width="720" height="1152" alt="Book cover: “Let’s Eat Sometime” Means Goodbye — 50 Unwritten Rules of Everyday Korea, by Levenspiel ESP">
      </div>
      <div class="hero-copy">
        <p class="kicker">Levenspiel ESP · QR Companion</p>
        <h1 id="page-title">“Let’s Eat Sometime” <em>Means Goodbye</em></h1>
        <p class="hero-sub">50 Unwritten Rules of Everyday Korea No Guidebook Will Tell You</p>

        <!-- ══ PROMO · 《"Let's Eat Sometime" Means Goodbye》 Kindle FREE promotion · Dec 21–23, 2026 (PST) = until Dec 24, 2026 16:59 KST.
             After the promotion ends (Dec 24, 2026 16:59 KST): delete the .promo-badge line below, change the primary button label to "Kindle · $4.99", and revert the quiz CTA in assets/quiz.js. ══ -->
        <p class="promo-badge"><span class="promo-gift" aria-hidden="true">🎁</span> <span>FREE on Kindle Dec 21–23 (PST) · Reg. $4.99</span></p>

        <p class="hero-lede">You’ve just finished a great meeting in Seoul. Your new Korean colleague walks you to the elevator, shakes your hand warmly and says, “Let’s eat sometime!” So you pull out your calendar — and watch the conversation politely collapse. You didn’t do anything wrong. You took a goodbye literally.</p>

        <div class="hero-ctas">
          <!-- PROMO · primary button label -->
          <a class="cta cta-primary" href="https://www.amazon.com/dp/B0HWWM6YM4" target="_blank" rel="noopener"><span>🎁 Get it FREE on Kindle</span><span class="cta-arrow" aria-hidden="true">→</span></a>
          <a class="cta cta-ghost" href="https://www.amazon.com/dp/B0HWYZDF8V" target="_blank" rel="noopener"><span>Paperback · $12.99</span><span class="cta-arrow" aria-hidden="true">→</span></a>
        </div>
        <p class="hero-fine">Kindle <span class="strike">$4.99</span> <strong>FREE</strong> · Dec 21–23, 2026 (PST) &nbsp;|&nbsp; Paperback $12.99 · 130 pages</p>

        <ul class="chips" aria-label="At a glance">
          <li class="hot">50 unwritten rules</li>
          <li>6 parts</li>
          <li>10-question quiz</li>
          <li>3 free chapters</li>
        </ul>
      </div>
    </div>

    <figure class="hero-art">
      <picture>
        <source srcset="assets/illustrations/hero-elevator.webp" type="image/webp">
        <img src="assets/illustrations/hero-elevator.jpg" width="1168" height="752" alt="Editorial illustration: two colleagues shake hands goodbye outside a Seoul office elevator, a steaming rice-bowl speech bubble between them, and a table with soju, kimchi and stew in the foreground." fetchpriority="high">
      </picture>
      <figcaption><span class="hero-art-k">Seoul, 6:12 p.m.</span> “Let’s eat sometime!” is a warm goodbye, not a dinner date — the rice bowl is a promise, the calendar stays in your pocket.</figcaption>
    </figure>

    <nav class="jump" aria-label="What’s on this page">
      <a class="jump-card" href="#quiz">
        <span class="jump-n">01</span>
        <span class="jump-t">How Korean Are You?</span>
        <span class="jump-d">A 10-question culture quiz — about 2 minutes</span>
      </a>
      <a class="jump-card" href="#checklist">
        <span class="jump-n">02</span>
        <span class="jump-t">The 50-rule checklist</span>
        <span class="jump-d">Tick every rule you’ve lived through</span>
      </a>
      <a class="jump-card" href="#sample">
        <span class="jump-n">03</span>
        <span class="jump-t">Read 3 rules in full</span>
        <span class="jump-d">Complete chapters from the book, free</span>
      </a>
    </nav>
  </div>
</section>

<!-- ══════════════════ QUIZ ══════════════════ -->
<section class="sec sec-quiz" id="quiz" aria-labelledby="quiz-title">
  <div class="wrap">
    <h2 class="sr" id="quiz-title">How Korean Are You? — the 10-question culture quiz</h2>
    <div class="kq" id="kq" lang="en">
      <div class="kq-top">
        <div class="kq-top-in">
          <p class="imprint" id="topText">THE UNWRITTEN RULES QUIZ</p>
          <div class="lang" role="group" aria-label="Language / 언어">
            <button type="button" class="lang-btn" data-lang="en" aria-pressed="true">EN</button>
            <button type="button" class="lang-btn" data-lang="ko" aria-pressed="false">한국어</button>
          </div>
        </div>
      </div>
      <div class="spread">
        <aside class="rail" id="rail" aria-label="Quiz cover"></aside>
        <main class="stage" id="stage"></main>
      </div>
    </div>
  </div>
</section>

<!-- ══════════════════ CHECKLIST ══════════════════ -->
<section class="sec" id="checklist" aria-labelledby="cl-title">
  <div class="wrap">
    <p class="kicker">Interactive checklist · all 50 rules</p>
    <h2 id="cl-title">How many of the 50 have you lived through?</h2>
    <p class="sec-deck">Tick every unwritten rule you’ve experienced, survived — or caught yourself following. Your ticks are saved on this device, so you can come back to the list anytime.</p>

    <div class="cl-meter" aria-live="off">
      <div class="cl-meter-top">
        <p class="cl-count"><strong id="clCount">0</strong><span class="cl-of"> / 50 rules</span></p>
        <button type="button" class="cl-reset" id="clReset">Clear all</button>
      </div>
      <div class="cl-bar" role="progressbar" aria-valuemin="0" aria-valuemax="50" aria-valuenow="0" aria-label="Rules you’ve lived through" id="clBar"><span class="cl-fill" id="clFill"></span></div>
      <div class="cl-level-row">
        <span class="cl-level-k">Your Korean level</span>
        <span class="cl-level-v" id="clLevel">🧳 Tourist</span>
        <span class="cl-level-next" id="clLevelNext">11 more rules to reach Seoul Explorer</span>
      </div>
      <p class="cl-msg" id="clMsg" role="status" aria-live="polite">Tick your first rule to begin.</p>
    </div>

    <div class="cl-tools">
      <label class="cl-search">
        <span class="sr">Search the 50 rules</span>
        <svg class="cl-search-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>
        <input type="search" id="clSearch" placeholder="Search 50 rules — soju, café, KakaoTalk…" autocomplete="off">
      </label>
      <div class="cl-chips" id="clChips" role="group" aria-label="Filter rules by part">
@@CLCHIPS@@
      </div>
      <p class="cl-found" id="clFound" role="status" aria-live="polite"></p>
    </div>

    <div class="cl-list" id="clList">
@@CHECKLIST@@
    </div>
  </div>
</section>

<!-- ══════════════════ SAMPLE CHAPTERS ══════════════════ -->
<section class="sec" id="sample" aria-labelledby="sample-title">
  <div class="wrap">
    <p class="kicker">Free sample · from the book</p>
    <h2 id="sample-title">Read three rules in full</h2>
    <p class="sec-deck">Every chapter follows the same five beats — <strong>The Trap</strong>, <strong>What’s Actually Happening</strong>, <strong>How to Play It</strong>, <strong>Korean Phrase</strong>, <strong>The Fine Print</strong>. Here are three complete chapters from the book, word for word.</p>

    <div class="tabs" role="tablist" aria-label="Sample chapters">
      <button type="button" class="tab" role="tab" id="tab-1" aria-controls="panel-1" aria-selected="true"><span class="tab-n">Chapter 01</span>“Let’s Eat Sometime” Means Goodbye</button>
      <button type="button" class="tab" role="tab" id="tab-28" aria-controls="panel-28" aria-selected="false" tabindex="-1"><span class="tab-n">Chapter 28</span>The Pink Seat Stays Empty</button>
      <button type="button" class="tab" role="tab" id="tab-46" aria-controls="panel-46" aria-selected="false" tabindex="-1"><span class="tab-n">Chapter 46</span>No Seaweed Soup Before the Exam</button>
    </div>

    <div class="chapters">
@@CHAPTERS@@
    </div>

    <div class="sample-dl">
      <div>
        <p class="sample-dl-k">Prefer a PDF?</p>
        <p class="sample-dl-t">Download the free 8-page sample — Prologue + Rule #1.</p>
      </div>
      <a class="cta cta-ghost cta-sm" href="assets/lets-eat-sometime-sample.pdf" target="_blank" rel="noopener">Open the free sample PDF <span aria-hidden="true">→</span></a>
    </div>
  </div>
</section>

<!-- ══════════════════ MORE BOOKS ══════════════════ -->
<section class="sec morebooks" id="more-books" aria-labelledby="mb-title">
  <div class="wrap">
    <p class="kicker">From the same author</p>
    <h2 id="mb-title">More books by Levenspiel ESP</h2>
    <p class="sec-deck">Practical, large-print and family-friendly reads from the same author — each one with its own free companion site or magazine.</p>

    <div class="bookgrid">
      <article class="bookcard">
        <div class="bookcover"><img src="assets/books/ai-for-seniors.jpg" alt="Book cover: AI for Seniors Made Easy (Large Print)" loading="lazy" width="400" height="600"></div>
        <div class="bookbody">
          <p class="booktag">Large Print · Practical AI</p>
          <h3>AI for Seniors Made Easy</h3>
          <p class="bookhook">A Step-by-Step Guide to Using AI Assistants Safely for Everyday Tasks, Travel, Recipes &amp; Spotting Scams</p>
          <p class="bookprice">Kindle <b>$9.99</b> · Paperback <b>$16.99</b></p>
          <div class="bookbtns">
            <a class="bbtn" href="https://www.amazon.com/dp/B0HX2TK5V9?utm_source=lets_eat&amp;utm_medium=book_card&amp;utm_campaign=more_books_ai_seniors" target="_blank" rel="noopener">Kindle $9.99 ↗</a>
            <a class="bbtn alt" href="https://www.amazon.com/dp/B0HX47GKMR?utm_source=lets_eat&amp;utm_medium=book_card&amp;utm_campaign=more_books_ai_seniors" target="_blank" rel="noopener">Paperback $16.99 ↗</a>
            <a class="bbtn site" href="https://ai-for-seniors-made-easy.vercel.app/?utm_source=lets_eat&amp;utm_medium=site&amp;utm_campaign=cross_promo" target="_blank" rel="noopener">Free companion site ↗</a>
          </div>
        </div>
      </article>
      <article class="bookcard">
        <div class="bookcover"><img src="assets/books/did-we-really-1960s.jpg" alt="Book cover: Did We Really Do That?! — The 1960s (Large Print)" loading="lazy" width="400" height="600"></div>
        <div class="bookbody">
          <p class="booktag">Series · Book 1 · Trivia &amp; Family Games</p>
          <h3>Did We Really Do That?! — The 1960s</h3>
          <p class="bookhook">300+ nostalgic trivia questions, odd facts &amp; family conversation starters — with real 1960s photo-news behind QR codes.</p>
          <p class="bookprice">Kindle <b>$4.99</b> · Paperback <b>$12.99</b></p>
          <div class="bookbtns">
            <a class="bbtn" href="https://www.amazon.com/dp/B0HX3JWT6Y?utm_source=lets_eat&amp;utm_medium=book_card&amp;utm_campaign=more_books_1960s" target="_blank" rel="noopener">Kindle $4.99 ↗</a>
            <a class="bbtn alt" href="https://www.amazon.com/dp/B0HX3K3RJ7?utm_source=lets_eat&amp;utm_medium=book_card&amp;utm_campaign=more_books_1960s" target="_blank" rel="noopener">Paperback $12.99 ↗</a>
            <a class="bbtn site" href="https://did-we-really-1960s.vercel.app/?utm_source=lets_eat&amp;utm_medium=site&amp;utm_campaign=cross_promo" target="_blank" rel="noopener">Free QR Photo-News site ↗</a>
          </div>
        </div>
      </article>
      <article class="bookcard wide">
        <div class="bookcover"><img src="assets/books/kpop-inc.jpg" alt="Book cover: Soft Power Case Study : K-POP INC." loading="lazy" width="400" height="320"></div>
        <div class="bookbody">
          <p class="booktag">K-Culture · Soft Power Case Study</p>
          <h3>Soft Power Case Study : K-POP INC.</h3>
          <p class="bookhook">How Korea turned pop into diplomatic and economic gravity — from BoA’s 2001 Oricon debut to the 2026 stadium economy.</p>
          <p class="bookprice">Kindle <b>$4.99</b> · Paperback <b>$9.99</b></p>
          <div class="bookbtns">
            <a class="bbtn" href="https://www.amazon.com/dp/B0FR4BPQ6M?utm_source=lets_eat&amp;utm_medium=book_card&amp;utm_campaign=more_books_kpop" target="_blank" rel="noopener">Kindle $4.99 ↗</a>
            <a class="bbtn alt" href="https://www.amazon.com/dp/B0FR9HGSWJ?utm_source=lets_eat&amp;utm_medium=book_card&amp;utm_campaign=more_books_kpop" target="_blank" rel="noopener">Paperback $9.99 ↗</a>
            <a class="bbtn site" href="https://levenspiel17.github.io/kpop-inc-daily/?utm_source=lets_eat&amp;utm_medium=site&amp;utm_campaign=cross_promo" target="_blank" rel="noopener">Read K-POP INC. DAILY ↗</a>
          </div>
        </div>
      </article>
    </div>

    <div class="allbooks">
      <h3>All books by Levenspiel ESP</h3>
      <ul>
        <li>
          <span class="ab-title">“Let’s Eat Sometime” Means Goodbye</span> <span class="ab-this">You’re reading this one!</span>
          <!-- PROMO · delete the next <span class="ab-free"> after Dec 24, 2026 16:59 KST -->
          <span class="ab-free">🎁 FREE on Kindle Dec 21–23</span>
          <span class="ab-links"><a href="https://www.amazon.com/dp/B0HWWM6YM4?utm_source=lets_eat&amp;utm_medium=all_books&amp;utm_campaign=lets_eat_book" target="_blank" rel="noopener">Kindle $4.99</a> · <a href="https://www.amazon.com/dp/B0HWYZDF8V?utm_source=lets_eat&amp;utm_medium=all_books&amp;utm_campaign=lets_eat_book" target="_blank" rel="noopener">Paperback $12.99</a></span>
        </li>
        <li>
          <span class="ab-title">AI for Seniors Made Easy (Large Print)</span>
          <span class="ab-links"><a href="https://www.amazon.com/dp/B0HX2TK5V9?utm_source=lets_eat&amp;utm_medium=all_books&amp;utm_campaign=more_books_ai_seniors" target="_blank" rel="noopener">Kindle $9.99</a> · <a href="https://www.amazon.com/dp/B0HX47GKMR?utm_source=lets_eat&amp;utm_medium=all_books&amp;utm_campaign=more_books_ai_seniors" target="_blank" rel="noopener">Paperback $16.99</a></span>
        </li>
        <li>
          <span class="ab-title">Did We Really Do That?! — The 1960s (Large Print)</span>
          <span class="ab-links"><a href="https://www.amazon.com/dp/B0HX3JWT6Y?utm_source=lets_eat&amp;utm_medium=all_books&amp;utm_campaign=more_books_1960s" target="_blank" rel="noopener">Kindle $4.99</a> · <a href="https://www.amazon.com/dp/B0HX3K3RJ7?utm_source=lets_eat&amp;utm_medium=all_books&amp;utm_campaign=more_books_1960s" target="_blank" rel="noopener">Paperback $12.99</a></span>
        </li>
        <li>
          <span class="ab-title">Soft Power Case Study : K-POP INC.</span>
          <span class="ab-links"><a href="https://www.amazon.com/dp/B0FR4BPQ6M?utm_source=lets_eat&amp;utm_medium=all_books&amp;utm_campaign=more_books_kpop" target="_blank" rel="noopener">Kindle $4.99</a> · <a href="https://www.amazon.com/dp/B0FR9HGSWJ?utm_source=lets_eat&amp;utm_medium=all_books&amp;utm_campaign=more_books_kpop" target="_blank" rel="noopener">Paperback $9.99</a> · <a href="https://levenspiel17.github.io/kpop-inc-daily/?utm_source=lets_eat&amp;utm_medium=all_books&amp;utm_campaign=cross_promo" target="_blank" rel="noopener">K-POP INC. DAILY</a></span>
        </li>
      </ul>
    </div>

    <div class="qr-card">
      <img src="assets/qr-lets-eat.png" width="140" height="140" alt="QR code linking to https://lets-eat-sometime.vercel.app/" loading="lazy">
      <div>
        <p class="kicker">Scan · Share</p>
        <h3>Take the quiz with friends</h3>
        <p>Point a phone camera at the code — or share <strong>lets-eat-sometime.vercel.app</strong> — to bring a friend straight to the quiz and the 50-rule checklist.</p>
      </div>
    </div>

    <!-- ══ HONEST REVIEW ASK · links to the Amazon review form for this book (Kindle ASIN).
         No star rating, no incentive, no popup. ══ -->
    <aside class="review-ask" id="review" aria-labelledby="rv-title">
      <div class="rv-copy">
        <p class="kicker">Thank you for reading</p>
        <h3 id="rv-title">Enjoyed the book?</h3>
        <p class="rv-text">A quick, honest review on Amazon helps fellow readers discover it.</p>
      </div>
      <a class="cta cta-primary cta-sm" href="https://www.amazon.com/review/create-review?asin=B0HWWM6YM4" target="_blank" rel="noopener">Leave an Honest Review on Amazon <span class="cta-arrow" aria-hidden="true">↗</span></a>
    </aside>
  </div>
</section>

</main>

<!-- ══ Levenspiel Family Pass hub banner (hub: https://levenspiel-esp.vercel.app/) ══ -->
@@FAMILYPASS@@

<footer class="site-foot">
  <div class="wrap">
    <p><strong>“Let’s Eat Sometime” Means Goodbye</strong> — 50 Unwritten Rules of Everyday Korea No Guidebook Will Tell You · by Levenspiel ESP</p>
    <p>Get the book on <a href="https://www.amazon.com/dp/B0HWWM6YM4" target="_blank" rel="noopener">Kindle</a> or in <a href="https://www.amazon.com/dp/B0HWYZDF8V" target="_blank" rel="noopener">paperback</a> · Amazon ASINs B0HWWM6YM4 / B0HWYZDF8V</p>
    <p class="fine">© 2026 Levenspiel ESP · lets-eat-sometime.vercel.app · free QR companion site</p>
  </div>
</footer>

<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script src="assets/site.js" defer></script>
<script src="assets/quiz.js" defer></script>
<!-- Vercel Web Analytics (free Hobby) -->
<script>
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
</script>
<script defer src="/_vercel/insights/script.js"></script>
</body>
</html>
"""


def main():
    txt = manuscript_text()
    parts, infos = parse_toc()
    titles = parse_rule_titles(txt)
    part_lookup = {n: next(p for p in parts if p["num"] == info["part"]) for n, info in infos.items()}

    checklist_html = build_checklist(parts, infos, titles)

    chapters = []
    for n in (1, 28, 46):
        chapters.append(render_chapter(txt, n, part_lookup, titles[n]))
    chapters_html = "\n".join(chapters)

    strip = FAMILY_STRIP.read_text(encoding="utf-8")
    strip = strip.replace("utm_source=SOURCE", "utm_source=lets_eat").strip()

    page = (
        PAGE.replace("@@CHECKLIST@@", checklist_html)
        .replace("@@CHAPTERS@@", chapters_html)
        .replace("@@FAMILYPASS@@", strip)
        .replace("@@CLCHIPS@@", build_chips(parts))
    )
    (ROOT / "index.html").write_text(page, encoding="utf-8")

    (ROOT / "assets" / "quiz.js").write_text(build_quiz_js(), encoding="utf-8")

    qr = build_qr()

    (ROOT / "favicon.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
        '<rect width="64" height="64" rx="12" fill="#FAF6EC"/>'
        '<path d="M10 32h44c0 11-9.5 20-22 20S10 43 10 32z" fill="#D04E36"/>'
        '<path d="M14 32h36" stroke="#1C3554" stroke-width="3" stroke-linecap="round"/>'
        '<path d="M22 25c-2-4 2-6 0-10M32 25c-2-4 2-6 0-10M42 25c-2-4 2-6 0-10" fill="none" stroke="#3E7B52" stroke-width="3" stroke-linecap="round"/>'
        '</svg>\n',
        encoding="utf-8",
    )
    (ROOT / "robots.txt").write_text(
        "User-agent: *\nAllow: /\n\nSitemap: https://lets-eat-sometime.vercel.app/sitemap.xml\n",
        encoding="utf-8",
    )
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        '  <url><loc>https://lets-eat-sometime.vercel.app/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>\n'
        '</urlset>\n',
        encoding="utf-8",
    )
    (ROOT / "404.html").write_text(
        '<!doctype html><html lang="en"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        '<title>Page not found — “Let’s Eat Sometime” Means Goodbye</title>'
        '<style>body{margin:0;background:#FAF6EC;color:#1C3554;font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;padding:24px;text-align:center}'
        'a{color:#AE3822}h1{font-size:28px;margin:0 0 8px}p{margin:0 0 18px}</style></head>'
        '<body><main><h1>404 — this page isn’t in the rulebook.</h1>'
        '<p>Head back to the quiz, the 50-rule checklist and the free chapters.</p>'
        '<p><a href="/">Open the “Let’s Eat Sometime” QR companion →</a></p></main>'
        '<!-- Vercel Web Analytics (free Hobby) -->'
        '<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments);};</script>'
        '<script defer src="/_vercel/insights/script.js"></script>'
        '</body></html>\n',
        encoding="utf-8",
    )

    print("index.html      :", (ROOT / "index.html").stat().st_size, "bytes")
    print("assets/quiz.js  :", (ROOT / "assets" / "quiz.js").stat().st_size, "bytes")
    print("qr              :", qr, qr.stat().st_size, "bytes")
    print("rules parsed    :", len(titles), "titles /", len(infos), "one-liners")
    print("chapters        :", [titles[n] for n in (1, 28, 46)])


if __name__ == "__main__":
    main()
