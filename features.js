// Extra tools. Loaded after the main app script and shares its globals.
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
menuButton.textContent='☰ Menu & Settings';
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
  if(!photo){x.font='180px Arial';x.fillText('🏏',450,420);return done(finish());}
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
 tool('Toss Coin',card('<div id="coin" style="font-size:54px;font-weight:800;text-align:center;padding:40px 0">🪙</div><button class="primary" id="flip" style="width:100%">Flip</button>'));
 $('flip').onclick=()=>{
  const coin=$('coin');$('flip').disabled=true;
  coin.animate([{transform:'rotateX(0)'},{transform:'rotateX(1800deg)'}],{duration:1100,easing:'ease-out'});
  setTimeout(()=>{coin.textContent=Math.random()<.5?'HEADS':'TAILS';$('flip').disabled=false;},1100);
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
const BADGES=[['🔥 Fifty',s=>s.fifties>0],['💥 Six King',s=>s.sixes>=10],['🏏 Century Club (100+ runs)',s=>s.runs>=100],['🎯 Wicket Taker (10+)',s=>s.wickets>=10],['⭐ Match Winner (3+ awards)',s=>s.potm>=3],['🛡️ Regular (10 matches)',s=>s.matches>=10]];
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
function kharcha(){
 const total=expenses.reduce((s,e)=>s+e.amount,0);
 tool('Kharcha',card(`<input id="exWhat" placeholder="Ball, tape, ground..." maxlength="40"><input id="exAmt" type="number" placeholder="Amount"><input id="exWho" placeholder="Who paid" maxlength="30"><button class="primary" id="exAdd" style="width:100%">Add</button>`)+card(`<h3>Total: Rs ${total}</h3><div class="field"><label>SPLIT BETWEEN HOW MANY</label><input id="exN" type="number" min="1"></div><p id="exEach" class="muted"></p>${expenses.map((e,i)=>`<div class="batrow"><span>${esc(e.what)} · ${esc(e.who)}</span><b>Rs ${e.amount} <button class="outline" data-del="${i}">✕</button></b></div>`).join('')}`));
 $('exAdd').onclick=()=>{const what=$('exWhat').value.trim(),amount=Number($('exAmt').value),who=$('exWho').value.trim();if(!what||!(amount>0))return toast('Enter item and amount');expenses.push({what,amount,who});store('gcm_expenses',expenses);kharcha();};
 $('exN').oninput=()=>{const n=+$('exN').value;$('exEach').textContent=n>0?`Each pays Rs ${Math.ceil(total/n)}`:'';};
 $('toolBody').querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{expenses.splice(+b.dataset.del,1);store('gcm_expenses',expenses);kharcha();});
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
   await ln.schedule({notifications:[{id:Math.floor(Date.now()/1000)%2e9,title:'Match time! 🏏',body:'Your gully cricket match is about to start.',schedule:{at,allowWhileIdle:true}}]});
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
[['👥 Team Maker',teamMaker],['🪙 Toss Coin',toss],['📜 Gully Rules',gullyRules]].forEach(x=>item(0,...x));
const voiceBtn=item(0,'',()=>{voiceOn=!voiceOn;store('gcm_voice',voiceOn);labels();if(voiceOn)say('Voice score on');});
moveTo(0,targetBtn);
moveTo(1,$('leaderButton'));
[['🪪 Profile Card',()=>profile()],['🏆 Awards Poster',awards],['🎖️ Badges',badges],['⚔️ Compare',()=>compare()],['📅 Weekly / Monthly',()=>best()]].forEach(x=>item(1,...x));
moveTo(2,$('tourButton'));
[['➕ Match to Tournament',linkResult],['🥇 Make Knockout',knockout]].forEach(x=>item(2,...x).dataset.admin='1');
[['💰 Kharcha',kharcha],['🙋 Who is coming?',coming],['⏰ Reminder',reminder],['🖼️ Gallery',gallery]].forEach(x=>item(2,...x));
moveTo(2,$('customButtons'));moveTo(2,$('pollCard'));
const darkBtn=item(3,'',()=>{darkOn=!darkOn;store('gcm_dark',darkOn);labels();});
moveTo(3,backupBtn);moveTo(3,supportBtn);moveTo(3,$('adminButton'));
oldRows.forEach(r=>{if(r&&!r.children.length)r.remove();});
moveTo(3,[...document.querySelectorAll('#home .card')].find(c=>c.querySelector('h3')?.textContent==='Quick guide'));
$('customButtons').style.display='contents';
function labels(){
 voiceBtn.textContent='🔊 Voice Score: '+(voiceOn?'On':'Off');
 darkBtn.textContent=darkOn?'☀️ White Mode':'🌙 Dark Mode';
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
$('ntSave').onclick=()=>{const url=$('ntUrl').value.trim();if(!validServer(url))return toast('Paste the link ending in /exec');adminWrite('pushUrl',url,'Link saved');};
$('ntTop').onclick=()=>{
 const top=Object.values(appUi.leaderboard?.rows||{})[0]||getCareerStats().filter(s=>s.matches).sort((a,b)=>b.runs-a.runs)[0];
 if(!top)return toast('No stats yet');
 $('ntTitle').value='🏆 Top Scorer';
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
