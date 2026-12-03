const $ = (id) => document.getElementById(id);
const bedroom = $('bedroom');
const room = $('room');
const rudri = $('rudri');
const gift = $('gift');
const music = $('music');
const musicToggle = $('music-toggle');
const musicPlay = $('music-play');
const musicStatus = $('music-status');
let musicStarted = false;
let audioUnavailable = false;
let playBlocked = false;
let note = null;
let used = false;
let dragId = null;
let dragStart = null;

const characterFrames = {
  'assets/character/equip_1_idle.png': {width:140,height:350,left:0,top:0,right:139,bottom:349},
  'assets/character/equip_3_wearing.png': {width:140,height:350,left:0,top:0,right:139,bottom:349},
  'assets/character/equip_4_settled.png': {width:140,height:350,left:0,top:0,right:139,bottom:349},
  'assets/character/equip_5_happy.png': {width:140,height:343,left:0,top:0,right:139,bottom:342},
  'assets/character/rudri_missing_character_poses/rudri_hoodie_look_down.png': {width:612,height:778,left:174,top:3,right:481,bottom:765},
  'assets/character/rudri_missing_character_poses/rudri_hoodie_inspect_sleeve.png': {width:632,height:793,left:137,top:22,right:450,bottom:785},
  'assets/character/rudri_missing_character_poses/rudri_hoodie_sleeves_over_hands.png': {width:614,height:786,left:93,top:9,right:387,bottom:771}
};
let currentCharacterFrame='assets/character/equip_1_idle.png';
function locateSourcePoint(sourceX, sourceY) {
  if (!bedroom.naturalWidth || !bedroom.naturalHeight) return null;
  const rect = room.getBoundingClientRect();
  const scale = Math.max(rect.width / bedroom.naturalWidth, rect.height / bedroom.naturalHeight);
  const drawnW = bedroom.naturalWidth * scale;
  const drawnH = bedroom.naturalHeight * scale;
  const offsetX = (rect.width - drawnW) / 2;
  const offsetY = (rect.height - drawnH) / 2;
  const px=sourceX*scale+offsetX, py=sourceY*scale+offsetY;
  return {x:px/rect.width*100,y:py/rect.height*100,px,py,scale,drawnW,drawnH,offsetX,offsetY,rect};
}
function alignCharacter(framePath=currentCharacterFrame) {
  const spec=characterFrames[framePath];
  const rect=room.getBoundingClientRect();
  if(!spec||!bedroom.naturalWidth||!bedroom.naturalHeight)return;
  const roomScale=Math.max(rect.width/bedroom.naturalWidth,rect.height/bedroom.naturalHeight);
  const displayedBackgroundHeight=bedroom.naturalHeight*roomScale;
  const visibleHeight=displayedBackgroundHeight*.52;
  const spriteScale=visibleHeight/(spec.bottom-spec.top+1);
  const visibleCenterX=(spec.left+spec.right+1)/2;
  const anchorX=rect.width*.48;
  const floorY=rect.height-8;
  rudri.style.width=`${spec.width*spriteScale}px`;
  rudri.style.height=`${spec.height*spriteScale}px`;
  rudri.style.left=`${anchorX-visibleCenterX*spriteScale}px`;
  rudri.style.top=`${floorY-(spec.bottom+1)*spriteScale}px`;
  rudri.style.transform='none';
  rudri.style.filter='none';
  rudri.style.mixBlendMode='normal';
}
function placeSceneDetails() {
  const giftAt = locateSourcePoint(540, 1060);
  const catAt = locateSourcePoint(365, 1040);
  const vinylAt = locateSourcePoint(806, 791);
  if (giftAt) { gift.style.left=`${giftAt.x}%`; gift.style.top=`${giftAt.y}%`; }
  if (catAt) { const cat=document.querySelector('.cat-breath'); cat.style.left=`${catAt.x}%`; cat.style.top=`${catAt.y}%`; }
  if(vinylAt){
    const disc=document.querySelector('.record-disc');
    const discWidth=108*vinylAt.scale,discHeight=52*vinylAt.scale;
    disc.style.left=`${vinylAt.x}%`;disc.style.top=`${vinylAt.y}%`;
    disc.style.width=`${discWidth}px`;disc.style.height=`${discHeight}px`;
    disc.style.backgroundImage='url("assets/bedroom/bedroom_background.png.webp")';
    disc.style.backgroundSize=`${vinylAt.drawnW}px ${vinylAt.drawnH}px`;
    disc.style.backgroundPosition=`${discWidth/2-806*vinylAt.scale}px ${discHeight/2-791*vinylAt.scale}px`;
  }
  document.querySelectorAll('[data-sx][data-sy]').forEach(node=>{
    const p=locateSourcePoint(Number(node.dataset.sx),Number(node.dataset.sy));
    if(p){node.style.left=`${p.x}%`;node.style.top=`${p.y}%`;}
  });
  alignCharacter();
}

