// Extra tools. Loaded after the main app script and shares its globals.
const ICONS={plus:'M12 5v14M5 12h14',live:'M12 10a2 2 0 100 4 2 2 0 000-4zM7 7a7 7 0 000 10M17 7a7 7 0 010 10',menu:'M4 6h16M4 12h16M4 18h16',team:'M9 11a3 3 0 100-6 3 3 0 000 6zM3 20a6 6 0 0112 0M17 11a3 3 0 100-6M17 14a6 6 0 014 6',coin:'M12 3a9 9 0 100 18 9 9 0 000-18zM9 9h6M12 9v7',rules:'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3',voice:'M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 010 6',target:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8a4 4 0 100 8 4 4 0 000-8z',user:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',cup:'M7 4h10v5a5 5 0 01-10 0zM7 6H4a3 3 0 003 4M17 6h3a3 3 0 01-3 4M12 14v4M8 20h8',medal:'M12 9a6 6 0 100 12 6 6 0 000-12zM8 3l2 6M16 3l-2 6',compare:'M7 7h13l-3-3M17 17H4l3 3',calendar:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',link:'M10 14a4 4 0 006 0l3-3a4 4 0 00-6-6l-1 1M14 10a4 4 0 00-6 0l-3 3a4 4 0 006 6l1-1',bracket:'M4 5h5v6H4M4 13h5v6H4M9 8h5v8H9M14 12h6',money:'M3 7h18v10H3zM12 10a2 2 0 100 4 2 2 0 000-4z',hand:'M8 12V5a2 2 0 014 0v6M12 11V4a2 2 0 014 0v9M16 13V8a2 2 0 014 0v6a7 7 0 01-13 3l-3-5a2 2 0 013-2l1 2',bell:'M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4',photo:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.1',moon:'M20 14A8 8 0 0110 4a8 8 0 1010 10z',sun:'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.500 17.500L19 19M5 19l1.500-1.500M17.500 6.500L19 5'};
const TINTS={team:'#2563eb',coin:'#b7791f',rules:'#6d28d9',voice:'#0f766e',target:'#be123c',user:'#2563eb',cup:'#b7791f',medal:'#c2410c',compare:'#0f766e',calendar:'#6d28d9',link:'#2563eb',bracket:'#be123c',money:'#15803d',hand:'#c2410c',bell:'#b7791f',photo:'#0f766e',moon:'#4338ca',sun:'#b7791f'};
function ic(name,size=20){return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[name]}"/></svg>`;}
function setTile(b,icon,label){b.innerHTML=`<span style="color:${TINTS[icon]||'inherit'}">${ic(icon,22)}</span><span>${esc(label)}</span>`;}
const RULES_DEFAULT={lastMan:false,oneTip:false,wideRun:true};
let gully={...RULES_DEFAULT,...read('gcm_gully_rules',{})};
let voiceOn=read('gcm_voice',false), darkOn=read('gcm_dark',false);
let photos=read('gcm_photos',{}), expenses=read('gcm_expenses',[]);
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{toast('Phone storage is full');}};
const native=name=>window.Capacitor?.isNativePlatform?.()?window.Capacitor.Plugins?.[name]:null;

document.head.insertAdjacentHTML('beforeend',`<style>
html.dark{filter:invert(1) hue-rotate(180deg);background:#fff}
html.dark img,html.dark canvas{filter:invert(1) hue-rotate(180deg)}
.tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:12px}.tabs button{padding:10px 4px;font-size:13px}
.pane{display:none;grid-template-columns:1fr 1fr;gap:8px}.pane.on{display:grid}
.pane>button{margin:0!important;width:100%;padding:12px 6px;font-size:13px}.pane>.card{grid-column:span 2;margin:0}
#home{padding-bottom:0}#home header,.app>header{padding-top:4px;padding-bottom:10px}
.app{padding-top:calc(10px + var(--safe-top));padding-bottom:12px;min-height:0}
#home .hero{padding:14px;margin:0 0 8px}#home .hero h1{font-size:22px;margin:6px 0}#home .hero p{font-size:13px}
#home .account-card{margin:0 0 8px;padding:10px}#home .account-card button{padding:9px 12px}
#home .card{margin:6px 0;padding:11px}#home #bannerImage{max-height:110px;object-fit:cover}
table.tbl{width:100%;border-collapse:collapse;text-align:center;font-size:13px}table.tbl td,table.tbl th{padding:6px 2px}
</style>`);

// ---------- layout: keep home short, everything else lives in the menu ----------
$('settings').innerHTML=`<button class="outline" onclick="show('home')">← Back</button><h1>Menu</h1>
<div class="tabs">${['Match','Stats','Friends','Settings'].map((t,i)=>`<button class="secondary" data-tab="${i}">${t}</button>`).join('')}</div>
<div class="pane"></div><div class="pane"></div><div class="pane"></div><div class="pane"></div>`;
const panes=[...document.querySelectorAll('#settings .pane')];
function openTab(i){
 panes.forEach((p,j)=>p.classList.toggle('on',i===j));
 document.querySelectorAll('#settings [data-tab]').forEach((b,j)=>b.className=i===j?'primary':'secondary');
}
document.querySelectorAll('#settings [data-tab]').forEach(b=>b.onclick=()=>openTab(+b.dataset.tab));
function item(pane,label,fn){
 const b=document.createElement('button');b.className='secondary';b.textContent=label;b.onclick=fn;panes[pane].appendChild(b);return b;
}
const moveTo=(pane,el)=>{if(el)panes[pane].appendChild(el);};
const menuButton=document.querySelector(`#home button[onclick="show('settings')"]`);
menuButton.innerHTML=ic('menu')+'Menu & Settings';
const backupBtn=document.querySelector('button[onclick="openBackupModal()"]'),targetBtn=document.querySelector(`#home button[onclick="show('targetCalculator')"]`),supportBtn=document.querySelector(`#home button[onclick="show('appSupport')"]`);
const oldRows=new Set([backupBtn,targetBtn,supportBtn].map(x=>x?.parentElement));
menuButton.style.width='100%';menuButton.style.marginTop='8px';
$('home').appendChild(menuButton);

document.body.insertAdjacentHTML('beforeend','<input type="file" id="photoInput" accept="image/*" style="display:none">');
$('page').insertAdjacentHTML('afterend','<section id="tool" class="screen"><button class="outline" onclick="show(\'settings\')">← Back</button><h1 id="toolTitle"></h1><div id="toolBody"></div></section>');
function tool(title,html){
 $('toolTitle').textContent=title;$('toolBody').innerHTML=html;
 if(document.querySelector('.screen.active')?.id!=='tool')show('tool');
}
const playerOptions=sel=>db.players.map(p=>`<option ${p===sel?'selected':''}>${esc(p)}</option>`).join('');
const card=html=>`<div class="card">${html}</div>`;

