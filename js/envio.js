/* FonoJex Pro · envio.js — envía formularios al Google Apps Script (guarda en Sheets y manda correos).
   Si FJ.scriptUrl está vacío, no hace nada y los formularios funcionan como antes. */
window.fjEnviar = function (payload) {
  var url = (window.FJ || {}).scriptUrl;
  if (!url) return Promise.resolve(null);
  var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 25000);
  /* text/plain evita el "preflight" CORS, que Apps Script no admite */
  return fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload), signal: ctrl ? ctrl.signal : undefined })
    .then(function (r) { return r.json(); })
    .then(function (j) { clearTimeout(t); return j; })
    .catch(function () { clearTimeout(t); return { ok: false, error: 'red' }; });
};
