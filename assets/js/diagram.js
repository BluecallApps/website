// Responsive, local artwork: one Host and the three supported companion surfaces.
export function diagram(d,logo,icon,esc){
  return `<figure class="hero-visual connection-visual"><div class="ecosystem">
    <svg class="connection-lines" viewBox="0 0 600 550" preserveAspectRatio="none" fill="none" aria-hidden="true"><path d="M300 229V309M100 345V319Q100 309 110 309H490Q500 309 500 319V345M300 309V345"/><path class="connection-highlight" d="M300 229V309M100 345V319Q100 309 110 309H490Q500 309 500 319V345M300 309V345"/></svg>
    <div class="ecosystem-host"><div class="diagram-phone host-silhouette"><span class="camera-dot"></span>${logo()}<span class="diagram-sim">${icon('sim')} SIM</span></div><strong>${esc(d.home.host)}</strong><span>${esc(d.home.hostSub)}</span></div>
    <div class="connection-security">${icon('lock')}</div>
    <div class="ecosystem-clients">
      <div class="ecosystem-client"><div class="client-art"><div class="diagram-phone ios-silhouette"><span class="camera-island"></span>${logo()}<div class="diagram-call">${icon('phone')}</div><span class="home-line"></span></div></div><strong dir="ltr">iOS</strong></div>
      <div class="ecosystem-client"><div class="client-art"><div class="diagram-phone android-silhouette"><span class="camera-dot"></span>${logo()}<div class="diagram-call">${icon('phone')}</div><span class="home-line"></span></div></div><strong dir="ltr">Android</strong></div>
      <div class="ecosystem-client"><div class="client-art"><div class="diagram-laptop"><div class="laptop-screen">${logo()}</div><span class="laptop-base"></span></div></div><strong dir="ltr">Windows</strong></div>
    </div>
    <div class="diagram-transport"><button class="demo-path" data-demo="bluetooth" aria-label="${esc(d.home.bluetooth)}" aria-pressed="false">${icon('bluetooth')}</button><span>${esc(d.home.link)}</span><button class="demo-path" data-demo="wifi" aria-label="${esc(d.home.wifi)}" aria-pressed="false">${icon('wifi')}</button></div>
    </div><figcaption>${esc(d.common.illustration)}<br>${esc(d.common.diagramNote)}</figcaption></figure>`;
}
