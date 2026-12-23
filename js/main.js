document.getElementById('year').textContent = new Date().getFullYear();

// 同一容器内的元素依次入场
const counters = new Map();
document.querySelectorAll('.reveal').forEach((el) => {
  const parent = el.parentElement;
  const i = counters.get(parent) || 0;
  if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', i);
  counters.set(parent, i + 1);
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
);

document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// 顶栏滚动后显示细线
const header = document.getElementById('header');
const onScroll = () => {
  header.classList.toggle('is-scrolled', window.scrollY > 8);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// 主题切换：深色 / 浅色 / 莱伊拉
const themeColor = {
  dark: '#131316',
  light: '#faf6e8',
  laiyila: '#191430',
  starry: '#0a0c26',
};

// 星野背景：参考桌宠项目的星空，确定性伪随机，只生成一次
const buildSky = () => {
  if (document.querySelector('.sky')) return;

  const sky = document.createElement('div');
  sky.className = 'sky';
  sky.setAttribute('aria-hidden', 'true');

  const nebula = document.createElement('div');
  nebula.className = 'sky__nebula';
  sky.appendChild(nebula);

  const aurora = document.createElement('div');
  aurora.className = 'sky__aurora';
  sky.appendChild(aurora);

  let seed = 20261020;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  [
    [150, 1, 2, 0.35],
    [80, 2, 3, 0.5],
    [24, 3, 5, 0.7],
  ].forEach((layer) => {
    for (let i = 0; i < layer[0]; i += 1) {
      const star = document.createElement('i');
      star.className = 'sky__star';
      const size = layer[1] + rnd() * (layer[2] - layer[1]);
      star.style.width = size.toFixed(1) + 'px';
      star.style.height = size.toFixed(1) + 'px';
      star.style.left = (rnd() * 100).toFixed(2) + '%';
      star.style.top = (rnd() * 88).toFixed(2) + '%';
      star.style.setProperty('--o', (layer[3] + rnd() * (1 - layer[3])).toFixed(2));
      star.style.animationDuration = (5 + rnd() * 7).toFixed(1) + 's';
      star.style.animationDelay = (-rnd() * 9).toFixed(1) + 's';
      sky.appendChild(star);
    }
  });

  document.body.insertBefore(sky, document.body.firstChild);
};

const headerBar = document.querySelector('.header__bar');
const ghLink = headerBar && headerBar.querySelector('.gh');

if (headerBar && ghLink) {
  const right = document.createElement('div');
  right.className = 'header__right';
  headerBar.insertBefore(right, ghLink);
  right.appendChild(ghLink);

  const group = document.createElement('div');
  group.className = 'themes';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', '切换主题');

  const options = [
    ['dark', '深色'],
    ['light', '浅色'],
    ['laiyila', '淡紫色'],
    ['starry', '星空'],
  ];

  const buttons = options.map((option) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'themes__btn';
    btn.dataset.themeBtn = option[0];
    btn.title = option[1] + '主题';
    btn.innerHTML =
      '<i class="themes__sw themes__sw--' +
      option[0] +
      '" aria-hidden="true"></i><span>' +
      option[1] +
      '</span>';
    group.appendChild(btn);
    return btn;
  });

  right.insertBefore(group, ghLink);

  const applyTheme = (name, persist) => {
    if (name === 'dark') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.dataset.theme = name;
    }
    if (name === 'starry') buildSky();
    buttons.forEach((btn) => {
      btn.classList.toggle('is-on', btn.dataset.themeBtn === name);
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', themeColor[name] || themeColor.dark);
    if (persist) {
      try {
        localStorage.setItem('theme', name);
      } catch (e) {}
    }
  };

  let savedTheme = 'dark';
  try {
    savedTheme = localStorage.getItem('theme') || 'dark';
  } catch (e) {}
  applyTheme(savedTheme, false);

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.themeBtn, true));
  });
}

// 文章页：左侧目录 + 右侧正文 + 顶部阅读进度
const prose = document.querySelector('.article .prose');

if (prose) {
  const wrap = prose.parentNode;
  const head = wrap.querySelector('.article__head');
  const foot = wrap.querySelector('.article__foot');

  const layout = document.createElement('div');
  layout.className = 'article__layout';
  wrap.insertBefore(layout, head || prose);

  const side = document.createElement('aside');
  side.className = 'article__side';
  side.innerHTML =
    '<div class="toc"><p class="toc__label">// 目录</p>' +
    '<nav class="toc__list"></nav>' +
    '<a class="toc__back" href="../articles.html">← 全部文章</a></div>';

  const main = document.createElement('div');
  main.className = 'article__main';

  layout.appendChild(side);
  layout.appendChild(main);

  if (head) main.appendChild(head);
  main.appendChild(prose);
  if (foot) main.appendChild(foot);

  const list = side.querySelector('.toc__list');
  const heads = Array.prototype.slice.call(prose.querySelectorAll('h2'));

  let topIndex = 0;
  const items = heads.map((head, i) => {
    if (!head.id) head.id = 'sec-' + (i + 1);
    const label = head.textContent.trim();
    const isSub = /^\d+\.\d+/.test(label);
    if (isSub) head.classList.add('h-sub');
    else topIndex += 1;

    const link = document.createElement('a');
    link.className = 'toc__item' + (isSub ? ' toc__item--sub' : '');
    link.href = '#' + head.id;
    link.innerHTML =
      '<span class="toc__num">' +
      (isSub ? '' : ('0' + topIndex).slice(-2)) +
      '</span><span>' +
      label +
      '</span>';
    list.appendChild(link);
    return link;
  });

  const bar = document.createElement('div');
  bar.className = 'readbar';
  document.body.appendChild(bar);

  // 目录高亮：取视野内一条基线以上最近的章节
  let active = -1;
  const updateActive = () => {
    const line = window.innerHeight * 0.24;
    let idx = 0;
    heads.forEach((head, i) => {
      if (head.getBoundingClientRect().top <= line) idx = i;
    });
    if (idx === active) return;
    active = idx;
    items.forEach((item, i) => item.classList.toggle('is-on', i === idx));
  };

  const updateBar = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.width = (pct * 100).toFixed(2) + '%';
    updateActive();
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      updateBar();
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateBar();
}
