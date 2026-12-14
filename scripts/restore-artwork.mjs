import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import sharp from "sharp";
const root = process.cwd();
const manifest = JSON.parse(await readFile(resolve(root, "artwork/restoration-manifest.json"), "utf8"));
const out = resolve(root,"public/brand/restored");
await mkdir(out,{recursive:true});
sharp.concurrency(1);
const reports=[];
for (const job of manifest.artwork) {
  const source=resolve(root,job.source);
  const meta=await sharp(source).metadata();
  if(meta.width!==job.width||meta.height!==job.height) throw new Error("Source dimensions changed: "+job.name);
  for(const width of job.tiers){
    const path=resolve(out,job.name+"-"+width+".webp");
    const enlarging=width>job.width;
    // Keep original composition and alpha. Mild sharpening avoids artificial halos.
    await sharp(source).resize({width,kernel:"lanczos3"}).sharpen({sigma:0.65,m1:0.1,m2:enlarging?0.55:0.3})
      .webp({quality:width<=768?88:92,alphaQuality:100,smartSubsample:true,effort:5}).toFile(path);
    const m=await sharp(path).metadata();
    if(m.width!==width||Math.abs(m.height-Math.round(job.height*width/job.width))>1||m.format!=="webp"||!m.size) {
      // metadata().size is not guaranteed for path inputs; verify bytes separately below.
      if(m.width!==width||Math.abs(m.height-Math.round(job.height*width/job.width))>1||m.format!=="webp") throw new Error("Output geometry mismatch: "+path);
    }
    const bytes=(await readFile(path)).length;
    if(bytes<1024||bytes>1800000) throw new Error("Output outside asset size budget: "+path+" "+bytes);
    reports.push({name:job.name,width:m.width,height:m.height,bytes,upscaled:enlarging});
  }
}
await writeFile(resolve(out,"manifest.json"), JSON.stringify({version:manifest.version,artwork:reports}));
console.log("ALVOREM ARTWORK RESTORATION "+JSON.stringify({sources:manifest.artwork.length,variants:reports.length,totalBytes:reports.reduce((a,x)=>a+x.bytes,0),native4K:false}));
