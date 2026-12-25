import {FIREBASE} from './account-config.js?v=host179r1';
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
 const day=86400000, start=Date.parse(license.startedAt);
 const paid=['status','paidExpiresAt','xpayTransactionId'].some(key=>Object.hasOwn(license,key));
 const trial=!paid&&license.state==='trial';
 const plan=trial?'trial':['monthly','annual'].includes(license.plan)?license.plan:'unspecified';
 const end=paid?Date.parse(license.paidExpiresAt):trial?start+7*day:license.state==='active'?Date.parse(license.expiresAt):NaN;
 let status='inactive';
 if(license.state==='blocked'||license.status==='blocked')status='blocked';
 else if(!Number.isFinite(now)||now<=0)status='unknown';
 else if(!paid&&license.state==='used')status='used';
 else if(paid&&license.status==='expired')status='expired';
 else if(paid&&(license.status!=='active'||plan==='unspecified'||typeof license.xpayTransactionId!=='string'||!license.xpayTransactionId.trim()))status='inactive';
 else if(trial&&(!(start>0)||start>now))status='inactive';
 else if(end>0)status=end<=now?'expired':trial?'trial':'active';
 return {status,plan,start:start>0?new Date(start).toISOString():null,end:end>0?new Date(end).toISOString():null,daysLeft:status==='trial'?Math.ceil((end-now)/day):0};
}
export async function readAccount(){
 const owner=currentUser();if(!owner)throw Error('SIGNED_OUT');
 const user=await accountIdentity();
 if(user.emailVerified!==true)return {user,profile:{},license:{},subscription:{status:'unverified',plan:'unspecified'}};
 const token=await idToken(true);
 const root='projects/'+FIREBASE.projectId+'/databases/(default)/documents';
 const documents=['accounts','licenses'].map(collection=>root+'/'+collection+'/'+owner.uid);
 const {data}=await request('https://firestore.googleapis.com/v1/'+root+':batchGet',{documents},token);
 if(currentUser()?.uid!==owner.uid)throw Error('SIGNED_OUT');
 if(!Array.isArray(data)||data.length!==2)throw Error('INVALID_SNAPSHOT');
 const [account,grant]=documents.map(name=>data.find(row=>row.found?.name===name||row.missing===name));
 const now=Date.parse(grant?.readTime);
 if(!account||!grant||!Number.isFinite(now))throw Error('INVALID_SNAPSHOT');
 const profile=decodeFields(account.found),license=decodeFields(grant.found);
 for(const key of ['startedAt','expiresAt','paidExpiresAt'])if(key in license)license[key]=grant.found.fields[key]?.timestampValue;
 if('xpayTransactionId' in license)license.xpayTransactionId=grant.found.fields.xpayTransactionId?.stringValue;
 return {user,profile,license,serverAt:now,subscription:subscriptionView(license,now)};
}
