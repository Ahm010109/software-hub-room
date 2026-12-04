const DATA_URL="data/software.json",RELEASES_API="https://api.github.com/repos/Ahm010109/software-hub-Release/releases?per_page=100";const root=document.getElementById("detail-content");document.getElementById("year").textContent=new Date().getFullYear();
async function getJson(u){const r=await fetch(u,{headers:{Accept:"application/vnd.github+json"}});if(!r.ok)throw new Error("Request failed ("+r.status+")");return r.json();}
const normal=v=>String(v||"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
function platformOfAsset(a){const n=a.name.toLowerCase();if(n.endsWith(".apk"))return"Android";const ext=n.slice(n.lastIndexOf("."));if([".zip",".exe",".msi"].includes(ext))return"Windows";return"";}
function matches(rule,rs,p){if(!rule)return[];return rs.filter(r=>!r.draft&&(rule.keywords||[]).some(k=>normal([r.name,r.tag_name,r.body].join(" ")).includes(normal(k)))&&(r.assets||[]).some(a=>platformOfAsset(a)===p)).sort((a,b)=>new Date(b.published_at||b.created_at)-new Date(a.published_at||a.created_at));}
function size(b){if(!b)return"Size unavailable";return b/1048576>=1024?(b/1073741824).toFixed(2)+" GB":(b/1048576).toFixed(1)+" MB";}
function node(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;}
function gallerySection(title,manifestPath){const section=node("section","detail-section");section.append(node("h2","",title));return loadGallery(section,manifestPath);}
async function loadGallery(section,manifestPath){
  try{
    const manifest=await getJson(manifestPath);
    if(!Array.isArray(manifest)||!manifest.length){section.append(node("p","muted","Screenshots will be added here."));return section;}
    const gallery=node("div","screenshot-gallery");
    const folder=manifestPath.slice(0,manifestPath.lastIndexOf("/")+1);
    manifest.forEach(entry=>{
      const item=typeof entry==="string"?{image:entry}:entry;
      if(!item||!item.image)return;
      const figure=node("figure","screenshot-item");
      const img=document.createElement("img");
      img.src=folder+item.image;img.alt=item.caption||titleForImage(item.image);img.loading="lazy";
      figure.append(img);
      if(item.caption)figure.append(node("figcaption","screenshot-caption",item.caption));
      gallery.append(figure);
    });
    if(gallery.children.length)section.append(gallery);
    else section.append(node("p","muted","No valid images are listed in this gallery yet."));
  }catch(e){section.append(node("p","muted","This gallery is not available yet."));console.warn("Gallery could not be loaded:",manifestPath,e);}
  return section;
}
function titleForImage(name){return name.split("/").pop().split(".").slice(0,-1).join(".").replace(/[-_]+/g," ");}
async function screenshotBlock(item){const section=node("section","detail-section");section.append(node("h2","","Screenshots"));if(!item.screenshots?.length){section.append(node("p","muted","Application screenshots will be added here."));return section;}const gallery=node("div","screenshot-gallery");item.screenshots.forEach(src=>{const img=document.createElement("img");img.src=src;img.alt=item.name+" screenshot";img.loading="lazy";gallery.append(img);});section.append(gallery);return section;}
function releaseSection(title,platforms,rules,rs){const section=node("section","detail-section");section.append(node("h2","",title));platforms.forEach(p=>{section.append(node("h3","platform-heading",p));const found=matches(rules?.[p],rs,p);if(!found.length){section.append(node("p","muted","No published release is available for this platform yet."));return;}found.forEach(r=>{const asset=(r.assets||[]).find(a=>platformOfAsset(a)===p);const row=node("div","release-card");const info=node("div","release-info");info.append(node("strong","",r.name||r.tag_name),node("span","",new Intl.DateTimeFormat("en",{year:"numeric",month:"short",day:"numeric"}).format(new Date(r.published_at||r.created_at))+" · "+r.tag_name+" · "+size(asset?.size)));const link=document.createElement("a");link.className="button small";link.href=asset?.browser_download_url||r.html_url;link.target="_blank";link.rel="noopener";link.textContent=asset?"Download":"View release";row.append(info,link);section.append(row);});});return section;}
async function init(){try{const id=new URLSearchParams(location.search).get("id");const [data,rs]=await Promise.all([getJson(DATA_URL),getJson(RELEASES_API)]);const item=(data.software||[]).find(x=>x.id===id);if(!item){root.replaceChildren(node("h1","","Application not found"));return;}document.title=item.name+" | Electrical Engineering Tools";root.replaceChildren();const hero=node("section","detail-hero");hero.append(node("div","eyebrow",item.category||"ENGINEERING TOOL"),node("h1","",item.name),node("p","detail-description",item.description));const badges=node("div","platform-badges");item.platforms.forEach(p=>badges.append(node("span","category-tag",p)));hero.append(badges);root.append(hero);
const feature=node("section","detail-section");feature.append(node("h2","","Key Features"));const ul=node("ul","feature-list");(item.features||[]).forEach(f=>ul.append(node("li","",f)));feature.append(ul);root.append(feature);
if(item.family&&item.generations){
  const gen=node("section","detail-section");gen.append(node("h2","","Software Generations"));gen.append(node("p","muted","The three releases below represent successive generations of the same electrical design software."));
  item.generations.forEach(g=>{const box=node("div","generation-card");const left=node("div","");left.append(node("span","eyebrow",g.versionLabel),node("h3","",g.name),node("p","muted",g.description));box.append(left);const links=node("div","generation-links");g.platforms.forEach(p=>{const found=matches(g.releaseRules?.[p],rs,p);const latest=found[0];const asset=latest&&(latest.assets||[]).find(a=>platformOfAsset(a)===p);if(asset){const a=document.createElement("a");a.href=asset.browser_download_url;a.target="_blank";a.rel="noopener";a.className="download-link";a.textContent=p+" Download ↗";links.append(a);}else links.append(node("span","muted",p+" · Coming soon"));});box.append(links);gen.append(box);});
  root.append(gen);
  for(const g of item.generations){if(g.galleryManifest)root.append(await gallerySection(g.name+" Screenshots",g.galleryManifest));}
  root.append(releaseSection("Release History",item.platforms,item.releaseRules,rs));
}else{
  root.append(await screenshotBlock(item));
  root.append(releaseSection("Release History",item.platforms,item.releaseRules,rs));
}
}catch(e){root.replaceChildren(node("p","empty-card","Application details could not be loaded. Please refresh the page."));console.error(e);}}
init();
