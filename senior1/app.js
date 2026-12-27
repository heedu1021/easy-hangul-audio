(function(){
  var audio = new Audio();
  audio.preload = 'none';
  audio.setAttribute('aria-hidden', 'true');
  audio.style.display = 'none';
  document.body.appendChild(audio);
  var cards = Array.prototype.slice.call(document.querySelectorAll('.card'));
  var current = null;
  var speed = 1.0;
  var queue = null;
  try { var sv = parseFloat(localStorage.getItem('senior1-speed')); if (sv === 0.75 || sv === 0.85 || sv === 1.0) speed = sv; } catch(e){}

  function icon(playing){
    return playing
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.5" height="14" rx="1"/><rect x="13.5" y="5" width="4.5" height="14" rx="1"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
  }
  function speedText(){ return (speed === 1.0 ? '1.0' : String(speed)) + '×'; }
  function setBtn(card, state){
    var b = card.querySelector('.play');
    var label = state === 'playing' ? 'Pause' : (state === 'paused' ? 'Resume' : 'Play');
    b.innerHTML = icon(state === 'playing') + '<span>' + label + ' <small style="font-weight:700;opacity:.9">' + speedText() + '</small></span>';
    b.setAttribute('aria-label', label + ' track ' + card.dataset.no + ' at ' + speedText());
    card.classList.toggle('playing', state === 'playing');
    if (state === 'idle') { var b2 = card.querySelector('.bar i'); if (b2) b2.style.width = '0%'; }
  }
  function refreshLabels(){
    cards.forEach(function(c){
      var b = c.querySelector('.play');
      if (c !== current || audio.paused) {
        if (c === current && audio.currentTime > 0 && audio.paused) setBtn(c, 'paused'); else setBtn(c, 'idle');
      }
      b.setAttribute('aria-label', 'Play track ' + c.dataset.no + ' at ' + speedText());
    });
  }
  function setSpeed(v){
    speed = v;
    try { localStorage.setItem('senior1-speed', String(v)); } catch(e){}
    document.querySelectorAll('.speedbar button').forEach(function(b){
      var on = parseFloat(b.dataset.speed) === v;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    audio.playbackRate = speed;
    refreshLabels();
  }
  function playCard(card, fromQueue){
    if (!fromQueue) queue = null;
    if (current === card && !audio.paused) { audio.pause(); setBtn(card, 'paused'); queue = null; return; }
    if (current === card && audio.paused && audio.currentTime > 0 && !audio.ended) {
      audio.playbackRate = speed;
      var pr = audio.play(); if (pr && pr.catch) pr.catch(function(){});
      setBtn(card, 'playing'); return;
    }
    if (current && current !== card) setBtn(current, 'idle');
    current = card;
    audio.src = card.dataset.src;
    audio.playbackRate = speed;
    var p = audio.play(); if (p && p.catch) p.catch(function(){ setBtn(card, 'idle'); });
    setBtn(card, 'playing');
  }
  audio.addEventListener('timeupdate', function(){
    if (!current || !audio.duration) return;
    var bar = current.querySelector('.bar i');
    if (bar) bar.style.width = Math.min(100, (audio.currentTime / audio.duration) * 100) + '%';
  });
  audio.addEventListener('ended', function(){
    var c = current;
    if (c) setBtn(c, 'idle');
    if (queue && queue.length) { var n = queue.shift(); playCard(n, true); } else { queue = null; }
  });

  cards.forEach(function(card){
    card.querySelector('.play').addEventListener('click', function(){ playCard(card, false); });
  });
  document.querySelectorAll('.speedbar button').forEach(function(b){
    b.addEventListener('click', function(){ setSpeed(parseFloat(b.dataset.speed)); });
  });
  document.querySelectorAll('.play-all').forEach(function(btn){
    btn.addEventListener('click', function(){
      var sec = document.getElementById(btn.dataset.target);
      var list = Array.prototype.slice.call(sec.querySelectorAll('.card'));
      if (current && list.indexOf(current) !== -1 && !audio.paused) { audio.pause(); setBtn(current, 'paused'); queue = null; return; }
      var start = 0;
      var idx = list.indexOf(current);
      if (idx !== -1) {
        if (audio.paused && audio.currentTime > 0 && !audio.ended) { queue = list.slice(idx + 1); playCard(current, true); return; }
        if (idx < list.length - 1) start = idx + 1;
      }
      queue = list.slice(start + 1);
      playCard(list[start], true);
    });
  });

  setSpeed(speed);

  var links = Array.prototype.slice.call(document.querySelectorAll('nav.tabs a'));
  var secs = links.map(function(a){ return document.querySelector(a.getAttribute('href')); });
  function onScroll(){
    var y = window.scrollY + 220;
    var active = 0;
    secs.forEach(function(s, i){ if (s && s.offsetTop <= y) active = i; });
    links.forEach(function(a, i){ a.classList.toggle('active', i === active); });
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
  window.addEventListener('hashchange', function(){
    var el = document.querySelector(location.hash);
    if (el) el.scrollIntoView();
    onScroll();
  });
})();
