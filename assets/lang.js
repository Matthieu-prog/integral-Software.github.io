/* Choix de la langue (français / anglais)
   - Un lien externe qui contient ?lang=fr ou ?lang=en fixe la langue et la mémorise.
   - Sinon, à l'arrivée sur le site, on suit d'abord le choix mémorisé,
     puis la langue du téléphone ou du navigateur (français -> FR, autre -> EN).
   - On ne redirige jamais pendant la navigation interne, ni les robots des moteurs de recherche.
   La page équivalente est lue dans <link rel="alternate" hreflang="xx" data-path="...">. */
(function () {
  try {
    var html = document.documentElement;
    var cur = (html.lang || "fr").slice(0, 2);
    var params = new URLSearchParams(location.search);
    if (params.get("src") === "app") return; // page ouverte depuis une application : elle choisit sa langue
    var forced = params.get("lang");
    if (forced === "fr" || forced === "en") {
      localStorage.setItem("lang", forced);
      if (forced === cur) {
        params.delete("lang");
        var rest = params.toString();
        history.replaceState(null, "", location.pathname + (rest ? "?" + rest : "") + location.hash);
        return;
      }
    } else {
      if (/bot|crawl|spider|slurp|preview|lighthouse|headless/i.test(navigator.userAgent)) return;
      if (document.referrer) {
        try { if (new URL(document.referrer).host === location.host) return; } catch (e) {}
      }
    }
    var want = forced || localStorage.getItem("lang");
    if (want !== "fr" && want !== "en") {
      var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
      want = String(langs[0] || "").toLowerCase().indexOf("fr") === 0 ? "fr" : "en";
    }
    if (want === cur) return;
    var alt = document.querySelector('link[rel="alternate"][hreflang="' + want + '"][data-path]');
    if (!alt) return;
    params.delete("lang");
    var q = params.toString();
    location.replace(new URL(alt.getAttribute("data-path"), location.href).pathname + (q ? "?" + q : "") + location.hash);
  } catch (e) {}
})();
