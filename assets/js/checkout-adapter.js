import {PAYMENT,PLANS} from './account-config.js?v=host179r1';
import {idToken,readAccount} from './firebase-account.js?v=host179r1';
import {mobileNumber} from './mobile-number.js?v=host179r1';
export function checkoutEligible({profile,license,subscription}){
 if(!profile.deviceId||profile.deviceId!==license.deviceId||subscription.status==='blocked')return false;
 if(license.status!==undefined)return ['active','expired'].includes(license.status)&&['active','expired'].includes(subscription.status);
 return ['trial','active','used'].includes(license.state)&&['trial','used','active','expired'].includes(subscription.status);
}
export function validateOrder(plan,details){
 if(!Object.hasOwn(PLANS,plan))throw Error('INVALID_PLAN');
 if(details.accepted!==true||typeof details.name!=='string'||details.name.trim().length<2||details.name.length>100||typeof details.email!=='string'||details.email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim()))throw Error('INVALID_INPUT');
 return {plan,phoneCountry:details.phoneCountry,customer:{name:details.name.trim(),email:details.email.trim(),phone:mobileNumber(details.phoneCountry,details.phone)},accepted:true,policyVersion:PAYMENT.policyVersion};
}
export async function startCheckout(plan,details){
 const order=validateOrder(plan,details);
 // Recheck at submit time, including preview. DOM/session flags cannot waive verification.
 const record=await readAccount();
 if(record.user.emailVerified!==true)throw Error('EMAIL_NOT_VERIFIED');
 if(order.customer.email!==record.user.email)throw Error('INVALID_INPUT');
 if(!checkoutEligible(record))throw Error('HOST_NOT_ELIGIBLE');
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