// ---------- sharing ----------
async function shareImage(dataUrl,text){
 const fs=native('Filesystem'),share=native('Share');
 try{
  if(fs&&share){
   const {uri}=await fs.writeFile({path:`gully-${Date.now()}.png`,data:dataUrl.split(',')[1],directory:'CACHE'});
   return await share.share({title:'Gully Cricket',text,files:[uri]});
  }
  const file=dataUrlToFile(dataUrl,'gully.png');
  if(navigator.canShare?.({files:[file]}))return await navigator.share({files:[file],text});
  const a=document.createElement('a');a.href=dataUrl;a.download='gully.png';a.click();
 }catch(e){console.warn('Share:',e);}
}
const webShareScorecard=shareScorecardImage;
window.shareScorecardImage=window.downloadScorecardImage=async function(){
 if(!native('Share'))return webShareScorecard();
 if(!latestPosterDataUrl&&latestFinalMatch)latestPosterDataUrl=generateScorecardPosterDataUrl(latestFinalMatch);
 if(latestPosterDataUrl)shareImage(latestPosterDataUrl,latestSummaryText);
};
function drawCard(title,name,lines,photo){
 const c=document.createElement('canvas');c.width=900;c.height=1100;const x=c.getContext('2d');
 x.fillStyle='#111';x.fillRect(0,0,900,1100);x.fillStyle='#fff';x.fillRect(40,40,820,1020);
 x.textAlign='center';x.fillStyle='#111';x.font='bold 34px Arial';x.fillText("GULLY CRICKET MASHINA'S",450,120);
 x.font='30px Arial';x.fillStyle='#777';x.fillText(title,450,175);
 const finish=()=>{x.fillStyle='#111';x.font='bold 64px Arial';x.fillText(name,450,560,780);x.font='36px Arial';lines.forEach((l,i)=>x.fillText(l,450,650+i*62,780));return c.toDataURL('image/png');};
 return new Promise(done=>{
  if(!photo){x.font='bold 180px Arial';x.fillText(name.slice(0,1).toUpperCase(),450,410);return done(finish());}
  const im=new Image();im.onload=()=>{x.save();x.beginPath();x.arc(450,345,140,0,7);x.clip();x.drawImage(im,310,205,280,280);x.restore();done(finish());};
  im.onerror=()=>done(finish());im.src=photo;
 });
}
async function previewCard(promise,text){
 const url=await promise;
 openModal(`<img src="${url}" style="width:100%;border-radius:12px"><div class="actions"><button class="secondary" onclick="closeModal()">Close</button><button class="primary" id="shareCard">Share</button></div>`);
 $('shareCard').onclick=()=>shareImage(url,text);
}
const careerOf=name=>getCareerStats().find(s=>s.name===name)||{name,matches:0,runs:0,wickets:0,highScore:0,sixes:0,fours:0,fifties:0,thirties:0,potm:0,wins:0,ballsFaced:0};
const needPlayers=()=>{if(db.players.length)return false;toast('Add players first');return true;};

// ---------- 1 team maker ----------
function teamMaker(){
 if(needPlayers())return;
 tool('Team Maker',card(`<p class="muted">Select who is playing today.</p>${db.players.map(p=>`<label class="player"><span>${esc(p)}</span><input type="checkbox" value="${esc(p)}" checked></label>`).join('')}<button class="primary" id="mkTeams" style="width:100%;margin-top:10px">Make teams</button>`)+'<div id="teamsOut"></div>');
 $('mkTeams').onclick=()=>{
  const chosen=[...$('toolBody').querySelectorAll('input:checked')].map(i=>i.value);
  if(chosen.length<4)return toast('Select at least 4 players');
  const rating=n=>{const s=careerOf(n);return s.matches?(s.runs+s.wickets*20)/s.matches:0;};
  const ranked=chosen.map(n=>({n,r:rating(n)+Math.random()*8})).sort((a,b)=>b.r-a.r);
  const a=[],b=[];
  ranked.forEach((p,i)=>((i%4===0||i%4===3)?a:b).push(p.n));
  $('teamsOut').innerHTML=card(`<h3>Team A (${a.length})</h3><p>${a.map(esc).join(', ')}</p><h3>Team B (${b.length})</h3><p>${b.map(esc).join(', ')}</p><button class="primary" id="playTeams" style="width:100%">Play with these teams</button>`);
  $('playTeams').onclick=()=>{draft={aName:'Team A',bName:'Team B',a,b,overs:10};step=0;renderStep();show('setup');};
 };
}
// ---------- 2 toss ----------
function toss(){
 tool('Toss Coin',card('<div class="toss-stage"><div id="coin3d"><div class="face">HEADS</div><div class="face tail">TAILS</div></div><div id="coinShadow"></div></div><div id="tossResult">Tap Flip</div><button class="primary" id="flip" style="width:100%">Flip</button>'));
 let angle=0;
 $('flip').onclick=()=>{
  const coin=$('coin3d'),shadow=$('coinShadow'),result=$('tossResult'),button=$('flip');
  const heads=crypto.getRandomValues(new Uint8Array(1))[0]<128;
  button.disabled=true;result.className='';result.textContent='In the air...';
  const end=Math.ceil(angle/360)*360+360*12+(heads?0:180),ms=4500;
  const spin=coin.animate([
   {transform:`translateY(0) rotateX(${angle}deg) scale(1)`,easing:'cubic-bezier(.2,.6,.4,1)'},
   {transform:`translateY(-120px) rotateX(${angle+(end-angle)*.5}deg) scale(1.3)`,offset:.38,easing:'cubic-bezier(.6,0,.8,.4)'},
   {transform:`translateY(0) rotateX(${end-200}deg) scale(1)`,offset:.74,easing:'ease-out'},
   {transform:`translateY(-24px) rotateX(${end-70}deg) scale(1.05)`,offset:.84,easing:'ease-in'},
   {transform:`translateY(0) rotateX(${end}deg) scale(1)`}],{duration:ms,fill:'forwards'});
  shadow.animate([{transform:'scale(1)',opacity:.3},{transform:'scale(.45)',opacity:.1,offset:.38},{transform:'scale(1)',opacity:.3,offset:.74},{transform:'scale(.85)',opacity:.22,offset:.84},{transform:'scale(1)',opacity:.3}],{duration:ms});
  spin.onfinish=()=>{angle=end;coin.style.transform=`rotateX(${end}deg)`;spin.cancel();result.textContent=heads?'HEADS':'TAILS';result.className='show';button.disabled=false;navigator.vibrate?.(60);if(voiceOn)say(heads?'Heads':'Tails');};
 };
}
// ---------- 3 gully rules ----------
function gullyRules(){
 const row=(k,label)=>`<label class="player"><span>${label}</span><input type="checkbox" data-rule="${k}" ${gully[k]?'checked':''}></label>`;
 tool('Gully Rules',card(row('lastMan','Last man can bat alone')+row('wideRun','Wide gives 1 run')+row('oneTip','One tip one hand (reminder)')+'<p class="muted">Applies from the next new match.</p>'));
 $('toolBody').querySelectorAll('[data-rule]').forEach(i=>i.onchange=()=>{gully[i.dataset.rule]=i.checked;store('gcm_gully_rules',gully);});
}
const baseStart=startMatch;
window.startMatch=function(){baseStart();match.rules={...gully};saveActiveMatch();if(gully.oneTip)toast('Rule: one tip one hand is OUT');};
const baseWide=applyWide;
window.applyWide=function(){
 if(!match||match.rules?.wideRun!==false)return baseWide();
 snapshot();pushBallChip('WD','ext');toast('Wide (no run)');afterBall(false,true);
};
// ---------- 4 voice score ----------
function say(text){
 const tts=native('TextToSpeech');
 if(tts)tts.speak({text,lang:'en-US'}).catch(e=>console.warn('Voice:',e));
 else if(window.speechSynthesis)speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}
