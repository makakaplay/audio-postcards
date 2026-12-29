'use strict';
const audio=document.querySelector('#audio'), play=document.querySelector('#play'), status=document.querySelector('#status'), hint=document.querySelector('#hint'), title=document.querySelector('#title');
const titles=['Когда скучаешь','Когда грустно','Когда сомневаешься в себе','Когда не можешь уснуть','Когда хочется вспомнить нас','Когда думаешь о будущем'];
for(let i=0;i<27;i++){const b=document.createElement('i');b.style.setProperty('--h',(7+Math.round(27*Math.abs(Math.sin(i*1.67)*Math.cos(i*.32))))+'px');b.style.setProperty('--n',i);document.querySelector('.bars').append(b)}
async function start(){
 const m=location.hash.match(/^#([1-6])\.([A-Za-z0-9_-]{22})$/); if(!m){status.textContent='Открой эту страницу камерой, наведённой на QR-код карточки.';return}
 const i=Number(m[1]);title.textContent=titles[i-1];
 try {
  const b64=m[2].replace(/-/g,'+').replace(/_/g,'/');const raw=Uint8Array.from(atob(b64+'=='),c=>c.charCodeAt(0));
  const key=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['decrypt']);
  const response=await fetch(i+'.bin',{cache:'force-cache',referrerPolicy:'no-referrer'}); if(!response.ok)throw Error('fetch');
  const data=new Uint8Array(await response.arrayBuffer());const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12));
  audio.src=URL.createObjectURL(new Blob([plain],{type:'audio/mp4'}));audio.hidden=false;status.textContent='Голосовое готово';play.hidden=false;hint.hidden=false;
  play.onclick=()=>audio.play().catch(()=>{status.textContent='Нажми кнопку воспроизведения в плеере.'});
  audio.addEventListener('play',()=>{document.body.classList.add('playing');play.hidden=true;hint.hidden=true;status.textContent='Слушай…'});
  audio.addEventListener('pause',()=>{document.body.classList.remove('playing');play.hidden=false;status.textContent='Голосовое готово'});
  audio.addEventListener('ended',()=>{document.body.classList.remove('playing');status.textContent='Можно послушать ещё раз';play.hidden=false});
  await audio.play().catch(()=>{});
 }catch(e){status.textContent='Не удалось открыть запись. Проверь интернет и отсканируй QR ещё раз.';}
}
start();
