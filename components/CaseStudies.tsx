import Image from 'next/image';
import Icon from './Icon';
import Stagger from './Stagger';
import { allCases, cases, type CaseStudy } from '@/content/site';

// One cover recipe: fine vertical ribs and a light streak over a gradient that always passes through the brand blue.
const cover = ([deep, accent]: CaseStudy['cover']) =>
  'repeating-linear-gradient(90deg, rgba(255,255,255,.07) 0 2px, rgba(255,255,255,0) 2px 13px), ' +
  'linear-gradient(105deg, rgba(255,255,255,0) 38%, rgba(255,255,255,.16) 50%, rgba(255,255,255,0) 62%), ' +
  `linear-gradient(125deg, ${deep} 0%, #5677e1 52%, ${accent} 100%)`;

export default function CaseStudies() {
  return (
    <section id="work" className="work">
      <div className="wrap">
        <div className="split sec-head">
          <h2 className="sec-h">Case studies</h2>
          <a className="work-all" href={allCases}>
            All case studies
          </a>
        </div>
        <Stagger className="work-grid">
          {cases.map((c) => (
            <article key={c.client} className="cs-card">
              <div className="cs-cover" style={{ background: cover(c.cover) }}>
                {c.image ? (
                  <Image src={c.image.src} alt={c.image.alt} fill sizes="(max-width: 700px) 100vw, (max-width: 1020px) 50vw, 360px" />
                ) : (
                  <>
                    <div className="cs-top">
                      <span>CloudPro AI</span>
                      <span className="cs-tools">
                        {c.tools.map((t) => (
                          <span key={t}>{t}</span>
                        ))}
                      </span>
                    </div>
                    <div>
                      <p className="cs-stat">{c.stat}</p>
                      <p className="cs-stat-l">{c.statLabel}</p>
                    </div>
                  </>
                )}
              </div>
              <p className="cs-client">{c.client}</p>
              <h3 className="cs-title">{c.title}</h3>
              <p className="cs-body">{c.body}</p>
              <a className="cs-more" href={c.href} aria-label={`Read the story: ${c.title}`}>
                Read the story
                <Icon name="arrowRight" size={14} stroke={1.8} />
              </a>
            </article>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