const baseAfterBall=afterBall;
window.afterBall=function(...args){
 if(voiceOn&&match)say(`${match.runs} for ${match.wickets}`);
 return baseAfterBall(...args);
};
// ---------- 5 photo and profile card ----------
function profile(selected){
 if(needPlayers())return;
 const name=typeof selected==='string'?selected:db.players[0],s=careerOf(name);
 tool('Profile Card',card(`<div class="field"><label>PLAYER</label><select id="pp">${playerOptions(name)}</select></div>${photos[name]?`<img src="${photos[name]}" style="width:110px;height:110px;border-radius:50%;display:block;margin:auto">`:''}<p class="muted">${s.matches} matches · ${s.runs} runs · ${s.wickets} wickets</p><div class="actions"><button class="secondary" id="addPhoto">Choose photo</button><button class="primary" id="mkCard">Make card</button></div>`));
 $('pp').onchange=e=>profile(e.target.value);
 $('addPhoto').onclick=()=>{$('photoInput').onchange=e=>{
  const f=e.target.files[0];if(!f)return;
  const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=280;const m=Math.min(im.width,im.height);c.getContext('2d').drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,280,280);photos[name]=c.toDataURL('image/jpeg',.82);store('gcm_photos',photos);URL.revokeObjectURL(im.src);profile(name);};
  im.src=URL.createObjectURL(f);e.target.value='';
 };$('photoInput').click();};
 $('mkCard').onclick=()=>previewCard(drawCard('PLAYER PROFILE',name,[`Matches: ${s.matches}`,`Runs: ${s.runs}   Best: ${s.highScore}`,`Wickets: ${s.wickets}`,`Fours: ${s.fours}   Sixes: ${s.sixes}`,`Player of the Match: ${s.potm}`],photos[name]),`${name} - Gully Cricket`);
}
// ---------- 6 awards poster ----------
function awards(){
 const m=db.history[0],p=m?.playerOfMatch;
 if(!p)return toast('Finish a match first');
 previewCard(drawCard('MAN OF THE MATCH',p.name,[`${p.runs} runs · ${p.wickets} wickets`,m.winner,`${m.teams.a.name} vs ${m.teams.b.name}`],photos[p.name]),`Man of the Match: ${p.name}`);
}
// ---------- 7 badges ----------
const BADGES=[['Fifty',s=>s.fifties>0],['Six King',s=>s.sixes>=10],['Century Club (100+ runs)',s=>s.runs>=100],['Wicket Taker (10+)',s=>s.wickets>=10],['Match Winner (3+ awards)',s=>s.potm>=3],['Regular (10 matches)',s=>s.matches>=10]];
function badges(){
 const rows=getCareerStats().map(s=>[s.name,BADGES.filter(b=>b[1](s)).map(b=>b[0])]).filter(r=>r[1].length);
 tool('Badges',rows.length?rows.map(([n,b])=>card(`<b>${esc(n)}</b><p class="muted">${b.join('<br>')}</p>`)).join(''):card('No badges yet. Play some matches.'));
}
// ---------- 8 compare ----------
function compare(a,b){
 if(db.players.length<2)return toast('Add at least 2 players');
 a=typeof a==='string'?a:db.players[0];b=b||db.players[1];
 const x=careerOf(a),y=careerOf(b);
 const sr=s=>s.ballsFaced?Math.round(s.runs*100/s.ballsFaced):0;
 const rows=[['Matches','matches'],['Wins','wins'],['Runs','runs'],['Best','highScore'],['Fours','fours'],['Sixes','sixes'],['Wickets','wickets'],['Awards','potm']].map(([l,k])=>[l,x[k],y[k]]).concat([['Strike rate',sr(x),sr(y)]]);
 tool('Compare',card(`<div class="row"><select id="c1">${playerOptions(a)}</select><select id="c2">${playerOptions(b)}</select></div><table class="tbl">${rows.map(r=>`<tr><td>${r[1]>r[2]?'<b>'+r[1]+'</b>':r[1]}</td><td class="muted">${r[0]}</td><td>${r[2]>r[1]?'<b>'+r[2]+'</b>':r[2]}</td></tr>`).join('')}</table>`));
 $('c1').onchange=()=>compare($('c1').value,$('c2').value);$('c2').onchange=$('c1').onchange;
}
// ---------- 9 weekly / monthly best ----------
function best(days=7){
 days=typeof days==='number'?days:7;
 const all=db.history,since=Date.now()-days*864e5;
 db.history=all.filter(m=>m.ts>=since);
 const stats=getCareerStats().filter(s=>s.matches);db.history=all;
 const top=(k,label)=>[...stats].sort((a,b)=>b[k]-a[k]).slice(0,3).map((s,i)=>`<div class="batrow"><span>${i+1}. ${esc(s.name)}</span><b>${s[k]} ${label}</b></div>`).join('')||'<p class="muted">No matches in this period</p>';
 tool('Best Players',`<div class="actions"><button class="${days===7?'primary':'secondary'}" id="wk">This week</button><button class="${days===30?'primary':'secondary'}" id="mo">This month</button></div>`+card('<h3>Batting</h3>'+top('runs','runs'))+card('<h3>Bowling</h3>'+top('wickets','wkts'))+'<p class="muted">Counts matches finished after this update.</p>');
 $('wk').onclick=()=>best(7);$('mo').onclick=()=>best(30);
}
const baseFinalize=finalizeMatch;
window.finalizeMatch=function(){
 const before=db.history.length,rules=match?.rules;
 baseFinalize();
 if(db.history.length>before){db.history[0].ts=Date.now();db.history[0].lastMan=!!rules?.lastMan;saveDB();}
};
// ---------- 10 / 11 / 12 tournament: run rate, linking, knockout ----------
function netRunRates(matches){
 const t={},row=n=>t[n]||={rf:0,bf:0,ra:0,ba:0};
 matches.forEach(m=>{
  if(!m.sa||!m.sb)return;
  const a=row(m.a),b=row(m.b);
  a.rf+=m.sa.r;a.bf+=m.sa.b;a.ra+=m.sb.r;a.ba+=m.sb.b;
  b.rf+=m.sb.r;b.bf+=m.sb.b;b.ra+=m.sa.r;b.ba+=m.sa.b;
 });
 return Object.fromEntries(Object.entries(t).map(([n,x])=>[n,(x.bf?x.rf*6/x.bf:0)-(x.ba?x.ra*6/x.ba:0)]));
}
const tourList=()=>Object.values(appUi.tournament?.matches||{});
window.pointsTable=(function(base){return matches=>{
 const league=matches.filter(m=>!m.stage),nrr=netRunRates(league);
 return base(league).map(r=>({...r,nrr:nrr[r.name]||0})).sort((a,b)=>b.pts-a.pts||b.nrr-a.nrr);
};})(pointsTable);
const baseTournament=renderTournament;
window.renderTournament=function(){
 baseTournament();
 const list=tourList(),rows=pointsTable(list);
 $('tourTable').innerHTML=`<table class="tbl"><tr><th>Team</th><th>P</th><th>W</th><th>L</th><th>T</th><th>Pts</th><th>NRR</th></tr>${rows.map(r=>`<tr><td>${esc(r.name)}</td><td>${r.p}</td><td>${r.w}</td><td>${r.l}</td><td>${r.t}</td><td><b>${r.pts}</b></td><td>${r.nrr.toFixed(2)}</td></tr>`).join('')}</table>`;
 const ko=list.filter(m=>m.stage);
 if(ko.length)$('tourTable').innerHTML+='<h3>Knockout</h3>'+ko.map(m=>`<div class="batrow"><span>${esc(m.stage)}: ${esc(m.a)} vs ${esc(m.b)}</span><b>${m.result==='a'?esc(m.a):m.result==='b'?esc(m.b):'—'}</b></div>`).join('');
};
async function knockout(){
 const list=tourList(),ko=list.filter(m=>m.stage),rows=pointsTable(list);
 const add=(id,a,b,stage)=>adminWrite('tournament/matches/'+id,{a,b,stage,date:stage,result:''},stage+' added');
 if(!ko.length){
  if(rows.length<4)return toast('Need 4 teams in the points table');
  await add('k1',rows[0].name,rows[3].name,'Semi-final 1');return add('k2',rows[1].name,rows[2].name,'Semi-final 2');
 }
 const semis=ko.filter(m=>m.stage.startsWith('Semi'));
 if(ko.some(m=>m.stage==='Final'))return toast('Final already added');
 if(semis.length<2||semis.some(m=>m.result!=='a'&&m.result!=='b'))return toast('Set both semi-final winners first');
 add('k3',semis[0][semis[0].result],semis[1][semis[1].result],'Final');
}
function linkResult(){
 if(!isAdmin())return toast('Admin account only');
 const m=db.history[0];
 if(!m||m.innings.length<2)return toast('Finish a full match first');
 const names=[m.teams.a.name,m.teams.b.name].map(x=>x.toLowerCase());
 const hit=Object.entries(appUi.tournament?.matches||{}).find(([,t])=>!t.result&&names.includes(t.a.toLowerCase())&&names.includes(t.b.toLowerCase()));
 if(!hit)return toast('No upcoming tournament match with these team names');
 const [id,t]=hit;
 const score=team=>{const key=m.teams.a.name.toLowerCase()===team.toLowerCase()?'a':'b',inn=m.innings.find(i=>i.team===key);const allOut=inn.wickets>=m.teams[key].players.length-(m.lastMan?0:1);return {r:inn.runs,b:allOut?m.overs*6:inn.balls};};
 const sa=score(t.a),sb=score(t.b),result=sa.r===sb.r?'tie':sa.r>sb.r?'a':'b';
 openModal(`<h3>Add result?</h3><p>${esc(t.a)} ${sa.r} · ${esc(t.b)} ${sb.r}</p><div class="actions"><button class="secondary" onclick="closeModal()">Cancel</button><button class="primary" id="okLink">Save</button></div>`);
 $('okLink').onclick=()=>{closeModal();adminWrite('tournament/matches/'+id,{...t,sa,sb,result},'Points table updated');};
}
// ---------- 13 expenses ----------
const shareOf=e=>e.people?.length?Math.ceil(e.amount/e.people.length):0;
function moneyBoard(){
 const board={},row=n=>board[n]||={name:n,spent:0,due:0,missed:0};
 expenses.forEach(e=>{
  if(!e.people?.length)return;
  row(e.who).spent+=e.amount;
  e.people.forEach(n=>{const r=row(n);if(n!==e.who&&!e.paid?.[n]){r.due+=shareOf(e);r.missed++;}});
 });
 return Object.values(board);
}
const saveMoney=()=>{store('gcm_expenses',expenses);};
async function shareText(text){
 try{
  const share=native('Share');
  if(share)return await share.share({text});
  if(navigator.share)return await navigator.share({text});
  await navigator.clipboard.writeText(text);toast('Copied');
 }catch(e){console.warn('Share:',e);}
}
function kharcha(){
 const board=moneyBoard(),total=expenses.reduce((s,e)=>s+e.amount,0),debtors=board.filter(r=>r.due>0).sort((a,b)=>b.due-a.due);
 const next=[...board].sort((a,b)=>a.spent-b.spent||b.due-a.due)[0];
 const last=[...expenses].reverse().find(e=>e.people?.length);
 const lastUnpaid=last?last.people.filter(n=>n!==last.who&&!last.paid?.[n]):[];
 const names=[...new Set([...db.players,...board.map(r=>r.name)])];
 const summary=card(`<div class="money-top"><div><small>Total kharcha</small><b>Rs ${total}</b></div><div><small>Baqaya</small><b>Rs ${debtors.reduce((s,r)=>s+r.due,0)}</b></div></div>`
  +(last?`<p><b>Pichli baar (${esc(last.what)}) nahi diye:</b> ${lastUnpaid.map(esc).join(', ')||'Sab ne de diye'}</p>`:'')
  +(next?`<p><b>Agli baari:</b> ${esc(next.name)} (ab tak Rs ${next.spent} kharch kiye)</p>`:''))
  +(board.length?card('<h3>Hisaab</h3>'+[...board].sort((a,b)=>b.due-a.due).map(r=>`<div class="batrow"><span>${esc(r.name)}<br><small class="muted">kharch kiya Rs ${r.spent}</small></span><b style="color:${r.due?'#b91c1c':'#15803d'}">${r.due?`dene hain Rs ${r.due} (${r.missed} baar)`:'clear'}</b></div>`).join('')+(debtors.length?'<button class="primary" id="exRemind" style="width:100%;margin-top:10px">WhatsApp par yaad dilayein</button>':'')):'');
 const form=card(`<h3>Naya kharcha</h3><input id="exWhat" placeholder="Ball, tape, ground..." maxlength="40"><input id="exAmt" type="number" inputmode="numeric" placeholder="Amount (Rs)"><div class="field"><label>KIS NE KHARCH KIYA</label><input id="exWho" list="exNames" maxlength="30"><datalist id="exNames">${names.map(n=>`<option value="${esc(n)}">`).join('')}</datalist></div><div class="field"><label>KIN MEIN BATEGA</label><div class="chips">${names.map(n=>`<label><input type="checkbox" value="${esc(n)}">${esc(n)}</label>`).join('')||'<span class="muted">Pehle Manage Players mein naam daalein</span>'}</div></div><button class="primary" id="exAdd" style="width:100%">Add</button>`);
 const history=[...expenses.entries()].reverse().map(([i,e])=>card(`<b>${esc(e.what)} - Rs ${e.amount}</b><p class="muted">${esc(e.date||'')} - ${esc(e.who)} ne kharch kiya${e.people?.length?` - har ek Rs ${shareOf(e)}`:''}</p><div class="chips">${(e.people||[]).filter(n=>n!==e.who).map(n=>`<button class="${e.paid?.[n]?'primary':'outline'}" data-pay="${i}" data-name="${esc(n)}">${esc(n)}: ${e.paid?.[n]?'de diya':'nahi diya'}</button>`).join('')}</div><button class="outline" data-del="${i}" style="margin-top:8px">Delete</button>`)).join('');
 tool('Kharcha',summary+form+history);
 $('exAdd').onclick=()=>{
  const what=$('exWhat').value.trim(),amount=Number($('exAmt').value),who=$('exWho').value.trim(),people=[...$('toolBody').querySelectorAll('.chips input:checked')].map(x=>x.value);
  if(!what||!(amount>0)||!who)return toast('Cheez, amount aur naam likhein');
  if(!people.length)return toast('Kin mein batega, select karein');
  expenses.push({what,amount,who,people,paid:{},date:new Date().toLocaleDateString()});saveMoney();kharcha();
 };
 if($('exRemind'))$('exRemind').onclick=()=>shareText('Gully Cricket hisaab:\n'+debtors.map(r=>`${r.name}: Rs ${r.due} baqaya`).join('\n'));
 $('toolBody').querySelectorAll('[data-pay]').forEach(b=>b.onclick=()=>{const e=expenses[+b.dataset.pay];e.paid||={};e.paid[b.dataset.name]=!e.paid[b.dataset.name];saveMoney();const y=scrollY;kharcha();scrollTo(0,y);});
 $('toolBody').querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(!confirm('Delete this entry?'))return;expenses.splice(+b.dataset.del,1);saveMoney();kharcha();});
}
// ---------- 14 who is coming ----------
let rsvpRef=null;
function coming(){
 const q=appUi.rsvp;
 tool('Who is coming?',(q?card(`<h3>${esc(q.title)}</h3><div class="actions"><button class="primary" id="yes">I am coming</button><button class="secondary" id="no">Not coming</button></div><div id="rsvpList"></div>`):card('No question yet. Admin can start one.'))+(isAdmin()?card('<input id="rq" placeholder="e.g. Sunday match 5pm" maxlength="80"><button class="primary" id="rs" style="width:100%">Ask everyone</button>'):''));
 if(isAdmin())$('rs').onclick=async()=>{const title=$('rq').value.trim();if(!title)return;if(await adminWrite('rsvp',{id:'r'+Date.now(),title},'Sent to all phones'))setTimeout(coming,300);};
 rsvpRef?.off();rsvpRef=null;
 if(!q||!fbDb)return;
 const answer=async yes=>{const u=fbAuth?.currentUser;if(!u||u.isAnonymous)return toast('Sign in with Google first');try{await fbDb.ref(`rsvp/${q.id}/${u.uid}`).set({name:u.displayName||u.email,yes});toast('Saved');}catch(e){console.warn(e);toast('Could not save');}};
 $('yes').onclick=()=>answer(true);$('no').onclick=()=>answer(false);
 rsvpRef=fbDb.ref('rsvp/'+q.id);
 rsvpRef.on('value',s=>{const all=Object.values(s.val()||{}),list=v=>all.filter(x=>x.yes===v).map(x=>esc(x.name)).join(', ')||'—';if($('rsvpList'))$('rsvpList').innerHTML=`<p><b>Coming (${all.filter(x=>x.yes).length}):</b> ${list(true)}</p><p class="muted">Not coming: ${list(false)}</p>`;},e=>console.warn(e));
}
// ---------- 15 reminder ----------
function reminder(){
 tool('Match Reminder',card('<div class="field"><label>DATE AND TIME</label><input type="datetime-local" id="remAt"></div><button class="primary" id="remSet" style="width:100%">Remind me</button>'));
 $('remSet').onclick=async()=>{
  const at=new Date($('remAt').value),ln=native('LocalNotifications');
  if(!(at>Date.now()))return toast('Choose a future time');
  if(!ln)return toast('Reminders work in the Android app only');
  try{
   if((await ln.requestPermissions()).display!=='granted')return toast('Allow notifications first');
   await ln.schedule({notifications:[{id:Math.floor(Date.now()/1000)%2e9,title:'Match time!',body:'Your gully cricket match is about to start.',schedule:{at,allowWhileIdle:true}}]});
   toast('Reminder set');
  }catch(e){console.warn(e);toast('Could not set reminder');}
 };
}
// ---------- 16 gallery ----------
function gallery(){
 const list=Object.entries(appUi.gallery||{}).reverse();
 tool('Photo Gallery',(isAdmin()?card('<input id="gl" placeholder="Image link (https://)"><button class="primary" id="ga" style="width:100%">Add photo</button>'):'')+(list.map(([id,url])=>card(`<img src="${esc(url)}" style="width:100%;border-radius:12px">${isAdmin()?`<button class="outline" data-g="${esc(id)}">Delete</button>`:''}`)).join('')||card('No photos yet.')));
 if(isAdmin())$('ga').onclick=async()=>{const url=$('gl').value.trim();if(!isHttps(url))return toast('Link must start with https://');if(await adminWrite('gallery/g'+Date.now(),url,'Photo added'))setTimeout(gallery,300);};
 $('toolBody').querySelectorAll('[data-g]').forEach(b=>b.onclick=async()=>{if(await adminWrite('gallery/'+b.dataset.g,null,'Deleted'))setTimeout(gallery,300);});
}

