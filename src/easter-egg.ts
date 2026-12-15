const sequence = 'old';
let matched = 0;
let lastKey = 0;

function reset(): void {
  matched = 0;
}

addEventListener('blur', reset);
addEventListener('focusin', reset);
addEventListener('pagehide', reset);
addEventListener('keydown', event => {
  if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey ||
      event.composedPath().some(node => node instanceof HTMLElement &&
        (node.isContentEditable || node.matches('input, textarea, select, [role="textbox"], [role="combobox"]')))) {
    reset();
    return;
  }
  if (event.repeat || event.key === 'Shift') return;
  if (event.timeStamp - lastKey > 2000) reset();
  lastKey = event.timeStamp;
  const key = event.key.toLowerCase();
  matched = key === sequence[matched] ? matched + 1 : Number(key === sequence[0]);
  if (matched === sequence.length) {
    reset();
    location.assign(document.documentElement.lang === 'de' ? '/old/de/' : '/old/');
  }
});
