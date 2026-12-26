import { useLayoutEffect, useRef, type TextareaHTMLAttributes } from 'react';

// About three lines of text.
const minimumHeight = 72;

// A textarea the user can enlarge, but never shrink below its own text.
export function GrowingTextarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const textarea = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const element = textarea.current;
    if (!element) return;
    const chosenHeight = element.style.height;
    // Collapse it for a moment to measure how tall the text really is.
    element.style.minHeight = '0';
    element.style.height = '0';
    const border = element.offsetHeight - element.clientHeight;
    const contentHeight = element.scrollHeight + border;
    element.style.height = chosenHeight;
    element.style.minHeight = `${Math.max(minimumHeight, contentHeight)}px`;
  }, [props.value]);

  return <textarea ref={textarea} {...props} />;
}