// ---------- menu ----------
function item(pane,icon,label,fn){
 const b=document.createElement('button');b.className='secondary tile';setTile(b,icon,label);b.onclick=fn;panes[pane].appendChild(b);return b;
}
[['team','Team Maker',teamMaker],['coin','Toss Coin',toss],['rules','Gully Rules',gullyRules]].forEach(x=>item(0,...x));
const voiceBtn=item(0,'voice','',()=>{voiceOn=!voiceOn;store('gcm_voice',voiceOn);labels();if(voiceOn)say('Voice score on');});
moveTo(0,targetBtn);
moveTo(1,$('leaderButton'));
[['user','Profile Card',()=>profile()],['cup','Awards Poster',awards],['medal','Badges',badges],['compare','Compare',()=>compare()],['calendar','Weekly / Monthly',()=>best()]].forEach(x=>item(1,...x));
moveTo(2,$('tourButton'));
[['link','Match to Tournament',linkResult],['bracket','Make Knockout',knockout]].forEach(x=>item(2,...x).dataset.admin='1');
[['money','Kharcha',kharcha],['hand','Who is coming?',coming],['bell','Reminder',reminder],['photo','Gallery',gallery]].forEach(x=>item(2,...x));
moveTo(2,$('customButtons'));
const darkBtn=item(3,'moon','',()=>inkSwitch(darkBtn,()=>{darkOn=!darkOn;store('gcm_dark',darkOn);labels();}));
moveTo(3,backupBtn);moveTo(3,supportBtn);moveTo(3,$('adminButton'));
oldRows.forEach(r=>{if(r&&!r.children.length)r.remove();});
moveTo(3,[...document.querySelectorAll('#home .card')].find(c=>c.querySelector('h3')?.textContent==='Quick guide'));
$('customButtons').style.display='contents';
function labels(){
 setTile(voiceBtn,'voice','Voice Score: '+(voiceOn?'On':'Off'));
 setTile(darkBtn,darkOn?'sun':'moon',darkOn?'White Mode':'Dark Mode');
 document.documentElement.classList.toggle('dark',darkOn);
}
function adminOnly(){panes[2].querySelectorAll('[data-admin]').forEach(b=>b.style.display=isAdmin()?'':'none');}
if(fbAuth)fbAuth.onAuthStateChanged(adminOnly);
labels();adminOnly();openTab(0);renderExtras();

