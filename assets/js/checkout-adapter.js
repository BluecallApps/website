import {PAYMENT,PLANS} from './account-config.js';
import {idToken} from './firebase-account.js';
export function validateOrder(plan,details){
 if(!Object.hasOwn(PLANS,plan))throw Error('INVALID_PLAN');
 if(!details.accepted||typeof details.name!=='string'||details.name.trim().length<2||details.name.length>100||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)||!/^\+?[0-9 ()-]{7,24}$/.test(details.phone))throw Error('INVALID_INPUT');
 return {plan,customer:{name:details.name.trim(),email:details.email.trim(),phone:details.phone.trim()},accepted:true,policyVersion:PAYMENT.policyVersion};
}
export async function startCheckout(plan,details){
 const order=validateOrder(plan,details);
 if(PAYMENT.mode==='XPAY_SANDBOX_PREVIEW')return {preview:true};
 if(!PAYMENT.endpoint||!PAYMENT.endpoint.startsWith('https://'))throw Error('PAYMENT_UNAVAILABLE');
 // Reuse a request identity across network retries for the same order in this tab.
 const fingerprint=JSON.stringify(order);let pending;
 try{pending=JSON.parse(sessionStorage.getItem('bluecall-checkout-request')||'null');}catch{}
 if(pending?.fingerprint!==fingerprint||!(pending.expires>Date.now())){pending={fingerprint,id:crypto.randomUUID(),expires:Date.now()+23*3600000};try{sessionStorage.setItem('bluecall-checkout-request',JSON.stringify(pending));}catch{}}
 const r=await fetch(PAYMENT.endpoint,{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${await idToken()}`},body:JSON.stringify({...order,requestId:pending.id}),credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)});
 if(!r.ok)throw Error('PAYMENT_UNAVAILABLE');
 const data=await r.json(),url=new URL(data.url);
 if(url.origin!==PAYMENT.hostedOrigin||url.username||url.password)throw Error('PAYMENT_UNAVAILABLE');
 location.assign(url.href);
}
