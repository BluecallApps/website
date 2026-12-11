import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';

const website=fileURLToPath(new URL('../',import.meta.url));
const workspace=path.resolve(website,'..');
const pin='e66eaad4161faa568a25fb43035bfb7c220e7252b3f4c1ba292152be15f59e74';
const packages={host:'com.example.simgate.shizukulab',android:'com.simgate.client.android'};
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const args=process.argv.slice(2),options={};
for(let i=0;i<args.length;i++){
 const key=args[i];
 if(key==='--check'){options.check=true;continue;}
 if(!['--aapt2','--java','--apksigner'].includes(key)||!args[i+1])throw Error('Unknown or incomplete argument: '+key);
 options[key.slice(2)]=path.resolve(args[++i]);
}
function directories(folder){return fs.existsSync(folder)?fs.readdirSync(folder,{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>path.join(folder,x.name)).sort((a,b)=>b.localeCompare(a,undefined,{numeric:true})):[];}
const sdkRoots=[process.env.ANDROID_SDK_ROOT,process.env.ANDROID_HOME,path.join(workspace,'toolchain/android-sdk-resume')].filter(Boolean);
const buildTools=sdkRoots.flatMap(s=>directories(path.join(s,'build-tools')));
const aapt=options.aapt2||buildTools.map(d=>path.join(d,process.platform==='win32'?'aapt2.exe':'aapt2')).find(fs.existsSync);
const signer=options.apksigner||buildTools.map(d=>path.join(d,'lib/apksigner.jar')).find(fs.existsSync);
const java=options.java||(process.env.JAVA_HOME&&path.join(process.env.JAVA_HOME,'bin',process.platform==='win32'?'java.exe':'java'))||directories(path.join(workspace,'toolchain/temurin17')).map(d=>path.join(d,'bin/java.exe')).find(fs.existsSync)||'java';
if(!aapt||!signer)throw Error('Android SDK build-tools not found. Pass -Aapt2 and -ApkSignerJar to Update-Releases.ps1.');
const run=(exe,argv)=>execFileSync(exe,argv,{encoding:'utf8',windowsHide:true,maxBuffer:4*1024*1024});
const configFile=path.join(website,'assets/js/config.js');
const {config}=await import(pathToFileURL(configFile));
if(config.certificateSha256!==pin)throw Error('Production signing pin changed; refusing to publish.');
const candidates={host:[],android:[]};
for(const entry of fs.readdirSync(path.join(website,'downloads'),{withFileTypes:true}).filter(e=>e.isFile()&&e.name.toLowerCase().endsWith('.apk'))){
 const file=path.join(website,'downloads',entry.name);
 const badging=run(aapt,['dump','badging',file]);
 const match=badging.match(/^package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'/m);
 if(!match)throw Error('Cannot read APK identity: '+entry.name);
 const id=Object.keys(packages).find(k=>packages[k]===match[1]);
 if(!id){console.log('Skipped unrelated package: '+entry.name);continue;}
 const build=Number(match[2]),version=match[3];
 if(!Number.isSafeInteger(build)||build<1)throw Error('Invalid versionCode: '+entry.name);
 // Public production downloads must not silently become debug/beta packages.
 if(/^application-debuggable/m.test(badging)||/(beta|alpha|debug|snapshot|rc)/i.test(version))throw Error('Not a production release: '+entry.name);
 const bytes=fs.readFileSync(file);
 candidates[id].push({file,name:entry.name,build,version,sha256:hash(bytes),size:bytes.length});
}
const selected={};
for(const id of Object.keys(packages)){
 const list=candidates[id].sort((a,b)=>b.build-a.build||a.name.localeCompare(b.name));
 if(!list.length)throw Error('No '+id+' APK found in website/downloads.');
 const top=list[0];
 if(list.some(c=>c.build===top.build&&c.sha256!==top.sha256))throw Error('Different APKs share the newest '+id+' build '+top.build+'. Remove the ambiguous file before retrying.');
 if(top.build<config[id].build)throw Error('Refusing '+id+' downgrade from '+config[id].build+' to '+top.build+'.');
 if(top.build===config[id].build&&top.sha256!==config[id].sha256)throw Error('APK bytes changed without a new '+id+' versionCode. Use a newly numbered release.');
 const cert=run(java,['-jar',signer,'verify','--print-certs',top.file]);
 const fingerprints=[...cert.matchAll(/Signer #\d+ certificate SHA-256 digest: ([a-fA-F0-9]+)/g)].map(m=>m[1].toLowerCase());
 if(fingerprints.length!==1||fingerprints[0]!==pin)throw Error('Wrong production signer: '+top.name);
 selected[id]=top;
 console.log(`${id}: ${top.version} / build ${top.build} / ${top.size} bytes / signature OK`);
}
// Compute every output after all APK validation succeeds; do not overwrite APK bytes.
const next=structuredClone(config);
for(const [id,c]of Object.entries(selected))next[id]={...config[id],url:'downloads/'+encodeURIComponent(c.name),version:c.version,build:c.build,sha256:c.sha256};
const {render}=await import(pathToFileURL(path.join(website,'assets/js/render.js')));
// Renderer and this module share the imported configuration object.
for(const id of Object.keys(selected))Object.assign(config[id],next[id]);
const catalog={schema_version:1,website:next.origin,support_email:next.support,releases:{}};
for(const id of ['ios','host','android','windows']){
 const r=next[id],android=id==='host'||id==='android';
 catalog.releases[id]={platform:android?'android':id,role:id==='host'?'host':'client',channel:id==='windows'?'preview':'production',version:r.version,build:r.build??null,download_status:r.url?'ready':'unpublished',download_url:r.url?new URL(r.url,next.origin+'/').href:null,size_bytes:selected[id]?.size??null,sha256:r.sha256??null,signer_certificate_sha256:android?pin:null};
}
const outputs=new Map([
 [configFile,'// Generated by Update-Releases.ps1; do not edit Android release fields by hand.\nexport const config = Object.freeze('+JSON.stringify(next,null,2)+');\n'],
 [path.join(website,'releases.json'),JSON.stringify(catalog,null,2)+'\n'],
 [path.join(website,'downloads/SHA256SUMS.txt'),Object.values(selected).map(c=>`${c.sha256}  ${c.name}`).join('\n')+'\n']
]);
const revision=hash(JSON.stringify(catalog)).slice(0,12);
const dictionary=JSON.parse(fs.readFileSync(path.join(website,'assets/js/locales/en.json'),'utf8'));
for(const [name,page]of [['index.html','home'],['setup.html','setup']]){
 const file=path.join(website,name),html=fs.readFileSync(file,'utf8');
 if((html.match(/<main id="main">/g)||[]).length!==1)throw Error('Invalid main boundary in '+name);
 const rendered=html.replace(/<main id="main">[\s\S]*?<\/main>/,render(dictionary,page).match(/<main id="main">[\s\S]*?<\/main>/)[0]).replace(/src="assets\/js\/app\.js(?:\?v=[^"]*)?"/,'src="assets/js/app.js?v='+revision+'"');
 outputs.set(file,rendered);
}
if(options.check){
 const stale=[...outputs].filter(([file,text])=>!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==text).map(([file])=>path.relative(website,file));
 if(stale.length)throw Error('Stale website files: '+stale.join(', ')+'. Run without -Check.');
 console.log('PASS: newest signed APKs, config, catalog, checksum file and HTML are synchronized.');
}else{
 for(const [file,text]of outputs)if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==text)fs.writeFileSync(file,text);
 console.log('Updated config.js, releases.json, SHA256SUMS.txt and Home/Setup HTML.');
 console.log('Publish the updated website folder to GitHub Pages. Old APK files were preserved.');
}
