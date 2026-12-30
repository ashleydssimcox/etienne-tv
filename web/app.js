/* The Étienne TV: screens, remote navigation and the staff menu. Plain ES5 for older TV browsers. */
(function () {
  var C = ETIENNE_CONFIG;
  var app = document.getElementById('app');
  var stage = document.getElementById('stage');
  var state = { surname: null, screen: 'home', category: null, channel: 0, weather: null, upCount: 0, staff: null, menu: null, menuItems: null, menuError: false };
  // Slim EPG (Now playing) from same-origin epg.json
  var epgCache = null, epgLoading = false;
  function epgFor(ch) {
    if (!epgCache || !ch || !ch.epgId) return null;
    return epgCache[ch.epgId] || null;
  }
  // One line under the channel name: "Title - until HH:MM | Next: Title - at HH:MM" (Thailand times from epg.json)
  // Thailand local HH:MM as minutes since midnight
  function ictMinutesNow() {
    try {
      var fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit', hour12: false });
      var parts = fmt.formatToParts(new Date());
      var hh = 0, mm = 0, i;
      for (i = 0; i < parts.length; i++) {
        if (parts[i].type === 'hour') hh = parseInt(parts[i].value, 10);
        if (parts[i].type === 'minute') mm = parseInt(parts[i].value, 10);
      }
      return hh * 60 + mm;
    } catch (e) {
      var d = new Date();
      return d.getHours() * 60 + d.getMinutes();
    }
  }
  function hhmmToMinutes(s) {
    if (!s || !/^\d{1,2}:\d{2}$/.test(s)) return null;
    var p = s.split(':');
    return parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
  }
  // If "until" is in the past, promote Next → Now so the list is not stuck on a finished programme
  function liveEpg(ep) {
    if (!ep || !ep.now) return ep;
    var untilM = hhmmToMinutes(ep.until);
    if (untilM == null) return ep;
    var nowM = ictMinutesNow();
    // Handle overnight (e.g. until 01:00 while now is 23:00): until in the past only if within ~12h window
    var past = (nowM >= untilM) && ((nowM - untilM) < 12 * 60);
    // Morning after overnight show: now 08:00, until was 01:00 → difference large; treat as past if now past until and nextAt also past or equal until
    if (!past && nowM < untilM && (untilM - nowM) > 12 * 60) past = true; // until "later" but actually yesterday evening encoded wrong — skip
    // Simpler rule: if until is more than 2 minutes behind current ICT time (same day sense)
    // Use: past if nowM > untilM + 1 (1 min grace), OR if nextAt exists and nowM >= nextAt minutes
    var nextM = hhmmToMinutes(ep.nextAt);
    if (nextM != null && nowM >= nextM) past = true;
    else if (nowM > untilM + 1) past = true;
    // Overnight: until 01:58, now 21:26 → nowM > untilM is true but programme might still be "tonight's late show" from file built at night... 
    // For snapshot EPG, until times are absolute ICT for the current programme. If clock is past until, it ended.
    // Overnight edge: programme until 01:00, at 23:00 it's NOT past. Condition nowM > untilM would wrongly say past.
    // Fix overnight: only "past" if nowM > untilM AND (nowM - untilM) < 6 hours OR nextAt has been reached
    past = false;
    if (nextM != null && nowM >= nextM) past = true;
    else if (untilM != null) {
      if (nowM > untilM + 1 && (nowM - untilM) < 8 * 60) past = true;
    }
    if (!past) return ep;
    if (ep.next) {
      return { now: ep.next, until: null, next: null, nextAt: null, rolled: true };
    }
    return { now: ep.now, until: null, next: null, nextAt: null, rolled: true };
  }
  function epgParts(ch) {
    var ep = liveEpg(epgFor(ch));
    if (!ep || !ep.now) return { now: 'No guide information available', next: '' };
    var title = String(ep.now).replace(/^\.+/, '').replace(/\s+/g, ' ').trim();
    if (/programmes?\s+start/i.test(title)) return { now: title, next: '' };
    var nowLine = title + (ep.until ? ' · until ' + ep.until : '');
    var nextLine = '';
    if (ep.next) {
      var nt = String(ep.next).replace(/^\.+/, '').replace(/\s+/g, ' ').trim();
      if (!/programmes?\s+start/i.test(nt)) nextLine = nt + (ep.nextAt ? ' · at ' + ep.nextAt : '');
    }
    return { now: nowLine, next: nextLine };
  }
  function epgLine(ch) {
    var p = epgParts(ch);
    if (!p.next) return p.now.indexOf('No guide') === 0 || /programmes?\s+start/i.test(p.now) ? p.now : ('Now: ' + p.now);
    return 'Now: ' + p.now + ' | Next: ' + p.next;
  }
  function loadEpg(force) {
    if (epgLoading) return;
    if (epgCache && !force) return;
    epgLoading = true;
    var x = new XMLHttpRequest();
    // Cache-bust so the TV does not keep last night's guide after GitHub updates epg.json
    x.open('GET', (C.assetBase || '') + 'epg.json?t=' + new Date().getTime() + '&r=' + Math.random().toString(36).slice(2), true);
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      epgLoading = false;
      try {
        if (x.status >= 200 && x.status < 300) {
          var data = JSON.parse(x.responseText);
          epgCache = (data && data.channels) ? data.channels : data;
        } else if (!epgCache) {
          epgCache = {};
        }
      } catch (e) { if (!epgCache) epgCache = {}; }
      // Redraw list with new guide text; skipEpg avoids a fetch loop
      if (state.screen === 'tv') render('tv', focused && focused.id, { skipEpg: true });
      if (state.screen === 'player') {
        var b = document.querySelector('.player-banner small');
        var ch = currentChannel();
        if (b && ch) b.innerHTML = esc(epgLine(ch)) + ' · OK pause · Up/Down or CH+/− change channel · Back guide';
      }
    };
    try { x.send(); } catch (e) { epgLoading = false; if (!epgCache) epgCache = {}; }
  }
  // Pull a fresh guide every 30 minutes while the app is open
  setInterval(function () { loadEpg(true); }, 2 * 60 * 1000);
  // While the guide is open, redraw every minute so Now/Next rolls over without leaving the page
  setInterval(function () {
    if (state.screen === 'tv' && !state.staff) {
      render('tv', focused && focused.id, { skipEpg: true });
    }
  }, 60 * 1000);

  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  // ---------- helpers ----------
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function samuiNow() { var d = new Date(); return new Date(d.getTime() + d.getTimezoneOffset() * 60000 + 7 * 3600000); }
  function clock() { var d = samuiNow(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function longDate() { var d = samuiNow(); return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()]; }
  function greeting() { var h = samuiNow().getHours(); return h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : (h < 18 ? 'Good afternoon' : 'Good evening'); }
  // "Welcome to the Johns Residence" during a stay, "Welcome to The Étienne" between stays.
  function welcomeHtml() {
    var s = state.surname;
    if (!s) return '<h1>Welcome to<br>The Étienne</h1>';
    var size = s.length > 12 ? ' class="name-xl"' : (s.length > 8 ? ' class="name-l"' : '');
    return '<h1' + size + '>Welcome,<br>The ' + esc(s) + (s.length > 16 ? '<br>' : ' ') + 'Family</h1><p class="prepared">to your private residence</p>';
  }
  function weatherLabel(code) {
    if (code === 0) return 'Clear skies';
    if (code <= 3) return 'Partly cloudy';
    if (code <= 48) return 'Soft mist';
    if (code <= 67) return 'Tropical rain';
    if (code <= 82) return 'Passing showers';
    return 'Island weather';
  }
  function qr(url) { return 'https://api.qrserver.com/v1/create-qr-code/?size=320x320&color=111111&bgcolor=f1e5d0&margin=10&data=' + encodeURIComponent(url); }
  // ---------- live streams ----------
  function streamHtml(s, muted) {
    if (s.type === 'hls') return '<video class="stream" autoplay playsinline' + (muted ? ' muted' : '') + ' src="' + esc(s.url) + '"></video>';
    return '<iframe class="stream" frameborder="0" allow="autoplay; encrypted-media" src="https://www.youtube.com/embed/live_stream?channel=' +
      encodeURIComponent(s.channel) + '&autoplay=1&controls=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3' + (muted ? '&mute=1' : '') + '"></iframe>';
  }
  // hls.js plays streams the TV's own video player can't. Loaded once; if it can't load, the TV's player is used.
  var hlsReady = false, activeHls = null;
  (function () {
    var sc = document.createElement('script');
    sc.src = 'https://cdn.jsdelivr.net/npm/hls.js@0.14.17/dist/hls.min.js';
    sc.onload = function () { hlsReady = !!(window.Hls && window.Hls.isSupported()); };
    document.getElementsByTagName('head')[0].appendChild(sc);
  })();
  function stopHls() { if (activeHls) { try { activeHls.destroy(); } catch (e) {} activeHls = null; } }
  // Fully release live video so resume is not stuck on an old buffer
  function stopLivePlayback() {
    stopHls();
    try {
      var vids = document.querySelectorAll('video.stream');
      for (var i = 0; i < vids.length; i++) {
        try { vids[i].pause(); vids[i].removeAttribute('src'); vids[i].load(); } catch (e1) {}
      }
    } catch (e2) {}
  }

  // Puts the first working stream into el. Each direct stream is tried with hls.js first, then the TV's own player.
  function playInto(el, ch, muted) {
    if (!el || !ch || !ch.streams || !ch.streams.length) return false;
    var plan = [];
    for (var k = 0; k < ch.streams.length; k++) {
      var st0 = ch.streams[k];
      if (st0.type === 'hls') {
        // Some feeds (e.g. ITV2 1080p) play audio-only in hls.js on Samsung — try the TV player first.
        if (ch.preferNative) { plan.push({ s: st0, how: 'tv' }); plan.push({ s: st0, how: 'hls.js' }); }
        else { plan.push({ s: st0, how: 'hls.js' }); plan.push({ s: st0, how: 'tv' }); }
      } else plan.push({ s: st0, how: 'youtube' });
    }
    var i = 0;
    // What each stream attempt did goes to the console only (the red test box was removed 24-Dec-2026).
    // To see it again while testing, set showStreamLog to true.
    var showStreamLog = false, log = [];
    function status(msg) {
      try { console.log('[stream] ' + msg); } catch (e) {}
      if (!showStreamLog) return;
      var s = document.getElementById('stream-status');
      if (!s) { s = document.createElement('div'); s.id = 'stream-status'; document.getElementById('stage').appendChild(s); }
      log.push(msg); if (log.length > 10) log.shift();
      s.innerHTML = esc(log.join('\n')).replace(/\n/g, '<br>');
    }
    function attempt() {
      stopHls();
      if (!document.body.contains(el)) return;
      if (i >= plan.length) { el.innerHTML = '<span class="stream-msg">This channel isn’t available right now.</span>'; status(ch.name + ': no stream worked'); return; }
      var step = plan[i++], tries = i, label = ch.name + ' · try ' + tries + ' (' + step.how + ') ';
      if (step.how === 'hls.js' && !hlsReady) { attempt(); return; }
      if (step.how === 'youtube') { el.innerHTML = streamHtml(step.s, muted); status(label + 'loading'); return; }
      var fitClass = (ch.videoFit === 'fill') ? ' stream-fill' : (ch.videoFit === 'cover' ? ' stream-cover' : '');
      el.innerHTML = '<div class="stream-loader"><div class="stream-spinner"></div><span>Loading…</span></div><video class="stream' + fitClass + '" autoplay playsinline' + (muted ? ' muted' : '') + '></video>';
      var v = el.querySelector('video'), playing = false, done = false;
      function hideLoader() {
        var ldr = el.querySelector('.stream-loader');
        if (ldr && ldr.parentNode) ldr.parentNode.removeChild(ldr);
      }
      function fail(why) { if (done) return; done = true; clearTimeout(guard); status(label + why); setTimeout(attempt, 500); }
      var guard = setTimeout(function () { if (!playing) fail('timed out'); }, 8000);
      v.addEventListener('playing', function () { playing = true; clearTimeout(guard); hideLoader(); status(label + 'playing'); });
      v.addEventListener('error', function () { fail('error ' + (v.error ? v.error.code : '?')); });
      if (step.how === 'hls.js') {
        var h = new window.Hls({ enableWorker: false, lowLatencyMode: false });
        activeHls = h;
        h.on(window.Hls.Events.ERROR, function (ev, d) { if (d && d.fatal) fail('error ' + d.type + '/' + d.details); });
        h.on(window.Hls.Events.MANIFEST_PARSED, function () { try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} });
        h.loadSource(step.s.url);
        h.attachMedia(v);
      } else {
        v.src = step.s.url;
        try { var p = v.play(); if (p && p.catch) p.catch(function (e) { if (e.name === 'NotSupportedError') fail('not supported'); }); } catch (e) {}
      }
      status(label + 'loading');
    }
    attempt();
    return true;
  }
  var previewTimer;
  function startPreview() {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(function () {
      if (state.screen !== 'tv') return;
      var ch = currentChannel(), box = document.querySelector('.preview-stream');
      if (playInto(box, ch, true)) document.querySelector('.preview').className += ' playing';
    }, 900);
  }
  function currentChannel() { var c = channels()[state.category]; return c ? c.list[state.channel] : null; }

  var toastTimer;
  function toast(msg) {
    var t = document.getElementById('toast');
    t.innerHTML = esc(msg); t.className = 'show';
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.className = ''; }, 4000);
  }
  function channels() {
    var real = Platform.getChannels();
    if (real) return { 'All channels': { note: 'From this TV', list: real } };
    // Categories with no channels yet (such as an empty "More channels") are left out.
    var out = {}, k;
    for (k in C.channels) if (C.channels.hasOwnProperty(k) && C.channels[k].list && C.channels[k].list.length) out[k] = C.channels[k];
    return out;
  }

  // ---------- scaling: the layout is 1920 x 1080, scaled to whatever the screen is ----------
  function fit() {
    var s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.webkitTransform = stage.style.transform = 'scale(' + s + ')';
  }
  window.addEventListener('resize', fit);

  // ---------- pieces ----------
  function brand() { return '<div class="brand"><span class="brand-location">Koh Samui · Thailand</span><span class="brand-name">The Étienne</span></div>'; }
  function header() {
    return '<div class="page-header"><div class="back focusable" id="back" data-act="home"><span>←</span>Home</div>' + brand() +
      '<div class="clock"><span class="js-clock">' + clock() + '</span><small>Koh Samui</small></div></div>';
  }
  function title(kicker, text) { return '<div class="title-row"><p class="kicker">' + esc(kicker) + '</p><h1>' + esc(text) + '</h1></div>'; }

  // ---------- screens ----------
  var screens = {
    home: function () {
      var w = state.weather;
      var tiles = '';
      for (var i = 0; i < C.homeTiles.length; i++) {
        var t = C.homeTiles[i];
        tiles += '<div class="tile focusable" id="tile-' + i + '" data-act="go" data-arg="' + t.screen + '"><span class="tile-number">0' + (i + 1) + '</span>' +
          '<span><small>' + esc(t.eyebrow) + '</small><strong>' + esc(t.label) + '</strong></span><span class="tile-arrow">↗</span></div>';
      }
      return '<div class="screen home"><div class="hero"></div>' +
        '<div class="home-header">' + brand() + '<div class="weather"><span class="weather-temp">' + (w ? w.temp + '°' : '29°') + '</span><span><strong>' +
        (w ? weatherLabel(w.code) : 'Koh Samui') + '</strong><small class="js-date">' + longDate() + ' · ' + clock() + '</small></span></div></div>' +
        '<div class="welcome">' + welcomeHtml() + '</div>' +
        '<div class="tiles">' + tiles + '</div>' +
        '<div class="home-footer"><span>Villa assistance</span><span>' + esc(C.villaPhone) + '</span></div></div>';
    },

    tv: function () {
      loadEpg();
      var cats = channels(), names = [], k;
      for (k in cats) if (cats.hasOwnProperty(k)) names.push(k);
      if (!state.category || !cats[state.category]) state.category = names[0];
      var list = cats[state.category].list;
      if (state.channel >= list.length) state.channel = 0;
      var sel = list[state.channel];
      // Left: a sidebar menu of categories. Right: the channels in the chosen category, with a preview.
      var rail = '<div class="side rail">' + brand() + '<div class="side-title"><p class="kicker">Entertainment</p><h1>Live TV</h1></div>' +
        '<p class="side-label">Categories</p>';
      for (var i = 0; i < names.length; i++) {
        var c = cats[names[i]];
        rail += '<div class="cat focusable' + (names[i] === state.category ? ' active' : '') + '" id="cat-' + i + '" data-act="cat" data-arg="' + esc(names[i]) + '">' +
          '<span class="cat-copy"><strong>' + esc(names[i]) + '</strong><small>' + c.list.length + ' channels</small></span><span class="cat-arrow">›</span></div>';
      }
      rail += '<div class="side-foot"><div class="back home-btn focusable" id="back" data-act="home"><span>←</span>Back to home</div></div></div>';
      var rows = '<div class="channels channels-wide">';
      for (var j = 0; j < list.length; j++) {
        var ch = list[j];
        var p = epgParts(ch);
        var guide = '<span class="epg-now"><em>Now</em> ' + esc(p.now) + '</span>';
        if (p.next) guide += '<span class="epg-next"><em>Next</em> ' + esc(p.next) + '</span>';
        rows += '<div class="channel focusable' + (j === state.channel ? ' selected' : '') + '" id="ch-' + j + '" data-act="channel" data-arg="' + j + '">' +
          '<span class="mark">' + esc(ch.short || '') + '</span><span class="channel-copy"><strong>' + esc(ch.name) + '</strong><span class="epg">' + guide + '</span></span><span class="play">' + (ch.streams ? '▶' : '') + '</span></div>';
      }
      rows += '</div>';
      var main = '<div class="tv-main"><div class="tv-top"><div><p class="kicker">' + esc(cats[state.category].note) + '</p><h2 class="cat-title">' + esc(state.category) +
        '</h2></div><div class="clock"><span class="js-clock">' + clock() + '</span><small>Koh Samui</small></div></div>' +
        '<div class="tv-content tv-content-wide">' + rows + '</div>' +
        '<p class="tv-hint"><span class="kbd">◀ ▶</span>Categories / channels<span class="kbd">OK</span>Watch<span class="kbd">BACK</span>Home</p></div>';
      return '<div class="screen tvx tv-body">' + rail + main + '</div>';
    },

    streaming: function () {
      var cards = '';
      for (var i = 0; i < C.apps.length; i++) {
        var a = C.apps[i];
        if (a.musicOnly) continue;
        cards += '<div class="card focusable" id="app-' + i + '" data-act="app" data-arg="' + i + '">' + (a.logo ? '<img class="app-logo" src="' + C.assetBase + a.logo + '" alt="">' : '<span class="app-logo-text">' + esc(a.name) + '</span>') + '<i>↗</i>' +
          '<span><small>' + esc(a.eyebrow) + '</small><strong>' + esc(a.name) + '</strong></span></div>';
      }
      return '<div class="screen page">' + header() + title('Watch your way', 'Streaming') +
        '<div class="cards">' + cards + '</div><p class="hint">Sign in with your own account. Press Home on your remote to come back to The Étienne.</p></div>';
    },

    // Music: a carousel of the five villa playlists, then Spotify and Apple Music (03-Dec-2026). Left / Right
    // turn it, OK plays a playlist or opens the app, Down goes to the player bar. Music keeps playing when the
    // guest leaves the page.
    music: function () {
      var cards = '', i, m, n, on;
      for (i = 0; i < C.music.length; i++) {
        m = C.music[i]; n = tracksOf(i).length; on = np.pl === i;
        cards += '<div class="mc-card" id="mc-' + i + '"><div class="mc-img"' + (m.photo ? ' style="background-image:url(' + C.assetBase + m.photo + ')"' : '') + '></div>' +
          '<div class="mc-copy"><small>' + esc(m.eyebrow) + '</small><strong>' + esc(m.name) + '</strong><p>' + esc(m.description || '') + '</p>' +
          '<em>' + (on ? (audio.paused ? 'Paused' : '♪ Now playing') : !music.lists ? '' : n ? n + (n === 1 ? ' track' : ' tracks') : 'Coming soon') + '</em></div></div>';
      }
      var own = ownApps();
      for (i = 0; i < own.length; i++) {
        var a = own[i];
        cards += '<div class="mc-card mc-app" id="mc-' + (C.music.length + i) + '"><div class="mc-img mc-img-logo">' +
          (a.logo ? '<img class="mc-logo" src="' + C.assetBase + a.logo + '" alt="" onerror="this.style.visibility=\'hidden\'">' : '<span class="mc-logo-text">' + esc(a.name) + '</span>') + '</div>' +
          '<div class="mc-copy"><small>Your own music</small><strong>' + esc(a.name) + '</strong><p>Opens ' + esc(a.name) + '. Sign in with your own account.</p><em>↗ Open</em></div></div>';
      }
      return '<div class="screen page music-page">' + header() + title('Listen & unwind', 'Music') +
        '<div class="mc focusable" id="mcar" data-act="mcar">' + cards + '</div>' +
        '<div class="mbar" id="mbar">' + barHtml() + '</div>' +
        '<p class="tv-hint mu-hint"><span class="kbd">◀ ▶</span>Choose<span class="kbd">OK</span>Play or open' + (np.pl >= 0 ? '<span class="kbd">▼</span>Player' : '') + '<span class="kbd">BACK</span>Home, music keeps playing</p></div>';
    },

    player: function () {
      var ch = currentChannel();
      var line = epgLine(ch);
      return '<div class="screen player"><div class="player-stream"></div><div class="player-banner"><span class="mark">' + esc(ch.short || '') + '</span>' +
        '<span><strong>' + esc(ch.name) + '</strong><small>' + esc(line) + ' · OK pause · Up/Down or CH+/− change channel · Back guide</small></span></div></div>';
    },

    // Villa Guide: the Guest Guide as text. Left: its sections. Right: the section, scrolled with Right then Up / Down.
    guide: function () {
      var secs = C.guide, n = state.gsec || 0, sec = secs[n], i, b, h = '';
      var rail = '<div class="side rail">' + brand() + '<div class="side-title"><p class="kicker">At home</p><h1>Villa Guide</h1></div>' +
        '<div class="gs-rail" id="gs-rail">';
      for (i = 0; i < secs.length; i++)
        rail += '<div class="gs-item focusable' + (i === n ? ' active' : '') + '" id="gs-' + i + '" data-act="menu" data-arg="' + i + '">' + esc(secs[i].name) + '</div>';
      rail += '</div><div class="side-foot"><div class="back home-btn focusable" id="back" data-act="home"><span>←</span>Back to home</div></div></div>';
      for (i = 0; i < sec.blocks.length; i++) {
        b = sec.blocks[i];
        if (b[0] === 'p') h += '<p class="gd-p">' + guideText(b[1]) + '</p>';
        else if (b[0] === 'sub') h += '<p class="dn-section gd-sub">' + guideText(b[1]) + '</p>';
        else if (b[0] === 'sign') h += '<p class="gd-sign">' + guideText(b[1]) + '<span>The Étienne</span></p>';
        else if (b[0] === 'ul') { h += '<ul class="gd-ul">'; for (var j = 0; j < b[1].length; j++) h += '<li>' + guideText(b[1][j]) + '</li>'; h += '</ul>'; }
        else if (b[0] === 'pairs') { h += '<div class="gd-pairs">'; for (var k = 0; k < b[1].length; k++) h += '<div class="gd-pair"><strong>' + guideText(b[1][k][0]) + '</strong><span>' + guideText(b[1][k][1]) + '</span></div>'; h += '</div>'; }
      }
      var main = '<div class="tv-main"><div class="dn-top gd-top"><div class="dn-heading"><p class="kicker">Villa Guide</p><h2 class="dn-title">' + esc(sec.title) + '</h2></div></div>' +
        '<div class="dn-wrap"><div class="dn-body" id="menu-list" data-act="list"><div class="gd-col">' + h + '</div></div><p class="dn-more" id="dn-more"></p></div></div>';
      return '<div class="screen tvx tv-body dining guide">' + rail + main + '</div>';
    },
    // Dining & Experiences: the Menu Manager's menus, live. Left: the three menus. Right: the menu as a printed card.
    // The items are text only. When a menu is longer than the screen, Right moves into it and Up / Down scroll it.
    dining: function () {
      var menus = C.dining, m = findMenu(state.menu) || menus[0], i;
      state.menu = m.key;
      var rail = '<div class="side rail">' + brand() + '<div class="side-title"><p class="kicker">At your service</p><h1>Dining &amp; Experiences</h1></div>' +
        '<p class="side-label">Menus</p>';
      for (i = 0; i < menus.length; i++)
        rail += '<div class="cat focusable' + (menus[i].key === m.key ? ' active' : '') + '" id="menu-' + i + '" data-act="menu" data-arg="' + menus[i].key + '">' +
          '<span class="cat-copy"><strong>' + esc(menus[i].name) + '</strong><small>' + esc(menus[i].eyebrow) + '</small></span><span class="cat-arrow">›</span></div>';
      rail += '<div class="side-foot"><div class="back home-btn focusable" id="back" data-act="home"><span>←</span>Back to home</div></div></div>';
      var body;
      if (!state.menuItems) body = '<p class="dn-empty">' + (state.menuError ? 'The menu can’t be loaded right now. Scan the code to view it on your phone.' : 'Loading the menu…') + '</p>';
      else {
        var groups = menuSections(m);
        if (!groups.length) body = '<p class="dn-empty">This menu is being prepared. Please ask your Villa Host.</p>';
        else if (m.key === 'experiences') body = null;
        else body = '<div class="dn-col">' + menuColumn(groups) + '</div>';
      }
      var main = '<div class="tv-main"><div class="dn-top"><div class="dn-heading"><p class="kicker">' + esc(m.eyebrow) + '</p><h2 class="dn-title">' + esc(m.name) +
        '</h2><p class="dn-desc">' + esc(m.description) + '</p></div>' +
        // A menu with no qrLabel (the Mini Bar) shows no QR: it is a price list, nothing is ordered from it.
        (m.qrLabel ? '<div class="dn-qr"><img src="' + qr(m.url) + '" alt=""><p>' + esc(m.qrLabel) + '</p></div>' : '') + '</div>' +
        (body === null ? expCards(menuSections(m)) :
        '<div class="dn-wrap"><div class="dn-body" id="menu-list" data-act="list">' + body + '</div><p class="dn-more" id="dn-more"></p></div>') +
        '<p class="dn-tax">' + esc(C.menuTaxNote) + '</p></div>';
      return '<div class="screen tvx tv-body dining">' + rail + main + '</div>';
    },

    share: function () {
      return '<div class="screen page">' + header() + title('From your device', 'Share your screen') +
        '<div class="share"><div class="share-col"><span class="device">iOS</span><h2>iPhone &amp; iPad</h2><ol>' +
        '<li>Join the villa Wi-Fi.</li><li>Open <b>Control Centre</b>.</li><li>Tap <b>Screen Mirroring</b>.</li>' +
        '<li>Choose <b class="room-name">' + esc(C.roomName) + '</b>.</li><li>Enter the code shown on the TV, if asked.</li></ol></div>' +
        '<div class="share-col"><span class="device">A</span><h2>Android</h2><ol>' +
        '<li>Join the villa Wi-Fi.</li><li>Open <b>Cast</b>, <b>Smart View</b> or <b>Screen Share</b>.</li>' +
        '<li>Choose <b class="room-name">' + esc(C.roomName) + '</b>.</li><li>Accept on the TV, if asked.</li></ol></div></div>' +
        '<p class="hint">When you stop sharing, the TV comes back to this screen.</p></div>';
    }
  };

  // ---------- dining menus (live from ops.theetienne.com) ----------
  // The serif used on the phone menus at order.theetienne.com. If it can't load, Georgia is used.
  (function () {
    var l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css?family=Cormorant+Garamond:300,400,500,600,300i,400i,500i&display=swap';
    document.getElementsByTagName('head')[0].appendChild(l);
  })();
  function findMenu(key) { for (var i = 0; i < C.dining.length; i++) if (C.dining[i].key === key) return C.dining[i]; return null; }
  // The rows on one menu, the same rule as the phone: the menu's own items, and for The Cellar also the
  // mini bar's soft drinks ticked "show in Cellar".
  function menuItems(m) {
    var out = [], all = state.menuItems || [];
    for (var i = 0; i < all.length; i++) {
      var it = all[i];
      if (it.category === m.key || (m.key === 'wine' && it.category === 'minibar' && it.show_in_cellar === true)) out.push(it);
    }
    return out;
  }
  // Items grouped under the menu's sections, in order. An item with no section, or one that isn't on this
  // menu, goes under the first section, as on the phone. Empty sections are left out.
  function menuSections(m) {
    var items = menuItems(m), secs = m.sections, bucket = {}, i;
    for (i = 0; i < secs.length; i++) bucket[secs[i][0]] = [];
    for (i = 0; i < items.length; i++) (bucket[items[i].subcategory] || bucket[secs[0][0]]).push(items[i]);
    var out = [];
    for (i = 0; i < secs.length; i++) if (bucket[secs[i][0]].length) out.push([secs[i][1], bucket[secs[i][0]]]);
    return out;
  }
  // 1273 -> "฿1,273". Satang are shown only when a price has them.
  function baht(n) {
    var v = Math.round((parseFloat(n) || 0) * 100) / 100, whole = Math.floor(v), dec = Math.round((v - whole) * 100);
    return '฿' + String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (dec ? '.' + (dec < 10 ? '0' : '') + dec : '');
  }
  // Reads every active menu row in one request. Checked when Dining opens and every 2 minutes while it is open,
  // so a price change or a bottle running out in ops shows here too.
  function loadMenus() {
    var x = new XMLHttpRequest();
    x.open('GET', C.supabaseUrl + '/rest/v1/menu_items?select=id,name,description,unit,price,category,subcategory,in_stock,show_in_cellar,sort_order,image_url' +
      '&active=eq.true&order=sort_order.asc,name.asc');
    x.setRequestHeader('apikey', C.supabaseKey);
    x.setRequestHeader('Authorization', 'Bearer ' + C.supabaseKey);
    x.onload = function () {
      var rows = null;
      if (x.status === 200) { try { rows = JSON.parse(x.responseText); } catch (e) {} }
      if (rows && rows.length !== undefined) { state.menuItems = rows; state.menuError = false; }
      else if (!state.menuItems) state.menuError = true;
      redrawDining();
    };
    x.onerror = function () { if (!state.menuItems) { state.menuError = true; redrawDining(); } };
    x.send();
  }
  function redrawDining() {
    if (state.screen !== 'dining' || state.staff) return;
    var keep = focused && focused.id, sc = document.getElementById('menu-list'), top = sc ? sc.scrollTop : 0;
    render('dining', keep);
    sc = document.getElementById('menu-list'); if (sc && top) sc.scrollTop = top;
    moreCue();
  }
  setInterval(function () { if (state.screen === 'dining') loadMenus(); }, 2 * 60000);
  // One menu row: name, then the description (size and format), then the price. The middle column is never
  // left empty: with no description it shows the unit from the Menu Manager, such as "Per can".
  function rowDetail(it) {
    var d = (it.description || '').replace(/^\s+|\s+$/g, '');
    if (d) return d;
    var u = (it.unit || '').replace(/^\s+|\s+$/g, '');
    return u ? u.charAt(0).toUpperCase() + u.slice(1) : '';
  }
  function menuRow(it) {
    var out = it.in_stock === false;
    return '<div class="dn-item' + (out ? ' out' : '') + '"><strong>' + esc(it.name) + '</strong><small>' + esc(rowDetail(it)) + '</small>' +
      '<span class="dn-price">' + (out ? 'Unavailable' : baht(it.price)) + '</span></div>';
  }
  function menuColumn(groups) {
    var html = '', g, j;
    for (g = 0; g < groups.length; g++) {
      html += '<p class="dn-section">' + esc(groups[g][0]) + '</p>';
      for (j = 0; j < groups[g][1].length; j++) html += menuRow(groups[g][1][j]);
    }
    return html;
  }
  // Experiences as picture cards in a row, browsed with Left / Right. The photo is the item's image_url in the
  // Menu Manager; a path such as /img/x.jpg is served from ops.theetienne.com. With no photo the card shows its section.
  function expImage(u) { return !u ? '' : /^https?:/.test(u) ? u : 'https://ops.theetienne.com' + (u.charAt(0) === '/' ? '' : '/') + u; }
  // Photos in web/img are served from GitHub Pages alongside app.js.
  function photoUrl(p) { return !p ? '' : /^https?:/.test(p) ? p : C.assetBase + p; }
  // Picks a stock photo for one card that no earlier card has used (see experiencePhotos in config.js).
  function stockPhoto(it, label, used) {
    var list = C.experiencePhotos || [], secs = findMenu('experiences').sections, key = '', i;
    for (i = 0; i < secs.length; i++) if (secs[i][1] === label) key = secs[i][0];
    for (i = 0; i < list.length; i++) if (!used[i] && new RegExp(list[i].match, 'i').test(it.name)) { used[i] = 1; return photoUrl(list[i].file); }
    for (i = 0; i < list.length; i++) if (!used[i] && list[i].section === key) { used[i] = 1; return photoUrl(list[i].file); }
    for (i = 0; i < list.length; i++) if (!used[i]) { used[i] = 1; return photoUrl(list[i].file); }
    return '';
  }
  function expCards(groups) {
    var html = '', n = 0, used = {}, g, j;
    for (g = 0; g < groups.length; g++) for (j = 0; j < groups[g][1].length; j++) {
      var it = groups[g][1][j], out = it.in_stock === false, img = expImage(it.image_url) || stockPhoto(it, groups[g][0], used);
      html += '<div class="ex-card focusable' + (out ? ' out' : '') + '" id="ex-' + (n++) + '" data-act="exp">' +
        '<div class="ex-img"' + (img ? ' style="background-image:url(\'' + img.replace(/'/g, '%27') + '\')"' : '') + '>' + (img ? '' : '<span>' + esc(groups[g][0]) + '</span>') + '</div>' +
        '<div class="ex-copy"><p class="ex-eyebrow">' + esc(groups[g][0]) + '</p><strong>' + esc(it.name) + '</strong>' +
        (it.description ? '<small>' + esc(it.description) + '</small>' : '') +
        '<span class="ex-price">' + (out ? 'Unavailable' : baht(it.price)) + '</span></div></div>';
    }
    return '<div class="ex-wrap"><div class="ex-track" id="ex-track">' + html + '</div>' +
      (n > 3 ? '<p class="dn-more show ex-hint"><span class="kbd">◀ ▶</span>Browse experiences<span class="kbd">▲</span>Back to menus</p>' : '') + '</div>';
  }
  // Keeps the focused card in view. offsetLeft is used because the whole stage is scaled.
  function scrollCards(el) {
    var t = document.getElementById('ex-track');
    if (!t || el.parentNode !== t) return;
    var left = el.offsetLeft, right = left + el.offsetWidth;
    // The track is padded 24px on the left and 90px on the right, so a card lines up with the page margins.
    if (el.id === 'ex-0') t.scrollLeft = 0;
    else if (left - 24 < t.scrollLeft) t.scrollLeft = left - 24;
    else if (right + 90 > t.scrollLeft + t.clientWidth) t.scrollLeft = right + 90 - t.clientWidth;
  }
  // Down and Up move a long menu by most of a screen. Returns true when it scrolled.
  function scrollMenu(dir) {
    var list = document.getElementById('menu-list');
    if (!list) return false;
    var max = list.scrollHeight - list.clientHeight, step = Math.round(list.clientHeight * 0.7);
    if (dir === 'down' && list.scrollTop < max - 2) { list.scrollTop = Math.min(max, list.scrollTop + step); moreCue(); return true; }
    if (dir === 'up' && list.scrollTop > 0) { list.scrollTop = Math.max(0, list.scrollTop - step); moreCue(); return true; }
    return false;
  }
  // The cue under a long menu, and whether the menu can take the focus. A menu that fits can't be entered.
  function moreCue() {
    var list = document.getElementById('menu-list'), cue = document.getElementById('dn-more');
    if (!list || !cue) return;
    var long = list.scrollHeight > list.clientHeight + 2, below = list.scrollTop < list.scrollHeight - list.clientHeight - 2;
    list.className = 'dn-body' + (long ? ' focusable' : '') + (focused === list ? ' focused' : '');
    var inList = focused === list;
    cue.className = 'dn-more' + (long ? ' show' : '') + (below ? ' fade' : '');
    cue.innerHTML = !long ? '' : inList ? '<span class="kbd">▲ ▼</span>Scroll<span class="kbd">◀</span>Back to ' + (state.screen === 'guide' ? 'sections' : 'menus') :
      '<span class="kbd">▶</span>' + (state.screen === 'guide' ? 'Read more' : 'See the full menu');
  }

  // Guide text: escaped, with {phone} replaced by the villa's number.
  function guideText(t) { return esc(t).replace(/\{phone\}/g, esc(C.villaPhone)); }
  // The sidebar entry for the menu or guide section on screen.
  function railActive() {
    if (state.screen === 'guide') return document.getElementById('gs-' + (state.gsec || 0));
    for (var q = 0; q < C.dining.length; q++) if (C.dining[q].key === state.menu) return document.getElementById('menu-' + q);
    return null;
  }
  // Keeps the focused guide section inside the scrolling sidebar list.
  function scrollRail(el) {
    var r = document.getElementById('gs-rail');
    if (!r || el.parentNode !== r) return;
    var top = el.offsetTop, bottom = top + el.offsetHeight;
    if (top < r.scrollTop) r.scrollTop = top;
    else if (bottom > r.scrollTop + r.clientHeight) r.scrollTop = bottom - r.clientHeight;
  }

  function qrPage(p) {
    var cards = '';
    for (var i = 0; i < p.items.length; i++) {
      var it = p.items[i];
      cards += '<div class="card card-qr focusable" id="qr-' + i + '"><img src="' + qr(it.url) + '" alt=""><span><small>' + esc(it.eyebrow) + '</small><strong>' + esc(it.name) + '</strong><p>' + esc(it.description) + '</p></span></div>';
    }
    return '<div class="screen page">' + header() + title(p.kicker, p.title) +
      '<div class="cards' + (p.items.length === 1 ? ' cards-1' : '') + '">' + cards + '</div><p class="page-note">' + esc(p.note) + '</p></div>';
  }

  // ---------- rendering and focus ----------
  var focused = null;
  function render(screen, focusId, opts) {
    opts = opts || {};
    // Refresh guide whenever Live TV list is shown (not when only re-drawing after EPG arrives)
    if (screen === 'tv' && !opts.skipEpg) loadEpg(true);
    if (screen !== state.screen) document.getElementById('toast').className = '';
    stopHls();
    state.screen = screen;
    app.innerHTML = screens[screen]();
    if (screen === 'music') placeCarousel();
    if (state.staff) app.innerHTML += staffHtml();
    var el = focusId && document.getElementById(focusId);
    if (screen !== 'player') focus(el || first());
    if (state.staff && state.staff.ok) Platform.helperStatus(function (m) { var h = document.getElementById('helper-status'); if (h) h.innerHTML = esc(m); });
  }
  function scope() { return state.staff ? app.querySelector('.overlay') : app; }
  function first() {
    var s = scope(), pick = s.querySelector('.tile, .channel.selected, .card, .key, .cat');
    return pick || s.querySelector('.focusable');
  }
  function focus(el) {
    if (!el) return;
    if (focused) focused.className = focused.className.replace(/\s?focused/g, '');
    focused = el; el.className += ' focused';
    // Live TV: brighten the column you're in and dim the other one.
    var body = document.querySelector('.tv-body');
    if (body) {
      var act0 = el.getAttribute('data-act');
      body.setAttribute('data-col', act0 === 'cat' || act0 === 'menu' || act0 === 'home' ? 'cats' : 'channels');
    }
    // Live TV: a long channel list scrolls so the focused channel stays in view.
    if (/(^| )channel( |$)/.test(el.className) && el.parentNode && /(^| )channels( |$)/.test(el.parentNode.className)) {
      var cl = el.parentNode, top = el.offsetTop - cl.offsetTop, bottom = top + el.offsetHeight;
      if (top < cl.scrollTop + 20) cl.scrollTop = Math.max(0, top - 20);
      else if (bottom > cl.scrollTop + cl.clientHeight - 20) cl.scrollTop = bottom - cl.clientHeight + 20;
    }
    // Live TV: moving onto a channel updates "Now selected"; onto a category switches the list.
    if (state.screen === 'tv' && !state.staff) {
      var act = el.getAttribute('data-act');
      if (act === 'channel' && +el.getAttribute('data-arg') !== state.channel) { state.channel = +el.getAttribute('data-arg'); render('tv', el.id); }
      else if (act === 'cat' && el.getAttribute('data-arg') !== state.category) { state.category = el.getAttribute('data-arg'); state.channel = 0; render('tv', el.id); }
    }
    // Dining: moving onto a menu shows it; moving through the items keeps the focused one in view.
    if (state.screen === 'guide' && !state.staff && el.getAttribute('data-act') === 'menu') {
      if (+el.getAttribute('data-arg') !== (state.gsec || 0)) {
        var keepTop = document.getElementById('gs-rail').scrollTop;
        state.gsec = +el.getAttribute('data-arg'); render('guide', el.id);
        document.getElementById('gs-rail').scrollTop = keepTop; scrollRail(focused); return;
      }
      scrollRail(el);
    }
    if ((state.screen === 'dining' || state.screen === 'guide') && !state.staff) {
      if (state.screen === 'dining' && el.getAttribute('data-act') === 'menu' && el.getAttribute('data-arg') !== state.menu) { state.menu = el.getAttribute('data-arg'); render('dining', el.id); return; }
      if (el.getAttribute('data-act') === 'exp') scrollCards(el);
      moreCue();
    }
  }
  function centre(r) { return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function move(dir) {
    if (!focused) { focus(first()); return; }
    // Live TV channel list: stay on first/last row; only Left leaves the list (to categories).
    if (state.screen === 'tv' && !state.staff && focused.getAttribute('data-act') === 'channel') {
      var idx = +focused.getAttribute('data-arg');
      if (dir === 'down') {
        var nch = document.getElementById('ch-' + (idx + 1));
        if (nch) focus(nch); // else stay on last channel
        return true;
      }
      if (dir === 'up') {
        var pch = document.getElementById('ch-' + (idx - 1));
        if (pch) focus(pch); // else stay on first channel
        return true;
      }
      if (dir === 'left') {
        var cats = document.querySelectorAll('.cat.focusable');
        for (var ci = 0; ci < cats.length; ci++) {
          if (/(^| )active( |$)/.test(cats[ci].className)) { focus(cats[ci]); return true; }
        }
        if (cats[0]) focus(cats[0]);
        return true;
      }
      if (dir === 'right') return true;
    }
    if (dir === 'right' && focused.getAttribute('data-act') === 'cat') { var c0 = document.getElementById('ch-0'); if (c0) { focus(c0); return true; } }
    // Dining: Right from a menu goes into a long menu; inside it Up / Down scroll and Left goes back to the menu.
    if ((state.screen === 'dining' || state.screen === 'guide') && !state.staff) {
      var lst = document.getElementById('menu-list');
      if (focused === lst) {
        if (dir === 'up' || dir === 'down') { scrollMenu(dir); return true; }
        if (dir === 'left') focus(railActive());
        return true;
      }
      // Sidebar: Left from any menu or section jumps to Back to home, as does Down from the last one.
      // Up from Back to home returns to the menu or section on screen.
      var bk = document.getElementById('back');
      if (bk && focused.getAttribute('data-act') === 'menu') {
        var nextId = state.screen === 'guide' ? 'gs-' + (+focused.id.slice(3) + 1) : 'menu-' + (+focused.id.slice(5) + 1);
        if (dir === 'left' || (dir === 'down' && !document.getElementById(nextId))) { focus(bk); return true; }
      }
      if (bk && focused === bk && dir === 'up') { focus(railActive()); return true; }
      if (dir === 'right' && focused.getAttribute('data-act') === 'menu') {
        var ex0 = document.getElementById('ex-0');
        if (ex0) focus(ex0); else if (lst && /focusable/.test(lst.className)) focus(lst);
        return true;
      }
      if (focused.getAttribute('data-act') === 'exp') {
        if (dir === 'up') { focus(railActive()); return true; }
        if (dir === 'down') return true;
        if (dir === 'left' && focused.id === 'ex-0') { focus(railActive()); return true; }
        if (dir === 'right' || dir === 'left') { var nx = document.getElementById('ex-' + (+focused.id.slice(3) + (dir === 'right' ? 1 : -1))); if (nx) focus(nx); return true; }
      }
    }
    // Music: Left / Right turn the carousel, Down goes to the player bar, Up comes back.
    if (state.screen === 'music' && !state.staff) {
      if (focused.id === 'mcar') {
        if (dir === 'left' || dir === 'right') { var mn = musicCount(); state.msel = ((state.msel || 0) + (dir === 'right' ? 1 : -1) + mn) % mn; placeCarousel(); updateBar(); return true; }
        if (dir === 'down') { var tg = document.getElementById('np-toggle'); if (tg) focus(tg); return true; }
        if (dir === 'up') { focus(document.getElementById('back')); return true; }
      } else if (focused.getAttribute('data-act') === 'mp') {
        if (dir === 'up') { focus(document.getElementById('mcar')); return true; }
        if (dir === 'down') return true;
      } else if (focused.id === 'back' && dir === 'down') { focus(document.getElementById('mcar')); return true; }
    }
    var from = focused.getBoundingClientRect(), a = centre(from);
    var els = scope().querySelectorAll('.focusable'), best = null, bestScore = Infinity;
    for (var i = 0; i < els.length; i++) {
      var el = els[i]; if (el === focused) continue;
      var r = el.getBoundingClientRect(), b = centre(r), dx = b.x - a.x, dy = b.y - a.y, main, side;
      if (dir === 'left') { if (r.right > from.left + 2) continue; main = -dx; side = Math.abs(dy); }
      else if (dir === 'right') { if (r.left < from.right - 2) continue; main = dx; side = Math.abs(dy); }
      else if (dir === 'up') { if (r.bottom > from.top + 2) continue; main = -dy; side = Math.abs(dx); }
      else { if (r.top < from.bottom - 2) continue; main = dy; side = Math.abs(dx); }
      var score = main + side * 2.5;
      if (score < bestScore) { bestScore = score; best = el; }
    }
    if (best) focus(best);
    return !!best;
  }

  // ---------- villa music: own tracks from the private bucket, through tv-music ----------
  // One audio element for the whole app, so music carries on while guests browse other pages.
  // It pauses when Live TV or another app opens. Order is shuffled each time a playlist starts.
  var audio = new Audio(), music = { lists: null, error: false, loading: false, at: 0 }, np = { pl: -1, order: [], pos: 0, fails: 0 };
  audio.preload = 'auto';
  function tracksOf(i) { var m = C.music[i]; return (music.lists && m && music.lists[m.folder]) || []; }
  function ownApps() { var r = [], i; for (i = 0; i < C.ownMusic.length; i++) { var x = findApp(C.ownMusic[i]); if (x) r.push(x); } return r; }
  function musicCount() { return C.music.length + ownApps().length; }
  // Carousel: each card gets a position class from its distance to the selected one, wrapping round.
  function placeCarousel() {
    var n = musicCount(), half = Math.floor(n / 2), sel = state.msel || 0, i, el, off;
    for (i = 0; i < n; i++) {
      el = document.getElementById('mc-' + i); if (!el) continue;
      off = ((i - sel) % n + n + half) % n - half;
      if (Math.abs(off) > 2) off = off < 0 ? -3 : 3;
      el.className = el.className.replace(/ p-?m?\d/g, '') + ' p' + (off < 0 ? 'm' : '') + Math.abs(off);
    }
  }
  // Player bar: only once a playlist is playing. The track, the playlist, then Previous, Play / pause and Next.
  function barHtml() {
    if (np.pl < 0) return '';
    var t = tracksOf(np.pl)[np.order[np.pos]] || {};
    return '<div class="mbar-now"><p class="np-label">' + (audio.paused ? 'Paused' : 'Now playing') + ' · ' + esc(C.music[np.pl].name) + '</p>' +
      '<h2>' + esc(t.title || '') + '</h2><p class="np-count">Track ' + (np.pos + 1) + ' of ' + np.order.length + '</p></div>' +
      '<div class="np-controls">' +
      '<div class="np-btn focusable" id="np-prev" data-act="mp" data-arg="prev">&#9664;&#9664;</div>' +
      '<div class="np-btn np-main focusable" id="np-toggle" data-act="mp" data-arg="toggle">' + (audio.paused ? '&#9654;' : '&#10073;&#10073;') + '</div>' +
      '<div class="np-btn focusable" id="np-next" data-act="mp" data-arg="next">&#9654;&#9654;</div></div>';
  }
  function updateBar() { var b = document.getElementById('mbar'); if (b && (!focused || focused.id === 'mcar')) b.innerHTML = barHtml(); }
  // Starts a playlist if it has tracks, otherwise says why not. Returns true when it started.
  function tryStart(i) {
    if (!music.lists) { toast(music.error ? 'Music is unavailable just now.' : 'One moment, the music is loading.'); loadMusic(true); return false; }
    if (!tracksOf(i).length) { toast(C.music[i].name + ' is coming soon.'); return false; }
    startPlaylist(i); return true;
  }
  function loadMusic(force) {
    // Signed links last 12 hours; refresh after 6 so a link never runs out mid-stay.
    if (music.loading || (!force && music.lists && new Date().getTime() - music.at < 6 * 3600000)) return;
    music.loading = true;
    var x = new XMLHttpRequest();
    x.open('GET', C.supabaseUrl + '/functions/v1/tv-music');
    x.setRequestHeader('apikey', C.supabaseKey);
    x.setRequestHeader('Authorization', 'Bearer ' + C.supabaseKey);
    x.timeout = 15000;
    function done(ok, lists) {
      music.loading = false;
      if (ok) { music.lists = lists; music.error = false; music.at = new Date().getTime(); } else music.error = true;
      if (state.screen === 'music' && !state.staff) render('music', focused && focused.id);
    }
    x.onload = function () { var r = null; try { r = JSON.parse(x.responseText); } catch (e) {} done(x.status === 200 && r && r.playlists, r && r.playlists); };
    x.onerror = function () { done(false); };
    x.ontimeout = function () { done(false); };
    x.send();
  }
  function shuffled(n) { var a = [], i, j, t; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function startPlaylist(i) { np.pl = i; np.order = shuffled(tracksOf(i).length); np.pos = 0; np.fails = 0; playCurrent(); }
  function playCurrent() {
    var t = tracksOf(np.pl)[np.order[np.pos]];
    if (!t) return;
    audio.src = t.url;
    var p = audio.play(); if (p && p['catch']) p['catch'](function () {});
    showNowPlaying();
  }
  function skip(step) { var n = np.order.length; if (!n) return; np.pos = (np.pos + step + n) % n; playCurrent(); }
  function showNowPlaying() {
    if (state.screen === 'music' && !state.staff) render('music', (focused && document.getElementById(focused.id) ? focused.id : null) || 'mcar');
  }
  audio.addEventListener('ended', function () { np.fails = 0; skip(1); });
  audio.addEventListener('play', showNowPlaying);
  audio.addEventListener('pause', showNowPlaying);
  audio.addEventListener('playing', function () { np.fails = 0; });
  audio.addEventListener('error', function () {
    // A track that will not play is skipped; if a whole playlist fails, stop and fetch fresh links.
    np.fails++;
    if (np.fails >= np.order.length) { audio.pause(); toast('Music is unavailable just now.'); loadMusic(true); return; }
    skip(1);
  });

  // ---------- actions ----------
  function findApp(key) { for (var i = 0; i < C.apps.length; i++) if (C.apps[i].key === key) return C.apps[i]; return null; }
  // "Opening Netflix" with a spinner while the TV starts the app, which can take several seconds. It clears
  // when the app takes over the screen, when the app fails to open, or after 25 seconds at the most.
  var openingTimer;
  function showOpening(name) {
    var o = document.getElementById('opening');
    if (!o) { o = document.createElement('div'); o.id = 'opening'; document.getElementById('stage').appendChild(o); }
    o.innerHTML = '<div class="op-box"><span class="op-spin"></span><p class="np-label">One moment</p><h2>Opening ' + esc(name) + '</h2></div>';
    o.className = 'show';
    clearTimeout(openingTimer); openingTimer = setTimeout(hideOpening, 25000);
  }
  function hideOpening() { clearTimeout(openingTimer); var o = document.getElementById('opening'); if (o) o.className = ''; }
  function openApp(a) {
    if (!a) return;
    audio.pause();
    showOpening(a.name);
    // Coming back from the app (Back or Home in it) returns to the page it was opened from.
    state.returnTo = state.screen; state.returnFocus = focused && focused.id;
    // Kept on the TV too: a big app like Netflix can make the TV close this page, which then starts afresh.
    try { localStorage.setItem('etienne_return', JSON.stringify({ to: state.returnTo, f: state.returnFocus, at: new Date().getTime() })); } catch (e) {}
    Platform.launchApp(a, function (ok, why) {
      if (ok) return;
      hideOpening();
      state.returnTo = null; try { localStorage.removeItem('etienne_return'); } catch (e) {}
      toast(/not found/i.test(why || '') ? a.name + ' is not available on this TV.' : a.name + ' couldn’t open (' + (why || 'unknown') + ')');
    });
  }
  function activate(el) {
    if (!el) return;
    var act = el.getAttribute('data-act'), arg = el.getAttribute('data-arg');
    if (act === 'go') { state.channel = 0; if (arg === 'dining') { state.menu = null; render('dining', 'menu-0'); loadMenus(); } else if (arg === 'guide') { state.gsec = 0; render('guide', 'gs-0'); } else if (arg === 'music') { state.msel = np.pl >= 0 ? np.pl : (state.msel || 0); render('music', 'mcar'); loadMusic(false); } else render(arg); }
    else if (act === 'home') render('home', 'tile-' + indexOfTile(state.screen));
    else if (act === 'cat') render('tv', 'ch-0');
    else if (act === 'channel' || act === 'watch') {
      var ch = currentChannel();
      if (ch && ch.streams) openPlayer();
      else Platform.watchLiveTv(ch, function (ok) { if (!ok) toast(ch.name + ' is coming soon.'); });
    }
    else if (act === 'app') openApp(C.apps[+arg]);
    else if (act === 'spotify') openApp(findApp('spotify'));
    else if (act === 'mcar') {
      var pi = state.msel || 0;
      if (pi >= C.music.length) { openApp(ownApps()[pi - C.music.length]); return; }
      if (np.pl !== pi) { if (tryStart(pi)) render('music', 'mcar'); }
      else if (audio.paused) audio.play(); else audio.pause();
    }
    else if (act === 'mp') {
      if (np.pl < 0) return;
      if (arg === 'toggle') { if (audio.paused) audio.play(); else audio.pause(); }
      else skip(arg === 'next' ? 1 : -1);
    }
    else if (act === 'menu') { var l = document.getElementById('ex-0') || document.getElementById('menu-list'); if (l && (l.id === 'ex-0' || /focusable/.test(l.className))) focus(l); }
    else if (act === 'pin') pinKey(arg);
    else if (act === 'staff') staffAction(arg);
  }
  var bannerTimer;
  function openPlayer() {
    audio.pause(); // Live TV has its own sound
    render('player');
    playInto(document.querySelector('.player-stream'), currentChannel(), false);
    var b = document.querySelector('.player-banner');
    clearTimeout(bannerTimer); bannerTimer = setTimeout(function () { if (b) b.className += ' hide'; }, 5000);
  }
  // Pause / resume the live video (no true rewind on most free streams).
  function toggleLivePause() {
    var v = document.querySelector('.player-stream video');
    if (!v) { toast('Pause is not available on this stream.'); return; }
    try {
      if (v.paused) {
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
        toast('Playing');
      } else {
        v.pause();
        toast('Paused');
      }
    } catch (e) { toast('Pause is not available on this stream.'); }
    var b = document.querySelector('.player-banner');
    if (b) { b.className = b.className.replace(/\s?hide/g, ''); clearTimeout(bannerTimer); bannerTimer = setTimeout(function () { if (b) b.className += ' hide'; }, 4000); }
  }
  // Up / Down in full screen: next or previous channel that has a stream, across all categories.
  function zap(step) {
    var cats = channels(), flat = [], k, i;
    for (k in cats) if (cats.hasOwnProperty(k)) for (i = 0; i < cats[k].list.length; i++) if (cats[k].list[i].streams) flat.push([k, i]);
    if (!flat.length) return;
    for (i = 0; i < flat.length; i++) if (flat[i][0] === state.category && flat[i][1] === state.channel) break;
    if (i >= flat.length) i = 0;
    var n = flat[(i + step + flat.length) % flat.length];
    state.category = n[0]; state.channel = n[1];
    var ch = cats[state.category].list[state.channel];
    if (ch) toast(ch.name);
    openPlayer();
  }
  function indexOfTile(screen) { for (var i = 0; i < C.homeTiles.length; i++) if (C.homeTiles[i].screen === screen) return i; return 0; }
  function back() {
    if (state.staff) { state.staff = null; render(state.screen); return; }
    if (state.screen === 'player') { render('tv', 'ch-' + state.channel); return; }
    if (state.screen !== 'home') activate(document.getElementById('back'));
    else openStaff(true);
  }

  // ---------- staff menu: Red button, or Up five times on the home screen ----------
  function openStaff(exiting) { state.staff = { pin: '', exiting: !!exiting }; render(state.screen); }
  // Leaving the villa screen needs the staff PIN: Back on the home screen opens it (see back()).
  var allowExit = false, lastBackKey = 0;
  function staffHtml() {
    var s = state.staff, html = '<div class="overlay"><div class="panel' + (s.apps ? ' wide' : '') + '">';
    if (!s.ok) {
      html += '<p class="kicker">Staff only</p><h2>' + (s.exiting ? 'Enter PIN to exit' : 'Enter PIN') + '</h2><div class="pin">' + new Array(s.pin.length + 1).join('•') + '</div><div class="keypad">';
      var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Clear', '0', 'OK'];
      for (var i = 0; i < keys.length; i++) html += '<div class="key focusable" id="key-' + keys[i] + '" data-act="pin" data-arg="' + keys[i] + '">' + keys[i] + '</div>';
      html += '</div>';
    } else {
      html += '<p class="kicker">Staff only</p><h2>Villa TV</h2><p class="muted">Platform: ' + Platform.kind + ' · Helper: <span id="helper-status">checking</span></p>';
      if (s.apps) {
        var all = s.apps.split('\n'), per = 44, pages = Math.max(1, Math.ceil(all.length / per)), pg = s.page || 0;
        html += '<p class="muted">Installed apps · page ' + (pg + 1) + ' of ' + pages + '</p><div class="app-list">' +
          esc(all.slice(pg * per, pg * per + per).join('\n')).replace(/\n/g, '<br>') + '</div>';
      }
      if (Platform.canLock()) {
        html += '<div class="button focusable" id="st-reset" data-act="staff" data-arg="reset">Reset for next guest <span>→</span></div>' +
          '<div class="button focusable" id="st-settings" data-act="staff" data-arg="settings">Open TV settings <span>→</span></div>';
      } else {
        html += '<p class="muted">Settings lock and guest reset only work on the Sony (Google TV) version.</p>';
      }
      if (Platform.kind === 'tizenbrew') html += '<div class="button focusable" id="st-apps" data-act="staff" data-arg="apps">' + (s.apps ? 'Next page of apps' : 'Show installed apps') + ' <span>→</span></div>';
      html += '<div class="button focusable" id="st-exit" data-act="staff" data-arg="exit">Exit to the TV menu <span>→</span></div>';
      html += '<div class="button focusable" id="st-close" data-act="staff" data-arg="close">Close <span>→</span></div>';
    }
    return html + '</div></div>';
  }
  function pinKey(k) {
    var s = state.staff;
    if (k === 'Clear') s.pin = '';
    else if (k === 'OK') { if (s.pin === String(C.staffPin)) s.ok = true; else { s.pin = ''; toast('Wrong PIN'); } }
    else if (s.pin.length < 8) {
      s.pin += k;
      // The full PIN unlocks straight away, no need to press OK.
      if (s.pin === String(C.staffPin)) s.ok = true;
    }
    render(state.screen, s.ok ? null : 'key-' + k);
  }
  function staffAction(a) {
    if (a === 'close') { state.staff = null; render(state.screen); }
    else if (a === 'exit') { allowExit = true; Platform.exitApp(); try { history.back(); } catch (e) {} }
    else if (a === 'reset') toast(Platform.resetForNextGuest());
    else if (a === 'settings') Platform.openSettings();
    else if (a === 'apps') {
      if (state.staff.apps) {
        var total = Math.ceil(state.staff.apps.split('\n').length / 44);
        state.staff.page = ((state.staff.page || 0) + 1) % total; render(state.screen, 'st-apps'); return;
      }
      Platform.listApps(function (list, msg) { state.staff.apps = list ? list.join('\n') : ('Could not list apps: ' + msg); state.staff.page = 0; render(state.screen, 'st-apps'); });
    }
  }

  // ---------- remote ----------
  // Catch Back before anything else on the page (or TizenBrew) can act on it.
  window.addEventListener('keydown', function (e) {
    if (Platform.keys.back.indexOf(e.keyCode) !== -1) lastBackKey = new Date().getTime();
    if (Platform.keys.back.indexOf(e.keyCode) !== -1) e.preventDefault();
  }, true);
  document.addEventListener('keydown', function (e) {
    var k = e.keyCode, K = Platform.keys;
    if (k === 403) { openStaff(); e.preventDefault(); return; }
    // Play / pause remote: live TV when watching, otherwise villa music.
    if (k === 10252 || k === 179) {
      if (state.screen === 'player' && !state.staff) { toggleLivePause(); e.preventDefault(); return; }
      if (np.pl >= 0) { if (audio.paused) audio.play(); else audio.pause(); }
      e.preventDefault(); return;
    }
    // Number buttons on the remote type straight into the PIN box.
    if (state.staff && !state.staff.ok && ((k >= 48 && k <= 57) || (k >= 96 && k <= 105))) {
      pinKey(String(k >= 96 ? k - 96 : k - 48)); e.preventDefault(); return;
    }
    if (k === K.up && state.screen === 'home' && !state.staff) {
      if (!move('up')) { state.upCount++; if (state.upCount >= 5) { state.upCount = 0; openStaff(); } }
      e.preventDefault(); return;
    }
    state.upCount = 0;
    if (state.screen === 'player' && !state.staff) {
      // Channel change: arrows, CH+/− (427/428 after Samsung registerKey), PageUp/Down, Left/Right
      if (k === K.up || k === K.left || k === 427 || k === 33 || k === 101 || k === 104 || k === 166) { zap(-1); }
      else if (k === K.down || k === K.right || k === 428 || k === 34 || k === 102 || k === 105 || k === 167) { zap(1); }
      else if (K.back.indexOf(k) !== -1) back();
      else if (k === K.enter || k === 10252 || k === 179 || k === 415 || k === 19) { toggleLivePause(); }
      else return;
      e.preventDefault(); return;
    }
    if (k === K.left) move('left');
    else if (k === K.right) move('right');
    else if (k === K.up) move('up');
    else if (k === K.down) move('down');
    else if (k === K.enter) activate(focused);
    else if (K.back.indexOf(k) !== -1) back();
    else return;
    e.preventDefault();
  });
  app.addEventListener('click', function (e) {
    var el = e.target;
    while (el && el !== app && !/\bfocusable\b/.test(el.className || '')) el = el.parentNode;
    if (el && el !== app) { focus(el); activate(el); }
  });

  // ---------- clock and weather ----------
  setInterval(function () {
    var els = document.querySelectorAll('.js-clock');
    for (var i = 0; i < els.length; i++) els[i].innerHTML = clock();
    var d = document.querySelector('.js-date'); if (d) d.innerHTML = longDate() + ' · ' + clock();
  }, 15000);
  // Current guest's surname from ops.theetienne.com. Checked at start, every 5 minutes and
  // whenever the TV comes back to this screen. If it can't be reached, the last answer stays.
  function loadGuest() {
    var x = new XMLHttpRequest();
    x.open('POST', C.supabaseUrl + '/rest/v1/rpc/get_tv_greeting');
    x.setRequestHeader('apikey', C.supabaseKey);
    x.setRequestHeader('Authorization', 'Bearer ' + C.supabaseKey);
    x.setRequestHeader('Content-Type', 'application/json');
    x.onload = function () {
      if (x.status !== 200) return;
      var s = null;
      try { s = JSON.parse(x.responseText); } catch (e) { return; }
      s = (typeof s === 'string' && s) ? s : null;
      if (s !== state.surname) {
        state.surname = s;
        if (state.screen === 'home' && !state.staff) render('home', focused && focused.id);
      }
    };
    x.send('{}');
  }

  function loadWeather() {
    var x = new XMLHttpRequest();
    x.open('GET', 'https://api.open-meteo.com/v1/forecast?latitude=' + C.weather.lat + '&longitude=' + C.weather.lon + '&current=temperature_2m,weather_code&timezone=Asia%2FBangkok');
    x.onload = function () {
      try { var c = JSON.parse(x.responseText).current; state.weather = { temp: Math.round(c.temperature_2m), code: c.weather_code }; if (state.screen === 'home' && !state.staff) render('home', focused && focused.id); } catch (e) {}
    };
    x.send();
  }

  // Coming back from an app opened on Music or Streaming returns to that page; anything else (mirroring,
  // live TV, the TV being switched on) starts on the home screen. The page is remembered on the TV as well,
  // because the TV sometimes closes this page while a big app such as Netflix runs, and it then starts afresh.
  function takeReturn() {
    var r = state.returnTo ? { to: state.returnTo, f: state.returnFocus } : null;
    if (!r) { try { r = JSON.parse(localStorage.getItem('etienne_return') || 'null'); if (r && new Date().getTime() - r.at > 4 * 3600000) r = null; } catch (e) { r = null; } }
    state.returnTo = state.returnFocus = null;
    try { localStorage.removeItem('etienne_return'); } catch (e) {}
    return r && (r.to === 'music' || r.to === 'streaming') ? r : null;
  }
  function showStart() {
    var r = takeReturn();
    if (!r) { render('home'); return; }
    if (r.to === 'music') { render('music', r.f || 'mcar'); loadMusic(false); } else render('streaming', r.f);
  }
  // TV sleep / app background: drop the stream so we do not resume a stale buffer
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      hideOpening();
      stopLivePlayback();
      return;
    }
    onAppResume('visibility');
  });
  // Some TVs fire pageshow/focus instead of visibilitychange after power on
  window.addEventListener('pageshow', function () { onAppResume('pageshow'); });
  window.addEventListener('focus', function () { onAppResume('focus'); });
  function onAppResume(why) {
    if (document.hidden || state.staff) return;
    // Avoid tight loops if several events fire at once
    var now = new Date().getTime();
    if (onAppResume._at && now - onAppResume._at < 1500) return;
    onAppResume._at = now;
    loadGuest();
    loadEpg(true);
    if (state.screen === 'player') {
      // Restart from the live edge
      openPlayer();
    } else if (state.screen === 'tv') {
      // Stay on the guide; redraw with fresh Now/Next
      render('tv', focused && focused.id);
    } else if (why === 'visibility') {
      // Returning from an external app (Netflix etc.): home, or music/streaming if marked
      showStart();
    }
  }

  Platform.registerKeys();
  fit();
  showStart();
  loadWeather();
  setInterval(loadWeather, 30 * 60000);
  loadGuest();
  setInterval(loadGuest, 5 * 60000);
})();
