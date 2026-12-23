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
  light: '#f3efe4',
  laiyila: '#191430',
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
    ['laiyila', '莱伊拉'],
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
