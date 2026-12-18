const ignoreClosedBy = document.querySelector('#ignore-closedby');
const preview = document.querySelector('#preview');
const draft = document.querySelector('#draft');
const draftText = document.querySelector('#draft-text');
const draftStatus = document.querySelector('#draft-status');
const discardDraft = document.querySelector('#discard-draft');

function connectDialog(dialog, trigger, closedBy) {
  trigger.addEventListener('click', () => {
    if (ignoreClosedBy.checked) {
      dialog.removeAttribute('closedby');
    } else {
      dialog.setAttribute('closedby', closedBy);
    }
    dialog.showModal();
  });
  dialog.addEventListener('close', () => trigger.focus());
}

function requestDraftClose(event) {
  if (draftText.value === '') {
    if (event.type === 'click') draft.close();
    return;
  }
  event.preventDefault();
  draftStatus.textContent = 'Changes are unsaved. Keep editing or discard them.';
  discardDraft.hidden = false;
}

connectDialog(preview, document.querySelector('#open-preview'), 'any');
connectDialog(draft, document.querySelector('#open-draft'), 'closerequest');
draft.addEventListener('cancel', requestDraftClose);
document.querySelector('#close-draft').addEventListener('click', requestDraftClose);
discardDraft.addEventListener('click', () => draft.close());
draft.addEventListener('close', () => {
  draftText.value = '';
  draftStatus.textContent = '';
  discardDraft.hidden = true;
});

const inlineHelp = document.querySelector('#inline-help');
const filter = document.querySelector('#filter');
const hint = document.querySelector('#filter-hint');
const probe = document.createElement('div');
probe.setAttribute('popover', 'hint');

function updateHelp() {
  if (probe.popover === 'hint' && !inlineHelp.checked) {
    hint.setAttribute('popover', 'hint');
    return;
  }
  hint.removeAttribute('popover');
}

function showHint() {
  if (hint.hasAttribute('popover')) hint.showPopover();
}

inlineHelp.addEventListener('change', updateHelp);
filter.addEventListener('focus', showHint);
filter.addEventListener('pointerenter', showHint);
updateHelp();
