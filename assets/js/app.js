import { bidiText } from './bidi.js?v=host179r1';
import {render} from './render.js?v=host189client192r2';
import {config} from './config.js?v=host189client192r2';
import {mountPricing} from './pricing.js?v=host179r1';
const languages=['en','ar','ur','tr'];
const page=document.body.dataset.page;
const cache=new Map();
let active='en', request=0, observer, scrollCleanup;
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function stored(key){try{return localStorage.getItem(key);}catch{return null;}}
function save(key,value){try{localStorage.setItem(key,value);}catch{}}
async function dictionary(lang){if(!cache.has(lang)){const r=await fetch(`assets/js/locales/${lang}.json?v=host189client192`);if(!r.ok)throw new Error('Language unavailable');cache.set(lang,await r.json());}return cache.get(lang);}
function localizedLinks(){document.querySelectorAll('a[href]').forEach(a=>{const raw=a.getAttribute('href');if(!raw||/^(https?:|mailto:|tel:)/.test(raw)||a.hasAttribute('download'))return;const u=new URL(raw,location.href);if(u.pathname.endsWith('.html')||raw.startsWith('#')){u.searchParams.set('lang',active);a.href=u.pathname+u.search+u.hash;}});}
function mount(d){
  observer?.disconnect();scrollCleanup?.();
  document.getElementById('language').value=active;
  document.getElementById('language').addEventListener('change',e=>change(e.target.value));
  document.getElementById('theme').addEventListener('click',()=>{const dark=document.documentElement.dataset.theme?document.documentElement.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.dataset.theme=dark?'light':'dark';save('bluecall-theme',dark?'light':'dark');});
  document.querySelectorAll('[data-demo]').forEach(button=>button.addEventListener('click',()=>{const isSelected=button.getAttribute('aria-pressed')==='true';document.querySelectorAll('[data-demo]').forEach(b=>b.setAttribute('aria-pressed','false'));button.setAttribute('aria-pressed',String(!isSelected));document.querySelector('.diagram-transport>span').textContent=bidiText(isSelected?d.home.link:d.home[button.dataset.demo], ['ar','ur'].includes(active));}));
  document.getElementById('menu').addEventListener('click',e=>{const button=e.currentTarget;const open=button.getAttribute('aria-expanded')!=='true';button.setAttribute('aria-expanded',String(open));document.getElementById('navigation').classList.toggle('is-open',open);});
  const tabs=[...document.querySelectorAll('[data-platform]')];
  const selectTab=(tab,focus=false)=>{tabs.forEach(t=>{const selected=t===tab;t.setAttribute('aria-selected',String(selected));t.tabIndex=selected?0:-1;document.getElementById('panel-'+t.dataset.platform).hidden=!selected;});const index=tabs.indexOf(tab);document.querySelector('.tab-indicator').style.transform=`translateX(${(document.dir==='rtl'?-1:1)*index*100}%)`;if(focus)tab.focus();};
  tabs.forEach(tab=>{tab.addEventListener('click',()=>selectTab(tab));tab.addEventListener('keydown',e=>{let i=tabs.indexOf(tab);const rtl=document.dir==='rtl';if(e.key==='ArrowRight')i+=rtl?-1:1;else if(e.key==='ArrowLeft')i+=rtl?1:-1;else if(e.key==='Home')i=0;else if(e.key==='End')i=tabs.length-1;else return;e.preventDefault();selectTab(tabs[(i+tabs.length)%tabs.length],true);});});
  const detected=/^Mac/.test(navigator.platform)&&navigator.maxTouchPoints<=1?'macos':/^Win/.test(navigator.platform)?'windows':/Android/i.test(navigator.userAgent)?'android':'ios';
  const requested=new URLSearchParams(location.search).get('platform');
  const initial=[requested,stored('bluecall-platform'),detected].find(value=>tabs.some(t=>t.dataset.platform===value));if(tabs.some(t=>t.dataset.platform===initial))selectTab(tabs.find(t=>t.dataset.platform===initial));tabs.forEach(t=>t.addEventListener('click',()=>save('bluecall-platform',t.dataset.platform)));
  document.querySelectorAll('.copy-hash').forEach(b=>b.addEventListener('click',async()=>{const input=document.getElementById('hash-'+b.dataset.copy);try{await navigator.clipboard.writeText(config[b.dataset.copy].sha256);document.getElementById('copy-status').textContent=d.common.copied;b.setAttribute('aria-label',d.common.copied);}catch{input.focus();input.select();document.getElementById('copy-status').textContent=d.common.copyFail;}}));
  // Native disclosures remain operable without scripts; animate content only.
  document.querySelectorAll('details').forEach(el=>el.addEventListener('toggle',()=>{if(el.open&&!reduce())el.querySelector('.disclosure-body')?.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'translateY(0)'}],{duration:240,easing:'cubic-bezier(0.22,1,0.36,1)'});}));
  document.querySelectorAll('details>summary').forEach(summary=>summary.addEventListener('click',()=>{if(reduce())return;const detail=summary.parentElement;const siblings=[...detail.parentElement.children];const later=siblings.slice(siblings.indexOf(detail)+1);if(!later.length&&detail.parentElement.classList.contains('guide-section')){let next=detail.parentElement.nextElementSibling;while(next){later.push(next);next=next.nextElementSibling;}}const before=later.map(el=>({el,top:el.getBoundingClientRect().top}));requestAnimationFrame(()=>before.forEach(({el,top})=>{const now=el.getBoundingClientRect().top;if(Math.min(now,top)<innerHeight+100&&Math.max(now,top)>0&&now!==top)el.animate([{transform:`translateY(${top-now}px)`},{transform:'translateY(0)'}],{duration:280,easing:'cubic-bezier(0.22,1,0.36,1)'});}));}));
  if('IntersectionObserver'in window&&!reduce()){observer=new IntersectionObserver(entries=>{entries.forEach(({isIntersecting,target})=>{if(isIntersecting){target.classList.add('visible');observer.unobserve(target);}});},{threshold:.08});document.querySelectorAll('.reveal').forEach(el=>{el.classList.add('will-reveal');observer.observe(el);el.addEventListener('transitionend',()=>el.style.willChange='auto',{once:true});});}
  const visual=document.querySelector('.hero-visual');if(visual&&!reduce()){let queued=false;const onScroll=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{const inRange=scrollY<1000;visual.style.willChange=inRange?'transform':'auto';visual.style.transform=`translateY(${Math.min(scrollY,1000)*.035}px)`;queued=false;});};addEventListener('scroll',onScroll,{passive:true});scrollCleanup=()=>removeEventListener('scroll',onScroll);}
  localizedLinks();
  mountPricing(d);
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.getElementById('menu')?.setAttribute('aria-expanded','false');document.getElementById('navigation')?.classList.remove('is-open');}});
async function change(lang,initial=false){if(!languages.includes(lang))lang='en';const generation=++request;const select=document.getElementById('language');try{const d=await dictionary(lang);if(generation!==request)return;const focused=select===document.activeElement;const animate=!initial&&!reduce();if(animate)await document.getElementById('site').animate([{opacity:1},{opacity:0}],{duration:120,easing:'cubic-bezier(0.4,0,0.2,1)'}).finished;if(generation!==request)return;active=lang;document.documentElement.lang=lang;document.documentElement.dir=['ar','ur'].includes(lang)?'rtl':'ltr';document.getElementById('site').innerHTML=render(d,page);document.title=`BlueCall · ${page==='home'?d.home.title.replace('\n',' '):d.nav[page]||d[page].title.replace('\n',' ')}`;document.querySelector('meta[name="description"]').content=page==='home'?d.home.intro:d[page].intro;const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState({},'',url);save('bluecall-language',lang);mount(d);if(focused)document.getElementById('language').focus();if(animate)document.getElementById('site').animate([{opacity:0},{opacity:1}],{duration:180,easing:'cubic-bezier(0.4,0,0.2,1)'});if(initial&&location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());}catch{if(select)select.value=active;const status=document.getElementById('site-status');status.textContent=cache.get(active)?.common.languageError||'Language could not load. Please retry.';}}
const chosen=new URLSearchParams(location.search).get('lang')||stored('bluecall-language')||'en';
// Read the current static catalog on each page load, even if module files are cached.
// Offline or invalid catalogs retain the bundled, verified release configuration.
async function refreshReleaseCatalog(){
 try{
  const response=await fetch('releases.json',{cache:'no-store',signal:AbortSignal.timeout(4000)});
  if(!response.ok)return;
  const catalog=await response.json();if(catalog.schema_version!==1)return;
  const updates={};
  for(const id of ['host','android']){
   const r=catalog.releases?.[id],role=id==='host'?'host':'client';
   if(!r||r.platform!=='android'||r.role!==role||r.channel!=='production'||r.download_status!=='ready'||!Number.isSafeInteger(r.build)||r.build<config[id].build||typeof r.version!=='string'||!r.version.trim()||typeof r.sha256!=='string'||!/^[a-f0-9]{64}$/.test(r.sha256)||r.signer_certificate_sha256!==config[id].certificateSha256)return;
   const url=new URL(r.download_url);if(url.protocol!=='https:'||url.username||url.password||url.port&&url.port!=='443'||!['bluecall.store','github.com','objects.githubusercontent.com'].includes(url.hostname))return;
   updates[id]={url:url.origin===config.origin?url.pathname+url.search:url.href,version:r.version,build:r.build,sha256:r.sha256};
  }
  const w=catalog.releases?.windows;
  if(w?.platform==='windows'&&w.role==='client'&&['production','preview'].includes(w.channel)&&w.download_status==='ready'&&/^\d+\.\d+\.\d+$/.test(w.version)&&/^[a-f0-9]{64}$/.test(w.sha256)&&Number.isSafeInteger(w.size_bytes)&&w.size_bytes>0&&w.size_bytes<=200*1024*1024){
   const url=new URL(w.download_url),old=config.windows.version.split('.').map(Number),next=w.version.split('.').map(Number);
   const newer=next[0]>old[0]||next[0]===old[0]&&(next[1]>old[1]||next[1]===old[1]&&next[2]>=old[2]);
   if(newer&&url.origin===config.origin&&!url.username&&!url.password&&url.pathname.endsWith('.zip'))updates.windows={url:url.pathname+url.search,version:w.version,sha256:w.sha256,build:null};
  }
  const mac=catalog.releases?.macos;
  if(mac?.platform==='macos'&&mac.role==='client'&&['preview','production'].includes(mac.channel)&&mac.download_status==='ready'&&/^\d+\.\d+\.\d+$/.test(mac.version)&&/^[a-f0-9]{64}$/.test(mac.sha256)&&Number.isSafeInteger(mac.size_bytes)&&mac.size_bytes>0&&mac.size_bytes<=200*1024*1024){
   const url=new URL(mac.download_url),old=config.macos.version.split('.').map(Number),next=mac.version.split('.').map(Number);
   const newer=next[0]>old[0]||next[0]===old[0]&&(next[1]>old[1]||next[1]===old[1]&&next[2]>=old[2]);
   if(newer&&url.origin===config.origin&&!url.hash&&url.pathname.startsWith('/downloads/')&&!url.username&&!url.password&&url.pathname.endsWith('.zip'))updates.macos={url:url.pathname+url.search,version:mac.version,sha256:mac.sha256,build:null};
  }
  for(const [id,release]of Object.entries(updates))Object.assign(config[id],release);
 }catch{}
}
await refreshReleaseCatalog();
change(languages.includes(chosen)?chosen:'en',true);
