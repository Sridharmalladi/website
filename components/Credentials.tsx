"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { credentials } from "@/config/credentials";

export default function Credentials() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const active = credentials.find(item => item.id === selected);
  return <aside className="credentials" aria-label="Certifications" data-open={open} onKeyDown={event => {
    if (event.key === "Escape") { setOpen(false); setSelected(null); toggle.current?.focus(); }
  }}>
    <button ref={toggle} className="credentials__tab" type="button" aria-expanded={open} aria-controls="credential-list" onClick={() => setOpen(!open)}>{open ? "Close certifications ×" : "Certifications"}</button>
    <div className="credentials__panel" id="credential-list" data-lenis-prevent>
      <h2>Certifications</h2>
      <p className="credentials__hint">Learning, put into practice.</p>
      <ul className="credentials__list" onMouseLeave={() => setSelected(null)}>
        {credentials.map(item => <li key={item.id} data-status={item.status} data-issuer={item.issuer} onMouseEnter={() => setSelected(item.id)} onFocus={() => setSelected(item.id)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setSelected(null); }}>
          {item.href ? <a href={item.href} target="_blank" rel="noopener noreferrer" aria-label={`${item.name}, ${item.kind}, opens in a new tab`} aria-describedby={`credential-${item.id}`}><Image src={`/logos/${item.issuer}.svg`} width={40} height={40} alt="" /><span className="credentials__mobile-name">{item.name}</span></a> : <span className="credentials__logo" aria-describedby={`credential-${item.id}`}><Image src={`/logos/${item.issuer}.svg`} width={40} height={40} alt="" /><span className="credentials__mobile-name">{item.name}</span></span>}
          <div className="credentials__description" id={`credential-${item.id}`}><strong>{item.name}</strong><span>{item.kind}</span><p>{item.description}</p></div>
        </li>)}
      </ul>
    </div>
    {active && <div className="credentials__tooltip" aria-hidden="true"><span>{active.kind}</span><strong>{active.name}</strong><p>{active.description}</p>{active.href && <small>Click the logo to view credential ↗</small>}</div>}
  </aside>;
}
