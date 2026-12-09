import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
if(process.platform!=='win32')throw Error('Build the Windows executable on Windows.');
const root=process.cwd(),out=path.join(root,'dist');fs.mkdirSync(out,{recursive:true});
const assets=Object.fromEntries(['index.html','style.css','journey.css','pack-format.js','pack-loader.js','app.js'].map(n=>[n,path.join(root,'docs/review-program/demo',n)]));
const exe=path.join(out,'ShuJing-Offline.exe');
const validator=fs.readFileSync(assets['pack-format.js'],'utf8');
const launcher=fs.readFileSync(path.join(root,'desktop/launcher.cjs'),'utf8').replace("const PackFormat=require('../docs/review-program/demo/pack-format.js');",`const PackFormat=(()=>{const module={exports:{}};${validator}\nreturn module.exports;})();`);
const bundle=path.join(out,'launcher-bundle.cjs');fs.writeFileSync(bundle,launcher);
const config={main:bundle,output:exe,disableExperimentalSEAWarning:true,useSnapshot:false,useCodeCache:false,execArgvExtension:'none',assets};
const configPath=path.join(out,'sea-config.json');fs.writeFileSync(configPath,JSON.stringify(config,null,2));
execFileSync(process.execPath,['--build-sea',configPath],{stdio:'inherit'});
// Use Windows GUI subsystem so double-clicking does not open an extra console window.
const binary=fs.readFileSync(exe),pe=binary.readUInt32LE(0x3c);if(binary.toString('ascii',pe,pe+4)!=='PE\0\0')throw Error('Invalid PE output');binary.writeUInt16LE(2,pe+24+68);fs.writeFileSync(exe,binary);
console.log(JSON.stringify({exe,bytes:fs.statSync(exe).size,node:process.version,arch:process.arch}));
