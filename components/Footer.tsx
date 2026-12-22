import Image from 'next/image';
import Icon, { type IconName } from './Icon';
import { footer } from '@/content/site';
import { site } from '@/lib/site';

type Link = { label: string; href: string };

const [linkedin, youtube] = site.profiles;
const social: (Link & { icon: IconName })[] = [
  { label: 'LinkedIn', href: linkedin, icon: 'linkedin' },
  { label: 'YouTube', href: youtube, icon: 'youtube' },
  { label: 'Email us', href: `mailto:${site.email}`, icon: 'mail' },
];

function Tile({ label, href, tone }: Link & { tone: string }) {
  return (
    <a className={`cta-tile ${tone}`} href={href}>
      <span className="ct-t">
        <i>{label}</i>
        <i aria-hidden="true">{label}</i>
      </span>
      <span className="ct-a">
        <Icon name="arrowUpRight" size={22} />
        <Icon name="arrowUpRight" size={22} />
      </span>
    </a>
  );
}

function Column({ title, links, id }: { title: string; links: Link[]; id?: string }) {
  return (
    <div id={id}>
      <h3 className="ft-h">{title}</h3>
      <ul className="ft-ul">
        {links.map((l) => (
          <li key={l.label}>
            <a href={l.href}>{l.label}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  return (
    <footer id="contact" className="ft">
      <div className="wrap">
        <div className="ft-cta">
          <h2>Bring us your hardest problem.</h2>
          <div className="ft-tiles">
            <Tile label="Start a project" href={`mailto:${site.email}`} tone="cta-light" />
            <Tile label="See what we build" href="#what" tone="cta-blue" />
          </div>
        </div>
        <div className="split ft-touch">
          <a href="#top" aria-label="CloudPro AI home">
            <Image src="/logo-light.png" alt="CloudPro AI" width={140} height={30} />
          </a>
          <address>
            <b>Get in touch</b>
            <a href={`tel:${site.phone.replace(/[^+\d]/g, '')}`}>{site.phone}</a>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </address>
        </div>
        <div className="ft-cols">
          <div className="ft-stack">
            <Column title="Company" links={footer.company} />
            <Column title="Resources" links={footer.resources} />
          </div>
          <Column title="Services" links={footer.services.map((label) => ({ label, href: '#what' }))} />
          <div id="industries">
            <h3 className="ft-h">Industries</h3>
            <ul className="ft-ul">
              {footer.industries.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="ft-h">Offices</h3>
            <ul className="ft-ul">
              {footer.offices.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="ft-h">Connect with us</h3>
            <ul className="ft-ul">
              {social.map((s) => (
                <li key={s.label}>
                  <a href={s.href}>
                    <Icon name={s.icon} size={15} />
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="ft-row">
          <p className="ft-partners">
            Partners
            {footer.partners.map((p) => (
              <span key={p}>{p}</span>
            ))}
          </p>
          <p className="ft-legal">
            <a href="#">Privacy policy</a>
            <a href="#">Terms</a>
          </p>
        </div>
        <p className="ft-copy">© 2026 CloudPro AI. 250+ engineers in four time zones.</p>
      </div>
    </footer>
  );
}
