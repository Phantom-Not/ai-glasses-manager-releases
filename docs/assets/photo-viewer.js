(() => {
  'use strict';
  const viewer = document.querySelector('.photo-viewer');
  if (!viewer || typeof viewer.showModal !== 'function') return;
  const image = viewer.querySelector('#photo-viewer-image');
  const title = viewer.querySelector('#photo-viewer-title');
  const caption = viewer.querySelector('#photo-viewer-caption');
  const status = viewer.querySelector('.photo-viewer-status');
  const close = viewer.querySelector('.photo-viewer-close');
  const label = viewer.querySelector('.photo-viewer-label');
  const defaults = {label: label.textContent, close: close.getAttribute('aria-label'), ...viewer.dataset};
  let opener = null;
  let request = 0;

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest('.filter-photo a, .app-screens a, #catalogue .section-image a') : null;
    if (!link || viewer.open) return;
    const preview = link.querySelector('img');
    const card = link.closest('.filter-card');
    const apps = card ? null : document.querySelector('.app-examples');
    if (!preview || (!apps && !card)) return;
    event.preventDefault();
    opener = link;
    const current = ++request;
    const strings = apps ? apps.dataset : defaults;
    label.textContent = strings.label;
    close.setAttribute('aria-label', strings.close);
    title.textContent = apps ? (link.querySelector('.app-name')?.textContent || strings.label) : card.querySelector('h3').textContent;
    caption.textContent = apps ? (link.dataset.caption || preview.alt) : card.querySelector('p').textContent;
    viewer.classList.toggle('app-preview', !!apps);
    viewer.dataset.filter = apps ? '' : title.textContent;
    status.textContent = strings.loading;
    status.hidden = false;
    image.style.opacity = '0';
    image.alt = preview.alt;
    image.width = Number(preview.getAttribute('width'));
    image.height = Number(preview.getAttribute('height'));
    image.loading = 'eager';
    image.src = link.href;
    viewer.showModal();
    document.documentElement.classList.add('photo-viewer-open');
    close.focus({ preventScroll: true });
    image.decode().then(() => {
      if (current !== request || !viewer.open) return;
      image.style.opacity = '1';
      status.hidden = true;
    }).catch(() => {
      if (current !== request || !viewer.open) return;
      status.textContent = strings.error;
    });
  });

  close.addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const bounds = viewer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
  });
  viewer.addEventListener('close', () => {
    ++request;
    document.documentElement.classList.remove('photo-viewer-open');
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
  });
})();
