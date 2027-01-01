/* L'envoi des formulaires du site vers contact@integralsoftware.fr. Un seul endroit à changer si le service change.
   Le relais est un petit script Google, sur le compte d'envoi d'Intégral Software. Rien ne part avant que la personne ne clique.
   Répond vrai seulement si le message est vraiment parti. Sinon, chaque formulaire garde le texte et propose d'écrire par e-mail. */
window.envoyerMessage = function (corps) {
  'use strict';
  var RELAIS = '';
  if (!/^https:\/\/script\.google\.com\//.test(RELAIS)) return Promise.resolve(false);
  // « text/plain » : le script Google ne répond pas à la question préalable que le navigateur poserait pour du JSON.
  return fetch(RELAIS, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(corps) })
    .then(function (r) { return r.ok ? r.json() : {}; })
    .then(function (j) { return j.ok === true; })
    .catch(function () { return false; });
};
