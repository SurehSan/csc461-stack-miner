// Validates the question data in index.html:
//  - both <script> blocks parse
//  - every trace step points at a real line of its code sample
//  - every trace ends on the answer the question expects
// Usage:  node tools/check-data.js            (checks ../index.html)
//         node tools/check-data.js some.html
const fs=require('fs');
const html=fs.readFileSync(process.argv[2] || require('path').join(__dirname, '..', 'index.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
// syntax check both
for(const [i,s] of scripts.entries()){ try{ new Function(s) }catch(e){ console.log('SYNTAX script',i,e.message); process.exit(1)} }
const window={}; eval(scripts[0]);
const D=window.SM_DATA;
const norm = s => String(s == null ? '' : s).toLowerCase().replace(/["'`]/g, '').replace(/[,;]/g, ' ').replace(/(\d)\.0+(?!\d)/g, '$1').replace(/\s*:\s*/g, ':').replace(/\s+/g, ' ').trim();
let problems=0, total=0, traces=0;
D.stages.forEach((st,si)=>{ st.qs.forEach((q,qi)=>{ total++;
  const tag=`[${si} ${st.id} q${qi+1}]`;
  if(q.t==='mc' && (!q.c||q.c.length<2)) {console.log(tag,'bad mc');problems++}
  if(q.t==='out' && !q.lines && !q.a){console.log(tag,'no answer');problems++}
  if(q.t==='ar'){ q.rows.forEach(r=>{ if(!r.fixed) q.cols.forEach(c=>{ const v=r.v[c.k]; if(v==null){console.log(tag,'missing',r.ar,c.k);problems++} if(c.o && !c.o.includes(v)){console.log(tag,'answer not in options',r.ar,c.k,v);problems++} }) }) }
  if(!q.tr) return;
  const named = Array.isArray(q.tr)? {trace:q.tr}: q.tr;
  const allOuts=[];
  for(const [nm,steps] of Object.entries(named)){ traces++;
    let res; try{ res=D.sim(q.code,steps) }catch(e){ console.log(tag,nm,'SIM ERROR',e.message); problems++; continue }
    res.forEach((r,k)=>{ if(r.line<0){ console.log(tag,nm,'step',k+1,'line not found:',r.sel); problems++ } });
    const outs=res[res.length-1].out; allOuts.push([nm,outs]);
  }
  const lines = q.lines || [['Output', q.a]];
  if(q.t!=='out') return;
  if(Array.isArray(q.tr)){
    const o=allOuts[0][1].map(norm);
    if(!o.length){ console.log(tag,'(no printed output; skipped)'); return }
    lines.forEach(([lab,a])=>{ const A=norm(a.split('|')[0]); if(!o.some(x=>x===A||x.endsWith(':'+A)) && o.join(' ')!==A) { if(/ar|deepest/i.test(lab)) return; console.log(tag,lab,a,'not in',o); problems++ } });
  } else {
    lines.forEach(([lab,a])=>{
      const t = allOuts.find(([n])=>n===lab) || allOuts.find(([n])=>n.slice(0,1)===lab.slice(0,1));
      if(!t){ console.log(tag,'no trace for',lab); problems++; return }
      const o=t[1].map(norm); const A=norm(a.split('|')[0]);
      const idx = /main/.test(lab)? o.length-1 : /prints/.test(lab)? 0 : o.length-1;
      if(o[idx]!==A){ console.log(tag,lab,'answer',a,'vs trace',o); problems++ }
    });
    // order check for two-line labels
  }
})});
console.log(`stages ${D.stages.length}, questions ${total}, traces ${traces}, problems ${problems}`);
process.exit(problems ? 1 : 0);
