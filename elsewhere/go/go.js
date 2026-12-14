// The directory's pickers, "Surprise me", and pictures that move under the pointer.
// Everything on these pages works without it: every place is a plain link.
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Pictures come alive under the pointer, as on the doorway; a place's own picture always is.
  if (!still) {
    var big = document.querySelector('.place-pic .pic');
    if (big) big.classList.add('is-live');
    document.querySelectorAll('.card a').forEach(function (a) {
      var pic = a.querySelector('.pic');
      if (!pic) return;
      var on = function () { pic.classList.add('is-live'); };
      var off = function () { pic.classList.remove('is-live'); };
      a.addEventListener('pointerenter', on);
      a.addEventListener('pointerleave', off);
      a.addEventListener('focus', on);
      a.addEventListener('blur', off);
    });
  }

  var form = document.getElementById('pick');
  if (!form) return;
  var cards = Array.prototype.slice.call(document.querySelectorAll('#cards > li'));
  var count = document.getElementById('count');
  var none = document.getElementById('none');

  // ?want=make and ?have=5 open the page already filtered, so links and AI answers can point at a mood.
  var params = new URLSearchParams(location.search);
  ['have', 'want'].forEach(function (k) {
    var v = params.get(k);
    var input = v && form.querySelector('input[name="' + k + '"][value="' + CSS.escape(v) + '"]');
    if (input) input.checked = true;
  });

  function value(name) {
    var checked = form.querySelector('input[name="' + name + '"]:checked');
    return checked ? checked.value : '';
  }
  function apply(push) {
    var have = value('have'), want = value('want'), shown = 0;
    cards.forEach(function (li) {
      var fits = (!have || +li.dataset.min <= +have) && (!want || li.dataset.cat === want);
      li.hidden = !fits;
      if (fits) shown++;
    });
    count.textContent = shown === 1 ? '1 place' : shown + ' places';
    none.hidden = shown > 0;
    if (push) {
      var q = new URLSearchParams();
      if (have) q.set('have', have);
      if (want) q.set('want', want);
      history.replaceState(null, '', q.toString() ? '?' + q : location.pathname);
    }
  }
  form.addEventListener('change', function () { apply(true); });
  document.getElementById('surprise').addEventListener('click', function () {
    var open = cards.filter(function (li) { return !li.hidden; });
    var pool = open.length ? open : cards;
    location.href = pool[Math.floor(Math.random() * pool.length)].querySelector('a').href;
  });
  apply(false);
})();
