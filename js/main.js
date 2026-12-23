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

// 项目页：左侧列表切换右侧详情
const sideItems = document.querySelectorAll('.side__item');
const panes = document.querySelectorAll('.pane');

if (sideItems.length && panes.length) {
  const activate = (id) => {
    sideItems.forEach((item) => {
      item.classList.toggle('is-active', item.dataset.target === id);
    });
    panes.forEach((pane) => {
      pane.classList.toggle('is-active', pane.id === id);
    });
  };

  sideItems.forEach((item) => {
    item.addEventListener('click', (event) => {
      event.preventDefault();
      const id = item.dataset.target;
      activate(id);
      history.replaceState(null, '', `#${id}`);
    });
  });

  const fromHash = location.hash.slice(1);
  if (fromHash && document.getElementById(fromHash)) activate(fromHash);
}
