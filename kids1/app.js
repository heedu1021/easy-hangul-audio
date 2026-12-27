(function(){
  var audio = new Audio();
  audio.preload = 'none';
  audio.setAttribute('aria-hidden', 'true');
  audio.style.display = 'none';
  document.body.appendChild(audio);
  var cards = Array.prototype.slice.call(document.querySelectorAll('.card'));
  var current = null;
  var slow = false;
  var queue = null;
  try { slow = localStorage.getItem('ehk1-slow') === '1'; } catch(e){}

  function icon(playing){
    return playing
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
  }
  function setBtn(card, state){
    var b = card.querySelector('.play');
    var label = state === 'playing' ? 'Pause' : (state === 'paused' ? 'Resume' : 'Play');
    b.innerHTML = icon(state === 'playing') + '<span>' + label + '</span>';
    b.setAttribute('aria-label', label + ' track ' + card.dataset.no);
    card.classList.toggle('playing', state === 'playing');
    if (state !== 'playing') { var b2 = card.querySelector('.bar i'); if (b2) b2.style.width = (state === 'idle' ? '0%' : b2.style.width); }
    if (state === 'playing') { var b3 = card.querySelector('.bar i'); if (b3 && audio.currentTime === 0) b3.style.width = '0%'; }
  }
  function setSlow(on){
    slow = on;
    try { localStorage.setItem('ehk1-slow', on ? '1' : '0'); } catch(e){}
    document.querySelectorAll('.slow').forEach(function(b){ b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    audio.playbackRate = on ? 0.75 : 1;
  }
  function playCard(card, fromQueue){
    if (!fromQueue) queue = null;
    if (current === card && !audio.paused) {
      audio.pause();
      setBtn(card, 'paused');
      queue = null;
      return;
    }
    if (current === card && audio.paused && audio.currentTime > 0) {
      audio.playbackRate = slow ? 0.75 : 1;
      var pr = audio.play();
      if (pr && pr.catch) pr.catch(function(){});
      setBtn(card, 'playing');
      return;
    }
    if (current && current !== card) setBtn(current, 'idle');
    current = card;
    audio.src = card.dataset.src;
    audio.playbackRate = slow ? 0.75 : 1;
    var p = audio.play();
    if (p && p.catch) p.catch(function(){ setBtn(card, 'idle'); });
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
    if (queue && queue.length) {
      var n = queue.shift();
      playCard(n, true);
    } else {
      queue = null;
    }
  });

  cards.forEach(function(card){
    card.querySelector('.play').addEventListener('click', function(){ playCard(card, false); });
    card.querySelector('.slow').addEventListener('click', function(){ setSlow(!slow); });
  });
  document.querySelectorAll('.play-all').forEach(function(btn){
    btn.addEventListener('click', function(){
      var sec = document.getElementById(btn.dataset.target);
      var list = Array.prototype.slice.call(sec.querySelectorAll('.card'));
      if (current && list.indexOf(current) !== -1 && !audio.paused) {
        audio.pause(); setBtn(current, 'paused'); queue = null; return;
      }
      var start = 0;
      var idx = list.indexOf(current);
      if (idx !== -1) {
        if (audio.paused && audio.currentTime > 0 && !audio.ended) {
          queue = list.slice(idx + 1);
          playCard(current, true);
          return;
        }
        if (idx < list.length - 1) start = idx + 1;
      }
      queue = list.slice(start + 1);
      playCard(list[start], true);
    });
  });

  setSlow(slow);

  var links = Array.prototype.slice.call(document.querySelectorAll('nav.tabs a'));
  var secs = links.map(function(a){ return document.querySelector(a.getAttribute('href')); });
  function onScroll(){
    var y = window.scrollY + 110;
    var active = 0;
    secs.forEach(function(s, i){ if (s && s.offsetTop <= y) active = i; });
    links.forEach(function(a, i){ a.classList.toggle('active', i === active); });
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  function markTarget(){
    document.querySelectorAll('.card.target').forEach(function(c){ c.classList.remove('target'); });
    if (!location.hash) return;
    var el;
    try { el = document.querySelector(location.hash); } catch(e){ el = null; }
    if (el && el.classList.contains('card')) {
      el.classList.add('target');
      el.scrollIntoView({block:'center'});
    } else if (el) {
      el.scrollIntoView();
    }
    onScroll();
  }
  window.addEventListener('hashchange', markTarget);
  if (location.hash) setTimeout(markTarget, 60);
})();
