import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";

const { chromium, firefox, webkit } = createRequire(import.meta.url)("playwright");
const engine = process.env.ALVOREM_ENGINE || "chromium";
const executablePath = process.env.ALVOREM_BROWSER;
const base = new URL(process.env.ALVOREM_PREVIEW_URL || "http://127.0.0.1:3360");
assert.ok(base.hostname === "127.0.0.1" || base.hostname.endsWith(".vercel.app"), "Review environment only");
const out = process.env.ALVOREM_EVIDENCE || "../work/qa/phase52/browser";
await mkdir(out, { recursive: true });
const browser = await {chromium,firefox,webkit}[engine].launch({executablePath:executablePath||undefined,args:engine==="chromium"?["--no-sandbox","--disable-dev-shm-usage"]:[]});
const pages = { home: "", solutions: "/solutions", showroom:"/showroom", about:"/about", contact:"/contact" };
const demoIds = ["executive","procurement","migration","monitoring","matching","finance","distribution"];
const sizes = { desktop:{width:1600,height:1000}, tablet:{width:820,height:1180}, mobile:{width:390,height:844} };
const report={renderer:engine,version:browser.version(),origin:base.origin,visuals:[],functional:[],accessibility:[],performance:[],errors:[]};
const path=(route,lang)=>lang==="ro"?"/ro"+route:route||"/";
const visit=(page,route,lang="en")=>page.goto(new URL(path(route,lang),base).href,{waitUntil:"load",timeout:25000});

function monitor() {
  window.phase5Metrics={lcp:0,cls:0,icp:[]};
  const supports=(type)=>PerformanceObserver.supportedEntryTypes.includes(type);
  if(supports("largest-contentful-paint")) new PerformanceObserver(list=>{
    const value=list.getEntries().at(-1)?.startTime;
    window.phase5Metrics.lcp=value||window.phase5Metrics.lcp;
  }).observe({type:"largest-contentful-paint",buffered:true});
  if(supports("layout-shift")) new PerformanceObserver(list=>{
    for(const entry of list.getEntries()) if(!entry.hadRecentInput) window.phase5Metrics.cls+=entry.value;
  }).observe({type:"layout-shift",buffered:true});
  if(supports("event")) new PerformanceObserver(list=>{
    for(const entry of list.getEntries()) if(entry.interactionId) window.phase5Metrics.icp.push(entry.duration);
  }).observe({type:"event",buffered:true,durationThreshold:16});
}

async function makeContext(settings={}) {
  const context=await browser.newContext(settings);
  await context.addInitScript(monitor);
  const page=await context.newPage();
  // Authenticate each isolated browser context with the scoped review share link, if provided.
  if(base.searchParams.has("_vercel_share")) {
    const response=await page.goto(base.href,{waitUntil:"domcontentloaded",timeout:25000});
    assert.equal(response.status(),200,"Review share link must open");
    assert.equal(new URL(page.url()).origin,base.origin,"Unexpected authentication redirect");
    await page.locator("main [data-phase5-page]").waitFor();
  }
  page.on("pageerror",error=>report.errors.push({url:page.url(),error:error.message}));
  return {context,page};
}

async function shape(page) {
  await page.evaluate(()=>document.fonts.ready);
  return page.evaluate(async ()=>{
    const main=document.querySelector("main");
    const imgs=[...main.querySelectorAll("img")];
    await Promise.all(imgs.filter(img=>img.loading!=="lazy").map(i=>i.decode()));
    const node=main.querySelector("[data-flow]")?.firstElementChild;
    const bg=node ? getComputedStyle(node.querySelector("div")).backgroundImage : null;
    return {
      lang:document.documentElement.lang,theme:document.documentElement.dataset.theme,width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,
      h1:main.querySelector("h1")?.textContent?.trim(), title:document.title,
      image:imgs.filter(i=>i.loading!=="lazy").map(i=>({width:i.naturalWidth,source:new URL(i.currentSrc).pathname})),
      background:bg && [...bg.matchAll(/url\("(.*?)"\)/g)].map(entry=>new URL(entry[1],location.href).pathname),
      fcp:Math.round(performance.getEntriesByName("first-contentful-paint")[0]?.startTime??0),
      lcp:Math.round(window.phase5Metrics.lcp),cls:+window.phase5Metrics.cls.toFixed(5),
    };
  });
}
async function visualMatrix() {
  for(const [device,viewport] of Object.entries(sizes)) for(const theme of ["dark","light"]) for(const locale of ["en","ro"]) {
    const {page,context}=await makeContext({viewport,deviceScaleFactor:device==="mobile"?2:1,hasTouch:device==="mobile",isMobile:device==="mobile",reducedMotion:"reduce",colorScheme:theme});
    for(const [slug,route] of Object.entries(pages)) {
      const response=await visit(page,route,locale);
      assert.equal(response.status(),200);
      assert.match(response.headers()["x-robots-tag"],/noindex/i);
      assert.match(response.headers()["content-security-policy"],/frame-ancestors 'none'/);
      assert.equal(await page.locator("main [data-phase5-page]").getAttribute("data-phase5-page"),slug);
      const data=await shape(page);
      assert.equal(data.lang,locale);
      assert.equal(data.theme,theme);
      assert.ok(data.scrollWidth<=data.width+1,JSON.stringify({slug,device,theme,locale,...data}));
      assert.ok(data.h1 && data.title.includes("ALVOREM"));
      const file=`${slug}-${theme}-${locale}-${device}.jpg`;
      await page.screenshot({path:join(out,file),type:"jpeg",quality:88,fullPage:true,animations:"disabled",scale:"css"});
      const settled=await shape(page);
      report.visuals.push({slug,locale,theme,device,viewport,file,...settled});
      console.log("CAPTURE",file,settled.lcp,settled.cls);
    }
    await context.close();
  }
}

