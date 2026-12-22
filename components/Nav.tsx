'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import Icon from './Icon';
import { nav, productUrl } from '@/content/site';
import { site } from '@/lib/site';

const [linkedin, youtube] = site.profiles;

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [docked, setDocked] = useState(false);
  const close = () => setOpen(false);

  // The bar shrinks into a pill once the page has moved.
  useEffect(() => {
    const onScroll = () => setDocked(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="nbh">
      <div className={docked ? 'nb dock' : 'nb'}>
        <a className="nb-logo" href="#top" aria-label="CloudPro AI home">
          <Image src="/logo.png" alt="CloudPro AI" width={140} height={30} priority />
        </a>
        <nav className="nb-links" aria-label="Main">
          <div className="nd">
            <button type="button" className="nl" aria-haspopup="true">
              Services
              <Icon name="chevronDown" size={9} />
            </button>
            <div className="dd">
              <div className="ddp ddp-2">
                {nav.services.map((s) => (
                  <a key={s.name} className="ddi" href="#what">
                    <b>{s.name}</b>
                    <span>{s.line}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
          <div className="nd">
            <button type="button" className="nl" aria-haspopup="true">
              Our product
              <Icon name="chevronDown" size={9} />
            </button>
            <div className="dd">
              <div className="ddp ddp-1">
                <a className="ddi" href={productUrl}>
                  <b>Data2Insights</b>
                  <span>Our own product. From data to decision in seconds.</span>
                </a>
              </div>
            </div>
          </div>
          <a className="nl" href="#work">
            Case studies
          </a>
          <a className="nl" href="#industries">
            Industries
          </a>
        </nav>
        <div className="nb-r">
          <a className="nb-ghost" href="#contact">
            Let&apos;s talk
          </a>
          <a className="nb-go" href="#contact">
            Start a project
            <Icon name="arrowUpRight" size={12} stroke={1.9} />
          </a>
          <button
            type="button"
            className="burger nb-burger"
            onClick={() => setOpen(!open)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="site-menu"
          >
            {open ? <Icon name="close" size={20} /> : <Icon name="menu" size={28} />}
          </button>
        </div>
        {open && (
          <div className="menu" id="site-menu" data-lenis-prevent>
            <div className="menu-cols">
              <div className="menu-pitch">
                <p className="menu-title">Bring us the problem. Leave with software that runs.</p>
                <a className="menu-mail" href={`mailto:${site.email}`}>
                  <Icon name="mail" size={15} />
                  {site.email}
                </a>
                <a className="pill-cta" href="#contact" onClick={close}>
                  Start a project
                  <Icon name="arrowUpRight" size={13} stroke={1.9} />
                </a>
              </div>
              <nav aria-label="Menu" className="menu-col">
                <p className="menu-head">Navigation</p>
                {nav.menu.map((l) => (
                  <a key={l.href} className="menu-link" href={l.href} onClick={close}>
                    {l.label}
                  </a>
                ))}
              </nav>
              <div className="menu-col">
                <p className="menu-head">Services</p>
                {nav.services.map((s) => (
                  <a key={s.name} className="menu-link" href="#what" onClick={close}>
                    {s.name}
                  </a>
                ))}
              </div>
            </div>
            <div className="menu-end">
              <a className="soc" href={linkedin} aria-label="LinkedIn">
                <Icon name="linkedin" size={14} />
              </a>
              <a className="soc" href={youtube} aria-label="YouTube">
                <Icon name="youtube" size={14} />
              </a>
              <a className="soc" href={`mailto:${site.email}`} aria-label="Email">
                <Icon name="mail" size={14} />
              </a>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
