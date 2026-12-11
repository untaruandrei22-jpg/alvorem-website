/* Run against a localhost candidate only. No live form submissions. */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const loadDependency = createRequire(import.meta.url);
const { chromium } = loadDependency("playwright");

const base = new URL(process.env.ALVOREM_PREVIEW_URL || "http://127.0.0.1:3084");
assert(["127.0.0.1", "localhost"].includes(base.hostname), "Local-only test runner");
const screenshots = process.env.ALVOREM_SCREENSHOTS;
const executablePath = process.env.ALVOREM_BROWSER;
const axe = process.env.ALVOREM_AXE;
const oracle = JSON.parse(execFileSync(process.env.PYTHON || "python3", [fileURLToPath(new URL("../distribution/verify.py", import.meta.url))], {encoding:"utf8"}));
const projects = ["executive","procurement","migration","monitoring","matching","finance"];
const pages = ["","/solutions","/industries","/business-performance-audit","/showroom","/showroom/distribution","/partnerships","/about","/contact","/privacy","/legal",...projects.map(s=>"/showroom/"+s)];
const widths = [1440,820,390];
const text = s=>s.trim().replace(/\s+/gu," ");
const slug = page=>page.replaceAll("/","-").replace(/^-/,"") || "home";
function isoMoney(locale, v) { return Intl.NumberFormat(locale).format(v)+" RON"; }
function isoRate(locale, v) { return v === null ? "—" : Intl.NumberFormat(locale,{minimumFractionDigits:2,maximumFractionDigits:2}).format(v)+"%"; }
function signed(locale,v) {return (v>0?"+":"")+isoMoney(locale,v);}
async function content(loc) {return (await loc.allTextContents()).map(text);}

async function go(page, route) {
  const response = await page.goto(new URL(route, base).href);
  assert.equal(response.status(),200,route);
  return response;
}
async function waitForDemo(page) {
  await page.locator("[data-distribution-kpi]").first().waitFor();
}
async function distribution(page, lang) {
  const region = lang === "ro" ? "ro-RO" : "en-GB";
  const prefix = lang === "ro" ? "Raportat " : "Reported ";
  await go(page,(lang === "ro" ? "/ro" : "")+"/showroom/distribution");
  await waitForDemo(page);
  for(const entry of oracle.cases){
    await page.locator("#category").selectOption(entry.category);
    await page.locator("#channel").selectOption(entry.channel);
    const {reported,reconciled,exceptions}=entry;
    assert.deepEqual(await content(page.locator("[data-distribution-kpi] strong")),
      [isoMoney(region,reconciled.net),isoMoney(region,reconciled.margin),isoRate(region,reconciled.rate)]);
    assert.deepEqual(await content(page.locator("[data-distribution-kpi] small")),
      [isoMoney(region,reported.net),isoMoney(region,reported.margin),isoRate(region,reported.rate)].map(item=>prefix+item));
    assert.deepEqual(await content(page.locator("[data-distribution-bridge] dd")),
      [isoMoney(region,reported.margin),...exceptions.map(item=>signed(region,item.impact)),isoMoney(region,reconciled.margin)]);
    assert.deepEqual(await content(page.locator("[data-distribution-exceptions] summary strong")),exceptions.map(item=>signed(region,item.impact)));
    assert.equal(await page.locator("[data-distribution-actions] li").count(),exceptions.length);
    assert.deepEqual(await content(page.locator("[data-distribution-control] dd")),
      entry.category || entry.channel ? [] : [oracle.control.net,oracle.control.cogs,oracle.control.margin,0,0,0].map(value=>isoMoney(region,value)));
  }
  await page.getByRole("button",{name:lang==="ro"?"Resetează filtrele":"Reset filters"}).click();
  assert.equal(await page.locator("#category").inputValue(),"");
  assert.equal(await page.locator("#channel").inputValue(),"");
  const entries = page.locator("[data-distribution-exceptions] details");
  await entries.first().locator("summary").click();
  assert.match(await entries.first().locator("tbody").innerText(),/INV-102/);
  assert.match(await entries.first().locator("tbody").innerText(),/CRN|absent/i);
  await entries.last().locator("summary").click();
  const actual = await content(entries.last().locator("tbody tr:nth-child(2) td"));
  assert.equal(actual.at(-2),isoMoney(region,122000));
  assert.equal(actual.at(-1),isoMoney(region,8000));
}

