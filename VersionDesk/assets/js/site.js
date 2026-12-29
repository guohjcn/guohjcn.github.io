/* VersionDesk 宣传页交互：滚动进度、进入动画、锚点高亮、数字滚动、主题预览、图片放大 */
(function () {
  var doc = document.documentElement;
  var nav = document.querySelector('.nav');
  var bar = document.querySelector('.progress');

  /* ---------- 滚动进度 & 导航阴影 ---------- */
  function onScroll() {
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- 进入视口动画 ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          revealIO.unobserve(en.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { revealIO.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 数字滚动 ---------- */
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target)) return;
    var dur = 950, start = null;
    function step(ts) {
      if (!start) start = ts;
      var t = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased);
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  if ('IntersectionObserver' in window && counters.length) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          animateCount(en.target);
          countIO.unobserve(en.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { countIO.observe(el); });
  }

  /* ---------- 区块高亮（导航 & 右侧锚点） ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.dots a[href^="#"]'));

  function setActive(id) {
    navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + id); });
    dots.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + id); });
  }
  if ('IntersectionObserver' in window && sections.length) {
    var secIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) setActive(en.target.id);
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    sections.forEach(function (s) { secIO.observe(s); });
  }

  /* ---------- 亮色 / 暗色主题演示 ---------- */
  var segBtns = Array.prototype.slice.call(document.querySelectorAll('[data-theme-btn]'));
  var stack = document.querySelector('.theme-stack');
  var stage = document.querySelector('.theme-stage');
  if (segBtns.length && stack) {
    segBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var want = btn.getAttribute('data-theme-btn');
        stack.classList.toggle('show-dark', want === 'dark');
        if (stage) stage.classList.toggle('dark', want === 'dark');
        segBtns.forEach(function (b) {
          b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
        });
      });
    });
  }

  /* ---------- 图片灯箱 ---------- */
  var box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  var closeBtn = document.createElement('button');
  closeBtn.className = 'lightbox-close';
  closeBtn.setAttribute('aria-label', 'Close');
  closeBtn.innerHTML = '&times;';
  var big = document.createElement('img');
  big.alt = '';
  box.appendChild(big);
  box.appendChild(closeBtn);
  document.body.appendChild(box);

  function openBox(src, alt) {
    big.src = src;
    big.alt = alt || '';
    box.classList.add('open');
  }
  function closeBox() {
    box.classList.remove('open');
    big.removeAttribute('src');
  }
  closeBtn.addEventListener('click', closeBox);
  box.addEventListener('click', function (e) { if (e.target === box) closeBox(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeBox();
  });

  document.addEventListener('click', function (e) {
    var img = e.target && e.target.closest ? e.target.closest('.shot, .hero-shot, .g-shot img') : null;
    if (!img) return;
    if (img.classList.contains('g-shot')) return;
    var src = img.getAttribute('src');
    if (!src) return;
    if (img.closest('.theme-stack')) {
      var darkShown = stack && stack.classList.contains('show-dark');
      var visible = img.closest('.theme-stack').querySelector(darkShown ? '.t-dark' : '.t-light');
      if (visible) { src = visible.getAttribute('src'); img = visible; }
    }
    openBox(src, img.getAttribute('alt'));
  });
})();
