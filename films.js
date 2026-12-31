/* Sound button: browsers only allow audio after a click. */
document.querySelectorAll('.film video[data-sound]').forEach(function (v) {
  var b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn btn-primary btn-sm film-sound';
  function label() { b.textContent = v.muted || v.paused ? '🔊 Play with sound' : '🔇 Mute'; }
  b.addEventListener('click', function () {
    if (v.muted || v.paused) { v.muted = false; v.volume = 1; v.play(); } else { v.muted = true; }
    label();
  });
  ['volumechange', 'play', 'pause'].forEach(function (n) { v.addEventListener(n, label); });
  v.after(b);
  label();
});

/* Play each demo only while it is on screen. */
(function () {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var watcher = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (!e.isIntersecting) { v.pause(); return; }
      var playing = v.play();
      if (playing) playing.catch(function () {});   // the play button stays available
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.film video').forEach(function (v) { watcher.observe(v); });
})();
