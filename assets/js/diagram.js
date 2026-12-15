// Two native SIMs on the main phone, plus two Host SIMs through BlueCall.
export function diagram(d,logo,icon,esc){
  const sims=()=>`<div class="four-sim-pair" dir="ltr"><span>${icon('sim')}1</span><span>${icon('sim')}2</span></div>`;
  return `<figure class="hero-visual four-sim-visual"><div class="four-sim-total">${esc(d.home.fourSimTotal)}</div><div class="four-sim-phones">
    <div class="four-sim-device"><div class="diagram-phone ios-silhouette"><span class="camera-island"></span>${logo()}${sims()}<div class="diagram-call">${icon('phone')}</div><span class="home-line"></span></div><strong>${esc(d.home.primaryPhone)}</strong><span>${esc(d.home.nativeSims)}</span></div>
    <span class="four-sim-plus" aria-hidden="true">+</span>
    <div class="four-sim-device"><div class="diagram-phone host-silhouette"><span class="camera-dot"></span>${logo()}${sims()}<span class="home-line"></span></div><strong>${esc(d.home.host)}</strong><span>${esc(d.home.hostSims)}</span></div>
    </div><p class="four-sim-pocket">${esc(d.home.pocketNote)}</p>
    <div class="diagram-transport"><button class="demo-path" data-demo="bluetooth" aria-label="${esc(d.home.bluetooth)}" aria-pressed="false">${icon('bluetooth')}</button><span>${esc(d.home.link)}</span><button class="demo-path" data-demo="wifi" aria-label="${esc(d.home.wifi)}" aria-pressed="false">${icon('wifi')}</button></div>
    <div class="pc-companion"><div class="pc-companion-icon" aria-hidden="true">${icon('laptop')}</div><div><p class="eyebrow">${esc(d.home.pcLabel)}</p><strong>${esc(d.home.pcTitle)}</strong><p>${esc(d.home.pcText)}</p></div></div>
    <figcaption>${esc(d.home.twoPlusTwoNote)}<br>${esc(d.common.diagramNote)}</figcaption></figure>`;
}
