/* Accueil : essayer une pratique sans rien installer.
   Rien de ce qui est écrit ici n'est enregistré ni envoyé : tout reste dans la page. */
(function () {
  var box = document.getElementById('essayer');
  if (!box) return;
  var stage = box.querySelector('.stage');
  var panels = box.querySelectorAll('[data-panel]');
  var doors = document.querySelectorAll('[data-door-to]');
  var timers = [];
  function stopBreath() {
    timers.forEach(clearTimeout); timers = [];
    stage.classList.remove('in', 'out');
    var b = box.querySelector('[data-breath]');
    if (b) { b.querySelector('[data-idle]').hidden = false; b.querySelector('[data-run]').hidden = true; b.querySelector('[data-done]').hidden = true; }
  }
  function step(n, focus) {
    stage.setAttribute('data-step', n);
    box.querySelectorAll('[data-panel="agace"] [data-step]').forEach(function (s) {
      var on = s.getAttribute('data-step') === String(n);
      s.hidden = !on;
      if (on && focus) { var h = s.querySelector('[data-said]:not([hidden]) h2') || s.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); show(); }
    });
  }
  function open(name, moved) {
    stopBreath();
    stage.setAttribute('data-door', name);
    doors.forEach(function (d) { d.setAttribute('aria-pressed', d.getAttribute('data-door-to') === name ? 'true' : 'false'); });
    panels.forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== name; });
    if (name === 'agace') step(3); else stage.removeAttribute('data-step');
    if (moved) show();
  }
  // Garde l'anneau et le texte visibles ensemble
  function show() {
    var r = box.getBoundingClientRect();
    if (r.top < 60 || r.top > innerHeight * 0.3) box.scrollIntoView({ block: 'start' });
  }
  doors.forEach(function (d) {
    d.setAttribute('role', 'button');
    d.addEventListener('click', function (e) { e.preventDefault(); open(d.getAttribute('data-door-to'), true); });
    d.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); d.click(); } });
  });

  // Quelqu'un m'agace : le 3-2-1 en très court, sous forme de dialogue
  var word = box.querySelector('#mot'), own = box.querySelector('[data-own]'), mine = box.querySelector('#reponse'), other = box.querySelector('[data-other]');
  function shut() { own.hidden = true; mine.value = ''; other.setAttribute('aria-expanded', 'false'); }
  function answer(t) {
    t = t.trim().slice(0, 90);
    t = t.charAt(0).toUpperCase() + t.slice(1);
    if (!/[.!?…]$/.test(t)) t += '.';
    box.querySelector('[data-answer]').textContent = t;
    step('1', true);
  }
  box.querySelectorAll('[data-go]').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = b.getAttribute('data-go');
      if (n === '2') {
        // Les mots de la personne sont rappelés à part, jamais glissés dans une phrase
        var w = word.value.trim().slice(0, 60), r = box.querySelector('[data-recall]');
        r.hidden = !w; r.querySelector('[data-word]').textContent = w;
        shut();
      }
      if (n === '0') box.querySelectorAll('[data-said]').forEach(function (s) { s.hidden = s.getAttribute('data-said') !== b.getAttribute('data-end'); });
      if (n === '3') { word.value = ''; shut(); }
      step(n, true);
    });
  });
  box.querySelectorAll('[data-say]').forEach(function (b) { b.addEventListener('click', function () { answer(b.textContent); }); });
  other.addEventListener('click', function () {
    own.hidden = !own.hidden; other.setAttribute('aria-expanded', own.hidden ? 'false' : 'true');
    if (!own.hidden) mine.focus();
  });
  function ownGo() { if (mine.value.trim()) answer(mine.value); else mine.focus(); }
  box.querySelector('[data-own-go]').addEventListener('click', ownGo);
  mine.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ownGo(); } });
  word.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); box.querySelector('[data-go="2"]').click(); } });

  // Une question
  var list = [].slice.call(box.querySelectorAll('[data-questions] li'));
  var at = Math.floor(Math.random() * list.length);
  function ask() {
    var q = list[at];
    box.querySelector('[data-line]').textContent = q.getAttribute('data-l');
    box.querySelector('[data-q]').textContent = q.textContent;
    stage.querySelectorAll('.dots circle').forEach(function (c, i) { c.classList.toggle('on', i === +q.getAttribute('data-n')); });
  }
  if (list.length) {
    ask();
    box.querySelector('[data-next]').addEventListener('click', function () { at = (at + 1) % list.length; ask(); });
  }

  // Une minute de respiration : 6 cycles de 10 secondes
  var br = box.querySelector('[data-breath]');
  if (br) {
    br.querySelectorAll('[data-start]').forEach(function (s) {
      s.addEventListener('click', function () {
        stopBreath();
        var run = br.querySelector('[data-run]'), w = br.querySelector('.breath-word'), left = br.querySelector('[data-left]');
        br.querySelector('[data-idle]').hidden = true; run.hidden = false;
        for (var i = 0; i < 12; i++) (function (i) {
          timers.push(setTimeout(function () {
            var inn = i % 2 === 0;
            stage.classList.toggle('in', inn); stage.classList.toggle('out', !inn);
            w.textContent = w.getAttribute(inn ? 'data-in' : 'data-out');
            left.textContent = 60 - i * 5;
          }, i * 5000));
        })(i);
        timers.push(setTimeout(function () { stage.classList.remove('in', 'out'); run.hidden = true; br.querySelector('[data-done]').hidden = false; }, 60000));
      });
    });
    br.querySelector('[data-stop]').addEventListener('click', stopBreath);
  }
  open(box.getAttribute('data-first') || 'agace', false);
})();
