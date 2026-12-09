// Read-only audit. Run from repository root: node scripts/audit-review-input.mjs
import fs from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';
const ajv = new Ajv2020({allErrors:true,strict:false});
const grades=['7-up','7-down','8-up','8-down','9-up','9-down'];
const all=[],edges=[],rows=[],schemaErrors=[];
for(const grade of grades){
 const dir=grade==='7-up'?'data':`data/${grade}`;
 const read=n=>JSON.parse(fs.readFileSync(`${dir}/${n}.json`,'utf8'));
 const t=read('topics'),d=read('dependencies'),c=read('clusters');
 all.push(...t.topics.map(x=>({...x,grade}))); edges.push(...d.dependencies.map(x=>({...x,grade})));
 rows.push({grade,topics:t.topics.length,edges:d.dependencies.length,clusters:c.clusters.length,standardsFile:fs.existsSync(`${dir}/curriculum-standards.json`)});
 for(const name of ['topics','dependencies','clusters','curriculum-standards']){
  if(!fs.existsSync(`${dir}/${name}.json`))continue;
  const schema=JSON.parse(fs.readFileSync(`schema/${name}.schema.json`,'utf8'));
  const validate=ajv.getSchema(schema.$id)||ajv.compile(schema);
  if(!validate(read(name)))schemaErrors.push({file:`${dir}/${name}.json`,errors:validate.errors});
 }
}
const ids=new Map(); for(const t of all){if(!ids.has(t.id))ids.set(t.id,[]);ids.get(t.id).push({grade:t.grade,name:t.name});}
const duplicates=[...ids].filter(([,v])=>v.length>1).map(([id,topics])=>({id,topics}));
const dangling=edges.filter(e=>!ids.has(e.topicId)||!ids.has(e.prerequisiteId));
const ambiguous=edges.filter(e=>(ids.get(e.topicId)?.length||0)>1||(ids.get(e.prerequisiteId)?.length||0)>1);
const crossGrade=edges.filter(e=>ids.has(e.prerequisiteId)&&!ids.get(e.prerequisiteId).some(t=>t.grade===e.grade));
// Cycle check only on uniquely identified nodes: ambiguous nodes cannot form an authoritative global graph.
const unique=[...ids].filter(([,v])=>v.length===1).map(([id])=>id), graph=new Map(unique.map(x=>[x,[]]));
for(const e of edges)if(graph.has(e.topicId)&&graph.has(e.prerequisiteId))graph.get(e.prerequisiteId).push(e.topicId);
const active=new Set(),done=new Set(),cycles=[];
function visit(n,path=[]){if(active.has(n)){cycles.push([...path,n]);return;}if(done.has(n))return;active.add(n);for(const next of graph.get(n))visit(next,[...path,n]);active.delete(n);done.add(n);}
for(const n of unique)visit(n);
const report={sourceCommit:'566159e8d9c7b596506b06fc2710ef871e8051da',rows,total:{topics:all.length,uniqueIds:ids.size,edges:edges.length,clusters:rows.reduce((s,r)=>s+r.clusters,0)},duplicates,dangling,ambiguous,crossGrade,cyclesOnUniqueNodes:cycles,schemaErrors};
fs.writeFileSync('docs/review-program/data-audit.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({...report,duplicates:duplicates.slice(0,6),dangling:dangling.slice(0,6),ambiguous:ambiguous.length,crossGrade:crossGrade.length,schemaErrors:schemaErrors.map(x=>({file:x.file,count:x.errors.length,first:x.errors[0]}))},null,2));