(async () => {
  const browser = await chromium.launch({executablePath,args:["--no-sandbox","--disable-dev-shm-usage","--disable-gpu"]});
  try {
    const context = await browser.newContext({ reducedMotion:"reduce" });
    const page = await context.newPage();
    page.setDefaultTimeout(7500);
    page.setDefaultNavigationTimeout(10000);
    const browserErrors=[];
    page.on("pageerror",error=>browserErrors.push(error.message));
    await page.addInitScript(() => {
      window.phase4CLS = 0;
      new PerformanceObserver(list=>{for(const entry of list.getEntries()) if(!entry.hadRecentInput) window.phase4CLS+=entry.value;})
        .observe({type:"layout-shift",buffered:true});
    });
    const reachable = new Set();
    if (screenshots) fs.mkdirSync(screenshots,{recursive:true});
    const measured=[];
    for (const width of process.env.ALVOREM_SKIP_MATRIX ? [] : widths) {
      await page.setViewportSize({width,height:width===1440?1000:900});
      for (const lang of ["ro","en"]) {
        for (const route of pages) {
          const url=(lang==="ro"?"/ro":"")+route || "/";
          const response=await go(page,url);
          assert.equal(await page.locator("html").getAttribute("lang"),lang,url);
          assert.equal(await page.locator("h1").count(),1,url);
          assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"),"https://alvorem.ro"+url.replace(/^\/$/,""),url);
          assert.equal(await page.locator('link[rel="alternate"][hreflang="ro"]').getAttribute("href"),"https://alvorem.ro/ro"+route,url);
          assert.equal(await page.locator('link[rel="alternate"][hreflang="en"]').getAttribute("href"),"https://alvorem.ro"+route,url);
          for (const col of ["x-content-type-options","content-security-policy","x-robots-tag"]) assert.ok(response.headers()[col],url+" "+col);
          assert.match(response.headers()["content-security-policy"],/frame-ancestors 'none'/,url);
          assert.match(response.headers()["x-robots-tag"],/noindex/,url);
          const title=await page.title();assert.match(title,/ALVOREM/);
          const body=await page.locator("main").innerText();
          assert.doesNotMatch(body,/\b(?:ALVO|OREM|freelanc(?:er|e))\b|\b(?:3[.,\s]?900|1[.,\s]?950)\s*RON\b/i,url);
          assert.equal(await page.locator('meta[property="og:image"]').getAttribute("content"),"https://alvorem.ro/showroom-social-"+lang+".png");
          if (route==="/showroom/distribution") await waitForDemo(page);
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),url+" overflow at "+width);
          for(const link of await page.locator("a[href]").evaluateAll(nodes=>nodes.map(node=>node.getAttribute("href")))){
            if(link.startsWith("/") && !link.startsWith("//")) reachable.add(link.split("#")[0]);
          }
          if (screenshots && lang==="ro" && ["/","", "/solutions","/business-performance-audit","/showroom","/showroom/distribution","/partnerships","/contact"].includes(route)) {
            await page.screenshot({path:path.join(screenshots,slug(route)+"-"+width+".png"),fullPage:true});
          }
          if (!route && lang==="ro") {
            await page.evaluate(()=>document.fonts.ready);
            measured.push({width,...await page.evaluate(()=>({cls:window.phase4CLS,domMs:Math.round(performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd)}))});
          }
        }
      }
    }
    for (const link of reachable) assert.equal((await context.request.get(new URL(link,base).href)).status(),200,link);
    for(const old of ["/careers","/work","/pricing","/start","/api/contact","/api/demo","/showroom/unknown","/ro/unknown"])
      assert.equal((await context.request.get(new URL(old,base).href)).status(),404,old);
    assert.match(await (await context.request.get(new URL("/robots.txt",base).href)).text(),/Disallow: \//);
    assert.doesNotMatch(await (await context.request.get(new URL("/sitemap.xml",base).href)).text(),/<loc>/);
    console.log((process.env.ALVOREM_SKIP_MATRIX ? 0 : widths.length * 2 * pages.length)+" page/locale/viewport checks, "+reachable.size+" internal links, metadata and access gates passed.");

    await page.setViewportSize({width:1440,height:1000});
    await go(page,"/ro");
    await page.keyboard.press("Tab");
    assert.match(await page.evaluate(()=>document.activeElement?.textContent),/sari|mergi|treci/i);
    await page.keyboard.press("Enter");
    assert.match(await page.evaluate(()=>document.activeElement?.id),/showroom-content/);
    await page.getByRole("button",{name:"EN",exact:true}).click();
    await page.waitForURL(url=>url.origin===base.origin && url.pathname==="/" && url.hash==="#showroom-content");
    assert.match(await page.locator("h1").innerText(),/Understand/);

    console.log("Keyboard skip link and locale switch passed.");
    for(const project of projects) {
      await go(page,"/showroom/"+project);
      const article=page.locator("article[data-project]");
      assert.equal(await article.getAttribute("data-project"),project);
      const filters=article.locator("select");
      if (await filters.count()) {
        const first=filters.first();
        const value=await first.locator("option").last().getAttribute("value");
        await first.selectOption(value);
        assert.equal(await first.inputValue(),value);
      }
      const slider=article.locator('input[type="range"]').first();
      if (await slider.count()) {
        const old=await slider.inputValue();
        await slider.press("End");
        if(old===await slider.inputValue()) await slider.press("Home");
        assert.notEqual(await slider.inputValue(),old);
      }
      assert.ok(await article.locator("table").count(),project);
      assert.ok(await article.getByRole("link",{name:/discuss/i}).count(),project);
    }
    console.log("Six legacy showroom interactions passed (controls, tables and service links).");
    for (const lang of ["ro","en"]) await distribution(page,lang);
    console.log("Distribution: 16/16 filter combinations in each language against SQLite, reset and both drill-downs passed.");

    await go(page,"/ro/contact?service=audit");
    assert.equal(await page.locator('select[name="service"]').inputValue(),"audit");
    assert.equal(await page.locator('input[type="file"]').count(),0);
    await page.locator("form button[type=submit]").click();
    assert.equal(await page.locator('input[name="name"]').evaluate(e=>e.validity.valueMissing),true);
    await page.locator('input[name="name"]').fill("ALVOREM QA");
    await page.locator('input[name="email"]').fill("qa@example.test");
    await page.locator('textarea[name="description"]').fill("Solicitare sintetică pentru verificarea formularului local.");
    const submitted=page.waitForResponse(r=>r.url().endsWith("/api/showroom-contact") && r.request().method()==="POST");
    await page.locator("form button[type=submit]").click();
    const result=await submitted;
    assert.equal(result.status(),200);
    assert.equal((await result.json()).code,"preview_accepted");
    assert.match(await page.getByRole("status").innerText(),/niciun email/i);
    if(axe) {
      for (const route of ["/ro","/ro/business-performance-audit","/ro/showroom/distribution","/ro/contact","/ro/showroom",...projects.map(project=>"/ro/showroom/"+project)]) {
        await go(page,route);if(route.endsWith("distribution")) await waitForDemo(page);
        await page.addScriptTag({path:axe});
        const found=await page.evaluate(async ()=>(await window.axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}})).violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.slice(0,8).map(n=>({target:n.target,summary:n.failureSummary}))})));
        assert.deepEqual(found,[],route+" "+JSON.stringify(found));
      }
      console.log("axe WCAG checks passed for home, audit, contact, showroom, distribution and all six legacy demos.");
    }
    assert.deepEqual(browserErrors,[]);
    console.log("Keyboard skip/language controls and simulated contact passed. No email sent, no browser script errors.");
    console.log("Local Romanian home (Chromium, no throttling):",JSON.stringify(measured));
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
