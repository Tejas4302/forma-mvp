const icons=[
'M3 10l7-7m4 18 7-7M2 7l5-5m10 20 5-5M6 7l11 11M7 6l11 11M4 4l1 1m14 14 1 1',
'M12 22C3 22 2 13 8 8c0 3 2 4 2 4s4-5 1-10c7 3 11 13 7 17q-2 3-6 3z M10 21q-2-3 3-7 0 3 2 4l-1 3',
'M13 2 4 14h7l-1 8 10-13h-8z',
'M3 12C-2 4 8 0 12 7c4-7 14-3 9 5l-9 9-6-6M2 12h6l2-3 3 6 2-3h5']
const goals=['Build muscle','Lose fat','Improve endurance','Stay healthy'], days='Mon Tue Wed Thu Fri Sat Sun'.split(' '),levels=['Beginner','Intermediate','Advanced'],gear=['Bodyweight','Dumbbells','Full gym'],diet=['Vegetarian','Vegan','Eggs + vegetarian','Non-vegetarian'],times=[20,30,45,60]
let s=null,temporary=false
try{s=JSON.parse(localStorage.formaDemo3||'null')}catch{}
let q=s?{...s.q}:{goal:0},step=0,d=0
function save(){try{localStorage.formaDemo3=JSON.stringify(s)}catch{temporary=true}}
const btn=(label,fn,cls='')=>'<button class="'+cls+'" onclick="'+fn+'">'+label+'</button>'
function options(k,list,desc){return list.map((x,i)=>'<button aria-pressed="'+(q[k]===i)+'" class="opt '+(q[k]===i?'on':'')+'" onclick="pick(\''+k+'\','+i+')">'+(k==='goal'?'<span class=icon><svg viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg></span>':'')+'<span><b>'+x+'</b><small>'+desc[i]+'</small></span><span class=radio></span></button>').join('')}
function chips(k,list,label){return '<h3>'+label+'</h3><div class=chips>'+list.map((x,i)=>btn(x,"pick('"+k+"',"+i+")",'chip '+(q[k]===i?'on':''))).join('')+'</div>'}
function pick(k,i){q[k]=i;quiz()}
function quiz(){
const [title,sub,html,ready]=[
["What’s your main goal?","Choose the one that matters most to you.",options('goal',goals,['Get stronger and build lean mass','Reduce body fat while keeping muscle','Build stamina and go further','Move more and feel better every day']),true],
['How do you train?','We’ll match exercises to your experience and equipment.',chips('level',levels,'Training experience')+chips('gear',gear,'Available equipment'),q.level!=null&&q.gear!=null],
['What fits your week?','Choose a schedule you can stick to. We’ll space out strength and recovery days.',chips('freq',[2,3,4,5,6],'Training days per week')+chips('time',times.map(x=>x+' min'),'Time per session'),q.freq!=null&&q.time!=null],
['What do you eat?','We’ll use this to select your meals and protein sources.',chips('diet',diet,'Eating style')+chips('food',['Indian','International','A mix of both'],'Cuisine')+chips('snack',['Three meals','Three meals + snack'],'Daily routine'),q.diet!=null&&q.food!=null&&q.snack!=null],
['Is this plan right for you?','Forma is designed for adults aged 18–64 without special dietary or exercise needs.',options('safe',['Yes, that fits me','I need tailored guidance'],['No pregnancy, eating disorder, food allergies, active injuries or medical restrictions apply.','I’m outside this range, pregnant, managing an eating disorder, have allergies, pain or other health needs.'])+(q.safe===1?'<p>Check with a qualified clinician or dietitian for an individual plan. Forma cannot safely account for these needs.</p>':''),q.safe===0]
][step]
app.innerHTML='<section class="'+(step?'later':'')+'"><aside><strong>Your pace.<br><em>Your plan.</em></strong></aside><main><div class=top>Step '+(step+1)+' of 5<small>'+(s?btn('Cancel','plan()'):'About 2 min')+'</small></div><div class=track>'+Array.from({length:5},(_,i)=>'<i class="'+(i<=step?'filled':'')+'"></i>').join('')+'</div><h1>'+title+'</h1><p>'+sub+'</p>'+html+'<div class=actions>'+(step?btn('Back','move(-1)','back'):'')+'<button class=primary '+(ready?'':'disabled')+' onclick="move(1)">'+(step===4?'Create my plan':'Continue')+'</button></div></main></section>'}
function move(n){step+=n;if(step<5)quiz();else{cloud=false;draft='';waiting=false;failure='';chatEpoch++;d=0;page=0;s={custom:true,q:{...q},votes:{},meals:{},checks:{},adjust:0};save();plan()}scrollTo(0,0)}
const food=[
[['Moong dal chilla with mint chutney and guava','Vegetable poha with chickpeas and orange','Idli with vegetable sambar and banana','Besan cheela with tomato and papaya','Vegetable upma with green gram and berries'],['Oats, soy milk, banana and pumpkin seeds','Hummus toast with cucumber and pear','Black bean breakfast wrap with salsa','Quinoa porridge with soy milk and apple','Tofu scramble with spinach and toast']],
[['@ with brown rice and kachumber','@ with chapati and bhindi','@ with millet and carrot salad','@ with jeera rice and green beans','@ with roti and cabbage sabzi','@ with lemon rice and cucumber','@ with dosa and tomato chutney'],['@ with quinoa and roasted peppers','@ with wholegrain pita and slaw','@ with brown rice and broccoli','@ with wholewheat pasta and spinach','@ with sweet potato and kale','@ with couscous and courgette','@ with corn tortillas and salsa']],
[['Roasted chana and guava','Cucumber and sprouted moong, cooked','Banana with toasted sesame','Corn chaat with lime'],['Apple and sunflower seeds','Carrots and hummus','Pear and almonds','Orange and pumpkin seeds']]]
const proteins=[['Paneer','Chickpeas','Lentils','Tofu','Kidney beans'],['Tofu','Chickpeas','Lentils','Black beans','Kidney beans'],['Boiled eggs','Paneer','Tofu','Lentils','Chickpeas'],['Grilled chicken','Fish','Boiled eggs','Chickpeas','Lentils']]
function choose(day,k,exclude=''){
let type=[0,1,1,2][k],cuisine=q.food===2?(day+k)%2:q.food,p=proteins[q.diet],items=food[type][cuisine],best=-Infinity,result
for(let j=0;j<items.length;j++)for(let l=0;l<(type===1?p.length:1);l++){
let base=items[(day+k*3+j+(s.week||0))%items.length],protein=type===1?p[(day+k-1+l+(s.week||0))%p.length]:'',name=base.replace('@',protein)
if(name===exclude)continue
let tags=protein?[base,protein]:[base],score=tags.reduce((sum,t)=>{let [yes,no]=s.votes[t]||[0,0];return sum+(yes+1)/(yes+no+2)},0)-.022*j-.03*l
for(let [key,m] of Object.entries(s.meals))if(key!==day+'-'+k){if(m.name===name)score-=key[0]==day?10:.24;if(protein&&key[0]==day&&m.tags.includes(protein))score-=1}
if(score>best){best=score;result={name,tags}}
}return result}
function rate(k,v){let key=d+'-'+k,m=s.meals[key]
if(v!==2)for(let t of m.tags){let a=s.votes[t]||=[0,0];if(m.like)a[0]--;a[v]++}
if(v===1)m.like=true;else s.meals[key]=choose(d,k,m.name)
if(v!==2)for(let day=d+1;day<7;day++){let id=day+'-'+k;if(!s.meals[id].like&&!s.meals[id].manual)s.meals[id]=choose(day,k)}
s.meals[key].manual=true;plan()}
const lifts=[
['Chair squats','Wall push-ups','Prone W raises','Glute bridges','Dead bugs','Standing calf raises'],
['Goblet squats','Dumbbell floor press','One-arm dumbbell rows','Dumbbell Romanian deadlifts','Dead bugs','Dumbbell curls'],
['Leg press','Machine chest press','Seated cable rows','Leg curls','Lat pulldowns','Pallof press']]
function workout(){
let active=[[0,3],[0,2,4],[0,1,3,5],[0,1,2,3,4],[0,1,2,3,4,5]][q.freq],i=active.indexOf(d),strength=q.goal===0?[0,2,4]:[0,2],mins=s.short?.[d]?20:times[q.time],adj=s.adapt?.[d]??s.adjust
if(i<0)return ['Recovery',['Rest or take an easy walk if comfortable.']]
let isLift=strength.includes(i)||(active.length===2&&q.goal!==2),walk=q.goal===2?'Endurance walk':'Brisk walk'
if(!isLift)return [walk,['Warm up · 5 min easy',Math.round((mins-10)*[.65,.85,1][Math.min(2,Math.max(0,1+adj))])+' min at a pace where you can still talk'+(q.level?' · alternate brisk and steady minutes':''),'Cool down · 5 min easy']]
let sets=Math.min([2,2,3,3][times.indexOf(mins)],1+q.level),reps=Math.max(5,8+q.level+adj*2),n=[3,4,5,6][times.indexOf(mins)],arr=lifts[q.gear].slice(0,n)
if(i>0)arr.push(arr.shift())
return ['Full-body strength',['Warm up · 5 min easy movement',...arr.map(x=>x+' · '+sets+' × '+reps+(x.includes('One-arm')||x==='Dead bugs'||x==='Pallof press'?' per side':'')),q.goal===0?'Cool down · 3 min easy walking':'Finish with a comfortable walk in the remaining time']]}
function adjust(n){s.adjust=n;plan()}
function kExtra(i){return extraFor(i,s.meals[d+"-"+i].name)}
function extraFor(i,title){
if(i===3||title.toLowerCase().includes('paneer'))return ''
return [' + '+[['curd','paneer','plain yogurt'],['soy yogurt','sprouted lentils','tofu'],['an egg','curd','plain yogurt'],['an egg','curd','plain yogurt']][q.diet][i],['',' + cucumber salad',' + steamed vegetables'][i],[' + banana',' + sweet potato',' + fruit'][i],['',' + seasonal greens',' + mixed vegetables'][i]][q.goal]
}
