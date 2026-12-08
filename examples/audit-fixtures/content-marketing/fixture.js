// Enhancement never owns primary text, navigation or actions.
const illustration = document.getElementById('notebook');
const replay = document.getElementById('replay');
const enhancement = document.getElementById('enhancement');
if (illustration && replay && enhancement) {
  replay.addEventListener('click', () => {
    illustration.classList.remove('is-replaying');
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Restart only this optional, bounded spatial demonstration.
      void illustration.offsetWidth;
      illustration.classList.add('is-replaying');
    }
  });
  illustration.addEventListener('animationend', () => {
    illustration.classList.remove('is-replaying');
  });
  enhancement.hidden = false;
}

const preview = document.getElementById('publication-preview');
const previewButton = document.getElementById('preview-publication');
const previewResult = document.getElementById('preview-result');

previewButton.addEventListener('click', () => {
  previewResult.textContent = 'Preview complete. No observation was published.';
});
preview.hidden = false;

const header = document.getElementById('fixture-header');
const notice = document.getElementById('fixture-notice');
const dismiss = document.getElementById('dismiss-notice');
const workflowLink = document.getElementById('workflow-nav');

notice.hidden = false;
dismiss.addEventListener('click', () => {
  notice.hidden = true;
  workflowLink.focus();
});

if (typeof ResizeObserver === 'function') {
  const root = document.documentElement;
  const updateHeaderSize = () => {
    const size = header.getBoundingClientRect().height;
    root.style.setProperty('--fixture-header-size', `${size}px`);
  };

  root.dataset.persistentHeader = '';
  updateHeaderSize();
  new ResizeObserver(updateHeaderSize).observe(header);
}
