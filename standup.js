'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const demo = [
    '', [
      ['I worked on the search page.', '我在做搜索页。'],
      ['The page is ready for testing.', '页面可以开始测试了。'],
      ['I’ll test it on my phone.', '我会在手机上测一下。']
    ], [
      ['Is it live?', '上线了吗？', 'Not yet. We need to test it.', '还没，我们要先测试。'],
      ['What can I search for?', '可以搜什么？', 'You can search by name.', '可以按名字搜。'],
      ['Why test on a phone?', '为什么要在手机上测？', 'The screen is smaller.', '手机屏幕比较小。']
    ]
  ];
  const help = [
    ['Could you say that again?', '能再说一遍吗？'],
    ['Let me check and get back to you.', '我确认一下再回复你。']
  ];
  // Only general practice is bundled. Personal lessons are read from a fragment,
  // never sent in a request or saved in the site's public offline bundle.
  function readLesson(hash) {
    if (!hash) return demo;
    if (!/^#v1\.[\w-]{1,3100}$/.test(hash)) throw Error('Invalid link');
    const value = hash.slice(4).replace(/-/g,'+').replace(/_/g,'/');
    const bytes = Uint8Array.from(atob(value), c => c.charCodeAt(0));
    const data = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
    const validRows = (arr, len, min, max) => Array.isArray(arr) && arr.length >= min && arr.length <= max &&
      arr.every(row => Array.isArray(row) && row.length === len && row.every(t =>
        typeof t === 'string' && t.trim() && t.length <= 110 && !/[<>\u0000-\u001f\u202a-\u202e\u2066-\u2069]/.test(t)));
    if (!Array.isArray(data) || data.length !== 3 || typeof data[0] !== 'string' ||
        !/^20\d\d-\d\d-\d\d$/.test(data[0]) ||
        new Date(data[0]).toISOString().slice(0,10) !== data[0] ||
        !validRows(data[1],2,1,4) || !validRows(data[2],4,2,5)) throw Error('Invalid practice data');
    return data;
  }
  const synth = window.speechSynthesis;
  let active;
  function stop() {
    active = null;
    if (synth) synth.cancel();
    $('stop').hidden = true;
  }
  function play(text) {
    stop();
    const status = $('audioStatus');
    status.textContent = '';
    const failed = () => {
      status.textContent = '设备没有成功朗读。请确认音量并在系统里启用英语语音，也可以先看文字跟读。';
      $('stop').hidden = true;
    };
    if (!synth || !window.SpeechSynthesisUtterance) return failed();
    try {
      const speech = new SpeechSynthesisUtterance(text);
      speech.lang = 'en-US';
      speech.rate = Number($('rate').value);
      const voices = synth.getVoices().filter(v => v.localService && /^en[-_]/i.test(v.lang));
      const voice = voices.find(v => /^en[-_]US$/i.test(v.lang)) || voices[0];
      if (voice) speech.voice = voice;
      speech.onend = speech.onerror = event => {
        if (active !== speech) return;
        active = null;
        $('stop').hidden = true;
        if (event.type === 'error') failed();
      };
      active = speech;
      $('stop').hidden = false;
      synth.speak(speech);
    } catch { failed(); }
  }
  function line([en, zh], label) {
    const el = document.createElement('div');
    el.className = 'line';
    const words = document.createElement('div');
    const text = document.createElement('p');
    text.lang = 'en'; text.textContent = en;
    const sub = document.createElement('p');
    sub.className = 'zh'; sub.textContent = zh;
    words.append(text, sub);
    const listen = document.createElement('button');
    listen.className = 'play'; listen.textContent = '▶';
    listen.setAttribute('aria-label',label);
    listen.onclick = () => play(en);
    el.append(words, listen);
    return el;
  }
  let lesson, current = 0;
  function reveal(id, button, open, caption) {
    $(id).hidden = !open;
    $(button).setAttribute('aria-expanded', String(open));
    $(button).textContent = (open ? '收起' : '看') + caption;
  }
  function showQuestion() {
    stop();
    const questions = lesson[2], row = questions[current];
    $('step').textContent = (current+1) + ' / ' + questions.length;
    $('question').replaceChildren(line(row,'再听问题'));
    $('reply').replaceChildren(line(row.slice(2),'听简短回答'));
    $('listen').textContent = '▶ 听问题';
    $('nextQ').textContent = current === questions.length-1 ? '再练一轮' : '下一题 ›';
    reveal('question','reveal',false,'问题');
    reveal('reply','check',false,'简短回答');
  }
  function render() {
    $('practice').hidden = true;
    $('notice').hidden = true;
    stop();
    try { lesson = readLesson(location.hash); }
    catch {
      $('notice').textContent = '这条练习链接不完整。请回到英语早课，重新点开当天的日会链接。';
      $('notice').hidden = false;
      return;
    }
    const [date, lines] = lesson;
    $('date').textContent = date ? date+' · 日会模拟' : '通用示例 · 专属内容从早课链接打开';
    if (date && date !== new Date(Date.now()+28800000).toISOString().slice(0,10)) {
      $('notice').textContent = '这是 '+date+' 的练习稿。开会前请核对最新进展。';
      $('notice').hidden = false;
    }
    $('lines').replaceChildren(...lines.map((row,i) => line(row,'听第 '+(i+1)+' 句')));
    current = 0;
    showQuestion();
    $('practice').hidden = false;
  }
  $('all').onclick = () => play(lesson[1].map(row => row[0]).join(' '));
  $('stop').onclick = stop;
  $('listen').onclick = () => {
    play(lesson[2][current][0]);
    $('listen').textContent = '▶ 再听一次';
  };
  $('reveal').onclick = () => reveal('question','reveal',$('question').hidden,'问题');
  $('check').onclick = () => {
    if ($('reply').hidden) reveal('question','reveal',true,'问题');
    reveal('reply','check',$('reply').hidden,'简短回答');
  };
  $('nextQ').onclick = () => {
    current = (current+1)%lesson[2].length;
    showQuestion();
  };
  const modes = document.querySelectorAll('[data-view]');
  for (const button of modes) button.onclick = () => {
    $('lines').dataset.mode = button.dataset.view;
    for (const other of modes) other.setAttribute('aria-pressed',String(other === button));
  };
  for (const [i,row] of help.entries()) $('rescue').append(line(row,'听应对句 '+(i+1)));
  $('closeSheet').onclick = () => $('sheet').close();
  $('record').onclick = () => {
    stop();
    const intro = document.createElement('p');
    intro.textContent = '先说自己的进展，再试着回答这道追问。说一句也可以。';
    const cue = document.createElement('p');
    cue.className = 'tip'; cue.textContent = lesson[2][current][1];
    const box = document.createElement('div');
    box.className = 'voice-box';
    $('inside').replaceChildren(intro, cue, box);
    $('sheet').showModal(); $('sheet').scrollTop = 0;
    voicePractice.mount(box,$('sheet'),15);
  };
  window.addEventListener('pagehide',stop);
  window.addEventListener('hashchange',render);
  render();
})();
