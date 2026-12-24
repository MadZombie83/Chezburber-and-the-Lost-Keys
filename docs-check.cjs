// Small docs and version consistency check. Needs no browser or network.
// Usage: node docs-check.cjs
const fs=require('fs'),path=require('path');
const root=__dirname,read=f=>fs.readFileSync(path.join(root,f),'utf8'),exists=f=>fs.existsSync(path.join(root,f));
const fail=[],check=(ok,msg)=>{if(!ok)fail.push(msg)};
const v=JSON.parse(read('desktop/package.json')).version,esc=v.replace(/\./g,'\\.');
const lock=JSON.parse(read('desktop/package-lock.json'));
check(/^\d+\.\d+\.\d+$/.test(v),'desktop/package.json needs a plain x.y.z version');
check(lock.version===v,'desktop/package-lock.json version must match '+v);
check(lock.packages&&lock.packages['']&&lock.packages[''].version===v,'desktop/package-lock.json root package version must match '+v);
const gm=read('game.js').match(/const GAME_VERSION='([^']+)'/);
check(gm&&gm[1]===v,'game.js GAME_VERSION must match '+v+(gm?' (found '+gm[1]+')':' (missing)'));
const readme=read('README.md'),helpFile='LostKeys-Help-'+v+'.md',help=exists(helpFile)?read(helpFile):'';
check(exists(helpFile),helpFile+' is missing');
check(help.includes('— Help ('+v+')'),helpFile+' title must name '+v);
check(readme.includes('Current source: **'+v+'**'),'README current source must be '+v);
check(readme.includes('releases/tag/'+v+')'),'README latest release link must be '+v);
check(readme.includes('('+helpFile+')'),'README must link '+helpFile);
check(new RegExp('\\[!\\[[^\\]]*\\]\\(docs/screenshots/'+esc+'/[^)]+\\)\\]\\(SCREENSHOTS\\.md\\)').test(readme),'README main screenshot must use docs/screenshots/'+v+'/');
check(readme.includes('node docs-check.cjs'),'README check list must include node docs-check.cjs');
const changelog=read('CHANGELOG.md'),testing=read('TESTING-DEMO.md');
check(changelog.includes('Current source version: **'+v+'**'),'CHANGELOG current source version must be '+v);
const runId=(testing.match(new RegExp('The '+esc+' files(?: on the GitHub release)? come from (?:workflow )?run `(\\d+)`'))||[])[1];
const latestRun=(changelog.match(/run `(\d+)`/)||[])[1];
check(!!runId,'TESTING-DEMO must name the '+v+' release run');
check(!!latestRun&&runId===latestRun,'TESTING-DEMO run '+(runId||'none')+' must match the latest CHANGELOG run '+(latestRun||'none'));
check(testing.includes('node docs-check.cjs'),'TESTING-DEMO check list must include node docs-check.cjs');
check(read('desktop/README.md').includes(v),'desktop/README.md must mention '+v);
const notesFile='.github/release-notes-'+v+'.md',notes=exists(notesFile)?read(notesFile):'';
check(exists(notesFile),notesFile+' is missing');
check(notes.includes(v),notesFile+' must mention '+v);
const packages=['win-x64.msi','win-x64-setup.exe','win-x64.zip','linux-x86_64.AppImage','linux-x86_64.flatpak','linux-amd64.deb','chromebook.zip','mac-universal.dmg','mac-universal.zip'].map(s=>'Chezburber-and-the-Lost-Keys-'+v+'-'+s);
for(const p of packages){
 check(readme.includes(p),'README must list '+p);
 check(notes.includes(p),notesFile+' must list '+p);
}
const workflow=read('.github/workflows/windows.yml');
check(workflow.includes('Publish the tested desktop packages to GitHub release '+v),'workflow input must name release '+v);
check(workflow.includes('Publish GitHub release '+v),'workflow publish job must name release '+v);
for(const os of ['windows','linux','macos'])check(workflow.includes(os+'-tested-'+v),'workflow must use '+os+'-tested-'+v);
check(read('desktop/chromebook/README.txt').includes('Chezburber-and-the-Lost-Keys-'+v+'-linux-amd64.deb'),'Chromebook notes must name the '+v+' Linux packages');
// Current docs must not link an older Help file or name packages from an older version.
const currentDocs=['README.md','SUPPORT.md','FEATURES.md','TESTING-DEMO.md','SCREENSHOTS.md','desktop/README.md','desktop/chromebook/README.txt',helpFile,notesFile];
for(const f of currentDocs){
 const s=read(f);
 for(const m of s.matchAll(/LostKeys-Help-(\d+\.\d+\.\d+)\.md/g))check(m[1]===v,f+' links Help '+m[1]+' instead of '+v);
 for(const m of s.matchAll(/Chezburber-and-the-Lost-Keys-(\d+\.\d+\.\d+)-/g))check(m[1]===v,f+' names a '+m[1]+' package instead of '+v);
}
// The gallery is current and every screenshot path in the current docs exists.
const shots=read('SCREENSHOTS.md');
check(shots.includes('**Chezburber and the Lost Keys '+v+'**'),'SCREENSHOTS gallery must start from '+v);
check(shots.includes('('+helpFile+')'),'SCREENSHOTS must link '+helpFile);
check(new RegExp('docs/screenshots/'+esc+'/').test(shots),'SCREENSHOTS must show docs/screenshots/'+v+'/');
check(exists(path.join('docs','screenshots',v)),'docs/screenshots/'+v+'/ is missing');
for(const m of shots.matchAll(new RegExp('docs/screenshots/'+esc+'/([^)]+)','g')))check(exists('docs/screenshots/'+v+'/'+m[1]),'missing '+v+' screenshot '+m[1]);
const images=new Set();
for(const s of [readme,shots,help])for(const m of s.matchAll(/\]\((docs\/screenshots\/[^)]+)\)/g))images.add(m[1]);
check(images.size>0,'docs must reference screenshots');
for(const img of images)check(exists(img),'missing screenshot '+img);
if(fail.length){
 console.error('Docs check failed ('+fail.length+'):');
 for(const f of fail)console.error(' - '+f);
 process.exit(1)
}
console.log('Pass: version '+v+' and docs agree: version strings, Help link, package names, release run '+latestRun+', workflow and '+images.size+' screenshot paths');
