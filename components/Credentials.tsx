"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { credentials } from "@/config/credentials";

const credentialPriority = [
  "3b13f0b3-06f3-48d5-9b5b-12c9a63c430c",
  "68c217f4-a6d9-4f18-9540-d850a38716b1",
  "cd28a6ae-3db2-4c62-90e5-64545d22d866",
  "85375bf5a1ecdeaf2dcdfcd9e4bca7d2",
  "27860c7e2e19aaf76e9262071a17aa99",
  "90c2b283a5e95e3f89ba65028afb0e02",
  "3222400de457903cadceba1f3c07687a",
  "4089e412442a5ec2a42888977dc631b2",
  "6e2a6e30e77204bdc6589def1a81e570",
  "1LLHQTNGHPIN",
  "Z3365PGBBZDU",
  "hf-agents",
  "hf-mcp",
  "aws-agents",
  "L397XILFSXES",
  "SS2Z9R2R84YL",
  "JQK6I5QWAIK1",
  "7H8HVANRGCHT",
  "NW1X2D32JLVN",
  "aws-mlops",
];

export default function Credentials() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [previewPosition, setPreviewPosition] = useState({ top: 0, left: 0 });
  const toggle = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const active = credentials.find(item => item.id === selected);
  const orderedCredentials = [...credentials].sort((a, b) => credentialPriority.indexOf(a.id) - credentialPriority.indexOf(b.id));
  const showPreview = (id: string, element: HTMLElement) => {
    const tile = element.getBoundingClientRect();
    const panelLeft = panel.current?.getBoundingClientRect().left ?? tile.left;
    setPreviewPosition({
      top: Math.max(12, Math.min(tile.top, window.innerHeight - 220)),
      left: Math.max(12, panelLeft - 306),
    });
    setSelected(id);
  };
  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) { setOpen(false); setSelected(null); }
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, []);
  useEffect(() => {
    if (!open || !window.matchMedia("(max-width: 900px)").matches) return;
    window.dispatchEvent(new CustomEvent("portfolio:scroll-lock", { detail: true }));
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.dispatchEvent(new CustomEvent("portfolio:scroll-lock", { detail: false }));
      document.documentElement.style.overflow = "";
    };
  }, [open]);
  const close = () => { setOpen(false); setSelected(null); toggle.current?.focus(); };
  return <aside ref={root} className="credentials" aria-label="Certifications" data-open={open} onKeyDown={event => {
    if (event.key === "Escape") { setOpen(false); setSelected(null); toggle.current?.focus(); }
  }}>
    <div className="credentials__backdrop" aria-hidden="true" onClick={() => { setOpen(false); setSelected(null); }} />
    <button ref={toggle} className="credentials__tab" type="button" aria-expanded={open} aria-controls="credential-list" onClick={() => setOpen(!open)}>{open ? "Close certifications ×" : "Certifications"}</button>
    <div ref={panel} className="credentials__panel" id="credential-list" data-lenis-prevent onScroll={() => setSelected(null)}>
      <div className="credentials__panel-head">
        <button className="credentials__close" type="button" aria-label="Close certifications" onClick={close}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6" /></svg></button>
        <h2>Certifications</h2>
        <p className="credentials__hint">Learning, put into practice.</p>
      </div>
      <ul className="credentials__list">
        {orderedCredentials.map(item => <li key={item.id} data-status={item.status} data-issuer={item.issuer} onMouseEnter={event => showPreview(item.id, event.currentTarget)} onFocus={event => showPreview(item.id, event.currentTarget)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setSelected(null); }}>
          {item.href ? <a href={item.href} target="_blank" rel="noopener noreferrer" aria-label={`${item.name}, ${item.kind}, opens in a new tab`} aria-describedby={`credential-${item.id}`}><Image src={`/logos/${item.issuer}.svg`} width={40} height={40} alt="" /><span className="credentials__mobile-name">{item.name}</span></a> : <span className="credentials__logo" aria-describedby={`credential-${item.id}`}><Image src={`/logos/${item.issuer}.svg`} width={40} height={40} alt="" /><span className="credentials__mobile-name">{item.name}</span></span>}
          <div className="credentials__description" id={`credential-${item.id}`}><strong>{item.name}</strong><span>{item.kind}</span><p>{item.description}</p></div>
        </li>)}
      </ul>
    </div>
    {active && <div className="credentials__tooltip" style={previewPosition}><span>{active.kind}</span><strong>{active.name}</strong><p>{active.description}</p>{active.href ? <a href={active.href} target="_blank" rel="noopener noreferrer">Open certificate</a> : null}</div>}
  </aside>;
}