// ---------- admin notifications ----------
$('admin').querySelector('.card').insertAdjacentHTML('beforebegin',`<div class="card"><h3>Send notification</h3>
 <div class="field"><label>TITLE</label><input id="ntTitle" maxlength="100"></div>
 <div class="field"><label>MESSAGE</label><textarea id="ntBody" rows="3" maxlength="500" style="width:100%"></textarea></div>
 <button class="secondary" id="ntTop" style="width:100%;margin-bottom:8px">Fill top scorer message</button>
 <button class="primary" id="ntSend" style="width:100%">Send to all phones</button>
 <div class="field" style="margin-top:12px"><label>SERVER LINK (ONE TIME SETUP)</label><input id="ntUrl" placeholder="https://script.google.com/macros/s/.../exec"></div>
 <button class="outline" id="ntSave" style="width:100%">Save link</button></div>`);
const validServer=u=>/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u||'');
const baseFill=fillAdminExtras;
window.fillAdminExtras=function(){baseFill();$('ntUrl').value=appUi.pushUrl||'';};
$('adminBanner').closest('.card').querySelector('h3').insertAdjacentHTML('afterend','<p class="muted">Banner: photo shown on the home screen. Notice: a short warning box on home. Update: paste the new APK link and its build number; phones with an older build see a download popup.</p>');
$('ntSave').onclick=()=>{const url=$('ntUrl').value.trim();if(!validServer(url))return toast('Paste the link ending in /exec');adminWrite('pushUrl',url,'Link saved');};
$('ntTop').onclick=()=>{
 const top=Object.values(appUi.leaderboard?.rows||{})[0]||getCareerStats().filter(s=>s.matches).sort((a,b)=>b.runs-a.runs)[0];
 if(!top)return toast('No stats yet');
 $('ntTitle').value='Top Scorer';
 $('ntBody').value=`${top.name} is on top with ${top.runs} runs. Come and see!`;
};
$('ntSend').onclick=async()=>{
 const title=$('ntTitle').value.trim(),body=$('ntBody').value.trim();
 if(!isAdmin())return toast('Admin account only');
 if(!validServer(appUi.pushUrl))return toast('Save the server link first');
 if(!title||!body)return toast('Enter a title and message');
 $('ntSend').disabled=true;
 try{
  const idToken=await fbAuth.currentUser.getIdToken();
  const res=await fetch(appUi.pushUrl,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({idToken,title,body})});
  const out=await res.json();
  if(out.error)throw new Error(out.error);
  toast(`Sent to ${out.sent} phones${out.failed?`, ${out.failed} failed`:''}`);
 }catch(e){console.warn('Notify:',e);toast(e.message||'Could not send');}
 finally{$('ntSend').disabled=false;}
};

