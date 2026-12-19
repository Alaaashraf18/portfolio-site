(function () {
  var doc = document.documentElement;
  doc.classList.add('js');

  // Reveal on scroll. Content is visible without JS, and anything the
  // observer has not shown after 2.5s is shown anyway, so text never stays blank.
  var items = [].slice.call(document.querySelectorAll('.reveal'));
  function showAll() { items.forEach(function (el) { el.classList.add('in'); }); }
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    items.forEach(function (el) { io.observe(el); });
    window.addEventListener('load', function () { setTimeout(function () {
      items.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight) el.classList.add('in');
      });
    }, 2500); });
    window.addEventListener('beforeprint', showAll);
  } else {
    showAll();
  }

  // Toast
  var toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast);
  var tTimer;
  function say(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(tTimer);
    tTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }

  // Copy email
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-copy');
      var done = function () { say('Email copied: ' + value); };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(value).then(done, function () { window.location.href = 'mailto:' + value; });
      } else {
        window.location.href = 'mailto:' + value;
      }
    });
  });

  // Impact explorer
  var explorer = document.querySelector('[data-impact]');
  if (explorer) {
    var data = JSON.parse(document.getElementById('impact-data').textContent);
    var story = explorer.querySelector('.story');
    var btns = [].slice.call(explorer.querySelectorAll('.result'));
    var f = {};
    [].forEach.call(story.querySelectorAll('[data-f]'), function (el) { f[el.getAttribute('data-f')] = el; });
    function steps(list) {
      var frag = document.createDocumentFragment(), n = list.length;
      list.forEach(function (label, i) {
        var li = document.createElement('li');
        li.textContent = label;
        if (i === n - 1) li.className = 'on';
        else li.style.setProperty('--a', (0.14 + 0.24 * (i / Math.max(n - 2, 1))).toFixed(2));
        frag.appendChild(li);
      });
      f.steps.textContent = '';
      f.steps.appendChild(frag);
    }
    function pick(i, focus) {
      var d = data[i];
      btns.forEach(function (b, j) {
        b.setAttribute('aria-pressed', j === i ? 'true' : 'false');
        b.tabIndex = j === i ? 0 : -1;
      });
      ['company', 'tag', 'big', 'bigLabel', 'stat', 'statLabel', 'foot', 'did', 'result'].forEach(function (k) {
        f[k].textContent = d[k];
      });
      f.pct.style.width = d.pct + '%';
      steps(d.steps);
      f.link.href = d.href;
      f.link.querySelector('span').textContent = 'Read the ' + d.company + ' case study';
      story.classList.remove('swap'); void story.offsetWidth; story.classList.add('swap');
      if (focus) btns[i].focus();
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { pick(i); });
      b.addEventListener('keydown', function (e) {
        var k = e.key, n = btns.length;
        if (k === 'ArrowDown' || k === 'ArrowRight') { e.preventDefault(); pick((i + 1) % n, true); }
        if (k === 'ArrowUp' || k === 'ArrowLeft') { e.preventDefault(); pick((i - 1 + n) % n, true); }
      });
    });
    btns.forEach(function (b, j) { b.tabIndex = j === 0 ? 0 : -1; });
  }
})();
