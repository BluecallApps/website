import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const website=fileURLToPath(new URL('../',import.meta.url));
const args=process.argv.slice(2);
if(args[0]!=='--output'||!args[1])throw Error('Expected --output followed by the upload folder.');
const output=path.resolve(args[1]);
const sync=fileURLToPath(new URL('./sync-releases.mjs',import.meta.url));
const syncArgs=args.slice(2);
execFileSync(process.execPath,[sync,...syncArgs],{stdio:'inherit',windowsHide:true});
execFileSync(process.execPath,[sync,'--check',...syncArgs],{stdio:'inherit',windowsHide:true});

// Each ZIP is a complete release update, so rerunning cannot omit an APK that
// has not been uploaded yet. Shared content and policy assets travel together so release updates remain complete.
const catalog=JSON.parse(fs.readFileSync(path.join(website,'releases.json'),'utf8'));
const names=['assets/js/config.js','assets/js/app.js','releases.json','downloads/SHA256SUMS.txt','index.html','setup.html','privacy.html','terms.html','refunds.html','sitemap.xml',
 'assets/js/render.js','assets/js/comparison.js','assets/js/bidi.js','assets/js/diagram.js','assets/js/pricing.js','assets/css/site.css','assets/css/pricing.css',
 ...['en','ar','ur','tr'].map(lang=>'assets/js/locales/'+lang+'.json')];
for(const role of ['host','android',...['windows','macos'].filter(id=>catalog.releases[id]?.download_status==='ready')]){
 const release=catalog.releases[role];
 const url=new URL(release.download_url);
 const name=decodeURIComponent(url.pathname.slice(1));
 const extension=['windows','macos'].includes(role)?/^downloads\/[^/\\]+\.zip$/i:/^downloads\/[^/\\]+\.apk$/i;
 if(url.origin!==new URL(catalog.website).origin||!extension.test(name)||name.includes('\0')||name.includes('..'))throw Error('Invalid '+role+' package path.');
 const bytes=fs.readFileSync(path.join(website,name));
 if(bytes.length!==release.size_bytes||createHash('sha256').update(bytes).digest('hex')!==release.sha256)throw Error('APK changed after verification: '+name);
 names.push(name);
}
const files=names.map(name=>{
 const file=path.join(website,name),bytes=fs.readFileSync(file);
 return {name,path:file,sha256:createHash('sha256').update(bytes).digest('hex')};
});
fs.mkdirSync(output,{recursive:true});
const stamp=new Date().toISOString().replace(/[-:.]/g,'');
const basename=`BlueCall-update-Host${catalog.releases.host.build}-Android${catalog.releases.android.build}-${stamp}.zip`;
const zip=path.join(output,basename),partial=zip+'.partial';
// Inline built-in .NET ZIP APIs work without running a PS1 file or changing
// PowerShell execution policy. Paths travel as data, never shell commands.
const powershell=String.raw`
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.IO.Compression
$spec=$env:BLUECALL_PACKAGE_INPUT | ConvertFrom-Json
$archive=[System.IO.Compression.ZipFile]::Open($spec.zip,[System.IO.Compression.ZipArchiveMode]::Create)
try {
 foreach($file in $spec.files) {
  [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,$file.path,$file.name,[System.IO.Compression.CompressionLevel]::Optimal)
 }
} finally { $archive.Dispose() }
$archive=[System.IO.Compression.ZipFile]::OpenRead($spec.zip)
try {
 if($archive.Entries.Count -ne $spec.files.Count) { throw 'ZIP entry count mismatch.' }
 foreach($file in $spec.files) {
  $entry=$archive.GetEntry($file.name)
  if($null -eq $entry) { throw ('Missing ZIP entry: '+$file.name) }
  $stream=$entry.Open()
  $sha=[System.Security.Cryptography.SHA256]::Create()
  try { $actual=([BitConverter]::ToString($sha.ComputeHash($stream))).Replace('-','').ToLowerInvariant() }
  finally { $stream.Dispose(); $sha.Dispose() }
  if($actual -ne $file.sha256) { throw ('ZIP content mismatch: '+$file.name) }
 }
} finally { $archive.Dispose() }
`;
execFileSync(path.join(process.env.SystemRoot||'C:\\Windows','System32/WindowsPowerShell/v1.0/powershell.exe'),['-NoLogo','-NoProfile','-NonInteractive','-Command',powershell],{
 stdio:'inherit',windowsHide:true,env:{...process.env,BLUECALL_PACKAGE_INPUT:JSON.stringify({zip:partial,files})}
});
fs.renameSync(partial,zip);
console.log('\nZIP verified: '+zip);
console.log('Contains the latest signed APKs, the published desktop ZIPs when present, release files and four languages:');
for(const name of names)console.log('  '+name);
console.log('Extract this ZIP and upload its contents to your existing website repository.');
