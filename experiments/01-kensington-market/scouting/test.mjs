import puppeteer from 'puppeteer-core'
const browser=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--disable-gpu']})
try{
const p=await browser.newPage()
p.on('pageerror',console.error)
await p.goto(new URL('Kensington-Checklist.html',import.meta.url).href)
await p.type('#q','film cafe')
await p.click('.item input')
await p.click('.star')
await p.type('#notes','Test note')
await p.reload()
console.log(await p.$eval('#brief',t=>t.value))
await p.click('#route')
await p.click('#chosen')
console.log(await p.$eval('#count',t=>t.textContent),await p.$$eval('.item',t=>t.length))
for(const width of [390,1280]){await p.setViewport({width,height:800});console.log(await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]))}
}finally{await browser.close()}
