const {chromium}=require('playwright'),path=require('path'),assert=require('assert'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1440,height:1000},acceptDownloads:true}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.goto('file://'+path.resolve('docs/validation/ASTRO_AGENT57_UNIFIED_PREVIEW.html'));
 await page.locator('[data-a57-k="status"]').getByText('106 profiles loaded',{exact:false}).waitFor();
 assert.ok((await page.locator('[data-a57-k="metrics"]').innerText()).includes('54'));
 await page.selectOption('[data-a57-k="route"]','marriage');assert.ok((await page.locator('[data-a57-k="routing"]').innerText()).includes('H2 · H7 · H11'));
 assert.equal(await page.locator('[data-a57-k="person"] option').count(),24);
 assert.ok((await page.locator('[data-a57-k="detail"]').innerText()).includes('Recorded-clock only'));
 await page.selectOption('[data-a57-k="route"]','promotion');assert.ok((await page.locator('[data-a57-k="metrics"]').innerText()).includes('0'));
 await page.selectOption('[data-a57-k="route"]','@spirituality');assert.ok((await page.locator('[data-a57-k="routing"]').innerText()).includes('Spirituality (8 separate routes)'));
 await page.selectOption('[data-a57-k="route"]','');await page.selectOption('[data-a57-k="scope"]','all');
 const dl=page.waitForEvent('download');await page.locator('[data-a57-act="export"]').click();const file=await dl;assert.equal(file.suggestedFilename(),'Agent57_Filtered_Evidence.csv');assert.equal(fs.readFileSync(await file.path(),'utf8').trim().split('\r\n').length,288);
 await page.selectOption('[data-a57-k="scope"]','timed');await page.screenshot({path:'/tmp/agent57_preview.png'});
 assert.deepEqual(errors,[]);await browser.close();const report={status:'PASS',checks:['offline preview loads 106 profiles','marriage filter and 23 chart selection','per-case MD/AD/PD evidence','zero-data promotion','spirituality group filter','CSV browser download 287 observations','no page errors'],scope:'Standalone preview browser E2E; full app Swiss and integration tests run separately.'};fs.writeFileSync('docs/validation/ASTRO_AGENT57_PREVIEW_BROWSER_TEST.json',JSON.stringify(report,null,2));console.log(report);
})().catch(e=>{console.error(e);process.exit(1)});
