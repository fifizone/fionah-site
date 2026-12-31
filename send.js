/* fionah — "Send your photos" box
   ============ EDIT ME ============
   Paste the Google Apps Script web-app link between the quotes to switch sending on.
   Leave it empty and the Send button stays off ("Sending opens soon").            */
const SEND_URL = "https://script.google.com/macros/s/AKfycbw2oT-nZbNCAQf3ee0gAgoXJjKUPFwYhAC4bE25h_-nZVOwmg0u1jZrh6nSTxhlCKYNyg/exec";
/* ================================= */

/* Safety guard wording (Fi to approve the exact words) */
const STOP_MSG = "Three images could not be accepted, so this order has been stopped. If you think this is a mistake, email orders@fionah.com.";
const REPLACE_MSG = "This image cannot be accepted. Please choose another image in its place.";
const MAX_REFUSED = 3;   // a refused photo can be replaced; the 3rd refused photo stops the order (same rule as The Waitress)
const BUSY_MSG = "We are very busy right now. Please try again in about an hour.";
const WORDS_MSG = "Please change the words in More Details or Add Message. fionah does not accept rude, sexual or violent words.";
const guard = window.fionahSafety;   // safety/safety.js (Guard 1 photos + Guard 3 words)
{
  const box = document.querySelector('.sendbox:not(.getbox)');
  if (box) {
    const $ = s => box.querySelector(s);
    let PACK_MAX = 15;                 // photos per send: Starter 10, Standard + Agent Pack 15 (set from the receipt number)
    // The Kitchen (27 Nov): images allowed by video length (Fi: 10 images in 30 seconds flicks by too fast)
    const LEN_MAX = { '60 sec': 10, '1 min 30 sec': 12, '1 min 50 sec': 15 };   // 18 Dec (Fi): one length per package
    // Starter (1 video) = 60 Sec, up to 10 images; Standard = 1 Min 30 Sec, up to 12; Agent Pack (6 or more videos) = 1 Min 50 Sec, up to 15
    const packLen = total => total <= 1 ? ['60 sec', 10, '60 Sec'] : total >= 6 ? ['1 min 50 sec', 15, '1 Min 50 Sec'] : ['1 min 30 sec', 12, '1 Min 30 Sec'];
    const LEN_ASK = 'Enter your Emailed Stripe Receipt Number to see your video length.';
    const STYLE_NOTES = {
      'Bright and Lively': 'Quicker, livelier movement with soft fades.',
      'Classic Glide': 'Slow, smooth curved glides with soft fades.',
      'Soft Drift': 'Gentle drifts up and down and slow turns, with soft fades.'
    };
    const SMALL_MSG = n => `Image ${n} is small and may not appear clearly on all screens. For the best result, please send the original image.`;
    const SMALL_PX = 1600;             // longest side under this = small (Full HD video is 1920 wide)
    let photos = [];                   // { file, url, small }
    const pick = { len: '', music: 'No', song: '', style: 'Bright and Lively', shape: 'Both' };   // every package video comes in both shapes
    let MAX = PACK_MAX;
    const setMax = () => { MAX = pick.len ? Math.min(PACK_MAX, LEN_MAX[pick.len] || PACK_MAX) : PACK_MAX; };
    const notes = () => { const a = box.querySelector('#sbStyleNote'), b = box.querySelector('#sbShapeNote'); if (a) a.textContent = STYLE_NOTES[pick.style] || ''; };
    const segs = [['#sbStyle', 'style']];   // music has its own song buttons (below); the length comes from the package (18 Dec)
    segs.forEach(([sel, key]) => box.querySelectorAll(sel + ' button').forEach(b => {
      b.classList.toggle('on', b.dataset.v === pick[key]);
      b.addEventListener('click', () => { pick[key] = b.dataset.v; box.querySelectorAll(sel + ' button').forEach(x => x.classList.toggle('on', x === b)); setMax(); notes(); draw(); });
    }));
    notes();
    // ---------- Muszart Music for package videos (Fi, 8 Dec): the same 16 clips as No Icon Credit videos ----------
    // One tap picks a song AND plays it; tap it again to stop. "No Music" is the first button.
    const FM_CLIPS = [["Midnight Lounge Groove 1", "midnight-lounge-groove-1"], ["Midnight Lounge Groove 2", "midnight-lounge-groove-2"], ["Midnight Lounge Groove 3", "midnight-lounge-groove-3"], ["Midnight Lounge Groove 4", "midnight-lounge-groove-4"], ["The Emperor 1", "the-emperor-1"], ["The Emperor 2", "the-emperor-2"], ["The Emperor 3", "the-emperor-3"], ["Pull Those Strings 1", "pull-those-strings-1"], ["Pull Those Strings 2", "pull-those-strings-2"], ["Organic Vibes 1", "organic-vibes-1"], ["Organic Vibes 2", "organic-vibes-2"], ["Organic Vibes 3", "organic-vibes-3"], ["Sleepy Slumber 1", "sleepy-slumber-1"], ["Sleepy Slumber 2", "sleepy-slumber-2"], ["Smooth Groove 1", "smooth-groove-1"], ["Smooth Groove 2", "smooth-groove-2"]];
    const songBox = box.querySelector('#sbMusic');
    let player = null, playing = '', barRaf = 0;
    const SNIP = 35;   // 22 Dec (Fi): a 35-second snippet plays when a song is chosen
    const short3 = n => { const w = n.split(' '); return w.length > 3 ? w.slice(0, 3).join(' ') + '…' : n; };   // 22 Dec (Fi): numbered rows show up to the first 3 words; the full name shows when chosen
    const stopSong = () => { if (player) player.pause(); playing = ''; cancelAnimationFrame(barRaf); barRaf = 0; drawSongs(); };
    const tickBar = () => {
      const bar = songBox.querySelector('.songbar');
      const len = player && player.duration ? Math.min(SNIP, player.duration) : SNIP;
      if (player && player.currentTime >= SNIP) return stopSong();
      if (bar && player && player.duration) bar.style.width = (Math.max(0, 1 - player.currentTime / len) * 100).toFixed(2) + '%';
      if (playing) barRaf = requestAnimationFrame(tickBar);
    };
    const playSong = f => {
      if (!player) { player = new Audio(); player.preload = 'auto'; player.onended = stopSong; }
      player.pause(); player.src = 'music/clips/' + f + '.mp3';
      try { player.currentTime = 0; } catch (e) {}
      player.play().catch(() => {});   // started inside the tap, so phones allow the sound
      playing = f; cancelAnimationFrame(barRaf); drawSongs(); barRaf = requestAnimationFrame(tickBar);
    };
    function drawSongs() {
      if (!songBox) return;
      songBox.innerHTML = `<button type="button" data-f="" class="${pick.song ? '' : 'on'}" aria-pressed="${!pick.song}">No Music</button>` +
        FM_CLIPS.map(([name, f], i) => { const here = pick.song === f, now = here && playing === f;
          return `<button type="button" data-f="${f}" class="${here ? 'on' : ''}" aria-pressed="${here}" aria-label="${i + 1}. ${name}"><span class="sn">${i + 1}.</span> ${now ? '■ ' : ''}${here ? name : short3(name)}${now ? '<i class="songbar"></i>' : ''}</button>`; }).join('');
      songBox.querySelectorAll('button').forEach(b => b.onclick = () => {
        const f = b.dataset.f;
        if (!f) { pick.song = ''; pick.music = 'No'; stopSong(); return; }
        if (pick.song === f) { if (playing === f) stopSong(); else playSong(f); return; }   // same song: stop, or play again
        pick.song = f; pick.music = 'Yes'; playSong(f);
      });
    }
    drawSongs();
    // is an image small? (the longest side, in pixels)
    const sizeOf = f => new Promise(res => { const im = new Image(), u = URL.createObjectURL(f); im.onload = () => { res(Math.max(im.naturalWidth, im.naturalHeight)); URL.revokeObjectURL(u); }; im.onerror = () => { res(0); URL.revokeObjectURL(u); }; im.src = u; });
    function showSmall() {
      let m = box.querySelector('.smallmsg');
      const list = photos.map((p, i) => p.small ? i + 1 : 0).filter(Boolean);
      if (!list.length) { if (m) m.hidden = true; return; }
      if (!m) { m = document.createElement('div'); m.className = 'smallmsg'; m.setAttribute('role', 'status'); box.querySelector('.thumbs').after(m); }
      m.hidden = false;
      m.textContent = list.length === 1 ? SMALL_MSG(list[0]) : `Images ${list.join(', ')} are small and may not appear clearly on all screens. For the best result, please send the original images.`;
    }

    // font for the address on the video (Fi, 2 Dec): the strip shows the address in that font
    const FONT_SCALE = {'Satisfy':1.25,'Parisienne':1.3,'Sacramento':1.5,'Allura':1.4,'Tangerine':1.7,'Kaushan Script':1.1,'Yellowtail':1.25,'Cookie':1.4,'Lobster':1.1,'Courgette':1.05,'Italianno':1.6,'Rouge Script':1.45,'Petit Formal Script':1.0,'Mr Dafoe':1.35,'Pinyon Script':1.2,'Alex Brush':1.3,'Dancing Script':1.2,'Great Vibes':1.35,'Pacifico':1.0};
    const fontUpd = () => {
      const f = $('#sbFont').value, pk = $('#sbFontPeek'), k = FONT_SCALE[f] || 1;
      pk.style.fontFamily = f ? `'${f}', Arial, sans-serif` : 'Arial, Arimo, Helvetica, sans-serif';
      pk.style.fontWeight = f ? '400' : '700';
      pk.style.setProperty('font-size', Math.round(22 * k) + 'px', 'important');
      const words = $('#sbIntro').value.trim() || $('#sbAddr').value.trim(); pk.textContent = words; pk.hidden = !words;   // 5 Dec: show only the customer's own words, like Motion Studio
    };
    $('#sbFont').addEventListener('change', fontUpd); $('#sbAddr').addEventListener('input', fontUpd); $('#sbIntro').addEventListener('input', fontUpd); fontUpd();

    // letter counters (More Details 40, Fi 21 Dec)
    box.querySelectorAll('input[data-lim]').forEach(inp => {
      const out = inp.parentElement.querySelector('.cnt[data-for="' + inp.id + '"]');
      const upd = () => { out.textContent = inp.value.length + ' / ' + inp.dataset.lim; };
      inp.addEventListener('input', upd); upd();
    });

    // photo buttons
    $('#sbTake').addEventListener('click', () => $('#sbCam').click());
    $('#sbPick').addEventListener('click', () => $('#sbFiles').click());
    let stopped = false, checking = false, refusedN = 0;
    // Safety guard (Fi, 26 Nov): a refused photo is not used and the customer chooses another in its place;
    // the 3rd refused photo stops the whole order
    function stopOrder() {
      stopped = true;
      photos.forEach(p => URL.revokeObjectURL(p.url)); photos = [];
      box.classList.add('is-stopped');
      box.querySelectorAll('button, input').forEach(el => { el.disabled = true; });
      let m = box.querySelector('.stopmsg');
      if (!m) { m = document.createElement('p'); m.className = 'stopmsg'; m.setAttribute('role', 'alert'); $('.note').after(m); }
      m.textContent = STOP_MSG;
      draw();
    }
    const add = async list => {
      if (stopped) return;
      checking = true;
      const files = [...list].filter(f => f.type.startsWith('image/'));
      for (let i = 0; i < files.length; i++) {
        if (photos.length >= MAX) break;
        $('.note').textContent = `Checking image ${i + 1} of ${files.length}…`;
        const r = guard ? await guard.checkFile(files[i]) : { ok: true };
        if (!r.ok) {
          refusedN += 1;
          if (refusedN >= MAX_REFUSED) { checking = false; return stopOrder(); }
          showReplace(REPLACE_MSG, false); continue;          // this photo is not added; the others carry on
        }
        const px = await sizeOf(files[i]);
        photos.push({ file: files[i], url: URL.createObjectURL(files[i]), small: px > 0 && px < SMALL_PX });
        draw();
      }
      checking = false;
      draw();
    };
    // the "choose another photo" message (with a button while sending)
    const repIn = document.createElement('input'); repIn.type = 'file'; repIn.accept = 'image/*'; repIn.hidden = true; box.appendChild(repIn);
    function showReplace(text, withButton) {
      let m = box.querySelector('.repmsg');
      if (!m) { m = document.createElement('div'); m.className = 'repmsg'; m.setAttribute('role', 'alert'); $('.note').after(m); }
      m.innerHTML = '<p></p>' + (withButton ? '<button type="button" class="sbtn repbtn">Choose Another Image</button>' : '');
      m.querySelector('p').textContent = text; m.hidden = false;
      return m.querySelector('.repbtn');
    }
    const hideReplace = () => { const m = box.querySelector('.repmsg'); if (m) m.hidden = true; };
    // while sending: The Waitress refused photo number i, so ask for another one (checked on this device first)
    const askReplacement = i => new Promise(res => {
      const btn = showReplace(`Image ${i + 1}: ${REPLACE_MSG}`, true);
      btn.onclick = () => repIn.click();
      repIn.onchange = async () => {
        const f = repIn.files && repIn.files[0]; repIn.value = '';
        if (!f) return;
        const r = guard ? await guard.checkFile(f) : { ok: true };
        if (!r.ok) {
          refusedN += 1;
          if (refusedN >= MAX_REFUSED) { hideReplace(); stopOrder(); return res(null); }
          showReplace(`Image ${i + 1}: ${REPLACE_MSG}`, true).onclick = () => repIn.click();
          return;
        }
        hideReplace(); res(f);
      };
    });
    // ---------- Your logo (Fi, 18 Dec): optional and free with every package ----------
    // Checked by the same safety guard as photos. Kept as a PNG (up to 800px) so a see-through background stays see-through.
    let logo = null;                   // { url, data } — data is the PNG (base64) sent to The Kitchen
    // 31 Dec (Fi): nine small spot buttons (TL TM TR / ML M MR / BL BM BR) for More Details, Add Message and the logo.
    // The chosen one is chrome, like the AUD / NZD buttons. The Kitchen gets the full names (e.g. 'Top Left').
    const SPOT_NAMES = { TL: 'Top Left', TM: 'Top Middle', TR: 'Top Right', ML: 'Middle Left', M: 'Middle', MR: 'Middle Right', BL: 'Bottom Left', BM: 'Bottom Middle', BR: 'Bottom Right' };
    const spots = { sbIntroSpot: 'BM', sbAddrSpot: 'BM', sbMsgSpot: 'BM', sbLogoSpot: 'TR' };   // BM = where the words have always been; logo starts Top Right
    let logoSize = 'Small';            // Small = the same size as the fionah.com mark (the start); Medium is bigger
    const SPOT_NOTES = {
      BL: 'Words at the bottom move up so your logo fits underneath.',
      BM: 'Words at the bottom move up so your logo fits underneath.',
      BR: 'Words at the bottom move up so your logo fits underneath.'
    };
    const spotUpd = () => {
      Object.keys(spots).forEach(id => box.querySelectorAll(`#${id} button`).forEach(x => { x.classList.toggle('on', x.dataset.v === spots[id]); x.setAttribute('aria-pressed', x.dataset.v === spots[id] ? 'true' : 'false'); }));
      $('#sbLogoSpotNote').textContent = SPOT_NOTES[spots.sbLogoSpot] || '';
    };
    Object.keys(spots).forEach(id => box.querySelectorAll(`#${id} button`).forEach(b => b.addEventListener('click', () => { spots[id] = b.dataset.v; spotUpd(); })));
    const sizeUpd = () => box.querySelectorAll('#sbLogoSize button').forEach(x => x.classList.toggle('on', x.dataset.v === logoSize));
    box.querySelectorAll('#sbLogoSize button').forEach(b => b.addEventListener('click', () => { logoSize = b.dataset.v; sizeUpd(); }));
    sizeUpd();
    spotUpd();
    const LOGO_BAD = 'This logo cannot be accepted. Please choose another logo.';
    const logoPng = f => new Promise((res, rej) => {
      const img = new Image(), u = URL.createObjectURL(f);
      img.onload = () => {
        const k = Math.min(1, 800 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u); res({ canvas: c, url: c.toDataURL('image/png'), small: Math.max(img.width, img.height) < 300 });   // 18 Dec (Fi): gentle note for tiny logos
      };
      img.onerror = () => { URL.revokeObjectURL(u); rej(new Error('logo')); }; img.src = u;
    });
    function drawLogo() {
      const has = !!logo;
      $('.logobox').hidden = !has; $('.logook').hidden = !has; $('.logospot').hidden = !has;
      $('.logosmall').hidden = !(has && logo.small);
      $('#sbLogoBtn').textContent = has ? 'Change Your Logo' : 'Add Your Logo';
      if (has) $('#sbLogoImg').src = logo.url; else $('#sbLogoOk').checked = false;
      check();
    }
    $('#sbLogoBtn').addEventListener('click', () => $('#sbLogo').click());
    $('#sbLogo').addEventListener('change', async e => {
      const f = e.target.files && e.target.files[0]; e.target.value = '';
      if (!f || stopped || !f.type.startsWith('image/')) return;
      checking = true; $('.note').textContent = 'Checking your logo…'; $('.send').disabled = true;
      // 18 Dec (Fi): shrink a big logo to 800 px FIRST, then run the safety check on the small copy
      // (a very wide 3750 px logo made Chrome flash black/white when it was checked at full size)
      let r2 = null;
      try { r2 = await logoPng(f); } catch (err) { r2 = null; }
      if (!r2) { checking = false; showReplace('Your logo could not be opened. Please try a PNG or JPG file.', false); check(); return; }
      const r = guard ? await guard.checkPhoto(r2.canvas) : { ok: true };
      checking = false;
      if (!r.ok) {
        refusedN += 1;
        if (refusedN >= MAX_REFUSED) return stopOrder();
        showReplace(LOGO_BAD, false); check(); return;
      }
      logo = { url: r2.url, data: r2.url.split(',')[1], small: r2.small }; hideReplace();
      drawLogo();
    });
    $('#sbLogoRm').addEventListener('click', () => { logo = null; drawLogo(); });
    $('#sbLogoOk').addEventListener('change', check);

    $('#sbCam').addEventListener('change', e => { add(e.target.files); e.target.value = ''; });
    $('#sbFiles').addEventListener('change', e => { add(e.target.files); e.target.value = ''; });

    function draw() {
      $('.thumbs').innerHTML = photos.map((p, i) =>
        `<div class="thumb${p.small ? ' small' : ''}"><img src="${p.url}" alt="Image ${i + 1}"><span class="n">${i + 1}</span>${p.small ? '<span class="sm">Small</span>' : ''}<button type="button" class="rm" data-i="${i}" aria-label="Remove image ${i + 1}">×</button>
          <div class="mv"><button type="button" data-i="${i}" data-d="-1" aria-label="Move image ${i + 1} earlier" ${i ? '' : 'style="visibility:hidden"'}>‹</button><button type="button" data-i="${i}" data-d="1" aria-label="Move image ${i + 1} later" ${i < photos.length - 1 ? '' : 'style="visibility:hidden"'}>›</button></div></div>`).join('');
      $('.thumbs').querySelectorAll('.rm').forEach(b => b.addEventListener('click', () => {
        const i = Number(b.dataset.i); URL.revokeObjectURL(photos[i].url); photos.splice(i, 1); draw();
      }));
      $('.thumbs').querySelectorAll('.mv button').forEach(b => b.addEventListener('click', () => {
        const i = Number(b.dataset.i), k = i + Number(b.dataset.d); [photos[i], photos[k]] = [photos[k], photos[i]]; draw();
      }));
      $('.ordnote').style.display = photos.length > 1 ? 'block' : 'none';
      $('.count').textContent = photos.length > MAX ? `${photos.length} images added` : photos.length ? (pick.len ? `${photos.length} of ${MAX} images added` : `${photos.length} image${photos.length === 1 ? '' : 's'} added`) : pick.len ? `Add up to ${MAX} images` : 'The number of images depends on your package';
      // 17 Dec (Fi): gentle message when the chosen length allows fewer images than were added (nothing is removed for them)
      const lw = $('.lenwarn');
      if (lw) { const over = pick.len && photos.length > MAX; lw.hidden = !over; if (over) lw.textContent = `${pick.len.replace('sec', 'Sec').replace('min', 'Min')} allows up to ${MAX} images. Please remove ${photos.length - MAX} image${photos.length - MAX === 1 ? '' : 's'}.`; }
      showSmall();
      check();
    }

    // ---------- Stripe receipt number: proves the order was paid for, and how many videos are left to send ----------
    // One payment = one receipt number + one Order Number + one Private Code for all the videos in the order.
    // The thank-you page fills it in. If Stripe has not sent the receipt yet, the payment's checkout id is used behind the scenes.
    const normRef = v => { v = String(v || '').trim(); if (/^cs_(test|live)_/.test(v)) return v; const dg = v.replace(/\D/g, ''); return dg.length === 8 ? dg.slice(0, 4) + '-' + dg.slice(4) : ''; };
    let pack = { ref: '', left: 0, number: '' };
    let hiddenRef = '';                                 // checkout id from the thank-you page, until the receipt number arrives
    const packNote = (t, ok) => { const n = $('.packnote'); n.textContent = t; n.classList.toggle('ok', !!ok); };
    async function checkPack() {
      const typed = $('#sbPack').value.trim();
      const v = normRef(typed) || (!typed ? hiddenRef : '');
      pack = { ref: '', left: 0, number: '' }; pick.len = ''; $('#sbLenFixed').textContent = LEN_ASK;
      if (!v) { packNote(typed ? 'Emailed Stripe Receipt Numbers look like #1234-5678.' : ''); check(); return; }
      if (!SEND_URL) { check(); return; }
      packNote('Checking your Emailed Stripe Receipt Number…');
      try {
        const d = await (await fetch(SEND_URL + '?packinfo=1&ref=' + encodeURIComponent(v))).json();
        if (!d.ok) packNote("That Emailed Stripe Receipt Number was not found. Please check it and try again.");
        else if (d.left < 1) packNote(`Order #${d.number} has no videos left to send. You can buy another package on the home page.`);
        else {
          const pl = packLen(Number(d.total) || 1);
          pack = { ref: v, left: d.left, number: d.number }; pick.len = pl[0]; PACK_MAX = Math.min(d.images || 15, pl[1]); setMax(); draw();
          $('#sbLenFixed').textContent = `${pl[2]} · up to ${pl[1]} images`;
          packNote(`Order #${d.number} · ${d.left} of ${d.total} video${d.total === 1 ? '' : 's'} left to send`, true);
          if (d.receipt && !typed) $('#sbPack').value = d.receipt;
          try { localStorage.setItem('fionah-receipt', d.receipt || v); } catch (e) {}
        }
      } catch (err) { packNote('Something went wrong. Please check your internet connection and try again.'); }
      check();
    }
    let packT = 0;
    $('#sbPack').addEventListener('input', () => { clearTimeout(packT); packT = setTimeout(checkPack, 500); });
    box.fillPack = (receipt, sid) => { if (sid) hiddenRef = sid; if (receipt) $('#sbPack').value = receipt; checkPack(); };   // used by the thank-you page
    try { const saved = localStorage.getItem('fionah-receipt'); if (saved && !/^cs_/.test(saved) && !new URLSearchParams(location.search).get('session_id')) setTimeout(() => box.fillPack(saved), 0); } catch (e) {}

    const wordsOk = () => !guard || (guard.checkWords($('#sbIntro').value).ok && guard.checkWords($('#sbAddr').value).ok && guard.checkWords($('#sbMsg').value).ok);   // 31 Dec: Intro is checked too   // the message is checked too (18 Dec)
    function check() {
      if (stopped) { $('.send').disabled = true; $('.note').textContent = ''; return; }
      if (checking) { $('.send').disabled = true; return; }
      const words = wordsOk();
      const agreed = $('#sbAgree').checked;
      const filled = photos.length && photos.length <= MAX && pick.len;
      const paid = pack.ref && pack.left > 0;
      const logoOk = !logo || $('#sbLogoOk').checked;
      const ready = paid && filled && words && agreed && logoOk;
      $('.send').disabled = !SEND_URL || !ready;
      $('.note').textContent = !SEND_URL ? 'Sending opens soon.'
        : !paid ? ''   /* 31 Dec (Fi): no repeat of the receipt line here (the Video length line already asks for it) */
        : !words ? WORDS_MSG
        : photos.length > MAX ? `This video allows up to ${MAX} images. Please remove ${photos.length - MAX}.` : !filled ? 'Please add at least one image.'
        : !logoOk ? 'Please tick to confirm you own your logo or have permission to use it.'
        : !agreed ? 'Please tick to agree to the Terms.' : 'Ready to send.';
      $('.note').classList.toggle('warnnote', !!SEND_URL && !words);
    }
    box.querySelectorAll('input').forEach(i => i.addEventListener('input', check));

    // shrink a photo to max 2400px so it sends quickly
    const shrink = f => new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 2400 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', 0.88).split(',')[1]);
      };
      img.onerror = rej; img.src = URL.createObjectURL(f);
    });

    box.querySelector('form').addEventListener('submit', async e => {
      e.preventDefault();
      if ($('.send').disabled || stopped || !wordsOk() || !$('#sbAgree').checked || (logo && !$('#sbLogoOk').checked)) return;
      let code = '';                     // the order's Private Code comes from the helper (one code for all videos in the order)
      const order = { intro: $('#sbIntro').value.trim(), introSpot: SPOT_NAMES[spots.sbIntroSpot], address: $('#sbAddr').value.trim(), message: $('#sbMsg').value.trim(), font: $('#sbFont').value, addressSpot: SPOT_NAMES[spots.sbAddrSpot], messageSpot: SPOT_NAMES[spots.sbMsgSpot], notes: '' /* Notes box removed (Fi, 8 Dec): The Cook never read it */, length: pick.len, music: pick.music, song: pick.song, songName: (FM_CLIPS.find(x => x[1] === pick.song) || [''])[0], style: pick.style, shape: pick.shape, logo: logo ? 'Yes' : 'No', logoSpot: logo ? SPOT_NAMES[spots.sbLogoSpot] : '', logoSize: logo ? logoSize : '', small: photos.map((p, i) => p.small ? i + 1 : 0).filter(Boolean).join(',') };
      if (playing) stopSong();
      $('.send').disabled = true; $('.prog').style.display = 'block';
      try {
        // get the next Order Number from the Google script (e.g. 1042)
        $('.note').textContent = 'Getting your order ready…';
        const rr = await fetch(SEND_URL + '?reserve=1&ref=' + encodeURIComponent(pack.ref));
        const rj = await rr.json();
        if (rj.nopack) { packNote('This order has no videos left to send. You can buy another package on the home page.'); pack.left = 0; throw new Error('no pack'); }
        code = rj.code; order.id = code; order.video = rj.video;
        if (rj.busy) { $('.prog').style.display = 'none'; $('.note').textContent = BUSY_MSG; $('.send').disabled = false; return; }
        order.number = String(rj.number || '');
        if (!order.number) throw new Error('no number');
        for (let i = 0; i < photos.length; i++) {
          $('.note').textContent = `Sending image ${i + 1} of ${photos.length}…`;
          const data = await shrink(photos[i].file);
          await fetch(SEND_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify({ ...order, index: i + 1, total: photos.length, data, ...(i === 0 && logo ? { logoData: logo.data } : {}) }) });   // the logo travels with image 1 only
          $('.prog i').style.width = Math.round((i + 1) / photos.length * 100) + '%';
          // Guard 2: ask the helper whether Google's check stopped this order
          try {
            const st = await (await fetch(SEND_URL + '?status=1&code=' + encodeURIComponent(code))).json();
            if (st && st.blocked) { $('.prog').style.display = 'none'; return stopOrder(); }
            if (st && st.refused === i + 1 && (!st.video || st.video === order.video)) {
              refusedN += 1;
              $('.note').textContent = '';
              const f = await askReplacement(i);
              if (!f) { $('.prog').style.display = 'none'; return; }   // order stopped (3rd refused photo)
              URL.revokeObjectURL(photos[i].url); const px = await sizeOf(f); photos[i] = { file: f, url: URL.createObjectURL(f), small: px > 0 && px < SMALL_PX };
              i -= 1; continue;                                        // send the new photo in the same place
            }
          } catch (err) { /* cannot ask — the helper still holds back anything it blocked */ }
        }
        if (window.fionahMark) window.fionahMark($('.done .onum'), '#', String(order.number)); else $('.done .onum').textContent = '#' + order.number;
        if (window.fionahMark && /^FN-/.test(code)) window.fionahMark($('.done .code'), 'FN-', code.slice(3)); else $('.done .code').textContent = code;
        box.querySelectorAll('.onum2').forEach(x => { if (window.fionahMark) window.fionahMark(x, '#', String(order.number)); else x.textContent = '#' + order.number; });
        box.querySelectorAll('.done a[href="get.html"]').forEach(a => { a.href = 'get.html?n=' + order.number; });
        pack.left -= 1;
        const vn = box.querySelector('.vidnote');
        if (vn) vn.textContent = rj.total > 1 ? `Video ${rj.video} of ${rj.total} sent.${pack.left ? ` You have ${pack.left} more to send with your Emailed Stripe Receipt Number. Your Private Code stays the same.` : ''}` : '';
        box.classList.add('is-done');
      } catch (err) {
        $('.note').textContent = 'Something went wrong. Please check your internet connection and tap Send again.';
        $('.send').disabled = false;
      }
    });

    draw();
  }
}

