// Keep the original image links usable when modal dialogs are unavailable.
const viewer = document.getElementById('sconce-viewer');
if (viewer && typeof viewer.showModal === 'function') {
  const photos = document.querySelectorAll('#gallery-main a.photo');
  const caption = viewer.querySelector('#sconce-caption');
  const image = new Image();
  let current = 0;
  let opener;

  function showPhoto(index) {
    current = (index + photos.length) % photos.length;
    const link = photos[current];
    image.alt = link.querySelector('img').alt;
    image.src = link.href;
    caption.querySelector('strong').textContent = link.closest('.thumbnail-box').querySelector('.piece-name').textContent;
    caption.querySelector('span').textContent = `${current + 1} of ${photos.length}`;
  }

  photos.forEach((link, index) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      showPhoto(index);
      caption.before(image);
      viewer.showModal();
    });
  });

  viewer.querySelector('.viewer-prev').addEventListener('click', () => showPhoto(current - 1));
  viewer.querySelector('.viewer-next').addEventListener('click', () => showPhoto(current + 1));
  viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  // The native dialog also fires close when the visitor presses Escape.
  viewer.addEventListener('close', () => {
    if (viewer.open) return;
    image.remove();
    opener.focus({ preventScroll: true });
  });

  // Only a deliberate, one-finger horizontal swipe changes photos.
  let start;
  image.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  image.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(50, 1.5 * Math.abs(dy))) {
      showPhoto(current + (dx < 0 ? 1 : -1));
    }
  });
}