// ---------- declare / retire a batter ----------
function openDeclare(){
 if(!match)return;
 const team=match.teams[match.batting].players,lastMan=!!match.rules?.lastMan;
 const next=team.filter(p=>p!==match.striker&&p!==match.nonStriker&&!match.outPlayers.includes(p));
 const who=['striker','nonStriker'].filter(k=>match[k]!=='—');
 if(!next.length&&!(lastMan&&who.length>1))return toast('No batsman left. Use End Innings.');
 openModal(`<h3>Batsman Declare</h3><p>This is not counted as a wicket.</p><div class="field"><label>WHO IS LEAVING?</label><select id="decWho">${who.map(k=>`<option value="${k}">${esc(match[k])}</option>`).join('')}</select></div><div class="field"><label>CAN HE BAT AGAIN?</label><select id="decBack"><option value="yes">Yes, retired (can come back)</option><option value="no">No, declared</option></select></div>${next.length?`<div class="field"><label>NEW BATSMAN</label><select id="decNext">${next.map(p=>`<option>${esc(p)}</option>`).join('')}</select></div>`:''}<div class="actions"><button class="secondary" onclick="closeModal()">Cancel</button><button class="primary" id="decOk">Confirm</button></div>`);
 $('decOk').onclick=()=>{
  const key=$('decWho').value,leaving=match[key],incoming=$('decNext')?.value;
  snapshot();
  if($('decBack').value==='no')match.outPlayers.push(leaving);
  if(incoming){ensureBat(incoming);match[key]=incoming;}
  else{match[key]='—';if(key==='striker'){match.striker=match.nonStriker;match.nonStriker='—';}}
  match.partnerships=(match.partnerships||[]).concat([{runs:match.partnershipRuns||0,balls:match.partnershipBalls||0,wicket:match.wickets+1}]);
  match.partnershipRuns=0;match.partnershipBalls=0;
  closeModal();renderLive();toast(leaving+' declared');
 };
}

// ---------- automatic notifications (only from the admin phone) ----------
async function notifyAll(title,body){
 if(!isAdmin()||!validServer(appUi.pushUrl))return;
 try{
  const idToken=await fbAuth.currentUser.getIdToken();
  const out=await(await fetch(appUi.pushUrl,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({idToken,title,body})})).json();
  if(out.error)throw new Error(out.error);
 }catch(e){console.warn('Notify:',e);toast('Notification was not sent');}
}
const baseWrite=adminWrite;
window.adminWrite=async function(path,value,message){
 const ok=await baseWrite(path,value,message);
 if(!ok||!value)return ok;
 if(path==='poll')notifyAll(value.question,value.options.join(' vs ')+'. Open the app and vote!');
 else if(path==='rsvp')notifyAll('Who is coming?',value.title);
 else if(path==='notice'&&value!==appUi.lastNotified){appUi.lastNotified=value;notifyAll('Notice',value);}
 else if(path.startsWith('tournament/matches/m'))notifyAll('New match scheduled',`${value.a} vs ${value.b} ${value.date||''}`.trim());
 return ok;
};
const baseAnnounce=saveAnnouncement;
window.saveAnnouncement=async function(){
 await baseAnnounce();
 const title=$('adminTitle').value.trim(),body=$('adminMessage').value.trim();
 if($('adminEnabled').checked&&(title||body))notifyAll(title||'Announcement',body||title);
};
// notices are saved together with other settings: only notify when the text changed
window.saveNotices=(function(base){return function(){appUi.lastNotified=appUi.notice||'';base();};})(saveNotices);
const resultFinalize=finalizeMatch;
window.finalizeMatch=function(){
 const before=db.history.length;
 resultFinalize();
 const m=db.history[0],p=m?.playerOfMatch;
 if(db.history.length>before&&m.innings.length>1)notifyAll(m.winner,p?`Player of the match: ${p.name} - ${p.runs} runs off ${p.balls} balls${p.wickets?`, ${p.wickets} wickets`:''}`:`${m.teams.a.name} vs ${m.teams.b.name}`);
};

// ---------- career: reset / delete from the profile ----------
const baseProfile=openPlayerProfile;
window.openPlayerProfile=function(name){
 baseProfile(name);
 const actions=$('modalContent').querySelector('.actions');
 if(!actions)return;
 actions.insertAdjacentHTML('beforebegin','<div class="actions"><button class="secondary" id="pReset">Reset Stats</button><button class="danger" id="pDelete">Delete Player</button></div>');
 const index=()=>{let i=currentCareerList.findIndex(x=>x.name===name);if(i<0){currentCareerList=getCareerStats();i=currentCareerList.findIndex(x=>x.name===name);}return i;};
 $('pReset').onclick=()=>resetCareerByIndex(index());
 $('pDelete').onclick=()=>deleteCareerByIndex(index());
};

