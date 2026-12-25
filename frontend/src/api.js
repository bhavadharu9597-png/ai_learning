import course from "./course.json";

const KEY = "ai-academy-local-v1";
const now = () => new Date().toISOString();
function read() {
  try { const v = JSON.parse(localStorage.getItem(KEY)); if (v) return v; } catch {}
  const v = { name: "Learner", email: "learner@local", stages: { 1: 1 }, best: {}, latest: {}, history: [], recent: [], days: [], quizzes: {}, submissions: [] };
  localStorage.setItem(KEY, JSON.stringify(v)); return v;
}
function save(v) { localStorage.setItem(KEY, JSON.stringify(v)); }
function activity(v, id, label, seconds=0) {
  const entry={id:Date.now()+Math.random(),topicId:id,label,seconds,at:now()};
  if(seconds) { const day=now().slice(0,10); const d=v.days.find(x=>x.day.slice(0,10)===day); if(d)d.seconds+=seconds; else v.days.push({day,seconds}); }
  else { v.recent.unshift(entry); v.recent=v.recent.slice(0,8); }
}
const equal=(a,b)=>String(a??"").trim()===String(b??"").trim();
let pyodidePromise;
async function python(code, input) {
  if(!pyodidePromise) pyodidePromise=(async()=>{
    if(!window.loadPyodide) await new Promise((resolve,reject)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js";s.onload=resolve;s.onerror=()=>reject(Error("Could not load the browser Python runtime. Check your internet connection and try again."));document.head.appendChild(s);});
    return window.loadPyodide();
  })();
  const p=await pyodidePromise; let output="", error="";
  p.setStdout({batched:s=>{output+=s+"\n";}}); p.setStderr({batched:s=>{error+=s+"\n";}});
  p.globals.set("x",p.runPython(input));
  try { await p.runPythonAsync(code); return {ok:!error,output:output.trimEnd(),error:error.trimEnd()}; }
  catch(e) { return {ok:false,output:output.trimEnd(),error:String(e).split("\n").slice(-2).join("\n")}; }
}
export async function api(path, data) {
  const v=read(), parts=path.split("?")[0].split("/");
  if(path==="home") return {name:v.name,email:v.email,topics:course.map(t=>({id:t.id,unit:t.unit,module:t.module,chapter:t.chapter,name:t.name,stage:v.stages[t.id]||0,best:v.best[t.id]??null,latest:v.latest[t.id]??null})),recent:v.recent,days:v.days,history:v.history,tutor:true};
  if(path==="profile") { v.name=data.text.trim(); save(v); return {}; }
  if(parts[0]==="topic") {
    const id=Number(parts[1]), topic=course[id-1], action=parts[2], stage=v.stages[id]||0;
    if(!topic) throw Error("Topic unavailable.");
    if(!action) { if(stage<1)throw Error("Complete earlier topics to unlock this page."); return {...topic,stage,sample:{input:topic.tests[0].input,output:topic.tests[0].output},example:`x = ${topic.tests[0].input}\n${topic.solution}`}; }
    if(action==="open") { if(stage===1){v.stages[id]=2;activity(v,id,"Started lesson");save(v);} return {stage:v.stages[id]||stage}; }
    if(action==="finish") { if(stage<2)throw Error("Open the lesson first."); if(stage===2){v.stages[id]=3;activity(v,id,"Completed lesson");save(v);} return {stage:v.stages[id]}; }
    if(action==="tick") { activity(v,id,"Study",30); save(v); return {}; }
    if(action==="run") {
      if(stage<3)throw Error("Finish the lesson first."); if(!data.text.trim())throw Error("Use 1–8000 characters.");
      const submit=path.includes("submit=true"), checks=submit?topic.tests:topic.tests.slice(0,1), runs=[];
      for(const c of checks) runs.push(await python(data.text,c.input));
      const n=runs.filter((r,i)=>r.ok&&equal(r.output,checks[i].output)).length, passed=n===checks.length;
      if(submit){v.submissions.push({id,code:data.text,passed,at:now()});if(passed&&v.stages[id]===3){v.stages[id]=4;activity(v,id,"Passed practice");}save(v);}
      return {passed,n,total:checks.length,output:runs[0]?.output||"",error:runs[0]?.error||""};
    }
    if(action==="quiz") {
      if(stage<4)throw Error("Pass practice to open the assessment.");
      const ids=[3,1,...[0,2,4,5,6].sort(()=>Math.random()-.5).slice(0,3)].sort(()=>Math.random()-.5), attempt=Date.now();v.quizzes[attempt]={id,ids};save(v);
      return {attempt,questions:ids.map(i=>{const q=topic.quiz[i];return {kind:q.kind,prompt:q.prompt,options:[...q.options].sort(()=>Math.random()-.5)};})};
    }
    if(action==="grade") {
      if(stage<4)throw Error("Pass practice to open the assessment."); const quiz=v.quizzes[data.attempt]; if(!quiz||quiz.id!==id)throw Error("Attempt unavailable. Start a fresh test.");
      if(data.values.length!==5||data.values.some(x=>!String(x||"").trim()))throw Error("Answer all five questions.");
      const qs=quiz.ids.map(i=>topic.quiz[i]), score=Math.round(qs.filter((q,i)=>equal(data.values[i],q.answer)).length*20);
      v.latest[id]=score;v.best[id]=Math.max(v.best[id]||0,score);
      if(score>=80){v.stages[id]=5;if(id<course.length)v.stages[id+1]=Math.max(v.stages[id+1]||0,1);}
      v.history.unshift({id:Date.now(),assessmentId:id,score,at:now()});activity(v,id,"Assessment · "+score+"%");delete v.quizzes[data.attempt];save(v);
      return {score,review:qs.map((q,i)=>({prompt:q.prompt,answer:q.answer,why:q.why,submitted:data.values[i],correct:equal(data.values[i],q.answer)}))};
    }
    if(action==="tutor")return {reply:`Let’s work through “${topic.name}”. ${topic.concept} Try first: ${topic.task} Hint: ${topic.trap}`};
  }
  throw Error("This action is not available.");
}