const approvedNote={
  text:["The warmthness of your love packed into a little something❤️"],
  signature:"— Parth"
};
async function loadNote() {
  try {
    const response=await fetch('/assets/gift/postcard.json',{cache:'no-store'});
    if(!response.ok) return approvedNote;
    const data=await response.json();
    if(!Array.isArray(data.text)||!data.text.length||!data.signature) return approvedNote;
    return data;
  } catch { return approvedNote; }
}
function updateMusicControl() {
  if(audioUnavailable){musicToggle.disabled=true;musicToggle.textContent='♫ ×';musicToggle.setAttribute('aria-label','Music unavailable');musicPlay.disabled=true;musicPlay.textContent='Heather unavailable';musicStatus.textContent='The music file could not be loaded.';return;}
  musicToggle.disabled=false;
  musicToggle.textContent=music.muted?'♫̸':'♫';
  musicToggle.setAttribute('aria-label',music.muted?'Unmute music':'Mute music');
  musicToggle.setAttribute('aria-pressed',String(music.muted));
  musicPlay.disabled=false;
  musicPlay.textContent=musicStarted?'Heather playing ♫':'Play Heather ♫';
  musicPlay.setAttribute('aria-label',musicStarted?'Heather is playing':'Play Heather');
  musicStatus.textContent=music.muted?'Music muted':musicStarted?'Music playing':'Music ready';
}
function reportAudioMissing(){audioUnavailable=true;updateMusicControl();}
music.addEventListener('error',reportAudioMissing);
musicPlay.addEventListener('click',startMusic);
musicToggle.addEventListener('click',()=>{
  if(audioUnavailable)return;
  music.muted=!music.muted;updateMusicControl();
  if(playBlocked&&!music.muted){playBlocked=false;startMusic();}
});
function startMusic() {
  if(audioUnavailable||musicStarted)return;
  musicStarted=true;
  updateMusicControl();
  try{
    const attempt=music.play();
    if(attempt&&typeof attempt.catch==='function')attempt.catch(()=>{
      if(music.error){reportAudioMissing();return;}
      musicStarted=false;playBlocked=true;musicStatus.textContent='Tap Play Heather to try again.';updateMusicControl();
    });
  }catch{reportAudioMissing();}
}
function openBox() {
  if(gift.disabled) return;
  gift.disabled=true;
  gift.classList.add('opening');
  $('hint').textContent='A little note is rising…';
  startMusic();
  window.setTimeout(()=>{
    gift.classList.remove('opening');
    $('postcard-rise').hidden=false;
  },650);
}
gift.addEventListener('click',openBox);
gift.addEventListener('pointerdown',startMusic,{passive:true});
$('read-postcard').addEventListener('click',async()=>{
  note=await loadNote();
  const copy=$('postcard-copy'); copy.replaceChildren();
  $('signature').textContent='';
  if(note){
    for(const line of note.text){const p=document.createElement('p');p.textContent=line;copy.append(p)}
    $('signature').textContent=note.signature;
  }
  $('postcard-rise').hidden=true;
  $('postcard').hidden=false;
  $('close-postcard').focus();
});
$('close-postcard').addEventListener('click',()=>{
  $('postcard').hidden=true;
  $('hoodie-pickup').hidden=false;
  $('hint').textContent='Drag the hoodie onto Rudri, or tap to wear';
  $('wear').focus();
});

