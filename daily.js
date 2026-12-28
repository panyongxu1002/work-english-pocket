'use strict';
const $=id=>document.getElementById(id), put=(id,text)=>$(id).textContent=text;
const e=(tag,str,cls='')=>{const n=document.createElement(tag);n.className=cls;if(str!=null)n.textContent=str;return n};
const btn=(str,fn,cls='')=>{const n=e('button',str,cls);n.onclick=fn;return n};
const icon=(id)=>{const n=document.createElementNS('http://www.w3.org/2000/svg','svg');n.setAttribute('aria-hidden','true');const use=document.createElementNS(n.namespaceURI,'use');use.setAttribute('href','#'+id);n.append(use);return n};
const append=(el,...els)=>{el.append(...els);return el};
const p=(s,c)=>e('p',s,c),card=(...els)=>append(e('section',null,'card'),...els);
const link=(text,href,cls='btn block')=>{const a=e('a',text,cls);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a};
const key='workEnglishPocket.v2', day=()=>Math.floor((Date.now()+28800000)/86400000);
// A link from the coach chooses one lesson without replacing the browser's own queue.
// The home screen starts at the most recently opened lesson.
const lessonParam=new URLSearchParams(location.search).get('lesson')||(()=>{
 try{return localStorage.getItem('workEnglishPocket.lastLesson')}catch{return null}
})();
const assigned=/^[1-9]\d*$/.test(lessonParam)&&Number(lessonParam)<=lessons.length?Number(lessonParam)-1:null;
const onPlan=()=>assigned!==null&&idx===assigned;
function loadPlan(){focus=assigned??chooseDay();selectLesson(focus)}
const rates=[.6,.75,.85,1], ratings=['词义不熟','看懂但没听出','听懂了，难回答','听懂也能答'];
const toDate=n=>new Date(n*86400000).toISOString().slice(0,10);
let db={history:{},draft:{},rate:.75},tmpNotes={},audio=$('player'),speed,idx,step,focus,clip,showEn,showZh,modalAudio,walkUrl,walkGeneration=0,wordIndex=0,selected=null;
function warning(){put('storage','这个浏览器无法保存进度。当前页面仍可练习。')}
try {let v=JSON.parse(localStorage.getItem(key));if(v?.history&&v?.draft)db=v}catch{warning()}
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{warning()}}
function due(){return lessons.map((_,i)=>i).filter(i=>db.history[i]&&db.history[i].due<=day()).sort((a,b)=>db.history[a].due-db.history[b].due)}
function chooseDay(){
 if(db.date!==day()||!lessons[db.focus]){
  let next=lessons.findIndex((l,j)=>!db.history[j]);
  if(next===-1){next=due()[0]??lessons.map((_,j)=>j).sort((a,b)=>db.history[a].last-db.history[b].last)[0]}
  db.date=day();db.focus=next;save()
 }
 return db.focus
}
function curr() {
 const base=lessons[idx],n=db.history[idx]?.n||0;
 const attempt=n-(db.history[idx]?.last===day()?1:0);
 if(attempt%2===0)return base;
 const [blind,question,opts,why]=variations[idx];
 return {...base,blind,question,options:opts.split('|'),why}
}
const done=()=>db.history[idx]?.last===day();
function scratch(){
 let s=db.draft[idx];
 if(!s||s.date!==day())s=db.draft[idx]={date:day(),step:0};
 return s
}
function record(id,rating){
 const h=db.history[id],n=h?.last===day()?h.n:(h?.n||0)+1;
 const gap=rating<=1?1:[1,2,4,7][Math.min(n-1,3)];
 const lastSpeed=rates.includes(scratch().testedRate)?scratch().testedRate:speed;
 const recommended=rating===1?rates[Math.max(0,rates.indexOf(lastSpeed)-1)]:speed;
 db.history[id]={n,last:day(),rating,due:day()+gap,rate:lastSpeed,recommended,first:scratch().first,help:scratch().help||false};save()
}
function scrollHome(){scrollTo({top:0,behavior:'instant'})}
function updateTop(){
 const c=curr();put('meta',(onPlan()?'指定练习':idx===focus?'今日':'自选')+' · 第 '+(idx+1)+' / '+lessons.length+' 课');
 $('backToday').hidden=idx===focus;
 put('flag',done()?'今日已练 ✓':onPlan()?'约 15 分钟':db.history[idx]?'复习课':'约 10 分钟');
 put('heading',step===2?'不看文字，再听一次':c.title);
 put('goal',step===2?'只抓一个信息。就算漏掉了几个词，也可以试着回答。':c.scene)
}
function selectLesson(i){try{localStorage.setItem('workEnglishPocket.lastLesson',String(i+1))}catch{}idx=i;step=scratch().step||0;stage(step)}
function sheet(title,...nodes){
 audio.pause();$('sheet').classList.remove('recall');put('sheetTitle',title);$('inside').replaceChildren(...nodes);
 if(!$('sheet').open)$('sheet').showModal();$('sheet').scrollTop=0
}
function stopWalk(){walkGeneration++;if(modalAudio){modalAudio.pause();modalAudio=null}if(walkUrl){URL.revokeObjectURL(walkUrl);walkUrl=null}}
$('sheet').onclose=stopWalk;$('closeSheet').onclick=()=>$('sheet').close();
const listButtons=['拆词','连句','盲听','实战'].map((s,j)=>{
 const n=btn(s,()=>stage(j));n.prepend(e('em',String(j+1)));$('steps').append(n);return n
});
function setLabels(){
 if(step===2&&(showEn||showZh)&&scratch().first==null){scratch().help=true;save()}
 const q=tracks[clip];put('en',showEn?q.line:'');$('en').classList.toggle('long',q.line.length>54);
 put('cn',showZh?q.meaning:showEn?'':'只听声音 · 需要时点下方字幕');
 $('showEN').setAttribute('aria-pressed',String(showEn));$('showZH').setAttribute('aria-pressed',String(showZh));
 if(step===0){
  document.querySelectorAll('.chunk').forEach((n,j)=>{
   const a=tracks[curr().words[j]];n.setAttribute('aria-pressed',String(j===wordIndex));n.querySelector('span').textContent=showEn?a.line:'第 '+(j+1)+' 段';n.querySelector('small').textContent=showZh?a.meaning:''
  });
  const h=$('explain');if(h)h.hidden=!showZh||!showEn
 }
 if($('detail'))$('detail').hidden=!showZh||!showEn
}
const human=t=>'0:'+String(Math.max(0,Math.floor(t))).padStart(2,'0');
function wave(){
 const q=tracks[clip],total=Number.isFinite(audio.duration)?audio.duration:q.duration||0,time=audio.currentTime||0;
 put('duration',human(time)+' / '+human(total));
 Array.from($('lineWave').children).forEach((a,i)=>a.classList.toggle('on',total&&time/total*(q.bars||[]).length>i))
}
function playing(){
 const active=!audio.paused&&!audio.ended;
 $('play').classList.toggle('playing',active);
 $('play').querySelector('span').textContent=active?'暂停':audio.ended?'再听一次':audio.currentTime?'继续':'播放'
}
function setSpeed(v){speed=v;audio.defaultPlaybackRate=v;audio.playbackRate=v;audio.preservesPitch=true;$('speed').value=String(speed)}
function cue(id,label){
 audio.pause();clip=id;let q=tracks[id];put('spot',label);
 $('lineWave').replaceChildren(...q.bars.map(v=>{const i=e('i');i.style.height=v+'%';return i}));
 $('direct').href=q.audio;put('problem','');audio.src=q.audio;audio.load();setSpeed(speed);wave();playing();setLabels()
}
function problem(){put('problem','播放遇到问题，请试试「单独打开音频」，或用系统浏览器登录。')}
function play(reset=false){if(reset||audio.ended)audio.currentTime=0;audio.playbackRate=speed;audio.play().catch(err=>{if(err.name!=='AbortError')problem()})}
$('play').onclick=()=>audio.paused?play():audio.pause();$('again').onclick=()=>play(true);
$('showEN').onclick=()=>{showEn=!showEn;setLabels()};$('showZH').onclick=()=>{showZh=!showZh;setLabels()};
$('speed').onchange=()=>{db.rate=Number($('speed').value);save();scratch().pace=db.rate;save();setSpeed(db.rate);play(true)};
audio.onloadedmetadata=()=>{setSpeed(speed);wave()};audio.onerror=problem;audio.ontimeupdate=wave;audio.onplay=audio.onpause=audio.onended=playing;
$('speedTip').onclick=()=>sheet('用耳朵选速度',
 p('0.75× 是试用起点。先试一条你看得懂的句子，关掉两种字幕。'),
 p('如果只听到一团声音，降到 0.60×，再回「拆词」单听一小段。知道声音却不懂意思时，先看中文。','tip'),
 p('如果连续两次不看字也能抓到关键意思，试着调到 0.85×，再到 1.00×。换一句也能辨认，才算找到了适合的速度。'),
 p('选中新的播放速度会从头重播，并记在本浏览器。调低速度不等于英语水平低。','muted'));
