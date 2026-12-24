import {header,footer} from './render.js';
import {copy} from './account-copy.js';
import {pageContent,accountDetails,route} from './account-ui.js';
import {currentUser,signIn,signOut,sendVerification,resetPassword,readAccount} from './firebase-account.js';
import {startCheckout} from './checkout-adapter.js';
const query=new URLSearchParams(location.search),page=document.body.dataset.page;
let lang=['en','ar','tr','ur'].includes(query.get('lang'))?query.get('lang'):'en';
const plan=['monthly','annual'].includes(query.get('plan'))?query.get('plan'):'monthly';
const t=copy(lang),d=await fetch(`assets/js/locales/${lang}.json`).then(r=>r.json());
document.documentElement.lang=lang;document.documentElement.dir=['ar','ur'].includes(lang)?'rtl':'ltr';
document.title=`${t[page]||'BlueCall'} | BlueCall`;
document.getElementById('site').innerHTML=header(d,page)+pageContent(page,lang,plan)+footer(d);
document.getElementById('language').value=lang;
document.getElementById('language').onchange=e=>{query.set('lang',e.target.value);location.search=query.toString();};
document.getElementById('theme').onclick=()=>{const dark=document.documentElement.dataset.theme?document.documentElement.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;const theme=dark?'light':'dark';document.documentElement.dataset.theme=theme;try{localStorage.setItem('bluecall-theme',theme);}catch{}};
document.getElementById('menu').onclick=e=>{const open=e.currentTarget.getAttribute('aria-expanded')!=='true';e.currentTarget.setAttribute('aria-expanded',String(open));document.getElementById('navigation').classList.toggle('is-open',open);};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.getElementById('menu').setAttribute('aria-expanded','false');document.getElementById('navigation').classList.remove('is-open');}});
document.querySelectorAll('a[href]').forEach(a=>{const u=new URL(a.href);if(u.origin===location.origin&&!a.hasAttribute('download')){u.searchParams.set('lang',lang);a.href=u.pathname+u.search+u.hash;}});
const message=document.getElementById('message');
function showError(e){message.textContent=e.status===403?t.denied:t.error;}
async function busy(form,work){const controls=[...form.querySelectorAll('button')];controls.forEach(b=>b.disabled=true);try{await work();}catch(e){showError(e);}finally{controls.forEach(b=>b.disabled=false);}}
if(['login','signup'].includes(page)){
 const form=document.getElementById('auth-form');
 form.onsubmit=e=>{e.preventDefault();busy(form,async()=>{await signIn(form.email.value,form.password.value,page==='signup');form.password.value='';location.assign(route('account',lang,plan));});};
 document.getElementById('reset')?.addEventListener('click',()=>busy(form,async()=>{if(!form.email.reportValidity())return;try{await resetPassword(form.email.value);}catch(e){if(!['EMAIL_NOT_FOUND','INVALID_EMAIL'].includes(e.message))throw e;}message.textContent=t.sent;}));
}
async function loadAccount(){
 if(!currentUser()){location.replace(route('login',lang,plan));return;}
 message.textContent=t.loading;document.getElementById('account-record').innerHTML='';
 try{const r=await readAccount();document.getElementById('account-record').innerHTML=accountDetails(r,lang);message.textContent='';document.getElementById('verify')?.addEventListener('click',()=>busy(document.getElementById('account-record'),async()=>{await sendVerification();message.textContent=t.sent;}));}
 catch(e){showError(e);}
}
if(page==='account'){
 document.getElementById('logout').onclick=()=>{signOut();location.replace(route('login',lang));};
 document.getElementById('refresh').onclick=()=>busy(document.querySelector('.account-actions'),loadAccount);
 await loadAccount();
}
if(page==='checkout'){
 const form=document.getElementById('checkout-form'),auth=document.getElementById('checkout-auth'),submit=document.getElementById('checkout-submit');
 if(!currentUser()){auth.textContent=t.signInFirst;const link=document.createElement('a');link.textContent=t.login;link.href=route('login',lang,plan);auth.append(' ',link);}
 else {try{const r=await readAccount();form.email.value=r.user.email;form.email.readOnly=true;
  if(!r.user.emailVerified)auth.textContent=t.verifyNote;
  else if(!r.profile.deviceId||!r.license.deviceId)auth.textContent=t.noHost;
  else if(r.profile.deviceId!==r.license.deviceId)auth.textContent=t.deviceMismatch;
  else if(r.subscription.status==='blocked')auth.textContent=t.blocked;
  else {auth.textContent=r.user.email;submit.disabled=false;}
 }catch(e){auth.textContent=t.error;}}
 form.onsubmit=e=>{e.preventDefault();if(submit.disabled)return;busy(form,async()=>{const result=await startCheckout(plan,{name:form.elements.namedItem('name').value,email:form.email.value,phone:form.phone.value,accepted:form.accepted.checked});if(result?.preview){const p=document.getElementById('payment-preview');p.hidden=false;p.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});document.getElementById('payment-title').focus();}});};
}