/* "Get Your Video" page: Find My Order.
   The customer types their Order Number and Private Code, then taps Find My Order.
   No list of Order Numbers is shown, so nobody sees other people's orders. */
{
  const g = document.querySelector('.getbox');
  if (g) {
    const $ = s => g.querySelector(s);
    const out = $('.result'), form = g.querySelector('form');
    const norm = v => { v = v.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (v.startsWith('FN')) v = v.slice(2); return v ? 'FN-' + v : ''; };
    const num = () => $('#gOrder').value.replace(/\D/g, '');
    // a Stripe receipt number (like 1104-3271) typed in the order box gets a friendly explanation
    const isReceipt = () => /\d{3,}\s*-\s*\d/.test($('#gOrder').value);
    const check = () => {
      const r = isReceipt(), note = $('.rcptnote');
      if (note) note.hidden = !r;
      $('.findbtn').disabled = r || !(num().length >= 4 && num().length <= 8 && norm($('#gCode').value).length >= 9);
    };
    // the Sent screen links here with ?n=1001, so the Order Number fills itself in
    const pre = new URLSearchParams(location.search).get('n');
    if (pre && /^\d{4,8}$/.test(pre)) $('#gOrder').value = pre;
    $('#gOrder').addEventListener('input', check);
    $('#gCode').addEventListener('input', check);
    check();
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const n = num(), code = norm($('#gCode').value);
      if (!SEND_URL || isReceipt() || n.length < 4 || n.length > 8 || code.length < 9) return;
      out.textContent = 'Finding your order…';
      try {
        const d = await (await fetch(SEND_URL + '?n=' + encodeURIComponent(n) + '&code=' + encodeURIComponent(code))).json();
        if (d.status === 'ready') {
          const vids = d.videos && d.videos.length ? d.videos : [{ name: 'Video', url: d.url }];
          // each video comes in two shapes: the one that suits this device is shown first
          const tall = window.matchMedia && window.matchMedia('(orientation: portrait)').matches;
          const first = tall ? 'Phone' : 'Wide';
          vids.sort((a, b) => String(a.name).localeCompare(String(b.name), 'en', { numeric: true }) || (a.shape === first ? -1 : b.shape === first ? 1 : 0));
          const names = new Set(vids.map(v => v.name));
          const many = names.size > 1 || d.waiting > 0 || d.left > 0;
          const SHAPE_WORDS = { Wide: 'Wide Screen View.', Phone: 'Mobile Ready View.' };   // Fi's wording, 18 Dec
          const label = v => (many ? v.name : 'Your Video') + (SHAPE_WORDS[v.shape] ? ': ' + SHAPE_WORDS[v.shape] : '');
          const untils = vids.map(v => Number(v.until)).filter(Boolean);
          const by = untils.length ? new Date(Math.min.apply(null, untils)).toLocaleDateString('en-AU', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Australia/Perth' }) : '';
          out.innerHTML = '<p>Order #' + n + ' is ready.</p>' +
            '<ul class="gnotes"><li>You are welcome to download as many copies as you want.</li>' +
            (by ? '<li>For your privacy, videos will be removed on ' + by + '.</li>' : '') + '</ul>' +
            vids.map((v, i) => {
              const id = (String(v.url).match(/[?&]id=([\w-]+)/) || [])[1];
              const watch = id ? '<button type="button" class="gwatch" data-i="' + i + '" data-id="' + id + '" data-tall="' + (v.shape === 'Phone' ? 1 : 0) + '">Preview</button><div class="gview" id="gView' + i + '"></div>' : '';
              return '<div class="gvid"><a class="sbtn hl" href="' + v.url + '">' + label(v).replace(/, $/, '') + '</a>' + watch + '</div>';
            }).join('') +
            '<button type="button" class="sbtn hl" id="gDone">Delete My Files</button>';
          // Preview: plays the video on the page before downloading (tap again to close)
          out.querySelectorAll('.gwatch').forEach(b => b.addEventListener('click', () => {
            const box = $('#gView' + b.dataset.i);
            if (box.innerHTML) { box.innerHTML = ''; b.textContent = 'Preview'; return; }
            box.innerHTML = '<iframe src="https://drive.google.com/file/d/' + b.dataset.id + '/preview" class="' + (b.dataset.tall === '1' ? 'tall' : 'wide') + '" allow="autoplay; fullscreen" allowfullscreen title="Video preview"></iframe>';
            b.textContent = 'Close Preview';
          }));
          $('#gDone').addEventListener('click', async () => {
            let r = {};
            try { r = await (await fetch(SEND_URL + '?n=' + encodeURIComponent(n) + '&code=' + encodeURIComponent(code) + '&done=1')).json(); } catch (err) {}
            out.innerHTML = r.left > 0
              ? `<p>Your downloaded videos and their images have been deleted. You still have ${r.left} video${r.left === 1 ? '' : 's'} to send with your Emailed Stripe Receipt Number.</p>`
              : '<p>All done. Your images and video have been deleted. Thank you!</p>';
          });
        } else if (d.status === 'waiting') {
          out.textContent = 'Order #' + n + ' is not ready yet. Your video is on its way, so please check back soon.';
        } else {
          out.textContent = 'We could not find that order. Please check your Order Number and Private Code, and try again.';
        }
        if (d.status === 'ready' || d.status === 'waiting') {   // messages sent with the Contact Us form, and our replies
          fetch(SEND_URL + '?replies=1&n=' + encodeURIComponent(n) + '&code=' + encodeURIComponent(code)).then(r => r.json()).then(m => {
            if (!m.ok || !m.items.length) return;
            const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
            const box = document.createElement('div'); box.className = 'gmsgs';
            box.innerHTML = '<p><b>Your messages</b></p>' + m.items.map(x => '<div class="gmsg"><b>' + esc(x.id) + ' · ' + esc(x.when) + '</b><p>' + esc(x.text) + '</p><p class="greply">' +
              (x.reply ? esc('Hello Order #' + n + ',\n\n' + String(x.reply).trim() + '\n\nKind regards,\n' + (/acc|pay|refund/i.test(String(x.to)) ? 'Accounts Team' : 'Orders Team')) : 'We have your message. Our reply will show here soon.') + '</p></div>').join('');
            out.appendChild(box);
          }).catch(() => {});
        }
      } catch (err) { out.textContent = 'Something went wrong. Please check your internet connection and try again.'; }
    });
  }
}