// ---------- premium match card ----------
window.renderScorecardPosterCanvas=function(final){
 const W=1080,P=56,innings=final.innings||[],p=final.playerOfMatch;
 const top=inn=>({bat:Object.entries(inn.batsmen||{}).sort((a,b)=>b[1].r-a[1].r),bowl:Object.entries(inn.bowlers||{}).sort((a,b)=>b[1].w-a[1].w||a[1].r-b[1].r)});
 const heights=innings.map(inn=>{const t=top(inn);return 250+t.bat.length*46+t.bowl.length*46;});
 const c=document.createElement('canvas');c.width=W;c.height=500+(p?290:0)+heights.reduce((a,b)=>a+b+30,0)+90;
 const x=c.getContext('2d');
 const text=(s,px,py,font,color,align='left',max)=>{x.font=font+' Arial, sans-serif';x.fillStyle=color;x.textAlign=align;x.fillText(String(s),px,py,max);};
 const box=(py,h,fill,stroke)=>{x.beginPath();x.roundRect(P,py,W-P*2,h,34);x.fillStyle=fill;x.fill();if(stroke){x.strokeStyle=stroke;x.lineWidth=2;x.stroke();}};
 const bg=x.createLinearGradient(0,0,W,c.height);bg.addColorStop(0,'#0b1230');bg.addColorStop(.55,'#141a3d');bg.addColorStop(1,'#07231f');
 x.fillStyle=bg;x.fillRect(0,0,W,c.height);
 const gold=x.createLinearGradient(P,0,W-P,0);gold.addColorStop(0,'#b8862b');gold.addColorStop(.5,'#ffe29a');gold.addColorStop(1,'#b8862b');
 x.fillStyle=gold;x.fillRect(0,0,W,10);x.strokeStyle=gold;x.lineWidth=3;x.strokeRect(24,30,W-48,c.height-54);
 text("GULLY CRICKET MASHINA'S",W/2,105,'bold 42px','#fff','center');
 text('MATCH CARD  |  HASNAIN PRESENTS',W/2,148,'bold 22px','#e9c46a','center');
 text(`${final.teams.a.name}  vs  ${final.teams.b.name}`,W/2,230,'bold 46px','#fff','center',W-P*2);
 box(268,120,gold);text(final.winner||'Match finished',W/2,345,'bold 52px','#1a1405','center',W-P*2-40);
 text(final.date||'',W/2,432,'24px','#9aa4c7','center');
 let y=470;
 if(p){
  box(y,260,'rgba(255,255,255,0.07)','#e9c46a');
  x.beginPath();x.arc(P+130,y+130,84,0,7);x.fillStyle=gold;x.fill();
  text(String(p.name).slice(0,1).toUpperCase(),P+130,y+160,'bold 84px','#141a3d','center');
  text('PLAYER OF THE MATCH',P+250,y+66,'bold 22px','#e9c46a');
  text(p.name,P+250,y+128,'bold 54px','#fff','left',W-P*2-290);
  text(`${p.runs} runs off ${p.balls} balls`,P+250,y+182,'bold 34px','#6ee7b7');
  text(`${p.wickets} wickets`,P+250,y+228,'bold 30px','#93c5fd');
  y+=290;
 }
 innings.forEach((inn,i)=>{
  const t=top(inn),h=heights[i],accent=i?'#f9a8d4':'#6ee7b7';
  box(y,h,'rgba(255,255,255,0.06)','rgba(255,255,255,0.14)');
  text(final.teams[inn.team]?.name||'Team',P+36,y+66,'bold 36px',accent,'left',520);
  text(`${inn.runs}/${inn.wickets}`,W-P-36,y+74,'bold 60px','#fff','right');
  text(`${Math.floor(inn.balls/6)}.${inn.balls%6} overs  |  Extras ${inn.extras||0}`,P+36,y+112,'24px','#9aa4c7');
  let row=y+172;
  text('BATTING',P+36,row,'bold 22px','#e9c46a');text('R (B)    4s    6s',W-P-36,row,'bold 22px','#e9c46a','right');
  t.bat.forEach(([n,b])=>{row+=46;text(n+(b.out?'':' *'),P+36,row,'28px','#e8ecfb','left',520);text(`${b.r} (${b.b})     ${b.fours||0}     ${b.sixes||0}`,W-P-36,row,'bold 28px','#fff','right');});
  row+=56;text('BOWLING',P+36,row,'bold 22px','#e9c46a');text('W - R (Overs)',W-P-36,row,'bold 22px','#e9c46a','right');
  t.bowl.forEach(([n,b])=>{row+=46;text(n,P+36,row,'28px','#e8ecfb','left',520);text(`${b.w} - ${b.r} (${Math.floor(b.b/6)}.${b.b%6})`,W-P-36,row,'bold 28px','#fff','right');});
  y+=h+30;
 });
 text('Your match. Your rules.',W/2,c.height-52,'italic 26px','#9aa4c7','center');
 return c.toDataURL('image/png');
};
window.generateScorecardPosterDataUrl=function(final,onReady){
 const url=renderScorecardPosterCanvas(final);
 onReady?.(url);
 return url;
};
// keep the card colours true in dark mode
document.head.insertAdjacentHTML('beforeend','<style>html.dark .poster-preview{filter:invert(1) hue-rotate(180deg)}</style>');

// ---------- motion ----------
document.head.insertAdjacentHTML('beforeend',`<style>
.tile{display:flex;align-items:center;justify-content:center;gap:8px}
.ic{vertical-align:-4px;margin-right:6px}.tile .ic{margin:0;display:block}
.bat-indicator{display:inline-block;width:9px;height:9px;border-radius:50%;background:#16a34a;margin-right:8px;vertical-align:middle}
button{transition:transform .18s cubic-bezier(.2,.8,.2,1),box-shadow .25s ease,background-color .22s ease,color .22s ease,border-color .22s ease,opacity .2s ease!important;touch-action:manipulation}
button:active{transform:scale(.965)!important;transition-duration:.06s!important}
.ripple{position:absolute;border-radius:50%;background:currentColor;opacity:.16;pointer-events:none;transform:scale(0);animation:ripple .5s ease-out forwards}
@keyframes ripple{to{transform:scale(1);opacity:0}}
.screen.active{animation:premIn .34s cubic-bezier(.2,.8,.2,1) both!important}
body.back .screen.active{animation-name:premBack!important}
@keyframes premIn{from{opacity:0;transform:translateX(22px) scale(.99)}to{opacity:1;transform:none}}
@keyframes premBack{from{opacity:0;transform:translateX(-22px) scale(.99)}to{opacity:1;transform:none}}
.pane.on>*,#toolBody>*{animation:rise .34s cubic-bezier(.2,.8,.2,1) both}
.pane.on>*:nth-child(2),#toolBody>*:nth-child(2){animation-delay:.04s}.pane.on>*:nth-child(3),#toolBody>*:nth-child(3){animation-delay:.08s}
.pane.on>*:nth-child(n+4),#toolBody>*:nth-child(n+4){animation-delay:.12s}
@keyframes rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
input,select,textarea{transition:border-color .22s ease,box-shadow .22s ease}
input:focus,select:focus,textarea:focus{box-shadow:0 0 0 3px rgba(100,110,130,.18)}
input[type=checkbox]:checked{animation:tick .28s ease}
@keyframes tick{50%{transform:scale(1.22)}}
.player{transition:background-color .22s ease,transform .18s ease}.player:active{transform:scale(.985)}
.player:has(input:checked){background:rgba(22,163,74,.09)}
.modal-box{transition:opacity .22s ease,transform .26s cubic-bezier(.2,.8,.2,1)!important}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-delay:0ms!important;transition-duration:.01ms!important}}
</style>`);
const baseShow=show;
window.show=function(id,fromPop=false){document.body.classList.toggle('back',fromPop||id==='home');baseShow(id,fromPop);};
document.addEventListener('pointerdown',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,i=document.createElement('i');
 i.className='ripple';i.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;
 b.appendChild(i);setTimeout(()=>i.remove(),520);
},{passive:true});

