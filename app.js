'use strict';
const texts=[
 {name:'跟进进度',task:'你昨天请对方查一笔转账。今天还没收到进展，写一句话问问。',answer:'Any update on this transfer?',cn:'这笔转账有新进展吗？',tip:'同一条对话里，对方能认出是哪笔时，用 this transfer 就够了。',variant:'Could you please check the status of this transfer?',zh:'如果是第一次提出查单，可以请对方核查状态。'},
 {name:'确认下一次反馈',task:'对方说还在查。你只需要知道下次什么时候能得到反馈，别催对方承诺解决时间。',answer:'Thanks. When can we expect an update?',cn:'谢谢。预计什么时候能有下一次反馈？',tip:'an update 是进展。问 when will it be fixed 会变成询问解决时间。',variant:'When can you update us?',zh:'更短的问法。练习时再换成问能否今天给进展。'},
 {name:'说清已知事实',task:'收款人说钱还没收到。你没有确认原因，请对方核查这笔转账。',answer:'The recipient says the money hasn’t arrived. Could you check this transfer?',cn:'收款人反馈尚未收到款项。能帮忙查一下吗？',tip:'把消息来源说清楚。未收到款项并不能证明转账已经失败。',variant:'The recipient hasn’t received the money yet. Could you check the status?',zh:'确认收款情况后，也可以这样表达。'},
 {name:'听懂状态再追问',task:'对方只回复了 “It’s been processed.” 你要确认对方能否核实款项已经到达收款账户。',answer:'Can you confirm that the money has reached the recipient’s account?',cn:'能确认款项已经到收款账户了吗？',tip:'processed 只说明对方说已处理。把你真正需要确认的结果问出来。',variant:'If you can’t confirm that yet, when can you update us?',zh:'如果对方暂时无法确认，再问下一次反馈时间。'}
];
const sets=[clips,texts];
const options=[['熟词没听出来','看文字也不懂','听懂了，接不上','听懂了，也能回'],['想不起关键词','不确定怎么问','容易说过头','意思表达清楚']];
const hints=[['请老师读一遍没听出来的短语，再放回整句。','只查影响判断的词，再请老师换个简单说法。','用短问句确认条件，说一遍就行。','试着换个数字或时间，再接一句。'],['只记住一个词组，然后合上参考句再写。','先想清自己希望对方回答什么。','检查是否把推测写成事实，或额外承诺了时间。','把上一句缩短，试着说出来。']];
const state=sets.map(a=>a.map(()=>({gist:'',reply:'',shown:false,seen:false,k:-1})));
let mode=0,pos=[0,0],speed=.75,download='';
const $=id=>document.getElementById(id),set=(id,t)=>$(id).textContent=t, aud=$('audio');
const item=()=>state[mode][pos[mode]];
const num=x=>String(x).padStart(2,'0');
const make=(p,label,action)=>{const b=document.createElement('button');b.textContent=label;b.onclick=action;$(p).appendChild(b);return b};
const numbers=clips.map((_,n)=>make('pager',num(n+1),()=>go(mode,n)));
const buttons=options[0].map((_,n)=>make('choices','',()=>{item().k=n;draw()}));
function draw(){
 const s=item(),i=pos[mode],caption=i===3?'整理笔记':mode?'下一题':'下一句';
 numbers.forEach((b,j)=>{const done=state[mode][j].k!==-1;b.textContent=num(j+1)+(done?' ✓':'');b.classList.toggle('complete',done);b.setAttribute('aria-current',String(j===i));b.setAttribute('aria-label','第'+(j+1)+(mode?'题':'句')+(done?'，已自评':''))});
 set('count','第 '+(i+1)+' / 4 '+(mode?'题':'句'));set('next',caption);set('continue',caption);
 $('show').setAttribute('aria-expanded',String(s.shown));set('show',s.shown?'收起参考':mode?'看看怎么说':'核对原话和回应');
 $('reveal').hidden=!s.shown;$('reflect').hidden=!s.seen;
 buttons.forEach((b,j)=>{b.textContent=options[mode][j];b.setAttribute('aria-pressed',String(s.k===j))});
 set('feedback',s.k<0?'':hints[mode][s.k]);
}
function displayTime(){
 const t=aud.currentTime||0,d=clips[pos[0]].duration;
 set('clock','0:'+num(Math.floor(t))+' / 0:'+num(Math.floor(d)));
 Array.from($('waveform').children).forEach((b,i)=>b.classList.toggle('hit',i<92*t/d))
}
function showPlay(){
 const playing=!aud.paused&&!aud.ended;
 $('mark').classList.toggle('pause',playing);set('playLabel',playing?'暂停':aud.currentTime>0&&!aud.ended?'继续':speed===1?'听原速':'听慢速')
}
function rate(v){speed=v;aud.playbackRate=v;set('rate',v===1?'1.0×':v+'×');showPlay()}
function go(m,i){
 aud.pause();mode=m;pos[m]=i;
 const d=sets[m][i],s=item();
 $('hear').setAttribute('aria-pressed',String(!m));$('write').setAttribute('aria-pressed',String(!!m));
 set('title',m?'先自己写一句':'听一句，回一句');set('intro',m?'用简单英语问清一件事，再对照参考。':'先听关键词。点倍速可以切换，想看文字就点核对。');
 ['audioPanel','fallback','gist','gistLabel'].forEach(id=>$(id).hidden=!!m);$('scenario').hidden=!m;
 set('tryLabel',m?'你会怎么发给对方？':'你会怎么回？');
 $('attempt').placeholder=m?'试着用英文写。只用模拟信息。':'用熟悉的英语试一句，口头回答也可以。';
 $('gist').value=s.gist;$('attempt').value=s.reply;
 const goal=(m?['update','when','missing','arrived']:['link','phone','rate','login'])[i];
 $('practiceCoach').replaceChildren(ReplyGuide.bind($('attempt'),{key:goal,alternate:!m&&i===0?'send':null,answer:d.answer}));
 if(!m){
  set('name','模拟来电 '+num(i+1));set('status','');
  $('waveform').replaceChildren(...d.bars.map(h=>{const b=document.createElement('i');b.style.height=h+'%';return b}));
  $('direct').href='./'+d.audio;aud.src='./'+d.audio;aud.load();rate(.75);displayTime()
 }else{set('scene',d.name);set('task',d.task)}
 set('spoken',m?'参考短讯':'对方的原话');set('model',m?'换个说法':'一种回应');
 set('original',m?d.answer:d.line);set('meaning',m?d.cn:d.meaning);set('tip',d.tip);set('example',m?d.variant:d.answer);set('cn',m?d.zh:d.cn);
 draw();window.scrollTo(0,0)
}
$('gist').oninput=()=>item().gist=$('gist').value;
$('attempt').oninput=()=>item().reply=$('attempt').value;
$('hear').onclick=()=>go(0,pos[0]);$('write').onclick=()=>go(1,pos[1]);
$('show').onclick=()=>{const s=item();s.shown=!s.shown;s.seen=true;draw();if(s.shown)$('show').scrollIntoView({block:'start'})};
function error(){set('status','请点下方的「单独打开音频」，也可在系统浏览器中打开本页。');showPlay()}
function play(){set('status','');aud.playbackRate=speed;const promise=aud.play();if(promise)promise.catch(e=>{if(e.name!=='AbortError')error()})}
$('play').onclick=()=>{if(!aud.paused&&!aud.ended){aud.pause();return}if(aud.ended)aud.currentTime=0;play()};
$('replay').onclick=()=>{aud.currentTime=0;play()};
$('rate').onclick=()=>{rate(({1:0.6,0.6:0.75,0.75:0.85,0.85:1})[speed]);if(aud.paused||aud.ended){aud.currentTime=0;play()}};
aud.onplay=aud.onpause=aud.onended=showPlay;aud.ontimeupdate=displayTime;aud.onerror=error;
aud.onloadedmetadata=()=>{aud.playbackRate=speed;displayTime()};
function notes(){
 aud.pause();set('copied','');
 const blocks=[];
 state.forEach((a,m)=>a.forEach((s,j)=>{
  if(!s.seen&&!s.reply&&!s.gist)return;
  const d=sets[m][j];blocks.push((m?'查单短讯 · '+d.name:'模拟来电 '+num(j+1))+'　'+(s.k>=0?options[m][s.k]:'未自评')+'\n'+(m?d.task+'\n':(s.seen?d.line+'\n':'')+'第一遍　'+(s.gist||'—')+'\n')+'我的回应　'+(s.reply||'—')+(s.seen?'\n参考　'+d.answer:''))
 }));
 const report=blocks.join('\n\n')||'随便选一题，写下你的回答或核对参考，笔记就会出现在这里。';set('report',report);
 if(download)URL.revokeObjectURL(download);
 download=URL.createObjectURL(new Blob(['\uFEFF',report],{type:'text/plain;charset=utf-8'}));$('save').href=download;
 $('copy').disabled=!blocks.length;$('save').hidden=!blocks.length;$('modal').showModal()
}
$('notes').onclick=notes;$('dismiss').onclick=()=>$('modal').close();
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('report').textContent);set('copied','已复制到剪贴板。')}catch{set('copied','请长按笔记选中文字，或下载 TXT。')}};
$('next').onclick=$('continue').onclick=()=>pos[mode]===3?notes():go(mode,pos[mode]+1);
go(0,0);
