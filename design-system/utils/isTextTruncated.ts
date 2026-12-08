const SUBPIXEL_TOLERANCE = 1;

const hasScrollOverflow = (element: HTMLElement) =>
  element.scrollWidth > element.clientWidth + SUBPIXEL_TOLERANCE ||
  element.scrollHeight > element.clientHeight + SUBPIXEL_TOLERANCE;

const UNCONSTRAINED_CLONE_STYLES = [
  'position:absolute',
  'left:-9999px',
  'top:0',
  'visibility:hidden',
  'pointer-events:none',
  'height:auto',
  'width:max-content',
  'max-width:none',
  'min-width:0',
  'flex:none',
  'white-space:nowrap',
  'overflow:visible',
  'display:inline-block',
].join(';');

// Flex-shrunk cells with text-overflow:ellipsis often report equal
// scroll/client widths. Measure a class-free clone on document.body so
// parent flex rules cannot stretch it back to the truncated width.
const hasClonedContentOverflow = (element: HTMLElement) => {
  const root = element.ownerDocument?.body;
  if (!root || !element.textContent) return false;

  const clone = element.cloneNode(true) as HTMLElement;
  clone.removeAttribute('class');
  clone.style.cssText = UNCONSTRAINED_CLONE_STYLES;
  const computed = element.ownerDocument.defaultView?.getComputedStyle(element);
  if (computed) {
    clone.style.font = computed.font;
    clone.style.letterSpacing = computed.letterSpacing;
    clone.style.textTransform = computed.textTransform;
  }
  root.appendChild(clone);
  try {
    return (
      clone.getBoundingClientRect().width >
      element.getBoundingClientRect().width + SUBPIXEL_TOLERANCE
    );
  } finally {
    clone.remove();
  }
};

/**
 * True when the element's text is cut off (ellipsis or clipped overflow).
 * Promoted to the DS from @atomic/atoms/Tooltip/logic/isElementOverflowing
 * (DES-587); that file should re-export this one when migrated.
 */
export const isTextTruncated = (element?: HTMLElement | null) => {
  if (!element) return false;
  if (hasScrollOverflow(element)) return true;
  try {
    return hasClonedContentOverflow(element);
  } catch {
    return false;
  }
};

export default isTextTruncated;
