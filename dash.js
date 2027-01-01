const paths={Coach:'M4 4h16v13H9l-5 4zM8 10h1m3 0h1m3 0h.2',
Overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
Training:icons[0],Nutrition:'M4 3v6q3 5 6 0V3M7 3v18M19 21V3q-5 2-5 10h5',
Progress:'M3 3v18h18M6 15l5-6 4 3 6-8',Team:'M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 21q1-12 14  -5l1 5M16 5q6 2 1 7m1 3q4 1 4 6',
profile:'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M3 12a9 9 0 1 1 18 0 9 9 0 0 1-18 0',
bell:'M4 17h16l-2-3V9a6 6 0 0 0-12 0v5zM10 20q2 3 4 0',
time:'M3 12a9 9 0 1 1 18 0 9 9 0 0 1-18 0M12 7v5l3 2',
play:'M6 4l13 8-13 8z',check:'M4 12l5 5L20 6',water:'M12 2Q5 11 5 15a7 7 0 0 0 14 0Q19 11 12 2z',
pulse:'M2 12h5l3-8 4 16 3-8h5',reset:'M3 5v6h6M4 10a8 8 0 1 1 1 7',
edit:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4',close:'M6 6l12 12M6 18L18 6'}
const ico=k=>'<svg aria-hidden=true viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
const logo='<div class=logo><span class=mark><i></i><i></i><i></i></span>Forma</div>',pages=['Overview','Training','Nutrition','Progress','Team','Coach'],names=['Breakfast','Lunch','Dinner','Snack'],fullDays=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
let page=0,clock,session=0,restUntil=0
const initial=()=>({q:{goal:0,level:1,gear:1,freq:3,time:2,diet:0,food:2,snack:1,safe:0},checks:{},adjust:0,meals:{},votes:{},logs:{},water:[7,6,5,0,0,0,0],day:2})
const experts=()=>({people:[{id:'c',name:'Arjun Rao',role:'Coach',specialty:'Strength & conditioning',credential:'Strength coaching',languages:'English, Kannada',bio:'I help busy professionals build strength with short, repeatable sessions.'},{id:'n',name:'Maya Shah',role:'Dietitian',specialty:'Indian sports nutrition',credential:'Nutrition & dietetics',languages:'English, Hindi',bio:'I build practical meal routines around Indian kitchens and plant proteins.'}],reviews:[]})
function startDemo(){cloud=false;draft='';failure='';waiting=false;chatEpoch++;
 s=initial();q=s.q;d=2
 init()
 for(let i=0;i<2;i++){items(i).forEach((_,j)=>s.checks[i+'-'+j]=true);for(let j=0;j<4;j++)s.logs[i+'-'+j]=true}
 ;['Oats, banana and berries','Paneer tikka rice bowl','Yellow dal with roti','Apple and almonds'].forEach((name,i)=>s.meals['2-'+i]={name,tags:[name]})
 s.logs['2-0']=s.logs['2-1']=true
 s.directory.reviews.push({id:'example',alias:'Aarav',expert:'c',name:'Arjun Rao',role:'Coach',question:'What if I only have 20 minutes today?',summary:'Build muscle · Dumbbells · 45 minutes',reply:'Choose 20 minutes at check-in. Keep the warm-up and the three main lifts. Leave the accessories for your next full session.'})
 page=0;plan()
}
function init(){
 q=s.q;s.water??=Array(7).fill(0);s.logs??={};s.adapt??={};s.short??={};s.directory??=experts();s.goalWater??=8
 for(let day=0;day<7;day++)for(let k=0;k<3+q.snack;k++)s.meals[day+'-'+k]??=choose(day,k)
}
const items=i=>{let orig=d;d=i;let list=workout()[1];d=orig;return list}
const done=(day=d)=>items(day).filter((_,i)=>s.checks[day+'-'+i]).length
const logged=(day=d)=>names.filter((_,i)=>s.logs[day+'-'+i]).length
const pct=(i=d)=>Math.round(100*done(i)/items(i).length)
const minutes=()=>s.short[d]?20:times[q.time]
const mealName=i=>s.meals[d+'-'+i].name+kExtra(i)
const iconBtn=(name,fn,c='circle')=>'<button aria-label="'+name+'" class="'+c+'" onclick="'+fn+'">'+ico(name)+'</button>'
function go(i){modal.close();if(i===4)return openTeam();page=i;plan();scrollTo(0,0)}
function popup(title,content){modal.innerHTML='<div class=row><h2>'+title+'</h2>'+iconBtn('close','modal.close()')+'</div>'+content;if(!modal.open)modal.showModal();modal.scrollTop=0}
function profile(){popup('Your plan','<p>'+goals[q.goal]+' · '+levels[q.level]+' · '+gear[q.gear]+'</p><p>'+(q.freq+2)+' sessions a week · '+times[q.time]+' minutes<br>'+diet[q.diet]+' · '+(3+q.snack)+' meals a day</p><small>This prototype saves changes locally. Use sample details only. Creating a new plan replaces this demo week.</small>'+btn('Personalise my plan','modal.close();step=0;q={...s.q};quiz();scrollTo(0,0)','lime')+btn('Restore sample week','resetDemo()','back')+'<p><small>Planning rules and AI coaching use your feedback. Optional cloud messages send recent chat, preferences, plan and logs to OpenAI via Vercel AI Gateway. Professional profiles and reviews are simulated. For general fitness only.</small></p>')}
function resetDemo(){if(confirm('Restore the sample week and remove local demo changes?')){modal.close();startDemo();scrollTo(0,0)}}
function plan(){
 init();s.day=d;save()
 const title=workout()[0],user=s.custom?'Member':'Aarav',av='<span class=avatar>'+(s.custom?'ME':'AR')+'</span>'
 sidebar.innerHTML=logo+pages.map((x,i)=>btn(ico(x)+x,'go('+i+')',page===i?'current':'')).join('')+'<div class=spacer></div>'+btn(ico('edit')+'Edit plan','profile()','demo')+btn(ico('reset')+'Reset demo','resetDemo()','demo')+btn(av+'<span>'+user+'<br><small>Demo profile</small></span>','profile()','user')
 app.innerHTML='<div class="mobileTop row">'+logo+btn('Demo · Edit plan','profile()','plain')+'</div><div class="heading row"><div><div class=sub>'+fullDays[d]+' · '+goals[q.goal]+' · Week '+((s.week||0)+1)+'</div><h1>'+(page===5?'AI coach':page?pages[page]:s.custom?'Your day':'Welcome back, Aarav')+'</h1></div><div class=flex><button class=plain aria-label="Daily check-in" onclick="checkin()">'+ico('pulse')+'Daily check-in</button>'+iconBtn('bell','openTeam(null,tabs[1])')+'</div></div>'+(page===0?home(title):page===1?training(title):page===2?nutrition():page===5?coachPage():progress())+'<div class=foot><small>'+(temporary?'Temporary session':'Demo · Saved in this browser')+' · Fictional profiles</small></div>'
}
function schedule(){return '<div class=days>'+days.map((x,i)=>btn(x+'<small>'+pct(i)+'%</small>','d='+i+';plan()','day '+(i===d?'on':''))).join('')+'</div>'}
function hero(title){
 let strength=title==='Full-body strength',rest=title==='Recovery'
 return '<div class="hero '+(strength?'':'walk')+'"><div class=eyebrow>'+ico('Training')+(rest?'Recovery day':'Planned workout')+'</div><h2>'+(strength?'Full body<br>strength':title)+'</h2><div class=flex>'+ico('time')+(rest?'At your pace':minutes()+' min')+' &nbsp; · &nbsp; '+(strength?gear[q.gear]:'No equipment')+' &nbsp; · &nbsp; '+items(d).length+' steps</div>'+btn(ico('play')+(pct()===100?'Review workout':done()?'Resume workout':'Start workout'),'begin()','lime')+'</div>'
}
function rings(){
 let vals=[done(),logged(),s.water[d]],max=[items(d).length,3+q.snack,s.goalWater],colors=['#a8dc34','#ff9268','#63aff3'],rates=vals.map((x,i)=>Math.min(1,x/max[i]))
 return '<div class="panel progress"><div class=row><h2>Daily progress</h2>'+btn('Details','go(3)','link')+'</div><div class=row><div class=rings><svg viewBox="0 0 180 180">'+rates.map((r,i)=>'<circle cx="90" cy="90" r="'+(80-i*15)+'" stroke="#eff1ec" stroke-width="11"/><circle cx="90" cy="90" r="'+(80-i*15)+'" stroke="'+colors[i]+'" stroke-width="11" pathLength="100" stroke-dasharray="'+(100*r)+' 100" opacity="'+(r?1:0)+'"/>').join('')+'</svg><b>'+Math.round(100*rates.reduce((a,b)=>a+b)/3)+'%<small>complete</small></b></div><div class=metrics>'+['Exercises','Meals','Water'].map((x,i)=>'<div><small><i class=dot style="background:'+colors[i]+'"></i>'+x+'</small><b>'+vals[i]+' <small>/ '+max[i]+(i===2?' cups':'')+'</small></b></div>').join('')+'</div></div><small>'+done()+' of '+max[0]+' training steps complete</small></div>'
}
function water(){let n=s.water[d];return '<div class="panel water"><div class=row><h2>'+ico('water')+' Hydration</h2>'+btn('Edit goal','waterGoal()','link')+'</div><div class=row><div><b>'+n*250+'</b> <small>/ '+s.goalWater*250+' ml</small></div><div class=flex>'+btn('−','drink(-1)','circle')+btn('+','drink(1)','circle')+'</div></div><div class=bars>'+Array.from({length:s.goalWater},(_,i)=>'<i style="background:'+(i<n?'#459be2':'')+'"></i>').join('')+'</div></div>'}
function drink(n){s.water[d]=Math.max(0,s.water[d]+n);plan()}
function waterGoal(){popup('Daily water goal','<form onsubmit="event.preventDefault();s.goalWater=+this.cups.value;modal.close();plan()"><label>Personal target in 250 ml cups<input type=number min=1 max=24 required name=cups value="'+s.goalWater+'"></label><small>The demo goal is an example. Set your own target.</small><button class=lime>Save goal</button></form>')}
function meals(){return '<div class=panel><div class=row><h2>Meal plan</h2>'+btn(page===2?'Grocery list':'View nutrition',page===2?'groceries()':'go(2)','link')+'</div>'+names.slice(0,3+q.snack).map((x,i)=>'<div class="row meal"><button onclick="meal('+i+')"><span class=pic style="background-position:'+['0 0','100% 0','0 100%','100% 100%'][i]+'"></span><span><small>'+x+'</small><br><b>'+mealName(i)+'</b></span></button><button class="check '+(s.logs[d+'-'+i]?'done':'')+'" aria-label="Toggle '+x+'" onclick="logMeal('+i+')">'+(s.logs[d+'-'+i]?ico('check'):'+')+'</button></div>').join('')+'</div>'}
function meal(i){popup(names[i],'<h3>'+mealName(i)+'</h3><p>Like this meal to favour similar options later this week. Swaps keep your '+diet[q.diet].toLowerCase()+' preference.</p><div class=flex>'+btn('Swap','swap('+i+',2)','back')+btn(s.meals[d+'-'+i].like?'Liked':'Like','swap('+i+',1)','back')+btn('Less like this','swap('+i+',0)','back')+'</div>'+btn(s.logs[d+'-'+i]?'Undo meal log':'Log meal','logMeal('+i+');modal.close()','lime'))}
function swap(i,v){if(v!==1)s.logs[d+'-'+i]=false;rate(i,v);meal(i)}
function logMeal(i){let key=d+'-'+i;s.logs[key]=!s.logs[key];s.meals[key].manual=true;plan()}
function groceries(){let list=[...new Set(names.slice(0,3+q.snack).flatMap((_,i)=>mealName(i).toLowerCase().split(/ with |, | and | \+ /)))];popup('Today’s shopping list',list.map((x,i)=>'<div class=item><label><input type=checkbox '+(s.basket?.[x]?'checked':'')+' onchange="s.basket??={};s.basket[this.value]=this.checked;save()" value="'+clean(x)+'"><span>'+clean(x)+'</span></label></div>').join('')+'<small>Includes prepared dishes. Check recipes for individual ingredients.</small>')}
function insight(){return '<div class="panel dark"><div class="flex">'+ico('Coach')+'<h2>Forma AI</h2></div><p>'+(s.short[d]?'Your 20-minute plan is active. Check in again to restore the full session.':s.adapt[d]===-1?'You chose a lighter session. Today’s training volume has been reduced.':pct()===100?'Session complete. Review your week to see how your routine is coming along.':'Short on time? Check in to fit training into a 20-minute window.')+'</p>'+btn('Ask my coach','askCoach()')+'</div>'}
function home(t){return '<div class=grid>'+hero(t)+rings()+'</div><div class=grid>'+meals()+'<div class=stack>'+water()+insight()+'</div></div>'+weekly()}
function nutrition(){return schedule()+'<div class=grid>'+meals()+'<div class=stack>'+water()+'<div class=panel><h2>'+diet[q.diet]+'</h2><p>'+['Include a protein source with each meal.','Pair vegetables with grains and protein.','Include grains or fruit to fuel longer sessions.','Choose a variety of food groups.'][q.goal]+'</p><small>Tap a dish to rate or swap it. Images illustrate meal categories. Use plant-based ingredients for vegan dishes.</small>'+btn('Change preferences','profile()','plain')+'</div></div></div>'}
function checkin(){
 if(workout()[0]==='Recovery')return popup('Recovery day','<p>There is no structured session today. Rest or take an easy walk if comfortable.</p>'+btn('View week','go(3)','lime'))
 popup('Daily check-in','<form onsubmit="event.preventDefault();applyDay(this)"><label>How is your energy?<select name=energy><option value=0>Ready for my usual session</option><option value=-1 '+(s.adapt[d]===-1?'selected':'')+'>Low · reduce the workload</option></select></label><label>Time available<select name=duration><option value=0>Full session · '+times[q.time]+' min</option>'+(q.time?'<option value=1 '+(s.short[d]?'selected':'')+'>Quick session · 20 min</option>':'')+'</select></label><small>Changes apply to '+fullDays[d]+' only. Lower energy reduces repetitions or walking time. Skip training if you feel unwell or have pain.</small><button class=lime>Update today’s workout</button></form>')
}
function applyDay(f){
 s.energy??={};s.energy[d]=+f.energy.value===-1?'low':'usual';let old=items(d);s.short[d]=!!+f.duration.value;s.adapt[d]=+f.energy.value
 let updated=items(d),prev=old.filter((x,i)=>s.checks[d+'-'+i])
 for(let i=0;i<10;i++)s.checks[d+'-'+i]=updated[i]&&prev.includes(updated[i])
 go(1)
}
function training(title){return schedule()+'<div class=grid><div class=stack>'+hero(title)+'<div class=panel><div class=row><h2>Session steps</h2><small>'+done()+' / '+items(d).length+'</small></div>'+items(d).map((x,i)=>'<div class="item exercise"><label><input type=checkbox '+(s.checks[d+'-'+i]?'checked':'')+' onchange="s.checks[d+\'-'+i+'\']=this.checked;plan()"><span>'+x+'</span></label>'+btn('▶ Demo','demo('+i+')','play')+'</div>').join('')+'<small>Rest as needed. Use familiar movements and stop if you feel pain or dizziness.</small></div></div><div class=stack>'+rings()+insight()+'</div></div>'}
function begin(){
 session=items(d).findIndex((x,i)=>!s.checks[d+'-'+i]);if(session===-1)session=0;showStep()
}
function showStep(){
 clearInterval(clock)
 const x=items(d)[session],idx=lifts.flat().filter((x,i,a)=>a.indexOf(x)===i).indexOf(x.split(' · ')[0]),[clip,cue]=movements[idx<0?17:idx]
 popup('Step '+(session+1)+' of '+items(d).length,'<video controls autoplay muted loop playsinline src="/clips/'+clip+'.mp4"></video><h3>'+x+'</h3><p>'+cue+'</p><small>Animated guide · Move at your own pace and stop if anything hurts.</small>'+btn(session===items(d).length-1?'Finish session':'Complete step','finishStep()','lime')+btn('Pause and exit','modal.close()'))
}
function finishStep(){
 s.checks[d+'-'+session]=true;plan();session++
 if(session===items(d).length)return popup('Session summary','<p>'+done()+' of '+items(d).length+' steps logged for '+fullDays[d]+'.</p>'+btn('View progress','go(3)','lime')+btn('Discuss with AI coach','askCoach()','plain'))
 popup('Rest between exercises','<p>Next up · '+items(d)[session]+'</p><div class=timer id=countdown>01:00</div><small>Take more time if you need it.</small>'+btn('Continue when ready','showStep()','lime'))
 restUntil=Date.now()+60000;clock=setInterval(()=>{let t=Math.max(0,Math.ceil((restUntil-Date.now())/1000));document.getElementById('countdown').textContent=t===60?'01:00':'00:'+String(t).padStart(2,'0');if(!t)clearInterval(clock)},250)
}
modal.addEventListener('close',()=>{clearInterval(clock);modal.replaceChildren()})
function weekly(){return '<div class=panel><div class=row><h2>Training this week</h2>'+btn('View sessions','go(1)','link')+'</div><div class=chart>'+days.map((x,i)=>btn(pct(i)+'%<i style="height:'+Math.max(3,pct(i)*.66)+'%"></i>'+x,'d='+i+';go(1)')).join('')+'</div></div>'}
function progress(){
 let count=days.filter((x,i)=>items(i).length>1&&pct(i)===100).length
 return schedule()+'<div class=grid><div class=stack>'+weekly()+'<div class=panel><h2>Weekly recap</h2><p>'+count+' of '+(q.freq+2)+' workouts completed · '+days.reduce((a,x,i)=>a+logged(i),0)+' meals logged</p><small>Daily progress equally weights training steps, meals and water against your plan. A recovery day has one optional rest step.</small></div></div><div class=stack>'+rings()+btn('Start a new week','newWeek()','plain')+btn('Review with a professional','openTeam()','lime')+'</div></div>'
}
function newWeek(){
 if(!confirm('Start a new week? This clears the current logs and keeps meal preferences and reviews.'))return
 chatEpoch++;waiting=false;draft='';failure='';s.proposal=null;s.undoAI=null;s.effort={};s.energy={};s.week=(s.week||0)+1;s.logs={};s.water=Array(7).fill(0);s.meals={};s.checks={};s.adapt={};s.short={};s.basket={};d=0;go(0)
}
if(s){d=s.day??0;plan()}else startDemo()
probeCoach()