function pieces(c){
 const list=card(e('h2','点一段，听一段'),p(idx===0?'先听前三段。看字也不懂就看中文。看懂却听不出，就对着英文听一次，再关掉字幕。':'先对照英文和中文。点到哪一段，就只播放那一段。','muted'));
 c.words.forEach((w,j)=>{
  let n=btn('',()=>{wordIndex=j;cue(w,'第 '+(j+1)+' / '+c.words.length+' 段');play(true)},'chunk');n.append(icon('speaker'),e('span'),e('small'));n.querySelector('span').lang='en';list.append(n)
 });
 const h=p(c.tip,'tip');h.id='explain';list.append(h,expand('一天练多少？',p('先用 10 分钟试一课。最后有三次开口的机会，先答原题，再换条件，有到期旧题就穿插复习。'),p('脑子空白时，点「给个开头」。还是卡住就听或读一遍参考，盖住再说一次。忙时只练第一句也可以。')));$('lesson').append(list);cue(c.words[0],'第 1 / '+c.words.length+' 段')
}
function sentence(c){
 let h=p(c.tip,'tip');h.id='detail';
 const v=card(e('h2','先看英文，把声音对上'),p('跟着英文听一遍。再关掉英文听一次，试着想起刚才拆开的短语。卡住时打开中文翻译。'),h);
 if(c.words.length>1)v.append(btn('回去听短语',()=>stage(0),'block'));
 $('lesson').append(v);cue(c.main,'完整来电')
}
function test(c){
 const v=card(e('h2',c.question),p('先播放，再选最接近的意思。','muted'));
 const reply=p('','tip');reply.hidden=true;reply.setAttribute('role','status');
 let order=[0,1,2];const k=(idx+(db.history[idx]?.n||0)-(done()?1:0)+1)%3;
 order.push(...order.splice(0,k));const opts=order.map(j=>{
  let b=btn(c.options[j],()=>{
    opts.forEach(n=>{n.classList.remove('correct','wrong');n.setAttribute('aria-pressed','false')});b.classList.add(j?'wrong':'correct');b.setAttribute('aria-pressed','true');
    const s=scratch();if(s.first==null){s.first=j===0;s.testedRate=speed} s.last=j;save();
    reply.className=j?'note':'tip';reply.hidden=false;reply.textContent=j?'再听一次，或者打开英文找出动作和条件。可以重新选。':'听对了。'+c.why;
    if(j===0){showEn=true;setLabels()}
   },'opt');v.append(b);return b
 });
 v.append(reply);$('lesson').append(v);cue(c.blind,'听辨挑战 · 字幕可单独开关')
}
function expand(title,...nodes){const d=e('details');d.append(e('summary',title),...nodes);return d}
function replyRounds(c){
 const draft=scratch(),host=card(),log=db.recalls||{};
 // Rotate old prompts. A short spoken review is separate from completing a full lesson.
 if(draft.recall==null){
  const ids=due().filter(j=>j!==idx&&(log[j]?.due??0)<=day());
  ids.sort((a,b)=>(log[a]?.last??db.history[a].last)-(log[b]?.last??db.history[b].last));
  draft.recall=ids[0]??-1;
  draft.variant=(log[draft.recall]?.n||0)%3;save()
 }
 const old=draft.recall,variant=draft.variant||0,prior=old>=0&&lessons[old];
 const reviewPrompt=prior?(variant===0?ReplyGuide.one(old,prior):ReplyGuide.alt(old,variant-1)):ReplyGuide.alt(idx,1);
 const tasks=[ReplyGuide.one(idx,c),ReplyGuide.alt(idx,db.history[idx]?.last===day()?((db.history[idx].n-1)%2):((db.history[idx]?.n||0)%2)),reviewPrompt];
 // Use a different variation for round 3 on days without a due review.
 if(!prior&&tasks[1].key===tasks[2].key)tasks[2]=ReplyGuide.alt(idx,0);
 const names=['先接一句','换个条件',prior?'回想第 '+(old+1)+' 课':'再换一次'];
 const loadRound=j=>{
  if(j>0){showEn=false;showZh=false}
  cue(j===2&&prior?prior.main:c.main,j===1||j===2&&(!prior||variant)?'原来电 · 按下方新条件回答':'再听一遍 · 准备回应')
 };
 const move=(j)=>{
  audio.pause();showEn=false;showZh=false;loadRound(j);
  draft.round=j;save();render(j);host.scrollIntoView({block:'start'})
 };
 function render(j){
  const task=tasks[j],name=idx+':'+day()+':'+j;
  const input=e('textarea');input.rows=2;input.maxLength=450;input.lang='en';input.spellcheck=false;input.autocomplete='off';input.setAttribute('aria-label','我的英语回应');input.placeholder='先说，再打字检查。只用模拟信息。';input.value=tmpNotes[name]||'';input.oninput=()=>tmpNotes[name]=input.value;
  const example=append(e('div',null,'tip'),e('div',task.answer,'spoken'),p(task.zh));
  if(task.say)example.append(btn('听参考回答',()=>{cue(task.say,'参考回答');showEn=true;setLabels();play(true);$('soundboard').scrollIntoView({block:'start'})},'block'));
  const retry=()=>{delete tmpNotes[name];move(j)};
  example.append(btn('盖住答案再说',retry,'block'));
  const ref=expand('看一种参考说法',example);
  const next=btn(j===0?'下一句 · 换个条件':j===1?'第三句 · '+(prior?'复习':'再换一次'):'我说过了，去自评',()=>{
   if(j<2){move(j+1);return}
   if(prior&&log[old]?.last!==day()){
    const n=(log[old]?.n||0)+1;
    log[old]={n,last:day(),due:day()+[2,4,7][Math.min(n-1,2)]};
    db.recalls=log;save()
   }
   draft.replied=true;save();next.textContent='已练过 · 去自评';$('selfRating').scrollIntoView({block:'center'})
  },'reply-next');
  if(j===2&&draft.replied)next.textContent='已练过 · 去自评';
  const nav=e('div',null,'reply-buttons');
  if(j>0)nav.append(btn('上一句',()=>move(j-1),'reply-back'));nav.append(next);
  const title=e('h2',task.prompt);title.setAttribute('aria-live','polite');
  host.replaceChildren(e('span','实战 '+(j+1)+' / 3　'+names[j],'label'),title,input,ReplyGuide.bind(input,task,retry),ref,nav)
 }
 host.classList.add('reply-rounds');render(draft.round||0);loadRound(draft.round||0);return host
}
// Chinese prompts only. Keep the first take separate from the model answers and typed self-check.
const prompts=[
 ['答应现在发链接','链接找不到，想让对方重发','告诉对方稍后再发'],
 ['问对方需要哪个链接','问是不是登录链接','请对方再说一次'],
 ['对方说得太快，想让对方放慢','你还需要一点时间','刚才没听清，请对方再说一遍'],
 ['告诉对方你正在查','问什么时候会有消息','还没有结果，请对方再等一下'],
 ['追问这笔转账的进展','请对方再查一次','问什么时候能回复'],
 ['请对方帮忙查一下','你现在可以查','告诉对方稍后回复'],
 ['确认两小时后会有消息','问能否早一点','请对方重复时间'],
 ['确认是不是只有手机有问题','说明电脑上能用','请对方发截图'],
 ['问周五前需要做完什么','确认是不是要能登录','你还需要一点时间'],
 ['确认这个价格是否只适用第一周','问第二周的时薪','请对方重复数字'],
 ['问报价还能不能提高','问每周需要几小时','告诉对方你想考虑一下'],
 ['说明你还在核查','说明还没收到钱','询问下次反馈时间'],
 ['问对方说的是哪个问题','请对方讲慢一点','请对方打字发来'],
 ['说明正在核查','告诉对方还没有结果','承诺有消息就回复']
];
function speakCard(){
 stopWalk();
 const q=prompts[idx],offset=(db.history[idx]?.n||0)-(done()?1:0);
 const items=q.map((_,j)=>append(p(null,'tip'),e('b',j+1),e('span',q[(j+offset)%q.length])));
 const host=e('div',null,'voice-box');
 sheet('脱稿说三句',p('先读中文，再用英语回答。卡住就跳过。','voice-intro'),
  append(e('div',null,'voice-questions'),...items),host);
 $('sheet').classList.add('recall');
 voicePractice.mount(host,$('sheet'),idx+1)
}
function useIt(c){
 const real=replyRounds(c);
 const bc=c.bc,official=card(e('span','英国文化教育协会 · LearnEnglish A1','label'),e('h2',bc.name),p(bc.where),
  p(bc.q,'tip'),link('打开英协原课（需联网）',bc.url),p('新标签页播放原课。听完指定片段就可以回来，不必做完整节。','muted'),expand('核对这道小题',p(bc.ans)));
 const rating=card(e('h2','这节课最卡在哪儿？'),p('选一项，保存今天的学习进度。','muted'));
 rating.id='selfRating';const grid=e('div',null,'grid');const current=db.history[idx];selected=done()?current.rating:null;
 const feedback=p('','tip');feedback.hidden=selected==null;
 const choose=j=>{
   selected=j;record(idx,j);$('reminder')?.remove();updateTop();review();
   Array.from(grid.children).forEach((b,n)=>{b.classList.toggle('active',j===n);b.setAttribute('aria-pressed',String(j===n))});
   feedback.hidden=false;feedback.textContent='已记录。'+['下次先看中英文，再听短语。','下次先看英文对声音，再用 '+db.history[idx].recommended+'× 播放，短语之间停一下。','下次先用两个词接话，再补完整句。','下次试着换一句，或调快一档。'][j]+' 复习日 '+toDate(db.history[idx].due)+'。';put('next','完成今日练习')
 };
 ratings.forEach((s,j)=>{const button=btn(s,()=>choose(j),'opt'+(j===selected?' active':''));button.setAttribute('aria-pressed',String(j===selected));grid.append(button)});
 rating.append(grid,feedback);
 if(selected!=null)feedback.textContent='已记录。下次复习日 '+toDate(current.due)+'。';
 $('lesson').append(real,official);
 $('lesson').append(card(e('span','最后 1 分钟','label'),e('h2','合上英文，自己接话'),p('看三个中文场景，录一次自己的回答。'),btn('脱稿录音',speakCard,'primary block')));
 $('lesson').append(rating);
}
function review(){
 const box=$('extras');box.replaceChildren();
 const dueList=due().filter(j=>j!==idx);
 if(dueList.length){
  const r=card(e('h2','今天顺手复习'),p('挑一段直接盲听。其他课程和今天的主课都能在课程表里找到。','muted'));
  dueList.slice(0,2).forEach(j=>r.append(btn('第 '+(j+1)+' 课 · '+lessons[j].title,()=>{idx=j;stage(2)},'opt')));
  box.append(r)
 }
}
function stage(n){
 audio.pause();step=n;const s=scratch();s.step=step; save();
 const c=curr();wordIndex=0;const choice=s.pace??db.history[idx]?.recommended??db.rate;speed=rates.includes(choice)?choice:.75;
 showEn=step!==2;showZh=step===0;
 $('lesson').replaceChildren();$('soundboard').hidden=false;updateTop();
 $('speaking').hidden=false;
 listButtons.forEach((el,j)=>el.setAttribute('aria-current',String(j===step)));
 $('prev').hidden=step===0;
 put('next',['连起来听','试试盲听','进入实战','完成今日练习'][step]);
 [pieces,sentence,test,useIt][step](c);review();scrollHome()
}
function finish(){
 if(!done()){
  const panel=$('lesson').lastElementChild;panel.scrollIntoView({block:'center'});
  let reminder=$('reminder');if(!reminder){reminder=p('选一个最贴近的感受，就能完成今天的记录。','note');reminder.id='reminder';panel.append(reminder)}
  return
 }
 const next=lessons.findIndex((_,i)=>!db.history[i]);const h=db.history[idx];
 const nodes=[p('第 '+(idx+1)+' 课 · '+curr().title),p('已记录「'+ratings[h.rating]+'」。这句会在 '+toDate(h.due)+' 进入复习。','tip'),p(next<0?'首轮 14 课已经练过。以后每天从复习队列挑一课，优先处理到期的内容。':'下次新课 · '+lessons[next].title+'。每天按北京时间更新，没来学习也不会跳课。')];
 if(onPlan()){
  nodes.pop();
  nodes.push(p('下一次从英语会话里的新链接继续。已经录过就可以收工了。'));
 }
 nodes.push(btn('脱稿录音',speakCard,'primary block'),btn('散步时再听一遍',walking,'block'),btn('查看课程表',menu,'block'));
 sheet('今天的练习已完成',...nodes)
}
$('next').onclick=()=>step===3?finish():stage(step+1);$('prev').onclick=()=>stage(Math.max(0,step-1));
$('backToday').onclick=()=>selectLesson(focus);
function menu(){
 const num=Object.keys(db.history).length;
 const nodes=[p('首轮已学 '+num+' / '+lessons.length+' 课。主屏幕会打开上次的课。也可以按当天的课号选择。','muted')];
 const logs=Object.values(db.history).filter(h=>typeof h.first==='boolean');
 if(logs.length){
  const blind=logs.filter(h=>!h.help);
  nodes.push(p('最近一次盲听 · '+blind.length+' 课没开字幕，其中 '+blind.filter(h=>h.first).length+' 课第一次选对。另有 '+(logs.length-blind.length)+' 课借助了文字。','tip'))
 }
 lessons.forEach((c,i)=>{
  const h=db.history[i],b=btn('',()=>{$('sheet').close();selectLesson(i)},'opt'+(i===idx?' active':''));
  b.append(e('span',String(i+1).padStart(2,'0')+'　'+c.title),e('span',h?.last===day()?'已练 ✓':i===focus?'今日':h?.due<=day()?'待复习':h?'已学':db.draft[i]?.date===day()?'进行中':'未学','count'));nodes.push(b)
 });
 nodes.push(p('进度和录音仅保存在这台设备的当前浏览器。清除网站数据会清除录音，重要的请另存。导出进度不含录音和文字回答。','muted rule'));
 nodes.push(btn('下载进度给老师',()=>{
  const t=lessons.flatMap((c,i)=>{const h=db.history[i];return h?['第 '+(i+1)+' 课　'+c.title+'\n'+tracks[c.main].line+'\n最近练习　'+toDate(h.last)+'　'+ratings[h.rating]+'　'+h.rate+'×　'+(h.first===undefined?'未答听辨题':(h.help?'借助文字':'无文字')+(h.first?'首次答对':'首次未答对'))+'　共 '+h.n+' 天\n下次复习　'+toDate(h.due)]:[]}).join('\n\n');
  if(!t){put('exportMsg','练完一课并选择反馈，就可以导出记录。');return}
  const url=URL.createObjectURL(new Blob(['\uFEFF'+t],{type:'text/plain;charset=utf-8'}));const a=e('a');a.href=url;a.download='工作英语学习记录.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),12000)
 },'block'));let msg=p('','muted');msg.id='exportMsg';nodes.push(msg);sheet('课程表',...nodes)
}
$('menu').onclick=menu;
function makeTrack(parts){
 const list=parts.map(buf=>{
  const v=new DataView(buf);if(buf.byteLength<44||v.getUint32(0)!==0x52494646||v.getUint32(8)!==0x57415645||v.getUint32(24,true)!==16000||v.getUint16(22,true)!==1||v.getUint16(34,true)!==16||v.getUint32(36)!==0x64617461)throw Error('wav');
  return new Uint8Array(buf,44)
 });
 const gap=new Uint8Array(32000),size=list.reduce((n,s)=>n+s.byteLength+gap.byteLength,0);
 const head=parts[0].slice(0,44);const h=new DataView(head);h.setUint32(4,size+36,true);h.setUint32(40,size,true);
 return URL.createObjectURL(new Blob([head,...list.flatMap(b=>[b,gap])],{type:'audio/wav'}))
}
async function walking(){
 stopWalk();const k=walkGeneration;
 const c=curr(),recent=Object.keys(db.history).map(Number).filter(x=>x!==idx).sort((a,b)=>db.history[b].last-db.history[a].last);
 const cols=[...new Set([...c.words,c.main,c.blind,c.say,...recent.slice(0,3).map(i=>lessons[i].main)].filter(Boolean))];
 const info=p('正在准备音频…','muted'),el=e('audio');el.controls=true;el.loop=true;el.playsInline=true;
 const speedRow=e('div',null,'grid');rates.forEach(v=>speedRow.append(btn(v+'×',()=>{
   el.defaultPlaybackRate=v;el.playbackRate=v;update()
 },'opt')));
 function update(){Array.from(speedRow.children).forEach((b,i)=>{b.classList.toggle('active',rates[i]===el.playbackRate);b.setAttribute('aria-pressed',String(rates[i]===el.playbackRate))})}
 const list=expand('这次循环播放的内容',...cols.map(i=>p(tracks[i].line)));
 sheet('散步听',p('本课分段、整句和最近学过的句子连播。每段停一秒，听完自动循环。'),info,el,speedRow,list,p('请点播放器开始。切到后台或锁屏后能否持续播放取决于手机和浏览器。关闭本窗口会停止。','muted rule'));
 modalAudio=el;
 try{
  const data=await Promise.all(cols.map(async id=>{const r=await fetch(tracks[id].audio);if(!r.ok)throw Error('fetch');return r.arrayBuffer()}));if(k!==walkGeneration||!$('sheet').open)return;
  walkUrl=makeTrack(data);el.src=walkUrl;el.defaultPlaybackRate=speed;el.playbackRate=speed;el.preservesPitch=true;update();el.onratechange=update;info.textContent='共 '+cols.length+' 段 · 仅包含站内模拟语音';
 }catch{if(k===walkGeneration)info.textContent='音频还没准备好。请联网后重新打开散步听。'}
}
$('walk').onclick=walking;
$('speaking').onclick=speakCard;
let loadedDate=day();
loadPlan();
if(new URLSearchParams(location.search).get('record')==='1')speakCard();
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&loadedDate!==day()&&!$('sheet').open&&audio.paused){loadedDate=day();loadPlan()}});
