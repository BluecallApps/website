import {header,footer} from './render.js?v=transfer182';
import {copy} from './account-copy.js?v=host179r1';
import {pageContent,accountDetails,route} from './account-ui.js?v=admin1';
import {currentUser,signIn,signOut,sendVerification,resetPassword,readAccount,accountIdentity,confirmVerifiedEmail} from './firebase-account.js?v=host179r1';
import {startCheckout,validateOrder,checkoutEligible} from './checkout-adapter.js?v=host179r1';
import {mobileNumber,mobileExample} from './mobile-number.js?v=host179r1';
const query=new URLSearchParams(location.search),page=document.body.dataset.page;
const lang=['en','ar','tr','ur'].includes(query.get('lang'))?query.get('lang'):'en';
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
function showError(e){message.textContent=e.message==='INVALID_MOBILE'?t.mobileInvalid:e.status===403?t.denied:t.error;}
async function busy(form,work){const controls=[...form.querySelectorAll('button')].map(button=>({button,disabled:button.disabled}));controls.forEach(({button})=>button.disabled=true);try{await work();}catch(e){showError(e);}finally{controls.forEach(({button,disabled})=>button.disabled=disabled);}}
const verificationRoute=()=>route('verify-email',lang,plan);
const sentKey=()=>`bluecall-verification-sent-${currentUser()?.uid||''}`;
function markSent(){try{sessionStorage.setItem(sentKey(),String(Date.now()));}catch{}}
if(['login','signup'].includes(page)){
 const form=document.getElementById('auth-form');
 form.onsubmit=e=>{e.preventDefault();busy(form,async()=>{
  await signIn(form.email.value,form.password.value,page==='signup');form.password.value='';
  if(page==='signup'){
   let sent=false;try{await sendVerification();markSent();sent=true;}catch{}
   location.assign(verificationRoute()+(sent?'&sent=1':'&delivery=failed'));return;
  }
  const user=await accountIdentity();location.assign(user.emailVerified===true?route('account',lang,plan):verificationRoute());
 });};
 document.getElementById('reset')?.addEventListener('click',()=>busy(form,async()=>{if(!form.email.reportValidity())return;try{await resetPassword(form.email.value);}catch(e){if(!['EMAIL_NOT_FOUND','INVALID_EMAIL'].includes(e.message))throw e;}message.textContent=t.sent;}));
}
if(page==='verify-email'){
 if(!currentUser())location.replace(route('login',lang,plan));
 else {
  const check=document.getElementById('verification-check'),resend=document.getElementById('verification-resend');let working=false;
  const cooldown=()=>{let sent=0;try{sent=Number(sessionStorage.getItem(sentKey()));}catch{}const remaining=60000-(Date.now()-sent);resend.disabled=working||remaining>0;if(remaining>0)setTimeout(cooldown,Math.min(remaining+10,60000));};
  document.getElementById('verification-email').textContent=currentUser().email;
  document.getElementById('verification-logout').onclick=()=>{signOut();location.replace(route('login',lang));};
  async function inspect(initial=false){
   working=true;check.disabled=true;resend.disabled=true;
   try{await confirmVerifiedEmail();location.replace(route('account',lang,plan));}
   catch(e){if(e.message==='EMAIL_NOT_VERIFIED')message.textContent=initial?(query.get('delivery')==='failed'?t.verificationSendFailed:query.get('sent')==='1'?t.sent:t.verificationRequired):t.verificationPending;else showError(e);}
   finally{working=false;check.disabled=false;cooldown();}
  }
  check.onclick=()=>inspect();
  resend.onclick=async()=>{if(working||resend.disabled)return;working=true;check.disabled=true;resend.disabled=true;try{await sendVerification();markSent();message.textContent=t.sent;}catch{message.textContent=t.verificationSendFailed;}finally{working=false;check.disabled=false;cooldown();}};
  await inspect(true);
 }
}
let adminSession;
let refreshTimer, snapshotNumber=0;
async function loadAccount(){
 const current=++snapshotNumber;
 adminSession?.abort();
 clearTimeout(refreshTimer);
 if(!currentUser()){location.replace(route('login',lang,plan));return;}
 message.textContent=t.loading;document.getElementById('account-record').innerHTML='';
 try{const r=await readAccount();if(current!==snapshotNumber)return;if(r.user.emailVerified!==true){location.replace(verificationRoute());return;}document.getElementById('account-record').innerHTML=accountDetails(r,lang);message.textContent='';
 const controller=adminSession=new AbortController();
 import('./admin-console.js?v=transfer182').then(({mountAdmin})=>mountAdmin(r.user,lang,controller.signal)).catch(()=>{});
 if(['trial','active'].includes(r.subscription.status)){
  const remaining=Date.parse(r.subscription.end)-r.serverAt;
  const next=r.subscription.status==='trial'?(remaining-1)%86400000+1:remaining;
  refreshTimer=setTimeout(()=>{if(!document.hidden)loadAccount();},Math.min(next+100,2147483647));
 }}
 catch(e){showError(e);}
}
if(page==='account'){
 window.addEventListener('pagehide',()=>{++snapshotNumber;adminSession?.abort();});
 window.addEventListener('pageshow',e=>{if(e.persisted)loadAccount();});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)loadAccount();});
 document.getElementById('logout').onclick=()=>{adminSession?.abort();signOut();location.replace(route('login',lang));};
 document.getElementById('refresh').onclick=()=>busy(document.querySelector('.account-actions'),loadAccount);
 await loadAccount();
}
if(page==='checkout'){
 const form=document.getElementById('checkout-form'),auth=document.getElementById('checkout-auth'),submit=document.getElementById('checkout-submit'),phone=form.phone,country=form.phoneCountry;
 let eligible=false,working=false;
 const details=()=>({name:form.elements.namedItem('name').value,email:form.email.value,phone:phone.value,phoneCountry:country.value,accepted:form.accepted.checked});
 function update(){
  const example=mobileExample(country.value);phone.placeholder=example;
  const exampleText=document.createElement('bdi');exampleText.dir='ltr';exampleText.textContent=example;
  document.getElementById('phone-hint').replaceChildren(document.createTextNode(t.mobileHint+' '),exampleText);
  let valid=false;try{mobileNumber(country.value,phone.value);valid=true;}catch{}
  phone.setCustomValidity(valid?'':t.mobileInvalid);phone.setAttribute('aria-invalid',String(!!phone.value&&!valid));
  document.getElementById('phone-error').textContent=phone.value&&!valid?t.mobileInvalid:'';
  let complete=false;try{validateOrder(plan,details());complete=true;}catch{}
  submit.disabled=!eligible||working||!complete;
 }
 form.addEventListener('input',update);form.addEventListener('change',update);update();
 if(!currentUser()){auth.textContent=t.signInFirst;const link=document.createElement('a');link.textContent=t.login;link.href=route('login',lang,plan);auth.append(' ',link);}
 else {try{const r=await readAccount();form.email.value=r.user.email;form.email.readOnly=true;
  if(r.user.emailVerified!==true){location.replace(verificationRoute());}
  else if(!r.profile.deviceId||!r.license.deviceId)auth.textContent=t.noHost;
  else if(r.profile.deviceId!==r.license.deviceId)auth.textContent=t.deviceMismatch;
  else if(r.subscription.status==='blocked')auth.textContent=t.blocked;
  else if(!checkoutEligible(r))auth.textContent=t.inactive;
  else {auth.textContent=r.user.email;eligible=true;}
 }catch{auth.textContent=t.error;}finally{update();}}
 form.onsubmit=async e=>{
  e.preventDefault();if(!eligible||working||!form.reportValidity())return;
  working=true;update();message.textContent='';
  try{const result=await startCheckout(plan,details());if(result?.preview){const p=document.getElementById('payment-preview');p.hidden=false;p.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});document.getElementById('payment-title').focus();}}
  catch(e){if(e.message==='EMAIL_NOT_VERIFIED'){eligible=false;location.replace(verificationRoute());}else if(e.message==='HOST_NOT_ELIGIBLE'){eligible=false;showError(e);}else showError(e);}
  finally{working=false;update();}
 };
}
