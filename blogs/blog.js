"use strict";
const posts = (window.BLOG_POSTS || []).filter(p => p && p.slug && p.title && p.date).sort((a,b) => b.date.localeCompare(a.date));
const list = document.querySelector("#post-list");
const search = document.querySelector("#search");
const blogIndex = document.querySelector("#blog-index");
const post = document.querySelector("#post");
function formatDate(value) {
  const d = new Date(value + "T12:00:00");
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString("en-US", {year:"numeric",month:"long",day:"numeric"});
}
function element(tag, value) { const el = document.createElement(tag); el.textContent = value; return el; }
function renderList() {
  list.replaceChildren();
  const q = search.value.toLowerCase().trim();
  const matching = posts.filter(p => [p.title,p.summary,...(p.tags||[])].join(" ").toLowerCase().includes(q));
  if (!matching.length) { const msg = element("p", posts.length ? "No matching posts." : "No posts yet. New writing will appear here."); msg.className="empty"; list.append(msg); return; }
  for (const p of matching) {
    const article = document.createElement("article");
    const date = element("div", formatDate(p.date) + ((p.tags||[]).length ? " · " + p.tags.join(", ") : "")); date.className="meta";
    const title = document.createElement("h2"); const link = element("a", p.title); link.href = "#" + encodeURIComponent(p.slug); title.append(link);
    article.append(date,title,element("p",p.summary||"")); list.append(article);
  }
}
function renderArticle(p) {
  blogIndex.hidden=true; post.hidden=false; document.title=p.title+" | Samin Naji";
  document.querySelector("#post-title").textContent=p.title;
  document.querySelector("#post-meta").textContent=formatDate(p.date)+((p.tags||[]).length ? " · "+p.tags.join(", "):"");
  const body=document.querySelector("#post-body"); body.replaceChildren();
  body.dir=p.direction==="rtl"?"rtl":"ltr";
  for (const block of (p.body||[])) {
    if (typeof block==="string") body.append(element("p",block));
    else if (block.type==="heading") body.append(element("h2",block.text));
    else if (block.type==="code") body.append(element("pre",block.text));
    else if (block.type==="list") { const ul=document.createElement("ul"); for (const item of block.items||[]) ul.append(element("li",item)); body.append(ul); }
    else if (block.text) body.append(element("p",block.text));
  }
}
function route() {
  let slug=""; try { slug=decodeURIComponent(location.hash.slice(1)); } catch {}
  const p=posts.find(p=>p.slug===slug);
  if(p) renderArticle(p);
  else { post.hidden=true; blogIndex.hidden=false; document.title="Blogs | Samin Naji"; search.hidden=posts.length===0; renderList(); }
}
search.addEventListener("input", renderList);
window.addEventListener("hashchange",()=>{route();window.scrollTo(0,0)});
route();
