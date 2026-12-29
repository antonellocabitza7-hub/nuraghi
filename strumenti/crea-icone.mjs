import puppeteer from 'puppeteer-core';import {scena} from '../docs/js/disegni.js';
const b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'}),p=await b.newPage();
for(const[n,s]of[['icona-192',192],['icona-512',512],['icona-apple',180]]){await p.setViewport({width:s,height:s});await p.setContent(`<body style="margin:0">${scena().replace('<svg viewBox="0 0 400 400"',`<svg viewBox="50 50 300 300" width="${s}" height="${s}" style="display:block"`)}`);await p.screenshot({path:`docs/icone/${n}.png`})}
await b.close();
