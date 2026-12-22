import Icon from './Icon';
import StackMotion from './StackMotion';
import AgentScene from './scenes/AgentScene';
import AppScene from './scenes/AppScene';
import DataScene from './scenes/DataScene';
import EngineerScene from './scenes/EngineerScene';
import { services } from '@/content/services';

const SCENES = [AgentScene, AppScene, DataScene, EngineerScene];

const GLYPHS = [
  [
    <><path d="M6 8h8a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-3a3 3 0 0 1 3-3zM10 4v4M7.5 12.5h.01M12.5 12.5h.01" /></>,
    <><path d="M4 5h12v8H9l-4 3v-3H4z" /></>,
    <><path d="M4 10.5 8 14l8-8" /></>,
  ],
  [
    <><rect x="6" y="2.5" width="8" height="15" rx="2" /> <path d="M9 15h2" /></>,
    <><rect x="2.5" y="4" width="15" height="12" rx="2" /> <path d="M2.5 7.5h15" /></>,
    <><path d="M3 4h2l2 9h8l2-6H6" /> <circle cx="8" cy="16.5" r="1" /> <circle cx="14" cy="16.5" r="1" /></>,
  ],
  [
    <><ellipse cx="10" cy="5" rx="6" ry="2.5" /> <path d="M4 5v10c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V5M4 10c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5" /></>,
    <><path d="M4 16V9M8 16V5M12 16v-5M16 16V7" /></>,
    <><path d="M6 15h8.5a3.5 3.5 0 0 0 .4-7A5 5 0 0 0 5.3 9.5 2.8 2.8 0 0 0 6 15z" /></>,
  ],
  [
    <><path d="M7 6 3 10l4 4M13 6l4 4-4 4" /></>,
    <><circle cx="6" cy="5" r="2" /> <circle cx="6" cy="15" r="2" /> <circle cx="14" cy="9" r="2" /> <path d="M6 7v6M14 11c0 2-2 3-6 3.5" /></>,
    <><circle cx="7.5" cy="7" r="2.5" /> <circle cx="13.5" cy="8" r="2" /> <path d="M3 16c.5-2.5 2.3-4 4.5-4s4 1.5 4.5 4M12 12.5c2 0 3.6 1.2 4 3.5" /></>,
  ],
];

export default function WhatWeDo() {
  return (
    <section id="what" className="what">
      <div className="split sec-head">
        <h2 className="sec-h">What we do</h2>
        <p className="what-lead">Four things companies call us for.</p>
      </div>
      <StackMotion>
        {services.map((s, i) => {
          const Scene = SCENES[i];
          return (
            <article key={s.tag} className="wd-card">
              <div className="wd-txt">
                <p className="wd-pill">{s.tag}</p>
                <h3 className="wd-h">
                  {s.title} <span className="wd-acc">{s.accent}</span>
                </h3>
                <p className="wd-p">{s.body}</p>
                <div className="wd-foot">
                  <div className="wd-ics" aria-hidden="true">
                    {GLYPHS[i].map((glyph, k) => (
                      <i key={k}>
                        <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                          {glyph}
                        </svg>
                      </i>
                    ))}
                  </div>
                  <p className="wd-proof">
                    <b>{s.proof[0]}</b> {s.proof[1]}
                  </p>
                  <div className="wd-btns">
                    <a className="wd-b1" href="#contact">
                      {s.cta}
                      <Icon name="arrowRight" size={14} stroke={1.8} />
                    </a>
                    <a className="wd-b2" href={s.more.href}>
                      {s.more.label}
                    </a>
                  </div>
                </div>
              </div>
              <div className="wd-art" aria-hidden="true">
                <Scene />
              </div>
            </article>
          );
        })}
      </StackMotion>
    </section>
  );
}
