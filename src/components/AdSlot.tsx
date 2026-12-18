'use client';

import { useEffect, useRef } from 'react';

interface AdSlotProps {
  enabled: boolean;
  code?: string;
  label?: string;
}

function appendParsedNodes(target: HTMLElement, html: string) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html;

  const nodes = Array.from(tpl.content.childNodes);
  for (const node of nodes) {
    if (node.nodeType === Node.ELEMENT_NODE && (node as Element).tagName === 'SCRIPT') {
      const orig = node as HTMLScriptElement;
      const script = document.createElement('script');
      for (const attr of Array.from(orig.attributes)) {
        script.setAttribute(attr.name, attr.value);
      }
      if (orig.textContent) {
        script.textContent = orig.textContent;
      }
      target.appendChild(script);
    } else {
      target.appendChild(node.cloneNode(true));
    }
  }
}

export function AdSlot({ enabled, code, label = 'Advertisement' }: AdSlotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trimmed = (code || '').trim();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.innerHTML = '';
    if (!enabled || !trimmed) return;
    appendParsedNodes(el, trimmed);
    return () => {
      el.innerHTML = '';
    };
  }, [enabled, trimmed]);

  if (!enabled || !trimmed) return null;

  return (
    <div className="ad-slot-wrapper" aria-label={label}>
      <div className="ad-slot-label">{label}</div>
      <div ref={containerRef} className="ad-slot-body" />
    </div>
  );
}

export function HeadAdInjector({
  enabled,
  code,
}: {
  enabled: boolean;
  code?: string;
}) {
  const trimmed = (code || '').trim();

  useEffect(() => {
    if (!enabled || !trimmed) return;
    const markerAttr = 'data-delhi-bajar-head-ad';
    const existing = document.head.querySelectorAll(`[${markerAttr}]`);
    existing.forEach((n) => n.remove());

    const tpl = document.createElement('template');
    tpl.innerHTML = trimmed;
    for (const node of Array.from(tpl.content.childNodes)) {
      if (node.nodeType !== Node.ELEMENT_NODE) continue;
      const orig = node as Element;
      let clone: Element;
      if (orig.tagName === 'SCRIPT') {
        const s = document.createElement('script');
        for (const attr of Array.from(orig.attributes)) {
          s.setAttribute(attr.name, attr.value);
        }
        if (orig.textContent) s.textContent = orig.textContent;
        clone = s;
      } else {
        clone = orig.cloneNode(true) as Element;
      }
      clone.setAttribute(markerAttr, '1');
      document.head.appendChild(clone);
    }

    return () => {
      document.head.querySelectorAll(`[${markerAttr}]`).forEach((n) => n.remove());
    };
  }, [enabled, trimmed]);

  return null;
}
