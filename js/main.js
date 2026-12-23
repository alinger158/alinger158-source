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
  laiyila: '#f5f1ff',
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

  let savedTheme = 'laiyila';
  try {
    savedTheme = localStorage.getItem('theme') || 'laiyila';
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

  // 窄屏折叠目录
  const fold = document.createElement('div');
  fold.className = 'toc-fold';
  fold.innerHTML =
    '<button type="button" class="toc-fold__toggle" aria-expanded="false">' +
    '<span>章节</span><i class="toc-fold__count"></i></button>' +
    '<div class="toc-fold__body"><nav class="toc__list"></nav></div>';
  main.appendChild(fold);

  main.appendChild(prose);
  if (foot) main.appendChild(foot);

  const list = side.querySelector('.toc__list');
  const foldList = fold.querySelector('.toc__list');
  const toggle = fold.querySelector('.toc-fold__toggle');
  const foldCount = fold.querySelector('.toc-fold__count');

  const heads = Array.prototype.slice.call(prose.querySelectorAll('h2'));

  let topIndex = 0;
  const items = [];
  const foldItems = [];
  heads.forEach((head, i) => {
    if (!head.id) head.id = 'sec-' + (i + 1);
    const label = head.textContent.trim();
    const isSub = /^\d+\.\d+/.test(label);
    if (isSub) head.classList.add('h-sub');
    else topIndex += 1;

    const html =
      '<span class="toc__num">' +
      (isSub ? '' : ('0' + topIndex).slice(-2)) +
      '</span><span>' +
      label +
      '</span>';

    const link = document.createElement('a');
    link.className = 'toc__item' + (isSub ? ' toc__item--sub' : '');
    link.href = '#' + head.id;
    link.innerHTML = html;
    list.appendChild(link);
    items.push(link);

    const foldLink = link.cloneNode(true);
    foldList.appendChild(foldLink);
    foldItems.push(foldLink);
  });

  if (!heads.length) {
    side.style.display = 'none';
    fold.style.display = 'none';
  }
  foldCount.textContent = topIndex ? '共 ' + topIndex + ' 节' : '';

  toggle.addEventListener('click', () => {
    const open = fold.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  foldList.addEventListener('click', (e) => {
    if (!e.target.closest('a')) return;
    fold.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  });

  // 阅读时长：按正文字数与代码行数估算
  const timeEl = head && head.querySelector('.article__time');
  if (timeEl) {
    const plain = prose.textContent.replace(/\s+/g, '');
    let codeLen = 0;
    prose.querySelectorAll('pre').forEach((pre) => {
      codeLen += pre.textContent.replace(/\s+/g, '').length;
    });
    const minutes = Math.max(1, Math.round((plain.length - codeLen) / 350 + codeLen / 650));
    timeEl.textContent = '约 ' + minutes + ' 分钟';
  }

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
    foldItems.forEach((item, i) => item.classList.toggle('is-on', i === idx));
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

// 代码块：复制按钮 + 横向滚动渐隐
document.querySelectorAll('.article .prose pre').forEach((pre) => {
  const box = document.createElement('div');
  box.className = 'code';
  pre.parentNode.insertBefore(box, pre);
  box.appendChild(pre);

  if (!pre.dataset.lang) pre.dataset.lang = '代码';

  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'copy';
  copy.textContent = '复制';
  box.appendChild(copy);

  copy.addEventListener('click', () => {
    const text = pre.innerText.replace(/\u00a0/g, ' ');
    const done = () => {
      copy.textContent = '已复制';
      copy.classList.add('is-ok');
      setTimeout(() => {
        copy.textContent = '复制';
        copy.classList.remove('is-ok');
      }, 1600);
    };
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        done();
      } catch (e) {}
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  });

  const syncFade = () => {
    const scrollable = pre.scrollWidth - pre.clientWidth > 4;
    const atEnd = pre.scrollLeft + pre.clientWidth >= pre.scrollWidth - 4;
    box.classList.toggle('is-scroll', scrollable && !atEnd);
  };
  pre.addEventListener('scroll', syncFade, { passive: true });
  window.addEventListener('resize', syncFade, { passive: true });
  syncFade();
});

// 文末：上一篇 / 下一篇（按文章列表顺序解析，不手写标题）
if (document.querySelector('.article .prose')) {
  const file = location.pathname.split('/').pop();
  fetch(new URL('../articles.html', location.href).href)
    .then((res) => (res.ok ? res.text() : Promise.reject()))
    .then((html) => {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const rows = Array.prototype.slice
        .call(doc.querySelectorAll('.row'))
        .map((row) => ({
          href: (row.getAttribute('href') || '').split('/').pop(),
          title: (row.querySelector('.row__title') || row).textContent.trim(),
        }));

      const at = rows.findIndex((row) => row.href === file);
      if (at < 0) return;
      const prev = rows[at - 1];
      const next = rows[at + 1];
      if (!prev && !next) return;

      const pager = document.createElement('nav');
      pager.className = 'article__pager';
      pager.setAttribute('aria-label', '上一篇 / 下一篇');

      const make = (row, label, mod) => {
        const link = document.createElement('a');
        link.className = 'apager__link' + (mod ? ' apager__link--next' : '');
        link.href = row.href;
        link.innerHTML =
          '<span class="apager__dir">' + label + '</span><span class="apager__title"></span>';
        link.querySelector('.apager__title').textContent = row.title;
        return link;
      };

      if (prev) pager.appendChild(make(prev, '← 上一篇'));
      if (next) pager.appendChild(make(next, '下一篇 →', true));

      const foot = document.querySelector('.article .article__foot');
      if (foot) foot.parentNode.insertBefore(pager, foot);
      else document.querySelector('.article .prose').parentNode.appendChild(pager);
    })
    .catch(() => {});
}
