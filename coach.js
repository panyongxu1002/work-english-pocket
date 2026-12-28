'use strict';
// This practice guide runs entirely in the browser. Match only short responses we can explain.
const ReplyGuide=(()=>{
 const lessonKeys=['send','link','again','when','update','check','two','phone','login','week','higher','when','which','checking'];
 const help={
  send:['I can …','你可以说 I can + 动词，表示现在就能办。I’ll + 动词更直接地答应去办。'],
  link:['Which …?','问对方需要哪一个，用 Which + 名词。只说 Which one? 也可以。'],
  again:['Could you …?','想重听一遍，用 again。想放慢一点，用 more slowly。'],
  when:['When …?','要问下次的时间，先用 When，再加 update 或 hear back。'],
  update:['Any …?','同一条对话里，Any update? 已经可以问进展了。'],
  check:['Could you …?','请对方核查用 check，补上 when you get a chance 就是「方便时」。'],
  two:['So, in …?','确认的是下次反馈的时间。用 in two hours 表示两小时后。'],
  phone:['Only …?','用 only 限定范围，phone 表示手机。'],
  login:['Do users …?','注意 log in 表示登录动作，login page 是页面。要确认是否真的能登录。'],
  week:['Is that …?','抓住 first week。你在确认价格适用的时段。'],
  higher:['Can we …?','谈上调可以用 higher 或 a little more。保持疑问语气就行。'],
  which:['Which …?','issue 和 problem 都可以表示这里的问题。'],
  checking:['We’re …','说正在做什么，用 We’re + 动词的 -ing 形式。不要自行承诺结果。'],
  file:['I can …','把文件说成 the file。保留 I can 或 I’ll，再换掉宾语。'],
  nowcheck:['I can …','把 send 换成 check。can 或 will 后都接动词原形。'],
  whichfile:['Which …?','这次要确认的是哪个文件。'],
  whichday:['Which …?','想知道具体哪一天，先用 Which day 或 What day。'],
  slow:['A little …','想放慢一点，可以用 slower，或说 speak more slowly。'],
  repeatnum:['Could you …?','再听一次数字，试试 repeat the number 或 the number again。'],
  call:['When …?','问什么时候回电，动词用 call back。'],
  ready:['When …?','问什么时候能准备好，别忘记 be ready。'],
  news:['Any …?','问有没有消息，可以直接说 Any news?'],
  updatefile:['Any …?','问某件事的进展，可以用 an update on 或 any update on。'],
  mail:['Could you …?','请求对方发一封邮件，用 send 或 email。'],
  one:['In …?','把时间换成 one hour。one 后面的 hour 用单数。'],
  tomorrow:['So …?','确认对方明天反馈，只要问清 tomorrow，别许诺结果。'],
  laptop:['Only …?','把设备换成 laptop，问是否仅笔记本有问题。'],
  today:['Only …?','用 today 表示今天，only 表示仅限。'],
  pay:['Do users …?','问是否需要付款，用 need to pay。'],
  friday:['Do we …?','问是否最迟周五完成，保留 by Friday。'],
  month:['Is that …?','把 week 换成 month，留意 first。'],
  all:['Is that …?','确认是否涵盖整个项目，用 whole project。'],
  moretime:['Can we …?','现在争取更多时间，试着把 more 和 time 连起来。'],
  budget:['Can we …?','希望增加预算可以问 increase the budget。'],
  whichorder:['Which …?','这次问的是哪笔订单。用 order，别带真实编号。'],
  testing:['We’re …','说正在测试，用 testing。'],fix:['We’re …','说正在修复，用 fixing 或 working on。'],
  rate:['So …?','先复述第一周 15 美元，再确认之后 20 美元。'],
  missing:['The recipient …','先说收款人反馈还没收到，再请对方查。不判断失败原因。'],
  arrived:['Can you confirm …?','核实是否真正收到了款项。processed 不足以证明到账。']
 };
 // The first reply is from the lesson. These two short changes also serve as review prompts.
 const pairs=[
 [['file','这次对方要文件。用同样的开头，答应现在发文件。','I can send the file now.','我现在就可以发文件。'],['nowcheck','对方改成请你核查。答应现在就查。','I can check it now.','我现在就能查。']],
 [['whichfile','你有两份文件。问对方要哪份。','Which file do you need?','你需要哪个文件？'],['whichday','会议可以选两天。问对方哪天方便。','Which day works for you?','你哪天方便？']],
 [['slow','对方说得太快。请他稍微慢一点。','A little slower, please.','请慢一点。','a9'],['repeatnum','刚才的数字没听清。请对方重复数字。','Could you repeat the number?','能重复一下那个数字吗？']],
 [['call','对方答应回电话。问大概什么时候打来。','When can you call me back?','什么时候能回电？'],['ready','对方说正在准备。问什么时候能好。','When will it be ready?','什么时候能好？']],
 [['news','同一个对话里，问有没有新消息。','Any news?','有消息吗？'],['updatefile','把转账换成文件。问文件有没有新进展。','Any update on the file?','文件有进展吗？']],
 [['mail','请对方发一封邮件给你。','Could you send me an email?','能发封邮件给我吗？'],['again','对方的解释没听懂。请他再说一次。','Could you say that again?','可以再说一遍吗？','a8']],
 [['one','时间改了。确认是一小时后吗？','In one hour?','一小时后吗？'],['tomorrow','时间又变了。问对方是否明天反馈。','Will you update us tomorrow?','明天会告诉我们进展吗？']],
 [['laptop','换个设备。确认是否只有笔记本电脑出问题。','Only on your laptop?','只在你的笔记本上吗？'],['today','故障范围变成时间。问是否只有今天才这样。','Only today?','只有今天吗？']],
 [['pay','要确认用户是否需要付款。','Do users need to pay?','用户需要付款吗？'],['friday','要确认我们是否必须在周五前完成。','Do we need to finish by Friday?','我们最晚周五要完成吗？']],
 [['month','这次是按月报价，问是否只适用于第一个月。','Is that just for the first month?','这只适用于第一个月吗？'],['all','现在要确认这份报价是否覆盖整个项目。','Is that for the whole project?','这是整个项目的价格吗？']],
 [['moretime','这次你需要争取更多时间。用问句商量。','Can we have more time?','可以多给我们一点时间吗？'],['budget','客户要求增加功能。问预算能否提高。','Can we increase the budget?','预算能增加吗？']],
 [['ready','对方说正在准备文件。你想问什么时候准备好。','When will it be ready?','什么时候能准备好？'],['call','现在想知道对方什么时候回电话。','When can you call me back?','什么时候能回电话？']],
 [['whichorder','同时有两笔订单。问对方说的是哪一笔。','Which order do you mean?','你指的是哪一笔订单？'],['link','有两个链接，确认需要哪一个。','Which link do you need?','你要哪个链接？']],
 [['testing','同事正在测试，怎么告诉对方我们正在测试？','We’re testing it.','我们正在测试。'],['fix','已经确定有人在修，说明正在修复。','We’re fixing it.','我们正在修。']]
 ];
 const toTask=([key,prompt,answer,zh,say])=>({key,prompt,answer,zh,say});
 const one=(i,lesson)=>({key:lessonKeys[i],prompt:lesson.prompt,answer:lesson.answer,zh:lesson.zh,say:lesson.say});
 const alt=(i,j)=>toTask(pairs[i][j]);
 const normalized=s=>s.normalize('NFKC').replace(/[’‘\x60]/g,"'").toLowerCase().replace(/\bi['’]ll\b/g,'i will').replace(/\bwe're\b/g,'we are').replace(/\bwe'll\b/g,'we will').replace(/[.,!?;:，。！？、…“”"]/g,' ').replace(/\s+/g,' ').trim();
 const concise=s=>normalized(s).replace(/^(?:(?:ok(?:ay)?|hi|hello|yes|sure(?: thing)?|alright|thanks|thank you|no problem|of course|please|sorry|so|yeah|yep|certainly|great) )+/,'').replace(/ (?:please|thanks|thank you)$/,'');
 const model={
  send:/^(?:(?:(?:i|we) (?:can|will)|let me) (?:send (?:you )?(?:it|the link|this link|that link)(?: to you)?|do (?:it|that))|(?:(?:i'm|i am|we are) )?sending (?:you )?(?:it|the link|this link|that link)(?: to you)?)(?: (?:right now|now|right away|straight away|immediately))?$/,
  file:/^(?:(?:(?:i|we) (?:can|will)|let me) (?:send|email|share)|(?:(?:i'm|i am|we are) )?(?:sending|sharing|emailing)) (?:you )?(?:the|this|that|a) file(?: to you)?(?: (?:right now|now|right away|immediately))?$/,
  nowcheck:/^(?:(?:(?:i|we) (?:can|will)|let me) (?:check|look into)|(?:i'm|i am|we are) (?:checking|looking into))(?: (?:it|this|that))?(?: (?:right now|now|right away|immediately))?$/,
  link:/^(?:which|what) (?:one|link)(?: do you (?:need|want|mean)| should i send(?: you)?| is it)?$/,
  whichfile:/^(?:which|what) (?:file|one)(?: do you (?:want|need|mean)| should i send(?: you)?)?$/,
  whichday:/^(what|which) day(?: (?:is good for you|works(?: best)? for you|do you prefer|is better))?$/,
  which:/^(?:(?:which|what) (?:issue|problem|one)(?: (?:do you mean|is it|are you referring to))?|what do you mean)$/,
  whichorder:/^which (?:order|one)(?: do you mean| is it| are you referring to)?$/,
  again:/^(?:(?:can|could|would) you (?:please )?)?(?:repeat (?:that|it)(?: again)?|say (?:it|that) again|come again|one more time|again|pardon(?: me)?|can you repeat)$/,
  slow:/^(?:(?:can|could|would) you (?:please )?)?(?:speak |say (?:it|that) |repeat that )?(?:a (?:little|bit) )?(?:slower|more slowly|slow down)$/,
  repeatnum:/^(?:(?:can|could|would) you (?:please )?)?(?:(?:repeat|say) )?(?:the|that) number(?: again)?$/,
  when:/^(?:when (?:can|should|will|do|could|would) (?:i|we) (?:expect|get|have|receive|see) (?:an |the |your |the next |a |another )?(?:update|reply|response|news)|when (?:can|will|could) you (?:please )?(?:update (?:me|us)|get back to (?:me|us)|reply|provide an update|give (?:us|me) an update)|when (?:can|will) (?:we|i) hear (?:back )?from you|when is the next update)$/,
  call:/^when (?:can|could|will) you call(?: (?:me|us))?(?: back)?$/,
  ready:/^when (?:will (?:it|this|that|the file) be|is (?:it|this|the file)) ready$/,
  update:/^(?:(?:do you have |is there |are there )?(?:any (?:updates?|news|progress)|an update)(?: (?:on|about|for) (?:this|that|the)(?: transfer| payment| transaction| order)?)?|what(?:'s| is) the status(?: of (?:the|this) transfer)?|(?:can|could) you (?:please )?(?:give (?:me|us) an update|update (?:us|me)|check (?:the status of )?this transfer))$/,
  news:/^(?:do you have |is there )?any (?:news|updates?)$/,
  updatefile:/^(?:do you have |is there )?(?:any (?:news|updates?)|an update) (?:on|about) (?:this|the|that) file$/,
  check:/^(?:(?:when you (?:get|have) (?:a chance|time) )?(?:(?:can|could|would) you (?:please )?)?(?:check|look into|take a look at) (?:it|this|that|the transfer|this transfer|the status)(?: (?:for (?:us|me) )?when you (?:get a chance|have time|can|are free))?)$/,
  mail:/^(?:(?:can|could|would) you (?:please )?)?(?:send (?:me|us) an? (?:email|e-mail)|email (?:me|us))$/,
  two:/^(?:(?:you(?:'ll| will)|will you|can you) (?:update (?:me|us)|get back to (?:me|us)) |(?:an )?update )?in (?:two|2) hours(?: right| correct| is that right)?$/,
  one:/^(?:is that |will you update (?:me|us) )?in (?:one|an|1) hour(?: right)?$/,
  tomorrow:/^(?:(?:can|will) you update (?:us|me)|you(?:'ll| will) update (?:us|me)|(?:an )?update) tomorrow(?: right)?$/,
  phone:/^(?:(?:does it |it )(?:only )?(?:fail|fails|happen|happens) |is it )?only on (?:your|the|my) (?:phone|mobile)$|^(?:does it only (?:fail|happen)|it only (?:fails|happens)) on (?:your|my|the) (?:phone|mobile)(?: right)?$|^it works on your laptop but not on your phone(?: right)?$/,
  laptop:/^(?:is it )?only on (?:your|my|the) laptop(?: right)?$/,
  today:/^(?:is it |did it happen )?only today$/,
  login:/^(?:do (?:users|we|they) (?:need to|have to) (?:be able to )?(?:log in|sign in)|(?:should|must) (?:users|they) (?:be able to )?(?:log in|sign in))(?: by friday)?$/,
  pay:/^(?:(?:do (?:users|they|we) (?:need|have) to|(?:must|should) (?:users|they|we)) pay(?: for (?:it|this))?|is payment required)$/,
  friday:/^(?:do we (?:need to|have to) |must we |should we )?(?:finish|deliver|complete)(?: (?:it|this))? by friday$/,
  week:/^(?:(?:is (?:it|that|this|the rate) |does (?:that|this) apply )?(?:(?:only|just) )?(?:for |to )?(?:the )?first week(?: only)?|is that the first week's rate)$/,
  month:/^(?:is (?:it|that|this) )?(?:(?:only|just) )?(?:for )?(?:the )?first month(?: only)?$/,
  all:/^(?:(?:is (?:it|that|this) for|does (?:it|that|this) cover) )?the (?:whole|entire) project$/,
  higher:/^(?:is there (?:any )?(?:room (?:to go higher|for (?:a raise|negotiation|a higher rate))|flexibility)|can (?:we|you) (?:go (?:a (?:little|bit) )?higher|offer (?:a (?:bit|little) )?more|increase the (?:rate|salary|offer))|could you (?:go higher|offer more)|can you do better|can (?:we|i) get (?:a little )?more)$/,
  moretime:/^(?:can|could|may) (?:we|i) (?:get|have) (?:a little )?more time$/,
  budget:/^(?:(?:can|could) (?:we|you) (?:raise|increase) the budget|is there (?:any )?room (?:in|to increase) the budget)$/,
  checking:/^(?:we are|i am|i'm) (?:checking|looking into|investigating|working on)(?: (?:it|this|the transfer|this transfer|the issue))?(?: (?:right )?now)?$/,
  testing:/^(?:we are|i am|i'm) testing(?: (?:it|this))?(?: now)?$/,
  fix:/^(?:we are|i am|i'm) (?:fixing|working on) (?:it|this|the issue)(?: now)?$/,
  arrived:/^(?:can|could) you (?:please )?(?:confirm|check) (?:if |that |whether )?(?:the (?:recipient|customer) (?:got|received|has received) (?:it|the money|the payment)|the money has reached the recipient's account)$/
 };

 const immediate=['send','file','nowcheck'];
 function assess(raw,task){
  const k=task.key,t=concise(raw),[start,tip]=help[k];
  if(task.alternate==='send' && /^(?:i|we|let me|sending)\b/.test(t))
   return assess(raw,{key:'send',answer:'Sure, I’ll send it now.'});
  const result=(kind,title,body,example='')=>({kind,title,body,example});
  const near=(title,body,example)=>result('retry',title,body,example);
  if(!t)return result('start','先试着回一句','可以从 '+start+' 开始。只想开口练，可以直接说，再展开参考。');
  const exact=normalized(raw)===normalized(task.answer);
  if(immediate.includes(k)&&!exact){
   const verb=k==='nowcheck'?'check':'send';
   if(/\b(?:can't|can not|cannot|won't|not|never|unable|tomorrow|later|tonight)\b/.test(t))
    return near('先确认时间和意思','这里已经确定现在能办。你写的有否定或其他时间，试试 now。真实工作中做不到就别答应。');
   if(/^(i|we) (?:have |already |have already )?(?:sent|checked)\b/.test(t)||/^(i've|we've) (?:already )?(?:sent|checked)\b/.test(t))
    return near('已经做完了？','sent 表示发过了，checked 表示查过了。题目要答应现在去做，试试 I’ll + '+verb+'。');
   const bad=t.match(/^((?:i|we) (?:can|will)) (sent|sends|sending|to send|checked|checking|checks|to check)\b/);
   if(bad){
    const base=/check/.test(bad[2])?'check':'send',fixed=t.replace(bad[0],bad[1]+' '+base);
    const lead=/^ok(?:ay)?\b/i.test(raw.trim())?'OK, ':/^sure\b/i.test(raw.trim())?'Sure, ':'';
    const fix=lead+fixed.replace(/^i /,'I ').replace(/^we /,lead?'we ':'We ')+'.';
    const comma=/\b(?:can|will)\s*[,，]/i.test(raw)?'中间不用逗号。':'';
    return near('先改一个动词',bad[1].split(' ')[1]+' 后接动词原形，用 '+base+'。'+comma+'改完再说一遍。',model[k].test(fixed)?fix:'');
   }
   if(/^(i|we) (?:will|can) (?:send|check)(?: now)?$/.test(t)&&t.includes(verb))
    return near('动作说出来了','再说清楚对象。已经知道是哪一个可以用 it，文件可以用 the file。');
   if((k==='file'&&/\blink\b/.test(t))||(k==='send'&&/\bfile\b/.test(t))||(k==='nowcheck'&&/\bsend\b/.test(t)))
    return near('留意这次换了什么',k==='file'?'这次是文件，用 the file。':k==='send'?'对方要链接，用 the link 或 it。':'要答应核查。把 send 换成 check。');
   if(k==='file'&&model.send.test(t)&&/\bit\b/.test(t))
    return near('对方知道对象时可以说 it','这轮多练一步，把 it 换成 the file，说清楚发什么。');
  }
  if(exact || model[k]?.test(t)){
   if(immediate.includes(k)){
    if(!/\b(now|immediately|away)\b/.test(t))return near('动作对了','再添一个 now，让对方听出你现在就做。');
    if(/\bcan\b/.test(t))return result('match','这句能用','I can 说的是现在能做。想更直接地答应对方，可以把 I can 换成 I’ll。');
    if(/\bing\b|sending|checking|sharing|emailing|looking into/.test(t))return result('match','这句能用','你说的是正在做。确实已经开始了，就可以这样回。');
    return result('match','这句能用','动作和时间都说到了。盖住文字，再凭意思说一次。');
   }
   if(k==='check'&&!/\b(when|chance|time|free)\b/.test(t))return near('核查的意思有了','想表达「方便时」可以在后面加 when you get a chance。');
   return result('match','说到重点了',tip);
  }
  if(['when','update'].includes(k)&&/\b(when|update|updates|progress|reply)\b/.test(t)){
   if(k==='when'&&!/\bwhen\b/.test(t))return near('还差一个时间点','想问「什么时候」，可以用 When 开头。');
   if(k==='update'&&/^when\b/.test(t))return near('你在问下次几点反馈','这里只需要问现在有没有新消息，试试 Any …?');
  }
  if(['link','whichfile','whichorder','which'].includes(k)&&/^which (link|file|order|issue|one) you (need|want|mean)$/.test(t))
   return near('补一个 do','把 do 放到 you 前面，再读一遍。',t.replace(/^w/,'W').replace(' you ',' do you ')+'?');
  if(k==='checking'&&/^(we|i) checking\b/.test(t))return near('还差一个词','正在做某事可以说 We are checking 或 I am checking。');
  if(k==='again'&&/\b(slow|slowly|slower)\b/.test(t))return near('放慢和重说有区别','这次想请对方再说一遍，用 again 或 repeat。');
  return result('unsure','这句暂时判断不了','没有匹配到熟悉的说法，先别判错。'+tip);
 }
 const bindings=new WeakMap();
 function bind(input,task,retry){
  const el=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls;if(text)n.textContent=text;return n};
  const box=el('div','reply-box'),row=el('div','reply-buttons'),status=el('div','reply-feedback');
  status.hidden=true;status.setAttribute('role','status');
  const action=(cls,label,fn)=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;row.append(b)};
  const show=({kind,title,body,example})=>{
   status.replaceChildren(el('strong','',title),el('div','reply-body',body));
   if(example){const x=el('div','reply-example',example);x.lang='en';status.append(x)}
   if(retry){
    const again=el('button','reply-retry','遮住再说一次');
    again.type='button';again.onclick=retry;status.append(again)
   }
   status.dataset.kind=kind;status.hidden=false;status.scrollIntoView({block:'nearest'});
  };
  action('reply-check','检查我的回答',()=>show(assess(input.value,task)));
  action('reply-hint','给个开头',()=>show({kind:'start',title:help[task.key][0],body:'接上一个动作或关键词，试着自己说完。'}));
  const hide=()=>{status.hidden=true;status.replaceChildren()};
  if(bindings.has(input))input.removeEventListener('input',bindings.get(input));
  bindings.set(input,hide);input.addEventListener('input',hide);
  box.append(row,status,el('small','reply-info','只检查打出的常见说法，其他表达也可能对。'));
  return box
 }
 return {one,alt,bind,assess}
})();
