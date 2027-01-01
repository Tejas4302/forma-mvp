// Menus and workout modes come from the existing planner. The model selects IDs only.
const modes={standard:[false,0],light:[false,-1],quick:[true,0],easy20:[true,-1]}
const slots=['breakfast','lunch','dinner','snack']
let cloud=false,waiting=false,draft='',failure='',chatEpoch=0
function optionsForMeal(k){
 const type=[0,1,1,2][k],cuisines=q.food===2?[0,1]:[q.food]
 return cuisines.flatMap(c=>food[type][c].flatMap(base=>(type===1?proteins[q.diet]:['']).map(p=>{
 const title=base.replace('@',p)
 return {name:title,tags:p?[base,p]:[base],manual:true,display:title+extraFor(k,title)}
 })))
}
function onDay(day,fn){
 const old=d;d=day;try{return fn()}finally{d=old}
}
function modeNow(day){return s.short[day]?(s.adapt[day]===-1?'easy20':'quick'):(s.adapt[day]===-1?'light':'standard')}
function getSummary(){
 const menus={}
 for(const [key,k] of [['b',0],['l',1],['d',2],['s',3]])if(k<3+q.snack)menus[key]=optionsForMeal(k).map((m,j)=>j+' '+m.display)
 const week=days.map((name,day)=>onDay(day,()=>{
 const [work,list]=workout(),open=day>=s.day
 const options=open&&!done()&&work!=='Recovery'?Object.keys(modes).filter(x=>x!==modeNow(day)&&(q.time||!modes[x][0])&&(s.energy?.[day]!=='low'||modes[x][1]===-1)):[]
 const editable=slots.slice(0,3+q.snack).filter((_,k)=>open&&!s.logs[day+'-'+k])
 return {day,name,work,mode:modeNow(day),minutes:work==='Recovery'?0:minutes(),stepsDone:done(),steps:list.length,options,energy:s.energy?.[day]||'unknown',effort:s.effort?.[day]||'unrated',waterMl:s.water[day]*250,meals:slots.slice(0,3+q.snack).map((label,k)=>label+' '+(s.logs[day+'-'+k]?'logged ':'planned ')+mealName(k)),editable}
 }))
 return {selectedDay:d,weekNumber:1+(s.week||0),goal:goals[q.goal],level:levels[q.level],equipment:gear[q.gear],usualMinutes:times[q.time],diet:diet[q.diet],cuisine:['Indian','International','Mixed'][q.food],likes:Object.keys(s.votes).filter(t=>s.votes[t][0]>s.votes[t][1]).slice(-8),dislikes:Object.keys(s.votes).filter(t=>s.votes[t][1]>s.votes[t][0]).slice(-8),week,todaySteps:items(d),menus}
}
function previewTrain(day,mode){
 return onDay(day,()=>{
 let old=[s.short[d],s.adapt[d]]
 try{
 ;[s.short[d],s.adapt[d]]=modes[mode]
 const list=items(d)
 return minutes()+' min · '+(list.length===3?list[1]:list.length-2+' lifts · '+list[1].split(' · ')[1])
 }finally{[s.short[d],s.adapt[d]]=old}
 })
}
function allowedChanges(out){
 const context=getSummary(),changes=[],seen=new Set()
 for(const entry of [...out.training,...out.meals]){
 if(!Number.isInteger(entry?.day))continue
 const {day,mode,slot,choice}=entry,r=context.week[day]
 if(!r)continue
 if(r.options.includes(mode)&&!seen.has('w'+day)){
 changes.push({day,mode,label:days[day]+' · Training',from:previewTrain(day,r.mode),to:previewTrain(day,mode)})
 seen.add('w'+day)
 }else if(r.editable.includes(slot)&&Number.isInteger(choice)&&!seen.has(day+slot)){
 const k=slots.indexOf(slot),meal=optionsForMeal(k)[choice]
 if(!meal)continue
 const from=onDay(day,()=>mealName(k))
 if(from===meal.display)continue
 changes.push({day,k,choice,label:days[day]+' · '+names[k],from,to:meal.display})
 seen.add(day+slot)
 }
 }
 return changes
}
function showChanges(){
 if(!s.proposal)return ''
 return '<div class=proposal><h3>Proposed changes</h3>'+s.proposal.map(c=>'<div class=revision><b>'+clean(c.label)+'</b><small>Current · '+clean(c.from)+'</small><strong>'+clean(c.to)+'</strong></div>').join('')+'<div class=flex>'+btn('Apply changes','applyCoach()','lime')+btn('Keep my plan','declineCoach()','plain')+'</div></div>'
}
function note(content){
 s.chat??=[];s.chat.push({role:'assistant',content,gemini:cloud});s.chat=s.chat.slice(-24);s.proposal=null;save();refreshCoach()
}
function declineCoach(){note('Kept the current plan.')}
function applyCoach(){
 const orig=s.proposal
 if(!orig)return
 const valid=allowedChanges({training:orig.filter(c=>c.mode),meals:orig.filter(c=>!c.mode).map(c=>({...c,slot:slots[c.k]}))})
 if(JSON.stringify(orig)!==JSON.stringify(valid))return note('Your plan has changed. Please ask for a fresh suggestion.')
 s.undoAI=orig.map(c=>c.mode?{...c,prev:modeNow(c.day)}:{...c,prev:s.meals[c.day+'-'+c.k]})
 for(const c of orig){
 if(c.mode)[s.short[c.day],s.adapt[c.day]]=modes[c.mode]
 else s.meals[c.day+'-'+c.k]=optionsForMeal(c.k)[c.choice]
 }
 note('Applied to your plan. '+orig.map(c=>c.label+' → '+c.to).join(' · '))
}
function undoCoach(){
 if(!s.undoAI)return
 for(const c of s.undoAI){
 if(c.mode?(done(c.day)||modeNow(c.day)!==c.mode):s.logs[c.day+'-'+c.k]||onDay(c.day,()=>mealName(c.k))!==c.to){
 s.undoAI=null;return note('The plan has changed since that update. I kept your latest changes and logs.')
 }
 }
 for(const c of s.undoAI){
 if(c.mode)[s.short[c.day],s.adapt[c.day]]=modes[c.prev]
 else s.meals[c.day+'-'+c.k]=c.prev
 }
 s.undoAI=null;note('Reverted the last coach update.')
}
function clearCoach(){
 if(!confirm('Remove this browser’s coach chat, pending changes and undo history? Applied changes will stay in the plan.'))return
 chatEpoch++;waiting=false;draft='';failure='';s.chat=[];s.undoAI=null;s.proposal=null;save();refreshCoach()
}
function refreshCoach(){
 if(page!==5)return
 plan()
 const thread=document.getElementById('thread')
 if(thread)thread.scrollTop=thread.scrollHeight
}
const prompts=['I have 20 minutes and low energy. Adjust today’s workout.','Change my next dinner to a lentil dish.','How am I doing this week?']
function fillCoach(text){draft=text;const box=document.getElementById('coachText');box.value=text;box.focus()}
function askCoach(text=''){go(5);fillCoach(text)}
function toggleModel(){
 if(waiting)return
 if(cloud){cloud=false;failure='';refreshCoach();return}
 if(s.custom){popup('Gemini sample mode','<p>Personal plans stay on this device. Use Reset demo to return to the fictional sample week before enabling Gemini.</p>');return}
 popup('Try Gemini','<p>For adults exploring the fictional investor demo. Google may review and use free-tier prompts and responses to improve its products.</p><p>Sending shares the fictional week, sample logs, your prompt and recent Gemini turns. Your local chat stays private. Do not enter personal, sensitive, medical or confidential information.</p><p><a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener">Google terms</a></p>'+btn('I’m 18+ · Use sample data','enableGemini()','lime')+btn('Stay local','modal.close()'))
}
function enableGemini(){
 modal.close();cloud=true;failure='';draft='';refreshCoach()
}
function coachPage(){
 const intro='I’m your Forma coach. '+fullDays[d]+' is a '+(workout()[0]==='Recovery'?'recovery day':minutes()+'-minute training day')+'. You’ve logged '+logged()+' of '+(3+q.snack)+' meals. How are you feeling, and what would you like to change?'
 queueMicrotask(renderSetup);return '<div class="grid coachGrid"><div class="panel coachBox"><div class=row><div class=flex><span class=coachIcon>'+ico('Coach')+'</span><div><h2>Forma AI</h2><small>'+(cloud?'Gemini 3.1 Flash-Lite':'On-device · English')+'</small></div></div>'+btn('Clear chat','clearCoach()','link')+'</div><div id=thread aria-live=polite>'+(!s.chat?.length?'<div class=bubble>'+intro+'</div>':'')+(s.chat||[]).map(m=>'<div class="bubble '+(m.role==='user'?'mine':'')+'">'+(m.via?'<small>'+clean(m.via)+'</small>':'')+clean(m.content)+'</div>').join('')+(waiting?'<div class=bubble>Reviewing your week…</div>':'')+(failure?'<p role=alert>'+clean(failure)+'</p>':'')+showChanges()+'</div>'+(!s.chat?.length&&!waiting?'<div class=suggestions>'+prompts.map((x,i)=>btn(x,'fillCoach(prompts['+i+'])','plain')).join('')+'</div>':'')+'<div id=setupCoach class=sub aria-live=polite></div><div class=engine><small>'+(cloud?'Gemini demo':'Local coach')+'</small>'+btn(cloud?'Use on-device':'Try Gemini','toggleModel()','link')+'</div><form id=sendCoach onsubmit="event.preventDefault();sendCoachMessage()"><textarea id=coachText aria-label="Message coach" rows=2 maxlength=700 required placeholder="How did training feel today?" oninput="draft=this.value" onkeydown="if(event.key===\'Enter\'&&!event.shiftKey&&!event.isComposing){event.preventDefault();this.form.requestSubmit()}">'+clean(draft)+'</textarea><button class=lime '+(waiting?'disabled':'')+'>Send</button></form><small>'+(cloud?'Google may review free-tier messages. Use only fictional prompts.':'Messages stay in this browser in local mode. Uses an installed browser language model when available, otherwise intent matching.')+' Use sample data only. No medical advice.</small></div><div class=stack><div class=panel><h2>Coach context</h2><p>'+fullDays[d]+' · '+goals[q.goal]+'</p>'+schedule()+'<div class=revision><b>'+workout()[0]+'</b><small>'+done()+' of '+items(d).length+' steps · '+levels[q.level]+'</small>'+btn('View training','go(1)','plain')+'</div><div class=revision><b>'+diet[q.diet]+'</b><small>'+logged()+' meals logged · '+s.water[d]*250+' ml</small>'+btn('View meals','go(2)','plain')+'</div>'+(s.undoAI?btn('Undo last update','undoCoach()','back'):'')+'</div><div class="panel dark"><h2>Session feedback</h2><p>How did '+days[d]+' feel?</p><div class=flex>'+['Easy','Right','Hard'].map((x,i)=>btn(x,'effort('+i+')',s.effort?.[d]===x?'done':'')).join('')+'</div><p><small>Included with your next message.</small></p></div></div></div>'
}
function effort(i){s.effort??={};s.effort[d]=['Easy','Right','Hard'][i];refreshCoach()}
async function sendCoachMessage(){
 const message=document.getElementById('coachText').value.trim()
 if(!message||waiting)return
 const state=s,epoch=chatEpoch,day=d
 const context=getSummary(),history=(s.chat||[]).filter(m=>!cloud||m.gemini).slice(-8).map(m=>({role:m.role,content:m.content.slice(0,1000)}))
 const before=JSON.stringify(context)
 s.chat??=[];s.chat.push({role:'user',content:message,gemini:cloud&&!safety(message)})
 waiting=true;draft='';failure='';s.proposal=null;refreshCoach()
 try{
 let data
 if(!cloud||s.custom||safety(message))data=await onDevice({message,context,history})
 else{
 const res=await fetch('/api/coach',{method:'POST',headers:{'Content-Type':'application/json','X-Forma':'coach'},body:JSON.stringify({message,context:{...context,demo:!s.custom},history,demoConsent:cloud}),signal:AbortSignal.timeout(35000)})
 data=await res.json()
 if(epoch!==chatEpoch||state!==s)return
 if(!res.ok)throw Error(data.error||'Unable to reach the coach.')
 }
 const valid=day===d&&JSON.stringify(getSummary())===before
 const changes=valid?allowedChanges(data):[]
 s.proposal=changes.length?changes:null
 s.chat.push({role:'assistant',gemini:cloud&&!data.via,via:data.via||'Gemini 3.1 Flash-Lite',content:data.reply+(!valid?'\nYour plan or selected day changed, so I discarded the proposed edits.':!changes.length&&(data.training.length||data.meals.length)?'\nNo eligible changes. Your plan is unchanged.':'')})
 s.chat=s.chat.slice(-24)
 }catch(e){
 if(epoch===chatEpoch&&state===s){s.chat.pop();draft=message;failure=e.message.length<130&&!e.message.includes('<')?e.message:'Coach unavailable. Your plan is unchanged. Try again.'}
 }finally{
 if(epoch===chatEpoch){waiting=false;save();refreshCoach()}
 }
}
