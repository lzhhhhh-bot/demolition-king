'use strict';
const $=id=>document.getElementById(id),icons={
left:'M8 5 3 10l5 5M3 10c6-5 18-4 18 3 0 4-6 6-12 5',right:'M16 5l5 5-5 5m5-5C15 5 3 6 3 13c0 4 6 6 12 5',map:'M2 5l7-3 7 3 6-3v17l-6 3-7-3-7 3zM9 2v17m7-14v17',cube:'M12 2 2 7.5v10L12 23l10-5.5v-10zM2 7.5 12 13l10-5.5M12 13v10',
on:'M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',off:'M3 9h4l6-5v16l-6-5H3zM17 10l5 5m0-5-5 5',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9c0-4 7-4 7 0 0 3-4 2-4 5m0 3v.3',reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
scan:'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M2 12q10-12 20 0-10 12-20 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
home:'M9 5H5v4m10-4h4v4M5 15v4h4m10-4v4h-4M12 9v6m-3-3h6',plus:'M4 12h16M12 4v16',minus:'M4 12h16',undo:'M9 5l-6 6 6 6M3 11h10q8 0 8 9',close:'M5 5l14 14M19 5 5 19'};
const drawings={
logo:'<path fill="#ffc124" d="M9 55 3 42 17 43 8 22 25 28 36 5 40 27 60 15 51 36 62 44 50 55Z"/><path d="M47 1 35 18m4-4-7 9" stroke-width="6"/><path fill="#445263" d="M29 16h10v11H29z"/><circle cx="31" cy="39" r="18" fill="#2c3b4a"/><path fill="#8b9aa4" d="M16 42Q16 24 34 24L19 45Z"/><path d="m36 46 6-5" stroke="#a5b1b5"/>',
tnt:'<g transform="rotate(29 32 32)"><path fill="#fc422b" d="M13 18h37v34q-2 10-11 5l-5-1q-4 5-10 0-9 5-11-3z"/><path d="M24 17v39m14-39v39M46 20v32" stroke="#80231f"/><path fill="#ffaf81" d="M13 17q4-7 12-2 6-6 13-1 11-4 12 4-5 6-11 1-8 6-14 0-10 5-12-2Z"/><path fill="#f1c587" d="M12 30h39v15H12z"/><path d="M32 16Q30-1 49 6" fill="none"/><text x="16" y="42" fill="#34231d" stroke="none" font-size="13" font-weight="1000">TNT</text><path fill="#ffdb35" d="M52 6 58 1l-1 6 6 3-7 1-2 5-2-6-5-1Z"/></g>',
cut:'<path fill="#f29922" d="m12 44 19-24 14 13-19 22-12-3-7 5-4-8z"/><circle cx="43" cy="22" r="17" fill="#c7d4d7"/><path d="m44 6 2 6m11 4-6 4m6 10-6-4M30 14l6 3" stroke="#879798"/><path fill="#ffb522" d="M23 29Q42 14 58 35L42 46Z"/><circle cx="42" cy="25" r="5" fill="#445565"/><path d="m25 40-6 8m12-4-5 6m-3-21L8 21" stroke-width="5"/>',
rig:'<rect x="4" y="42" width="42" height="15" rx="7" fill="#344353"/><path stroke="#9fabad" stroke-width="6" d="M13 50h23"/><path fill="#ffc129" d="M5 32h9V16h16l6 16h6v11H5Z"/><path fill="#7acef0" d="M19 21h9l3 11H19Z"/><path fill="#ffb322" d="M28 34 43 5l10 1 6 30-6 1-7-21-11 23z"/><path fill="#526678" d="M53 34h9v16l-19-6z"/>',
club:'<path fill="#cb753e" d="M7 50 36 15l10 8-31 35Q5 60 7 50Z"/><path fill="#405369" d="m21 15 9-12 32 24-11 15-33-23Z"/><path fill="#b7c7cd" d="m19 18 11-15 7 5-11 15Zm28 19 10-14 6 5-11 14Z"/><path stroke-width="5" d="m11 46 8 7"/>',
boom:'<path fill="#ffca22" d="m28 5 6 13 13-13-1 16 16-5-11 15 11 8-16 3 5 15-16-9-6 12-7-14-19 5 9-16-11-9 17-2-4-15 14 10z"/><path fill="white" d="m29 21 5 9 11-4-7 9 5 7-11-4-8 5 1-9-6-5 10 1z"/>',
coin:'<circle cx="32" cy="32" r="27" fill="#f6a22e"/><circle cx="32" cy="30" r="22" fill="#ffdb42"/><path stroke-width="5" d="m23 18 9 10 9-10m-18 12h18m-18 8h18m-9-9v16"/>'
};
function icon(k){return '<svg aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round" '+(drawings[k]?'viewBox="0 0 64 64" stroke="#17242e" stroke-width="3.2">'+drawings[k]:'viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.45"><path d="'+icons[k]+'"/>')+'</svg>'}
document.querySelectorAll('[data-i]').forEach(a=>a.innerHTML=icon(a.dataset.i));
let muted=false,audioCtx,noise,toastTimer;
function wake(){
 if(muted||!window.AudioContext)return;
 audioCtx??=new AudioContext();if(audioCtx.state==='suspended')audioCtx.resume();
 if(!noise){noise=audioCtx.createBuffer(1,audioCtx.sampleRate*2,audioCtx.sampleRate);let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
}
function sound(a,b,t=.12,v=.08,kind='triangle',wait=0){
 const c=audioCtx;if(!c||muted)return;
 let n=kind==='noise'?c.createBufferSource():c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain(),now=c.currentTime+wait;
 if(kind==='noise'){n.buffer=noise;n.connect(f).connect(g)}else{n.type=kind;n.connect(g)}
 let freq=kind==='noise'?f.frequency:n.frequency;freq.setValueAtTime(a,now);freq.exponentialRampToValueAtTime(b,now+t);
 g.connect(c.destination);g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(v,now+.008);g.gain.exponentialRampToValueAtTime(.0001,now+t);n.start(now);n.stop(now+t+.01)
}
function boom(vol=1){sound(153,22,1.4,.52*vol,'sine');sound(3400,70,1.75,.72*vol,'noise');sound(9700,260,.18,.45*vol,'noise')}
function toast(s,time=2200){clearTimeout(toastTimer);$('toast').textContent=s;$('toast').style.opacity=1;toastTimer=setTimeout(()=>$('toast').style.opacity=0,time)}
document.addEventListener('pointerdown',e=>{wake();if(e.target.closest('button'))sound(480,260,.068,.08)},true);
$('sound').innerHTML=icon('on');$('sound').onclick=()=>{muted=!muted;$('sound').innerHTML=icon(muted?'off':'on');if(!muted)wake();if(audioCtx)muted?audioCtx.suspend():audioCtx.resume()};
function close(){ $('overlay').hidden=true }
function panel(title,html,actions=[],dismiss=true){
 $('overlay').hidden=false;
 $('card').innerHTML='<div class="stripe"></div><div class="headline"><h2>'+title+'</h2>'+(dismiss?'<button id="dismiss" aria-label="关闭">'+icon('close')+'</button>':'')+'</div>'+html+'<div class="buttons"></div>';
 if(dismiss)$('dismiss').onclick=close;
 for(const [s,cb] of actions){let b=document.createElement('button');b.innerText=s;b.onclick=()=>{close();cb()};$('card').lastChild.append(b)}
 $('card').lastChild.lastChild?.classList.add('yellow');$('card').scrollTop=0
}
