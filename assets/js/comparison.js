export function comparison(d, logo, icon, esc) {
  const c = d.home.comparison;
  const column = (kind, title, tagline, delay) => `
    <article class="comparison-card comparison-${kind} reveal" style="--delay:${delay}ms" aria-labelledby="comparison-${kind}-title">
      <header class="comparison-card-heading">
        ${kind === 'bluecall' ? logo() : `<span class="comparison-adapter">${icon('sim')}</span>`}
        <div><h3 id="comparison-${kind}-title">${esc(title)}</h3><p>${esc(tagline)}</p></div>
      </header>
      ${c.pillars.map(p => `<div class="comparison-entry">
        <span class="comparison-badge" aria-hidden="true">${icon(kind === 'bluecall' ? 'check' : 'minus')}</span>
        <div><h4>${esc(p.title)}</h4><p>${esc(p[kind])}</p></div>
      </div>`).join('')}
    </article>`;
  return `<section id="comparison" class="section comparison" aria-labelledby="comparison-title">
    <div class="wrap">
      <div class="section-heading comparison-heading reveal">
        <p class="eyebrow">${esc(c.eyebrow)}</p>
        <h2 id="comparison-title">${esc(c.title)}</h2>
        <p>${esc(c.intro)}</p>
      </div>
      <div class="comparison-grid">
        ${column('bluecall', 'BlueCall', c.bluecallTagline, 0)}
        ${column('dongle', c.dongleTitle, c.dongleTagline, 90)}
      </div>
      <p class="comparison-note">${esc(c.note)}</p>
    </div>
  </section>`;
}
