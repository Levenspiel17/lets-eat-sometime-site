/* “Let’s Eat Sometime” Means Goodbye — QR Companion site
   Interactive parts: the 50-rule checklist (localStorage) and the sample-chapter tabs. */
(function(){
  'use strict';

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
    var TOTAL = inputs.length || 50;

    var MESSAGES = [
      [0,  'Tick your first rule to begin.'],
      [1,  'A few rules spotted — you’ve been paying attention.'],
      [10, 'You’re reading the room like a visitor who does their homework.'],
      [25, 'Halfway there — nunchi officially loading…'],
      [40, 'Practically a local. You just don’t say it out loud.'],
      [50, 'Certified Korean insider — all 50 lived through. 수고하셨어요!']
    ];

    function messageFor(n) {
      var msg = MESSAGES[0][1];
      for (var i = 0; i < MESSAGES.length; i++) {
        if (n >= MESSAGES[i][0]) msg = MESSAGES[i][1];
      }
      return msg;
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
  }

  /* ══════════════ sample-chapter tabs ══════════════ */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs .tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.chapters .chapter'));
  if (tabs.length && panels.length) {
    function selectTab(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.setAttribute('tabindex', on ? '0' : '-1');
      });
      panels.forEach(function (p) {
        p.hidden = ('tab-' + p.id.replace('panel-', '')) !== tab.id;
      });
      if (focus) tab.focus();
    }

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