async function functional() {
  for(const lang of ["en","ro"]) for(const theme of ["light","dark"]) {
    const {page,context}=await makeContext({viewport:{width:390,height:844},colorScheme:theme,reducedMotion:"reduce",hasTouch:true,isMobile:true});
    await visit(page,"",lang);
    for (const width of [320,375,390,430]) {
      await page.setViewportSize({width,height:844});
      const geometry=await page.locator("[data-theme-select]").evaluate(select=>{
        const control=select.parentElement, svg=control.querySelector("svg"), menu=document.querySelector("[data-menu-toggle]");
        const a=control.getBoundingClientRect(), b=svg.getBoundingClientRect(), c=menu.getBoundingClientRect();
        const language=control.nextElementSibling.nextElementSibling.getBoundingClientRect();
        return {width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,iconWidth:b.width,iconHeight:b.height,contained:b.left>=a.left&&b.right<=a.right&&b.top>=a.top&&b.bottom<=a.bottom,nonOverlap:a.right<=language.left&&language.right<=c.left};
      });
      assert.equal(geometry.iconWidth,18); assert.equal(geometry.iconHeight,18);
      assert(geometry.contained && geometry.nonOverlap && geometry.scroll<=geometry.width+1,JSON.stringify(geometry));
    }
    await page.setViewportSize({width:390,height:844});
    const focus=page.locator("[data-menu-toggle]");
    await focus.press("Enter");
    await page.locator("#site-navigation").waitFor();
    assert.equal(await page.locator("#site-navigation a").count(),5);
    assert.ok(await page.evaluate(()=>document.activeElement?.closest("#site-navigation")));
    await page.keyboard.press("Escape");
    assert.equal(await focus.getAttribute("aria-expanded"),"false");
    assert.equal(await page.locator("html").getAttribute("data-theme"),theme);
    await page.locator("[data-flow] button").nth(1).press("Space");
    assert.equal(await page.locator("[data-flow]").getAttribute("data-stage"),"1");
    assert.equal(await page.locator("[data-flow] button").nth(1).getAttribute("aria-pressed"),"true");
    assert.equal(await page.locator("main article").evaluate(i=>getComputedStyle(i.querySelector('[data-flow] div div')).animationName),"none");
    const select=page.locator("[data-theme-select]");
    await select.selectOption(theme==="light"?"dark":"light");
    await page.getByRole("button",{name:lang==="ro"?"EN":"RO",exact:true}).click();
    await page.waitForURL(new URL(lang==="ro"?"/":"/ro",base).href);
    assert.equal(await page.locator("html").getAttribute("data-theme"),theme==="light"?"dark":"light");
    await page.locator("[data-theme-select]").selectOption("system");
    assert.equal(await page.locator("html").getAttribute("data-theme"),theme);

    await visit(page,pages.solutions,lang);
    assert.equal(await page.locator("[data-phase5-page] section[id] > details").count(),5);
    await page.locator("#reconciliation summary").press("Enter");
    assert.equal(await page.locator("#reconciliation details").getAttribute("open"),"");
    const auditLink=page.locator("#performance details a");
    assert.equal(new URL(await auditLink.getAttribute("href"),base).pathname,path("/business-performance-audit",lang));

    await visit(page,pages.showroom,lang);
    assert.equal(await page.locator("[data-phase5-demo]").count(),6);
    const bridge=page.locator('[data-exhibit-chart="bridge"]');
    assert.match(await bridge.innerText(),/CRN-108/);
    assert.match(await bridge.innerText(),/INV-105/);
    const chart=page.getByRole("group",{name:/Analytical view|Vedere analitică/});
    await chart.getByRole("button").nth(1).press("Space");
    const categories=page.locator('[data-exhibit-chart="categories"]');
    assert.equal(await categories.locator("dt").count(),3);
    const categoryMargins=(await categories.locator("strong").allTextContents()).map(text=>Number(text.replace(/\D/g,"")));
    assert.equal(categoryMargins.reduce((sum,value)=>sum+value),108500);
    await chart.getByRole("button").first().press("Space");
    await bridge.waitFor();
    await page.getByRole("group",{name:/Filter demonstrations|Filtrează demonstrațiile/}).getByRole("button").nth(2).press("Space");
    assert.equal(await page.locator("[data-phase5-demo]").count(),2);
    const filterStatus=page.locator("[data-phase5-page] [role=status]");
    assert(await filterStatus.isVisible());
    assert.match(await filterStatus.innerText(),/2.*6/);
    await page.getByRole("group",{name:/Filter demonstrations|Filtrează demonstrațiile/}).getByRole("button").first().press("Space");
    assert.equal(await page.locator("[data-phase5-demo]").count(),6);
    const featured=page.locator(`main a[href="${path("/showroom/distribution",lang)}"]`).first();
    await featured.click();
    await page.locator("[data-distribution-kpi]").first().waitFor();
    const metrics=page.locator("[data-distribution-kpi] strong");
    const starting=await metrics.allTextContents();
    assert.equal(starting[1].replace(/\D/g,""),"108500");
    await page.locator("#category").selectOption({index:1});
    assert.notDeepEqual(await metrics.allTextContents(),starting);
    await page.locator("#category").selectOption("");
    assert.deepEqual(await metrics.allTextContents(),starting);
    await page.locator(`main a[href="${path("/contact?service=audit#message",lang)}"]`).click();
    await page.locator("#enquiry-heading").waitFor();
    assert.equal(await page.locator("main form").isVisible(),true);
    assert.equal(await page.locator("select[name=service]").inputValue(),"audit");

    for(const id of demoIds.filter(id=>id!=="distribution")) {
      assert.equal((await visit(page,"/showroom/"+id,lang)).status(),200);
      const panel=page.locator(`section[data-project="${id}"]`);
      await panel.locator("table").first().waitFor();
      const before=await panel.locator("strong").allTextContents();
      const slider=panel.locator('input[type="range"]').first();
      if(await slider.count()) await slider.press("End");
      else await panel.locator("select").first().selectOption({index:1});
      assert.notDeepEqual(await panel.locator("strong").allTextContents(),before,id);
    }

    await visit(page,"/contact",lang);
    assert.equal(await page.locator("main form").isVisible(),false);
    await page.locator('main a[href="#message"]').press("Enter");
    await page.locator("#enquiry-heading").waitFor();
    await page.waitForFunction(()=>document.activeElement?.id==="enquiry-heading");
    await page.getByRole("button",{name:/^Close enquiry|^Închide solicitarea/}).press("Space");
    await page.waitForFunction(()=>document.activeElement?.id==="open-message" && window.location.hash==="");
    assert.equal(await page.locator("main form").isVisible(),false);
    await visit(page,"/about",lang);
    await visit(page,"/contact#book",lang);
    await page.locator("#enquiry-heading").waitFor();
    assert.match(await page.locator("#book h2").innerText(),/20/);
    await visit(page,"/contact",lang);
    await page.locator('main a[href="#book"]').click();
    await page.waitForFunction(()=>window.location.hash==="#book");
    assert.match(await page.locator("#book h2").innerText(),/20/);
    const form=page.locator("main form");
    await form.getByRole("button",{name:/Test enquiry|Testează solicitarea/i}).click();
    assert.equal(await form.locator('[name="name"]').evaluate(e=>e.validity.valueMissing),true);
    if(lang==="en" && theme==="light") {
      await form.locator('[name="name"]').fill("Fictional Example");
      await form.locator('[name="email"]').fill("phase52@example.com");
      await form.locator('[name="description"]').fill("Synthetic ALVOREM preview verification. Time zone CET and preferred windows are fictional.");
      const submission=page.waitForResponse(r=>r.request().method()==="POST"&&r.url().endsWith("/api/showroom-contact"));
      await form.getByRole("button",{name:/Test enquiry|Testează solicitarea/i}).click();
      const res=await submission;
      assert.equal(res.status(),200);
      assert.equal((await res.json()).code,"preview_accepted");
      await form.getByRole("status").waitFor();
    }
    assert.equal((await visit(page,"/privacy",lang)).status(),200);
    assert.equal((await visit(page,"/legal",lang)).status(),200);
    await page.setViewportSize({width:1600,height:1000});
    await visit(page,"",lang);
    const segments=page.locator("[data-theme-segments]");
    await segments.getByRole("button",{name:lang==="ro"?"Întunecată":"Dark",exact:true}).press("Space");
    assert.equal(await page.locator("html").getAttribute("data-theme"),"dark");
    await segments.getByRole("button",{name:lang==="ro"?"Luminoasă":"Light",exact:true}).press("Space");
    assert.equal(await page.locator("html").getAttribute("data-theme"),"light");
    await segments.getByRole("button",{name:lang==="ro"?"Sistem":"System",exact:true}).press("Space");
    assert.equal(await page.locator("html").getAttribute("data-theme"),theme);
    report.functional.push({lang,theme,checks:["5 mobile nav links and keyboard focus","language/theme persistence","reduced motion","home transformation control","five solution details","showroom category filter","exhibit bridge and category totals","all seven demo filters and outputs","call and message intent / direct anchor / focus / close","three desktop theme segments","form validation","privacy/legal links"]});
    console.log("FUNCTIONAL",lang,theme);
    await context.close();
  }
}

