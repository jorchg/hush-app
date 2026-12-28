(()=>{
const $=sel=>document.querySelector(sel);
const audio=$('audio'), seek=$('.wave input'), play=$('.play'), answer=$('.replay');
const clock=t=>'0:'+String(t).padStart(2,'0');
let excerpt=false;
// Cache this short demo locally so the player can seek even without HTTP range support.
// Native playback and the download link still use the original file if this is unavailable.
if(location.protocol==='https:' || location.protocol==='http:'){
 fetch(audio.src).then(response=>{
   if(!response.ok)throw new Error('Sample unavailable');
   return response.blob()
 }).then(blob=>{
   if(audio.paused && audio.currentTime===0 && !excerpt){
     audio.src=URL.createObjectURL(blob);
     audio.preload='metadata';
   }
 }).catch(()=>{audio.preload='metadata'})
}else audio.preload='metadata';

function sync(){
 const duration=Number.isFinite(audio.duration) && audio.duration>0 ? audio.duration : 22.575,t=audio.currentTime;
 seek.max=duration;seek.value=t;
 seek.setAttribute('aria-valuetext',Math.round(t)+' seconds of '+Math.round(duration));
 $('#current').textContent=clock(audio.ended?Math.round(duration):Math.floor(t));
 $('#total').textContent=clock(Math.round(duration));
 $('.elapsed').style.clipPath='inset(0 '+(100-100*t/duration)+'% 0 0)';
 if(excerpt && t>=8.22){excerpt=false;audio.pause()}
}
function state(){
 play.classList.toggle('running',!audio.paused);
 play.setAttribute('aria-label',audio.paused?'Play interview':'Pause interview');
 sync()
}
function run(){
 $('#help').hidden=true;
 audio.play().catch(()=>{$('#help').hidden=false;state()})
}
play.onclick=()=>{excerpt=false;if(audio.paused)run();else audio.pause()};
answer.onclick=()=>{excerpt=true;audio.currentTime=3.96;run()};
seek.oninput=()=>{excerpt=false;audio.currentTime=Number(seek.value);sync()};
for(const evt of ['timeupdate','loadedmetadata','seeked'])audio.addEventListener(evt,sync);
for(const evt of ['play','pause','ended'])audio.addEventListener(evt,state);
audio.addEventListener('error',()=>$('#help').hidden=false);
const input=$('#term'),words=$('#words'),source=words.textContent;
function highlight(){
 const term=input.value.trim().toLowerCase(),text=source.toLowerCase();
 let at=0,hit,n=0;
 words.replaceChildren();
 while(term && (hit=text.indexOf(term,at))!==-1){
   const mark=document.createElement('mark');
   mark.textContent=source.slice(hit,hit+term.length);
   words.append(source.slice(at,hit),mark);
   at=hit+term.length;n++
 }
 words.append(source.slice(at));
 $('#count').textContent=term?(n===1?'1 match':n+' matches'):''
}
input.oninput=highlight;highlight();state();
$('.find').hidden=false;$('.track').hidden=false;answer.hidden=false;audio.hidden=true;
const faqs=[...document.querySelectorAll('details')];
function fitFAQ(){
 const faq=$('.faq');faq.classList.add('interactive');
 if(!matchMedia('(min-width:851px)').matches) {faq.style.minHeight='';return}
 const answer=faq.querySelector('details[open] p');
 if(answer)faq.style.minHeight=Math.ceil(answer.getBoundingClientRect().height+8)+'px';
}
window.addEventListener('resize',fitFAQ);fitFAQ();
for(const detail of faqs){
 detail.addEventListener('toggle',fitFAQ);
 const summary=detail.querySelector('summary');
 summary.addEventListener('click',e=>{
   if(matchMedia('(min-width:851px)').matches && detail.open)e.preventDefault();
   for(const other of faqs)if(other!==detail)other.open=false
 });
}
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting){e.target.classList.add('in-view');io.unobserve(e.target)}
 },{threshold:.12});
 document.querySelectorAll('.guide-lead>*,.steps .controls,.steps h3,.steps p,.questions h2,summary,footer').forEach(el=>io.observe(el))
}
})();
