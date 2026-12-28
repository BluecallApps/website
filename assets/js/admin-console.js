import {FIREBASE} from './account-config.js?v=host179r1';
import {idToken,currentUser} from './firebase-account.js?v=host179r1';
import {copy} from './account-copy.js?v=host179r1';
const labels={
 grantAdmin:["Grant admin access", "منح صلاحية الأدمن", "Yönetici yetkisi ver", "ایڈمن کا اختیار دیں"],
 revokeAdmin:["Revoke admin access", "سحب صلاحية الأدمن", "Yönetici yetkisini kaldır", "ایڈمن کا اختیار واپس لیں"],
 grantAdminNote:["This person can manage and delete regular accounts. Only the primary admin can change admin access. Type the email or ID shown above to confirm.", "هيقدر يدير ويحذف حسابات المستخدمين العاديين. الأدمن الأساسي وحده يقدر يغيّر صلاحيات الأدمن. اكتب البريد أو المعرّف الظاهر فوق للتأكيد.", "Bu kişi normal hesapları yönetebilir ve silebilir. Yalnızca asıl yönetici yetki verebilir veya kaldırabilir. Onaylamak için yukarıdaki e-postayı veya kimliği yazın.", "یہ صارف عام اکاؤنٹس کا انتظام اور انہیں حذف کر سکے گا۔ صرف مرکزی ایڈمن اختیار دے یا واپس لے سکتا ہے۔ تصدیق کے لیے اوپر دیا گیا ای میل یا آئی ڈی لکھیں۔"],
 revokeAdminNote:["This person will lose admin access. Their subscription and linked phone will stay the same. Type the email or ID shown above to confirm.", "هيفقد صلاحية الأدمن، واشتراكه والموبايل المرتبط بحسابه هيفضلوا زي ما هم. اكتب البريد أو المعرّف الظاهر فوق للتأكيد.", "Yönetici erişimi kaldırılacak. Abonelik ve bağlı telefon değişmeyecek. Onaylamak için yukarıdaki e-postayı veya kimliği yazın.", "ایڈمن کا اختیار ختم ہو جائے گا۔ رکنیت اور منسلک فون برقرار رہیں گے۔ تصدیق کے لیے اوپر دیا گیا ای میل یا آئی ڈی لکھیں۔"],
 grantedHelp:["The new admin needs to sign out and sign back in.", "الأدمن الجديد لازم يسجّل خروج ويدخل تاني.", "Yeni yönetici çıkış yapıp tekrar giriş yapmalı.", "نئے ایڈمن کو سائن آؤٹ کر کے دوبارہ سائن ان کرنا ہوگا۔"],
 recent:["Sign out, sign back in and try again within five minutes.", "سجّل خروج وادخل تاني ونفّذ العملية خلال ٥ دقايق.", "Çıkış yapıp tekrar giriş yapın ve 5 dakika içinde yeniden deneyin.", "سائن آؤٹ کر کے دوبارہ سائن ان کریں اور پانچ منٹ میں دوبارہ کوشش کریں۔"],
 mismatch:["The confirmation did not match. Check the email or ID.", "التأكيد مش مطابق. راجع البريد أو المعرّف.", "Onay eşleşmedi. E-postayı veya kimliği kontrol edin.", "تصدیق درست نہیں۔ ای میل یا آئی ڈی چیک کریں۔"],
 reset:['Reset Host phone','فصل موبايل الـHost','Host telefonunu sıfırla','Host فون ری سیٹ کریں'],
 resetPending:['Waiting for a new Host sign-in','في انتظار تسجيل دخول جديد من الـHost','Yeni Host oturumu bekleniyor','Host پر نئے سائن ان کا انتظار ہے'],
 resetNote:['Disconnect this phone now? The first Host to sign in again will keep the same expiry, suspension and trial history. The old phone may work offline for up to 24 hours.','تفصل الموبايل ده دلوقتي؟ أول موبايل Host يسجّل دخول جديد هيتربط بنفس تاريخ الانتهاء وحالة الإيقاف وسجل التجربة. الموبايل القديم ممكن يشتغل أوفلاين لحد ٢٤ ساعة.','Bu telefonun bağlantısı kesilsin mi? Yeniden giriş yapan ilk Host için bitiş, askıya alma ve deneme geçmişi korunur. Eski telefon 24 saate kadar çevrimdışı çalışabilir.','یہ فون الگ کریں؟ دوبارہ سائن ان کرنے والے پہلے Host پر میعاد، معطلی اور ٹرائل کی تاریخ برقرار رہیں گی۔ پرانا فون ۲۴ گھنٹے تک آف لائن کام کر سکتا ہے۔'],
 resetDone:['Sign out and back in on the intended Host, then check activation.','سجّل خروج ودخول على الموبايل المطلوب وبعدها اضغط تحديث التفعيل.','İstenen Host’ta çıkış yapıp tekrar giriş yapın ve etkinleştirmeyi kontrol edin.','مطلوبہ Host پر سائن آؤٹ کے بعد دوبارہ سائن ان کریں اور ایکٹیویشن چیک کریں۔'],
 delete:['Delete account','حذف الحساب','Hesabı sil','اکاؤنٹ حذف کریں'],
 deleteNote:['This permanently removes sign-in, the profile and the license. Trial and audit records remain. Offline access may last up to 24 hours. Type the email or displayed ID to confirm.','هيتم حذف الحساب وبياناته والترخيص نهائيًا. سجل التجربة والعمليات هيفضل محفوظ. الوصول أوفلاين ممكن يستمر لحد ٢٤ ساعة. اكتب الإيميل أو المعرّف المعروض للتأكيد.','Oturum, profil ve lisans kalıcı olarak silinir. Deneme ve işlem kayıtları korunur. Çevrimdışı erişim 24 saate kadar sürebilir. Onay için e-postayı veya gösterilen kimliği yazın.','سائن ان، پروفائل اور لائسنس مستقل حذف ہو جائیں گے۔ ٹرائل اور کارروائی کا ریکارڈ رہے گا۔ آف لائن رسائی ۲۴ گھنٹے تک رہ سکتی ہے۔ تصدیق کے لیے ای میل یا دکھائی گئی آئی ڈی لکھیں۔'],
 deleting:['Deletion incomplete. Refresh before retrying.','الحذف لم يكتمل. حدّث القائمة قبل إعادة المحاولة.','Silme tamamlanmadı. Tekrar denemeden önce yenileyin.','حذف مکمل نہیں ہوا۔ دوبارہ کوشش سے پہلے تازہ کریں۔'],
 transfer:['Approve Host change','الموافقة على نقل الـHost','Host değişikliğini onayla','Host کی تبدیلی منظور کریں'],
 requestModel:['Requested Host','الموبايل المطلوب','İstenen Host','مطلوبہ Host'],
 transferNote:['Approve only the phone you recognize. This moves the existing access to that Host. Expiry, suspension and trial history stay unchanged. An offline old Host may retain its existing allowance for up to 24 hours.','وافق فقط على الموبايل اللي تعرفه. الصلاحية الحالية هتتنقل له مع الحفاظ على تاريخ الانتهاء والإيقاف وسجل التجربة. الموبايل القديم لو غير متصل ممكن يحتفظ بمهلته السابقة لمدة تصل لـ24 ساعة.','Yalnızca tanıdığınız telefonu onaylayın. Mevcut erişim bu Host cihazına taşınır. Bitiş, askıya alma ve deneme geçmişi korunur. Çevrimdışı eski Host mevcut iznini 24 saate kadar koruyabilir.','صرف پہچانے ہوئے فون کو منظور کریں۔ موجودہ رسائی اسی Host پر منتقل ہو گی۔ میعاد، معطلی اور ٹرائل کی تاریخ برقرار رہیں گی۔ آف لائن پرانا Host اپنی موجودہ اجازت ۲۴ گھنٹے تک رکھ سکتا ہے۔'],
 transferDone:['Tap Check activation again on the destination phone.','اضغط تحديث التفعيل مرة أخرى على الموبايل المطلوب.','Hedef telefonda etkinleştirmeyi tekrar kontrol edin.','نئے فون پر ایکٹیویشن دوبارہ چیک کریں۔'],
 transferHelp:['To move an account, install Host 182 or later on the destination phone, sign in and tap Check activation. Its request appears here for 24 hours. You can approve your own administrator account.','لنقل حساب، ثبّت Host 182 أو أحدث على الموبايل المطلوب، سجّل الدخول واضغط تحديث التفعيل. الطلب هيظهر هنا لمدة 24 ساعة. تقدر توافق على نقل حساب الأدمن بتاعك كمان.','Hesabı taşımak için hedef telefona Host 182 veya üzerini kurun, giriş yapın ve etkinleştirmeyi kontrol edin. İstek 24 saat burada görünür. Kendi yönetici hesabınızı da onaylayabilirsiniz.','منتقلی کے لیے نئے فون پر Host 182 یا بعد کا ورژن لگائیں، سائن ان کریں اور ایکٹیویشن چیک کریں۔ درخواست یہاں ۲۴ گھنٹے نظر آئے گی۔ آپ اپنا منتظم اکاؤنٹ بھی منظور کر سکتے ہیں۔'],
 title:['Manage accounts','إدارة الحسابات','Hesapları yönet','اکاؤنٹس کا نظم'],
 close:['Close','إغلاق','Kapat','بند کریں'],refreshList:['Refresh list','تحديث القائمة','Listeyi yenile','فہرست تازہ کریں'],
 find:['Search by email or model','ابحث بالبريد أو الموديل','E-posta veya model ara','ای میل یا ماڈل تلاش کریں'],
 created:['Account created','تاريخ إنشاء الحساب','Hesap oluşturma tarihi','اکاؤنٹ بننے کا وقت'],
 model:['Manufacturer and model','الشركة والموديل','Üretici ve model','کمپنی اور ماڈل'],
 noDevice:['No phone recorded','لم يُسجّل موبايل بعد','Telefon kaydı yok','فون درج نہیں ہے'],
 seen:['Last Host update','آخر تحديث من الـHost','Son Host güncellemesi','آخری Host اپ ڈیٹ'],
 trialHistory:['7-day trial granted?','هل حصل على تجربة الـ٧ أيام؟','7 günlük deneme verildi mi?','۷ دن کا ٹرائل ملا؟'],
 yes:['Yes','نعم','Evet','ہاں'],none:['No trial recorded','لا توجد تجربة مسجلة','Deneme kaydı yok','کوئی ٹرائل درج نہیں'],
 deniedTrial:['No, device or SIM already used','لا، الجهاز أو الشريحة استُخدمت قبل كده','Hayır, cihaz veya SIM kullanılmış','نہیں، فون یا سم پہلے استعمال ہو چکی ہے'],
 trialPeriod:['Original trial period','فترة التجربة الأصلية','İlk deneme dönemi','اصل ٹرائل کی مدت'],
 manual:['Manual access','صلاحية يدوية','Manuel erişim','دستی رسائی'],
 role:['Administrator','مسؤول','Yönetici','منتظم'],
 block:['Suspend Host access','إيقاف الـHost','Host erişimini durdur','Host رسائی روکیں'],
 unblock:['Restore Host access','فك إيقاف الـHost','Host erişimini geri aç','Host رسائی بحال کریں'],
 extend:['Add days','مدّ الصلاحية','Gün ekle','دن بڑھائیں'],days:['Days','عدد الأيام','Gün','دن'],
 waiting:['Waiting for the Mac service…','في انتظار خدمة الماك…','Mac servisi bekleniyor…','میک سروس کا انتظار ہے…'],
 timeout:['No confirmation. Check the Mac and refresh before retrying. Requests expire after 60 seconds.','لم يصل تأكيد. راجع خدمة الماك وحدّث القائمة قبل إعادة المحاولة. ينتهي الطلب بعد ٦٠ ثانية.','Onay gelmedi. Mac’i kontrol edip tekrar denemeden önce yenileyin. İstek 60 saniyede sona erer.','تصدیق نہیں ہوئی۔ میک دیکھیں اور دوبارہ کوشش سے پہلے تازہ کریں۔ درخواست ۶۰ سیکنڈ میں ختم ہو گی۔'],
 stale:['The record changed. Refresh the list.','اتغيّرت البيانات. حدّث القائمة.','Kayıt değişti. Listeyi yenileyin.','ریکارڈ بدل گیا۔ فہرست تازہ کریں۔'],
 done:['Saved','تم الحفظ','Kaydedildi','محفوظ ہو گیا'],
 empty:['No matching accounts','مفيش حسابات مطابقة','Eşleşen hesap yok','کوئی اکاؤنٹ نہیں ملا'],
 loginAgain:['Sign in again to manage accounts.','سجّل الدخول تاني لإدارة الحسابات.','Yönetmek için tekrar giriş yapın.','دوبارہ سائن ان کریں۔'],
 note:['Suspension stops Host access. Restoring access keeps the original expiry. Extra days start at expiry or now, whichever is later.','الإيقاف يوقف استخدام الـHost. فك الإيقاف يحافظ على تاريخ الانتهاء. الأيام الإضافية تبدأ من نهاية الصلاحية أو من دلوقتي لو انتهت.','Askıya alma Host erişimini durdurur. Yeniden açmak bitiş tarihini değiştirmez. Ek günler bitişten, süre dolduysa bugünden başlar.','معطلی سے Host رک جاتا ہے۔ بحالی پر تاریخ برقرار رہتی ہے۔ اضافی دن میعاد ختم ہونے سے یا میعاد گزر چکی ہو تو آج سے شروع ہوں گے۔'],
 disabledAuth:['Sign-in disabled','تسجيل الدخول معطّل','Giriş devre dışı','سائن ان بند ہے'],
 bind:['Extension requires a bound Host.','التمديد متاح بعد ربط الـHost.','Uzatmak için Host bağlayın.','مدت بڑھانے کے لیے Host جوڑیں۔'],
 locked:['Review in Firebase','راجع الحالة في Firebase','Firebase’de inceleyin','Firebase میں دیکھیں']
};
const root='projects/'+FIREBASE.projectId+'/databases/(default)/documents';
const endpoint='https://firestore.googleapis.com/v1/'+root;
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const str=stringValue=>({stringValue});
async function api(suffix,signal,body){
 const token=await idToken();
 const r=await fetch(endpoint+suffix,{signal:AbortSignal.any([signal,AbortSignal.timeout(15000)]),cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
 if(!r.ok)throw Error([401,403].includes(r.status)?'loginAgain':'timeout');return r.json();
}
export async function mountAdmin(user,lang,signal){
 if(window.top!==window.self||signal.aborted)return;
 const uid=user.localId,valid=()=>!signal.aborted&&currentUser()?.uid===uid;
 const role=await api('/admins/'+encodeURIComponent(uid),signal);
 if(!valid()||role.fields?.enabled?.booleanValue!==true||role.name!==root+'/admins/'+uid)return;
 const index=['en','ar','tr','ur'].indexOf(lang),t={...copy(lang),...Object.fromEntries(Object.entries(labels).map(([k,v])=>[k,v[index]]))};
 const formatter=new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeStyle:'short'});
 const fmt=n=>n?formatter.format(n):'—';
 const button=(name,fn,cls='text-link')=>{const b=el('button',name,cls);b.type='button';b.onclick=fn;return b;};
 const area=el('section',undefined,'admin-area'),open=button(t.title,()=>{area.hidden=false;open.hidden=true;load();},'button button-small');
 const close=button(t.close,()=>{stop();open.hidden=false;area.hidden=true;open.focus();});
 const refresh=button(t.refreshList,()=>load()),search=el('input'),info=el('p','','form-message'),records=el('div'),count=el('span','','muted');count.dir='ltr';
 let pending=false,rows=[],run,expiry;
 const heading=el('div',undefined,'admin-heading'),actions=el('div',undefined,'account-actions'),tools=el('div',undefined,'admin-search account-form');
 heading.append(el('h2',t.title),actions);actions.append(refresh,close);tools.append(search,count,el('span',formatter.resolvedOptions().timeZone,'muted'));
 search.type='search';search.placeholder=t.find;search.setAttribute('aria-label',t.find);search.autocomplete='off';search.oninput=render;
 info.setAttribute('role','status');area.hidden=true;area.append(heading,el('p',t.note,'muted'),el('p',t.transferHelp,'muted'),tools,info,records);
 document.querySelector('.account-title .account-actions').prepend(open);document.getElementById('account-record').before(area);
 function stop(){clearTimeout(expiry);run?.abort();rows=[];records.replaceChildren();count.textContent=info.textContent=search.value='';pending=false;refresh.disabled=false;}
 signal.addEventListener('abort',()=>{stop();open.remove();area.remove();},{once:true});
 async function send(op,row,days=0,cursor=''){
  const local=run.signal,nonce=crypto.randomUUID().replaceAll('-',''),slot='/admin_console/'+uid;
  const payload=(await idToken()).split('.')[1].replaceAll('-','+').replaceAll('_','/');
  const login=JSON.parse(atob(payload)).auth_time;
  if(!Number.isSafeInteger(login)||Date.now()>=login*1000+3600000)throw Error('loginAgain');
  clearTimeout(expiry);
  expiry=setTimeout(()=>{stop();info.textContent=t.loginAgain;},login*1000+3600000-Date.now());
  if(['reset','delete','grantAdmin','revokeAdmin'].includes(op)){if(Date.now()/1000-login>=300)throw Error('recent');cursor=row.email||row.uid;}
  const fields={pending:{booleanValue:true},login:{integerValue:String(login)},op:str(op),target:str(row?.uid||''),created:str(row?String(row.created):''),revision:str(['grantAdmin','revokeAdmin'].includes(op)?row.roleRevision:row?.revision||''),nonce:str(nonce),days:{integerValue:String(days)},cursor:str(cursor)};
  if(!valid()||local.aborted)throw Error('denied');
  await api(':commit',local,{writes:[{update:{name:root+slot,fields},updateTransforms:[{fieldPath:'at',setToServerValue:'REQUEST_TIME'}]}]});
  for(let i=0;i<30;i++){
   await new Promise(resolve=>setTimeout(resolve,2000));if(!valid()||local.aborted)throw Error('denied');
   const doc=await api(slot,local),f=doc.fields;
   if(f?.nonce?.stringValue!==nonce)throw Error('stale');
   if(f.pending?.booleanValue===false){if(f.code?.stringValue!=='ok')throw Error(f.code?.stringValue||'error');return JSON.parse(f.result.stringValue);}
  }throw Error('timeout');
 }
 async function load(op='list',row,days=0){
  if(pending||!valid())return;
  const task=run=new AbortController();pending=true;refresh.disabled=true;info.textContent=t.waiting;rows=[];render();let saved='';
  try{
   if(op!=='list'){await send(op,row,days,op==='transfer'?row.requestRevision:'');saved=t.done+' · '+row.email+' · '+t[op]+'  '+(op==='transfer'?t.transferDone:op==='reset'?t.resetDone:op==='grantAdmin'?t.grantedHelp:'');}
   const all=new Map();let cursor='';do{
    if(task.signal.aborted)return;
    const page=await send('list',null,0,cursor);for(const item of page.rows)all.set(item.uid,item);cursor=page.nextPageToken;
   }while(cursor);
   if(valid()&&!task.signal.aborted){rows=[...all.values()].sort((a,b)=>b.created-a.created);info.textContent=saved;}
  }catch(e){if(!task.signal.aborted)info.textContent=saved+(['stale','recent','loginAgain','locked','denied'].includes(e.message)?t[e.message]:t.timeout);}
  finally{if(!task.signal.aborted){pending=false;refresh.disabled=false;render();}}
 }
 function render(){
  const q=search.value.trim().toLowerCase(),visible=rows.filter(r=>(r.email+' '+r.model+' '+r.requestModel+' '+r.uid).toLowerCase().includes(q));
  records.replaceChildren();count.textContent=rows.length?visible.length+' / '+rows.length:'';
  if(!visible.length&&!pending&&(rows.length||!info.textContent))records.append(el('p',t.empty));
  for(const r of visible){
   const item=el('article',undefined,'admin-item'),identity=el('div'),details=el('dl'),bar=el('div',undefined,'admin-bar');
   const email=el('h3',r.email||r.uid);email.dir='ltr';identity.append(email);
   const flags=[r.deleting?t.deleting:r.resetPending?t.resetPending:'',r.admin?t.role:'',r.disabled?t.disabledAuth:!r.verified?t.unverified:'',t[r.state==='used'?'deniedTrial':r.state],r.plan!==r.state?t[r.plan]:''].filter(Boolean);
   identity.append(el('span',flags.join(' · '),'subscription-status'));item.append(identity,details,bar);
   function field(k,v){const box=el('div'),value=el('dd',v);value.dir='auto';box.append(el('dt',k),value);details.append(box);}
   field(t.created,fmt(r.created));field(t.model,r.model||t.noDevice);
   if(r.transfer)field(t.requestModel,r.requestModel+' · '+fmt(r.requestAt));field(t.trialHistory,t[r.trial==='denied'?'deniedTrial':r.trial]);
   if(r.seen||r.version)field(t.seen,[fmt(r.seen),r.version?'Host '+r.version:''].filter(Boolean).join(' · '));
   if(r.start)field(t.trialPeriod,fmt(r.start)+' – '+fmt(r.finish)+(r.left?' · '+r.left+' '+t.daysLeft:' · '+t.trialExpired));
   if(r.end)field(t.expiry,fmt(r.end));
   function apply(action,days=0){
    const id=r.email||r.uid;
    if(['delete','grantAdmin','revokeAdmin'].includes(action)){
     const answer=prompt([t[action],id,t[action+'Note']].join('\n\n'));
     if(answer===null)return;
     if(answer.trim()!==id){info.textContent=t.mismatch;return;}
    }else{
     const note=action==='reset'?[r.model,t.resetNote].filter(Boolean).join('\n\n'):
       action==='transfer'?r.requestModel+' · '+fmt(r.requestAt)+'\n\n'+t.transferNote:t.note;
     if(!confirm([id,t[action]+(days?' · '+days:''),note].join('\n\n')))return;
    }
    load(action,r,days);
   }
   if(r.resetPending)details.after(el('p',t.resetDone,'muted'));
   if(r.transfer&&r.created&&!r.disabled)bar.append(button(t.transfer,()=>apply('transfer'),'button button-small'));
   if(!r.admin&&r.created&&!r.disabled&&!r.deleting){
    const blocked=r.state==='blocked',action=blocked?'unblock':'block';
    if(!blocked||r.unlock)bar.append(button(t[action],()=>apply(action),'admin-toggle'));else bar.append(el('span',t.locked));
    if(r.extend){const input=el('input');input.type='number';input.min='1';input.max='365';input.required=true;input.value='30';input.setAttribute('aria-label',t.days+' '+r.email);
     const label=el('label',t.days);label.append(input);bar.append(label,button(t.extend,()=>{if(input.reportValidity())apply('extend',input.valueAsNumber);},'button button-small'));}
    else if(!blocked&&!r.resetPending)bar.append(el('span',r.bound?t.locked:t.bind,'muted'));
   }
   if(r.reset&&r.created&&r.verified&&!r.disabled&&(!r.admin||r.uid===uid))bar.append(button(t.reset,()=>apply('reset'),'admin-toggle'));
   if(r.uid!==uid&&r.created&&r.roleRevision){
    if(r.canGrantAdmin&&!r.admin&&r.verified&&!r.disabled&&!r.resetPending&&!r.deleting&&r.state!=='blocked')bar.append(button(t.grantAdmin,()=>apply('grantAdmin'),'admin-toggle'));
    if(r.canRevokeAdmin&&r.admin)bar.append(button(t.revokeAdmin,()=>apply('revokeAdmin'),'admin-toggle admin-delete'));
   }
   if(r.canDelete&&r.created&&!r.admin&&r.uid!==uid)bar.append(button(t.delete,()=>apply('delete'),'admin-toggle admin-delete'));
   records.append(item);
  }
 }
}
