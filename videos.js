const movements=[
['chair','Stand in front of a stable chair. Sit back with your feet flat. Touch the seat gently and stand tall.'],
['wall','Place your hands on a solid wall. Keep your body straight as you bend your elbows and press back.'],
['prone','Lie face down with your arms in a W. Lift your hands slightly and draw your shoulder blades together. Keep your neck relaxed.'],
['bridge','Lie on your back with knees bent. Press through both feet, lift your hips without arching your back, then lower slowly.'],
['dead','Lie on your back with knees above your hips. Slowly extend the opposite arm and leg, return and alternate. Keep your lower back steady.'],
['calf','Use a stable support for balance. Rise onto the balls of your feet, pause and lower slowly.'],
['goblet','Hold one weight close to your chest. Bend your hips and knees together, keep heels down and stand back up.'],
['floor','Lie on your back with knees bent. Press the weights above your chest, then lower until your upper arms gently touch the floor.'],
['row','Brace one hand on a stable bench. Pull the other elbow toward your hip without twisting. Lower under control and switch sides.'],
['hinge','Keep knees soft and weights close to your legs. Push hips back with a neutral spine. Stand by bringing your hips forward.'],
['curl','Keep elbows near your sides and wrists straight. Curl the weights up without swinging, then lower slowly.'],
['press','Set the seat so your hips stay supported. Press through both feet without locking your knees. Return within a comfortable range.'],
['chest','Adjust handles to chest height. Keep your back supported as you press forward and return slowly.'],
['cable','Sit tall, pull the handle toward your ribs and release slowly. Keep your torso still.'],
['legcurl','Align your knee with the machine pivot. Curl your heels down against the pad and slowly return.'],
['lat','Sit tall with thighs secured. Pull the bar toward your upper chest, then let your arms extend slowly.'],
['pallof','Stand side-on to a chest-height cable. Press the handle straight out from your chest without turning your body. Return and change sides.'],
['walk','Walk with relaxed shoulders and natural arm swings. Start and finish slowly. During brisk intervals keep a pace that allows conversation.']
]
function demo(i){
 let name=workout()[1][i].split(' · ')[0],n=lifts.flat().filter((x,i,a)=>a.indexOf(x)===i).indexOf(name)
 const [clip,cue]=movements[n<0?17:n]
 film.innerHTML='<div class=row><h2>'+(n<0?'Walking':name)+'</h2>'+btn('Close','film.close()')+'</div><video autoplay playsinline controls loop src="/clips/'+clip+'.mp4"></video>'+guideControls()+'<p>'+cue+'</p><small>Use a comfortable range. Stop if anything hurts.</small>'
 film.showModal()
}
function speed(b){const v=b.closest("dialog").querySelector('video');v.playbackRate=v.playbackRate===1?.5:1;b.textContent=v.playbackRate===1?'Half speed':'Normal speed'}

function guideControls(){
 return '<div class="guide">'+btn('Replay guide','replayGuide(this)')+btn('Mute','muteGuide(this)','soundButton')+btn('Half speed','speed(this)')+'</div>'
}
function replayGuide(b){const v=b.closest('dialog').querySelector('video');v.currentTime=0;v.play().catch(()=>{})}
function muteGuide(b){const v=b.closest('dialog').querySelector('video');v.muted=!v.muted;if(!v.muted)v.play().catch(()=>{})}
document.addEventListener('volumechange',event=>{
 const v=event.target
 if(v.tagName==='VIDEO'){const b=v.closest('dialog')?.querySelector('.soundButton');if(b)b.textContent=v.muted?'Unmute':'Mute'}
},true)
