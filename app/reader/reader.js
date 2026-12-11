'use strict';
const el=id=>document.getElementById(id);
const book=articles;
const index=vocabulary;
const byId=new Map(book.map((a,i)=>[String(a.id),i]));
const groups=new Map();
book.forEach((a,i)=>{if(!groups.has(a.section))groups.set(a.section,[]);groups.get(a.section).push(i)});
const norm=s=>s.trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[‐‑‒–—]/g,'-');
const lookup=index.map(r=>({r,key:norm(r.word),inflected:norm(r.form)})).sort((a,b)=>a.key.localeCompare(b.key,'en'));
const wordPattern=/[A-Za-z]+(?:[-’'][A-Za-z]+)*/g;
function node(tag,text,cls){
  const n=document.createElement(tag);
  if(text!==undefined)n.textContent=text;
  if(cls)n.className=cls;
  return n;
}
function markedText(parent,text,form){
  const goal=norm(form);
  let last=0;
  for(const m of text.matchAll(wordPattern)){
    const hit=norm(m[0]);
    if(hit!==goal && hit.replace(/'s$/,'')!==goal)continue;
    parent.append(text.slice(last,m.index));
    parent.append(node('mark',m[0]));
    last=m.index+m[0].length;
  }
  parent.append(text.slice(last));
}
function showDialog(id){
  const dialog=el(id);
  dialog.showModal();
  document.body.classList.add('lock');
}
for(const dialog of document.querySelectorAll('dialog')){
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener('close',()=>document.body.classList.remove('lock'));
}
let current=0;
const marker=(i)=>String(i+1).padStart(String(book.length).length,'0');
function contents(target){
  const container=el(target);container.replaceChildren();
  for(const [section,items] of groups){
    const details=node('details',undefined,'section');details.open=items.includes(current);
    const summary=node('summary',section);summary.append(node('small',String(items.length)));details.append(summary);
    for(const i of items){
      const b=node('button',undefined,'toc-entry');b.type='button';
      b.append(node('span',marker(i),'num'),node('span',book[i].title));b.lastChild.lang='en';
      if(i===current){b.classList.add('active');b.setAttribute('aria-current','page')}
      b.onclick=()=>{if(el('contentsDialog').open)el('contentsDialog').close();showArticle(i,undefined,true)};
      details.append(b);
    }
    container.append(details);
  }
}
function showArticle(i,rec,focus=false){
  if(i<0||i>=book.length)return;
  current=i;const a=book[i],prose=el('prose');
  el('title').textContent=a.title;el('section').textContent=a.section;
  el('order').textContent='第 '+(i+1)+' / '+book.length+' 篇';
  const count=a.paragraphs.reduce((n,p)=>n+Array.from(p.matchAll(wordPattern)).length,0);
  el('meta').textContent=count.toLocaleString()+' 个英文词';prose.replaceChildren();
  a.paragraphs.forEach((text,k)=>{
    const p=node('p');p.id='paragraph-'+(k+1);
    if(rec&&Number(rec.para)===k+1){
      p.className='selected';p.tabIndex=-1;markedText(p,text,rec.form);
    }else p.textContent=text;
    prose.append(p);
  });
  for(const [id,near] of [['prev',i-1],['next',i+1]]){
    const b=el(id);b.disabled=!book[near];b.querySelector('strong').textContent=book[near]?.title||'';
  }
  contents('sidebar');contents('mobileContents');
  if(rec){
    requestAnimationFrame(()=>{const p=el('paragraph-'+rec.para);if(p){p.focus({preventScroll:true});p.scrollIntoView({block:'center'})}});
  }else{
    window.scrollTo(0,0);
    if(focus)el('title').focus({preventScroll:true});
  }
}
el('prev').onclick=()=>showArticle(current-1,undefined,true);
el('next').onclick=()=>showArticle(current+1,undefined,true);
const sidebarToggle = el('sidebarToggle');
const sidebarRail = el('sidebarRail');
sidebarToggle.onclick = () => {
  sidebarRail.hidden = !sidebarRail.hidden;
  sidebarToggle.setAttribute('aria-expanded', String(!sidebarRail.hidden));
  sidebarToggle.textContent = sidebarRail.hidden ? '展开目录' : '收起目录';
};
el('contentsBtn').onclick=()=>showDialog('contentsDialog');
el('helpBtn').onclick=()=>showDialog('helpDialog');
el('stats').textContent='全书共 '+book.length+' 篇英文短文，收录 '+index.length.toLocaleString('en-US')+' 个不同词头。';
let hits=[],visible=12;
function runSearch(){
  visible=12;
  const q=norm(el('query').value);
  const exact=[],prefix=[],rest=[];
  for(const row of lookup){
    if(!q||q===row.key||q===row.inflected)exact.push(row.r);
    else if(row.key.startsWith(q)||row.inflected.startsWith(q))prefix.push(row.r);
    else if(row.key.includes(q)||row.inflected.includes(q))rest.push(row.r);
  }
  hits=exact.concat(prefix,rest);
  el('count').textContent=q?(hits.length?'找到 '+hits.length+' 个词条。点击例句，回到正文。':'没有找到匹配的词条。可以试试词头或较短的拼写。'):'按字母顺序浏览，或输入英文查找原句。';
  drawResults();
}
function drawResults(){
  const box=el('results');box.replaceChildren();
  for(const r of hits.slice(0,visible)){
    const i=byId.get(String(r.id));if(i===undefined)continue;
    const b=node('button',undefined,'entry');b.type='button';
    const head=node('span',undefined,'result-head'), word=node('span',r.word,'headword');word.lang='en';
    const ref=node('span','原书 '+r.bookpages.join('、')+' 页 · 索引 '+r.indexpages.join('、')+' 页','result-ref');
    head.append(word,ref);
    const quote=node('span',undefined,'quote');quote.lang='en';markedText(quote,r.sentence,r.form);
    const source=node('span',book[i].title+' · 第 '+r.para+' 段 →','source');
    b.append(head,quote,source);
    b.onclick=()=>{el('searchDialog').close();showArticle(i,r)};
    box.append(b);
  }
  el('more').hidden=hits.length<=visible;
}
el('more').onclick=()=>{const old=visible;visible+=24;drawResults();const first=el('results').children[old];if(first)first.focus({preventScroll:true})};
el('searchBtn').onclick=()=>{runSearch();showDialog('searchDialog');el('query').focus();el('query').select()};
el('query').addEventListener('input',runSearch);
document.addEventListener('keydown',e=>{
  if(e.key==='Enter' && e.target===el('query') && hits.length){
    e.preventDefault();el('results').querySelector('button')?.click();
  }
});
showArticle(0);
