"use client";

import { useState } from "react";
import SocialIcon from "@/components/SocialIcon";

export default function EmailMenu({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      window.prompt("Copy this email address", email);
    }
  }

  return (
    <div className="email-menu">
      <a className="email-menu__trigger" href={`mailto:${email}`} aria-label="Email Sridhar Malladi" aria-haspopup="menu" aria-expanded={open} onClick={(event) => { event.preventDefault(); setOpen((value) => !value); }}>
        <SocialIcon name="gmail" />
      </a>
      {open && (
        <div className="email-menu__dropdown" role="menu">
          <a role="menuitem" href={`mailto:${email}`} onClick={() => setOpen(false)}>Send email</a>
          <button role="menuitem" type="button" onClick={copyEmail}>{copied ? "Copied email" : "Copy email"}</button>
        </div>
      )}
    </div>
  );
}
