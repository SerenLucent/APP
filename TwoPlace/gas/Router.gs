// Generated Code.gs also includes the same validation, pet economy and geometry as Node.
const GITHUB_OWNER='SerenLucent';
const GITHUB_REPO='APP';
const GITHUB_BRANCH='main';
const ROOM_PREFIX='TwoPlace/remote-data/couples/';
function setupTwoPlace(){
  const response=github_('', 'GET');
  if(response.permissions && response.permissions.push===false)fail_(403,'APP 저장소의 Contents 쓰기 권한이 필요해요.');
  return 'TwoPlace GitHub storage is ready.';
}
// Run from the Apps Script editor once. Store the token in a password manager.
// Running it again rotates the token and invalidates the previous one.
function issueAdminToken() {
  const token=Utilities.getUuid().replace(/-/g,'')+Utilities.getUuid().replace(/-/g,'');
  PropertiesService.getScriptProperties().setProperty('ADMIN_TOKEN_HASH',digest_(token));
  console.log('TwoPlace administrator token (save privately): '+token);
  return token;
}
function digest_(value) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,value,Utilities.Charset.UTF_8).map(x=>((x+256)%256).toString(16).padStart(2,'0')).join('');
}
function fail_(status,message){const e=new Error(message);e.status=status;throw e;}
function props_(){return PropertiesService.getScriptProperties();}
function github_(path,method,payload){
  const token=props_().getProperty('GITHUB_TOKEN');
  if(!token)fail_(503,'앱스크립트의 GITHUB_TOKEN 설정이 필요해요.');
  const response=UrlFetchApp.fetch('https://api.github.com/repos/'+GITHUB_OWNER+'/'+GITHUB_REPO+path,{
    method:method.toLowerCase(),muteHttpExceptions:true,
    headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},
    ...(payload?{contentType:'application/json',payload:JSON.stringify(payload)}:{})
  });
  const status=response.getResponseCode();
  if(status===409||status===422)fail_(409,'GitHub 파일이 먼저 바뀌었어요. 다시 불러와 주세요.');
  if(status===401||status===403)fail_(503,'GitHub 토큰과 APP 저장소 권한을 확인해 주세요.');
  if(status===404)fail_(404,'GitHub 저장 파일을 찾을 수 없어요.');
  if(status<200||status>=300)fail_(502,'GitHub 저장에 실패했어요. 잠시 후 다시 시도해 주세요.');
  return JSON.parse(response.getContentText());
}
function roomPath_(code){if(!/^\d{12}$/.test(code))fail_(400,'방 코드를 확인해 주세요.');return ROOM_PREFIX+code+'/room.json';}
function validPath_(path){
  if(typeof path!=='string'||!/^TwoPlace\/remote-data\/couples\/\d{12}\/(room\.json|places\.json|backups\/[a-zA-Z0-9_-]+\.json|wallet\/current\.json|housing\/layout\.json|adventure\/profile\.json|notes\/notes\.json|calendar\/calendar_\d{4}\.json|(heart-history|game-history)\/\d{4}\/\d{2}\/(heart|clear)_\d{4}_\d{2}_\d{2}\.json)$/.test(path))fail_(400,'TwoPlace 저장 경로만 사용할 수 있어요.');
  return path.split('/').map(encodeURIComponent).join('/');
}
function readRoom_(path){
  const data=github_('/contents/'+validPath_(path)+'?ref='+GITHUB_BRANCH,'GET');
  const text=Utilities.newBlob(Utilities.base64Decode(data.content.replace(/\s/g,''))).getDataAsString('UTF-8');
  return {path,sha:data.sha,room:JSON.parse(text)};
}
function writeJson_(path,room,sha,message){
  const result=github_('/contents/'+validPath_(path),'PUT',{
    message:message||'Update TwoPlace couple data',branch:GITHUB_BRANCH,
    content:Utilities.base64Encode(JSON.stringify(room,null,2),Utilities.Charset.UTF_8),...(sha?{sha}:{})
  });
  return result.content.sha;
}
function saveRoom_(entry){entry.room.updatedAt=Date.now();entry.sha=writeJson_(entry.path,entry.room,entry.sha);}
function snapshot_(room,role){if(room.storageVersion===2){const entry={room:room,head:github_('/git/ref/heads/'+GITHUB_BRANCH,'GET').object.sha},session=storageSession_(entry);storageAll_(session,room);return session.snapshot(role);}return {code:room.code,role,recoveryEnabled:!!room.recovery,memberCount:room.members.length,revision:room.revision,state:room.state,petHome:petSnapshot(room.petHome),catalog:CATALOG};}
function recoveryHash_(code,password,salt){
  if(typeof password!=='string'||password.length<8||password.length>128)fail_(400,'복구 암호는 8~128자로 입력해 주세요.');
  let pepper=props_().getProperty('RECOVERY_PEPPER');
  if(!pepper){pepper=Utilities.getUuid()+Utilities.getUuid();props_().setProperty('RECOVERY_PEPPER',pepper);}
  return Utilities.computeHmacSha256Signature(JSON.stringify([code,salt,password]),pepper,Utilities.Charset.UTF_8).map(x=>((x+256)%256).toString(16).padStart(2,'0')).join('');
}
function recoveryAttempt_(code){
  const key='recovery-attempt:'+code,now=Date.now();
  let value=JSON.parse(props_().getProperty(key)||'null');
  if(!value||now-value.at>900000)value={at:now,count:0};
  if(value.count>=10)fail_(429,'복구 시도가 많아요. 15분 후 다시 시도해 주세요.');
  value.count++;props_().setProperty(key,JSON.stringify(value));
}
function member_(token){
  if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))fail_(401,'커플방에 다시 입장해 주세요.');
  const hashed=digest_(token),fileId=props_().getProperty('github-member:'+hashed);
  if(!fileId)fail_(401,'커플방에 다시 입장해 주세요.');
  const entry=readRoom_(fileId),member=entry.room.members.find(m=>m.hash===hashed);
  if(!member)fail_(401,'입장 정보를 확인해 주세요.');
  if(entry.room.storageVersion===2)return {...entry,role:member.role};
  const remodeled=remodelPetHome(entry.room.petHome);if(remodeled!==entry.room.petHome){writeJson_(ROOM_PREFIX+entry.room.code+'/backups/remodel-v1_'+Date.now()+'_'+Utilities.getUuid()+'.json',entry.room,null,'Back up TwoPlace before home remodel');entry.room.petHome=remodeled;saveRoom_(entry);}
  const credited=backfillCalendarRewards(entry.room.petHome,entry.room.state);if(credited!==entry.room.petHome){writeJson_(ROOM_PREFIX+entry.room.code+'/backups/calendar-rewards_'+Date.now()+'_'+Utilities.getUuid()+'.json',entry.room,null,'Back up TwoPlace before calendar reward backfill');entry.room.petHome=credited;saveRoom_(entry);}
  return {...entry,role:member.role};
}
function admissionLimit_(kind){
  const cache=CacheService.getScriptCache(),key='admission:'+kind+':'+Math.floor(Date.now()/60000);
  const count=Number(cache.get(key)||0)+1;
  if(count> (kind==='create'?10:60))fail_(429,'잠시 후 다시 시도해 주세요.');
  cache.put(key,String(count),120);
}
function admin_(token){
  const expected=props_().getProperty('ADMIN_TOKEN_HASH');
  if(!expected||typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token)||digest_(token)!==expected)fail_(403,'관리자 토큰을 확인해 주세요.');
}
function json_(data){return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);}
function doGet(){return json_({service:'TwoPlace',storage:'github-json',repository:'SerenLucent/APP',prefix:ROOM_PREFIX,version:5,growthVersion:ADVENTURE_GROWTH_VERSION,mineFieldVersion:MINE_FIELD_VERSION});}
function doPost(e){
  const lock=LockService.getScriptLock();let locked=false;
  try {
    const raw=e&&e.postData&&e.postData.contents;
    if(!raw||raw.length>1000000)fail_(400,'요청 내용을 확인해 주세요.');
    let req;try{req=JSON.parse(raw);}catch(_){fail_(400,'요청 내용을 확인해 주세요.');}
    if(!req||typeof req!=='object')fail_(400,'요청 내용을 확인해 주세요.');
    locked=lock.tryLock(20000);if(!locked)fail_(503,'다른 저장을 처리 중이에요. 잠시 후 다시 시도해 주세요.');
    const data=route_(req);
    return json_({status:200,data});
  }catch(error){return json_({status:error.status||500,data:{error:error.status?error.message:'서버에서 처리하지 못했어요. 잠시 후 다시 시도해 주세요.',...(error.pmCode?{code:error.pmCode}:{})}});}
  finally{if(locked)lock.releaseLock();}
}
function route_(req){
  const partitioned=routePartitioned_(req);if(partitioned)return partitioned.data;
  const body=req.body||{},path=req.path,method=req.method||'GET';
  // Old clients must update before mutating a migrated room; never write over split state.
  if(req.storageProtocol!==2&&['/room/state','/room/calendar/read','/room/pets'].includes(path)){const old=member_(req.token);if(old.room.storageVersion===2)fail_(409,'저장 방식이 업데이트되었어요. 최신 버전으로 다시 열어 주세요.');}
  if(path==='/health')return {ok:true};
  if(path==='/room/places/map-config'&&method==='GET'){member_(req.token);return pmNaverConfig_();}
  if(path==='/room/places/search'&&method==='POST'){const e=member_(req.token);return pmNaverSearch_(body.query,e.room.code+':'+e.role);}
  if(path==='/room/places'&&(method==='GET'||method==='PUT')){
    const e=member_(req.token),filePath=ROOM_PREFIX+e.room.code+'/places.json';
    let file;
    try{file=readRoom_(filePath);}catch(error){if(error.status!==404)throw error;file={path:filePath,sha:null,room:initialPlaces()};}
    if(method==='PUT')file.room=changePlaces(file.room,body,e.role,Date.now());
    if(method==='PUT'||!file.sha)file.sha=writeJson_(filePath,file.room,file.sha,'Save TwoPlace couple shared places');
    return {code:e.room.code,role:e.role,memberCount:e.room.members.length,...file.room,mapFeatures:2};
  }
  if(path==='/rooms/recover'&&method==='POST'){
    const code=typeof body.code==='string'?body.code.replace(/[\s-]/g,''):'';
    if(!/^\d{12}$/.test(code)||!['owner','partner'].includes(body.role)||!/^[a-f0-9]{64}$/.test(body.requestToken||''))fail_(400,'방 코드와 본인 자리를 확인해 주세요.');
    const hashed=digest_(body.requestToken),id=props_().getProperty('github-room:'+code);
    // A committed response can be retried after network loss with the same device token.
    if(props_().getProperty('github-member:'+hashed)){
      const e=member_(body.requestToken);
      if(e.room.code!==code||e.role!==body.role)fail_(409,'다른 연결에 사용한 요청이에요.');
      return {token:body.requestToken,...snapshot_(e.room,e.role)};
    }
    recoveryAttempt_(code);
    if(!id)fail_(403,'방 코드 또는 복구 암호를 확인해 주세요.');
    const e=readRoom_(id),r=e.room.recovery;
    if(!r||recoveryHash_(code,body.password,r.salt)!==r.hash)fail_(403,'방 코드 또는 복구 암호를 확인해 주세요.');
    const slot=e.room.members.find(m=>m.role===body.role);
    if(!slot)fail_(400,'아직 입장한 적 없는 자리예요. 커플방 입장하기를 이용해 주세요.');
    slot.hash=hashed;saveRoom_(e);
    props_().setProperty('github-member:'+hashed,id);
    props_().setProperty('recovery-attempt:'+code,JSON.stringify({at:Date.now(),count:0}));
    return {token:body.requestToken,...snapshot_(e.room,body.role)};
  }
  if(path==='/room/recovery'&&method==='PUT'){
    const e=member_(req.token),r=e.room.recovery;
    if(r){recoveryAttempt_(e.room.code);if(recoveryHash_(e.room.code,body.currentPassword,r.salt)!==r.hash)fail_(403,'현재 복구 암호를 확인해 주세요.');}
    const salt=Utilities.getUuid();
    e.room.recovery={salt,hash:recoveryHash_(e.room.code,body.password,salt)};saveRoom_(e);
    props_().setProperty('recovery-attempt:'+e.room.code,JSON.stringify({at:Date.now(),count:0}));
    return snapshot_(e.room,e.role);
  }
  if((path==='/rooms'||path==='/rooms/join')&&method==='POST'){
    const token=body.requestToken;
    if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))fail_(400,'입장 요청 정보를 확인해 주세요.');
    const hashed=digest_(token),existingId=props_().getProperty('github-member:'+hashed);
    const joining=path==='/rooms/join',code=typeof body.code==='string'?body.code.replace(/[\s-]/g,''):'';
    if(existingId){
      const entry=member_(token);
      if(entry.role!==(joining?'partner':'owner')||(joining&&entry.room.code!==code))fail_(409,'다른 방에 사용한 요청이에요.');
      return {token,...snapshot_(entry.room,entry.role)};
    }
    admissionLimit_(joining?'join':'create');
    if(joining){
      if(!/^\d{12}$/.test(code))fail_(400,'숫자 12자리 방 코드를 입력해 주세요.');
      const fileId=props_().getProperty('github-room:'+code);if(!fileId)fail_(404,'방 코드를 찾을 수 없어요.');
      const entry=readRoom_(fileId);
      if(entry.room.members.length>=2)fail_(409,'이미 두 사람이 입장한 커플방이에요.');
      entry.room.members.push({hash:hashed,role:'partner'});
      saveRoom_(entry);props_().setProperty('github-member:'+hashed,fileId);
      return {token,...snapshot_(entry.room,'partner')};
    }
    let newCode;
    do{newCode=String(parseInt(Utilities.getUuid().replace(/-/g,'').slice(0,12),16)%1000000000000).padStart(12,'0');}while(props_().getProperty('github-room:'+newCode));
    const now=Date.now(),room={schemaVersion:1,code:newCode,createdAt:now,updatedAt:now,revision:0,state:{startDate:null,events:[],notes:[]},petHome:initialPetHome(now),members:[{hash:hashed,role:'owner'}]};
    if(body.password){const salt=Utilities.getUuid();room.recovery={salt,hash:recoveryHash_(newCode,body.password,salt)};}
    const filePath=roomPath_(newCode);
    writeJson_(filePath,room,null,'Create TwoPlace couple room');
    props_().setProperties({['github-room:'+newCode]:filePath,['github-member:'+hashed]:filePath});
    return {token,...snapshot_(room,'owner')};
  }
  if(path==='/room'&&method==='GET'){const e=member_(req.token);return snapshot_(e.room,e.role);}
  if(path==='/room/state'&&method==='PUT'){
    const e=member_(req.token),state=memberState(e.room.state,body.state,e.role);
    if(!Number.isSafeInteger(body.revision)||body.revision!==e.room.revision)fail_(409,'상대가 먼저 수정했어요. 최신 내용을 확인해 주세요.');
    e.room.petHome=calendarRewards(e.room.petHome,e.room.state,state,Date.now(),{actor:{role:e.role,character:e.room.state.characters?.[e.role]}});e.room.state=state;e.room.revision++;saveRoom_(e);return snapshot_(e.room,e.role);
  }
  if(path==='/room/calendar/read'&&method==='POST'){const e=member_(req.token);e.room.petHome=calendarRewards(e.room.petHome,e.room.state,e.room.state,Date.now(),{readRole:e.role,eventId:body.eventId,actor:{role:e.role,character:e.room.state.characters?.[e.role]}});saveRoom_(e);return snapshot_(e.room,e.role);}
  if(path==='/room/pets'&&method==='POST'){
    const e=member_(req.token);
    e.room.petHome=changePetHome(e.room.petHome,body,Date.now(),()=>Utilities.getUuid().replace(/-/g,''),{role:e.role,character:e.room.state.characters?.[e.role]});
    saveRoom_(e);return snapshot_(e.room,e.role);
  }
  if(path==='/admin/rooms'&&method==='GET'){
    admin_(req.token);
    // Paginate the property index so listing never returns every room's private contents.
    const keys=Object.keys(props_().getProperties()).filter(k=>k.indexOf('github-room:')===0).sort();
    const offset=Math.max(0,Number(body.offset)||0),selected=keys.slice(offset,offset+50);
    return {rooms:selected.map(k=>({code:k.slice(12)})),nextOffset:offset+50<keys.length?offset+50:null};
  }
  if(path==='/admin/room'&&(method==='GET'||method==='PUT')){
    admin_(req.token);
    if(!/^\d{12}$/.test(body.code))fail_(400,'방 코드를 확인해 주세요.');
    const id=props_().getProperty('github-room:'+body.code);if(!id)fail_(404,'방이 없어요.');
    const e=readRoom_(id);
    if(e.room.storageVersion===2&&method==='PUT')fail_(409,'분리 저장된 방은 최신 관리 기능으로 수정해 주세요.');
    if(method==='PUT'){
      if(body.revision!==e.room.revision||body.petVersion!==e.room.petHome.version)fail_(409,'방 데이터가 바뀌었어요. 다시 불러와 주세요.');
      const state=cleanState(body.state),pets=cleanAdminPets_(body.petHome);
      writeJson_(ROOM_PREFIX+e.room.code+'/backups/'+Date.now()+'_'+Utilities.getUuid()+'.json',e.room,null,'Back up TwoPlace couple before administrator edit');
      e.room.state=state;e.room.revision++;e.room.petHome={...pets,layoutVersion:e.room.petHome.layoutVersion,adventure:e.room.petHome.adventure,calendarRewards:e.room.petHome.calendarRewards,careRewards:e.room.petHome.careRewards,careBonuses:e.room.petHome.careBonuses,heartHistory:e.room.petHome.heartHistory,heartHistorySince:e.room.petHome.heartHistorySince,version:e.room.petHome.version+1};saveRoom_(e);
    }
    return snapshot_(e.room,'admin');
  }
  fail_(404,'요청한 기능이 없어요.');
}
function cleanAdminPets_(data){
  if(!data||!Number.isSafeInteger(data.hearts)||data.hearts<0||data.hearts>100000000||!Number.isSafeInteger(data.snacks)||data.snacks<0||data.snacks>100||!Array.isArray(data.items)||data.items.length>120)fail_(400,'하트·먹이·가구 값을 확인해 주세요.');
  const now=Date.now(),pets={};
  for(const id of ['mochi','kuki']){
    const pet=data.pets&&data.pets[id];
    if(!pet||!Number.isFinite(pet.hunger)||pet.hunger<0||pet.hunger>100)fail_(400,'펫 배부름 값을 확인해 주세요.');
    for(const key of ['affinity','energy'])if(pet[key]!==undefined&&(!Number.isFinite(pet[key])||pet[key]<0||pet[key]>100))fail_(400,'친밀도·체력 수치를 확인해 주세요.');pets[id]={hunger:pet.hunger,updatedAt:now,affinity:pet.affinity??100,affinityAt:now,energy:pet.energy??100,energyAt:now};
  }
  const ids=new Set(),items=[];
  for(const item of data.items){
    if(!item||typeof item.id!=='string'||!item.id||item.id.length>64||ids.has(item.id)||!(item.product==='fence'||CATALOG.some(p=>p.type!=='food'&&p.id===item.product))||![null,...SPACES].includes(item.space)||![0,90,180,270].includes(item.rotation||0)||!Number.isFinite(item.x)||!Number.isFinite(item.y))fail_(400,'가구 데이터를 확인해 주세요.');
    const clean={id:item.id,product:item.product,space:item.space,x:item.x,y:item.y,rotation:item.rotation||0};
    if(isTabletop(clean.product)){if(item.parentId!==undefined){if(typeof item.parentId!=='string'||!Number.isInteger(item.slot))fail_(400,'식탁 연결 정보를 확인해 주세요.');clean.parentId=item.parentId;clean.slot=item.slot;}}else if(item.parentId!==undefined)fail_(400,'식탁 위에는 음식만 올릴 수 있어요.');
    if(isWallProduct(clean.product)&&item.wallSide){clean.wallSide=item.wallSide;clean.wallCol=item.wallCol;clean.wallRow=item.wallRow;}
    if(clean.space&&isWallProduct(clean.product)&&!wallSlotAllowed(items,clean,clean.space,clean.wallSide,clean.wallCol,clean.wallRow))fail_(400,'벽 배치 정보를 확인해 주세요.');
    if(clean.space&&!usableInSpace(clean.product,clean.space))fail_(400,'공간에 맞지 않는 가구예요.');
    if(clean.space&&!isTabletop(clean.product)&&!isWallProduct(clean.product)&&!isFloorProduct(clean.product)&&!placementAllowed(items,clean,clean.space,clean,clean.rotation))fail_(400,'가구 위치가 겹치거나 바닥 밖에 있어요.');
    if(clean.space&&isFloorProduct(clean.product)&&items.some(i=>i.space===clean.space&&isFloorProduct(i.product)))fail_(400,'공간당 바닥은 하나만 적용할 수 있어요.');
    ids.add(clean.id);items.push(clean);
  }
  // Validate all pairs, independent of input ordering (rugs are allowed underneath).
  for(const item of items){if(isTabletop(item.product)){if(item.space){const parent=items.find(p=>p.id===item.parentId),point=tableSlot(parent,item.slot);if(!point||point.space!==item.space||Math.abs(point.x-item.x)>1e-6||Math.abs(point.y-item.y)>1e-6||!availableTableSlot(items,item.parentId,item.slot,item.id))fail_(400,'음식의 식탁 위치를 확인해 주세요.');}else if(item.parentId!==undefined)fail_(400,'보관한 음식의 연결을 확인해 주세요.');}else if(item.space&&!isWallProduct(item.product)&&!isFloorProduct(item.product)&&!placementAllowed(items,item,item.space,item,item.rotation))fail_(400,'가구 위치를 확인해 주세요.');}
  return {version:0,hearts:data.hearts,snacks:data.snacks,lastClaim:now,pets,items};
}
