// Number boxes (Fi, 4 Dec 2026): Order Number, Private Code and Emailed Stripe Receipt Number are typed into
// one box per character, with the start already filled in and highlighted (# for the Order Number,
// FN- for the Private Code, # and - for the receipt), so customers know exactly what to type and how much.
// The real input stays in the page (hidden) and keeps the full value, so every check that reads it still works.
// Used on Collect My Video, the Send forms, Motion Studio (Restore My Credits) and the Contact Us form.
(function () {
  var KINDS = {
    order:   { pre: '#',   groups: [4],    digits: true,
               hint: 'Your Order Number is the 4 numbers after the # (for example #1001).',
               warn: 'This looks like your Emailed Stripe Receipt Number. Your Order Number is the 4 numbers after the # (for example #1001).' },
    code:    { pre: 'FN-', groups: [6],    digits: false,
               hint: 'Your Private Code is the 6 letters and numbers after FN- (for example FN-A1B2C3). It is not your Emailed Stripe Receipt Number.',
               warn: 'This looks like your Emailed Stripe Receipt Number. Your Private Code starts with FN-, for example FN-A1B2C3.' },
    receipt: { pre: '#',   groups: [4, 4], digits: true,
               hint: 'Your Emailed Stripe Receipt Number is the 8 numbers in your receipt email from Stripe (for example #1234-5678).' }
  };
  var css =
    '.fbx{display:flex;align-items:stretch;gap:6px;margin:4px 0 2px;max-width:420px}' +
    '.fbx .fbxp,.fpre{background:#1E8C7E;color:#fff;border-radius:4px}' +
    '[data-look="purple"] .fbx .fbxp,[data-look="purple"] .fpre{background:#4B33C4}' +
    '.fbx .fbxp{display:flex;align-items:center;justify-content:center;padding:0 10px;font:700 22px/1 Arial,Arimo,Helvetica,sans-serif !important;flex:0 0 auto}' +
    '.fbx .fbxs{display:flex;align-items:center;font:700 22px/1 Arial,Arimo,Helvetica,sans-serif !important;flex:0 0 auto;color:inherit}' +
    '.fbx input.fbxc{flex:1 1 0;min-width:0;max-width:48px;height:52px;padding:0 !important;margin:0 !important;text-align:center;text-transform:uppercase;' +
      'font:700 22px/1 Arial,Arimo,Helvetica,sans-serif !important;border:1.5px solid #B9BFC9;border-radius:4px;background:var(--sb-field,#F4FAF9);color:var(--sb-ink,#111014);box-sizing:border-box}' +
    '.fbx input.fbxc:focus{outline:2px solid #1E8C7E;outline-offset:-1px}[data-look="purple"] .fbx input.fbxc:focus{outline-color:#4B33C4}' +
    '.fbxh{margin:4px 0 2px;font-size:14px !important;line-height:1.4;opacity:.85}' +
    '.fbxw{margin:6px 0 2px;padding:10px 12px;border-radius:4px;font-size:15px !important;line-height:1.45;border:1.5px solid #1E8C7E;background:rgba(30,140,126,.07)}' +
    '[data-look="purple"] .fbxw{border-color:#4B33C4;background:rgba(75,51,196,.06)}.fbxw[hidden]{display:none}' +
    '.fpre{display:inline-block;padding:0 .18em;margin-right:.06em;line-height:1.15}' +
    '.sendbox .done .pair span.fpre,.packcard .paypair span.fpre{display:inline-block !important;font-size:inherit !important}' +
    '[data-look="classic"] .sendbox .done .fpre,[data-look="night"] .sendbox .done .fpre{background:#fff;color:#111014}';
  var RCPT = /\d{3,}\s*-\s*\d/;

  function clean(kind, s) {
    var k = KINDS[kind]; s = String(s || '').toUpperCase();
    if (k.digits) return s.replace(/\D/g, '');
    s = s.replace(/[^A-Z0-9]/g, '');
    return s.indexOf('FN') === 0 ? s.slice(2) : s;
  }
  function whole(kind, chars) {           // the full value kept in the real input
    if (!chars) return '';
    if (kind === 'code') return 'FN-' + chars;
    if (kind === 'receipt') return chars.length > 4 ? chars.slice(0, 4) + '-' + chars.slice(4) : chars;
    return chars;
  }

  function upgrade(input) {
    var kind = input.dataset.boxes, k = KINDS[kind];
    if (!k || input.dataset.boxed) return;
    input.dataset.boxed = '1';
    if (!document.getElementById('fbxStyle')) { var st = document.createElement('style'); st.id = 'fbxStyle'; st.textContent = css; document.head.appendChild(st); }
    var total = k.groups.reduce(function (a, b) { return a + b; }, 0);
    var row = document.createElement('div'); row.className = 'fbx'; row.setAttribute('role', 'group');
    var label = input.id && document.querySelector('label[for="' + input.id + '"]');
    row.setAttribute('aria-label', input.getAttribute('aria-label') || (label ? label.textContent.replace(/:$/, '') : kind));
    var pre = document.createElement('span'); pre.className = 'fbxp'; pre.textContent = k.pre; pre.setAttribute('aria-hidden', 'true'); row.appendChild(pre);
    var cells = [];
    k.groups.forEach(function (g, gi) {
      if (gi) { var dash = document.createElement('span'); dash.className = 'fbxs'; dash.textContent = '-'; dash.setAttribute('aria-hidden', 'true'); row.appendChild(dash); }
      for (var i = 0; i < g; i++) {
        var c = document.createElement('input');
        c.type = 'text'; c.className = 'fbxc'; c.autocomplete = 'off'; c.spellcheck = false;
        c.setAttribute('inputmode', k.digits ? 'numeric' : 'text');
        if (!k.digits) c.setAttribute('autocapitalize', 'characters');
        c.setAttribute('aria-label', (k.digits ? 'Number ' : 'Letter or number ') + (cells.length + 1) + ' of ' + total);
        row.appendChild(c); cells.push(c);
      }
    });
    if (input.id) { cells[0].id = input.id + 'Box1'; if (label) label.htmlFor = cells[0].id; }
    var hint = document.createElement('p'); hint.className = 'fbxh'; hint.textContent = k.hint;
    var warn = null;
    if (k.warn && !input.hasAttribute('data-own-note')) { warn = document.createElement('p'); warn.className = 'fbxw'; warn.hidden = true; warn.textContent = k.warn; }

    var proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    function setReal(v) { proto.set.call(input, v); }
    function chars() { return cells.map(function (c) { return c.value; }).join(''); }
    function fill(s) { for (var i = 0; i < total; i++) cells[i].value = s.charAt(i) || ''; }
    function changed() { setReal(whole(kind, chars())); input.dispatchEvent(new Event('input', { bubbles: true })); }
    function showWarn(on) { if (warn) warn.hidden = !on; }
    function looksLikeReceipt(raw) {
      if (kind === 'receipt' || !RCPT.test(raw)) return false;
      showWarn(true); fill('');
      if (kind === 'order') { setReal(raw); input.dispatchEvent(new Event('input', { bubbles: true })); }   // the page can show its own note too
      else changed();
      return true;
    }
    // a value set by the page (for example the receipt filled in after paying, or ?n=1001) shows in the boxes
    Object.defineProperty(input, 'value', { configurable: true,
      get: function () { return proto.get.call(input); },
      set: function (v) { setReal(v); fill(clean(kind, v).slice(0, total)); } });

    cells.forEach(function (c, i) {
      c.addEventListener('input', function () {
        var raw = c.value;
        if (raw.length > 1 && looksLikeReceipt(raw)) return;
        showWarn(false);
        var s = clean(kind, raw);
        if (!s) { c.value = ''; changed(); return; }
        if (s.length === 1) { c.value = s; if (i < total - 1) cells[i + 1].focus(); changed(); return; }
        var cur = chars().slice(0, i) + s;     // typed or autofilled several at once: carry them forward
        fill(cur.slice(0, total)); cells[Math.min(cur.length, total - 1)].focus(); changed();
      });
      c.addEventListener('paste', function (e) {
        var raw = (e.clipboardData || window.clipboardData).getData('text');
        e.preventDefault();
        if (looksLikeReceipt(raw)) return;
        showWarn(false);
        var s = clean(kind, raw).slice(0, total);
        fill(s); cells[Math.min(s.length, total - 1)].focus(); changed();
      });
      c.addEventListener('keydown', function (e) {
        if (e.key === 'Backspace' && !c.value && i > 0) { e.preventDefault(); cells[i - 1].value = ''; cells[i - 1].focus(); changed(); }
        else if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); cells[i - 1].focus(); }
        else if (e.key === 'ArrowRight' && i < total - 1) { e.preventDefault(); cells[i + 1].focus(); }
        else if (e.key === 'Enter') {
          e.preventDefault();
          var f = input.form;
          if (f) { if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit', { cancelable: true })); }
          else input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        }
      });
      c.addEventListener('focus', function () { c.select(); });
    });

    input.hidden = true; input.setAttribute('aria-hidden', 'true'); input.tabIndex = -1;
    input.parentNode.insertBefore(row, input);
    row.parentNode.insertBefore(hint, input);
    if (warn) row.parentNode.insertBefore(warn, input);
    fill(clean(kind, proto.get.call(input)).slice(0, total));
  }

  function upgradeAll(root) { (root || document).querySelectorAll('input[data-boxes]').forEach(upgrade); }
  // "#1001" and "FN-A1B2C3" shown to customers, with the start highlighted the same way as in the boxes
  function mark(el, pre, rest) {
    el.textContent = '';
    var s = document.createElement('span'); s.className = 'fpre'; s.textContent = pre;
    el.appendChild(s); el.appendChild(document.createTextNode(rest));
    if (!document.getElementById('fbxStyle')) { var st = document.createElement('style'); st.id = 'fbxStyle'; st.textContent = css; document.head.appendChild(st); }
  }
  window.fionahBoxes = upgradeAll;
  window.fionahMark = mark;
  upgradeAll();
})();