async function axe() {
  if(!process.env.ALVOREM_AXE) return;
  for(const theme of ["light","dark"]) for(const locale of ["en","ro"]) {
    const {context,page}=await makeContext({viewport:sizes.desktop,colorScheme:theme,reducedMotion:"reduce"});
    await context.addInitScript({path:process.env.ALVOREM_AXE});
    for(const [slug,route] of Object.entries(pages)) {
      await visit(page,route,locale);
      await shape(page);
      const {violations,incomplete}=await page.evaluate(()=>window.axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}}));
      report.accessibility.push({slug,locale,theme,violations:violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})),contrastForManualReview:incomplete.filter(i=>i.id==="color-contrast").flatMap(i=>i.nodes.map(n=>n.target))});
    }
    await context.close();
  }
}

async function performance() {
  if(engine!=="chromium")return;
  for(const route of Object.values(pages)) {
    const {context,page}=await makeContext({viewport:sizes.mobile,deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:"reduce",colorScheme:"dark"});
    const client=await context.newCDPSession(page);
    await client.send("Network.enable");
    await client.send("Network.emulateNetworkConditions",{offline:false,latency:80,downloadThroughput:200000,uploadThroughput:93750});
    await client.send("Emulation.setCPUThrottlingRate",{rate:4});
    await visit(page,route);
    await shape(page);
    await page.waitForFunction(()=>window.phase5Metrics.lcp>0);
    const menu=page.locator("[data-menu-toggle]");
    await menu.click();
    await page.locator("#site-navigation").waitFor();
    await page.keyboard.press("Escape");
    await page.waitForFunction(()=>document.querySelector("[data-menu-toggle]").getAttribute("aria-expanded")==="false");
    const timing=await page.evaluate(()=>({lcp:Math.round(window.phase5Metrics.lcp),cls:+window.phase5Metrics.cls.toFixed(5),maxObservedInteraction:window.phase5Metrics.icp.length ? Math.max(...window.phase5Metrics.icp) : null}));
    report.performance.push({route:route||"/",...timing,downloadKbps:1600,latencyMs:80,cpuSlowdown:4,viewport:sizes.mobile});
    console.log("PERF",route||"/",timing);
    await context.close();
  }
}

try {
  const only=process.argv[2]||"all";
  if(only==="all"||only==="visual")await visualMatrix();
  if(only==="all"||only==="functional")await functional();
  if(only==="all"||only==="axe")await axe();
  if(only==="all"||only==="perf")await performance();
} finally {
  await browser.close();
  await writeFile(join(out,`${process.argv[2]||"all"}.json`),JSON.stringify(report,null,2)+"\n");
}
assert.deepEqual(report.errors,[]);
assert.ok(report.accessibility.every(i=>i.violations.length===0),JSON.stringify(report.accessibility.filter(i=>i.violations.length)));
