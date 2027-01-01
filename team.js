let directory,view='Find support',filterRole='All',busy=false
const clean=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const tabs=['Find support','Reviews','Professional']
function box(title,content){
 team.innerHTML='<div class=row><h2>'+title+'</h2>'+btn('Close','team.close()')+'</div><div id=err class=notice role=alert></div>'+content
 team.scrollTop=0
}

function openTeam(data=null,next=tabs[0]){
 if(!team.open)team.showModal()
 directory=s.directory
 if(data){
 let records=directory.reviews
 if(data.action==='join'){
 const p=directory.people.find(x=>x.mine)
 if(p)Object.assign(p,data)
 else directory.people.push({...data,id:crypto.randomUUID(),mine:1})
 next=tabs[0]
 }
 if(data.action==='request'){
 const p=directory.people.find(x=>x.id===data.id)
 records.unshift({...data,name:p.name,role:p.role,expert:p.id,id:crypto.randomUUID(),reply:'',incoming:false})
 }
 if(data.action==='reply')records.find(r=>r.id===data.id).reply=data.reply
 if(data.action==='close')directory.reviews=records.filter(r=>r.id!==data.id)
 if(data.action==='remove'){
 const p=directory.people.find(x=>x.mine)
 directory.people=directory.people.filter(x=>!x.mine)
 directory.reviews=records.filter(r=>r.expert!==p.id)
 }
 }
 recordsMode(false);save();showDirectory(next)
}
function recordsMode(mode){directory.reviews.forEach(r=>r.incoming=mode)}
function switchMode(){recordsMode(!directory.reviews[0].incoming);showDirectory(tabs[1])}
function showDirectory(tab){
 view=tab
 let me=directory.people.find(p=>p.mine),html='<div class=tools>'+tabs.map((x,i)=>btn(x,'showDirectory(tabs['+i+'])',x===tab?'active':'')).join('')+'</div>'
 if(tab===tabs[0]){
 let list=directory.people.filter(p=>filterRole==='All'||p.role===filterRole)
 html+='<p>Choose a coach for training or a dietitian for meals. Qualifications are self-reported. Check them independently before relying on advice.</p><div class=tools>'+['All','Coach','Dietitian'].map(x=>btn(x,"filterRole='"+x+"';showDirectory(view)",filterRole===x?'accent':'back')).join('')+'</div>'
 if(!list.length)html+='<div class=card><h3>No '+(filterRole==='All'?'professionals':filterRole.toLowerCase()+'s')+' listed yet</h3><p>Only people with access to this private app can join. Once they create a profile, you can request a personal review here.</p>'+btn('Join as a professional','showDirectory(tabs[2])','primary')+'</div>'
 for(let p of list){
 const existing=directory.reviews.find(r=>r.expert===p.id&&!r.incoming)
 html+='<div class=card><span class=tag>'+clean(p.role)+'</span><h3>'+clean(p.name)+(p.mine?' · You':'')+'</h3><b>'+clean(p.specialty)+'</b><p>'+clean(p.bio)+'</p><small>'+clean(p.credential)+' · Self-reported<br>'+clean(p.languages)+'</small>'+(p.mine?btn('Edit listing','showDirectory(tabs[2])','back'):existing?btn('View review','showDirectory(tabs[1])','back'):s?btn('Request review','requestForm('+directory.people.indexOf(p)+')','primary'):'<p>Create your weekly plan first to request a review.</p>')+'</div>'
 }
 }else if(tab===tabs[1]){
 html+='<div class=row><h3>Plan reviews</h3>'+btn('Refresh','openTeam(null,view)')+'</div>'
 if(!directory.reviews.length)html+='<p>No requests yet. Choose a professional under Find support to share one of your plans.</p>'
 if(directory.reviews.length)html+=btn(directory.reviews[0].incoming?'Return to member view':'Switch to professional view','switchMode()','accent');directory.reviews.forEach((r,i)=>{
 html+='<div class=card><span class=tag>'+(r.incoming?'Received':'Sent')+' · '+(r.reply?'Answered':'Pending')+'</span><h3>'+clean(r.incoming?r.alias:r.name+' · '+r.role)+'</h3><p>'+clean(r.question)+'</p><details><summary>Shared plan</summary><div class=summary>'+clean(r.summary)+'</div></details>'+(r.reply?'<b>Feedback</b><div class=summary>'+clean(r.reply)+'</div>':'')+(r.incoming?'<form onsubmit="submitReview(event,\'reply\','+i+')"><label>Your guidance<textarea required maxlength=1000 name=reply>'+clean(r.reply)+'</textarea></label><button class=primary>'+(r.reply?'Update reply':'Save demo reply')+'</button></form>':'')+btn('Delete review','eraseReview('+i+')')+'</div>'
 })
 }else html+=profile(me)
 box('My team','<small>Interactive demo · Fictional profiles and reviews stay on this device.</small><br><br>'+html)
}
function profile(p={}){
 const field=(k,title,eg)=>'<label>'+title+'<input required maxlength=100 name='+k+' placeholder="'+eg+'" value="'+clean(p[k])+'"></label>'
 return '<h3>'+(p.id?'Edit your listing':'Join Forma')+'</h3><p>Offer personalised feedback on weekly plans. This local preview shows how a professional joins the directory.</p><form onsubmit="submitReview(event,\'join\')"><label>Role<select name=role '+(p.id?'disabled':'')+'><option>Coach</option><option '+(p.role==='Dietitian'?'selected':'')+'>Dietitian</option></select></label>'+field('name','Display name','Your professional name')+field('credential','Qualification and issuing organisation','Course or certification, institution')+field('specialty','Speciality','Strength training or sports nutrition')+field('languages','Languages','English, Kannada')+'<label>About your practice<textarea name=bio required maxlength=350 placeholder="Who do you work with? How do you help?">'+clean(p.bio)+'</textarea></label><small>Qualifications are displayed as self-reported. Leave out personal contact details and private document numbers.</small><label><input type=checkbox required> I confirm these details are accurate and agree to list them in this app.</label><button class=primary>'+(p.id?'Save changes':'List my profile')+'</button></form>'+(p.id?btn('Remove profile','removeMe()'):'')
}
function snapshot(role){
 const old=q,day=d;q=s.q
 let txt=goals[q.goal]+' · '
 if(role==='Coach'){
 txt+=levels[q.level]+' · '+gear[q.gear]+' · '+times[q.time]+' min standard · daily adjustments below'
 for(d=0;d<7;d++){const [name,items]=workout();txt+='\n'+days[d]+' · '+name+(name==='Recovery'?'':'\n'+items.join(', '))}
 }else{
 txt+=diet[q.diet]
 for(d=0;d<7;d++)txt+='\n'+days[d]+' · '+['Breakfast','Lunch','Dinner','Snack'].slice(0,3+q.snack).map((x,k)=>x+' – '+s.meals[d+'-'+k].name+kExtra(k)).join(', ')
 }
 q=old;d=day;return txt
}
function requestForm(i){
 const p=directory.people[i]
 box('Request review','<h3>'+clean(p.name)+' · '+clean(p.role)+'</h3><p>Preview exactly what a professional would receive. Use example data only.</p><div class=summary id=snapshot>'+clean(snapshot(p.role))+'</div><form onsubmit="submitReview(event,\'request\','+i+')"><label>Display name<input required name=alias maxlength=50></label><label>What would you like help with?<textarea required name=question maxlength=500></textarea></label><small>Avoid sharing medical or contact details. This demo saves reviews in this browser only.</small><label><input required type=checkbox> I agree to share this information.</label><button class=primary>Simulate request</button></form>'+btn('Cancel','showDirectory(tabs[0])'))
}
function submitReview(e,action,i){
 e.preventDefault()
 let data={action,...Object.fromEntries(new FormData(e.target))}
 if(action==='join')data.role=e.target.elements.role.value
 if(action==='reply')data.id=directory.reviews[i].id
 if(action==='request'){data.id=directory.people[i].id;data.summary=document.getElementById('snapshot').textContent}
 openTeam(data,action==='join'?tabs[2]:tabs[1])
}
function removeMe(){if(confirm('Delete your listing and every review attached to it for both participants?'))openTeam({action:'remove'})}
function eraseReview(i){if(confirm('Delete this review for both participants?'))openTeam({action:'close',id:directory.reviews[i].id},tabs[1])}
