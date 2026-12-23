export function selectText(element, focusTarget = element) {
  const selection = window.getSelection();
  if (!element?.isConnected || !selection) return false;

  focusTarget.focus({preventScroll: true});
  const range = document.createRange();
  range.selectNodeContents(element);
  selection.removeAllRanges();
  selection.addRange(range);
  return true;
}
