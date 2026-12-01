// A deploy reaches visitors file by file over about a minute, so a page opened in that minute can get new and
// old modules mixed and fail to start (a blank screen). If the app has drawn nothing, reload once to get one
// version. A plain script, not a module, so it runs even when the modules cannot.
(function () {
  var KEY = 'tmc.bootRetry';
  function drawn() { return !!document.querySelector('#app > *'); }
  function retry() {
    if (drawn()) return;
    try {
      if (sessionStorage.getItem(KEY)) return; // once per tab, never a loop
      sessionStorage.setItem(KEY, '1');
    } catch (e) { return; }
    location.reload();
  }
  window.addEventListener('error', function (e) {
    if (e && e.error instanceof SyntaxError) setTimeout(retry, 1500); // a module asked for something its neighbour lacks
  });
  window.addEventListener('load', function () {
    setTimeout(function () {
      if (drawn()) { try { sessionStorage.removeItem(KEY); } catch (e) { /* private mode */ } } else retry();
    }, 6000);
  });
})();
