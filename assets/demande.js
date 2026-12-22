/* Demande d'atelier : même service d'envoi que le bilan (FormSubmit).
   Si l'envoi échoue, la personne garde son texte et peut écrire directement par e-mail. */
(function () {
  var f = document.getElementById('demande-form');
  if (!f) return;
  var out = f.querySelector('.state'), btn = f.querySelector('button');
  // Un bouton de la page peut préremplir le choix : <a data-choix="…">
  document.querySelectorAll('[data-choix]').forEach(function (a) {
    a.addEventListener('click', function () { f.elements.atelier.value = a.getAttribute('data-choix'); });
  });
  document.querySelectorAll('[data-qui]').forEach(function (a) {
    a.addEventListener('click', function () { f.elements.qui.value = a.getAttribute('data-qui'); });
  });
  function say(t, ok) { out.hidden = false; out.textContent = t; out.style.color = ok ? '' : 'var(--rouge)'; }
  function mail() {
    var e = f.elements;
    return 'mailto:contact@integralsoftware.fr?subject=' + encodeURIComponent('Demande d’atelier') + '&body=' +
      encodeURIComponent('Bonjour Matthieu,\n\n' + e.message.value + '\n\nAtelier : ' + e.atelier.value + '\nNous sommes : ' + e.qui.value + '\n' + e.nom.value + '\n' + e.email.value);
  }
  f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (f.elements._honey.value) return;
    if (!f.elements.nom.value.trim()) { say('Il manque votre nom.'); f.elements.nom.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.elements.email.value.trim())) { say('Vérifiez votre adresse e-mail, elle semble incomplète.'); f.elements.email.focus(); return; }
    btn.disabled = true; btn.textContent = 'Envoi en cours…';
    var e = f.elements;
    fetch('https://formsubmit.co/ajax/contact@integralsoftware.fr', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ _subject: 'Demande d’atelier : ' + e.nom.value.trim(), _template: 'table', _captcha: 'false',
        Nom: e.nom.value.trim(), email: e.email.value.trim(), 'Qui': e.qui.value, 'Atelier': e.atelier.value, 'Message': e.message.value.trim() })
    }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      if (String(j.success) !== 'true') throw 0;
      f.querySelectorAll('[data-hide]').forEach(function (x) { x.hidden = true; });
      say('C’est envoyé, merci. Je vous réponds moi-même par e-mail.', true); out.tabIndex = -1; out.focus({ preventScroll: true }); out.scrollIntoView({ block: 'center' });
    }).catch(function () {
      btn.disabled = false; btn.textContent = 'Envoyer ma demande';
      say('L’envoi n’a pas fonctionné. Votre texte est gardé ici. ');
      var a = document.createElement('a'); a.href = mail(); a.textContent = 'L’envoyer depuis ma messagerie'; out.appendChild(a);
    });
  });
})();
/* Le bouton collant s'efface quand le formulaire est à l'écran */
(function () {
  var s = document.querySelector('.sticky-cta'), d = document.getElementById('demande');
  if (s && d && 'IntersectionObserver' in window) new IntersectionObserver(function (e) { s.classList.toggle('off', e[0].isIntersecting); }).observe(d);
})();
