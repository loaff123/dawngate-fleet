// The language control is independent of the renderer and the camera clock.
(() => {
  const bar = document.getElementById('viewer-tools');
  const button = document.getElementById('show-notes');
  const notes = document.getElementById('notes');
  const canvas = document.querySelector('canvas');
  const links = [...bar.querySelectorAll('[hreflang]')];
  const labels = [...document.querySelectorAll('[data-zh]')].map(el => [el, el.textContent]);
  const description = canvas.getAttribute('aria-label');
  const url = new URL(location.href);
  const gallery = bar.querySelector('[data-gallery]');
  const meta = document.querySelector('meta[name="description"]');
  const summary = meta.content;
  function translate(lang) {
    const zh = lang === 'zh' || lang === 'zh-CN';
    document.documentElement.lang = zh ? 'zh-CN' : 'en';
    for (const [el, en] of labels) el.textContent = zh ? el.dataset.zh : en;
    meta.content = zh ? meta.dataset.cn : summary;
    canvas.setAttribute('aria-label', zh ? canvas.dataset.cn : description);
    bar.setAttribute('aria-label', zh ? '观看选项' : 'Viewing options');
    if (gallery) gallery.href = './shots/index.html' + (zh ? '?lang=zh' : '');
    for (const link of links) {
      const target = new URL(url);
      target.searchParams.set('lang', link.lang === 'en' ? 'en' : 'zh');
      link.href = target;
      link.setAttribute('aria-current', link.lang === document.documentElement.lang);
    }
  }
  for (const link of links) link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.replaceState(history.state, '', link.href);
    translate(link.lang);
  });
  translate(url.searchParams.get('lang'));
  if (url.searchParams.has('still')) bar.hidden = true;

  let timeout;
  function wake() {
    bar.classList.remove('idle');
    clearTimeout(timeout);
    timeout = setTimeout(() => bar.classList.add('idle'), 3600);
  }
  function expand(open) {
    notes.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    wake();
  }
  button.onclick = () => expand(notes.hidden);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !notes.hidden) {
      event.stopPropagation();
      expand(false);
      button.focus();
    }
  });
  bar.addEventListener('focusin', wake);
  bar.addEventListener('click', wake);
  document.addEventListener('pointermove', e => { if (!e.buttons) wake(); });
  canvas.addEventListener('pointerdown', () => expand(false));
  window.addEventListener('load', wake, {once: true});
  wake();
})();
