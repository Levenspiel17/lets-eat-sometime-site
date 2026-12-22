/* “Let’s Eat Sometime” Means Goodbye — QR Companion site
   Interactive parts: the 50-rule checklist (localStorage) with level badge,
   part filters + live search; Korean-phrase Copy buttons with a toast; and the
   sample-chapter tabs. */
(function(){
  'use strict';

  /* ══════════════ shared toast ══════════════ */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg){
    if(!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    if(toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toastEl.classList.remove('is-on'); }, 2200);
  }

  /* ══════════════ 50-rule checklist ══════════════ */
  var CLKEY = 'lets-eat-checklist-v1';
  var list = document.getElementById('clList');
  if (list) {
    var inputs = Array.prototype.slice.call(list.querySelectorAll('.cl-input'));
    var countEl = document.getElementById('clCount');
    var fillEl  = document.getElementById('clFill');
    var msgEl   = document.getElementById('clMsg');
    var barEl   = document.getElementById('clBar');
    var resetEl = document.getElementById('clReset');
    var levelEl = document.getElementById('clLevel');
    var nextEl  = document.getElementById('clLevelNext');
    var meterEl = document.querySelector('.cl-meter');
    var TOTAL = inputs.length || 50;

    var MESSAGES = [
      [0,  'Tick your first rule to begin.'],
      [1,  'A few rules spotted — you’ve been paying attention.'],
      [10, 'You’re reading the room like a visitor who does their homework.'],
      [25, 'Halfway there — nunchi officially loading…'],
      [40, 'Practically a local. You just don’t say it out loud.'],
      [50, 'Certified Korean insider — all 50 lived through. 수고하셨어요!']
    ];

    /* Korean level badge: 0–10 Tourist · 11–25 Seoul Explorer · 26–40 Local Friend · 41–50 Honorary Korean */
    var LEVELS = [
      { max: 10, name: '🧳 Tourist', short: 'Seoul Explorer' },
      { max: 25, name: '🧭 Seoul Explorer', short: 'Local Friend' },
      { max: 40, name: '☕ Local Friend', short: 'Honorary Korean' },
      { max: 50, name: '🏆 Honorary Korean', short: '' }
    ];

    function messageFor(n) {
      var msg = MESSAGES[0][1];
      for (var i = 0; i < MESSAGES.length; i++) {
        if (n >= MESSAGES[i][0]) msg = MESSAGES[i][1];
      }
      return msg;
    }

    function levelFor(n) {
      for (var i = 0; i < LEVELS.length; i++) {
        if (n <= LEVELS[i].max) return { idx: i, cur: LEVELS[i] };
      }
      return { idx: LEVELS.length - 1, cur: LEVELS[LEVELS.length - 1] };
    }

    function load() {
      try {
        var raw = localStorage.getItem(CLKEY);
        if (!raw) return [];
        var arr = JSON.parse(raw);
        return Array.isArray(arr) ? arr : [];
      } catch (e) { return []; }
    }

    function save(checked) {
      try { localStorage.setItem(CLKEY, JSON.stringify(checked)); } catch (e) {}
    }

    function currentChecked() {
      var out = [];
      for (var i = 0; i < inputs.length; i++) {
        if (inputs[i].checked) out.push(parseInt(inputs[i].getAttribute('data-rule'), 10));
      }
      return out;
    }

    function update() {
      var n = currentChecked().length;
      if (countEl) countEl.textContent = String(n);
      if (fillEl) fillEl.style.width = (TOTAL ? (n / TOTAL * 100) : 0) + '%';
      if (barEl) barEl.setAttribute('aria-valuenow', String(n));
      if (msgEl) msgEl.textContent = messageFor(n);
      var lv = levelFor(n);
      if (meterEl) meterEl.setAttribute('data-level', String(lv.idx));
      if (levelEl) levelEl.textContent = lv.cur.name;
      if (nextEl) {
        if (lv.cur.short) {
          var need = lv.cur.max + 1 - n;
          nextEl.textContent = need + (need === 1 ? ' more rule to reach ' : ' more rules to reach ') + lv.cur.short;
        } else {
          nextEl.textContent = n >= 50 ? 'Top level unlocked — 수고하셨어요!' : 'Almost there — ' + (50 - n) + ' more to 50/50.';
        }
      }
    }

    // restore saved ticks
    var saved = load();
    for (var i = 0; i < inputs.length; i++) {
      var num = parseInt(inputs[i].getAttribute('data-rule'), 10);
      var on = saved.indexOf(num) !== -1;
      inputs[i].checked = on;
      var li = inputs[i].closest ? inputs[i].closest('.cl-item') : null;
      if (li) li.classList.toggle('is-checked', on);
    }
    update();

    list.addEventListener('change', function (e) {
      var t = e.target;
      if (!t || !t.classList || !t.classList.contains('cl-input')) return;
      var li = t.closest ? t.closest('.cl-item') : null;
      if (li) li.classList.toggle('is-checked', t.checked);
      save(currentChecked());
      update();
    });

    if (resetEl) {
      resetEl.addEventListener('click', function () {
        for (var k = 0; k < inputs.length; k++) {
          inputs[k].checked = false;
          var li = inputs[k].closest ? inputs[k].closest('.cl-item') : null;
          if (li) li.classList.remove('is-checked');
        }
        save([]);
        update();
      });
    }

    /* ---------- part chips + live search ---------- */
    var chipsEl  = document.getElementById('clChips');
    var searchEl = document.getElementById('clSearch');
    var foundEl  = document.getElementById('clFound');
    var clParts  = Array.prototype.slice.call(list.querySelectorAll('.cl-part'));
    var activePart = 'all';

    function applyClFilter() {
      var q = searchEl ? searchEl.value.trim().toLowerCase() : '';
      var shown = 0;
      clParts.forEach(function (part) {
        var pno = part.getAttribute('data-part') || '';
        var partOk = activePart === 'all' || activePart === pno;
        var items = Array.prototype.slice.call(part.querySelectorAll('.cl-item'));
        var visible = 0;
        items.forEach(function (item) {
          var txt = (item.textContent || '').toLowerCase();
          var hit = partOk && (!q || txt.indexOf(q) !== -1);
          item.hidden = !hit;
          if (hit) { visible++; shown++; }
        });
        part.hidden = visible === 0;
      });
      if (foundEl) {
        if (!q && activePart === 'all') {
          foundEl.textContent = '';
          foundEl.classList.remove('is-empty');
        } else if (shown === 0) {
          foundEl.textContent = 'No rule matches' + (q ? ' “' + q + '”' : '') + ' — try another word or tap All.';
          foundEl.classList.add('is-empty');
        } else {
          foundEl.textContent = shown + (shown === 1 ? ' rule' : ' rules') + ' shown'
            + (q ? ' for “' + q + '”' : '') + ' · your ticks are still saved.';
          foundEl.classList.remove('is-empty');
        }
      }
    }

    if (chipsEl) {
      chipsEl.addEventListener('click', function (e) {
        var chip = e.target.closest ? e.target.closest('.cl-chip') : null;
        if (!chip) return;
        activePart = chip.getAttribute('data-part') || 'all';
        Array.prototype.slice.call(chipsEl.querySelectorAll('.cl-chip')).forEach(function (c) {
          var on = c === chip;
          c.classList.toggle('is-on', on);
          c.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        applyClFilter();
      });
    }
    if (searchEl) {
      searchEl.addEventListener('input', applyClFilter);
      searchEl.addEventListener('search', applyClFilter);
    }
    applyClFilter();
  }

  /* ══════════════ Korean phrase Copy buttons ══════════════ */
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }
  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('.kr-copy') : null;
    if (!btn) return;
    var text = btn.getAttribute('data-copy') || '';
    var label = btn.getAttribute('data-label') || 'Copy';
    function done() {
      btn.textContent = 'Copied!';
      btn.classList.add('is-done');
      showToast('Copied! ' + text);
      setTimeout(function () { btn.textContent = label; btn.classList.remove('is-done'); }, 1800);
    }
    function fail() { showToast('Press and hold the phrase to copy it.'); }
    function fallback() { if (legacyCopy(text)) done(); else fail(); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else { fallback(); }
  });

  /* ══════════════ sample-chapter tabs ══════════════ */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs .tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.chapters .chapter'));
  if (tabs.length && panels.length) {
    var selectTab = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.setAttribute('tabindex', on ? '0' : '-1');
      });
      panels.forEach(function (p) {
        p.hidden = ('tab-' + p.id.replace('panel-', '')) !== tab.id;
      });
      if (focus) tab.focus();
    };

    tabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () { selectTab(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var k = e.key;
        if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
        e.preventDefault();
        var next = idx;
        if (k === 'ArrowRight') next = (idx + 1) % tabs.length;
        if (k === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
        if (k === 'Home') next = 0;
        if (k === 'End') next = tabs.length - 1;
        selectTab(tabs[next], true);
      });
    });

    // initial state: the tab with aria-selected="true" (default chapter 01)
    var initial = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0];
    selectTab(initial, false);
  }
})();
