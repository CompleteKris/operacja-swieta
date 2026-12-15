'use strict';
const $=q=>document.querySelector(q), main=$('main'), modal=$('dialog')
const key='northpole-aurora-audit-v2'
let s=Pole.fresh(),ctx,timers=new Set(),voices=new Set(),toast,playing=false,historyIndex=0
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const still=()=>s.quiet||reduced.matches
function warning(){ $('#warning').textContent='Zapis niedostępny. Nie zamykaj tej karty.' }
try{s=Pole.restore(localStorage.getItem(key))}catch{warning()}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{warning()}}
function notice(msg){
 clearTimeout(toast);$('#notice').textContent=msg
 toast=setTimeout(()=>$('#notice').textContent='',3400)
}
function later(fn,ms){
 const id=setTimeout(()=>{timers.delete(id);fn()},ms)
 timers.add(id)
}
function tone(freq=620,ms=90,delay=0){
 if(!s.sound||!ctx)return
 const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay/1000
 o.frequency.value=freq;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.062,t+.012)
 g.gain.setValueAtTime(.062,t+ms/1000-.02);g.gain.linearRampToValueAtTime(0,t+ms/1000)
 o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+ms/1000);voices.add(o);o.onended=()=>voices.delete(o)
}
function audio(){
 if(!s.sound)return
 try{ctx??=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state!=='running')ctx.resume()}
 catch{s.sound=false;notice('Dźwięk niedostępny.')}
}
function silence(){
 voices.forEach(o=>o.stop());voices.clear()
}
function stop(){
 timers.forEach(id=>clearTimeout(id));timers.clear();playing=false
 silence()
 cancelAnimationFrame(animation);carrier=false
 if($('#play')){
   $('#play').innerHTML=icon('on')+' Nasłuch'
   $('[data-a=visual]').hidden=false
   $('#rx').textContent='STBY';$('#meter').textContent='Nasłuch zatrzymany.'
   scope(0)
 }
}
const shapes={
 radio:'M9 8a5 5 0 0 0 0 8m6-8a5 5 0 0 1 0 8M6 4a10 10 0 0 0 0 16M18 4a10 10 0 0 1 0 16M12 11a1 1 0 1 1-.01 0',
 tower:'M7 3a7 7 0 0 0 0 11M17 3a7 7 0 0 1 0 11M9 6q-2 2 0 5m6-5q2 2 0 5M12 8 7 22m5-14 5 14M9 18h6',
 off:'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5',
 on:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6m3-9q6 6 0 12',
 settings:'M3 7h3m5 0h10M3 17h10m5 0h3M6 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0m7 10a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
 chat:'M4 4h16v13H9l-5 4ZM8 9h8m-8 4h5',
 send:'M3 3l18 9-18 9 3-9ZM6 12h15',
 hint:'M9 18v-2a7 7 0 1 1 6 0v2Zm1 3h4',
 term:'m4 6 6 6-6 6m9 0h7',close:'M5 5l14 14M5 19 19 5',
 cross:'M12 1v6m0 10v6M1 12h6m10 0h6M4 12a8 8 0 1 1 16 0 8 8 0 1 1-16 0',
 bars:'M4 20v-3m5 3v-7m5 7V9m5 11V4',
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+shapes[k]+'"/></svg>'
const btn=(a,t,cl='',attrs='')=>'<button type="button" class="'+cl+'" data-a="'+a+'" '+attrs+'>'+t+'</button>'
const tool=(a,t,k)=>btn(a,icon(k),'tool','aria-label="'+t+'" title="'+t+'"')
const label=t=>'<div class="label">'+t+'</div>'
const mark='<svg class="seal" aria-hidden="true" viewBox="-70 -70 140 140"><circle r="55"/><circle r="51" stroke-dasharray="1 5.675"/>'+Array.from({length:6},(_,i)=>'<g transform="rotate('+60*i+')"><path stroke-width="2.2" d="M0 0V-44M-9-33 0-24 9-33M-14-26 0-13 14-26"/><path fill="currentColor" d="M0-51 2-43 0-40-2-43Z"/></g>').join('')+[0,90,180,270].map(n=>'<path transform="rotate('+n+')" fill="currentColor" d="M0-66 2-55 0-52-2-55Z"/>').join('')+'</svg>'
const titles={chat:'Czat',radio:'Radio',terminal:'Terminal'}
const icons={chat:'chat',radio:'radio',terminal:'term'}
const waiting=()=>s.seen<s.chat.length
const live=()=>s.phase==='contact'||Pole.at(s,'link')
function renderChrome(){
 const home=s.view==='home'
 const status=home?'Tryb czuwania':s.phase==='done'?'Połączono':Pole.at(s,'link')?'Kanał awaryjny':live()?'Połączono':Pole.at(s,'access')?'Dostęp awaryjny':'Brak łączności'
 $('header').innerHTML='<div class="brand">'+icon('tower')+'<div>Centrum Dowodzenia'+label('Biegun Północny')+'</div></div><div class="status '+(live()?'ok':'')+'">'+status+'</div>'+tool('sound',s.sound?'Wyłącz dźwięk':'Włącz dźwięk',s.sound?'on':'off')+tool('settings','Ustawienia','settings')
 if(home){
  $('footer').innerHTML='<span>'+icon('cross')+'90°00′ N &nbsp; 000°00′ E</span><span>NP–OS &nbsp; // &nbsp; 2412 '+icon('bars')+'</span>'
  return
 }
 const tabs=Pole.views(s)
 const blocked=s.view==='chat'&&s.phase==='radio'&&waiting()
 $('footer').innerHTML=tabs.filter(v=>!blocked||v==='chat').map(v=>{
   const dot=v==='chat'&&s.view!=='chat'&&waiting()
   return btn(v,icon(icons[v])+titles[v]+(dot?'<i class="unread" role="status"><span class="sr">Nowa wiadomość</span></i>':''),'',s.view===v?'aria-current="page"':'')
 }).join('')+btn('help',icon('hint')+'Pomoc')
}
let draft='',commandDraft=''
function render(){
 stop();save()
 document.body.className=(s.view==='home'?'home':'game '+s.view)+(s.quiet?' quiet':'')
 renderChrome()
 if(s.view==='home'){
  main.innerHTML='<div class="hero">'+mark+'<div class="operation">Operacja</div><h1>Ocalić Święta</h1><p>Oczekuje zaszyfrowana transmisja od Mikołaja.</p>'+btn('connect',icon('radio')+'Nawiąż bezpieczne połączenie','gold')+'</div>'
  
  return
 }
 main.innerHTML='<h1 class="sr" tabindex="-1">'+titles[s.view]+'</h1><div id="view"></div>'
 ;({chat:chatView,radio:receiver,terminal:consoleView})[s.view]()
 window.scrollTo(0,0)
 $('h1').focus({preventScroll:true})
}
function bubble(m,animate){
 const el=document.createElement('div')
 const simple=['protocol','system','offline'].includes(m.who)
 const mine=m.who==='me'
 el.className=(simple?'line ':'bubble ')+m.who+(mine?' mine':'')+(animate?' arrive':'')
 if(m.r3)el.dataset.r3=m.r3
 if(!simple&&!mine){
   const by=document.createElement('strong')
   by.textContent=m.r3==='intercept'?'Mikołaj / Przechwycona wiadomość':{santa:'Mikołaj',emergency:'Mikołaj / Kanał awaryjny',aurora:'AURORA'}[m.who]
   el.append(by)
 }
 const text=document.createElement('span')
 text.textContent=m.text
 el.append(text)
 if(!simple){
  const time=document.createElement('time')
  time.textContent=m.time+(mine&&live()?'  ✓✓':'')
  el.append(time)
 }
 $('#message').append(el)
}
function scrollChat(){
 const thread=$('#thread')
 thread.scrollTop=thread.scrollHeight
}
function chatView(){
 const avatar='<svg viewBox="0 0 64 64" aria-hidden="true" class="avatar"><circle cx="32" cy="32" r="32" fill="#32635a"/><path fill="#9b453d" d="M12 27Q10 10 34 8Q53 6 57 23L46 18 51 24Z"/><circle fill="#fff5df" cx="56" cy="23" r="4"/><path fill="#faf1db" d="M13 23H50Q56 54 32 61Q7 52 13 23Z"/><rect x="14" y="23" width="36" height="19" rx="9" fill="#eab48a"/><path stroke="#fff4dd" stroke-width="8" d="M12 24Q31 20 51 24M19 42L30 38M34 38L45 42"/><path stroke="#402e20" stroke-width="3" d="M24 32h1m14 0h1"/><circle cx="32" cy="36" r="4" fill="#da886a"/></svg>'
 $('#view').innerHTML='<div class="contact">'+avatar+'<div><b>Mikołaj</b><small role="status"></small></div>'+btn('skip','Pomiń','','hidden')+icon('radio')+'</div><div id="thread" tabindex="0" aria-label="Historia rozmowy"><div id="message" role="log" aria-label="Wiadomości"></div><div id="typing" hidden aria-label="Mikołaj pisze"><i></i><i></i><i></i></div></div><form id="reply"><input id="chatInput" autocomplete="off" maxlength="800" aria-label="Wiadomość" placeholder="Wiadomość" enterkeyhint="send"><button aria-label="Wyślij">'+icon('send')+'</button></form>'
 for(const m of s.chat.slice(0,s.seen))bubble(m,false)
 const input=$('#chatInput')
 input.value=draft
 input.oninput=()=>{draft=input.value}
 $('#reply').onsubmit=e=>{
   e.preventDefault()
   if(!input.value.trim())return
   if(waiting()&&input.value.trim().toLowerCase()!=='pomoc')return
   audio()
   const action=Pole.send(s,input.value)
   draft=input.value=''
   if(action==='help'){help();return}
   save()
   if(s.chat[s.seen]?.who==='me')showNext(true)
   if(s.phase==='radio'||s.phase==='done'||s.chat[s.seen]?.r3)input.blur()
   deliver()
 }
 scrollChat();deliver()
}
const transmissionDelay={accept:480,install:1250,efficiency:850,letters:1550,surprises:2550,value:2550,cancel:2700,control:2150,intercept:3400}
function interference(stage){
 const notes={
   accept:[880,1175],install:[880],efficiency:[1175,1568],
   cancel:[330,294,220],control:[196,185,147,98],intercept:[460,610,865]
 }[stage]||[245]
 notes.forEach((hz,i)=>tone(hz,stage==='control'?260:118,i*105))
 if(still()||!['accept','cancel','control','intercept'].includes(stage))return
 $('#view').animate?.([
   {transform:'none',filter:'none'},
   {transform:'translateX(-2px)',filter:'contrast(1.25) saturate(.4)'},
   {transform:'translateX(2px)',filter:'none'},
   {transform:'translateX(-1px)',filter:'contrast(1.12)'},
   {transform:'none',filter:'none'}
 ],{duration:stage==='control'?370:210,easing:'steps(2)'})
}
function showNext(animate){
 const m=s.chat[s.seen++]
 bubble(m,animate)
 if(animate&&m.who!=='me'){
   if(m.r3)interference(m.r3)
   else if(m.who==='aurora')tone(290,105)
   else if(m.who==='protocol')tone(460,45)
   else if(m.who==='system')tone(175,160)
   else{tone(610,75);tone(865,120,80)}
   if(m.who==='emergency'&&s.chat[s.seen-2]?.who==='aurora'&&!still()){
    $('.contact').animate?.([{transform:'translateX(0)'},{transform:'translateX(-3px)'},{transform:'translateX(2px)'},{transform:'translateX(0)'}],{duration:260})
   }
 }
 save()
}
function deliver(skip=false){
 const thread=$('#thread'),follow=skip||thread.scrollHeight-thread.scrollTop-thread.clientHeight<90
 const status=$('.contact small')
 if(skip||still())while(waiting())showNext(false)
 const next=s.chat[s.seen]
 const takeover=!!next?.r3
 $('#view').classList.toggle('seized',takeover)
 $('.contact b').textContent=takeover?'AURORA':'Mikołaj'
 const typing=!takeover&&next&&['santa','emergency'].includes(next.who)
 $('#typing').hidden=!typing
 $('[data-a=skip]').hidden=!next
 $('#reply button').disabled=!!next
 const recent=s.chat.slice(0,s.seen)
 const linked=recent.some(m=>m.who==='emergency')
 const lost=recent.some(m=>m.text==='UTRACONO POŁĄCZENIE.')
 status.textContent=takeover?'Kanał systemowy':typing?'Pisze…':linked&&s.phase!=='done'?'Kanał awaryjny':lost&&!linked?'Poza zasięgiem':'Dostępny'
 if(follow||s.seen===0)scrollChat()
 if(!next){renderChrome();return}
 const delay=takeover?transmissionDelay[next.r3]:typing?Math.min(3000,500+next.text.length*14):next.who==='protocol'?560:850
 later(()=>{
   const pin=thread.scrollHeight-thread.scrollTop-thread.clientHeight<90
   showNext(true)
   if(pin)scrollChat()
   deliver()
 },delay)
}
function inputForm(title,attr,text){
 return '<form><label>'+title+'<input autocomplete="off" spellcheck="false" required '+attr+'></label><button class="gold">'+text+'</button></form><div role="status" id="feedback"></div>'
}
function receiver(){
 $('#view').innerHTML=`
 <div class="receiver">
  <div class="plate"><b>POLAR &nbsp; RX–87</b><i></i><span>VHF</span></div>
  <div class="glass">
   <div class="readout"><output></output><small>MHz</small><span id="rx" role="status"></span></div>
   <canvas width="840" height="108" id="wave" aria-hidden="true"></canvas>
   <div class="scale"><div></div></div>
  </div>
  <div class="tuner">
    ${btn('minus','−','','aria-label="Zmniejsz częstotliwość"')}
    <div class="knob" tabindex="0" role="slider" aria-label="Strojenie, MHz" aria-valuemin="80" aria-valuemax="115"><i></i></div>
    ${btn('plus','+','','aria-label="Zwiększ częstotliwość"')}
  </div>
  <div class="listen">${btn('play',icon('on')+' Nasłuch','gold','id="play"')}${btn('visual',icon('radio'),'','aria-label="Nasłuch bez dźwięku" title="Nasłuch bez dźwięku"')}</div>
  <div id="meter" role="status"></div>
 </div>
 <div class="controls">${check('slow','Wolniejsze tempo')}${btn('repeat','Powtórz','','hidden')}</div>
 <div id="decode" hidden>
  ${inputForm('Odebrana transmisja','maxlength="30" autocapitalize="characters"','Prześlij')}
 </div>`
 const knob=$('.knob')
 let drag
 knob.onpointerdown=e=>{
  knob.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,f:s.freq}
 }
 knob.onlostpointercapture=()=>drag=null
 knob.onpointermove=e=>{
   if(!drag)return
   const f=drag.f+Math.round((e.clientX-drag.x+drag.y-e.clientY)/7)
   if(f!==s.freq)tune(f)
 }
 knob.onkeydown=e=>{
  const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1,Home:-35,End:35}[e.key]
  if(delta){e.preventDefault();tune(s.freq+delta)}
 }
 $('form').onsubmit=e=>{
   e.preventDefault()
   if($('#decode').hidden)return
   if(Pole.receive(s,$('#decode input').value)){
     render();notice('Dostęp awaryjny przywrócony')
   }else $('#feedback').textContent='Transmisja odrzucona.'
 }
 tune(s.freq)
}
function tune(n){
 stop();s.freq=Math.min(115,Math.max(80,n));save()
 $('.knob').style.setProperty('--angle',(s.freq-97.5)*8+'deg')
 $('.knob').setAttribute('aria-valuenow',s.freq)
 $('output').textContent=s.freq.toFixed(1)
 $('.scale div').innerHTML=Array.from({length:15},(_,j)=>{
   const f=s.freq-7+j
   return '<span>'+(f>=80&&f<=115&&f%2===0?f:'')+'</span>'
 }).join('')
 $('#decode').hidden=true
 $('#decode input').value=''
 $('#feedback').textContent=''
 $('[data-a=repeat]').hidden=true
 $('#rx').textContent='STBY'
 $('#meter').textContent='Odbiornik gotowy'
 scope(0)
}
let animation=0,carrier=false
function scope(mode){
 cancelAnimationFrame(animation)
 const canvas=$('#wave'),c=canvas.getContext('2d')
 function draw(ms){
   c.clearRect(0,0,840,108)
   c.strokeStyle='#e3ae5544';c.lineWidth=1;c.beginPath()
   for(let x=0;x<840;x+=42){c.moveTo(x,0);c.lineTo(x,108)}
   for(let y=0;y<=108;y+=27){c.moveTo(0,y);c.lineTo(840,y)}
   c.stroke()
   c.strokeStyle='#ffce79';c.lineWidth=3;c.beginPath()
   // Only the current signal is visible. No recording or symbol history.
   for(let x=0;x<=840;x+=2){
    let y=Math.sin(.21*x+ms*.017)*(carrier?40:1.6)
    if(mode===1)y=(Math.random()-.5)*85
    if(still())y=mode===1?Math.sin(x*137)*19:0
    c.lineTo(x,54+y)
   }
   c.stroke()
   if(still()&&mode===2)c.fillRect(carrier?690:130,12,16,84)
   if(mode&&!still())animation=requestAnimationFrame(draw)
 }
 draw(0)
}
function noise(ms){
 if(!s.sound||!ctx)return
 const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*ms/1000),ctx.sampleRate)
 const data=buffer.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.min(1,i/500,(data.length-i)/500)
 const o=ctx.createBufferSource(),g=ctx.createGain(),filter=ctx.createBiquadFilter()
 o.buffer=buffer;filter.type='bandpass';filter.frequency.value=1420;filter.Q.value=.75;g.gain.value=.095
 o.connect(filter).connect(g).connect(ctx.destination);voices.add(o);o.onended=()=>voices.delete(o);o.start()
}
function listen(audible){
 if(playing){stop();return}
 s.sound=audible;audio();save();renderChrome()
 playing=true;$('#play').textContent='■ Zatrzymaj';$('[data-a=visual]').hidden=true
 $('#rx').textContent='RX';$('#meter').textContent='Nasłuch…'
 const valid=Pole.tuned(s),duration=valid?560:2400
 noise(duration);scope(1)
 later(()=>{
   if(!valid){stop();$('#meter').textContent='Tylko zakłócenia.';return}
   $('#decode').hidden=false
   $('#decode form').hidden=Pole.at(s,'access')
   $('[data-a=repeat]').hidden=false
   $('#meter').textContent='Odbiór transmisji'
   scope(2);broadcast()
 },duration)
}
function broadcast(){
 let offset=0
 for(const ms of Pole.pulses()){
   const length=Math.abs(ms)*(s.slow?1.6:1)
   if(ms>0)tone(680,length,offset)
   later(()=>{
    carrier=ms>0
    if(still())scope(2)
   },offset)
   offset+=length
 }
 later(broadcast,offset)
}
function consoleView(){
 $('#view').innerHTML=`
 <div class="crt">
  <div class="tube"><div class="phosphor">
   <div class="boot">NORTH_POLE_OS &nbsp; [tty01]<br>LOGIN: igor &nbsp; / &nbsp; help</div>
   <div id="history" role="log" tabindex="0" aria-label="Historia terminala"></div>
   <form><label><span id="prompt"></span><input id="cmd" aria-label="Polecenie" autocorrect="off" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="250" enterkeyhint="send"></label><button aria-label="Wykonaj">↵</button></form>
  </div></div>
  <div class="bezel"><b>POLAR &nbsp; VT–24</b><i></i><span>POWER</span></div>
 </div>`
 const input=$('#cmd'),screen=$('.phosphor')
 input.value=commandDraft
 input.oninput=()=>{
   commandDraft=input.value
   input.classList.toggle('filled',!!input.value)
 }
 input.oninput()
 $('.tube').onclick=e=>{
   if(!e.target.closest('button,pre,code')&&!window.getSelection().toString())input.focus()
 }
 function bottom(){screen.scrollTop=screen.scrollHeight}
 input.onfocus=()=>{bottom();if(innerWidth<=650)input.scrollIntoView({block:'center'})}
 function refresh(){
  $('#history').replaceChildren()
  for(const [p,l,out] of s.history){
   const code=document.createElement('code');code.textContent=p+' '+l
   const pre=document.createElement('pre')
   const [cmd,arg]=l.trim().split(/\s+/)
   if(cmd.toLowerCase()==='ls'&&out&&!out.includes('Nie znaleziono')){
     const dir=arg?Pole.path(p.slice('igor@northpole:~'.length,-1).replace(/^\//,''),arg):p.slice('igor@northpole:~'.length,-1).replace(/^\//,'')
     for(const name of out.split('  ')){
      const item=document.createElement('button')
      item.textContent=name;item.type='button'
      item.onclick=()=>{
        input.value=(name.endsWith('/')?'cd ':'cat ')+(dir===s.cwd?'':'/'+(dir?dir+'/':''))+name
        input.oninput();input.focus()
      }
      pre.append(item,'  ')
     }
   }else pre.textContent=out
   $('#history').append(code,pre)
  }
  $('#prompt').textContent=Pole.prompt(s)
  historyIndex=s.history.length
  bottom()
 }
 refresh()
 input.onkeydown=e=>{
  if(e.key==='Tab'&&!e.shiftKey){
    const value=Pole.complete(s,input.value)
    if(input.value!==value){e.preventDefault();input.value=value;input.oninput()}
    return
  }
  if(!['ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault();historyIndex=Math.max(0,Math.min(s.history.length,historyIndex+(e.key==='ArrowUp'?-1:1)))
  input.value=s.history[historyIndex]?.[1]||'';input.oninput()
 }
 $('form').onsubmit=e=>{
   e.preventDefault();audio()
   if(!input.value.trim())return
   const count=s.chat.length
   Pole.run(s,input.value,config.agentClues)
   input.value='';input.oninput();save();refresh();input.focus();tone(390,60)
   if(s.chat.length!==count){
     renderChrome()
     if(!still()&&s.phase==='telemetry')$('.tube').animate?.([
       {transform:'translateX(0)'},{transform:'translateX(2px)'},{transform:'translateX(-1px)'},{transform:'translateX(0)'}
     ],{duration:260})
   }
 }
}
function check(k,t){return '<label class="check"><input type="checkbox" data-setting="'+k+'" '+(s[k]?'checked':'')+'>'+t+'</label>'}
function panel(title,html){
 if(playing)stop()
 modal.innerHTML='<div class="row"><h2 id="modalTitle"></h2>'+tool('close','Zamknij','close')+'</div>'+html
 $('#modalTitle').textContent=title
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function help(){
 const list=Pole.topics(s)
 panel('Pomoc',list.length?list.map(([,name],i)=>btn('topic',name,'','data-index="'+i+'"')).join(''):'<p>Brak dostępnych tematów.</p>')
}
function topic(i,level){
 const data=Pole.topics(s)[i]
 if(!data)return
 const names=['Trop','Metoda','Rozwiązanie']
 const steps=names.slice(0,level).map((name,j)=>label(name)+'<p>'+data[j+2]+'</p>').join('')
 const more=level<3?btn('reveal','Odsłoń · '+names[level],'','data-index="'+i+'" data-level="'+(level+1)+'"'):''
 panel(data[1],steps+more+btn('help','Wszystkie tematy'))
}
document.addEventListener('change',e=>{
 const k=e.target.dataset.setting
 if(!['quiet','slow'].includes(k))return
 s[k]=e.target.checked;save();document.body.classList.toggle('quiet',s.quiet)
 if(playing){stop();listen(s.sound)}
 if(k==='quiet'&&still()&&s.view==='chat'&&waiting()){stop();deliver(true)}
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-a]')
 if(!b||b.disabled)return
 const a=b.dataset.a
 if(a==='sound'){
  s.sound=!s.sound;audio()
  if(!s.sound)silence()
  else if(playing){stop();listen(true)}
  else tone()
  save();renderChrome();$('[data-a=sound]').focus({preventScroll:true});return
 }
 if(a!=='visual')audio()
 if(Pole.views(s).includes(a)){
   if(s.view!==a){s.view=a;render()}
   return
 }
 switch(a){
  case 'connect':Pole.connect(s,config.playerName);render();break
  case 'skip':stop();deliver(true);break
  case 'minus':case 'plus':tune(s.freq+(a==='plus'?1:-1));tone(s.freq*4,50);break
  case 'play':case 'visual':listen(a==='play');break
  case 'repeat':stop();listen(s.sound);break
  case 'settings':panel('Ustawienia',check('quiet','Ogranicz animacje')+btn('erase','Wyzeruj zapis'));break
  case 'erase':panel('Usunąć zapis?','<p>Historia rozmowy i terminala zostanie usunięta.</p>'+btn('close','Anuluj')+btn('confirm','Usuń zapis'));break
  case 'confirm':
   s=Pole.fresh();draft=commandDraft='';modal.close()
   clearTimeout(toast);$('#notice').textContent='';render();landscape();break
  case 'close':modal.close();break
  case 'help':help();break
  case 'topic':case 'reveal':topic(+b.dataset.index,Number(b.dataset.level||0));break
 }
})
reduced.addEventListener?.('change',()=>{
 if(playing)stop()
 if(still()&&s.view==='chat'&&waiting()){stop();deliver(true)}
})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){silence();if(playing)stop()}
})
function viewportSize(){
 const vv=window.visualViewport
 if(!vv||vv.scale!==1)return
 document.documentElement.style.setProperty('--visible',vv.height+'px')
 if(document.activeElement===$('#cmd')&&$('#cmd')){
   const screen=$('.phosphor')
   screen.scrollTop=screen.scrollHeight
 }
 if($('#chatInput')===document.activeElement&&$('#thread'))scrollChat()
}
window.visualViewport?.addEventListener('resize',viewportSize)
window.addEventListener('pagehide',stop)
window.addEventListener('pageshow',e=>{if(e.persisted)render()})
viewportSize()
render()
