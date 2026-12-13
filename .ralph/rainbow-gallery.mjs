// Run after all twenty independent proposals are present; output is local preview only.
import { readFile, writeFile } from 'node:fs/promises';
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const cards=[];
for(let i=1;i<=20;i++){
 const id=String(i).padStart(2,'0');
 const v=JSON.parse(await readFile(new URL(`rainbow/${id}.json`,import.meta.url),'utf8'));
 if(v.colors.length!==6||!v.colors.every(x=>/^#[\da-f]{6}$/i.test(x))||!v.sources?.length)throw Error(`Invalid submission ${id}`);
 const shadow=v.shadow.replace(/^drop-shadow\((.*)\)$/,'$1');
 if(/[;{}<>]/.test(shadow))throw Error(`Invalid shadow ${id}`);
 const css=v.colors.map((c,n)=>`--qz-spectrum-${n+1}:${c}`).join(';')+`;filter:drop-shadow(${shadow})`;
 cards.push(`<article><small>${id} · ${escape(v.name)}</small><div class="qz-brand"><span style="${escape(css)}" class="qz-wordmark">PlutoKeating</span></div><details><summary>依据</summary><p>${escape(v.reason)}</p>${v.sources.filter(x=>typeof x==='string'&&/^https?:\/\//.test(x)).map(x=>`<a href="${escape(x)}">${escape(new URL(x).hostname)}</a>`).join(' · ')}</details></article>`);
}
await writeFile('dist/rainbow-study.html',`<!doctype html><html lang="zh-CN"><meta charset=utf-8><meta name="viewport" content="width=device-width, initial-scale=1"><title>20 份独立字标打样</title><link rel="stylesheet" href="/style.css"><style>html,body{color-scheme:light;background:#fffcf7;color:#302438}body{padding:24px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:12px}article{padding:12px;border-bottom:1px solid #ccc}small,details{font:13px/1.4 sans-serif}.qz-brand{margin:12px 0}details{color:#604a59}</style><h1>20 份独立字标打样</h1><main>${cards.join('')}</main></html>`);
