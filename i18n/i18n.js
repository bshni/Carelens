/* CareLens i18n engine: translates the rendered DOM in place, so app code stays untouched.
   Dictionary: window.I18N_AR = {exact:{english:arabic}, rules:[[RegExp, (t, ...groups)=>arabic]]} */
(function(){
  const KEY='cl-lang', AR=window.I18N_AR||{exact:{},rules:[]}, missing=new Set();
  let lang='en'; try{lang=localStorage.getItem(KEY)||'en'}catch(e){}
  const ATTRS=['placeholder','aria-label','title','data-tip','alt'];
  const SKIP='script,style,code,pre,.cmd>span,[data-no-i18n]';

  function t(src){
    const s=src.trim(); if(!s||!/[A-Za-z]/.test(s)) return null;
    let v=AR.exact[s];
    if(v==null) for(const [re,fn] of AR.rules){const m=s.match(re); if(m){v=fn(x=>t(x)??x,...m.slice(1)); break}}
    if(v==null){missing.add(s); return null}
    return src.replace(s,v);
  }
  function node(n){
    if(n.nodeType===3){const p=n.parentElement; if(p&&!p.closest(SKIP)){const v=t(n.nodeValue); if(v!=null&&v!==n.nodeValue) n.nodeValue=v}return}
    if(n.nodeType!==1||n.closest(SKIP)) return;
    [n,...n.querySelectorAll('*')].forEach(el=>{ if(el.closest(SKIP))return;
      ATTRS.forEach(a=>{const o=el.getAttribute(a); if(o){const v=t(o); if(v!=null) el.setAttribute(a,v)}})});
    const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT); let x; const list=[];
    while(x=w.nextNode()) list.push(x); list.forEach(node);
  }
  let obs;
  function start(){
    const h=document.documentElement; h.lang='ar'; h.dir='rtl';
    document.title=t(document.title)||document.title;
    node(document.body);
    obs=new MutationObserver(ms=>{obs.disconnect();
      ms.forEach(m=>{ if(m.type==='characterData') node(m.target);
        else if(m.type==='attributes') node(m.target); else m.addedNodes.forEach(node)});
      obs.observe(document.body,OPTS)});
    obs.observe(document.body,OPTS);
  }
  const OPTS={childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS};

  window.I18N={lang:()=>lang,
    set(l){try{localStorage.setItem(KEY,l)}catch(e){} location.reload()},
    t:s=>lang==='ar'?(t(s)??s):s,
    /* Browse every page in Arabic, then run I18N.exportMissing() in the console */
    exportMissing(){const o={};missing.forEach(s=>o[s]='');const j=JSON.stringify(o,null,1);console.log(j);return j}};

  document.addEventListener('DOMContentLoaded',()=>{
    const b=document.getElementById('langBtn');
    if(b){b.textContent=lang==='ar'?'English':'العربية'; b.addEventListener('click',()=>I18N.set(lang==='ar'?'en':'ar'))}
    if(lang==='ar') start();
  });
})();
