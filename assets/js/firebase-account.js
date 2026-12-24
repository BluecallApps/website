import {FIREBASE} from './account-config.js?v=validation20261224r2';
const KEY='bluecall-web-session';
let session=null, refreshWork=null;
try { session=JSON.parse(sessionStorage.getItem(KEY)||'null'); } catch {}
function save(value){session=value;try{if(value)sessionStorage.setItem(KEY,JSON.stringify(value));else sessionStorage.removeItem(KEY);}catch{}}
export function currentUser(){return session ? {uid:session.uid,email:session.email} : null;}
export function signOut(){save(null);}
async function request(url,body,token,method='POST',form=false){
 const r=await fetch(url,{method,headers:{...(body?{'Content-Type':form?'application/x-www-form-urlencoded':'application/json'}:{}),...(token?{Authorization:`Bearer ${token}`}:{})},body:body?(form?body:JSON.stringify(body)):undefined,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)});
 const data=await r.json().catch(()=>({}));
 if(!r.ok){const e=new Error(data.error?.message?.split(':')[0]||'NETWORK_ERROR');e.status=r.status;throw e;}return {data,date:r.headers.get('Date')};
}
const auth=(action,body)=>request(`https://identitytoolkit.googleapis.com/v1/accounts:${action}?key=${FIREBASE.apiKey}`,body);
export async function signIn(email,password,create=false){
 const {data}=await auth(create?'signUp':'signInWithPassword',{email:email.trim(),password,returnSecureToken:true});
 save({uid:data.localId,email:data.email,idToken:data.idToken,refreshToken:data.refreshToken,expires:Date.now()+Number(data.expiresIn)*1000});
 // Firebase creates a pending Auth identity. Registration completes only after a trusted verification check.
 return currentUser();
}
export async function idToken(force=false){
 const owner=session;
 if(!owner)throw Error('SIGNED_OUT');
 if(!force&&owner.expires>Date.now()+60000)return owner.idToken;
 if(!refreshWork)refreshWork=(async()=>{
  try{
   const {data}=await request(`https://securetoken.googleapis.com/v1/token?key=${FIREBASE.apiKey}`,new URLSearchParams({grant_type:'refresh_token',refresh_token:owner.refreshToken}).toString(),null,'POST',true);
   if(session!==owner)throw Error('SIGNED_OUT');
   if(data.user_id!==owner.uid)throw Error('INVALID_SESSION');
   save({...owner,idToken:data.id_token,refreshToken:data.refresh_token,expires:Date.now()+Number(data.expires_in)*1000});return data.id_token;
  }catch(e){if(session===owner&&e.status===400)signOut();throw e;}finally{refreshWork=null;}
 })();
 return refreshWork;
}
export async function sendVerification(){await auth('sendOobCode',{requestType:'VERIFY_EMAIL',idToken:await idToken()});}
export async function resetPassword(email){await auth('sendOobCode',{requestType:'PASSWORD_RESET',email:email.trim()});}
export async function accountIdentity(){
 const owner=currentUser();if(!owner)throw Error('SIGNED_OUT');
 const {data}=await auth('lookup',{idToken:await idToken()});const user=data.users?.[0];
 if(user?.localId!==owner.uid||user.disabled||currentUser()?.uid!==owner.uid)throw Error('INVALID_SESSION');
 return user;
}
export async function confirmVerifiedEmail(){
 const user=await accountIdentity();if(user.emailVerified!==true)throw Error('EMAIL_NOT_VERIFIED');
 await idToken(true);if(currentUser()?.uid!==user.localId)throw Error('SIGNED_OUT');return user;
}
export function decodeFields(doc){return Object.fromEntries(Object.entries(doc?.fields||{}).map(([k,v])=>[k,v.stringValue??v.timestampValue??v.booleanValue??v.integerValue??null]));}
export function subscriptionView(license,now){
 const start=Date.parse(license.startedAt), end=license.state==='trial'&&Number.isFinite(start)?start+7*86400000:Date.parse(license.expiresAt);
 const status=license.state==='blocked'?'blocked':!Number.isFinite(end)?'inactive':!Number.isFinite(now)?'unknown':end<=now?'expired':['active','trial'].includes(license.state)?license.state:'inactive';
 return {status,plan:license.state==='trial'?'trial':['monthly','annual'].includes(license.plan)?license.plan:'unspecified',start:Number.isFinite(start)?new Date(start).toISOString():null,end:Number.isFinite(end)?new Date(end).toISOString():null};
}
export async function readAccount(){
 const owner=currentUser();if(!owner)throw Error('SIGNED_OUT');
 const user=await accountIdentity();
 if(user.emailVerified!==true)return {user,profile:{},license:{},subscription:{status:'unverified',plan:'unspecified'}};
 // The refreshed claim is needed by existing email_verified Firestore rules.
 const token=await idToken(true);
 const read=async collection=>{try{return await request(`https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/${collection}/${encodeURIComponent(owner.uid)}`,null,token,'GET');}catch(e){if(e.status===404)return {data:{},date:null};throw e;}};
 const [profile,license]=await Promise.all([read('accounts'),read('licenses')]);
 if(currentUser()?.uid!==owner.uid)throw Error('SIGNED_OUT');
 const fields=decodeFields(license.data),model=decodeFields(profile.data);
 return {user,profile:model,license:fields,subscription:subscriptionView(fields,Date.parse(license.date))};
}
