import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const shots = [
  ['login','http://localhost:3000/login'],
  ['dashboard','http://localhost:3000/dashboard'],
  ['conformite','http://localhost:3000/conformite'],
  ['sites','http://localhost:3000/sites'],
  ['textes','http://localhost:3000/textes'],
  ['actions','http://localhost:3000/actions'],
  ['assistant','http://localhost:3000/assistant'],
  ['veille','http://localhost:3000/veille'],
];
for (const [name,url] of shots){
  await p.goto(url,{waitUntil:'networkidle'});
  await p.waitForTimeout(1400);
  await p.screenshot({ path:`preview-${name}.png`, fullPage:false });
  console.log('shot',name);
}
await b.close();
