(function () {
  var root = document.documentElement;
  var hasIO = 'IntersectionObserver' in window;

  // 다크 모드 전환 (선택은 브라우저에 저장)
  document.querySelector('.theme-toggle').addEventListener('click', function () {
    var t = root.dataset.theme;
    var dark = t ? t === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    var next = dark ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  // 첫 화면을 지나면 상단 바에 배경 표시
  var topbar = document.querySelector('.topbar');
  var hero = document.querySelector('.hero');
  function onScroll() {
    topbar.classList.toggle('solid', window.scrollY > hero.offsetHeight - 80);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 기간 계산: "2025-09" 형식, 끝이 비어 있으면 이번 달까지
  function toIndex(ym) {
    if (!ym) { var d = new Date(); return d.getFullYear() * 12 + d.getMonth(); }
    var p = ym.split('-'); return +p[0] * 12 + (+p[1] - 1);
  }
  function label(months) {
    var y = Math.floor(months / 12), m = months % 12;
    return (y ? y + '년 ' : '') + (m ? m + '개월' : '').trim() || '1개월';
  }

  // 프로젝트 카드마다 기간 표시
  document.querySelectorAll('.dur').forEach(function (el) {
    // 끝난 프로젝트는 시작·끝 달을 모두 세고, 진행 중이면 지난 달 수만 셈 (이번 달 시작이면 "진행 중")
    var ongoing = !el.dataset.to;
    var n = toIndex(el.dataset.to) - toIndex(el.dataset.from) + (ongoing ? 0 : 1);
    el.textContent = n < 1 ? '진행 중' : label(n).trim();
  });

  // 총 경력: 경력 기간을 달 단위로 합치되 겹치는 달은 한 번만 셈
  var months = {};
  document.querySelectorAll('.timeline li').forEach(function (li) {
    if (!li.dataset.from) return; // 군 복무 등 경력이 아닌 항목은 제외
    for (var i = toIndex(li.dataset.from); i <= toIndex(li.dataset.to); i++) months[i] = true;
  });
  var total = Object.keys(months).length;
  document.getElementById('stat-career').textContent = label(total).trim();
  document.getElementById('stat-projects').textContent = document.querySelectorAll('.card').length + '건';

  // 고객사 수: 카드의 고객사 표기(예: "A 은행")가 서로 다른 것만 셈
  var cards = [].slice.call(document.querySelectorAll('.card'));
  var clients = {};
  cards.forEach(function (c) { clients[c.querySelector('.client').textContent.trim()] = true; });
  document.getElementById('stat-clients').textContent = Object.keys(clients).length + '곳';

  // Tanium PoC 건수: 분류에 tanium과 poc가 모두 있는 카드
  var poc = cards.filter(function (c) {
    var cat = ' ' + c.dataset.cat + ' ';
    return cat.indexOf(' tanium ') !== -1 && cat.indexOf(' poc ') !== -1;
  }).length;
  document.getElementById('stat-poc').textContent = poc + '건';

  // 프로젝트 분류 버튼
  var buttons = document.querySelectorAll('.filters button');
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.dataset.filter;
      buttons.forEach(function (b) { b.classList.toggle('on', b === btn); });
      document.querySelectorAll('.card').forEach(function (c) {
        c.hidden = f !== 'all' && c.dataset.cat.split(' ').indexOf(f) === -1;
      });
    });
  });

  document.getElementById('year').textContent = new Date().getFullYear();

  // 이메일·전화번호: 누르면 앱을 열지 않고 내용만 복사
  var toast = document.querySelector('.toast');
  var toastTimer;
  function notify(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 1800);
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  }
  document.querySelectorAll('.copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.dataset.copy;
      var msg = (btn.dataset.what || '내용') + '를 복사했습니다';
      var done = function () { notify(msg); };
      var fail = function () { notify(fallbackCopy(text) ? msg : text); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fail);
      else fail();
    });
  });

  // 전화번호: 자동 수집을 줄이려고 HTML에 그대로 적지 않고 여기서 조립
  var tel = ['010', '6258', '9152'];
  var telBtn = document.getElementById('tel');
  telBtn.textContent = telBtn.dataset.copy = tel.join('-');

  // 섹션이 화면에 들어오면 나타나기
  if (hasIO) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('.block, .contact').forEach(function (b) { b.classList.add('reveal'); io.observe(b); });

    // 현재 보고 있는 섹션을 메뉴에 표시
    var links = document.querySelectorAll('.topbar nav a');
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { spy.observe(s); });
  }
})();