const equippedFrames=[
  ['assets/character/equip_3_wearing.png','Rudri wears the hoodie and gently touches its front',900],
  ['assets/character/rudri_missing_character_poses/rudri_hoodie_look_down.png','Rudri looks down at the hoodie',1450],
  ['assets/character/rudri_missing_character_poses/rudri_hoodie_inspect_sleeve.png','Rudri examines the hoodie sleeves',1500],
  ['assets/character/rudri_missing_character_poses/rudri_hoodie_sleeves_over_hands.png','Rudri pulls the sleeves over her hands',1550],
  ['assets/character/equip_4_settled.png','Rudri smiles softly in her hoodie',1000],
  ['assets/character/equip_5_happy.png','Rudri hugs herself with her eyes closed, smiling',2000]
];
const wait=ms=>new Promise(resolve=>window.setTimeout(resolve,ms));
async function showCharacterFrame([src,alt,hold]){
  // A single sprite element crossfades between uniformly scaled, floor-aligned PNGs.
  rudri.style.opacity='0';
  await wait(220);
  currentCharacterFrame=src;
  alignCharacter(src);
  rudri.src=src;
  rudri.alt=alt;
  try{await rudri.decode()}catch{}
  await wait(30);
  rudri.style.opacity='1';
  await wait(hold);
}
async function wearHoodie() {
  if(used) return;
  used=true;
  $('hoodie-pickup').hidden=true;
  $('hint').textContent='A cozy little surprise…';
  for(const frame of equippedFrames) await showCharacterFrame(frame);
  $('hint').textContent='';
  $('fade').classList.add('active');
  await wait(2350);
  room.hidden=true;
  $('booth').hidden=false;
}
$('wear').addEventListener('click',wearHoodie);
const hoodie=$('hoodie-item');
hoodie.addEventListener('pointerdown',event=>{
  if(used)return;
  dragId=event.pointerId;
  const rect=hoodie.getBoundingClientRect();
  dragStart={x:event.clientX,y:event.clientY,left:rect.left,top:rect.top};
  hoodie.setPointerCapture(dragId);
  hoodie.style.zIndex='8';
});
hoodie.addEventListener('pointermove',event=>{
  if(dragId!==event.pointerId||!dragStart)return;
  hoodie.style.transform=`translate(${event.clientX-dragStart.x}px,${event.clientY-dragStart.y}px) scale(1.08)`;
});
function dropHoodie(event){
  if(dragId!==event.pointerId)return;
  dragId=null;
  hoodie.style.transform='';
  hoodie.style.zIndex='';
  const bounds=rudri.getBoundingClientRect();
  const torso={left:bounds.left+bounds.width*.18,right:bounds.right-bounds.width*.18,top:bounds.top+bounds.height*.08,bottom:bounds.bottom};
  if(event.clientX>=torso.left&&event.clientX<=torso.right&&event.clientY>=torso.top&&event.clientY<=torso.bottom)wearHoodie();
  dragStart=null;
}
hoodie.addEventListener('pointerup',dropHoodie);
hoodie.addEventListener('pointercancel',dropHoodie);

document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!$('postcard').hidden){$('postcard').hidden=true;$('postcard-rise').hidden=false;$('read-postcard').focus()}
});
window.addEventListener('resize',placeSceneDetails);
if(bedroom.complete)placeSceneDetails();else bedroom.addEventListener('load',placeSceneDetails,{once:true});
updateMusicControl();