/* Thank-you page: Stripe sends the buyer here with ?session_id=cs_…
   The helper checks the payment with Stripe and shows: Payment accepted, the Stripe receipt number and the Order Number.
   Stripe gives the receipt number once it has emailed the receipt, so the page checks again for up to a minute. */
{
  const card = document.getElementById('packCard');
  const sid = new URLSearchParams(location.search).get('session_id');
  if (card && SEND_URL && sid && /^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(sid)) {
    card.hidden = false;
    const $id = i => document.getElementById(i);
    const sb = document.querySelector('.sendbox:not(.getbox)');
    let tries = 0, filled = false;
    const ask = async () => {
      try {
        const d = await (await fetch(SEND_URL + '?pay=' + encodeURIComponent(sid))).json();
        if (!d.ok) throw new Error('not paid');
        $id('payHead').textContent = 'Payment accepted ✓';
        if (window.fionahMark) window.fionahMark($id('payNum'), '#', String(d.number)); else $id('payNum').textContent = '#' + d.number;
        $id('payRow').hidden = false;
        if (d.receipt) {
          if (window.fionahMark) window.fionahMark($id('payReceipt'), '#', String(d.receipt)); else $id('payReceipt').textContent = '#' + d.receipt; $id('payWait').hidden = true;
          if (sb && sb.fillPack) sb.fillPack(d.receipt, sid);
          try { localStorage.setItem('fionah-receipt', d.receipt); } catch (e) {}
          return;
        }
        $id('payReceipt').textContent = '…';
        if (!filled && sb && sb.fillPack) { sb.fillPack('', sid); filled = true; }   // they can send photos already
        if (++tries < 15) setTimeout(ask, 4000);
        else { $id('payWait').textContent = 'Your Emailed Stripe Receipt Number is in the receipt email from Stripe.'; $id('payWait').hidden = false; }
      } catch (err) {
        if (++tries < 4) return setTimeout(ask, 3000);
        $id('payHead').innerHTML = 'We could not confirm your payment yet. <a href="#" id="packTry">Try Again</a>';
        $id('payWait').innerHTML = 'Still not working? Email <a class="mail" href="mailto:accounts@fionah.com">accounts@fionah.com</a> with your receipt.';
        $id('payWait').hidden = false;
        $id('packTry').onclick = e => { e.preventDefault(); tries = 0; $id('payHead').textContent = 'Checking your payment…'; ask(); };
      }
    };
    ask();
  }
}
