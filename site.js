/* Emesen site behaviour: scroll animations, Academy carousels, contact form, booking calendar. */
(function () {
  // Fade-in on scroll
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.setAttribute('data-in', ''); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    document.documentElement.setAttribute('data-rv', '');
    document.querySelectorAll('[data-reveal]').forEach(function (el) { io.observe(el); });
  }

  // Academy: masterclass cards
  var prev = document.querySelector('button[aria-label="Previous event"]');
  var next = document.querySelector('button[aria-label="Next event"]');
  var card = document.querySelector('[data-evcard]');
  if (prev && next && card) {
    var track = card.parentElement, counter = prev.previousElementSibling, i = 0;
    var upd = function () {
      var per = window.innerWidth < 860 ? 1 : 2, n = track.querySelectorAll('[data-evcard]').length, max = Math.max(0, n - per);
      i = Math.min(Math.max(i, 0), max);
      track.style.transform = 'translateX(calc(' + (-i * (100 / per)) + '% - ' + (i * 24 / per) + 'px))';
      prev.style.opacity = i === 0 ? .3 : 1; next.style.opacity = i >= max ? .3 : 1;
      if (counter) counter.textContent = n > per ? (i + 1) + ' / ' + (max + 1) : '';
    };
    prev.addEventListener('click', function () { i--; upd(); });
    next.addEventListener('click', function () { i++; upd(); });
    window.addEventListener('resize', upd); upd();
  }

  // Academy: what attendees said
  var T = [
    { quote: "Very insightful. One of my main takeaways was the need to be direct and specific: be hard on the issue, not the person. The use of practical examples made the session very practical.", name: "Taonga", role: "Financial Planning and Analysis Manager" },
    { quote: "Very informative session.", name: "Chilombo", role: "Lawyer" }
  ];
  var tPrev = document.querySelector('button[aria-label="Previous comment"]');
  var tNext = document.querySelector('button[aria-label="Next comment"]');
  if (tPrev && tNext && T.length) {
    var box = document.getElementById('testimonials');
    var quote = box.querySelector('p'), who = quote.nextElementSibling, fade = quote.parentElement;
    var cnt = tPrev.parentElement.previousElementSibling, k = 0, last = Date.now(), paused = false;
    var show = function (d) {
      fade.style.opacity = 0; last = Date.now();
      setTimeout(function () {
        k = (k + d + T.length) % T.length;
        quote.textContent = T[k].quote;
        who.innerHTML = '';
        var b = document.createElement('span'); b.style.cssText = 'font-weight:600;color:#0F2A38'; b.textContent = T[k].name;
        who.appendChild(b); who.appendChild(document.createTextNode(', ' + T[k].role));
        if (cnt) cnt.textContent = (k + 1) + ' / ' + T.length;
        fade.style.opacity = 1;
      }, 350);
    };
    tPrev.addEventListener('click', function () { show(-1); });
    tNext.addEventListener('click', function () { show(1); });
    fade.parentElement.addEventListener('mouseenter', function () { paused = true; });
    fade.parentElement.addEventListener('mouseleave', function () { paused = false; });
    setInterval(function () { if (!paused && T.length > 1 && Date.now() - last > 6500) show(1); }, 500);
  }

  // Contact form: opens an email to Emesen
  var nameEl = document.getElementById('contact-name');
  if (nameEl) {
    var btn = Array.prototype.find.call(document.querySelectorAll('button'), function (b) { return b.textContent.trim() === 'Send message'; });
    if (btn) btn.addEventListener('click', function () {
      var g = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
      var n = g('contact-name'), e = g('contact-email'), m = g('contact-msg');
      var subject = encodeURIComponent('Project enquiry' + (n ? ' from ' + n : ''));
      var body = encodeURIComponent((m || '(no message)') + (e ? '\n\nReply to: ' + e : ''));
      window.location.href = 'mailto:emesenmanagement@gmail.com?subject=' + subject + '&body=' + body;
    });
  }

  // Contact: booking calendar
  var cal = document.getElementById('cal-embed');
  if (cal) {
    var tries = 0;
    (function init() {
      if (window.Calendly) { window.Calendly.initInlineWidget({ url: 'https://calendly.com/emesenmanagement/30min', parentElement: cal }); return; }
      if (++tries < 60) setTimeout(init, 200);
    })();
  }
})();