// Contact Us (Fi, 28 Nov 2026): tapping an email address opens a message form instead of an email app.
// Orders or Payments: the customer uses their Order Number + Private Code, or their Emailed Stripe Receipt Number.
// No email address is asked for or kept. Fi's reply shows here (Check For A Reply) and on Collect My Video.
// General questions go to the public Questions and Answers page.
(function () {
  var URL = 'https://script.google.com/macros/s/AKfycbw2oT-nZbNCAQf3ee0gAgoXJjKUPFwYhAC4bE25h_-nZVOwmg0u1jZrh6nSTxhlCKYNyg/exec';
  var BASE = /\/app\//.test(location.pathname) ? '../' : '';
  var css =
    '#cuBack{position:fixed;inset:0;z-index:200;background:rgba(10,10,14,.55);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px}' +
    '#cuBox{background:#fff;color:#111014;font:16px/1.5 Arial,Arimo,Helvetica,sans-serif;width:100%;max-width:520px;border-radius:8px;padding:22px 20px 18px;box-shadow:6px 6px 0 #A9B0BC;position:relative}' +
    '#cuBox h2{margin:0 0 6px;font-size:24px}#cuBox p{margin:8px 0}#cuBox label{display:block;font-weight:700;margin:14px 0 6px}' +
    '#cuBox input,#cuBox textarea{width:100%;box-sizing:border-box;font:inherit;padding:11px 12px;border:1.5px solid #B9BFC9;border-radius:4px;background:#F4FAF9;color:#111014}' +
    '#cuBox textarea{min-height:110px;resize:vertical}' +
    '#cuBox .cuRow{display:flex;gap:8px;flex-wrap:wrap}#cuBox .cuRow button{flex:1 1 140px}' +
    '#cuBox button{font:700 16px Arial,Arimo,Helvetica,sans-serif;padding:12px 10px;border-radius:4px;border:2px solid #1E8C7E;background:#fff;color:#111014;cursor:pointer;box-shadow:4px 4px 0 #A9B0BC}' +
    '#cuBox button.on,#cuBox button.cuMain{background:#1E8C7E;color:#fff}#cuBox button:disabled{opacity:.5;cursor:not-allowed}' +
    '#cuBox .cuClose{position:absolute;top:10px;right:10px;box-shadow:none;border:none;font-size:26px;line-height:1;padding:4px 10px;background:none;color:#111014}' +
    '#cuBox .cuNote{font-size:14px;color:#444}#cuBox .cuCount{text-align:right;font-size:14px;color:#444}' +
    '#cuBox .cuMsg{font-weight:700;margin-top:12px}#cuBox .cuItem{border:1.5px solid #DCE9E6;border-radius:6px;padding:10px 12px;margin:10px 0}' +
    '#cuBox .cuItem b{display:block}#cuBox .cuReply{background:#EAF8F5;border-radius:4px;padding:8px 10px;margin-top:6px}' +
    '#cuBox a.cuLink{display:inline-block;margin-top:8px;font-weight:700;color:#1E8C7E}';
  var st = { to: 'orders', by: 'order' };
  function el(h) { var d = document.createElement('div'); d.innerHTML = h; return d.firstChild; }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function open(to) {
    if (!document.getElementById('cuStyle')) { var s = document.createElement('style'); s.id = 'cuStyle'; s.textContent = css; document.head.appendChild(s); }
    close();
    st.to = to || 'orders';
    var back = el('<div id="cuBack" role="dialog" aria-modal="true" aria-labelledby="cuTitle"><div id="cuBox">' +
      '<button type="button" class="cuClose" aria-label="Close">×</button>' +
      '<h2 id="cuTitle">Contact Us</h2>' +
      '<label>What is it about?</label>' +
      '<div class="cuRow" id="cuTo"><button type="button" data-v="orders">My Order</button><button type="button" data-v="accounts">A Payment Or Refund</button><button type="button" data-v="general">A General Question</button></div>' +
      '<div id="cuGeneral" hidden><p>General questions are answered on our Questions And Answers page, so everyone can see the answer.</p>' +
      '<a class="cuLink" href="' + BASE + 'qa.html">Go To Questions And Answers</a></div>' +
      '<div id="cuForm"><label>How shall we find your order?</label>' +
      '<div class="cuRow" id="cuBy"><button type="button" data-v="order">Order Number And Private Code</button><button type="button" data-v="receipt">Emailed Stripe Receipt Number</button></div>' +
      '<div id="cuOrder"><label for="cuN">Order Number:</label><input id="cuN" inputmode="numeric" maxlength="8" autocomplete="off" data-boxes="order">' +
      '<label for="cuC">Private Code:</label><input id="cuC" maxlength="12" autocomplete="off" autocapitalize="characters" data-boxes="code"></div>' +
      '<div id="cuRcpt" hidden><label for="cuR">Emailed Stripe Receipt Number:</label><input id="cuR" maxlength="20" autocomplete="off" data-boxes="receipt"></div>' +
      '<label for="cuT">Your message (500 characters):</label><textarea id="cuT" maxlength="500" placeholder="Please tell us what happened."></textarea>' +
      '<div class="cuCount"><span id="cuLen">0</span> / 500</div>' +
      '<p class="cuNote">Please do not send your credit card number or password. We do not need your personal information.</p>' +
      '<div class="cuRow"><button type="button" class="cuMain" id="cuSend" disabled>Send Message</button><button type="button" id="cuCheck" disabled>Check For A Reply</button></div>' +
      '<div class="cuMsg" id="cuOut" role="status"></div><div id="cuList"></div></div>' +
      '</div></div>');
    document.body.appendChild(back);
    if (window.fionahBoxes) window.fionahBoxes(back);
    var $ = function (q) { return back.querySelector(q); };
    function seg(id, key) {
      back.querySelectorAll('#' + id + ' button').forEach(function (b) {
        b.classList.toggle('on', b.dataset.v === st[key]);
        b.addEventListener('click', function () { st[key] = b.dataset.v; draw(); });
      });
    }
    function nums() {
      if (st.by === 'order') return { n: $('#cuN').value.replace(/\D/g, ''), code: $('#cuC').value.trim().toUpperCase() };
      return { ref: $('#cuR').value.trim() };
    }
    function okNums() { var x = nums(); return st.by === 'order' ? (x.n.length >= 4 && /^FN-[A-Z0-9]{6}$/.test(x.code)) : x.ref.replace(/\D/g, '').length === 8; }
    function draw() {
      back.querySelectorAll('#cuTo button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === st.to); });
      back.querySelectorAll('#cuBy button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === st.by); });
      $('#cuGeneral').hidden = st.to !== 'general'; $('#cuForm').hidden = st.to === 'general';
      $('#cuOrder').hidden = st.by !== 'order'; $('#cuRcpt').hidden = st.by !== 'receipt';
      $('#cuLen').textContent = $('#cuT').value.length;
      $('#cuCheck').disabled = !okNums();
      $('#cuSend').disabled = !okNums() || $('#cuT').value.trim().length < 3;
    }
    function q(o) { return Object.keys(o).map(function (k) { return k + '=' + encodeURIComponent(o[k]); }).join('&'); }
    function show(items) {
      $('#cuList').innerHTML = items.length ? items.map(function (m) {
        return '<div class="cuItem"><b>' + esc(m.id) + ' · ' + esc(m.when) + ' · ' + esc(m.to) + '</b>' + esc(m.text) +
          '<div class="cuReply">' + (m.reply ? '<b>Our reply:</b>' + esc(m.reply) : 'We have your message. Our reply will show here soon.') + '</div></div>';
      }).join('') : '';
    }
    function check() {
      $('#cuOut').textContent = 'Checking…';
      fetch(URL + '?' + q(Object.assign({ replies: 1 }, nums()))).then(function (r) { return r.json(); }).then(function (d) {
        if (!d.ok) { $('#cuOut').textContent = 'We could not find those numbers. Please check them and try again.'; show([]); return; }
        $('#cuOut').textContent = d.items.length ? 'Your messages:' : 'There are no messages for these numbers yet.';
        show(d.items);
      }).catch(function () { $('#cuOut').textContent = 'Something went wrong. Please check your internet connection and try again.'; });
    }
    seg('cuTo', 'to'); seg('cuBy', 'by');
    ['#cuN', '#cuC', '#cuR', '#cuT'].forEach(function (s) { $(s).addEventListener('input', draw); });
    $('#cuSend').addEventListener('click', function () {
      $('#cuSend').disabled = true; $('#cuOut').textContent = 'Sending…';
      fetch(URL + '?' + q(Object.assign({ contact: 1, to: st.to, text: $('#cuT').value.trim() }, nums()))).then(function (r) { return r.json(); }).then(function (d) {
        if (d.ok) { $('#cuT').value = ''; draw(); $('#cuOut').textContent = 'Thank you. Your message ' + d.id + ' was sent. Our reply will show here: tap Check For A Reply with the same numbers.' + (st.by === 'order' ? ' It also shows on Collect My Video.' : ''); return check(); }
        if (d.flagged) $('#cuOut').textContent = 'Your message was red flagged because it has words that are not allowed under our Terms. Please reword it.';
        else if (d.notfound) $('#cuOut').textContent = 'We could not find those numbers. Please check them and try again.';
        else if (d.busy) $('#cuOut').textContent = 'We are very busy right now. Please try again in an hour.';
        else $('#cuOut').textContent = 'Please write a little more in your message.';
        draw();
      }).catch(function () { $('#cuOut').textContent = 'Something went wrong. Please check your internet connection and try again.'; draw(); });
    });
    $('#cuCheck').addEventListener('click', check);
    $('.cuClose').addEventListener('click', close);
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
    document.addEventListener('keydown', esc1);
    draw();
    (st.to === 'general' ? $('.cuLink') : $('#cuTo button.on')).focus();
  }
  function esc1(e) { if (e.key === 'Escape') close(); }
  function close() { var b = document.getElementById('cuBack'); if (b) b.remove(); document.removeEventListener('keydown', esc1); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"], [data-contact]');
    if (!a) return;
    e.preventDefault();
    var addr = (a.getAttribute('href') || '').replace(/^mailto:/, '');
    open(a.dataset.contact || (/^accounts@/i.test(addr) ? 'accounts' : /^orders@/i.test(addr) ? 'orders' : 'general'));
  });
  window.fionahContact = open;
})();