// ---------- custom overs ----------
const baseStep=renderStep;
window.renderStep=function(){
 baseStep();
 const select=step===0&&$('overs');
 if(!select)return;
 const listed=[...select.options].some(o=>+o.value===draft.overs);
 select.add(new Option('Custom...','0'));
 select.insertAdjacentHTML('afterend','<input id="customOvers" type="number" min="1" max="100" step="1" inputmode="numeric" placeholder="Type overs (1-100)" style="display:none;margin-top:8px">');
 const box=$('customOvers'),custom=select.options[select.options.length-1];
 const toggle=()=>{box.style.display=select.selectedOptions[0]===custom?'':'none';};
 box.oninput=()=>{custom.value=box.value||'0';};
 select.onchange=toggle;
 if(!listed){custom.value=box.value=draft.overs;custom.selected=true;}
 toggle();
};

// ---------- ink transition ----------
function inkSwitch(from,change){
 if(!document.startViewTransition||matchMedia('(prefers-reduced-motion:reduce)').matches)return change();
 const r=from.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
 const end=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
 document.startViewTransition(change).ready.then(()=>{
  document.documentElement.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${end}px at ${x}px ${y}px)`]},{duration:1000,easing:'cubic-bezier(.45,.05,.3,1)',pseudoElement:'::view-transition-new(root)'});
 }).catch(e=>console.warn('Ink:',e));
}

// ---------- status bar strip ----------
document.body.insertAdjacentHTML('beforeend','<div id="statusStrip"></div>');
const bar=native('StatusBar');
if(bar){bar.setStyle({style:'DARK'}).catch(()=>{});bar.setBackgroundColor({color:'#000000'}).catch(()=>{});}

// ---------- account: on home only until connected ----------
const accountCard=document.querySelector('.account-card');
const logoutButton=document.createElement('button');
logoutButton.className='outline';logoutButton.textContent='Logout';logoutButton.style.cssText='width:100%;margin-top:8px';
accountCard.appendChild(logoutButton);
logoutButton.onclick=()=>{
 openModal('<h3>Logout?</h3><p>Your players and matches stay on this phone.</p><div class="actions"><button class="secondary" onclick="closeModal()">Cancel</button><button class="danger" id="logoutOk">Logout</button></div>');
 $('logoutOk').onclick=async()=>{
  closeModal();
  try{await native('FirebaseAuthentication')?.signOut();}catch(e){console.warn(e);}
  try{await fbAuth.signOut();store('gcm_signed',false);updateAccountUI();placeAccount(false);adminOnly();toast('Logged out');show('home');}
  catch(e){console.warn(e);toast('Could not logout');}
 };
};
function placeAccount(signed){
 if(signed)panes[3].prepend(accountCard);
 else $('home').insertBefore(accountCard,$('home').querySelector('.home-grid'));
 logoutButton.style.display=signed?'':'none';
}
const baseAccountUI=updateAccountUI;
window.updateAccountUI=function(){
 baseAccountUI();
 const u=fbAuth?.currentUser;
 if(!u)return;
 const signed=!u.isAnonymous;
 store('gcm_signed',signed);
 if(signed)$('accountStatus').textContent=u.email||u.displayName||'Signed in';
 placeAccount(signed);
};

// ---------- home layout ----------
const homeGrid=document.createElement('div');homeGrid.className='home-grid';
const homeButton=(selector,icon)=>{
 const b=document.querySelector(selector);if(!b)return;
 const label=b.textContent.replace(/^[^A-Za-z]+/,'');
 b.innerHTML=ic(icon)+'<span>'+esc(label)+'</span>';b.removeAttribute('style');homeGrid.appendChild(b);
};
const oldGrids=[...document.querySelectorAll('#home > .grid')];
homeButton('button[onclick="newMatch()"]','plus');
homeButton('button[onclick="openJoinLiveModal()"]','live');
homeButton(`button[onclick="show('players')"]`,'team');
homeButton(`button[onclick="show('career')"]`,'user');
homeButton(`button[onclick="show('presets')"]`,'rules');
homeButton(`button[onclick="show('history')"]`,'calendar');
homeButton(`button[onclick="show('settings')"]`,'menu');
$('home').querySelector('.hero').after($('bannerImage'),$('noticeCard'),$('announcementCard'),homeGrid,$('pollCard'));
oldGrids.forEach(g=>g.remove());
placeAccount(read('gcm_signed',false));
if(fbAuth)fbAuth.onAuthStateChanged(()=>updateAccountUI());

document.head.insertAdjacentHTML('beforeend',`<style>
#statusStrip{position:fixed;top:0;left:0;right:0;height:var(--safe-top);background:#000;z-index:2147483000;pointer-events:none}
html.dark #statusStrip{background:#fff}
::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}
header .brand{font-size:16px}header .brand-logo{width:40px;height:40px}
.home-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
.home-grid>button{margin:0;min-height:48px;padding:8px 6px;font-size:14px;display:flex;align-items:center;justify-content:center;gap:4px}
.home-grid>button:first-child{grid-column:span 2}
.pane>.account-card{display:block}.pane>.account-card>button{width:100%;margin-top:8px!important}
.home-grid>button:first-child{min-height:56px;font-size:16px}
#home #pollOptions{display:grid;grid-template-columns:1fr 1fr;gap:8px}#home #pollOptions button{margin:0!important;padding:10px 6px}
.toss-stage{height:250px;position:relative;perspective:900px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:24px}
#coin3d{width:120px;height:120px;position:relative;transform-style:preserve-3d;z-index:1}
#coin3d .face{position:absolute;inset:0;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:20px;letter-spacing:1px;color:#5b3b05;background:radial-gradient(circle at 35% 30%,#fff3bf,#e8b93c 55%,#9a6b12);border:6px solid #b8862b;box-shadow:inset 0 0 0 3px #ffe69a;backface-visibility:hidden}
#coin3d .tail{transform:rotateX(180deg);background:radial-gradient(circle at 35% 30%,#fff,#c9ced8 55%,#7b8292);border-color:#8a91a1;box-shadow:inset 0 0 0 3px #e8ebf1;color:#2b3040}
#coinShadow{position:absolute;bottom:8px;width:110px;height:14px;border-radius:50%;background:#000;opacity:.3;filter:blur(4px)}
#tossResult{text-align:center;font-size:30px;font-weight:900;margin:8px 0 14px}#tossResult.show{animation:rise .45s ease both}
html.dark #coin3d{filter:invert(1) hue-rotate(180deg)}
.money-top{display:grid;grid-template-columns:1fr 1fr;gap:8px}.money-top div{background:var(--soft);border-radius:12px;padding:10px}.money-top b{display:block;font-size:22px}
.chips{display:flex;flex-wrap:wrap;gap:6px}.chips label{display:flex;gap:4px;align-items:center;padding:6px 10px;border:1px solid var(--line);border-radius:20px}.chips input{width:auto;margin:0}.chips button{font-size:12px;padding:7px 10px}
</style>`);
updateAccountUI();
