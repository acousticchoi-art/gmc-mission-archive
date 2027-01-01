//const API='https://gmc-mission-archive.tyzm.workers.dev/api';
  const API='/api';
let T=localStorage.getItem('gmc_token')||'',ME=null,CATS=[],FAVS=new Set(),ARCHIVE_MATERIALS=[],HOME_DATA_LOADED=false;

// Shared browser inactivity clock. No additional network polling.
const GMC_IDLE_MS=30*60*1000,GMC_ACTIVITY_KEY='gmc_last_activity',GMC_IDLE_NOTICE='gmc_idle_notice';
let gmcLastWrite=0;
function gmcActivityTime(){try{return Number(localStorage.getItem(GMC_ACTIVITY_KEY)||0)||0}catch(e){return 0}}
function gmcIdleLock(message){
 if(!T)return;
 T='';ME=null;
 try{localStorage.removeItem('gmc_token');localStorage.removeItem(GMC_ACTIVITY_KEY);sessionStorage.removeItem('gmcArchiveSearchState');sessionStorage.setItem(GMC_IDLE_NOTICE,message)}catch(e){}
 // Reload clears sensitive in-memory datasets and pending UI callbacks.
 location.reload();
}
function gmcCheckIdle(now=Date.now()){
 if(!T)return false;
 const last=gmcActivityTime();
 if(last&&now-last>=GMC_IDLE_MS){gmcIdleLock('30분 동안 사용하지 않아 보안을 위해 로그아웃했습니다. 다시 로그인해 주세요.');return true;}
 return false;
}
function gmcTouch(force=false,now=Date.now()){
 if(!T||gmcCheckIdle(now))return;
 if(force||now-gmcLastWrite>=5000){try{localStorage.setItem(GMC_ACTIVITY_KEY,String(now));gmcLastWrite=now}catch(e){}}
}
function gmcStartActivity(){gmcLastWrite=Date.now();try{localStorage.setItem(GMC_ACTIVITY_KEY,String(gmcLastWrite))}catch(e){}}
['pointerdown','keydown','touchstart','scroll'].forEach(type=>window.addEventListener(type,()=>{if(T&&ME)gmcTouch()},{passive:true,capture:true}));
window.addEventListener('focus',()=>gmcCheckIdle());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)gmcCheckIdle()});
window.addEventListener('pageshow',()=>gmcCheckIdle());
window.addEventListener('storage',event=>{if(event.key==='gmc_token'&&T&&event.newValue!==T){T='';ME=null;location.reload();}});
setInterval(()=>gmcCheckIdle(),15000);

async function A(action,args=[],timeoutMs=45000){
  if(T&&args[0]===T&&gmcCheckIdle())throw new Error('세션이 만료되었습니다.');
  const ctl=new AbortController();
  const timer=setTimeout(()=>ctl.abort(),timeoutMs);
  try{
    const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,args}),signal:ctl.signal});
    const text=await r.text(); let data;
    try{data=JSON.parse(text)}catch(e){throw new Error('서버 응답을 읽을 수 없습니다.')}
    if(!r.ok||data.ok===false)throw new Error(data.message||'요청 처리 중 오류가 발생했습니다.');
    return data;
  }catch(e){
    if(e?.name==='AbortError')throw new Error('서버 응답이 없습니다. 잠시 후 다시 시도해 주세요.');
    throw e;
  }finally{clearTimeout(timer)}
}
const E=x=>String(x??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));

function nav(active='archive'){
  const x=document.getElementById('nav');
  if(!ME){x.innerHTML='';return}
  const item=(key,label,handler,extra='')=>'<button class="nav-link '+extra+(active===key?' nav-active':'')+'"'+(active===key?' aria-current="page"':'')+' onclick="'+handler+'">'+label+'</button>';
  x.innerHTML=item('archive','자료실','home()')+
    item('saved','내 보관함','myPage()','my-material-nav')+
    (ME.role==='관리자'?item('ops','운영 대시보드','opsDashboard()','ops-nav')+item('admin','관리자','admin()'):'')+
    item('password','비밀번호','pw()')+item('logout','로그아웃','logout()','nav-logout');
}

function loginPage(message='',kind='error'){
  document.getElementById('nav').innerHTML='';
  document.getElementById('app').innerHTML=`
    <div class="login"><div class="loginbox">
      <h1>자료실 로그인</h1><p class="login-help">계정 관련은 행정간사에게 문의해주세요.</p>
      ${message?`<div class="notice ${kind==='ok'?'ok':'error'}" role="${kind==='ok'?'status':'alert'}">${E(message)}</div>`:''}
      <form class="form" onsubmit="event.preventDefault();login()">
        <label for="username">아이디</label><input id="username" autocomplete="username" required>
        <label for="password">비밀번호</label><input id="password" type="password" autocomplete="current-password" required>
        <button class="btn" style="width:100%;margin-top:18px" id="loginBtn">로그인</button>
        <button class="password-help-link" type="button" onclick="forgotPasswordPage()">비밀번호를 잊으셨나요?</button>
      </form>
      <a href="https://drive.google.com/file/d/1vURFweEXptDVZ24329UCrKi2wv8_szYE/view?usp=drivesdk" target="_blank" rel="noopener" class="login-manual-link">사용자 매뉴얼 보기</a>
    </div></div>`;
  setTimeout(()=>document.getElementById('username')?.focus(),50);
}

function forgotPasswordPage(message=''){
  document.getElementById('nav').innerHTML='';
  document.getElementById('app').innerHTML=`<div class="login"><div class="loginbox">
    <h1>비밀번호 찾기</h1><p class="login-help">첫 로그인 때 등록한 이메일로 재설정 링크를 보내드립니다.</p>
    ${message?`<div class="notice ok">${E(message)}</div>`:''}
    <form class="form" onsubmit="event.preventDefault();requestPasswordRecovery()">
      <label for="recoveryUsername">아이디</label><input id="recoveryUsername" autocomplete="username" required>
      <label for="recoveryRequestEmail">등록 이메일</label><input id="recoveryRequestEmail" type="email" autocomplete="email" required>
      <button id="recoveryRequestBtn" class="btn" type="submit" style="width:100%;margin-top:18px">재설정 메일 보내기</button>
      <button class="password-help-link" type="button" onclick="loginPage()">로그인으로 돌아가기</button>
    </form></div></div>`;
}

async function requestPasswordRecovery(){
  const btn=document.getElementById('recoveryRequestBtn'); btn.disabled=true; btn.textContent='보내는 중...';
  try{
    const d=await A('requestPasswordRecovery',[document.getElementById('recoveryUsername').value.trim(),document.getElementById('recoveryRequestEmail').value.trim()]);
    forgotPasswordPage(d.message||'입력한 정보가 계정과 일치하면 비밀번호 재설정 메일을 보냈습니다.');
  }catch(e){alert(e.message)}
  finally{if(document.getElementById('recoveryRequestBtn')){document.getElementById('recoveryRequestBtn').disabled=false;document.getElementById('recoveryRequestBtn').textContent='재설정 메일 보내기'}}
}

let RECOVERY_ACCESS_TOKEN='';
function readRecoveryToken(){
  const params=new URLSearchParams(location.hash.replace(/^#/,''));
  if(params.get('type')!=='recovery')return '';
  const token=params.get('access_token')||'';
  if(token)history.replaceState(null,'',location.pathname+'?password-recovery=1');
  return token;
}

function recoveryPasswordPage(token){
  RECOVERY_ACCESS_TOKEN=token;
  document.getElementById('nav').innerHTML='';
  document.getElementById('app').innerHTML=`<div class="login"><div class="loginbox">
    <h1>새 비밀번호 설정</h1><p class="login-help">사용할 새 비밀번호를 입력해 주세요.</p>
    <form class="form" onsubmit="event.preventDefault();completePasswordRecovery()">
      <label for="recoveryNewPassword">새 비밀번호</label><input id="recoveryNewPassword" type="password" minlength="6" autocomplete="new-password" required>
      <label for="recoveryNewPassword2">새 비밀번호 확인</label><input id="recoveryNewPassword2" type="password" minlength="6" autocomplete="new-password" required>
      <button id="recoveryCompleteBtn" class="btn" type="submit" style="width:100%;margin-top:18px">비밀번호 변경</button>
    </form></div></div>`;
}

async function completePasswordRecovery(){
  const next=document.getElementById('recoveryNewPassword').value;
  const confirm=document.getElementById('recoveryNewPassword2').value;
  if(next.length<6)return alert('새 비밀번호는 6자 이상이어야 합니다.');
  if(next!==confirm)return alert('새 비밀번호가 서로 다릅니다.');
  const btn=document.getElementById('recoveryCompleteBtn'); btn.disabled=true; btn.textContent='변경 중...';
  try{
    await A('completePasswordRecovery',[RECOVERY_ACCESS_TOKEN,next]);
    RECOVERY_ACCESS_TOKEN=''; history.replaceState(null,'',location.pathname);
    loginPage('비밀번호가 변경되었습니다. 새 비밀번호로 로그인해 주세요.','ok');
  }catch(e){alert(e.message)}
  finally{if(document.getElementById('recoveryCompleteBtn')){document.getElementById('recoveryCompleteBtn').disabled=false;document.getElementById('recoveryCompleteBtn').textContent='비밀번호 변경'}}
}

async function login(){
  const btn=document.getElementById('loginBtn'); btn.disabled=true; btn.textContent='로그인 중...';
  try{
    const d=await A('login',[document.getElementById('username').value.trim(),document.getElementById('password').value]);
    T=d.token||''; ME=d.user||null; gmcStartActivity(); localStorage.setItem('gmc_token',T);
    if(ME && (ME.firstLogin===true || ME.firstLogin==='Y' || ME.firstLogin==='예')){pw(true); return}
    await home();
  }catch(e){loginPage(e.message)}
  finally{if(document.getElementById('loginBtn')){document.getElementById('loginBtn').disabled=false;document.getElementById('loginBtn').textContent='로그인'}}
}

async function home(){
  nav('archive');
  document.getElementById('app').innerHTML=`
  <section class="hero"><div class="hero-inner">
    <div class="eyebrow">GMC · MYANMAR MISSION</div>
    <h1>Mission Archive</h1>
    <p class="hero-description">미얀마 선교의 기록과 지식을 함께 보존하고 나누는 자료 아카이브입니다.</p>
    <div class="search"><input id="q" aria-label="자료 제목, 내용, 작성자 검색" lang="ko" inputmode="text" autocomplete="off" placeholder="자료 제목, 내용, 작성자 검색" onkeydown="if(event.key==='Enter')search()"><button onclick="search()">검색</button></div>
    <button class="category-toggle" id="categoryToggle" onclick="toggleCategories()"><span>카테고리</span><span class="arrow">⌄</span></button>
    <div class="category-panel" id="categoryPanel"><div class="category-bar" id="cats"></div></div>
    <div class="heroResult" id="heroResultCount">전체 자료를 불러오는 중...</div>
  </div></section>
  <div class="container">
    <div class="search-result-head"><div class="title"><h2>검색 결과</h2></div><select id="searchSort" aria-label="검색 결과 정렬" onchange="search()"><option value="related">관련도순</option><option value="date">최신 등록순</option><option value="title">제목순</option><option value="year">작성연도순</option><option value="views">조회수순</option><option value="comments">댓글순</option></select></div>
    <div class="archive-filters" id="archiveFilters">
      <label>언어 <select id="filterLanguage" onchange="search()"><option value="">전체 언어</option></select></label>
      <label>작성연도 <select id="filterYear" onchange="search()"><option value="">전체 연도</option></select></label>
      <button type="button" class="filter-reset" onclick="resetArchiveFilters()">필터 초기화</button>
    </div>
    <div class="cards" id="cards"><div class="notice">자료를 불러오는 중...</div></div>
  </div>`;
  restoreSearchState();
  HOME_DATA_LOADED=false;
  loadHomeData();
}

async function loadHomeData(){
  try{
    const d=await A('homeData',[T]);
    CATS=d.categories||[];
    ARCHIVE_MATERIALS=Array.isArray(d.materials)?d.materials:[];
    FAVS=new Set((d.favoriteIds||ARCHIVE_MATERIALS.filter(m=>m.favorite).map(m=>m.id)).map(String));
    HOME_DATA_LOADED=true;
    renderCategories();
    await search(undefined,true);
  }catch(e){
    const cats=document.getElementById('cats');if(cats)cats.innerHTML='<div class="notice error">'+E(e.message)+'</div>';
    const cards=document.getElementById('cards');if(cards)cards.innerHTML='<div class="notice error">'+E(e.message)+'</div>';
    const count=document.getElementById('heroResultCount');if(count)count.textContent='자료를 불러오지 못했습니다.';
  }
}

function renderCategories(){
    if(!Array.isArray(CATS))CATS=[];
    const names=CATS.map(c=>typeof c==='string'?c:(c.name||c.category||'')).filter(Boolean);
    const cats=document.getElementById('cats'); if(!cats)return;
    const groups=[
      {title:'교육 사역',items:['신학교·지도자','교육','어린이·청소년']},
      {title:'교회 사역',items:['교회개척','주일학교','제자훈련','전도','사역자훈련','교단협력']},
      {title:'공동체 사역',items:['기숙사','학사','고아원']},
      {title:'비즈니스 사역',items:['BAM','어학원','NGO 개발','문화사역']},
      {title:'공통자료',items:['GMC 자료','사진·영상','서적','미얀마 이해']}
    ];
    cats.innerHTML='<button class="active" onclick="selectCategory(this,\'\')">전체 자료</button>'+
      groups.map(g=>'<div class="category-group"><div class="category-group-title">'+E(g.title)+'</div><div class="category-group-items">'+g.items.map(name=>names.includes(name)?`<button onclick="selectCategory(this,'${E(name).replace(/'/g,"&#039;")}')">${E(categoryLabel(name))}</button>`:'').join('')+'</div></div>').join('');
    const selected=(window.__gmcSearchState||{}).category||'';
    const active=[...cats.querySelectorAll('button')].find(b=>b.getAttribute('onclick')?.includes("'"+selected+"'"))||cats.querySelector('button');
    if(active){cats.querySelectorAll('button').forEach(b=>b.classList.remove('active'));active.classList.add('active')}
}

async function loadCats(){try{const d=await A('categories',[T]);CATS=d.categories||[];renderCategories()}catch(e){const cats=document.getElementById('cats');if(cats)cats.innerHTML='<div class="notice error">'+E(e.message)+'</div>'}}

function categoryLabel(name){if(name==='교육')return '유아교육'; return name;}

function toggleCategories(){
  const panel=document.getElementById('categoryPanel'),btn=document.getElementById('categoryToggle');
  if(!panel||!btn)return;
  const open=panel.classList.toggle('open');
  btn.classList.toggle('open',open);
}
function selectCategory(btn,category=''){
  document.querySelectorAll('#cats button').forEach(x=>x.classList.remove('active'));
  btn.classList.add('active');
  const panel=document.getElementById('categoryPanel'),toggle=document.getElementById('categoryToggle');
  if(panel)panel.classList.remove('open');
  if(toggle)toggle.classList.remove('open');
  window.__gmcSearchState={...(window.__gmcSearchState||{}),category:category||''};
  search(category);
}

function driveFileId(url){
  const s=String(url||'');
  const m=s.match(/\/file\/d\/([a-zA-Z0-9_-]+)/)||s.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return m?m[1]:'';
}
function isPdfUrl(url,m){
  const type=String(m?.fileType||m?.mimeType||'').toLowerCase();
  const name=String(m?.fileName||'').toLowerCase();
  const u=String(url||'').toLowerCase();
  return type==='pdf'||type.includes('pdf')||name.endsWith('.pdf')||/\.pdf(?:[?#]|$)/i.test(u);
}
function closeMaterialViewer(){
  const el=document.getElementById('materialViewer');
  if(el)el.remove();
  document.body.style.overflow='';
}
function formatCommentDate(v){
  const s=String(v??'').trim(); if(!s)return '';
  if(/^\d+(?:\.\d+)?$/.test(s)){
    const n=Number(s); if(Number.isFinite(n)){
      const d=new Date(Date.UTC(1899,11,30)+n*86400000);
      const p=x=>String(x).padStart(2,'0');
      return d.getUTCFullYear()+'-'+p(d.getUTCMonth()+1)+'-'+p(d.getUTCDate())+' '+p(d.getUTCHours())+':'+p(d.getUTCMinutes())+':'+p(d.getUTCSeconds());
    }
  }
  return s;
}
function renderComments(comments,materialId){
  const box=document.getElementById('commentList'); if(!box)return;
  const list=Array.isArray(comments)?comments:[];
  box.innerHTML=list.length?list.map(c=>{
    const mine=ME&&String(c.userId)===String(ME.id);
    const admin=ME&&ME.role==='관리자';
    const when=formatCommentDate(c.updatedAt||c.createdAt);
    return '<div class="comment-item"><div class="comment-top"><span class="comment-author">'+E(c.author||'회원')+'</span><span class="comment-date">'+E(when+(c.updatedAt?' (수정됨)':''))+'</span></div><div class="comment-text">'+E(c.text)+'</div>'+
      ((mine||admin)?'<div class="comment-actions">'+(mine?'<button onclick="editComment(\''+E(c.id).replace(/'/g,"&#039;")+'\',\''+E(c.text).replace(/'/g,"&#039;")+'\',\''+E(materialId).replace(/'/g,"&#039;")+'\')">수정</button>':'')+'<button class="comment-delete" onclick="deleteComment(\''+E(c.id).replace(/'/g,"&#039;")+'\',\''+E(materialId).replace(/'/g,"&#039;")+'\')">삭제</button></div>':'')+
      '</div>';
  }).join(''):'<div class="meta">아직 댓글이 없습니다.</div>';
}
async function loadComments(materialId){
  const box=document.getElementById('commentList'); if(!box||!materialId)return;
  try{const d=await A('listComments',[T,materialId]);renderComments(d.comments||[],materialId)}
  catch(e){box.innerHTML='<div class="notice error">'+E(e.message)+'</div>'}
}
async function addComment(materialId){
  const input=document.getElementById('commentInput'); if(!input)return;
  const text=input.value.trim(); if(!text)return alert('댓글 내용을 입력하세요.');
  try{await A('addComment',[T,materialId,text]);input.value='';await loadComments(materialId)}
  catch(e){alert(e.message)}
}
async function editComment(id,currentText,materialId){
  const next=prompt('댓글을 수정하세요.',currentText);
  if(next===null)return;
  const text=next.trim(); if(!text)return alert('댓글 내용을 입력하세요.');
  try{await A('updateComment',[T,id,text]);await loadComments(materialId)}
  catch(e){alert(e.message)}
}
async function deleteComment(id,materialId){
  if(!confirm('이 댓글을 삭제할까요?'))return;
  try{await A('deleteComment',[T,id]);await loadComments(materialId)}
  catch(e){alert(e.message)}
}
async function shareMaterial(id){
  if(!id)return;
  const url=new URL(window.location.href);
  url.searchParams.set('material',String(id));
  url.hash='';
  const shareUrl=url.toString();
  if(navigator.share){
    try{await navigator.share({title:document.querySelector('#materialViewer h2')?.textContent||'GMC Mission Archive 자료',text:'GMC 선교 자료를 공유합니다.',url:shareUrl});return}
    catch(e){if(e?.name==='AbortError')return}
  }
  const fallback=()=>{
    const input=document.createElement('textarea');
    input.value=shareUrl;input.setAttribute('readonly','');
    input.style.position='fixed';input.style.opacity='0';
    document.body.appendChild(input);input.select();
    let ok=false;try{ok=document.execCommand('copy')}catch(e){}
    input.remove();
    alert(ok?'자료 링크를 복사했습니다. 공유할 곳에 붙여넣으세요.':'링크를 복사하지 못했습니다. 주소를 직접 복사해 주세요.\n'+shareUrl);
  };
  if(navigator.clipboard&&window.isSecureContext){
    navigator.clipboard.writeText(shareUrl).then(()=>alert('자료 링크를 복사했습니다. 공유할 곳에 붙여넣으세요.')).catch(fallback);
  }else fallback();
}
async function toggleMaterialFavorite(id){
  if(!id||!ME){alert('로그인이 필요합니다.');return}
  const btn=document.getElementById('viewerFavoriteBtn');
  try{
    if(FAVS.has(String(id))){await A('removeFavorite',[T,id]);FAVS.delete(String(id))}
    else{await A('addFavorite',[T,id]);FAVS.add(String(id))}
    const active=FAVS.has(String(id));
    if(btn){
      btn.classList.toggle('saved',active);
      btn.innerHTML=active?'✓ 내 보관함에 저장됨':'☆ 내 보관함에 저장';
      btn.setAttribute('aria-pressed',String(active));
    }
    const note=document.getElementById('viewerFavoriteNote');
    if(note)note.textContent=active?'내 보관함에서 확인할 수 있습니다.':'저장하면 내 보관함 메뉴에서 다시 볼 수 있습니다.';
  }catch(e){alert(e.message||'저장 처리 중 오류가 발생했습니다.')}
}
function showMaterialViewer(m,link,materialId=''){
  const title=E(m.title||m.name||'자료');
  const desc=E(m.description||m.content||'');
  const fields=[
    ['카테고리',m.category||''],
    ['언어',m.language||''],
    ['작성자',m.author||m.writer||''],
    ['작성연도',m.year||''],
    ['파일 형식',m.fileType||m.mimeType||''],
    ['파일명',m.fileName||''],
    ['등록일',m.date||''],
    ['조회수',m.views!=null?String(m.views):'']
  ].filter(x=>x[1]!==''&&x[1]!=null);
  const meta=fields.map(x=>'<div class="viewer-info-item"><span>'+E(x[0])+'</span><b>'+(x[0]==='카테고리'?categoryTagsHtml(x[1]):E(x[1]))+'</b></div>').join('');
  const old=document.getElementById('materialViewer'); if(old)old.remove();
  const wrap=document.createElement('div');
  wrap.id='materialViewer';
  wrap.innerHTML='<div class="viewer-backdrop" onclick="closeMaterialViewer()"></div>'+
    '<section class="viewer-panel" role="dialog" aria-modal="true">'+
    '<div class="viewer-head"><div><div class="viewer-kicker">자료 정보</div><h2>'+title+'</h2></div>'+
    '<button class="viewer-close" onclick="closeMaterialViewer()" aria-label="닫기">×</button></div>'+
    '<div class="viewer-body">'+
    '<div class="viewer-desc">'+desc+'</div>'+
    '<div class="viewer-info">'+meta+'</div>'+
    '<div class="comments"><h3>댓글</h3><div class="comment-list" id="commentList"><div class="meta">댓글을 불러오는 중...</div></div>'+
    (ME?'<div class="comment-form"><textarea id="commentInput" maxlength="2000" placeholder="이 자료에 대한 의견을 남겨주세요."></textarea><button onclick="addComment(\''+E(materialId).replace(/'/g,"&#039;")+'\')">댓글 등록</button></div>':'')+
    '</div>'+
    '</div>'+
    '<div class="viewer-save-row">'+
    (materialId?'<button id="viewerFavoriteBtn" class="viewer-favorite '+(FAVS.has(String(materialId))?'saved':'')+'" aria-pressed="'+String(FAVS.has(String(materialId)))+'" onclick="toggleMaterialFavorite(\''+E(materialId).replace(/'/g,"&#039;")+'\')">'+(FAVS.has(String(materialId))?'✓ 내 보관함에 저장됨':'☆ 내 보관함에 저장')+'</button><div id="viewerFavoriteNote" class="viewer-favorite-note">'+(FAVS.has(String(materialId))?'내 보관함에서 확인할 수 있습니다.':'저장하면 내 보관함 메뉴에서 다시 볼 수 있습니다.')+'</div>':'')+
    '</div>'+
    '<div class="viewer-actions">'+
    (link?'<a class="btn primary material-original-link" href="'+E(link)+'" target="_blank" rel="noopener"><span>자료 원문 보기</span><span class="material-open-arrow" aria-hidden="true">↗</span></a>':'')+
    (m.downloadUrl?'<a class="btn light material-download-link" href="'+E(m.downloadUrl)+'" target="_blank" rel="noopener" aria-label="자료 파일 바로 다운로드"><span>바로 다운로드</span><span aria-hidden="true">↓</span></a>':'')+
    (materialId?'<button class="btn light viewer-share" aria-label="공유" onclick="shareMaterial(\''+E(materialId).replace(/'/g,"&#039;")+'\')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M5 13v7h14v-7"/></svg><span>공유</span></button>':'')+
    '<button class="btn light" onclick="closeMaterialViewer()">닫기</button></div>'+
    '</section>';
  document.body.appendChild(wrap);
  document.body.style.overflow='hidden';
  if(materialId)loadComments(materialId);
}
function openMaterialById(id,url='',cardEl=null){
  if(!id && !url)return;
  const card=cardEl?.closest?.('.card')||cardEl;
  if(card){
    if(card.dataset.opening==='1')return;
    card.dataset.opening='1';
    card.classList.add('material-opening');
    card.setAttribute('aria-busy','true');
  }
  const done=()=>{
    if(card){
      card.dataset.opening='0';
      card.classList.remove('material-opening');
      card.removeAttribute('aria-busy');
    }
  };
  const title=card?.querySelector?.('h3')?.textContent||'자료';
  const desc=card?.querySelector?.('p')?.textContent||'';
  const link=url||'';
  const loadDetail=()=>{
    if(!id)return Promise.resolve();
    return A('getMaterial',[T,id]).then(d=>{
      const m=d.material||d.item||d.data||d;
      const viewer=document.getElementById('materialViewer');
      if(!viewer)return;
      showMaterialViewer(m,m.url||m.viewUrl||m.driveUrl||m.webViewLink||m.downloadUrl||link,id);
    }).catch(e=>{
      if(document.getElementById('materialViewer')&&!link)alert(e.message||'자료 정보를 불러오지 못했습니다.');
    });
  };
  if(link){
    showMaterialViewer({title,description:desc},link,id);
    loadDetail().finally(done);
    return;
  }
  if(id){
    showMaterialViewer({title,description:desc},'',id);
    loadDetail().then(()=>{
      const viewer=document.getElementById('materialViewer');
      if(viewer&&!viewer.querySelector('.material-original-link')&&viewer.querySelector('.viewer-actions a'))viewer.querySelector('.viewer-actions a').classList.add('material-original-link');
    }).finally(done);
  }else{
    done();
  }
}


async function recentPage(){
  nav();
  document.getElementById('app').innerHTML='<div class="container"><div class="title"><h2>최근 본 자료</h2><span class="meta" id="recentCount"></span></div><div class="cards" id="recentCards"><div class="notice">불러오는 중...</div></div></div>';
  try{
    const d=await A('listRecentViews',[T]),items=d.materials||[];
    document.getElementById('recentCount').textContent=items.length+'개';
    const box=document.getElementById('recentCards');
    if(!items.length){box.innerHTML='<div class="panel favorite-empty"><b>최근 본 자료가 없습니다.</b><p>자료를 열어보면 여기에 최근 본 순서대로 표시됩니다.</p></div>';return}
    box.innerHTML=items.map(m=>'<article class="card" style="cursor:pointer" onclick="openMaterialById(\''+E(m.id).replace(/'/g,"&#039;")+'\',\'\',this)"><div class="card-top"><div class="tag">'+E(m.category||'기타')+'</div><span class="meta">'+E(m.viewedAt||'')+'</span></div><h3><button type="button" class="material-title-button">'+E(m.title||'제목 없음')+'</button></h3><p>'+E(m.description||'')+'</p><div class="meta">'+E(m.author||'')+(m.year?' · '+E(m.year):'')+' · 조회 '+Number(m.views||0)+'</div></article>').join('');
  }catch(e){document.getElementById('recentCards').innerHTML='<div class="notice error">'+E(e.message)+'</div>'}
}
async function loadFavorites(){
  try{const d=await A('listFavorites',[T]),items=Array.isArray(d.materials)?d.materials:[];FAVS=new Set((d.ids||items.map(m=>m.id)).map(String))}catch(e){FAVS=new Set()}
}
async function toggleFavorite(id,btn){
  if(!ME)return alert('로그인이 필요합니다.');
  try{if(FAVS.has(String(id))){await A('removeFavorite',[T,id]);FAVS.delete(String(id))}else{await A('addFavorite',[T,id]);FAVS.add(String(id))}const active=FAVS.has(String(id));if(btn){btn.textContent=active?'★':'☆';btn.classList.toggle('active',active);btn.title=active?'내 보관함에서 제거':'내 보관함에 저장';btn.setAttribute('aria-label',btn.title);btn.setAttribute('aria-pressed',String(active))}}catch(e){alert(e.message||'저장 처리 중 오류가 발생했습니다.')}
}
async function myPage(){
  nav('saved');
  document.getElementById('app').innerHTML='<div class="container"><div class="title"><h2>내 보관함</h2><span class="meta" id="myMaterialCount"></span></div><div class="material-tabs"><button id="favTab" class="active" onclick="switchMyMaterialTab(\'favorite\')">보관한 자료</button><button id="recentTab" onclick="switchMyMaterialTab(\'recent\')">최근 본 자료</button></div><div class="cards" id="myMaterialCards"><div class="notice">불러오는 중...</div></div></div>';
  await loadFavorites();
  switchMyMaterialTab('favorite');
}
async function switchMyMaterialTab(tab){
  const box=document.getElementById('myMaterialCards');
  if(!box)return;
  document.getElementById('favTab')?.classList.toggle('active',tab==='favorite');
  document.getElementById('recentTab')?.classList.toggle('active',tab==='recent');
  box.innerHTML='<div class="notice">불러오는 중...</div>';
  try{
    const d=await A(tab==='favorite'?'listFavorites':'listRecentViews',[T]),items=d.materials||[];
    document.getElementById('myMaterialCount').textContent=items.length+'개';
    if(tab==='favorite'){
      FAVS=new Set((d.ids||[]).map(String));
      if(!items.length){box.innerHTML='<div class="panel favorite-empty"><b>보관한 자료가 없습니다.</b><p>마음에 드는 자료의 ☆를 눌러 내 보관함에 저장해보세요.</p></div>';return}
      box.innerHTML=items.map(m=>'<article class="card" style="cursor:pointer" onclick="openMaterialById(\''+E(m.id).replace(/'/g,"&#039;")+'\',\'\',this)"><div class="card-top"><div class="tag">'+E(m.category||'기타')+'</div><button class="favorite-btn active" type="button" aria-label="내 보관함에서 제거" aria-pressed="true" title="내 보관함에서 제거" onclick="event.stopPropagation();toggleFavorite(\''+E(m.id).replace(/'/g,"&#039;")+'\',this).then(()=>switchMyMaterialTab(\'favorite\'))">★</button></div><h3><button type="button" class="material-title-button">'+E(m.title||'제목 없음')+'</button></h3><p>'+E(m.description||'')+'</p><div class="meta">'+E(m.author||'')+(m.year?' · '+E(m.year):'')+' · 조회 '+Number(m.views||0)+'</div></article>').join('');
    }else{
      if(!items.length){box.innerHTML='<div class="panel favorite-empty"><b>최근 본 자료가 없습니다.</b><p>자료를 열어보면 여기에 최근 본 순서대로 표시됩니다.</p></div>';return}
      box.innerHTML=items.map(m=>'<article class="card" style="cursor:pointer" onclick="openMaterialById(\''+E(m.id).replace(/'/g,"&#039;")+'\',\'\',this)"><div class="card-top"><div class="tag">'+E(m.category||'기타')+'</div><span class="meta">'+E(m.viewedAt||'')+'</span></div><h3><button type="button" class="material-title-button">'+E(m.title||'제목 없음')+'</button></h3><p>'+E(m.description||'')+'</p><div class="meta">'+E(m.author||'')+(m.year?' · '+E(m.year):'')+' · 조회 '+Number(m.views||0)+'</div></article>').join('');
    }
  }catch(e){box.innerHTML='<div class="notice error">'+E(e.message)+'</div>'}
}
function readSearchState(){
  const state=window.__gmcSearchState||{};
  return {
    q:document.getElementById('q')?.value??state.q??'',
    category:state.category||'',
    sort:document.getElementById('searchSort')?.value||state.sort||'date',
    language:document.getElementById('filterLanguage')?.value??state.language??'',
    year:document.getElementById('filterYear')?.value??state.year??''
  };
}
function persistSearchState(){
  const state=readSearchState();
  window.__gmcSearchState=state;
  try{sessionStorage.setItem('gmcArchiveSearchState',JSON.stringify(state))}catch(e){}
}
function restoreSearchState(){
  let saved=window.__gmcSearchState||{};
  try{saved={...saved,...JSON.parse(sessionStorage.getItem('gmcArchiveSearchState')||'{}')}}catch(e){}
  window.__gmcSearchState={q:saved.q||'',category:saved.category||'',sort:saved.sort||'date',language:saved.language||'',year:saved.year||''};
  const input=document.getElementById('q'),sort=document.getElementById('searchSort');
  if(input)input.value=window.__gmcSearchState.q;
  if(sort)sort.value=window.__gmcSearchState.sort;
}
async function search(category, restoring=false){
  const state=readSearchState();
  if(category!==undefined)state.category=category||'';
  if(state.category===undefined)state.category='';
  const q=(document.getElementById('q')?.value||state.q||'').trim();
  state.q=q;
  const cards=document.getElementById('cards'), count=document.getElementById('heroResultCount');
  const sortSelect=document.getElementById('searchSort');
  const languageSelect=document.getElementById('filterLanguage');
  const yearSelect=document.getElementById('filterYear');
  if(sortSelect&&state.sort)sortSelect.value=state.sort;
  if(languageSelect&&state.language)languageSelect.value=state.language;
  if(yearSelect&&state.year)yearSelect.value=state.year;
  window.__gmcSearchState=state;
  if(!restoring)persistSearchState();
  if(!cards)return;
  cards.innerHTML='<div class="notice">검색 중...</div>';
  try{
    let items;
    if(HOME_DATA_LOADED)items=[...ARCHIVE_MATERIALS];
    else{const d=await A('listMaterials',[T,{q,category:state.category}]);items=d.materials||d.items||d.data||[]}
    if(!Array.isArray(items))items=[];
    const query=q.toLowerCase();
    if(query)items=items.filter(m=>[m.title,m.description,m.author,m.fileName].some(v=>String(v||'').toLowerCase().includes(query)));
    if(state.category)items=items.filter(m=>String(m.category||'').includes(state.category));
    const languageOf=m=>String(m.language||m.lang||m.langauge||m['언어']||'').trim();
    const yearOf=m=>{const v=String(m.year||m['작성연도']||'').trim();const match=v.match(/(19|20)[0-9]{2}/);return match?match[0]:''};
    const languages=[...new Set(items.map(languageOf).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko'));
    const years=[...new Set(items.map(yearOf).filter(Boolean))].sort((a,b)=>Number(b)-Number(a));
    if(languageSelect){
      const selected=state.language||languageSelect.value||'';
      languageSelect.innerHTML='<option value="">전체 언어</option>'+languages.map(v=>'<option value="'+E(v)+'">'+E(v)+'</option>').join('');
      languageSelect.value=languages.includes(selected)?selected:'';
      state.language=languageSelect.value;
    }
    if(yearSelect){
      const selected=state.year||yearSelect.value||'';
      yearSelect.innerHTML='<option value="">전체 연도</option>'+years.map(v=>'<option value="'+E(v)+'">'+E(v)+'년</option>').join('');
      yearSelect.value=years.includes(selected)?selected:'';
      state.year=yearSelect.value;
    }
    if(languageSelect?.value)items=items.filter(m=>languageOf(m)===languageSelect.value);
    if(yearSelect?.value)items=items.filter(m=>yearOf(m)===yearSelect.value);
    const sort=sortSelect?.value||state.sort||(q?'related':'date');
    if(sortSelect)sortSelect.value=sort;
    state.q=q;state.sort=sort;window.__gmcSearchState=state;
    try{sessionStorage.setItem('gmcArchiveSearchState',JSON.stringify(state))}catch(e){}
    items=[...items];
    items.sort((a,b)=>{
      if(sort==='title')return String(a.title||a.name||'').localeCompare(String(b.title||b.name||''),'ko');
      if(sort==='views')return Number(b.views||0)-Number(a.views||0);
      if(sort==='comments')return Number(b.commentCount||0)-Number(a.commentCount||0);
      if(sort==='year')return Number(b.year||0)-Number(a.year||0);
      if(sort==='date'){
        const timestamp=v=>{
          const raw=String(v??'').trim();if(!raw)return null;
          let m=raw.match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})(?:[, T]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
          let y,mo,d,h=0,mi=0,se=0;
          if(m){y=+m[1];mo=+m[2];d=+m[3];h=+(m[4]||0);mi=+(m[5]||0);se=+(m[6]||0);}
          else{m=raw.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})(?:[, T]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);if(!m)return null;mo=+m[1];d=+m[2];y=+m[3];h=+(m[4]||0);mi=+(m[5]||0);se=+(m[6]||0);}
          if(mo<1||mo>12||d<1||d>31||h>23||mi>59||se>59)return null;
          const dt=new Date(Date.UTC(y,mo-1,d,h,mi,se));
          if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==mo-1||dt.getUTCDate()!==d)return null;
          return dt.getTime();
        };
        const da=timestamp(a.date||a.createdAt),db=timestamp(b.date||b.createdAt);
        if(da===null&&db===null)return 0;if(da===null)return 1;if(db===null)return -1;return db-da;
      }
      return 0;
    });
    if(count){
      const parts=[];
      if(q)parts.push("'"+q+"' 검색");
      if(state.category)parts.push(state.category);
      if(state.language)parts.push(state.language);
      if(state.year)parts.push(state.year+'년');
      count.textContent=(parts.length?parts.join(' · ')+' 결과 ':'전체 자료 ')+items.length+'건';
    }
    if(!items.length){cards.innerHTML='<div class="notice">조건에 맞는 자료가 없습니다. 필터를 바꾸거나 초기화해 보세요.</div>';return}
    cards.innerHTML=items.map(m=>`
      <article class="card" style="cursor:pointer" onclick="openMaterialById('${E(m.id||m.materialId||m.ID||'').replace(/'/g,"&#039;")}','${E(m.url||m.viewUrl||m.driveUrl||m.webViewLink||'').replace(/'/g,"&#039;")}',this)">
        <div class="card-top"><div class="tag">${E(m.category||'기타')}</div><button class="favorite-btn ${FAVS.has(String(m.id||m.materialId||m.ID||''))?'active':''}" type="button" aria-label="${FAVS.has(String(m.id||m.materialId||m.ID||''))?'내 보관함에서 제거':'내 보관함에 저장'}" aria-pressed="${FAVS.has(String(m.id||m.materialId||m.ID||''))}" title="${FAVS.has(String(m.id||m.materialId||m.ID||''))?'내 보관함에서 제거':'내 보관함에 저장'}" onclick="event.stopPropagation();toggleFavorite('${E(m.id||m.materialId||m.ID||'').replace(/'/g,"&#039;")}',this)">${FAVS.has(String(m.id||m.materialId||m.ID||''))?'★':'☆'}</button></div>
        <h3><button type="button" class="material-title-button">${E(m.title||m.name||'제목 없음')}</button></h3>
        <p>${E(m.description||m.content||'')}</p>
        <div class="meta">${E(m.author||m.writer||'')} ${m.year?'· '+E(m.year):''} · 조회 ${Number(m.views||0)} · 댓글 ${Number(m.commentCount||0)}</div>
      </article>`).join('');
    const sharedId=new URLSearchParams(window.location.search).get('material');
    if(sharedId&&!window.__gmcSharedMaterialOpened){
      const match=items.find(m=>String(m.id||m.materialId||m.ID||'')===String(sharedId));
      if(match){window.__gmcSharedMaterialOpened=true;openMaterialById(String(sharedId),match.url||match.viewUrl||match.driveUrl||match.webViewLink||'',null)}
    }
  }catch(e){if(count)count.textContent='';cards.innerHTML='<div class="notice error">'+E(e.message)+'</div>'}
}
function resetArchiveFilters(){
  const language=document.getElementById('filterLanguage'),year=document.getElementById('filterYear');
  if(language)language.value='';if(year)year.value='';
  window.__gmcSearchState={...(window.__gmcSearchState||{}),language:'',year:''};
  search();
}



const OPS_TAB_NAMES = ['회원명단','MK 명단','지부현황','지역선교부 코디','행사관리','사무실 예약','업무관리','운영위원회','사무실 비품대장'];
let OPS_TAB_INFO=[],OPS_CURRENT_TAB='대시보드',OPS_HEADERS=[],OPS_RECORDS=[],OPS_EDIT_ROW=null,OPS_READ_ONLY=false;

function opsToggleMenu(){
 const menu=document.getElementById('opsTabs'),button=document.getElementById('opsMenuToggle'),label=document.getElementById('opsMenuCurrent');
 if(!menu||!button)return;const expanded=menu.hidden;menu.hidden=!expanded;button.setAttribute('aria-expanded',String(expanded));button.classList.toggle('expanded',expanded);if(label)label.textContent=expanded?'메뉴 접기':'다른 메뉴 보기';
}
function opsCollapseMenuOnMobile(){
 if(window.matchMedia&&window.matchMedia('(max-width: 760px)').matches){
  const menu=document.getElementById('opsTabs');
  if(menu&&!menu.hidden)opsToggleMenu();
 }
}
async function opsDashboard(selected){
  if(!ME||ME.role!=='관리자')return;
  nav('ops');
  selected=selected||'조직관리';
  if(selected==='결제 요청서')selected='재정 요청서';if(selected==='결제 목록')selected='재정 목록';
  document.getElementById('app').innerHTML=
    '<div class="container admin-page ops-page">'+
      '<div class="admin-head ops-page-head"><div><h2>운영 대시보드</h2></div></div>'+
      '<button type="button" class="ops-menu-toggle expanded" id="opsMenuToggle" aria-expanded="true" onclick="opsToggleMenu()"><span>운영 메뉴</span><span class="ops-menu-toggle-current" id="opsMenuCurrent">메뉴 접기</span><span class="ops-menu-toggle-arrow">⌄</span></button>'+
      '<div id="opsTabs" class="ops-menu-groups" role="tablist" aria-label="운영 대시보드 메뉴"></div>'+
      '<div id="opsContent" class="ops-content"><div class="notice">불러오는 중</div></div>'+
    '</div>';
  const content=document.getElementById('opsContent');
  if(!content)return;
  try{
    const r=await A('opsListTabs',[T]);
    OPS_TAB_INFO=Array.isArray(r.tabs)?r.tabs:[];
    const menuGroups=[
      {title:'조직 · 인사',items:['조직관리','회원관리']},
      {title:'사역 · 행정',items:['행사관리','업무관리']},
      {title:'시설 · 자산',items:['사무실 예약','사무실 비품대장']},
      {title:'재정',items:['재정 요청서','재정 목록']}
    ];
    document.getElementById('opsTabs').innerHTML=menuGroups.map(group=>
      '<section class="ops-menu-group"><h3>'+group.title+'</h3><div class="ops-menu-items">'+group.items.map(name=>{
        const exists=name==='회원관리'||name==='재정 요청서'||name==='재정 목록'||!!OPS_TAB_INFO.find(x=>x.name===name&&x.exists);
        if(name==='재정 요청서')return '<button type="button" class="ops-tab'+(selected===name?' active':'')+'" onclick="opsPaymentRequest()">재정 요청서</button>';
        if(name==='재정 목록')return '<button type="button" class="ops-tab'+(selected===name?' active':'')+'" onclick="opsPaymentList()">재정 목록</button>';
        if(name==='조직관리')return '<button type="button" class="ops-tab'+((selected==='조직관리'||selected==='지부현황'||selected==='지역선교부 코디')?' active':'')+'" onclick="opsRenderOrganization()">조직관리</button>';
        if(name==='회원관리')return '<button type="button" class="ops-tab'+(selected==='인사관리'?' active':'')+'" onclick="opsRenderHR()">회원관리</button>';
        return '<button type="button" class="ops-tab'+(name===selected?' active':'')+'" '+(!exists?'disabled':'')+' data-tab="'+E(name)+'" onclick="opsOpenTab(this.dataset.tab)">'+E(name)+'</button>';
      }).join('')+'</div></section>'
    ).join('');
    if(selected==='MK 명단'){
      const menu=document.getElementById('opsTabs'),toggle=document.getElementById('opsMenuToggle'),label=document.getElementById('opsMenuCurrent');
      if(menu)menu.hidden=true;
      if(toggle){toggle.classList.remove('expanded');toggle.setAttribute('aria-expanded','false');}
      if(label)label.textContent='다른 메뉴 보기';
      document.querySelector('.ops-page')?.classList.add('ops-mk-focus');
    }
    if(selected==='재정 요청서'){opsPaymentRequest();return;}
    if(selected==='재정 목록'){await opsPaymentList();return;}
    if(selected==='인사관리'){await opsRenderHR();return;}
    if(selected==='조직관리'||selected==='지부현황'||selected==='지역선교부 코디'){await opsRenderOrganization();return;}
    if(!OPS_TAB_NAMES.includes(selected)||!OPS_TAB_INFO.some(x=>x.name===selected&&x.exists)){await opsRenderOrganization();return;}
    await opsOpenTab(selected);
  }catch(e){
    const target=document.getElementById('opsContent');
    if(target)target.innerHTML='<div class="panel ops-error"><h3>운영 데이터를 불러오지 못했습니다.</h3><p>'+E(e.message)+'</p><button class="btn light" onclick="opsDashboard()">다시 시도</button></div>';
  }
}

// Operational unit key: branch + unit number, not a family-link ID.
function opsMembershipSummary(section){
  const headers=section?.headers||[], records=section?.records||[];
  const nameIndex=headers.findIndex(h=>/성명|^이름$/.test(String(h||'')));
  const branchIndex=hrBranchIndex(headers),unitIndex=headers.findIndex(h=>/유닛/.test(String(h||'')));
  const areaIndex=headers.findIndex(h=>/사역지역|사역 지역|^선교사역$/.test(String(h||'')));
  const valid=nameIndex>=0&&branchIndex>=0&&unitIndex>=0;
  const groups=new Map(), units=new Map();
  let totalMembers=0,missingUnits=0;
  if(valid)for(const row of records){
    const v=row.values||[],name=String(v[nameIndex]??'').trim();if(!name)continue;
    totalMembers++;
    const branch=String(v[branchIndex]??'').normalize('NFC').trim()||'미분류',unit=String(v[unitIndex]??'').trim();
    if(!groups.has(branch))groups.set(branch,{branch,members:0,units:0,missing:0});
    const g=groups.get(branch);g.members++;
    if(!unit){g.missing++;missingUnits++;continue;}
    const key=JSON.stringify([branch,unit]);
    if(!units.has(key)){units.set(key,{branch,unit,areas:new Set()});g.units++;}
    const area=String(areaIndex>=0?v[areaIndex]??'':'').trim();
    if(area)units.get(key).areas.add(area==='뻐때인'?'뻐떼인':area);
  }
  const empty=branch=>({branch,members:0,units:0,missing:0});
  const regular=['1지부','2지부','3지부','4지부','5지부'].map(b=>groups.get(b)||empty(b));
  const regularTotal=regular.reduce((a,b)=>({members:a.members+b.members,units:a.units+b.units,missing:a.missing+b.missing}),{members:0,units:0,missing:0});
  const trainee=groups.get('수습선교사')||empty('수습선교사'),leave=groups.get('휴직')||empty('휴직');
  const other=[...groups.values()].filter(g=>!regular.some(r=>r.branch===g.branch)&&g.branch!=='수습선교사'&&g.branch!=='휴직');
  const regionUnits=new Map();
  for(const u of units.values()){
    const area=u.areas.size===1?[...u.areas][0]:u.areas.size>1?'복수 지역':'미기재';
    regionUnits.set(area,(regionUnits.get(area)||0)+1);
  }
  return {valid,totalMembers:valid?totalMembers:Number(section?.count||0),totalUnits:units.size,missingUnits,regular,regularTotal,trainee,leave,other,groups,regionUnits};
}
function opsMembershipBreakdown(s){
  if(!s.valid)return '<p class="ops-membership-unavailable">회원명단의 소속·유닛 열을 확인할 수 없어 구분별 집계를 표시하지 않습니다.</p>';
  const count=r=>'<strong>'+Number(r.members||0).toLocaleString()+'명</strong><span>'+r.units+'유닛</span>';
  const categories=[{name:'1–5지부',className:'regular',...s.regularTotal},{name:'수습선교사',className:'trainee',...s.trainee},{name:'휴직',className:'leave',...s.leave},...s.other.map(g=>({name:g.branch,className:'other',...g}))];
  return '<section class="ops-membership" aria-label="소속별 회원 현황"><div class="ops-membership-heading"><h4>소속별 현황</h4><small>전체에 수습선교사·휴직 포함</small></div><div class="ops-membership-categories">'+categories.map(c=>'<article class="ops-membership-category '+c.className+'"><small>'+E(c.name)+'</small><div>'+count(c)+'</div></article>').join('')+'</div>'+
    '<div class="ops-membership-branches">'+s.regular.map(g=>'<div><b>'+E(g.branch)+'</b>'+count(g)+'</div>').join('')+'</div>'+
    (s.missingUnits?'<p class="ops-membership-warning">유닛번호 미등록 '+s.missingUnits+'명은 회원 수에 포함되며 유닛 수에서는 제외됩니다.</p>':'')+'</section>';
}

async function opsRenderOverview(){
  if(!ME||ME.role!=='관리자')return;
  OPS_CURRENT_TAB='운영현황';
  OPS_EDIT_ROW=null;
  document.querySelectorAll('.ops-tab').forEach(b=>b.classList.toggle('active',b.textContent==='운영현황'));
  const content=document.getElementById('opsContent');
  if(!content)return;
  content.innerHTML='<div class="notice">운영 현황 집계 중</div>';
  try{
    const r=await A('opsDashboardData',[T]);
    const sections=r.sections||[];
    const get=n=>sections.find(x=>x.name===n)||{name:n,headers:[],records:[],count:0};
    const member=get('회원명단'),mk=get('MK 명단'),branches=get('지부현황'),events=get('행사관리'),reservations=get('사무실 예약'),tasks=get('업무관리'),committee=get('운영위원회'),assets=get('사무실 비품대장');
    const membership=opsMembershipSummary(member);
    const kpis=[
      {label:'전체 회원',value:membership.totalMembers,sub:membership.valid?membership.totalUnits+'유닛 · 수습/휴직 포함':'회원명단',tab:'회원명단',icon:'01'},
      {label:'MK 명단',value:mk.count,sub:'등록된 MK',tab:'MK 명단',icon:'02'},
      {label:'지부',value:branches.records.filter(r=>r.values?.some(v=>/^[1-5]지부$/.test(String(v??'').trim()))).length,sub:'1–5지부 · 수습/휴직 별도',tab:'지부현황',icon:'03'},
      {label:'행사',value:events.count,sub:'등록된 행사',tab:'행사관리',icon:'04'},
      {label:'업무',value:tasks.count,sub:'등록된 업무',tab:'업무관리',icon:'05'}
    ];
    const max=Math.max(1,...sections.map(x=>x.count||0));
    const bars=sections.map(x=>'<button class="ops-chart-row" data-tab="'+E(x.name)+'" onclick="opsOpenTab(this.dataset.tab)"><span class="ops-chart-label">'+E(x.name==='지부현황'?'소속 분류':x.name)+'</span><span class="ops-chart-track"><i style="width:'+Math.max(x.count?3:0,(x.count/max)*100)+'%"></i></span><b>'+Number(x.count||0).toLocaleString()+'</b></button>').join('');
    const statusHeader=tasks.headers.findIndex(h=>/상태|진행|status/i.test(h));
    const statuses={done:0,progress:0,waiting:0,other:0};
    if(statusHeader>=0)tasks.records.forEach(row=>{
      const v=String(row.values[statusHeader]||'').toLowerCase();
      if(/완료|종료|완성|done|complete|closed/.test(v))statuses.done++;
      else if(/진행|중|working|progress|ongoing/.test(v))statuses.progress++;
      else if(/대기|예정|미착수|보류|pending|todo|not started/.test(v))statuses.waiting++;
      else statuses.other++;
    });
    const statusTotal=Object.values(statuses).reduce((a,b)=>a+b,0);
    const statusItems=[['완료',statuses.done,'done'],['진행 중',statuses.progress,'progress'],['대기',statuses.waiting,'waiting'],['기타',statuses.other,'other']];
    const statusHtml=statusHeader<0?'<div class="ops-dash-empty">업무 상태 열이 없어 진행 현황을 표시할 수 없습니다.</div>':
      statusItems.map(x=>'<div class="ops-status-item"><span>'+x[0]+'</span><div class="ops-status-track"><i class="ops-status-'+x[2]+'" style="width:'+(statusTotal?x[1]/statusTotal*100:0)+'%"></i></div><b>'+x[1]+'</b></div>').join('');
    const quick=[{name:'사무실 예약',count:reservations.count},{name:'운영위원회',count:committee.count},{name:'사무실 비품대장',count:assets.count}];
    content.innerHTML=
      '<div class="ops-overview-head"><div><div class="ops-overview-eyebrow">GMC · 29TH TERM</div><h3>운영 현황</h3></div></div>'+
      '<div class="ops-kpi-grid">'+kpis.map(x=>'<button class="ops-kpi-card" data-tab="'+x.tab+'" onclick="opsOpenTab(this.dataset.tab)"><span class="ops-kpi-icon">'+x.icon+'</span><span class="ops-kpi-label">'+x.label+'</span><strong>'+Number(x.value||0).toLocaleString()+'</strong><small>'+x.sub+'</small></button>').join('')+'</div>'+
      '<div class="ops-dash-panel ops-overview-membership">'+opsMembershipBreakdown(membership)+'</div>'+
      '<div class="ops-overview-grid">'+
        '<section class="ops-dash-panel ops-chart-panel"><div class="ops-dash-title"><div><h4>분야별 등록 현황</h4><p>각 관리 탭에 등록된 항목 수</p></div></div><div class="ops-chart-list">'+bars+'</div></section>'+
        '<section class="ops-dash-panel ops-status-panel"><div class="ops-dash-title"><div><h4>업무 진행 현황</h4><p>업무관리의 상태 항목 기준</p></div><strong>'+tasks.count+'</strong></div><div class="ops-status-list">'+statusHtml+'</div></section>'+
      '</div>'+
      '<div class="ops-quick-grid">'+quick.map(x=>'<button class="ops-quick-card" data-tab="'+x.name+'" onclick="opsOpenTab(this.dataset.tab)"><span>'+x.name+'</span><b>'+Number(x.count||0).toLocaleString()+'</b></button>').join('')+'</div>';
  }catch(e){
    content.innerHTML='<div class="panel ops-error"><h3>운영 현황을 집계하지 못했습니다.</h3><p>'+E(e.message)+'</p><button class="btn light" onclick="opsRenderOverview()">다시 시도</button></div>';
  }
}

let HR_STATE={people:[],researchNames:new Set(),mk:[],mkHeaders:[],families:[],mode:'전체',branch:'전체',query:'',selected:null,sort:'name-asc'};
const MEMBER_BRANCHES=['1지부','2지부','3지부','4지부','5지부','수습선교사','휴직'];
function memberBranchOptions(value=''){
 const current=String(value??'');
 const branches=[...MEMBER_BRANCHES];
 if(current&&!branches.includes(current))branches.push(current);
 return '<option value="">지부 선택</option>'+branches.map(branch=>
  '<option value="'+E(branch)+'"'+(branch===current?' selected':'')+'>'+E(branch)+'</option>'
 ).join('');
}
function hrMemberFields(headers,prefix,values=[]){
 const branchIndex=hrBranchIndex(headers);
 return headers.map((header,index)=>{
  if(/No\.?|유닛/i.test(header))return '';
  const id=prefix+index;
  const value=values[index]??'';
  const multi=/내용|비고|메모|설명|주소|업무|사역/.test(header)&&!/시작일|파송일/.test(header);
  let control;
  if(index===branchIndex)control='<select id="'+id+'">'+memberBranchOptions(value)+'</select>';
  else if(multi)control='<textarea id="'+id+'" rows="2">'+E(value)+'</textarea>';
  else control='<input id="'+id+'" type="'+(/전화|연락처/.test(header)?'tel':'text')+'" value="'+E(value)+'"'+(/성명|^이름$/.test(header)?' required':'')+'>';
  return '<label class="hr-edit-field"><span>'+E(index===branchIndex?'소속 지부':header)+'</span>'+control+'</label>';
 }).join('');
}
function hrNorm(v){return String(v??'').normalize('NFC').toLowerCase().replace(/[\s\u200B\u2060·ㆍ,，、/]+/g,'');}
function hrFamilyGroups(){
 const map=new Map();
 HR_STATE.families.forEach(x=>{if(!map.has(x.familyId))map.set(x.familyId,[]);map.get(x.familyId).push(x);});
 return [...map.entries()].map(([id,members])=>({id,members,head:members.find(x=>x.isHead)||members[0]}));
}
function hrFamilyFor(name){return hrFamilyGroups().find(g=>g.members.some(x=>x.name===name));}
function hrOpenPerson(name){
 const person=HR_STATE.people.find(x=>x.name===name);
 if(person)hrShowPerson(person);
}
function hrShowPerson(p,saved=false){
 const family=hrFamilyFor(p.name),adultNames=family?family.members.map(x=>x.name):[p.name];
 const familyAdults=adultNames.map(n=>HR_STATE.people.find(x=>x.name===n)||{name:n,role:'유닛 구성원'});
 const kids=HR_STATE.mk.filter(k=>{const parents=String(k.parent||'').split(/[,，、/&+·\n]+/).map(hrNorm).filter(Boolean);return parents.length>0&&adultNames.some(n=>parents.includes(hrNorm(n)));});
 const fields=p.headers.map((h,i)=>({h,v:(/직책/.test(String(h))&&!String(p.v[i]||'').trim()?p.role:(p.v[i]||'')),i})).filter(x=>!/No\.?|유닛/i.test(x.h));
 const fieldsHtml=fields.map(x=>'<div class="hr-detail-field"><small>'+E(x.h)+'</small><b>'+E(x.v)+'</b></div>').join('');
 const adultHtml=familyAdults.map(x=>{const rel=x.name===p.name?'본인':(x.name===family?.head?.name?'배우자 · 유닛 대표':(family.members.find(m=>m.name===x.name)?.relationship||'가족'));return '<div class="hr-child"><b>'+E(x.name)+'</b><span>'+E(rel)+'</span><small>'+E(x.role||'')+'</small></div>';}).join('');
 const familyHtml=(adultHtml||'')+(kids.length?kids.map(k=>'<div class="hr-child"><b>'+E(k.name)+'</b><span>'+E(k.birth||'출생연도 미입력')+'</span><small>'+E((String(k.resident||'').trim().toUpperCase()==='O'?'미얀마 거주':String(k.resident||'').trim().toUpperCase()==='X'?'해외 거주':k.resident||''))+'</small></div>').join(''):'');
 const unitId=family?family.id:'PERSON:'+p.name;
 const movementHtml='<section class="hr-movement-box"><h4>안식년 이력 <button class="btn light" onclick="hrMovementForm(\''+E(unitId)+'\',\'안식년\')">＋ 등록</button></h4><div id="hrMovement-sabbatical">불러오는 중...</div><h4>임시귀국 이력 <button class="btn light" onclick="hrMovementForm(\''+E(unitId)+'\',\'임시귀국\')">＋ 등록</button></h4><div id="hrMovement-return">불러오는 중...</div><div id="hrMovementForm"></div></section>';
 let modal=document.getElementById('hrPersonModal');
 if(!modal){modal=document.createElement('div');modal.id='hrPersonModal';modal.className='hr-modal';modal.onclick=e=>{if(e.target===modal)hrClosePerson();};document.body.appendChild(modal);}
 const editFields=hrMemberFields(p.headers,'hrEditField',p.v);
 modal.innerHTML='<div class="hr-modal-card hr-member-detail-modal" role="dialog" aria-modal="true" aria-label="회원 상세 정보"><div class="hr-detail-head"><div><small>MEMBER PROFILE</small><h3>'+E(p.name)+'</h3><p>'+E(p.branch)+'</p></div><button class="btn light ops-small-btn" onclick="hrClosePerson()">닫기 ✕</button></div><div id="hrProfileTabs" class="hr-profile-tabs" role="tablist" aria-label="회원 상세 메뉴"><button type="button" id="hrProfileBasicTab" class="ops-tab active" role="tab" aria-selected="true" aria-controls="hrReadPanel" onclick="hrSwitchPersonTab(0)">회원 정보</button><button type="button" id="hrProfileHistoryTab" class="ops-tab" role="tab" aria-selected="false" aria-controls="hrHistoryPanel" onclick="hrSwitchPersonTab(1)">선교 연혁</button></div><section id="hrReadPanel" role="tabpanel" aria-labelledby="hrProfileBasicTab"><div class="hr-detail-section-head"><h4>회원 정보</h4><button class="hr-edit-link" id="hrEditToggle" onclick="hrToggleEdit()"><span>✎</span> 정보 수정</button></div>'+(saved?'<div class="notice ok" role="status">변경사항을 저장했습니다.</div>':'')+'<div class="hr-detail-grid">'+fieldsHtml+'</div><div class="hr-family"><h4>유닛 구성원</h4>'+(familyHtml||'<p class="hr-empty">등록된 유닛 구성원 정보가 없습니다.</p>')+'</div>'+movementHtml+'</section><section id="hrHistoryPanel" role="tabpanel" aria-labelledby="hrProfileHistoryTab" hidden><div id="hrHistoryContent"></div></section><section id="hrEditPanel" hidden><h4>회원 정보 수정</h4><form class="hr-edit-grid" onsubmit="event.preventDefault();hrSavePerson('+p.rowNumber+')">'+editFields+'<div class="hr-edit-actions"><button type="button" class="btn danger" onclick="hrDeletePerson('+p.rowNumber+')">회원 삭제</button><button type="button" class="btn light" onclick="hrToggleEdit(false)">취소</button><button type="submit" class="btn">변경사항 저장</button></div></form></section></div>';
 modal.dataset.unitId=unitId;modal.dataset.memberId=String(p.memberId||'');modal.classList.add('show');modal.scrollTop=0;document.body.style.overflow='hidden';hrLoadMovements(unitId);
 if(saved)modal.querySelector('#hrEditToggle')?.focus({preventScroll:true});
}


function hrSwitchPersonTab(history){
 const modal=document.getElementById('hrPersonModal');
 if(!modal||!modal.classList.contains('show')||!ME||ME.role!=='관리자')return;
 const read=modal.querySelector('#hrReadPanel'),panel=modal.querySelector('#hrHistoryPanel'),edit=modal.querySelector('#hrEditPanel');
 if(!read||!panel||!edit||!edit.hidden)return;
 read.hidden=!!history;panel.hidden=!history;
 for(const [id,selected] of [['hrProfileBasicTab',!history],['hrProfileHistoryTab',!!history]]){
  const btn=modal.querySelector('#'+id);if(btn){btn.classList.toggle('active',selected);btn.setAttribute('aria-selected',String(selected));}
 }
 if(history)hrLoadPersonHistory(modal);
}
function hrRenderPersonHistory(h){
 if(!h||!h.body)return '<div class="hr-empty">등록된 선교 연혁 자료가 없습니다.</div>';
 const fields=[
  [h.individualDateConfirmed?'본인 미얀마 입국일 (기록 기준)':'유닛 입국일 (개인별 확인 필요)',h.unitEntryDate],
  ['파송교회·기관 (기록 당시)',h.sending],
  ['주요 사역지역 (기록 당시)',h.area],
  ['주사역 (유닛 기록)',h.primary],
  ['특기·사역 경험 (유닛 기록)',h.specialties],
  ['학력·훈련 (유닛 기록)',h.training],
  ['향후 계획 (기록 당시)',h.plans]
 ].filter(x=>String(x[1]||'').trim());
 const fieldHtml=fields.map(x=>'<div class="hr-detail-field"><small>'+E(x[0])+'</small><b>'+E(x[1])+'</b></div>').join('');
 return '<section class="hr-history-summary"><h4>'+E(h.title||'선교 연혁')+'</h4><p class="hr-history-meta">'+E(h.period||'기록 당시')+' · 유닛별 역사 기록이며 현재 사역과 다를 수 있습니다.</p><div class="hr-detail-grid hr-history-grid">'+fieldHtml+'</div></section><section class="hr-history-original"><h4>연혁 원문</h4><p class="hr-history-meta">출처: '+E(h.source||'')+'</p><div class="hr-history-text">'+E(h.body)+'</div></section>';
}
async function hrLoadPersonHistory(modal){
 const host=modal?.querySelector('#hrHistoryContent');
 if(!host||host.dataset.loaded==='1'||host.dataset.loading==='1')return;
 const id=modal.dataset.memberId;
 if(!id){host.innerHTML='<div class="notice error">회원 식별 정보를 불러오지 못했습니다. 회원관리 목록을 다시 열어 주세요.</div>';return;}
 host.dataset.loading='1';host.innerHTML='<div class="notice">선교 연혁을 불러오는 중입니다.</div>';
 try{
  const r=await A('memberHistoryGet',[T,id]);
  if(!host.isConnected)return;
  host.innerHTML=hrRenderPersonHistory(r.history);host.dataset.loaded='1';
 }catch(e){
  if(host.isConnected)host.innerHTML='<div class="notice error">'+E(e.message)+'</div><button type="button" class="btn light" onclick="hrLoadPersonHistory(document.getElementById(\'hrPersonModal\'))">다시 시도</button>';
 }finally{delete host.dataset.loading;}
}

const HR_MOVEMENT_CACHE=window.HR_MOVEMENT_CACHE||(window.HR_MOVEMENT_CACHE={});
async function hrGetMovementItems(unitId,force){
 if(!force&&Array.isArray(HR_MOVEMENT_CACHE[unitId]))return HR_MOVEMENT_CACHE[unitId];
 const r=await A('unitMovementGet',[T,unitId]);HR_MOVEMENT_CACHE[unitId]=r.records||[];return HR_MOVEMENT_CACHE[unitId];
}
function hrCurrentMovementForm(unitId){
 const modal=document.getElementById('hrPersonModal');
 if(!modal?.classList.contains('show')||modal.dataset.unitId!==String(unitId))return null;
 return modal.querySelector('#hrMovementForm');
}
async function hrLoadMovements(unitId,force){
 const form=hrCurrentMovementForm(unitId);if(!form)return;
 let items;
 try{items=await hrGetMovementItems(unitId,!!force);}
 catch(e){
  if(form!==hrCurrentMovementForm(unitId))return;
  for(const id of ['hrMovement-sabbatical','hrMovement-return']){
   const host=document.getElementById(id);if(!host)continue;
   const retry=document.createElement('button');
   retry.type='button';retry.textContent='다시 시도';
   retry.onclick=()=>hrLoadMovements(unitId,true);
   host.replaceChildren('이력을 불러오지 못했습니다. ',retry);
  }
  return;
 }
 if(form!==hrCurrentMovementForm(unitId))return;
 for(const [type,id] of [['안식년','hrMovement-sabbatical'],['임시귀국','hrMovement-return']]){
  const host=document.getElementById(id);if(!host)continue;
  const rows=items.filter(x=>x.type===type).sort((a,b)=>String(b.startDate||b.returnDate||'').localeCompare(String(a.startDate||a.returnDate||'')));
  host.innerHTML=rows.length?rows.map(x=>'<div class="hr-movement-item"><b>'+E(type==='안식년'?(x.startDate||'')+' ~ '+(x.endDate||''):(x.returnDate||'')+' ~ '+(x.backDate||''))+'</b><p>'+E(x.purpose||x.note||'')+'</p><button onclick="hrMovementForm(\''+E(unitId)+'\',\''+type+'\',\''+E(x.id)+'\')">수정</button> <button onclick="hrMovementDelete(\''+E(unitId)+'\',\''+E(x.id)+'\')">삭제</button></div>').join(''):'<p class="hr-empty">등록된 이력이 없습니다.</p>';
 }
}
async function hrMovementForm(unitId,type,id){
 const h=hrCurrentMovementForm(unitId);if(!h||h.dataset.saving)return;
 let items;
 try{items=await hrGetMovementItems(unitId);}
 catch(e){if(h===hrCurrentMovementForm(unitId))h.textContent='이력을 불러오지 못했습니다. 다시 시도해 주세요.';return;}
 if(h!==hrCurrentMovementForm(unitId)||h.dataset.saving)return;
 const old=items.find(x=>x.id===id)||{},s=type==='안식년';
 h.innerHTML='<div class="hr-movement-form"><h4>'+type+' 등록/수정</h4>'+(s?'<label>시작일 <input id="hmStart" type="date" value="'+E(old.startDate||'')+'"></label><label>종료일 <input id="hmEnd" type="date" value="'+E(old.endDate||'')+'"></label>':'<label>귀국일 <input id="hmReturn" type="date" value="'+E(old.returnDate||'')+'"></label><label>귀국 목적 <input id="hmPurpose" value="'+E(old.purpose||'')+'"></label>')+'<label>미얀마 복귀일 <input id="hmBack" type="date" value="'+E(old.backDate||'')+'"></label><label>비고 <textarea id="hmNote">'+E(old.note||'')+'</textarea></label><button onclick="hrMovementSave(\''+E(unitId)+'\',\''+type+'\',\''+E(id||'')+'\')">저장</button><button onclick="document.getElementById(\'hrMovementForm\').innerHTML=\'\'">취소</button></div>';
}
async function hrMovementSave(unitId,type,id){
 const form=hrCurrentMovementForm(unitId);if(!form||form.dataset.saving)return;
 form.dataset.saving='1';
 const buttons=form.querySelectorAll('button');buttons.forEach(b=>b.disabled=true);
 try{
 const items=await hrGetMovementItems(unitId);
 if(form!==hrCurrentMovementForm(unitId))return;
 const s=type==='안식년',x={id:id||'M'+Date.now(),type,startDate:s?document.getElementById('hmStart').value:'',endDate:s?document.getElementById('hmEnd').value:'',returnDate:s?'':document.getElementById('hmReturn').value,backDate:document.getElementById('hmBack').value,purpose:s?'':document.getElementById('hmPurpose').value,note:document.getElementById('hmNote').value},next=items.filter(v=>v.id!==x.id).concat(x);
 await A('unitMovementSave',[T,unitId,next]);HR_MOVEMENT_CACHE[unitId]=next;if(form===hrCurrentMovementForm(unitId)){form.innerHTML='';await hrLoadMovements(unitId);}
 }catch(e){if(form===hrCurrentMovementForm(unitId))alert('이력을 저장하지 못했습니다. '+e.message);}
 finally{delete form.dataset.saving;buttons.forEach(b=>b.disabled=false);}
}
async function hrMovementDelete(unitId,id){if(!confirm('이 이력을 삭제할까요?'))return;const items=await hrGetMovementItems(unitId),next=items.filter(x=>x.id!==id);await A('unitMovementSave',[T,unitId,next]);HR_MOVEMENT_CACHE[unitId]=next;await hrLoadMovements(unitId);}

function hrToggleEdit(show){
 const read=document.getElementById('hrReadPanel'),edit=document.getElementById('hrEditPanel'),btn=document.getElementById('hrEditToggle');
 if(!read||!edit)return;
 const active=show===undefined?edit.hidden:show;
 if(!active){
  edit.querySelector('form').reset();
  edit.querySelector('.notice.error')?.remove();
 }
 read.hidden=active;
 edit.hidden=!active;
 const tabs=document.getElementById('hrProfileTabs');
 if(tabs)tabs.hidden=active;
 if(active)edit.querySelector('input, select, textarea')?.focus();
 else btn?.focus();
}
async function hrSavePerson(rowNumber){
 const p=HR_STATE.people.find(x=>x.rowNumber===rowNumber);if(!p)return;
 const edit=document.getElementById('hrEditPanel'),form=edit?.querySelector('form');
 if(!form||form.getAttribute('aria-busy')==='true')return;
 edit.querySelector('.notice.error')?.remove();
 const values=p.headers.map((h,i)=>/No\.?|유닛/i.test(h)?(p.v[i]||''):(document.getElementById('hrEditField'+i)?.value??p.v[i]??''));
 const buttons=form.querySelectorAll('button');
 const submit=form.querySelector('[type=submit]');
 form.setAttribute('aria-busy','true');
 buttons.forEach(button=>button.disabled=true);
 submit.textContent='저장 중…';
 try{
  await A('opsUpdateRow',[T,'회원명단',rowNumber,values]);
 }catch(e){
  const msg=document.createElement('div');
  msg.className='notice error';
  msg.setAttribute('role','alert');
  msg.textContent='저장하지 못했습니다: '+e.message;
  edit.prepend(msg);
  return;
 }finally{
  form.removeAttribute('aria-busy');
  buttons.forEach(button=>button.disabled=false);
  submit.textContent='변경사항 저장';
 }
 const updated=hrMemberRecord(p.headers,values,rowNumber,p.memberId);
 const index=HR_STATE.people.indexOf(p);
 if(index>=0)HR_STATE.people[index]=updated;
 if(index>=0&&OPS_CURRENT_TAB==='인사관리'&&document.getElementById('hrResults')){
  const scrollTop=window.scrollY;
  hrRenderList();
  window.scrollTo({top:scrollTop,behavior:'instant'});
 }
 if(edit.isConnected)hrShowPerson(updated,true);
}
function hrClosePerson(){
 const modal=document.getElementById('hrPersonModal');
 if(modal?.querySelector('#hrEditPanel form[aria-busy="true"]'))return;
 modal?.classList.remove('show');
 document.body.style.overflow='';
}
function hrSetMode(mode){HR_STATE.mode=mode;HR_STATE.selected=null;hrRenderList();}
function hrSetBranch(branch){HR_STATE.branch=branch;HR_STATE.selected=null;hrRenderList();}
function hrSetRole(role){HR_STATE.role=role;HR_STATE.selected=null;hrRenderList();}
function hrSetQuery(value){
 if(value===HR_STATE.query)return;
 HR_STATE.query=value;
 hrRenderList(true);
}
function hrSetSort(value){HR_STATE.sort=value;hrRenderList();}
function hrOpenNewPerson(){
 const headers=HR_STATE.people[0]?.headers||[];if(!headers.length)return;
 const modal=document.getElementById('hrPersonModal')||(()=>{const x=document.createElement('div');x.id='hrPersonModal';x.className='hr-modal';x.onclick=e=>{if(e.target===x)hrClosePerson();};document.body.appendChild(x);return x;})();
 const fields=hrMemberFields(headers,'hrNewField');
 modal.innerHTML='<div class="hr-modal-card hr-member-detail-modal" role="dialog" aria-modal="true"><div class="hr-detail-head"><div><small>NEW MEMBER & FAMILY</small><h3>신규 회원·가족 등록</h3><p>회원 정보를 입력한 뒤 배우자와 자녀 정보를 함께 등록할 수 있습니다.</p></div><button class="btn light ops-small-btn" onclick="hrClosePerson()">닫기 ✕</button></div><form id="hrNewMemberForm" onsubmit="event.preventDefault();hrCreatePerson()"><h4 class="hr-new-section-title">① 회원 정보</h4><div class="hr-edit-grid">'+fields+'</div><div class="hr-new-family-box"><h4 class="hr-new-section-title">② 배우자 정보 <small>(선택)</small></h4><label class="hr-edit-field"><span>배우자 이름</span><input id="hrNewSpouse" type="text" placeholder="배우자 이름"></label><p class="hr-new-hint">배우자가 이미 GMC 회원이면 기존 회원과 가족관계를 연결합니다. 회원이 아니어도 유닛 구성원으로 등록할 수 있습니다.</p><h4 class="hr-new-section-title">③ 자녀(MK) 정보 <small>(선택)</small></h4><div id="hrNewChildren"></div><button type="button" class="btn light" onclick="hrAddChildRow()">＋ 자녀 추가</button></div><div class="hr-edit-actions"><button type="button" class="btn light" onclick="hrClosePerson()">취소</button><button type="submit" class="btn">회원·가족 함께 등록</button></div><div id="hrNewMemberMsg"></div></form></div>';
 hrAddChildRow();modal.classList.add('show');document.body.style.overflow='hidden';
}
function hrAddChildRow(){
 const host=document.getElementById('hrNewChildren');if(!host)return;
 const row=document.createElement('div');row.className='hr-new-child-row';
 row.innerHTML='<label class="hr-edit-field"><span>자녀 이름</span><input data-child-name type="text" placeholder="이름"></label><label class="hr-edit-field"><span>출생연도</span><input data-child-birth type="number" min="1900" max="2100" placeholder="예: 2015"></label><label class="hr-edit-field"><span>거주 여부</span><select data-child-resident><option value="">선택</option><option value="O">미얀마 거주</option><option value="X">해외 거주</option></select></label><button type="button" class="btn light hr-child-remove" onclick="this.parentElement.remove()">삭제</button>';
 host.appendChild(row);
}
async function hrCreatePerson(){
 const headers=HR_STATE.people[0]?.headers||[];
 const values=headers.map((h,i)=>/No\.?|유닛/i.test(h)?'':(document.getElementById('hrNewField'+i)?.value||''));
 const nameIndex=headers.findIndex(h=>/성명|이름/.test(h)),name=String(values[nameIndex]||'').trim();
 if(!name){alert('회원 이름을 입력하세요.');return;}
 const spouse=String(document.getElementById('hrNewSpouse')?.value||'').trim();
 const children=[...document.querySelectorAll('#hrNewChildren .hr-new-child-row')].map(row=>({name:row.querySelector('[data-child-name]')?.value.trim()||'',birth:row.querySelector('[data-child-birth]')?.value||'',resident:row.querySelector('[data-child-resident]')?.value||''})).filter(x=>x.name);
 const msg=document.getElementById('hrNewMemberMsg');if(msg)msg.innerHTML='<div class="notice">회원과 가족 정보를 저장하고 있습니다.</div>';
 try{
  await A('opsCreateRow',[T,'회원명단',values]);
  if(spouse){
   const familyId='F'+Date.now(),next=HR_STATE.families.filter(x=>x.name!==name&&x.name!==spouse);
   next.push({familyId,name,relationship:'본인',isHead:true},{familyId,name:spouse,relationship:'배우자',isHead:false});
   await A('hrSaveFamilies',[T,next]);
  }
  if(children.length){
   const mh=HR_STATE.mkHeaders,pi=mh.findIndex(h=>/부모|선교사/.test(h)),ni=mh.findIndex(h=>/MK 이름|이름/.test(h)),yi=mh.findIndex(h=>/출생연도|출생 년도/.test(h)),ri=mh.findIndex(h=>/거주 여부|거주/.test(h));
   if(pi<0||ni<0)throw new Error('MK 명단에서 부모/선교사 및 MK 이름 열을 찾지 못했습니다. 회원은 등록되었으므로 MK 명단 열을 확인한 뒤 자녀를 추가해 주세요.');
   for(const child of children){const row=mh.map((h,i)=>i===pi?(spouse?name+', '+spouse:name):i===ni?child.name:i===yi?child.birth:i===ri?child.resident:'');await A('opsCreateRow',[T,'MK 명단',row]);}
  }
  await opsRenderHR();hrClosePerson();
 }catch(e){if(msg)msg.innerHTML='<div class="notice error">'+E(e.message)+'<br>이미 저장된 회원 정보는 유지됩니다. 가족 또는 MK 정보는 다시 확인해 주세요.</div>';}
}
async function hrDeletePerson(rowNumber){
 const p=HR_STATE.people.find(x=>x.rowNumber===rowNumber);if(!p)return;
 if(!confirm(p.name+' 회원을 회원명단에서 삭제할까요? 회원 정보와 해당 회원의 가족관계 기록은 함께 삭제됩니다. 안식년·임시귀국 이력은 별도 기록으로 남을 수 있으니 삭제 후 확인해 주세요.'))return;
 try{await A('opsDeleteRow',[T,'회원명단',rowNumber]);const fam=HR_STATE.families.filter(x=>x.name!==p.name);await A('hrSaveFamilies',[T,fam]);await opsRenderHR();hrClosePerson();}
 catch(e){alert('회원 삭제 중 문제가 발생했습니다: '+e.message);}
}
function hrBranchIndex(headers){const clean=h=>String(h??'').normalize('NFC').replace(/\s+/g,'');const direct=headers.findIndex(h=>/^(지부|소속지부)$/.test(clean(h)));return direct>=0?direct:headers.findIndex(h=>/^(소속|지부명|소속지부명)$/.test(clean(h)));}
function hrResetFilters(){
 Object.assign(HR_STATE,{branch:'전체',role:'전체',query:'',selected:null});
 hrRenderList();
}
function hrRenderList(resultsOnly=false){
 const host=document.getElementById('hrList');if(!host)return;
 if(!HR_STATE.query)HR_STATE.query='';
 const branchOpen=new Map([...(host.dataset.hrFiltered==='yes'?[]:host.querySelectorAll('details[data-hr-branch]'))].map(el=>[el.dataset.hrBranch,el.open]));
 const q=hrNorm(HR_STATE.query),all=HR_STATE.people;
 const rolesOf=p=>String(p.role||'').split(/[·,，、/\n]+/).map(x=>x.trim()).filter(Boolean);
 const branch=HR_STATE.branch=all.some(p=>p.branch===HR_STATE.branch)?HR_STATE.branch:'전체';
 const role=HR_STATE.role=all.some(p=>rolesOf(p).includes(HR_STATE.role))?HR_STATE.role:'전체';
 const inScope=p=>(branch==='전체'||p.branch===branch)&&(role==='전체'||rolesOf(p).includes(role));
 const terms=HR_STATE.query.trim().split(/\s+/).map(hrNorm).filter(Boolean);
 const people=all.filter(p=>inScope(p)&&terms.every(t=>[p.name,p.branch,p.role,p.place,p.major,p.start].some(x=>hrNorm(x).includes(t))));
 const byStart=(a,b,direction)=>{
  const x=hrDateSort(a.start),y=hrDateSort(b.start);
  if(x===y)return a.name.localeCompare(b.name,'ko');
  if(x===null||y===null)return x===null?1:-1;
  return direction*(x-y);
 };
 const sorters={'name-asc':(a,b)=>a.name.localeCompare(b.name,'ko'),'name-desc':(a,b)=>b.name.localeCompare(a.name,'ko'),'start-asc':(a,b)=>byStart(a,b,1),'start-desc':(a,b)=>byStart(a,b,-1),'branch':(a,b)=>a.branch.localeCompare(b.branch,'ko')||a.name.localeCompare(b.name,'ko')};
 people.sort(sorters[HR_STATE.sort]||sorters['name-asc']);
 const modes=['전체','지부별','유닛별'],modeBtns=modes.map(x=>'<button class="hr-mode '+(HR_STATE.mode===x?'active':'')+'" onclick="hrSetMode(\''+x+'\')">'+x+'</button>').join('')+'<button type="button" class="hr-mode" onclick="opsOpenTab(\'MK 명단\')">MK 명단</button>';
 const open=p=>'hrOpenPerson('+E(JSON.stringify(p.name))+')';
 const filtered=!!q||branch!=='전체'||role!=='전체';
 host.dataset.hrFiltered=filtered?'yes':'no';
 const table=rows=>`<div class="directory">
  <div class="dir-head"><span>이름</span><span>지부</span><span>직책</span><span>사역 시작일</span><span>주요 사역</span></div>
  ${rows.map(p=>`<button type="button" class="dir-row" onclick="${open(p)}">
   <b>${E(p.name)}</b><span class="dir-branch">${E(p.branch||'미분류')}</span>
   <span class="dir-role">${E(p.role||'—')}</span>
   <span class="dir-date"><span>사역 시작 </span>${E(p.start||'—')}</span>
   <span class="dir-work" title="${E(p.major)}">${E(p.major||'—')}</span>
   <span class="dir-arrow" aria-hidden="true">›</span></button>`).join('')}
 </div>`;
 let html='',total=people.length+'명';
 if(HR_STATE.mode==='유닛별'||HR_STATE.mode==='지부별'){
  const familySorter=sorters[HR_STATE.sort]||sorters['name-asc'];
  const byName=new Map(all.map(p=>[p.name,p])),matches=new Set(people.map(p=>p.name));
  const groups=[],linked=new Set();
  for(const g of hrFamilyGroups()){
   const members=g.members.filter(m=>byName.has(m.name)&&inScope(byName.get(m.name)));
   members.forEach(m=>linked.add(m.name));
   if(!members.some(m=>matches.has(m.name)))continue;
   const head=members.find(m=>m.isHead)||members[0];
   groups.push({head,parents:g.members,members:[head,...members.filter(m=>m!==head)]});
  }
  for(const p of people)if(!linked.has(p.name))groups.push({head:p,members:[p],unlinked:true});
  total=groups.length+'유닛'+(q?' · '+people.length+'명 일치':'');
  groups.sort((a,b)=>familySorter(byName.get(a.head.name),byName.get(b.head.name)));
   const unitRow=(g,detail=false)=>`<div class="dir-unit ${detail?'dir-unit-full':''}">
     <div class="dir-unit-names">${g.members.map(p=>`<button type="button" class="${q&&matches.has(p.name)?'dir-match':''}" onclick="${open(p)}"><b>${E(p.name)}</b>${p.role?'<small>'+E(p.role)+'</small>':''}</button>`).join('')}</div>
     <span class="dir-unit-meta">${detail?'<span>'+E([...new Set(g.members.map(p=>p.branch))].join(' · '))+'</span>':''}<span>${g.unlinked?'미연결 · ':''}${g.members.length}명${detail?` · MK ${g.mkCount}명`:''}</span></span>
    </div>`;
  if(HR_STATE.mode==='유닛별'){
   const children=new Map();
   HR_STATE.mk.forEach((k,i)=>{
    for(const n of String(k.parent||'').split(/[,，、/&+·\n]+/).map(hrNorm).filter(Boolean)){
     if(!children.has(n))children.set(n,new Set());
     children.get(n).add(i);
    }
   });
   const rows=groups.map(g=>{
    const mk=new Set();
    for(const m of g.parents||g.members)children.get(hrNorm(m.name))?.forEach(i=>mk.add(i));
    return unitRow({...g,members:g.members.map(m=>byName.get(m.name)),mkCount:mk.size},true);
   });
   html=rows.length?'<div class="directory">'+rows.join('')+'</div>':'';
  }else{
   const grouped=new Map();
   for(const g of groups){
    const members=g.members.map(m=>byName.get(m.name));
    const branches=new Set(members.filter(p=>matches.has(p.name)).map(p=>p.branch));
    for(const br of branches){
     if(!grouped.has(br))grouped.set(br,[]);
     grouped.get(br).push({members:members.filter(p=>p.branch===br),unlinked:g.unlinked});
    }
   }
   html=[...grouped].sort(([a],[b])=>a.localeCompare(b,'ko')).map(([br,units])=>{
    const size=units.reduce((n,g)=>n+g.members.length,0);
    return `<details class="hr-branch-table-group" data-hr-branch="${E(br)}"${filtered||(!resultsOnly&&branchOpen.get(br))?' open':''}>
     <summary class="hr-branch-table-title"><span class="hr-branch-title-main"><b>${E(br)}</b></span>
     <span class="hr-branch-title-meta"><strong>${units.length}</strong><small>유닛 · ${size}명</small><i aria-hidden="true">⌄</i></span></summary>
     <div class="hr-branch-members">${units.map(g=>unitRow(g)).join('')}</div></details>`;
   }).join('');
  }
 }else html=table(people);
 const resultHtml=people.length&&html?html:'<div class="hr-empty">검색 조건에 맞는 회원이 없습니다.</div>';
 const reset=host.querySelector('#hrResetFilters');
 if(reset)reset.hidden=!filtered;
 const results=host.querySelector('#hrResults'),count=host.querySelector('#hrResultCount');
 if(resultsOnly&&results&&count){count.innerHTML=(q&&HR_STATE.mode!=='전체'?'':filtered?'검색 결과 ':'전체 ')+total;results.innerHTML=resultHtml;return;}
 const compare=(a,b)=>a.localeCompare(b,'ko',{numeric:true});
 const branches=[...new Set(all.map(p=>p.branch).filter(Boolean))].sort(compare);
 const roles=[...new Set(all.flatMap(rolesOf))].sort(compare);
 host.innerHTML='<div class="dir-top"><h3>회원관리</h3><button class="btn light" onclick="hrFamilyManager()">유닛 관리</button><button class="btn" onclick="hrOpenNewPerson()">＋ 회원 추가</button></div><div class="hr-list-toolbar"><div class="hr-mode-switch">'+modeBtns+'</div><div class="hr-filter-row"><input type="search" value="'+E(HR_STATE.query)+'" aria-label="회원 검색" placeholder="이름, 지부, 직책, 사역 검색" oninput="hrSetQuery(this.value)" oncompositionend="hrSetQuery(this.value)"><select aria-label="지부 필터" onchange="hrSetBranch(this.value)"><option value="전체" '+(branch==='전체'?'selected':'')+'>전체 지부</option>'+branches.map(x=>'<option value="'+E(x)+'" '+(x===branch?'selected':'')+'>'+E(x)+'</option>').join('')+'</select><select aria-label="직책 필터" onchange="hrSetRole(this.value)"><option value="전체" '+(role==='전체'?'selected':'')+'>전체 직책</option>'+roles.map(x=>'<option value="'+E(x)+'" '+(x===role?'selected':'')+'>'+E(x)+'</option>').join('')+'</select></div></div><div class="hr-result-toolbar"><div class="hr-list-count" id="hrResultCount" role="status">'+(q&&HR_STATE.mode!=='전체'?'':filtered?'검색 결과 ':'전체 ')+total+'</div><div class="hr-result-actions"><button type="button" id="hrResetFilters" '+(filtered?'':'hidden')+' onclick="hrResetFilters()">초기화</button><select aria-label="회원 정렬" onchange="hrSetSort(this.value)"><option value="name-asc" '+(HR_STATE.sort==='name-asc'?'selected':'')+'>이름순</option><option value="name-desc" '+(HR_STATE.sort==='name-desc'?'selected':'')+'>이름 역순</option><option value="start-asc" '+(HR_STATE.sort==='start-asc'?'selected':'')+'>사역시작일 빠른순</option><option value="start-desc" '+(HR_STATE.sort==='start-desc'?'selected':'')+'>사역시작일 최근순</option><option value="branch" '+(HR_STATE.sort==='branch'?'selected':'')+'>지부순</option></select></div></div><div id="hrResults">'+resultHtml+'</div>';
}
function hrDateSort(v){
 const s=String(v??'').trim();
 const m=s.match(/^(\d{4})(?:\s*[-./년]\s*(\d{1,2})(?:\s*[-./월]\s*(\d{1,2}))?)?\s*[.년월일]?$/)||s.match(/^(\d{4})(\d{2})(\d{2})$/);
 if(m){
  const y=+m[1],month=+(m[2]||1),day=+(m[3]||1),t=new Date(Date.UTC(y,month-1,day));
  return t.getUTCFullYear()===y&&t.getUTCMonth()===month-1&&t.getUTCDate()===day?t.getTime():null;
 }
 if(/^\d{4}-\d{2}-\d{2}T/.test(s)&&Number.isFinite(Date.parse(s)))return Date.parse(s);
 return null;
}

async function hrAutoBuildFamilies(){
 if(!confirm('회원명단과 MK 명단을 기준으로 가족을 자동 구성해 가족관리 시트에 등록할까요? 기존 가족 데이터가 있으면 덮어쓰지 않습니다.'))return;
 let host=document.getElementById('hrList');if(host)host.innerHTML='<div class="notice">기존 명단을 분석하고 가족 데이터를 등록하고 있습니다.</div>';
 try{
  const result=await A('hrAutoBuildFamilies',[T]);
  const check=await A('hrGetFamilies',[T]);HR_STATE.families=check.records||[];
  hrFamilyManager();
  const msg=document.createElement('div');msg.className='notice';msg.style.marginTop='12px';msg.textContent='자동 등록 완료: '+result.families+'유닛 · '+result.members+'명'+(result.unassigned?.length?' · 미연결 '+result.unassigned.join(', '):'');
  host=document.getElementById('hrList');if(host)host.appendChild(msg);
 }catch(e){hrFamilyManager();const msg=document.createElement('div');msg.className='notice error';msg.style.marginTop='12px';msg.textContent=e.message;const target=document.getElementById('hrList');if(target)target.appendChild(msg);}
}
async function hrRepairFamilyGroups(){
 if(!confirm('MK 명단의 부모 정보를 기준으로 서로 다른 유닛에 등록된 부부를 하나로 합칠까요? 기존 대표자와 자녀 정보는 유지하며, 누락된 배우자 회원도 회원명단에 있을 경우 추가합니다.'))return;
 const host=document.getElementById('hrList');if(host)host.innerHTML='<div class="notice">부부 관계를 확인하고 가족 정보를 보정하고 있습니다.</div>';
 try{
  const result=await A('hrRepairFamilyGroups',[T]);
  const check=await A('hrGetFamilies',[T]);HR_STATE.families=check.records||[];
  hrFamilyManager();
  const msg=document.createElement('div');msg.className='notice ok';msg.style.marginTop='12px';
  msg.textContent='가족 관계 보정 완료: 부부 그룹 '+result.merged+'건 통합 · 배우자 '+result.added+'명 추가 · 전체 '+result.families+'유닛';
  const target=document.getElementById('hrList');if(target)target.appendChild(msg);
 }catch(e){
  hrFamilyManager();const msg=document.createElement('div');msg.className='notice error';msg.style.marginTop='12px';msg.textContent=e.message;
  const target=document.getElementById('hrList');if(target)target.appendChild(msg);
 }
}
function hrFamilyManager(){
 const groups=hrFamilyGroups(),host=document.getElementById('hrList');if(!host)return;
 host.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;margin:12px 0"><h3 style="margin:0">유닛 관리</h3><button class="btn light" onclick="hrRenderList()">목록으로</button></div><div class="panel"><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" onclick="hrAutoBuildFamilies()">기존 명단으로 유닛 자동 등록</button><button class="btn light" onclick="hrRepairFamilyGroups()">부부 관계 자동 보정</button><button class="btn light" onclick="hrEditFamily()">＋ 유닛 만들기</button></div><div style="margin-top:14px">'+(groups.map(g=>'<div class="hr-person-row"><span><b>'+E(g.head.name)+'</b><small>'+E(g.members.map(m=>m.name+' · '+m.relationship).join(', '))+'</small></span><span><button class="btn light" onclick="hrEditFamily(\''+E(g.id)+'\')">수정</button> <button class="btn danger" onclick="hrDeleteFamily(\''+E(g.id)+'\')">삭제</button></span></div>').join('')||'<div class="hr-empty">등록된 유닛이 없습니다.</div>')+'</div></div>';
}
function hrEditFamily(id){
 const existing=hrFamilyGroups().find(g=>g.id===id),current=existing?.members||[];
 const host=document.getElementById('hrList');if(!host)return;
 const rels=['본인','배우자','자녀','부모','형제자매','기타'];
 host.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;margin:12px 0"><h3 style="margin:0">'+(id?'유닛 수정':'유닛 만들기')+'</h3><button class="btn light" onclick="hrFamilyManager()">취소</button></div><div class="panel"><p class="meta">가족으로 연결할 회원을 선택하고 관계와 대표자를 지정하세요.</p><div id="hrFamilyMembers">'+HR_STATE.people.map(p=>{const m=current.find(x=>x.name===p.name),checked=!!m;return '<div style="display:grid;grid-template-columns:24px minmax(90px,1fr) minmax(100px,140px) auto;gap:8px;align-items:center;padding:9px 0;border-bottom:1px solid #edf0f2"><input type="checkbox" data-family-name="'+E(p.name)+'" '+(checked?'checked':'')+'><span><b>'+E(p.name)+'</b><small style="display:block;color:#7b8791">'+E(p.branch)+'</small></span><select data-family-rel="'+E(p.name)+'">'+rels.map(r=>'<option '+((m?.relationship||'기타')===r?'selected':'')+'>'+r+'</option>').join('')+'</select><label style="font-size:12px;white-space:nowrap"><input type="radio" name="hrFamilyHead" value="'+E(p.name)+'" '+(m?.isHead?'checked':'')+'> 대표</label></div>';}).join('')+'</div><div style="display:flex;gap:8px;margin-top:18px"><button class="btn" onclick="hrSaveFamilyEdit(\''+(id||'')+'\')">저장</button><button class="btn light" onclick="hrFamilyManager()">취소</button></div><div id="hrFamilyMsg"></div></div>';
}
async function hrSaveFamilyEdit(id){
 const selected=[...document.querySelectorAll('#hrFamilyMembers input[type=checkbox]:checked')];
 if(!selected.length){alert('유닛 구성원을 한 명 이상 선택하세요.');return;}
 const head=document.querySelector('input[name="hrFamilyHead"]:checked')?.value;
 if(!head||!selected.some(x=>x.dataset.familyName===head)){alert('선택한 구성원 중 대표자를 지정하세요.');return;}
 const familyId=id||('F'+Date.now());
 const selectedNames=selected.map(el=>el.dataset.familyName);
 // 가족 ID에 연결된 이력이 있는 구성원을 이동·제외하면 이력이 고아 데이터가 되므로 먼저 차단합니다.
 const affectedIds=new Set(HR_STATE.families.filter(x=>x.familyId&&((x.familyId===familyId&&!selectedNames.includes(x.name))||(x.familyId!==familyId&&selectedNames.includes(x.name)))).map(x=>x.familyId));
 try{
  for(const affectedId of affectedIds){
   const history=await hrGetMovementItems(affectedId,true);
   if(history.length){alert('선택한 구성원 중 안식년·임시귀국 이력이 연결된 가족이 있습니다. 이력 보존을 위해 유닛 구성원 이동 또는 제외를 중단했습니다. 먼저 이력 이전 방식을 정해야 합니다.');return;}
  }
  // 한 회원은 한 유닛에만 속하도록 기존 소속을 먼저 정리합니다.
  const next=HR_STATE.families.filter(x=>x.familyId!==familyId&&!selectedNames.includes(x.name));
  selected.forEach(el=>{const name=el.dataset.familyName;next.push({familyId,name,relationship:document.querySelector('[data-family-rel="'+CSS.escape(name)+'"]').value,isHead:name===head});});
  await A('hrSaveFamilies',[T,next]);const check=await A('hrGetFamilies',[T]);HR_STATE.families=check.records||[];hrFamilyManager();
 }catch(e){const m=document.getElementById('hrFamilyMsg');if(m)m.innerHTML='<div class="notice error">'+E(e.message)+'</div>';}
}
async function hrDeleteFamily(id){
 if(!confirm('이 유닛을 삭제할까요? 회원명부의 원본 정보는 변경되지 않습니다. 연결된 안식년·임시귀국 이력이 있으면 삭제를 막습니다.'))return;
 try{
  const history=await hrGetMovementItems(id,true);
  if(history.length){alert('이 유닛에는 안식년·임시귀국 이력이 '+history.length+'건 연결되어 있습니다. 이력을 보존하기 위해 유닛 삭제를 중단했습니다. 먼저 이력 이전 방식을 정해야 합니다.');return;}
  const next=HR_STATE.families.filter(x=>x.familyId!==id);
  await A('hrSaveFamilies',[T,next]);const check=await A('hrGetFamilies',[T]);HR_STATE.families=check.records||[];hrFamilyManager();
 }catch(e){alert('이력 확인 또는 가족 삭제에 실패했습니다. 데이터 보호를 위해 삭제하지 않았습니다: '+e.message);}
}
function hrMemberRecord(headers,values,rowNumber,memberId){
 const field=pattern=>values[headers.findIndex(header=>pattern.test(String(header)))];
 const name=String(field(/성명|이름/)??'').trim();
 const base=String(field(/GMC.*직책|직책/)??'').trim()||'사원';
 const role=HR_STATE.researchNames.has(name)?(base==='사원'?'연구위원':base+' · 연구위원'):base;
 return {
  name,role,rowNumber,memberId,headers,v:values,
  branch:String(values[hrBranchIndex(headers)]??'').normalize('NFC').trim()||'미분류',
  place:field(/사역지역|사역 지역|^선교사역$/)||'',
  start:String(field(/사역시작일|사역 시작일|선교.*시작일|파송일/)??''),
  major:String(field(/주요사역|주요 사역|^주사역$/)??'')
 };
}
async function opsRenderHR(){
 if(!ME||ME.role!=='관리자')return;
 opsCollapseMenuOnMobile();
 OPS_CURRENT_TAB='인사관리';OPS_EDIT_ROW=null;
 document.querySelectorAll('.ops-tab').forEach(b=>b.classList.toggle('active',b.textContent==='회원관리'));
 const content=document.getElementById('opsContent');if(!content)return;
 content.innerHTML='<div class="notice">회원 및 가족 정보를 불러오는 중입니다.</div>';
 try{
  const overview=await A('hrGetOverview',[T]);
  const m=overview.members||{headers:[],records:[]},mk=overview.mk||{headers:[],records:[]},committee=overview.committee||{headers:[],records:[]},ix=(hs,re)=>hs.findIndex(h=>re.test(String(h)));
  const ci=committee.headers||[],cr=committee.records||[],cix=re=>ci.findIndex(h=>re.test(String(h||'')));
  const researchRow=cr.find(x=>/지역연구소/.test(String(x.values[cix(/직책|담당/)]||'')));
  const researchNameIdx=cix(/성명|이름/),researchMembersIdx=cix(/부코디|위원|구성원/);
  const researchNames=new Set();
  if(researchRow){const lead=String(researchRow.values[researchNameIdx]||'').trim();(String(researchRow.values[researchMembersIdx]||'').split(/[·ㆍ,、/&\\n]+/).map(x=>x.trim()).filter(Boolean)).forEach(n=>researchNames.add(n));}
  HR_STATE.researchNames=researchNames;
  HR_STATE.people=m.records.map(x=>hrMemberRecord(m.headers,x.values,x.rowNumber,x.memberId)).filter(x=>x.name);
  const pi=ix(mk.headers,/부모|선교사/),mi=ix(mk.headers,/MK 이름|이름/),yi=ix(mk.headers,/출생연도/),ri2=ix(mk.headers,/거주 여부|거주/);
  HR_STATE.mkHeaders=mk.headers||[];HR_STATE.mk=mk.records.map(x=>({parent:x.values[pi]||'',name:x.values[mi]||'',birth:x.values[yi]||'',resident:x.values[ri2]||''})).filter(x=>x.name);
  HR_STATE.families=overview.families||[];
  HR_STATE.mode='전체';HR_STATE.branch='전체';HR_STATE.role='전체';HR_STATE.query='';HR_STATE.selected=null;
  content.innerHTML='<div id="hrList"></div>';
  hrRenderList();
 }catch(e){content.innerHTML='<div class="panel ops-error"><h3>인사정보를 불러오지 못했습니다.</h3><p>'+E(e.message)+'</p><button class="btn light" onclick="opsRenderHR()">다시 시도</button></div>';}
}

function opsToggleBranchMembers(index){
 const panel=document.getElementById('orgBranchMembers'+index);
 const button=panel?.previousElementSibling;
 if(!panel||!button)return;
 const open=panel.hidden;
 panel.hidden=!open;
 button.setAttribute('aria-expanded',String(open));
 const icon=button.querySelector('i');if(icon)icon.textContent=open?'－':'＋';
}
async function opsRenderOrganization(){
 if(!ME||ME.role!=='관리자')return;
 opsCollapseMenuOnMobile();
 OPS_CURRENT_TAB='지부현황';OPS_EDIT_ROW=null;
 const content=document.getElementById('opsContent');if(!content)return;
 document.querySelectorAll('.ops-tab').forEach(b=>b.classList.toggle('active',b.textContent==='조직관리'));
 content.innerHTML='<div class="notice">조직 정보를 불러오는 중입니다.</div>';
 try{
  const overview=await A('orgGetOverview',[T]);
  const sections=overview.sections||[];
  const committee=sections.find(x=>x.name==='운영위원회')||{headers:[],records:[]};
  const branch=sections.find(x=>x.name==='지부현황')||{headers:[],records:[]};
  const ch=committee.headers||[],cr=committee.records||[],bh=branch.headers||[],br=branch.records||[];
  const memberSheet=sections.find(x=>x.name==='회원명단')||{headers:[],records:[]};
  const mh=memberSheet.headers||[],mr=memberSheet.records||[];
  const membership=opsMembershipSummary(memberSheet);
  const summaryMemberNameIndex=mh.findIndex(h=>/성명|이름/.test(String(h||'')));
  const families=overview.families||[];
  const mkSheet=sections.find(x=>x.name==='MK 명단')||{headers:[],records:[]};
  const mkHeaders=mkSheet.headers||[],mkRows=mkSheet.records||[];
  const parentIdx=mkHeaders.findIndex(h=>/부모|선교사/.test(String(h||'')));
  const mkNameIdx=mkHeaders.findIndex(h=>/MK 이름|이름/.test(String(h||'')));
  const residentIdx=mkHeaders.findIndex(h=>/거주 여부|거주 지역|거주/.test(String(h||'')));
  const mkPeople=mkRows.filter(r=>String(r.values[mkNameIdx]||'').trim());
  const mkResidence=mkPeople.reduce((acc,r)=>{const v=String(residentIdx>=0?r.values[residentIdx]||'':'').trim();if(/^O$/i.test(v)||/미얀마|myanmar|양곤|yangon/i.test(v))acc.myanmar++;else if(/^X$/i.test(v)||/해외|한국|태국|미국|외국|overseas|abroad/i.test(v))acc.overseas++;else acc.unknown++;return acc;},{myanmar:0,overseas:0,unknown:0});
  const mkCount=mkPeople.length;
  const familyMembers=new Map();
  families.forEach(x=>{if(!familyMembers.has(x.familyId))familyMembers.set(x.familyId,[]);familyMembers.get(x.familyId).push(x);});
  const units=[...familyMembers.entries()].map(([id,members])=>({id,members,head:members.find(x=>x.isHead)||members[0]}));
  const unitById=new Map(units.map(u=>[String(u.id),u]));
  const unitMovements=(overview.movements||[]).map(record=>({...record,unit:unitById.get(String(record.familyId))})).filter(x=>x.unit);
  const today=new Date().toISOString().slice(0,10);
  const activeSabbaticals=unitMovements.filter(x=>x.type==='안식년'&&x.startDate&&x.endDate&&x.startDate<=today&&x.endDate>=today);
  const regionUnits=membership.regionUnits;
  const regionSummary=[...regionUnits.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'ko'));
  const mapPlaces=[{name:'양곤',lat:16.8661,lon:96.1951},{name:'네피도',lat:19.7633,lon:96.0785},{name:'따웅우',lat:18.9429,lon:96.4341},{name:'만달레이',lat:21.9588,lon:96.0891},{name:'뻐떼인',lat:16.7792,lon:94.7321},{name:'국경지역',lat:16.6892,lon:98.5089}];
  const mapPoints=mapPlaces.map(p=>({...p,count:regionUnits.get(p.name)||0})).filter(p=>p.count>0);
  const mapSvg='<div class="org-region-map"><div id="orgRegionLeaflet" role="application" aria-label="미얀마 지역별 유닛 분포 지도"></div></div>';
  const summaryHtml='<section class="org-summary"><div class="org-summary-head"><div><small>GMC ORGANIZATION SUMMARY</small><h3>선교부 현황 요약</h3></div><span>실시간 등록 데이터 기준</span></div><div class="org-summary-kpis"><article><small>전체 회원</small><strong>'+membership.totalMembers+'</strong><span>명</span></article><article><small>전체 유닛</small><strong>'+(membership.valid?membership.totalUnits:'—')+'</strong><span>유닛</span></article><article><small>전체 MK</small><strong>'+mkCount+'</strong><span>명</span><div class="org-mk-breakdown"><span>미얀마 거주 <b>'+mkResidence.myanmar+'</b></span><span>해외 <b>'+mkResidence.overseas+'</b></span>'+(mkResidence.unknown?'<span>미기재 <b>'+mkResidence.unknown+'</b></span>':'')+'</div></article><article><small>현재 안식년</small><strong>'+activeSabbaticals.length+'</strong><span>유닛</span></article></div>'+opsMembershipBreakdown(membership)+'<div class="org-summary-bottom"><section><h4>지역별 유닛 현황</h4>'+(regionSummary.length?'<div class="org-region-list">'+regionSummary.map(([name,count])=>'<div><span>'+E(name)+'</span><b>'+count+' 유닛</b></div>').join('')+'</div>'+(mapPoints.length?mapSvg:''):'<p>지역 정보가 등록되어 있지 않습니다.</p>')+'</section><section><h4>현재 안식년 중인 선교사</h4>'+(activeSabbaticals.length?'<div class="org-sabbatical-list">'+activeSabbaticals.sort((a,b)=>String(a.endDate).localeCompare(String(b.endDate))).map(x=>'<div><b>'+E(x.unit.head.name)+'</b><span>'+E(x.startDate)+' ~ '+E(x.endDate)+'까지</span></div>').join('')+'</div>':'<p>현재 안식년 중인 유닛이 없습니다.</p>')+'</section></div></section>';
  const memberBranchIndex=hrBranchIndex(mh);
  const memberRoleIndex=mh.findIndex(h=>/GMC.*직책|직책/.test(String(h||'')));
  const branchMembers=new Map();
  mr.forEach(r=>{const b=String(r.values[memberBranchIndex]||'').trim();const n=String(r.values[summaryMemberNameIndex]||'').trim();if(!b||!n)return;if(!branchMembers.has(b))branchMembers.set(b,[]);branchMembers.get(b).push({name:n,role:String(memberRoleIndex>=0?r.values[memberRoleIndex]||'사원':'사원').trim()||'사원'});});
  const idx=(re)=>ch.findIndex(x=>re.test(String(x||'')));
  const ci={role:idx(/직책|담당/),name:idx(/성명|이름/),members:idx(/부코디|위원|구성원/),work:idx(/주요 업무|업무|역할/)};
  const val=(row,i)=>i>=0?String(row.values[i]||'').trim():'';
  const splitNames=s=>s.split(/[·ㆍ,、/&\n]+/).map(x=>x.trim()).filter(Boolean);
  const rows=cr.map(r=>({role:val(r,ci.role),name:val(r,ci.name),members:splitNames(val(r,ci.members)),work:val(r,ci.work)})).filter(x=>x.role||x.name);
  const leader=rows.find(x=>/지역대표/.test(x.role));
  const coordinators=rows.filter(x=>x.name&&x!==leader&&!/지역연구소/.test(x.role));
  const research=rows.find(x=>/지역연구소/.test(x.role));
  const researchMembers=[...new Set([...(research?.members||[]),'최재형'])];
  const line=(role,name,detail='')=>'<div class="org-chart-line"><span class="org-chart-role">'+E(role)+'</span><strong class="org-chart-name">'+E(name)+'</strong>'+(detail?'<small>'+E(detail)+'</small>':'')+'</div>';
  const group=(title,items,empty)=>'<section class="org-chart-group"><h4>'+title+'</h4>'+(items.length?'<div class="org-chart-items">'+items.map(x=>line(x.role,x.name,x.work||'')).join('')+'</div>':'<div class="org-leader-empty">'+empty+'</div>')+'</section>';
  const leadersHtml=group('지역대표',leader?[{role:'지역대표',name:leader.name,work:leader.work}]:[],'등록된 지역대표가 없습니다.');
  const coordinatorHtml='<section class="org-chart-group org-coordinator-group"><h4>코디네이터</h4>'+(coordinators.length?'<div class="org-coordinator-list">'+coordinators.map(x=>'<article class="org-coordinator-card">'+line(x.role+' 코디네이터',x.name,x.work||'')+(x.members.length?'<div class="org-deputy-list">'+x.members.map(name=>line('부코디네이터',name)).join('')+'</div>':'')+'</article>').join('')+'</div>':'<div class="org-leader-empty">등록된 코디네이터가 없습니다.</div>')+'</section>';
  OPS_CURRENT_TAB='지부현황';OPS_HEADERS=bh;OPS_RECORDS=br;
  const branchIndex=bh.findIndex(h=>/지부|소속/.test(String(h||'')));
  const branchGroups=new Map();
  br.forEach(r=>{const key=String(branchIndex>=0?r.values[branchIndex]||'미분류':'전체 지부').trim()||'미분류';if(!branchGroups.has(key))branchGroups.set(key,[]);branchGroups.get(key).push(r);});
  const regularNames=membership.regular.map(g=>g.branch);
  const branchEntries=Array.from(branchGroups.entries()).sort((a,b)=>a[0].localeCompare(b[0],'ko'));
  for(const name of membership.groups.keys())if(!branchGroups.has(name))branchEntries.push([name,[]]);
  const makeBranchCard=([branchName,items],branchNo,isRegular)=>{
   const members=branchMembers.get(branchName)||[],counts=membership.groups.get(branchName);
   const countLabel=counts?counts.units+'유닛 · '+counts.members+'명':members.length+'명';
   const memberRows=members.length?members.map(m=>'<div class="org-branch-member-row"><b>'+E(m.name)+'</b><span>'+E(m.role||'직책 미입력')+'</span></div>').join(''):'<div class="org-branch-members-empty">회원명단에 등록된 소속 인원이 없습니다.</div>';
   const officers=isRegular?'<div class="org-branch-officers">'+items.map(r=>'<article class="org-branch-officer">'+bh.map((head,i)=>i===branchIndex||/^(인원수|회원수|유닛수)$/.test(String(head).replace(/\s+/g,''))?'':('<div class="org-branch-officer-field"><small>'+E(head)+'</small><b>'+E(r.values[i]||'—')+'</b></div>')).join('')+'<div class="org-branch-officer-actions"><button class="btn light ops-small-btn" onclick="opsOpenForm('+r.rowNumber+')">수정</button></div></article>').join('')+'</div>':'';
   return '<section class="org-branch-card'+(isRegular?'':' org-special-member-card')+'"><button type="button" class="org-branch-card-head org-branch-toggle" aria-expanded="false" onclick="opsToggleBranchMembers('+branchNo+')"><h4>'+E(branchName)+'</h4><span>'+countLabel+' <i aria-hidden="true">＋</i></span></button><div class="org-branch-members" id="orgBranchMembers'+branchNo+'" hidden>'+memberRows+'</div>'+officers+'</section>';
  };
  const branchCards=branchEntries.map((item,i)=>regularNames.includes(item[0])?makeBranchCard(item,i,true):'').join('');
  const specialCards=branchEntries.map((item,i)=>!regularNames.includes(item[0])?makeBranchCard(item,i,false):'').join('');
  content.innerHTML=summaryHtml+'<div class="org-page-head"><h3>지역선교부 조직도</h3></div>'+
   '<div class="org-chart-root">'+leadersHtml+'</div>'+
   '<div class="org-chart-branches">'+coordinatorHtml+'</div>'+
   (research?'<section class="org-chart-group org-research-group"><h4>지역연구소 <span style="margin-left:8px;color:#74808b;font-size:12px;font-weight:500">전략 연구·자료화·네트워크</span></h4><div class="org-chart-items">'+line('지역연구소 소장',research.name||'')+(researchMembers.length?researchMembers.map(name=>line('위원',name)).join(''):'')+'</div></section>':'')+
   '<div class="org-page-head org-branch-head"><div><h3>지부 임원 리스트</h3></div></div>'+
   (branchCards?'<div class="org-branch-card-list">'+branchCards+'</div>':'<div class="ops-empty-inline">등록된 지부 임원 정보가 없습니다.</div>')+
   (specialCards?'<div class="org-page-head org-branch-head"><div><h3>별도 회원 구분</h3></div></div><div class="org-branch-card-list">'+specialCards+'</div>':'');
  OPS_HEADERS=bh;OPS_RECORDS=br;
  const initRegionMap=()=>{
   const el=document.getElementById('orgRegionLeaflet');if(!el)return;
   const draw=()=>{if(!window.L||!document.getElementById('orgRegionLeaflet'))return;const map=L.map(el,{scrollWheelZoom:false}).setView([19.2,96.2],5);L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'&copy; OpenStreetMap'}).addTo(map);const bounds=[];mapPoints.forEach(p=>{const marker=L.circleMarker([p.lat,p.lon],{radius:Math.max(7,Math.min(18,6+p.count)),color:'#fff',weight:2,fillColor:'#1d3854',fillOpacity:.92}).addTo(map);marker.bindPopup('<b>'+p.name+'</b><br>'+p.count+' 유닛');bounds.push([p.lat,p.lon]);});if(bounds.length)map.fitBounds(bounds,{padding:[30,30],maxZoom:6});setTimeout(()=>map.invalidateSize(),100);};
   if(window.L){draw();return;}
   if(!document.getElementById('gmc-leaflet-css')){const link=document.createElement('link');link.id='gmc-leaflet-css';link.rel='stylesheet';link.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.appendChild(link);}
   const existing=document.getElementById('gmc-leaflet-js');if(existing){if(window.L){draw();}else existing.addEventListener('load',draw,{once:true});return;}
   const script=document.createElement('script');script.id='gmc-leaflet-js';script.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';script.onload=draw;document.head.appendChild(script);
  };
  initRegionMap();
 }catch(e){content.innerHTML='<div class="notice error">조직 정보를 불러오지 못했습니다: '+E(e.message)+'</div><button class="btn light" onclick="opsRenderOrganization()">다시 시도</button>';}
}
async function opsOpenTab(name){
  if(!ME||ME.role!=='관리자')return;
  opsCollapseMenuOnMobile();
  if(!OPS_TAB_NAMES.includes(name))return;
  OPS_CURRENT_TAB=name;
  OPS_EDIT_ROW=null;
  document.querySelectorAll('.ops-tab').forEach(b=>b.classList.toggle('active',b.textContent===name));
  const content=document.getElementById('opsContent');
  if(!content)return;
  content.innerHTML='<div class="notice">'+E(name)+' 데이터를 불러오는 중입니다.</div>';
  try{
    const r=await A('opsListRows',[T,name]);
    OPS_HEADERS=r.headers||[];
    OPS_RECORDS=r.records||[];
    if(name==='업무관리'){
      const dateIndex=OPS_HEADERS.findIndex(h=>/등록일|작성일|업무일|날짜|일자|시작일/i.test(String(h)));
      if(dateIndex>=0)OPS_RECORDS.sort((a,b)=>{
        const da=opsDateIso(a.values?.[dateIndex]),db=opsDateIso(b.values?.[dateIndex]);
        return (db||'').localeCompare(da||'');
      });
    }
    OPS_READ_ONLY=!!r.readOnly;
    if(r.needsHeaders){
      content.innerHTML='<div class="panel ops-empty"><div class="ops-empty-mark">FIELD SETUP</div><h3>'+E(name)+' 항목 설정</h3><p>첫 행에 열 이름이 없습니다. 각 항목 이름을 한 줄에 하나씩 입력하면 입력·수정 화면이 자동으로 만들어집니다.</p>'+
        '<button class="btn" onclick="opsConfigureHeaders()">열 이름 설정</button></div>';
      return;
    }
    opsRenderTable();
  }catch(e){
    content.innerHTML='<div class="notice error">데이터를 불러오지 못했습니다: '+E(e.message)+'</div><button class="btn light" onclick="opsOpenTab(\''+E(name)+'\')">다시 시도</button>';
  }
}


let OPS_EVENT_YEAR=new Date().getFullYear(),OPS_EVENT_MONTH=new Date().getMonth(),OPS_EVENT_VIEW='month';
function opsEventDateRange(value){
 const raw=String(value||'').trim();if(!raw)return null;
 const norm=raw.replace(/[年月년월./]/g,'-').replace(/[日일]/g,'').replace(/\s+/g,' ').trim();
 const matches=[...norm.matchAll(/(20\d{2})\s*-\s*(\d{1,2})\s*-\s*(\d{1,2})/g)];
 if(matches.length){const a=matches[0],start=new Date(+a[1],+a[2]-1,+a[3]);let end=new Date(start);if(matches[1]){const b=matches[1];end=new Date(+b[1],+b[2]-1,+b[3]);}else{const tail=norm.slice(a.index+a[0].length);const day=tail.match(/(?:~|-|부터)\s*(\d{1,2})/);if(day)end=new Date(start.getFullYear(),start.getMonth(),+day[1]);}return isNaN(start)?null:{start,end};}
 const d=new Date(raw);return isNaN(d)?null:{start:d,end:d};
}
const OPS_EVENT_DATE_HEADER=/^(?:행사일(?:자)?|모임일(?:자)?|일자|시작일)$|날짜|일정일/;
function opsEventData(){
 const ix=re=>OPS_HEADERS.findIndex(h=>re.test(String(h)));
 const di=ix(OPS_EVENT_DATE_HEADER),ni=ix(/^(?:행사|모임|일정)?\s*(?:명|제목)$/),legacyName=ix(/^행사$/),ti=ix(/시간|시각/),li=ix(/장소/),oi=ix(/담당|주관/),si=ix(/상태/);
 return OPS_RECORDS.flatMap(row=>{
  const field=i=>String(row.values[i]??'').trim();
  const range=opsEventDateRange(field(di));
  return range?[{row,range,name:field(ni)||field(legacyName)||'제목 없는 행사',time:field(ti),place:field(li),owner:field(oi),status:field(si)}]:[];
 }).sort((a,b)=>a.range.start-b.range.start);
}
function opsEventSetView(v){OPS_EVENT_VIEW=v;opsRenderEventCalendar();}
function opsEventShift(n){if(OPS_EVENT_VIEW==='month'){const d=new Date(OPS_EVENT_YEAR,OPS_EVENT_MONTH+n,1);OPS_EVENT_YEAR=d.getFullYear();OPS_EVENT_MONTH=d.getMonth();}else OPS_EVENT_YEAR+=n;opsRenderEventCalendar();}
function opsEventGoToday(){const d=new Date();OPS_EVENT_YEAR=d.getFullYear();OPS_EVENT_MONTH=d.getMonth();opsRenderEventCalendar();}
function opsEventOpen(row){opsOpenForm(row);}
function opsEventStatusClass(s){return /완료/.test(s)?'done':/취소/.test(s)?'cancel':/진행/.test(s)?'progress':'planned';}
function opsRenderEventCalendar(updateResults=false){
 const content=document.getElementById('opsContent');if(!content)return;
 const currentSearch=document.getElementById('opsEventSearch')?.value||'';
 const events=opsEventData(),months=['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'];
 const title=OPS_EVENT_VIEW==='year'?OPS_EVENT_YEAR+'년':OPS_EVENT_YEAR+'년 '+(OPS_EVENT_MONTH+1)+'월';
 const nav='<div class="ops-event-toolbar"><div class="ops-event-nav"><button class="btn light" type="button" aria-label="이전 기간" onclick="opsEventShift(-1)">‹</button><strong>'+title+'</strong><button class="btn light" type="button" aria-label="다음 기간" onclick="opsEventShift(1)">›</button><button class="btn light" onclick="opsEventGoToday()">오늘</button></div><div class="ops-event-actions"><div class="ops-event-views"><button class="btn '+(OPS_EVENT_VIEW==='year'?'':'light')+'" onclick="opsEventSetView(\'year\')">연간</button><button class="btn '+(OPS_EVENT_VIEW==='month'?'':'light')+'" onclick="opsEventSetView(\'month\')">월간</button></div><button class="btn light" onclick="opsOpenTab(\'행사관리\')">새로고침</button><button class="btn" onclick="opsOpenForm()">＋ 행사 등록</button></div></div>';
 const search='<div class="ops-table-tools"><input id="opsEventSearch" type="search" value="'+E(currentSearch)+'" aria-label="행사 검색" placeholder="행사명·장소·담당 검색" oninput="opsRenderEventCalendar(true)"><span id="opsEventCount"></span></div>';
 const query=currentSearch.trim().toLowerCase();
 const filtered=events.filter(e=>[e.name,e.time,e.place,e.owner,e.status].join(' ').toLowerCase().includes(query));
 const monthEvents=month=>filtered.filter(e=>e.range.start<new Date(OPS_EVENT_YEAR,month+1,1)&&e.range.end>=new Date(OPS_EVENT_YEAR,month,1));
 const visibleEvents=OPS_EVENT_VIEW==='month'?monthEvents(OPS_EVENT_MONTH):filtered.filter(e=>e.range.start.getFullYear()<=OPS_EVENT_YEAR&&e.range.end.getFullYear()>=OPS_EVENT_YEAR);
 const eventChip=e=>'<button class="ops-event-chip '+opsEventStatusClass(e.status)+'" onclick="opsEventOpen('+e.row.rowNumber+')" title="'+E([e.name,e.time,e.place,e.owner,e.status].filter(Boolean).join(' · '))+'"><span>'+E(e.name)+'</span></button>';
 let body='';
 if(OPS_EVENT_VIEW==='year'){
  body='<div class="ops-year-grid">'+months.map((m,mi)=>{const items=monthEvents(mi);return '<button class="ops-year-month" onclick="OPS_EVENT_MONTH='+mi+';opsEventSetView(\'month\')"><strong>'+m+'</strong><span>'+items.length+'개 행사</span><div>'+items.slice(0,3).map(e=>'<small title="'+E(e.name)+'">'+(e.range.start.getMonth()===mi&&e.range.start.getFullYear()===OPS_EVENT_YEAR?e.range.start.getDate()+'일 · ':'')+E(e.name)+'</small>').join('')+(items.length>3?'<small>외 '+(items.length-3)+'건</small>':'')+'</div></button>';}).join('')+'</div>';
 }else{
  const first=new Date(OPS_EVENT_YEAR,OPS_EVENT_MONTH,1),offset=first.getDay(),start=new Date(OPS_EVENT_YEAR,OPS_EVENT_MONTH,1-offset),days= new Date(OPS_EVENT_YEAR,OPS_EVENT_MONTH+1,0).getDate(),total=Math.ceil((offset+days)/7)*7;
  const weekday=['일','월','화','수','목','금','토'];
  body='<div class="ops-month-calendar"><div class="ops-weekdays">'+weekday.map(x=>'<span>'+x+'</span>').join('')+'</div><div class="ops-calendar-days">'+Array.from({length:total},(_,i)=>{const d=new Date(start);d.setDate(start.getDate()+i);const key=d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate(),dayEvents=filtered.filter(e=>{const a=new Date(e.range.start.getFullYear(),e.range.start.getMonth(),e.range.start.getDate()),b=new Date(e.range.end.getFullYear(),e.range.end.getMonth(),e.range.end.getDate());return d>=a&&d<=b;});return '<div class="ops-calendar-day '+(d.getMonth()!==OPS_EVENT_MONTH?'outside':'')+(d.toDateString()===new Date().toDateString()?' today':'')+'"><span class="ops-day-number">'+d.getDate()+'</span><div class="ops-day-events">'+dayEvents.map(eventChip).join('')+'</div></div>';}).join('')+'</div></div>';
 }
 if(OPS_EVENT_VIEW==='month'){
  const shortDate=d=>(d.getMonth()+1)+'월 '+d.getDate()+'일';
  const items=visibleEvents.map(e=>{
   const {start,end}=e.range;
   const date=start.toDateString()===end.toDateString()?shortDate(start):shortDate(start)+' ~ '+shortDate(end);
   const details=[e.time,e.place,e.owner,e.status].filter(Boolean).join(' · ');
   return '<button type="button" class="ops-event-list-item" onclick="opsEventOpen('+e.row.rowNumber+')"><span>'+E(date)+'</span><span><strong>'+E(e.name)+'</strong>'+(details?'<small>'+E(details)+'</small>':'')+'</span></button>';
  }).join('');
  body+='<section class="ops-event-list"><h4>이달의 행사</h4>'+(items||'<p>'+(query?'검색 결과가 없습니다.':'등록된 행사가 없습니다.')+'</p>')+'</section>';
 }
 if(!updateResults){
  content.innerHTML='<div class="ops-section-head"><h3>행사관리</h3></div>'+nav+search+'<div id="opsEventResults"></div><div class="ops-event-legend"><span class="planned">예정</span><span class="progress">진행</span><span class="done">완료</span><span class="cancel">취소</span></div>';
 }
 document.getElementById('opsEventResults').innerHTML=body;
 document.getElementById('opsEventCount').textContent=visibleEvents.length+'개 행사';
}


let OPS_RES_YEAR=new Date().getFullYear(),OPS_RES_MONTH=new Date().getMonth(),OPS_RES_VIEW='month';
function opsReservationDate(value){
 const raw=String(value||'').trim();if(!raw)return null;
 const m=raw.match(/(20\d{2})[./년 -]\s*(\d{1,2})[./월 -]\s*(\d{1,2})/);
 if(!m)return null;
 const y=+m[1],mo=+m[2],day=+m[3],d=new Date(y,mo-1,day);
 return mo>=1&&mo<=12&&day>=1&&d.getFullYear()===y&&d.getMonth()===mo-1&&d.getDate()===day?d:null;
}
function opsReservationRanges(raw,endRaw){
 const parts=String(raw||'').trim().split(/\s*,\s*/).filter(Boolean);
 return parts.map(part=>{
  const dates=part.match(/20\d{2}[./년 -]\s*\d{1,2}[./월 -]\s*\d{1,2}/g)||[];
  const start=opsReservationDate(dates[0]);
  const end=opsReservationDate(dates[1])||(parts.length===1?opsReservationDate(endRaw):null)||start;
  return start&&end?{start,end:end<start?start:end}:null;
 }).filter(Boolean);
}
function opsReservationDateIndex(){return OPS_HEADERS.findIndex(h=>/예약일|사용일|이용일|날짜|일자|시작일/.test(String(h))&&!/종료일|반납일/.test(String(h)));}
function opsReservationEndIndex(){return OPS_HEADERS.findIndex(h=>/종료일|반납일/.test(String(h)));}
function opsReservationData(){
 const dateIx=opsReservationDateIndex();
 const ix=re=>OPS_HEADERS.findIndex(h=>re.test(String(h)));
 const timeIx=ix(/시간|이용시간|사용시간/),nameIx=ix(/예약자|신청자|성명|이름/),roomIx=ix(/장소|공간|회의실|사무실/),purposeIx=ix(/회의명|목적|용도|내용|비고/),endIx=ix(/종료일|반납일/);
 return OPS_RECORDS.map(row=>{
  const ranges=dateIx>=0?opsReservationRanges(row.values[dateIx],row.values[endIx]):[];
  return ranges.map(({start:date,end:endDate})=>({row,date,endDate,time:String(row.values[timeIx]||''),name:String(row.values[nameIx]||''),room:roomIx<0?'사무실':String(row.values[roomIx]||''),purpose:String(row.values[purposeIx]||''),type:String(row.values[ix(/^예약 유형$/)]||'')}));
 }).flat();
}
function opsReservationSetView(v){OPS_RES_VIEW=v;opsRenderReservationCalendar();}
function opsReservationShift(n){if(OPS_RES_VIEW==='month'){const d=new Date(OPS_RES_YEAR,OPS_RES_MONTH+n,1);OPS_RES_YEAR=d.getFullYear();OPS_RES_MONTH=d.getMonth();}else OPS_RES_YEAR+=n;opsRenderReservationCalendar();}
function opsReservationToday(){const d=new Date();OPS_RES_YEAR=d.getFullYear();OPS_RES_MONTH=d.getMonth();opsRenderReservationCalendar();}
function opsRenderReservationCalendar(updateResults=false){
 const content=document.getElementById('opsContent');if(!content)return;
 const currentSearch=document.getElementById('opsReservationSearch')?.value||'';
 const query=hrNorm(currentSearch);
 const reservations=opsReservationData().filter(x=>
  hrNorm([x.name,x.room,x.purpose,x.time,opsResLabel(x.type)].join(' ')).includes(query)
 ).sort((a,b)=>a.date-b.date);
 const yearly=OPS_RES_VIEW==='year';
 const title=OPS_RES_YEAR+'년'+(yearly?'':' '+(OPS_RES_MONTH+1)+'월');
 const first=new Date(OPS_RES_YEAR,yearly?0:OPS_RES_MONTH,1);
 const nextPeriod=new Date(OPS_RES_YEAR,yearly?12:OPS_RES_MONTH+1,1);
 const visible=reservations.filter(x=>x.date<nextPeriod&&x.endDate>=first);
 const count=items=>new Set(items.map(x=>x.row.rowNumber)).size;
 const name=x=>x.name||x.room||'예약';
 const kind=x=>x.type==='lodging'?'res-lodging':'planned';
 const shortDate=d=>(d.getMonth()+1)+'월 '+d.getDate()+'일';
 const chip=x=>{
  const label=opsResLabel(x.type);
  const description=[name(x),label,x.purpose].filter(Boolean).join(' · ');
  return '<button type="button" class="ops-event-chip ops-res-chip '+kind(x)+'" onclick="opsOpenForm('+x.row.rowNumber+')" title="'+E(description)+'" aria-label="'+E(description)+'"><strong>'+E(name(x))+'</strong></button>';
 };
 let body='';
 if(yearly){
  const months=Array.from({length:12},(_,month)=>{
   const start=new Date(OPS_RES_YEAR,month,1),end=new Date(OPS_RES_YEAR,month+1,1);
   const items=visible.filter(x=>x.date<end&&x.endDate>=start);
   const unique=[...new Map(items.map(x=>[x.row.rowNumber,x])).values()];
   const preview=unique.slice(0,3).map(x=>'<small>'+E(name(x))+' · '+E(opsResLabel(x.type))+'</small>').join('');
   return '<button type="button" class="ops-year-month" onclick="OPS_RES_MONTH='+month+';opsReservationSetView(\'month\')"><strong>'+(month+1)+'월</strong><span>'+unique.length+'건 예약</span><div>'+preview+(unique.length>3?'<small>외 '+(unique.length-3)+'건</small>':'')+'</div></button>';
  }).join('');
  body='<div class="ops-year-grid">'+months+'</div>';
 }else{
  const offset=first.getDay(),start=new Date(OPS_RES_YEAR,OPS_RES_MONTH,1-offset);
  const total=Math.ceil((offset+new Date(OPS_RES_YEAR,OPS_RES_MONTH+1,0).getDate())/7)*7;
  const today=new Date().toDateString();
  const days=Array.from({length:total},(_,i)=>{
   const day=new Date(start);day.setDate(start.getDate()+i);
   const items=reservations.filter(x=>x.date<=day&&x.endDate>=day);
   const classes=(day.getMonth()!==OPS_RES_MONTH?' outside':'')+(day.toDateString()===today?' today':'');
   return '<div class="ops-calendar-day'+classes+'"><span class="ops-day-number">'+day.getDate()+'</span><div class="ops-day-events">'+items.map(chip).join('')+'</div></div>';
  }).join('');
  const weekdays=['일','월','화','수','목','금','토'].map(day=>'<span>'+day+'</span>').join('');
  const items=visible.map(x=>{
   const date=shortDate(x.date)+(x.date.getTime()===x.endDate.getTime()?'':' ~ '+shortDate(x.endDate));
   const details=[x.purpose,x.room,x.time].filter(Boolean).join(' · ');
   return '<button type="button" class="ops-event-list-item ops-res-list-item" onclick="opsOpenForm('+x.row.rowNumber+')"><span>'+E(date)+'</span><span><strong>'+E(name(x))+'</strong>'+(details?'<small>'+E(details)+'</small>':'')+'</span><span class="ops-res-kind '+kind(x)+'">'+E(opsResLabel(x.type))+'</span></button>';
  }).join('');
  body='<div class="ops-month-calendar ops-res-calendar"><div class="ops-weekdays">'+weekdays+'</div><div class="ops-calendar-days">'+days+'</div></div>'+
   '<section class="ops-event-list ops-res-list"><h4>이달의 예약</h4>'+(items||'<p>'+(query?'검색 결과가 없습니다.':'등록된 예약이 없습니다.')+'</p>')+'</section>';
 }
 if(!updateResults){
  const heading='<div class="ops-section-head"><h3>사무실 예약</h3></div>';
  const nav='<div class="ops-event-toolbar"><div class="ops-event-nav"><button type="button" class="btn light" aria-label="이전 '+(yearly?'해':'달')+'" onclick="opsReservationShift(-1)">‹</button><strong>'+title+'</strong><button type="button" class="btn light" aria-label="다음 '+(yearly?'해':'달')+'" onclick="opsReservationShift(1)">›</button><button type="button" class="btn light" onclick="opsReservationToday()">오늘</button></div><div class="ops-event-actions"><div class="ops-event-views"><button type="button" class="btn '+(yearly?'':'light')+'" aria-pressed="'+yearly+'" onclick="opsReservationSetView(\'year\')">연간</button><button type="button" class="btn '+(yearly?'light':'')+'" aria-pressed="'+!yearly+'" onclick="opsReservationSetView(\'month\')">월간</button></div><button type="button" class="btn" onclick="opsOpenForm()">＋ 예약 등록</button></div></div>';
  const search='<div class="ops-table-tools ops-res-tools"><input id="opsReservationSearch" type="search" value="'+E(currentSearch)+'" aria-label="예약 검색" placeholder="예약자·장소·목적 검색" oninput="opsRenderReservationCalendar(true)"><span id="opsReservationCount" role="status"></span></div>';
  const legend='<div class="ops-event-legend ops-res-legend"><span class="planned">회의 · 미분류</span><span class="res-lodging">숙박</span></div>';
  content.innerHTML=heading+nav+search+legend+'<div id="opsReservationResults"></div>';
 }
 document.getElementById('opsReservationResults').innerHTML=body;
 document.getElementById('opsReservationCount').textContent=count(visible)+'건 예약';
}

function opsRenderTable(){
  if(OPS_CURRENT_TAB==='행사관리'){opsRenderEventCalendar();return;}
  if(OPS_CURRENT_TAB==='사무실 예약'){opsRenderReservationCalendar();return;}
  const content=document.getElementById('opsContent');
  if(!content)return;
  const headers=OPS_HEADERS;
  const rows=OPS_RECORDS;
  const orgNav=(OPS_CURRENT_TAB==='지부현황'||OPS_CURRENT_TAB==='지역선교부 코디')?'<div class="ops-org-subnav"><button class="btn '+(OPS_CURRENT_TAB==='지부현황'?'':'light')+'" onclick="opsOpenTab(\'지부현황\')">지부 현황</button><button class="btn '+(OPS_CURRENT_TAB==='지역선교부 코디'?'':'light')+'" onclick="opsOpenTab(\'지역선교부 코디\')">지역선교부 코디</button></div>':'';
  const isMK=OPS_CURRENT_TAB==='MK 명단';
  content.innerHTML=
    orgNav+'<div class="ops-section-head"><div><h3>'+E(OPS_CURRENT_TAB==='지부현황'?'지부 현황':OPS_CURRENT_TAB)+'</h3></div>'+
    '<div class="ops-head-actions">'+((OPS_CURRENT_TAB==='회원명단'||OPS_CURRENT_TAB==='MK 명단')?'<button class="btn light" onclick="opsRenderHR()">← 회원관리</button>':'')+'<button class="btn" onclick="opsOpenForm()">＋ '+(isMK?'MK 등록':'항목 추가')+'</button></div></div>'+
    (isMK?'<div class="ops-mk-filters"><input id="opsSearch" type="search" aria-label="MK 이름 또는 부모 선교사 검색" placeholder="MK 이름 또는 부모 선교사 검색" oninput="opsFilterRows()"><select id="opsMkBranch" onchange="opsFilterRows()"><option value="">전체 지부</option>'+[...new Set(rows.map(r=>String(r.values[1]||"").trim()).filter(Boolean))].sort().map(v=>'<option value="'+E(v)+'">'+E(v)+'</option>').join('')+'</select><select id="opsMkResidence" onchange="opsFilterRows()"><option value="">전체 거주 상태</option><option value="O">미얀마 거주</option><option value="X">해외 거주</option></select><select id="opsMkYear" onchange="opsFilterRows()"><option value="">전체 출생연도</option>'+[...new Set(rows.map(r=>String(r.values[5]||"").trim()).filter(v=>v.length===4&&Number(v)>1900))].sort((a,b)=>Number(b)-Number(a)).map(v=>'<option value="'+E(v)+'">'+E(v)+'</option>').join('')+'</select><button type="button" class="btn light" onclick="opsResetMkFilters()">초기화</button><span id="opsRowCount">'+rows.length+'명</span></div>':'<div class="ops-table-tools"><input id="opsSearch" type="search" aria-label="항목 내용 검색" placeholder="항목 내용 검색" oninput="opsFilterRows()"><span id="opsRowCount">'+rows.length+'명</span></div>')+
    '<div class="ops-table-wrap'+(isMK?' ops-mk-table-wrap':OPS_CURRENT_TAB==='업무관리'?' ops-task-table-wrap':OPS_CURRENT_TAB==='사무실 비품대장'?' ops-inventory-table-wrap':OPS_CURRENT_TAB==='운영위원회'?' ops-committee-table-wrap':'')+'"><table class="ops-table"><thead><tr>'+headers.map(h=>'<th>'+E(h)+'</th>').join('')+'<th class="ops-actions-head">관리</th></tr></thead><tbody id="opsRows">'+opsRowsHtml(rows)+'</tbody></table></div>'+
    (!rows.length?'<div class="ops-empty-inline">등록된 MK가 없습니다. <b>MK 등록</b>을 눌러 첫 자료를 입력하세요.</div>':'');
}

function opsRowsHtml(rows){
  if(!rows.length)return '<tr><td colspan="'+(OPS_HEADERS.length+1)+'" class="ops-no-rows">검색 결과가 없습니다.</td></tr>';
  const branchList=['지부현황','지부 임원 리스트'].includes(OPS_CURRENT_TAB);
  return rows.map(row=>{
    const cells=OPS_HEADERS.map((h,i)=>'<td data-label="'+E(h)+'" title="'+E(row.values[i]||'')+'">'+(branchList?'<span class="ops-branch-mobile-label">'+E(h)+'</span><b class="ops-branch-mobile-value">'+E(row.values[i]||'—')+'</b>':E(row.values[i]||''))+'</td>').join('');
    const actions=branchList
      ?'<td data-label="관리" class="ops-actions-cell"><button class="btn light ops-small-btn ops-branch-edit-btn" onclick="opsOpenForm('+row.rowNumber+')">수정</button></td>'
      :'<td data-label="관리" class="ops-actions-cell"><button class="btn light ops-small-btn" onclick="opsOpenForm('+row.rowNumber+')">수정</button><button class="btn danger ops-small-btn" onclick="opsDeleteRecord('+row.rowNumber+')">삭제</button></td>';
    return '<tr>'+cells+actions+'</tr>';
  }).join('');
}

function opsFilterRows(){
  const q=(document.getElementById('opsSearch')?.value||'').trim().toLowerCase();
  const branch=document.getElementById('opsMkBranch')?.value||'';
  const residence=document.getElementById('opsMkResidence')?.value||'';
  const year=document.getElementById('opsMkYear')?.value||'';
  const isMK=OPS_CURRENT_TAB==='MK 명단';
  const filtered=OPS_RECORDS.filter(row=>{
    const matchesText=!q||row.values.some(v=>String(v||'').toLowerCase().includes(q));
    if(!isMK)return matchesText;
    return matchesText&&(!branch||String(row.values[1]||'').trim()===branch)&&(!residence||String(row.values[6]||'').trim().toUpperCase()===residence)&&(!year||String(row.values[5]||'').trim()===year);
  });
  const tbody=document.getElementById('opsRows');
  const count=document.getElementById('opsRowCount');
  if(tbody)tbody.innerHTML=opsRowsHtml(filtered);
  if(count)count.textContent=isMK?filtered.length+'명 표시 / 전체 '+OPS_RECORDS.length+'명':filtered.length+'개 항목 표시 / 전체 '+OPS_RECORDS.length+'개';
}
function opsResetMkFilters(){
  ['opsSearch','opsMkBranch','opsMkResidence','opsMkYear'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
  opsFilterRows();
}


async function opsPaymentList(){
 if(!ME||ME.role!=='관리자')return;
 opsCollapseMenuOnMobile();OPS_CURRENT_TAB='결제 요청서';OPS_EDIT_ROW=null;
 document.querySelectorAll('.ops-tab').forEach(b=>b.classList.toggle('active',b.textContent.trim()==='재정 목록'));
 const c=document.getElementById('opsContent');if(!c)return;
 c.innerHTML='<div class="notice">불러오는 중입니다.</div>';
 try{
  const d=await A('opsListRows',[T,'결제 요청서']),rows=(d.records||[]).slice().reverse();
  window.__gmcPaySavedRows=rows;
  c.innerHTML='<div class="ops-section-head"><div><h3>재정 목록</h3></div><button class="btn" type="button" onclick="opsPaymentRequest()">새 재정 요청</button></div>'+
   '<div class="panel" style="margin-top:14px;padding:14px"><div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px"><input id="payListSearch" aria-label="요청자, 소속, 요청일 검색" placeholder="요청자, 소속, 요청일 검색" oninput="opsPayFilterList()" style="flex:1;min-width:190px;padding:10px;border:1px solid var(--line);border-radius:8px"><select id="payListStatus" aria-label="재정 요청 상태" onchange="opsPayFilterList()" style="padding:10px;border:1px solid var(--line);border-radius:8px"><option value="">전체 상태</option><option>접수</option><option>검토 중</option><option>지급 완료</option><option>반려</option></select></div><div id="payListTable">'+opsPayListTable(rows)+'</div></div>';
 }catch(e){c.innerHTML='<div class="notice error">재정 목록을 불러오지 못했습니다: '+E(e.message)+'</div><button class="btn light" onclick="opsPaymentList()">다시 시도</button>';}
}
function opsPayListTable(rows){
 if(!rows.length)return '<div class="ops-empty" style="padding:28px;text-align:center"><h3>등록된 요청이 없습니다.</h3></div>';
 return '<div class="pay-list-table-wrap"><table class="ops-table pay-list-table"><thead><tr><th>요청일</th><th>요청자</th><th>소속 / 부서</th><th>요청 합계</th><th>상태</th><th>관리</th></tr></thead><tbody>'+rows.map(r=>{const v=r.values||[];return '<tr><td data-label="요청일">'+E(v[1]||'')+'</td><td data-label="요청자"><b>'+E(v[2]||'')+'</b></td><td data-label="소속 / 부서">'+E(v[3]||'')+'</td><td data-label="요청 합계">'+E(v[4]||'')+'</td><td data-label="상태">'+E(v[5]||'접수')+'</td><td data-label="관리"><button class="btn light" type="button" onclick="opsPayOpenSavedFromList('+r.rowNumber+')">요청서 열기</button></td></tr>';}).join('')+'</tbody></table></div><div class="meta" style="margin-top:10px">총 '+rows.length+'건</div>';
}
function opsPayFilterList(){
 const q=String(document.getElementById('payListSearch')?.value||'').trim().toLowerCase();
 const status=String(document.getElementById('payListStatus')?.value||'');
 const rows=(window.__gmcPaySavedRows||[]).filter(r=>{const v=r.values||[];return (!status||String(v[5]||'접수')===status)&&(!q||[v[1],v[2],v[3],v[4]].join(' ').toLowerCase().includes(q));});
 const box=document.getElementById('payListTable');if(box)box.innerHTML=opsPayListTable(rows);
}
async function opsPayOpenSavedFromList(rowNumber){
 const row=(window.__gmcPaySavedRows||[]).find(r=>r.rowNumber===rowNumber);
 if(!row){alert('저장된 요청을 찾지 못했습니다. 목록을 새로고침해 주세요.');return;}
 await opsDashboard('재정 요청서');window.__gmcPaySavedRows=[row];opsPayOpenSaved(rowNumber);
}

function opsPaymentRequest(){
  if(!ME||ME.role!=='관리자')return;
  opsCollapseMenuOnMobile();
  OPS_CURRENT_TAB='결제 요청서';OPS_EDIT_ROW=null;
  document.querySelectorAll('.ops-tab').forEach(b=>b.classList.toggle('active',b.textContent.trim()==='재정 요청서'));
  const c=document.getElementById('opsContent');if(!c)return;
  const today=new Date(),date=today.getFullYear()+'-'+String(today.getMonth()+1).padStart(2,'0')+'-'+String(today.getDate()).padStart(2,'0');
  window.__gmcPayEditingRow=null;window.__gmcPayItems=[{id:1,description:'',amount:'',currency:'MMK'}];window.__gmcPayItemSeq=1;
  c.innerHTML=
  '<style>'+
  '.pay-wrap{display:grid;grid-template-columns:minmax(290px,.9fr) minmax(320px,1.1fr);gap:18px;align-items:start}'+
  '.pay-panel{background:#fff;border:1px solid var(--line);border-radius:12px;padding:18px;min-width:0}'+
  '.pay-panel h3{margin:0 0 14px;color:var(--n);font-size:17px}'+
  '.pay-fields{display:grid;grid-template-columns:1fr 1fr;gap:12px}'+
  '.pay-field{display:flex;flex-direction:column;gap:5px;min-width:0}'+
  '.pay-field.full{grid-column:1/-1}'+
  '.pay-field label{font-size:12px;font-weight:700;color:#53616d}'+
  '.pay-field input,.pay-field select,.pay-field textarea{width:100%;min-width:0;border:1px solid #d8e0e7;border-radius:7px;padding:10px;background:#fff;color:#1d2a35}'+
  '.pay-field textarea{min-height:62px;resize:vertical}'+
  '.pay-items{display:flex;flex-direction:column;gap:9px}'+
  '.pay-payout-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}'+
  '.pay-payout{border:1px solid #dce4ea;border-radius:8px;padding:10px;background:#fbfcfd}'+
  '.pay-payout strong{display:block;font-size:12px;color:#30485e;margin-bottom:7px}'+
  '.pay-payout label{display:block;font-size:11px;color:#667581;margin:6px 0 3px}'+
  '.pay-payout input,.pay-payout select{width:100%;min-width:0;border:1px solid #d8e0e7;border-radius:6px;padding:8px;background:#fff}'+
  '@media(max-width:430px){.pay-payout-grid{grid-template-columns:1fr}}'+
  '.pay-item{border:1px solid #dce4ea;border-radius:9px;padding:12px;background:#fbfcfd}'+
  '.pay-item-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:9px;font-size:12px;font-weight:800;color:#31485d}'+
  '.pay-item-grid{display:grid;grid-template-columns:minmax(0,1fr) 115px 105px;gap:8px;align-items:end}'+
  '.pay-item-grid label{display:block;font-size:11px;color:#667581;margin-bottom:4px}'+
  '.pay-item-grid input,.pay-item-grid select{width:100%;min-width:0;border:1px solid #d8e0e7;border-radius:7px;padding:9px;background:#fff}'+
  '.pay-remove{border:0;background:#f8eaea;color:#963b3b;border-radius:6px;padding:5px 9px;font-size:11px}'+
  '.pay-add{width:100%;border:1px dashed #9aabba;background:#f5f8fa;color:#24435d;border-radius:8px;padding:10px;font-weight:700;margin-top:9px}'+
  '.pay-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}'+
  '.pay-saved-list{margin-top:14px;border:1px solid #dce4ea;border-radius:9px;padding:12px;background:#fbfcfd;max-height:360px;overflow:auto}'+
  '.pay-saved-row{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;padding:10px 2px;border-bottom:1px solid #e5eaee;font-size:12px}'+
  '.pay-preview{background:#eef2f5;border-radius:10px;padding:12px;overflow:auto}'+
  '.pay-paper{width:100%;max-width:560px;margin:auto;background:#fff;box-shadow:0 3px 14px #102b4418;padding:42px 24px 32px;color:#172c40}'+
  '.pay-signs{display:grid;grid-template-columns:1fr 1fr;border:1px solid #233b52;margin:18px 0}'+
  '.pay-sign{min-height:82px;text-align:center;border-right:1px solid #233b52}.pay-sign:last-child{border:0}'+
  '.pay-sign b{display:block;background:#203b56;color:#fff;padding:7px;font-size:12px}.pay-sign span{display:block;padding:21px 4px;color:#536575;font-size:11px}'+
  '.pay-paper table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:11px;margin:0}'+
  '.pay-paper th,.pay-paper td{border:1px solid #d6dee5;padding:8px 8px;text-align:left;vertical-align:middle;overflow-wrap:anywhere;line-height:1.55}'+
  '.pay-paper th{background:#f0f3f6;font-weight:700;color:#29445c}'+
  '.pay-paper .pay-doc-title{text-align:center;font-size:23px;font-weight:800;letter-spacing:.08em;margin:0}'+
  '.pay-paper .pay-doc-sub{text-align:center;font-size:10px;letter-spacing:.12em;margin:3px 0 14px;color:#697887}'+
  '.pay-paper .pay-section{display:flex;align-items:center;gap:7px;color:#17344f;font-size:12px;font-weight:800;margin:23px 0 8px;line-height:1.4}.pay-paper .pay-section:before{content:"";display:block;width:3px;height:13px;background:#17344f;flex:none}.pay-paper .pay-doc-block{margin:0}.pay-paper .pay-items-table th{text-align:center}.pay-paper .pay-total-line{display:flex;justify-content:space-between;gap:8px;align-items:center;padding:4px 0}.pay-paper .pay-total-line strong{font-size:14px;text-align:right;overflow-wrap:anywhere}'+
  '.pay-paper .pay-total{color:#17344f;font-weight:700;font-size:11px;margin:9px 0 0;padding:10px 12px;background:#eaf0f5;border:1px solid #d6dee5;border-left:3px solid #17344f;line-height:1.5}'+
  '.pay-paper .pay-footer{text-align:center;border-top:2px solid #203b56;padding-top:12px;margin-top:23px;font-size:10px;letter-spacing:.08em}'+
  '@media(max-width:760px){.pay-wrap{grid-template-columns:1fr}.pay-panel{padding:13px}.pay-preview{padding:7px}.pay-paper{padding:34px 16px 24px}.pay-item-grid{grid-template-columns:minmax(0,1fr) 95px 88px;gap:6px}.pay-item-grid input,.pay-item-grid select{padding:8px;font-size:12px}}'+
  '@media(max-width:520px){.pay-fields{grid-template-columns:1fr}.pay-field.full{grid-column:auto}.pay-payout-grid{grid-template-columns:1fr}.pay-actions{display:grid;grid-template-columns:1fr 1fr}.pay-actions .btn{width:100%;min-height:42px;padding:9px 7px;font-size:13px}.pay-paper{padding:28px 10px 20px;overflow-wrap:anywhere}.pay-paper table{table-layout:fixed;font-size:10px}.pay-paper th,.pay-paper td{padding:6px 4px;overflow-wrap:anywhere;word-break:break-word}.pay-signs{margin:12px 0}.pay-sign{min-height:70px}.pay-sign span{padding:16px 3px}}'+
  '@media(max-width:700px){.pay-list-table-wrap{overflow:visible!important}.pay-list-table{display:block!important;width:100%!important;min-width:0!important}.pay-list-table thead{display:none!important}.pay-list-table tbody{display:grid!important;gap:10px!important}.pay-list-table tr{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px 12px!important;padding:13px!important;border:1px solid #dfe7ed!important;border-radius:11px!important;background:#fff!important}.pay-list-table td{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:4px!important;min-width:0!important;padding:2px!important;border:0!important;white-space:normal!important;overflow-wrap:anywhere!important;font-size:13px!important}.pay-list-table td:before{content:attr(data-label)!important;color:#718596!important;font-size:11px!important;font-weight:700!important}.pay-list-table td[data-label="요청 합계"]{grid-column:1/-1!important}.pay-list-table td[data-label="관리"]{grid-column:1/-1!important;display:flex!important;flex-direction:row!important;justify-content:flex-end!important;padding-top:8px!important;border-top:1px solid #edf1f4!important}.pay-list-table td[data-label="관리"]:before{margin-right:auto!important}.pay-list-table td[data-label="관리"] .btn{min-height:38px!important}}'+
  '@media(max-width:390px){.pay-item-grid{grid-template-columns:1fr 1fr}.pay-item-grid .pay-desc{grid-column:1/-1}}'+
  '</style>'+
  '<div class="pay-wrap"><section class="pay-panel">'+
  '<div class="admin-kicker">FINANCE DOCUMENT</div><h3>재정 요청 정보 입력</h3>'+
  '<div class="pay-fields">'+
  '<div class="pay-field"><label for="payDate">요청일</label><input id="payDate" type="date" value="'+date+'" oninput="opsPayPreview()"></div>'+
  '<div class="pay-field"><label for="payName">요청자</label><input id="payName" placeholder="성명" oninput="opsPayPreview()"></div>'+
  '<div class="pay-field"><label for="payDept">소속 / 부서</label><input id="payDept" placeholder="지부 또는 부서" oninput="opsPayPreview()"></div>'+
  '<div class="pay-field"><label for="payPhone">연락처</label><input id="payPhone" placeholder="연락처" oninput="opsPayPreview()"></div>'+
  '<div class="pay-field full" style="border-top:1px solid #e0e7ed;padding-top:12px"><strong style="font-size:13px;color:#17344f">행사 정보</strong></div>'+
  '<div class="pay-field full"><label for="payEventTitle">행사제목</label><input id="payEventTitle" placeholder="행사 또는 사역 제목" oninput="opsPayPreview()"></div>'+
  '<div class="pay-field full"><label for="payEventDateTime">일시</label><input id="payEventDateTime" placeholder="예: 2026-12-08 ~ 12-10 / 10:00" oninput="opsPayPreview()"></div>'+
  '<div class="pay-field"><label for="payEventPlace">장소</label><input id="payEventPlace" placeholder="행사 장소" oninput="opsPayPreview()"></div>'+
  '<div class="pay-field"><label for="payEventParticipants">참가인원</label><input id="payEventParticipants" type="number" min="0" step="1" inputmode="numeric" placeholder="명" oninput="opsPayPreview()"></div>'+
  '<div class="pay-field full" style="border-top:1px solid #e0e7ed;padding-top:12px"><label>통화별 수령 방법</label><div class="pay-payout-grid">'+opsPayPayoutEditor('MMK','미얀마 짯 (MMK)')+opsPayPayoutEditor('KRW','한국 원화 (KRW)')+'</div></div>'+
  '<div class="pay-field full"><label>요청 항목</label><div id="payItems" class="pay-items"></div><button type="button" class="pay-add" onclick="opsPayAddItem()">＋ 요청 항목 추가</button></div>'+
  '<div class="pay-field full"><label for="payAttach">첨부 자료</label><input id="payAttach" placeholder="견적서, 영수증 등 (선택)" oninput="opsPayPreview()"></div>'+
  '<div class="pay-field full"><label for="payNote">비고</label><textarea id="payNote" rows="2" placeholder="추가 전달 사항" oninput="opsPayPreview()"></textarea></div>'+
  '</div><div class="pay-actions"><button class="btn" type="button" onclick="opsPaySave()">요청서 저장</button><button class="btn light" type="button" onclick="opsPayDownload()">이미지 다운로드</button><button class="btn light" type="button" onclick="opsPayShare()">카카오톡 공유</button></div><div id="paySavedList" class="pay-saved-list" hidden></div>'+
  ''+
  '</section><section class="pay-panel"><div class="admin-kicker">LIVE PREVIEW</div><h3>재정 요청서 미리보기</h3><div class="pay-preview"><div class="pay-paper" id="payPaper"></div></div></section></div>';
  opsPayRenderItems();opsPayMethodChanged();opsPayPreview();
}
async function opsPaySave(){
  if(!ME||ME.role!=='관리자')return;
  if(!opsPayValidate())return;
  const totals=opsPayTotals();
  const payload={date:opsPayVal('payDate'),name:opsPayVal('payName'),dept:opsPayVal('payDept'),phone:opsPayVal('payPhone'),eventTitle:opsPayVal('payEventTitle'),eventDateTime:opsPayVal('payEventDateTime'),eventPlace:opsPayVal('payEventPlace'),eventParticipants:opsPayVal('payEventParticipants'),attach:opsPayVal('payAttach'),note:opsPayVal('payNote'),payouts:Object.fromEntries(['MMK','KRW'].map(c=>[c,{method:opsPayVal('payMethod_'+c)||'현금',provider:opsPayVal('payProvider_'+c),number:opsPayVal('payReceiverNumber_'+c)}])),items:(window.__gmcPayItems||[]).map(x=>({...x})),totals};
  if(!payload.name){alert('요청자를 입력해 주세요.');document.getElementById('payName')?.focus();return;}
  const id='PAY-'+Date.now(),summary=[totals.MMK?'MMK '+opsPayFormat(totals.MMK,'MMK'):'',totals.KRW?'KRW '+opsPayFormat(totals.KRW,'KRW'):''].filter(Boolean).join(' / ');
  try{if(window.__gmcPayEditingRow){const old=(window.__gmcPaySavedRows||[]).find(r=>r.rowNumber===window.__gmcPayEditingRow);const oldValues=old?.values||[];await A('opsUpdateRow',[T,'결제 요청서',window.__gmcPayEditingRow,[oldValues[0]||id,payload.date,payload.name,payload.dept,summary,oldValues[5]||'접수',JSON.stringify(payload),oldValues[7]||new Date().toISOString()]]);alert('수정 내용을 저장했습니다.');}else{await A('opsCreateRow',[T,'결제 요청서',[id,payload.date,payload.name,payload.dept,summary,'접수',JSON.stringify(payload),new Date().toISOString()]]);alert('재정 요청서를 저장했습니다.');}window.__gmcPayEditingRow=null;await opsPaymentList();}
  catch(e){alert('저장하지 못했습니다: '+e.message);}
}
async function opsPayShowList(){
  const box=document.getElementById('paySavedList');if(!box)return;
  box.hidden=false;box.innerHTML='<div class="meta">저장된 요청을 불러오는 중...</div>';
  try{const d=await A('opsListRows',[T,'결제 요청서']),rows=(d.records||[]).slice().reverse();
    if(!rows.length){box.innerHTML='<b>저장된 재정 요청이 없습니다.</b>';return;}
    window.__gmcPaySavedRows=rows;
    box.innerHTML='<div style="font-weight:800;color:#30485e;margin-bottom:8px">저장된 재정 요청 ('+rows.length+'건)</div>'+rows.map(r=>{const v=r.values||[];return '<div class="pay-saved-row"><div><b>'+E(v[1]||'')+' · '+E(v[2]||'')+'</b><div class="meta">'+E(v[3]||'')+' · '+E(v[4]||'')+' · '+E(v[5]||'접수')+'</div></div><button class="btn light" type="button" onclick="opsPayOpenSaved('+r.rowNumber+')">열기</button></div>';}).join('');
  }catch(e){box.innerHTML='<div class="error notice">목록을 불러오지 못했습니다: '+E(e.message)+'</div>';}
}
function opsPayOpenSaved(rowNumber){
  const row=(window.__gmcPaySavedRows||[]).find(r=>r.rowNumber===rowNumber);if(!row){alert('저장된 요청을 찾지 못했습니다.');return;}
  try{const data=JSON.parse(row.values?.[6]||'{}');
    window.__gmcPayEditingRow=rowNumber;const saveBtn=document.querySelector('.pay-actions button[onclick="opsPaySave()"]');if(saveBtn)saveBtn.textContent='수정 저장';
    const ids={date:'payDate',name:'payName',dept:'payDept',phone:'payPhone',eventTitle:'payEventTitle',eventDateTime:'payEventDateTime',eventPlace:'payEventPlace',eventParticipants:'payEventParticipants',attach:'payAttach',note:'payNote'};
    Object.keys(ids).forEach(k=>{const el=document.getElementById(ids[k]);if(el)el.value=data[k]??'';});
    ['MMK','KRW'].forEach(c=>{const q=data.payouts?.[c]||{};const m=document.getElementById('payMethod_'+c);if(m)m.value=q.method||'현금';const v=document.getElementById('payProvider_'+c);if(v)v.value=q.provider||'';const n=document.getElementById('payReceiverNumber_'+c);if(n)n.value=q.number||'';opsPayPayoutChanged(c);});
    window.__gmcPayItems=(data.items||[]).map((x,n)=>({...x,id:n+1}));window.__gmcPayItemSeq=window.__gmcPayItems.length;
    if(!window.__gmcPayItems.length){window.__gmcPayItems=[{id:1,description:'',amount:'',currency:'MMK'}];window.__gmcPayItemSeq=1;}
    opsPayRenderItems();opsPayPreview();const box=document.getElementById('paySavedList');if(box)box.hidden=true;
  }catch(e){alert('저장된 요청 데이터를 읽지 못했습니다: '+e.message);}
}
function opsPayAddItem(){
  const items=window.__gmcPayItems||[];items.push({id:++window.__gmcPayItemSeq,description:'',amount:'',currency:'MMK'});opsPayRenderItems();opsPayPreview();
}
function opsPayRemoveItem(id){
  const items=window.__gmcPayItems||[];if(items.length<=1){alert('요청 항목은 최소 1건이 필요합니다.');return;}
  window.__gmcPayItems=items.filter(x=>x.id!==id);opsPayRenderItems();opsPayPreview();
}
function opsPayRenderItems(){
  const box=document.getElementById('payItems');if(!box)return;
  box.innerHTML=(window.__gmcPayItems||[]).map((item,i)=>
    '<div class="pay-item"><div class="pay-item-head"><span>항목 '+(i+1)+'</span><button type="button" class="pay-remove" onclick="opsPayRemoveItem('+item.id+')">삭제</button></div>'+
    '<div class="pay-item-grid"><div class="pay-desc"><label>요청 내용</label><input aria-label="요청 항목 '+(i+1)+' 내용" data-pay-id="'+item.id+'" data-pay-field="description" value="'+E(item.description)+'" placeholder="예: 교통비, 물품 구입" oninput="opsPayItemChanged(this)"></div>'+
    '<div><label>금액</label><input aria-label="요청 항목 '+(i+1)+' 금액" data-pay-id="'+item.id+'" data-pay-field="amount" value="'+E(item.amount)+'" inputmode="decimal" placeholder="금액" oninput="opsPayItemChanged(this)"></div>'+
    '<div><label>통화</label><select aria-label="요청 항목 '+(i+1)+' 통화" data-pay-id="'+item.id+'" data-pay-field="currency" onchange="opsPayItemChanged(this)"><option value="MMK" '+(item.currency==='MMK'?'selected':'')+'>MMK 짯</option><option value="KRW" '+(item.currency==='KRW'?'selected':'')+'>KRW 원</option></select></div></div></div>'
  ).join('');
}
function opsPayItemChanged(el){
  const item=(window.__gmcPayItems||[]).find(x=>x.id===Number(el.dataset.payId));if(!item)return;
  item[el.dataset.payField]=el.value;opsPayPreview();
}
function opsPayVal(id){return document.getElementById(id)?.value?.trim()||'';}
function opsPayPayoutEditor(currency,label){
  return '<div class="pay-payout"><strong>'+label+'</strong><label for="payMethod_'+currency+'">받는 방법</label><select id="payMethod_'+currency+'" onchange="opsPayPayoutChanged(\''+currency+'\')"><option value="현금">현금</option><option value="페이">페이</option><option value="은행 송금">은행 송금</option></select><div id="payPayoutDetails_'+currency+'" hidden><label for="payProvider_'+currency+'" id="payProviderLabel_'+currency+'">페이 종류 (선택)</label><input id="payProvider_'+currency+'" placeholder="예: KBZPay" oninput="opsPayPreview()"><label for="payReceiverNumber_'+currency+'" id="payReceiverLabel_'+currency+'">페이 수령 번호</label><input id="payReceiverNumber_'+currency+'" placeholder="번호 입력" oninput="opsPayPreview()"></div></div>';
}
function opsPayMethodChanged(){opsPayPayoutChanged('MMK');opsPayPayoutChanged('KRW');}
function opsPayPayoutChanged(currency){
  const method=opsPayVal('payMethod_'+currency),details=document.getElementById('payPayoutDetails_'+currency),providerLabel=document.getElementById('payProviderLabel_'+currency),receiverLabel=document.getElementById('payReceiverLabel_'+currency),receiver=document.getElementById('payReceiverNumber_'+currency),provider=document.getElementById('payProvider_'+currency),totals=opsPayTotals();
  const needs=method==='페이'||method==='은행 송금';
  if(details)details.hidden=!needs;
  if(providerLabel)providerLabel.textContent=method==='은행 송금'?'은행명 (선택)':'페이 종류 (선택)';
  if(receiverLabel)receiverLabel.textContent=method==='은행 송금'?'은행 계좌번호':'페이 수령 번호';
  if(receiver){receiver.required=needs&&Number(totals[currency]||0)>0;receiver.placeholder=method==='은행 송금'?'은행 계좌번호 입력':'페이 수령 전화번호 또는 계정 번호 입력';}
  if(provider)provider.placeholder=method==='은행 송금'?'예: KBZ Bank':'예: KBZPay, WavePay';
  opsPayPreview();
}
function opsPayPayoutInfo(currency){
  const method=opsPayVal('payMethod_'+currency)||'현금';
  if(method==='현금')return '현금';
  const provider=opsPayVal('payProvider_'+currency),number=opsPayVal('payReceiverNumber_'+currency);
  return method+(provider?' · '+provider:'')+(number?' · '+number:'');
}
function opsPayEscape(s){return E(s).replace(/\r?\n/g,'<br>');}
function opsPayTotals(){
  const totals={MMK:0,KRW:0};
  (window.__gmcPayItems||[]).forEach(x=>{const n=Number(String(x.amount||'').replace(/,/g,''));if(Number.isFinite(n)&&x.amount!=='')totals[x.currency]=(totals[x.currency]||0)+n;});
  return totals;
}
function opsPayFormat(n,currency){return Number(n||0).toLocaleString('en-US')+(currency==='KRW'?' 원':' 짯');}
function opsPayEventFields(){return [['행사제목',opsPayVal('payEventTitle')],['일시',opsPayVal('payEventDateTime')],['장소',opsPayVal('payEventPlace')],['참가인원',opsPayVal('payEventParticipants')!==''?opsPayVal('payEventParticipants')+'명':'']];}
function opsPayDocInfo(){
 const totals=opsPayTotals(),event=opsPayEventFields();
 const basic=[
  [['요청일',opsPayVal('payDate')],['요청자',opsPayVal('payName')]],
  [['소속 / 부서',opsPayVal('payDept')],['연락처',opsPayVal('payPhone')]]
 ];
 if(totals.MMK)basic.push([['MMK 수령',opsPayPayoutInfo('MMK')]]);
 if(totals.KRW)basic.push([['KRW 수령',opsPayPayoutInfo('KRW')]]);
 return {basic,event:[[event[0]],[event[1]],[event[2],event[3]]],notes:[[['첨부 자료',opsPayVal('payAttach')]],[['비고',opsPayVal('payNote')]]],totals};
}
function opsPayPreview(){
 const paper=document.getElementById('payPaper');if(!paper)return;
 const {basic,event,notes,totals}=opsPayDocInfo(),items=window.__gmcPayItems||[];
 const infoTable=rows=>'<table><colgroup><col style="width:18%"><col style="width:32%"><col style="width:18%"><col style="width:32%"></colgroup><tbody>'+rows.map(r=>'<tr>'+r.map(([label,value])=>'<th>'+E(label)+'</th><td'+(r.length===1?' colspan="3"':'')+'>'+opsPayEscape(value||'')+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 const section=(title,html)=>'<div class="pay-doc-block"><div class="pay-section">'+title+'</div>'+html+'</div>';
 const rows=items.map((x,i)=>'<tr><td style="text-align:center">'+(i+1)+'</td><td>'+opsPayEscape(x.description)+'</td><td style="text-align:right">'+E(x.amount?Number(String(x.amount).replace(/,/g,'')).toLocaleString('en-US'):'')+'</td><td style="text-align:center">'+E(x.currency)+'</td></tr>').join('');
 const summary=['MMK','KRW'].filter(k=>totals[k]).map(k=>'<div class="pay-total-line"><span>'+k+'</span><strong>'+E(opsPayFormat(totals[k],k))+'</strong></div>').join('');
 paper.innerHTML='<h2 class="pay-doc-title">재정 요청서</h2><div class="pay-doc-sub">FINANCIAL REQUEST FORM</div>'+
  '<div class="pay-signs"><div class="pay-sign"><b>행정 코디네이터</b><span>서명 또는 인</span></div><div class="pay-sign"><b>지역대표</b><span>서명 또는 인</span></div></div>'+
  section('기본 정보',infoTable(basic))+
  section('행사 정보',infoTable(event))+
  section('요청 내역','<table class="pay-items-table"><colgroup><col style="width:8%"><col style="width:52%"><col style="width:26%"><col style="width:14%"></colgroup><thead><tr><th>No.</th><th>요청 내용</th><th>금액</th><th>통화</th></tr></thead><tbody>'+rows+'</tbody></table><div class="pay-total">통화별 요청 합계'+(summary||'<div class="pay-total-line">금액 미입력</div>')+'</div>')+
  section('첨부 및 비고',infoTable(notes))+
  '<p style="text-align:center;font-size:11px;margin:22px 0 12px">위와 같이 재정 지원을 요청합니다.</p><p style="text-align:center;font-size:11px">요청자 : '+E(opsPayVal('payName'))+' (서명)</p><div class="pay-footer">GMS 미얀마 지역선교부</div>';
}
function opsPayCanvas(){
 opsPayPreview();
 if(!document.getElementById('payPaper'))throw new Error('미리보기를 찾을 수 없습니다.');
 const canvas=document.createElement('canvas'),scale=2,W=620,ctx=canvas.getContext('2d');
 const {basic,event,notes,totals}=opsPayDocInfo(),items=window.__gmcPayItems||[];
 const draw=H=>{
  canvas.width=W*scale;canvas.height=H*scale;ctx.scale(scale,scale);
  const L=42,R=578,WIDTH=536,navy='#17344f',ink='#243746',muted='#71808d',border='#d6dee5',shade='#f0f3f6';let y=74;
  ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);
  const rect=(x,yy,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,yy,w,h);};
  const line=(x1,y1,x2,y2,color=border,width=0.8)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();};
  const frame=(x,yy,w,h,color=border)=>{ctx.strokeStyle=color;ctx.lineWidth=.8;ctx.strokeRect(x,yy,w,h);};
  const font=(size,weight)=>{ctx.font=weight+' '+size+'px Arial, "Noto Sans KR", sans-serif';};
  const txt=(t,x,yy,size=10,color=ink,weight='400',align='left')=>{ctx.fillStyle=color;font(size,weight);ctx.textAlign=align;ctx.fillText(String(t??''),x,yy);};
  const wrap=(value,maxWidth,size=10,weight='400')=>{font(size,weight);const out=[];String(value??'').split(/\r?\n/).forEach(part=>{let s='';for(const ch of part){if(s&&ctx.measureText(s+ch).width>maxWidth){out.push(s);s='';}s+=ch;}out.push(s);});return out.length?out:[''];};
  const section=t=>{y+=23;rect(L,y,3,13,navy);txt(t,L+10,y+11,12,navy,'700');y+=22;};
  const row=(pairs,minHeight=30)=>{
   const widths=pairs.length===2?[WIDTH/2,WIDTH/2]:[WIDTH],labelW=96;
   const values=pairs.map((p,i)=>wrap(p[1],widths[i]-labelW-18)),labels=pairs.map(p=>wrap(p[0],labelW-16,10,'700'));
   const h=Math.max(minHeight,...values.map(a=>a.length*14+12),...labels.map(a=>a.length*14+12));
   let x=L;
   pairs.forEach(([label,value],i)=>{const w=widths[i];rect(x,y,labelW,h,shade);line(x+labelW,y,x+labelW,y+h);if(i)line(x,y,x,y+h);labels[i].forEach((v,j)=>txt(v,x+9,y+(h-labels[i].length*14)/2+10+j*14,10,navy,'700'));values[i].forEach((v,j)=>txt(v,x+labelW+9,y+(h-values[i].length*14)/2+10+j*14));x+=w;});
   frame(L,y,WIDTH,h);y+=h;
  };
  txt('재정 요청서',310,y,24,navy,'700','center');y+=18;txt('FINANCIAL REQUEST FORM',310,y,9,muted,'400','center');y+=20;
  rect(L,y,WIDTH,22,navy);txt('행정 코디네이터',L+134,y+15,10,'#fff','700','center');txt('지역대표',R-134,y+15,10,'#fff','700','center');
  frame(L,y,WIDTH,70,navy);line(310,y,310,y+70,navy);txt('서명 또는 인',L+134,y+55,9,muted,'400','center');txt('서명 또는 인',R-134,y+55,9,muted,'400','center');y+=70;
  section('기본 정보');basic.forEach(p=>row(p));
  section('행사 정보');event.forEach(p=>row(p));
  section('요청 내역');
  const col=[L,L+40,L+320,L+460,R];
  rect(L,y,WIDTH,26,shade);frame(L,y,WIDTH,26);
  ['No.','요청 내용','금액','통화'].forEach((v,i)=>{if(i)line(col[i],y,col[i],y+26);txt(v,(col[i]+col[i+1])/2,y+17,10,navy,'700','center');});y+=26;
  items.forEach((item,i)=>{
   const desc=wrap(item.description,col[2]-col[1]-18),amount=item.amount?Number(String(item.amount).replace(/,/g,'')).toLocaleString('en-US'):'',amt=wrap(amount,col[3]-col[2]-16);
   const h=Math.max(34,Math.max(desc.length,amt.length)*14+12);frame(L,y,WIDTH,h);for(let j=1;j<4;j++)line(col[j],y,col[j],y+h);
   txt(i+1,(col[0]+col[1])/2,y+h/2+3,10,ink,'400','center');
   desc.forEach((v,j)=>txt(v,col[1]+9,y+(h-desc.length*14)/2+10+j*14));
   amt.forEach((v,j)=>txt(v,col[3]-8,y+(h-amt.length*14)/2+10+j*14,10,ink,'400','right'));
   txt(item.currency,(col[3]+col[4])/2,y+h/2+3,10,ink,'400','center');y+=h;
  });
  const sums=['MMK','KRW'].filter(k=>totals[k]).map(k=>({k,lines:wrap(opsPayFormat(totals[k],k),WIDTH-105,14,'700')}));
  y+=8;const totalH=25+(sums.length?sums.reduce((n,s)=>n+Math.max(22,s.lines.length*18+4),0):22)+8;
  rect(L,y,WIDTH,totalH,'#eaf0f5');rect(L,y,3,totalH,navy);frame(L,y,WIDTH,totalH);txt('통화별 요청 합계',L+12,y+17,10,navy,'700');
  let sy=y+25;
  if(!sums.length)txt('금액 미입력',L+12,sy+12,10,muted);
  sums.forEach(s=>{txt(s.k,L+12,sy+13,11,navy,'700');s.lines.forEach((v,j)=>txt(v,R-12,sy+14+j*18,14,navy,'700','right'));sy+=Math.max(22,s.lines.length*18+4);});y+=totalH;
  section('첨부 및 비고');row(notes[0],30);row(notes[1],44);
  y+=25;txt('위와 같이 재정 지원을 요청합니다.',310,y,10,ink,'400','center');y+=25;
  const sign=wrap('요청자 : '+opsPayVal('payName')+'  (서명)',WIDTH);
  sign.forEach((v,j)=>txt(v,310,y+j*14,10,ink,'400','center'));y+=sign.length*14+15;
  line(L,y,R,y,navy,1.2);txt('GMS 미얀마 지역선교부',310,y+16,10,muted,'700','center');
  return y+16+44;
 };
 const required=draw(877);if(required>877)draw(Math.ceil(required));
 return new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
}
async function opsPayDownload(){
  if(!ME||ME.role!=='관리자')return;
  if(!opsPayValidate())return;
  try{const blob=await opsPayCanvas();if(!blob)throw new Error('이미지를 만들지 못했습니다.');const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='GMC_재정요청서_'+(opsPayVal('payDate')||'').replace(/-/g,'')+'.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}
  catch(e){alert(e.message||'이미지 다운로드에 실패했습니다.');}
}
function opsPayValidate(){
  const people=opsPayVal('payEventParticipants');if(people!==''&&(!Number.isInteger(Number(people))||Number(people)<0)){alert('참가인원은 0 이상의 정수로 입력해 주세요.');document.getElementById('payEventParticipants')?.focus();return false;}
  const items=window.__gmcPayItems||[];
  if(!items.length||items.some(x=>!x.description.trim()||!x.amount.trim()||!Number.isFinite(Number(String(x.amount).replace(/,/g,'')))||Number(String(x.amount).replace(/,/g,''))<0)){alert('각 요청 항목의 내용과 올바른 금액을 입력해 주세요.');return false;}
  const totals=opsPayTotals();
  for(const currency of ['MMK','KRW']){if(totals[currency]>0){const method=opsPayVal('payMethod_'+currency)||'현금';if((method==='페이'||method==='은행 송금')&&!opsPayVal('payReceiverNumber_'+currency)){alert(currency+' '+(method==='페이'?'페이 수령 번호':'은행 계좌번호')+'를 입력해 주세요.');document.getElementById('payReceiverNumber_'+currency)?.focus();return false;}}}
  return true;
}
async function opsPayShare(){
  if(!ME||ME.role!=='관리자')return;
  if(!opsPayValidate())return;
  try{
    const blob=await opsPayCanvas();if(!blob)throw new Error('이미지를 만들지 못했습니다.');
    const file=new File([blob],'GMC_재정요청서.png',{type:'image/png'});
    if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){
      await navigator.share({files:[file],title:'GMC 재정 요청서',text:'재정 요청서를 공유합니다.'});
    }else{
      const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
      alert('이 기기는 이미지 직접 공유를 지원하지 않아 PNG를 다운로드했습니다. 카카오톡 대화창에 첨부해 주세요.');
    }
  }catch(e){if(e?.name!=='AbortError')alert(e.message||'공유를 실행하지 못했습니다. PNG를 다운로드해 카카오톡에 첨부해 주세요.');}
}

function opsDateIso(value){
  const raw=String(value||'').trim();if(!raw)return '';
  const m=raw.match(/(20\d{2})[./년 -]\s*(\d{1,2})[./월 -]\s*(\d{1,2})/);
  if(m)return m[1]+'-'+String(m[2]).padStart(2,'0')+'-'+String(m[3]).padStart(2,'0');
  const d=new Date(raw);if(isNaN(d))return '';
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function opsResLabel(type){return type==='meeting'?'회의':type==='lodging'?'숙박':'미분류';}
function opsResChoice(name,value,label,desc,checked){
 return '<label class="res-choice"><input type="radio" name="'+name+'" value="'+value+'" '+(checked?'checked ':'')+'onchange="opsResSync()"><span><strong>'+label+'</strong><small>'+desc+'</small></span></label>';
}
function opsResDateRow(start='',end='',mode='multiple',lodging=false){
 const range=mode==='range'||(mode==='multiple'&&!!end);
 return '<div class="res-date-row'+(range?' is-range':'')+'" data-res-date-row><div class="ops-field"><label>'+ (range?(lodging?'입실일':'시작일'):'사용 날짜')+'</label><input type="date" data-res-start value="'+E(start)+'" aria-label="사용 시작 날짜"></div>'+(range?'<div class="ops-field"><label>'+(lodging?'퇴실일':'종료일')+'</label><input type="date" data-res-end value="'+E(end)+'" aria-label="사용 종료 날짜"></div>':'')+(mode==='multiple'?'<button type="button" class="res-remove" onclick="opsRemoveReservationDate(this)" aria-label="날짜 삭제">×</button>':'')+'</div>';
}
function opsResReadRows(){
 return Array.from(document.querySelectorAll('#opsReservationDates [data-res-date-row]')).map(row=>({start:row.querySelector('[data-res-start]').value,end:row.querySelector('[data-res-end]')?.value||''}));
}
function opsResSync(initial){
 const form=document.getElementById('opsResForm');if(!form)return;
 const type=form.querySelector('input[name=resType]:checked')?.value||'',mode=form.querySelector('input[name=resMode]:checked')?.value||'';
 const dates=document.getElementById('opsReservationDates'),oldMode=dates.dataset.mode||'',oldType=dates.dataset.type||'';
 document.getElementById('resPeriod').hidden=!type;
 document.getElementById('resDetails').hidden=!type||!mode;
 document.getElementById('resDatesWrap').hidden=!type||!mode;
 document.getElementById('resAddDate').hidden=mode!=='multiple';
 document.getElementById('resSubmit').disabled=!type||!mode;
 document.getElementById('resTitleLabel').textContent=type==='lodging'?'숙박명 / 사용 목적':'회의명';
 document.getElementById('resTimeLabel').textContent=type==='lodging'?'입실·퇴실 시간 (선택)':'예약 시간';
 const time=document.getElementById('resTime');time.placeholder=type==='lodging'?'예: 입실 15:00 / 퇴실 11:00':'예: 09:00 ~ 11:00';
 document.getElementById('resDateHelp').textContent=mode==='range'?(type==='lodging'?'입실일부터 퇴실일까지 선택하세요.':'시작일부터 종료일까지 매일 같은 시간으로 예약합니다.'):mode==='multiple'?'필요한 날짜만 추가하세요.':'사용할 날짜를 하나 선택하세요.';
 if(!type||!mode)return;
 if(initial||oldMode!==mode||oldType!==type){
  let prev=Array.isArray(initial)?initial:opsResReadRows();
  if(oldMode&&oldMode!==mode){
   if(mode==='single')prev=prev.slice(0,1).map(x=>({start:x.start,end:''}));
   if(mode==='range')prev=[{start:prev[0]?.start||'',end:prev[prev.length-1]?.end||prev[prev.length-1]?.start||''}];
  }
  if(!prev.length)prev=[{start:'',end:''}];
  if(mode!=='multiple')prev=prev.slice(0,1);
  dates.innerHTML=prev.map(x=>opsResDateRow(x.start,mode==='single'?'':x.end,mode,type==='lodging')).join('');
  dates.dataset.mode=mode;dates.dataset.type=type;
 }
}
function opsAddReservationDate(){
 const dates=document.getElementById('opsReservationDates');if(!dates||dates.dataset.mode!=='multiple')return;
 dates.insertAdjacentHTML('beforeend',opsResDateRow('','','multiple',dates.dataset.type==='lodging'));
 dates.lastElementChild.querySelector('input')?.focus();
}
function opsRemoveReservationDate(button){
 const row=button.closest('[data-res-date-row]'),list=row?.parentElement;if(!list)return;
 if(list.children.length===1){row.querySelectorAll('input').forEach(input=>input.value='');return;}row.remove();
}
function opsOpenReservationForm(record){
 const values=record?.values||[],ix=re=>OPS_HEADERS.findIndex(h=>re.test(String(h))),v=re=>String(values[ix(re)]||'');
 const type=v(/^예약 유형$/),storedMode=v(/^사용 방식$/);
 const ranges=opsReservationRanges(values[opsReservationDateIndex()],values[opsReservationEndIndex()]);
 const mode=['single','range','multiple'].includes(storedMode)?storedMode:ranges.length>1?'multiple':ranges.length===1?(ranges[0].start.getTime()===ranges[0].end.getTime()?'single':'range'):'';
 const rows=ranges.map(x=>({start:opsDateIso(x.start),end:x.start.getTime()===x.end.getTime()?'':opsDateIso(x.end)}));
 const field=(label,id,value,kind='text',extra='')=>'<div class="ops-field"><label for="'+id+'"'+(id==='resTitle'?' id="resTitleLabel"':id==='resTime'?' id="resTimeLabel"':'')+'>'+label+'</label><input id="'+id+'" type="'+kind+'" value="'+E(value)+'" '+extra+'></div>';
 document.getElementById('opsContent').innerHTML='<div class="ops-form-panel res-form-panel"><div class="ops-section-head"><div><div class="admin-kicker">OFFICE RESERVATION</div><h3>'+(record?'예약 수정':'사무실 예약 등록')+'</h3><p>사용 목적과 날짜를 선택하고 예약 정보를 입력하세요.</p></div><div class="ops-head-actions">'+(record?'<button type="button" class="btn danger" onclick="opsDeleteRecord('+record.rowNumber+')">예약 삭제</button>':'')+'<button type="button" class="btn light" onclick="opsRenderTable()">목록으로</button></div></div><form id="opsResForm" class="res-form" onsubmit="event.preventDefault();opsSaveReservation()">'+
 '<section class="res-section"><div class="res-heading"><b>01</b><div><h4>예약 유형</h4><p>어떤 목적으로 사무실을 사용하시나요?</p></div></div><div class="res-choices res-types">'+opsResChoice('resType','meeting','회의','회의 · 모임 · 업무',type==='meeting')+opsResChoice('resType','lodging','숙박','숙소 · 방문자 체류',type==='lodging')+'</div></section>'+
 '<section class="res-section" id="resPeriod" hidden><div class="res-heading"><b>02</b><div><h4>사용 기간</h4><p>예약 날짜 선택 방식을 정해주세요.</p></div></div><div class="res-choices res-modes">'+opsResChoice('resMode','single','당일 사용','하루만 이용',mode==='single')+opsResChoice('resMode','range','연속 기간','며칠간 이어서 이용',mode==='range')+opsResChoice('resMode','multiple','여러 날짜','떨어진 날짜 선택',mode==='multiple')+'</div><div id="resDatesWrap" class="res-dates-wrap" hidden><div id="opsReservationDates"></div><button type="button" id="resAddDate" class="btn light res-add" onclick="opsAddReservationDate()" hidden>＋ 날짜 추가</button><p id="resDateHelp" class="res-help"></p></div></section>'+
 '<section class="res-section" id="resDetails" hidden><div class="res-heading"><b>03</b><div><h4>예약 정보</h4><p>선택한 모든 날짜에 동일하게 적용됩니다.</p></div></div><div class="res-info">'+field('회의명','resTitle',v(/회의명|목적|용도/),'text','required')+field('예약 시간','resTime',v(/예약시간|이용시간|사용시간/))+field('신청자','resRequester',v(/신청자|예약자/),'text','required')+field('예상인원','resPeople',v(/예상인원/),'number','min="1" step="1"')+'</div></section>'+
 '<div class="ops-form-actions res-actions"><button type="button" class="btn light" onclick="opsRenderTable()">취소</button><button type="submit" class="btn" id="resSubmit" disabled>예약 저장</button></div></form></div>';
 if(type&&mode)opsResSync(rows);else{
  opsResSync();
  if(rows.length){const dates=document.getElementById('opsReservationDates');dates.innerHTML=rows.map(x=>opsResDateRow(x.start,x.end,mode,false)).join('');dates.dataset.mode=mode;dates.dataset.type='';}
 }
}
async function opsSaveReservation(){
 const form=document.getElementById('opsResForm');if(!form||!form.reportValidity())return;
 const type=form.querySelector('input[name=resType]:checked')?.value,mode=form.querySelector('input[name=resMode]:checked')?.value;
 if(!type||!mode){opsReservationFormError('예약 유형과 사용 기간을 선택해 주세요.');return;}
 const rows=opsResReadRows(),ranges=[];
 for(const {start,end} of rows){
  if(!start||!opsReservationDate(start)||end&&!opsReservationDate(end)){opsReservationFormError('모든 예약 날짜를 확인해 주세요.');return;}
  if(mode==='range'&&(!end||end<=start)){opsReservationFormError('종료일은 시작일보다 늦어야 합니다.');return;}
  if(end&&end<start){opsReservationFormError('종료일은 시작일보다 빠를 수 없습니다.');return;}
  ranges.push({start,end:end||start});
 }
 if(!ranges.length){opsReservationFormError('예약 날짜를 선택해 주세요.');return;}
 ranges.sort((a,b)=>a.start.localeCompare(b.start));const merged=[];
 for(const range of ranges){const last=merged[merged.length-1];if(last&&range.start<=last.end){if(range.end>last.end)last.end=range.end;}else merged.push({...range});}
 if(mode==='multiple'&&merged.length<2){opsReservationFormError('여러 날짜는 서로 다른 날짜를 두 개 이상 선택해 주세요.');return;}
 const val=id=>document.getElementById(id).value.trim();
 const time=val('resTime');if(type==='meeting'&&!opsReservationTimeRange(time)){opsReservationFormError('회의 예약 시간을 09:00 ~ 11:00 형식으로 입력해 주세요.');return;}
 const values=OPS_HEADERS.map(h=>/^예약 유형$/.test(h)?type:/^사용 방식$/.test(h)?mode:/예약일/.test(h)?merged.map(x=>x.start===x.end?x.start:x.start+' ~ '+x.end).join(', '):/예약시간/.test(h)?time:/회의명/.test(h)?val('resTitle'):/신청자/.test(h)?val('resRequester'):/예상인원/.test(h)?val('resPeople'):'');
 const err=opsValidateReservation(values);if(err){opsReservationFormError(err);return;}
 const button=document.getElementById('resSubmit');button.disabled=true;
 try{if(OPS_EDIT_ROW)await A('opsUpdateRow',[T,OPS_CURRENT_TAB,OPS_EDIT_ROW,values]);else await A('opsCreateRow',[T,OPS_CURRENT_TAB,values]);await opsOpenTab(OPS_CURRENT_TAB);}
 catch(e){opsReservationFormError(e.message||'저장하지 못했습니다.');button.disabled=false;}
}
function opsOpenForm(rowNumber){
  if(!ME||ME.role!=='관리자'||OPS_CURRENT_TAB==='대시보드')return;
  const record=rowNumber?OPS_RECORDS.find(x=>x.rowNumber===rowNumber):null;
  OPS_EDIT_ROW=record?record.rowNumber:null;
  if(OPS_CURRENT_TAB==='사무실 예약'){opsOpenReservationForm(record);return;}
  const values=record?record.values:[];
  const fields=OPS_HEADERS.map((h,i)=>{
    const label=E(h),raw=String(values[i]||''),value=E(raw);
    const multiline=/내용|비고|메모|설명|주소|안건|결과|과정|목표|역할|담당업무|기록/i.test(h);
    const isDate=/(날짜|일자|일정일|예약일|사용일|이용일|시작일|종료일|반납일|생년월일|출생일)/i.test(h);
    const isEventRange=OPS_CURRENT_TAB==='행사관리'&&OPS_EVENT_DATE_HEADER.test(h);
    if(isEventRange){
      const range=opsEventDateRange(raw),start=opsDateIso(range?.start||raw),end=opsDateIso(range?.end||range?.start||raw);
      return '<div class="ops-field full"><label for="opsField'+i+'_start">'+label+'</label><div class="ops-date-range"><input id="opsField'+i+'_start" type="date" value="'+E(start)+'" aria-label="시작 날짜"><span>부터</span><input id="opsField'+i+'_end" type="date" value="'+E(end)+'" aria-label="종료 날짜"></div><input id="opsField'+i+'" type="hidden" value="'+value+'"></div>';
    }
    return '<div class="ops-field'+(multiline?' full':'')+'"><label for="opsField'+i+'">'+label+'</label>'+
      (multiline?'<textarea id="opsField'+i+'" rows="3">'+value+'</textarea>':'<input id="opsField'+i+'" type="'+(isDate?'date':'text')+'" value="'+(isDate?E(opsDateIso(raw)):value)+'">')+'</div>';
  }).join('');
  document.getElementById('opsContent').innerHTML=
    '<div class="ops-form-panel"><div class="ops-section-head"><div><div class="admin-kicker">DATA ENTRY</div><h3>'+(record?'항목 수정':'새 항목 등록')+'</h3><p>'+E(OPS_CURRENT_TAB)+'</p></div><div class="ops-head-actions">'+(OPS_CURRENT_TAB==='회원명단'?'<button class="btn light" onclick="opsRenderHR()">← 인사관리</button>':'')+(record&&['사무실 예약','행사관리'].includes(OPS_CURRENT_TAB)?'<button type="button" class="btn danger" onclick="opsDeleteRecord('+record.rowNumber+')">'+(OPS_CURRENT_TAB==='행사관리'?'행사 삭제':'예약 삭제')+'</button>':'')+'<button class="btn light" onclick="opsRenderTable()">목록으로</button></div></div>'+
    '<form class="ops-form-grid" onsubmit="event.preventDefault();opsSaveRecord()">'+fields+
    '<div class="ops-form-actions"><button type="button" class="btn light" onclick="opsRenderTable()">취소</button><button type="submit" class="btn">저장</button></div></form></div>';
}

function opsReservationTimeRange(value){
 const raw=String(value||'').trim(),matches=[...raw.matchAll(/(오전|오후)?\s*(\d{1,2}):(\d{2})\s*(오전|오후)?/g)];
 if(matches.length!==2)return null;
 const toMinutes=m=>{
  let h=Number(m[2]),minute=Number(m[3]),period=m[1]||m[4]||'';
  if(h>23||minute>59)return null;
  if(period){if(h<1||h>12)return null;h=h%12+(period==='오후'?12:0);}
  return h*60+minute;
 };
 const start=toMinutes(matches[0]),end=toMinutes(matches[1]);
 return start===null||end===null||end<=start?null:{start,end};
}
function opsValidateReservation(values){
 if(OPS_CURRENT_TAB!=='사무실 예약')return '';
 const dateIx=opsReservationDateIndex();
 const endIx=OPS_HEADERS.findIndex(h=>/종료일|반납일/.test(String(h)));
 const roomIx=OPS_HEADERS.findIndex(h=>/장소|공간|회의실|사무실/.test(String(h)));
 const timeIx=OPS_HEADERS.findIndex(h=>/시간|이용시간|사용시간/.test(String(h)));
 if(dateIx<0)return '';
 const ranges=opsReservationRanges(values[dateIx],values[endIx]);
 if(!ranges.length)return '예약 날짜를 확인해 주세요.';
 const room=roomIx<0?'사무실':String(values[roomIx]||'').normalize('NFKC').replace(/\s+/g,'').toLowerCase();
 if(!room)return '예약 공간을 입력해 주세요.';
 const time=String(timeIx>=0?values[timeIx]||'':'').normalize('NFKC').replace(/\s+/g,'').toLowerCase();
 const candidateRange=opsReservationTimeRange(values[timeIx]||'');
 const candidateType=values[OPS_HEADERS.indexOf('예약 유형')];
 
 for(const existing of opsReservationData()){
  if(OPS_EDIT_ROW&&existing.row.rowNumber===OPS_EDIT_ROW)continue;
  const existingRoom=String(existing.room||'').normalize('NFKC').replace(/\s+/g,'').toLowerCase();
  if(!existingRoom||existingRoom!==room)continue;
  const existingStart=new Date(existing.date.getFullYear(),existing.date.getMonth(),existing.date.getDate());
  const existingEnd=new Date(existing.endDate.getFullYear(),existing.endDate.getMonth(),existing.endDate.getDate());
  const collision=ranges.find(({start,end})=>start<=existingEnd&&existingStart<=end);
  if(!collision)continue;
  const existingTime=String(existing.time||'').normalize('NFKC').replace(/\s+/g,'').toLowerCase();
  const existingRange=opsReservationTimeRange(existing.time);
  let overlaps=false;
  if(candidateType==='lodging'||existing.type==='lodging'||!time||!existingTime)overlaps=true;
  else if(candidateRange&&existingRange)overlaps=candidateRange.start<existingRange.end&&existingRange.start<candidateRange.end;
  else overlaps=true;
  if(overlaps){
   const when=opsDateIso(collision.start>existing.date?collision.start:existing.date);
   return '예약이 겹칩니다. '+(existing.name||'기존 예약')+' / '+existing.room+' / '+when+(existing.time?' '+existing.time:'')+' 일정과 충돌합니다.';
  }
 }
 return '';
}

function opsReservationFormError(message){
 const panel=document.querySelector('.ops-form-panel');
 if(!panel){alert(message);return;}
 panel.querySelector('.notice.error')?.remove();
 const msg=document.createElement('div');msg.className='notice error';msg.textContent=message;panel.prepend(msg);
 msg.scrollIntoView({block:'nearest'});
}
async function opsSaveRecord(){
  const values=OPS_HEADERS.map((h,i)=>{
    const start=document.getElementById('opsField'+i+'_start'),end=document.getElementById('opsField'+i+'_end');
    if(start){const a=start.value,b=end?.value||'';return a&&b&&a!==b?a+' ~ '+b:(a||b||'');}
    return document.getElementById('opsField'+i)?.value||'';
  });
  const reservationError=opsValidateReservation(values);
  if(reservationError){
    opsReservationFormError(reservationError);
    return;
  }
  try{
    const tab=OPS_CURRENT_TAB;
    const eventId=tab==='행사관리'?OPS_RECORDS.find(row=>row.rowNumber===OPS_EDIT_ROW)?.eventId:undefined;
    const result=OPS_EDIT_ROW
      ? await A('opsUpdateRow',[T,tab,OPS_EDIT_ROW,values,eventId])
      : await A('opsCreateRow',[T,tab,values]);
    if(OPS_CURRENT_TAB!==tab)return;
    await opsOpenTab(tab);
    if(tab==='행사관리'&&OPS_CURRENT_TAB===tab)showCalendarResult(result.googleCalendar);
  }catch(e){
    const old=document.querySelector('.ops-form-panel');
    if(old){const msg=document.createElement('div');msg.className='notice error';msg.textContent=e.message;old.prepend(msg);}
  }
}

function showCalendarResult(status, deleting=false){
  if(!status)return;
  const messages={
    created:'행사를 저장하고 구글 캘린더에 등록했습니다.',
    updated:'행사와 구글 캘린더 일정을 수정했습니다.',
    deleted:'행사와 구글 캘린더 일정을 삭제했습니다.',
    not_linked:deleting?'행사를 삭제했습니다. 연결된 구글 캘린더 일정은 없었습니다.':'행사를 저장했습니다. 연결된 구글 캘린더 일정이 없습니다.',
    not_configured:deleting?'행사를 삭제했습니다. 구글 캘린더 연결 설정이 필요합니다.':'행사를 저장했습니다. 구글 캘린더 연결 설정이 필요합니다.',
    invalid_event:'행사를 저장했습니다. 구글 캘린더에 반영하려면 제목과 날짜를 확인해 주세요.',
    failed:'행사를 저장했습니다. 구글 캘린더 반영을 확인하지 못했습니다.'
  };
  const notice=document.createElement('div');
  notice.className='notice '+(['created','updated','deleted'].includes(status)?'ok':'error');
  notice.setAttribute('role','status');
  notice.textContent=messages[status]||messages.failed;
  document.getElementById('opsContent')?.prepend(notice);
}

async function opsDeleteRecord(rowNumber){
  const row=OPS_RECORDS.find(x=>x.rowNumber===rowNumber);
  const tab=OPS_CURRENT_TAB;
  if(!row||!confirm(tab==='행사관리'?'이 행사와 연결된 구글 캘린더 일정을 삭제할까요?':'선택한 항목을 삭제할까요?'))return;
  try{
    const result=await A('opsDeleteRow',[T,tab,rowNumber,row.eventId]);
    if(OPS_CURRENT_TAB!==tab)return;
    await opsOpenTab(tab);
    if(tab==='행사관리'&&OPS_CURRENT_TAB===tab)showCalendarResult(result.googleCalendar,true);
  }catch(e){alert('삭제하지 못했습니다: '+e.message);}
}

function opsConfigureHeaders(){
  if(!ME||ME.role!=='관리자'||OPS_CURRENT_TAB==='대시보드')return;
  document.getElementById('opsContent').innerHTML=
    '<div class="ops-form-panel"><div class="ops-section-head"><div><div class="admin-kicker">COLUMN SETUP</div><h3>'+E(OPS_CURRENT_TAB)+' 열 이름 설정</h3><p>각 항목 이름을 한 줄에 하나씩 입력하세요.</p></div><button class="btn light" onclick="opsOpenTab(\''+E(OPS_CURRENT_TAB)+'\')">취소</button></div>'+
    '<form class="ops-form-grid" onsubmit="event.preventDefault();opsSaveHeaders()"><div class="ops-field full"><label for="opsHeadersText">열 이름 (한 줄에 하나씩)</label><textarea id="opsHeadersText" rows="8" placeholder="이름&#10;소속&#10;연락처&#10;비고"></textarea></div><div class="ops-form-actions"><button type="button" class="btn light" onclick="opsOpenTab(\''+E(OPS_CURRENT_TAB)+'\')">취소</button><button type="submit" class="btn">열 이름 저장</button></div></form></div>';
}

async function opsSaveHeaders(){
  const raw=document.getElementById('opsHeadersText')?.value||'';
  const headers=raw.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  try{
    await A('opsSetHeaders',[T,OPS_CURRENT_TAB,headers]);
    await opsOpenTab(OPS_CURRENT_TAB);
  }catch(e){
    const panel=document.querySelector('.ops-form-panel');
    if(panel){const msg=document.createElement('div');msg.className='notice error';msg.textContent=e.message;panel.prepend(msg);}
  }
}

async function admin(){
  if(!ME || ME.role!=='관리자')return;
  nav('admin');
  document.getElementById('app').innerHTML=`<div class="container admin-page">
    <div class="admin-head">
      <div><div class="admin-kicker">GMC MISSION ARCHIVE</div><h2>관리자</h2><p>자료와 회원을 관리합니다.</p></div>
    </div>
    <div class="admin-grid">
      <button class="admin-card ops-admin-card" onclick="opsDashboard()"><span class="admin-icon">00</span><b>운영 대시보드</b><small>회원 · 지부 · 행사 · 회의 · 업무 · 비품 관리</small><span class="admin-arrow">→</span></button>
      <button class="admin-card" onclick="userAdmin()"><span class="admin-icon">01</span><b>회원 관리</b><small>회원 등록 · 권한 · 상태 관리</small><span class="admin-arrow">→</span></button>
      <button class="admin-card" onclick="uploadView()"><span class="admin-icon">02</span><b>자료 관리</b><small>자료 등록 · 검색 · 수정 · 공개/비공개 · 삭제</small><span class="admin-arrow">→</span></button>
      <button class="admin-card" onclick="loginHistory()"><span class="admin-icon">03</span><b>로그인 이력</b><small>누가 언제 로그인했는지 확인</small><span class="admin-arrow">→</span></button>
      <button class="admin-card" onclick="backupRestoreView()"><span class="admin-icon">04</span><b>백업 및 복구</b><small>데이터 백업 파일 저장 · 기존 백업 복원</small><span class="admin-arrow">→</span></button>
      
      <button class="admin-card" onclick="gmcQuestionBomb()"><span class="admin-icon">06</span><b>QUESTION BOMB</b><small>임시 랜덤 질문 타이머</small><span class="admin-arrow">→</span></button>
      <a href="https://drive.google.com/file/d/1sAbh-AUch4lROsWZfbUoVAQL1e1n8mdc/view?usp=drivesdk" target="_blank" rel="noopener" style="display:block;text-align:center;margin-top:18px;color:#17344f;font-size:12px;font-weight:700;text-decoration:none">관리자 매뉴얼 보기</a>
    </div>
  </div>`;
}
async function downloadBackup(){
  if(!ME || ME.role!=='관리자')return;
  if(!confirm('회원 정보와 로그인 검증 정보가 포함된 백업 파일을 다운로드합니다. 파일을 안전하게 보관하세요. 계속할까요?'))return;
  try{
    const r=await A('exportBackup',[T]);
    if(!r||!r.ok||!r.backup)throw new Error(r?.message||'백업을 만들지 못했습니다.');
    const blob=new Blob([JSON.stringify(r.backup,null,2)],{type:'application/json;charset=utf-8'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='GMC-Archive-Backup-'+new Date().toISOString().slice(0,10)+'.json';
    document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }catch(e){alert('백업 실패: '+(e?.message||e));}
}
function backupRestoreView(){
  if(!ME||ME.role!=='관리자')return;
  document.getElementById('app').innerHTML=`<div class="container admin-page"><div class="admin-head"><div><div class="admin-kicker">GMC MISSION ARCHIVE</div><h2>백업 및 복구</h2><p>데이터 백업 파일을 저장하거나 기존 백업을 복원합니다.</p></div><button class="btn light" onclick="admin()">관리자 메뉴</button></div>
  <div class="admin-grid">
    <button class="admin-card" onclick="downloadBackup()"><span class="admin-icon">01</span><b>데이터 백업</b><small>회원·자료·활동 데이터를 JSON 파일로 저장</small><span class="admin-arrow">→</span></button>
    <button class="admin-card" onclick="restoreBackupView()"><span class="admin-icon">02</span><b>백업 복구</b><small>저장한 JSON 백업 파일을 선택해 복원</small><span class="admin-arrow">→</span></button>
  </div>
  <div class="panel" style="max-width:760px;margin-top:20px"><b>안전하게 이용하기</b><p>백업 파일에는 회원 정보와 로그인 검증 정보가 포함됩니다. 외부에 공유하지 말고 안전한 장소에 보관하세요.</p><p>복구하면 현재 Google Sheets 데이터가 백업 파일의 내용으로 교체됩니다. 복구 전 현재 데이터 백업 파일을 다운로드하고, Google Drive의 실제 파일은 별도로 관리해야 합니다.</p></div></div>`;
}
let RESTORE_BACKUP_DATA=null;
function restoreBackupView(){
  if(!ME||ME.role!=='관리자')return;
  RESTORE_BACKUP_DATA=null;
  document.getElementById('app').innerHTML=`<div class="container admin-page"><div class="admin-head"><div><div class="admin-kicker">GMC MISSION ARCHIVE</div><h2>백업 복구</h2><p>백업 파일을 검사한 뒤 선택한 데이터를 복원합니다.</p></div><button class="btn light" onclick="admin()">관리자 메뉴</button></div>
  <div class="panel" style="max-width:760px"><div class="notice error"><b>주의:</b> 복구하면 현재 Supabase 데이터가 백업 파일 내용으로 교체됩니다. 복구 전에 현재 데이터 백업을 자동 다운로드합니다. Google Drive에 저장된 실제 파일은 변경하지 않습니다.</div>
  <label for="restoreFile"><b>GMC 백업 JSON 파일</b></label><input id="restoreFile" type="file" accept=".json,application/json" onchange="inspectRestoreFile(this)" style="display:block;margin:14px 0">
  <div id="restorePreview" class="notice">백업 파일을 선택하세요.</div><button id="restoreRun" class="btn danger" disabled onclick="runRestoreBackup()">복구 실행</button></div></div>`;
}
function inspectRestoreFile(input){
  const out=document.getElementById('restorePreview'),btn=document.getElementById('restoreRun');RESTORE_BACKUP_DATA=null;btn.disabled=true;
  const file=input.files&&input.files[0];if(!file){out.textContent='백업 파일을 선택하세요.';return;}
  const reader=new FileReader();reader.onload=async()=>{
    try{
      const b=JSON.parse(String(reader.result||''));
      if(b.format!=='GMC-Mission-Archive-Supabase-Backup'||b.version!==2||!b.tables)throw new Error('GMC Supabase 백업 파일이 아닙니다.');
      const names=[['회원','gmc_app_users'],['자료','gmc_materials'],['즐겨찾기','gmc_favorites'],['댓글','gmc_comments'],['최근본자료','gmc_recent_views'],['로그인이력','gmc_login_history']];
      for(const [label,table] of names)if(!Array.isArray(b.tables[table]))throw new Error('필수 테이블이 없거나 손상되었습니다: '+label);
      RESTORE_BACKUP_DATA=b;
      out.innerHTML='<b>백업 파일 확인 완료</b><br>생성일: '+E(b.createdAt||'알 수 없음')+'<br>'+names.map(([label,table])=>E(label)+': '+b.tables[table].length+'개 행').join('<br>')+'<br><br>현재 데이터 개수를 확인하는 중...';
      const st=await A('backupStatus',[T]);
      if(!st||!st.ok||!st.counts)throw new Error('현재 데이터 개수를 확인하지 못했습니다. 복구는 실행하지 마세요.');
      out.innerHTML='<b>백업 파일 확인 완료</b><br>생성일: '+E(b.createdAt||'알 수 없음')+'<br><br><b>백업 파일 / 현재 데이터 비교</b><br>'+names.map(([label,table])=>E(label)+': 백업 '+b.tables[table].length+'개 · 현재 '+Number(st.counts[label]||0)+'개'+(b.tables[table].length!==Number(st.counts[label]||0)?' <b>(차이 있음)</b>':'')).join('<br>')+'<br><br>복구하면 현재 데이터가 백업 파일 내용으로 교체됩니다.';
      btn.disabled=false;
    }catch(e){out.textContent='파일 확인 실패: '+(e.message||e);}
  };reader.onerror=()=>{out.textContent='파일을 읽을 수 없습니다.';};reader.readAsText(file,'UTF-8');
}
async function runRestoreBackup(){
  if(!ME||ME.role!=='관리자'||!RESTORE_BACKUP_DATA)return;
  if(!confirm('복구 전에 현재 데이터를 별도 JSON 파일로 다운로드합니다. 이후 선택한 백업 내용으로 Supabase 데이터를 교체합니다. 진행할까요?'))return;
  const btn=document.getElementById('restoreRun');btn.disabled=true;
  try{
    const current=await A('exportBackup',[T]);
    if(!current||!current.ok||!current.backup)throw new Error('현재 데이터 백업에 실패했습니다. 안전을 위해 복구를 중단했습니다.');
    const blob=new Blob([JSON.stringify(current.backup,null,2)],{type:'application/json;charset=utf-8'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='GMC-PreRestore-Backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    if(!confirm('현재 데이터 백업 파일 다운로드를 시작했습니다. 다운로드 폴더에 저장되는지 확인한 뒤 확인을 누르면 복구를 실행합니다. 취소하면 복구하지 않습니다.')){btn.disabled=false;return;}
    const result=await A('restoreBackup',[T,RESTORE_BACKUP_DATA],120000);
    if(!result||!result.ok)throw new Error(result?.message||'복구에 실패했습니다.');
    RESTORE_BACKUP_DATA=null;
    document.getElementById('app').innerHTML='<div class="container"><div class="panel"><h2>복구 완료</h2><p>'+E(result.message||'백업 데이터를 복원했습니다.')+'</p><p>회원·자료·활동 데이터가 복원되었습니다. Google Drive 파일 자체는 변경되지 않았습니다.</p><button class="btn" onclick="admin()">관리자 메뉴로</button></div></div>';
  }catch(e){alert('복구 실패: '+(e?.message||e));btn.disabled=false;}
}
function materialAdmin(){
  document.getElementById('app').innerHTML=`<div class="container admin-page"><div class="title"><h2>자료 관리</h2><button class="btn light" onclick="admin()">← 관리자</button></div>
  <div class="panel"><div class="admin-material-tools"><input id="adminMaterialQ" placeholder="제목, 저자, 파일명 검색" oninput="filterAdminMaterials()"><select id="adminMaterialCategory" onchange="filterAdminMaterials()"><option value="">전체 분야</option>${(CATS||[]).map(c=>`<option value="${E(c)}">${E(c)}</option>`).join('')}</select><select id="adminMaterialStatus" onchange="filterAdminMaterials()"><option value="">전체 상태</option><option value="공개">공개</option><option value="비공개">비공개</option></select></div><div class="admin-material-result-head"><span id="adminMaterialCount">검색 결과</span><select id="adminMaterialSort" onchange="filterAdminMaterials()"><option value="date">최신 등록순</option><option value="title">제목순</option><option value="views">조회수순</option><option value="year">작성연도순</option></select></div><div id="adminMaterials"><div class="notice">자료를 불러오는 중...</div></div></div></div>`;
  loadAdminMaterials();
}
let ADMIN_MATERIALS=[];
async function loadAdminMaterials(){
  const box=document.getElementById('adminMaterials'); if(!box)return;
  try{const d=await A('adminMaterials',[T]);ADMIN_MATERIALS=d.materials||[];renderAdminMaterials(ADMIN_MATERIALS);}
  catch(e){box.innerHTML='<div class="notice error">'+E(e.message)+'</div>';}
}
function filterAdminMaterials(){
  const q=(document.getElementById('adminMaterialQ')?.value||'').trim().toLowerCase();
  const cat=document.getElementById('adminMaterialCategory')?.value||'',st=document.getElementById('adminMaterialStatus')?.value||'',sort=document.getElementById('adminMaterialSort')?.value||'date';
  const timestamp=v=>{const raw=String(v??'').trim();if(!raw)return null;let m=raw.match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})(?:[, T]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);let y,mo,d,h=0,mi=0,se=0;if(m){y=+m[1];mo=+m[2];d=+m[3];h=+(m[4]||0);mi=+(m[5]||0);se=+(m[6]||0);}else{m=raw.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})(?:[, T]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);if(!m)return null;mo=+m[1];d=+m[2];y=+m[3];h=+(m[4]||0);mi=+(m[5]||0);se=+(m[6]||0);}if(mo<1||mo>12||d<1||d>31||h>23||mi>59||se>59)return null;const dt=new Date(Date.UTC(y,mo-1,d,h,mi,se));return dt.getUTCFullYear()===y&&dt.getUTCMonth()===mo-1&&dt.getUTCDate()===d?dt.getTime():null;};
  const list=ADMIN_MATERIALS.filter(m=>(!q||[m.title,m.author,m.fileName].join(' ').toLowerCase().includes(q))&&(!cat||categoryList(m.category).includes(cat))&&(!st||m.status===st));
  list.sort((a,b)=>{
    if(sort==='title')return String(a.title||'').localeCompare(String(b.title||''),'ko');
    if(sort==='views')return Number(b.views||0)-Number(a.views||0);
    if(sort==='year')return Number(b.year||0)-Number(a.year||0);
    const ta=timestamp(a.date),tb=timestamp(b.date);if(ta===null&&tb===null)return 0;if(ta===null)return 1;if(tb===null)return -1;return tb-ta;
  });
  renderAdminMaterials(list);
}
function renderAdminMaterials(list){
  const box=document.getElementById('adminMaterials');if(!box)return;
  const count=document.getElementById('adminMaterialCount');if(count)count.textContent='검색 결과 '+list.length+'건';
  if(!list.length){box.innerHTML='<div class="notice">조건에 맞는 자료가 없습니다.</div>';return;}
  box.innerHTML=list.map(m=>`<div class="admin-material-row">
    <div class="admin-material-main"><div class="tag">${E(m.category||'기타')}</div><h3>${E(m.title||'제목 없음')}</h3><p>${E(m.author||'저자 미상')} · ${E(m.year||'연도 미상')} · 조회 ${Number(m.views||0)}</p><small>${E(m.fileName||'')}</small></div>
    <div class="admin-material-meta"><span class="admin-status ${m.status==='공개'?'is-public':m.status==='비공개'?'is-private':'is-deleted'}">${E(m.status||'')}</span><div class="admin-material-actions"><button class="btn light" onclick="editMaterialAdmin('${E(String(m.id||'')).replace(/'/g,"&#039;")}')">수정</button>${m.driveId?'<a class="btn light" target="_blank" rel="noopener" href="'+(/^https:\/\//i.test(String(m.driveId||''))?E(m.driveId):'https://drive.google.com/file/d/'+encodeURIComponent(m.driveId)+'/view')+'">원본</a>':''}<button class="btn danger" onclick="deleteMaterialAdmin('${E(String(m.id||'')).replace(/'/g,"&#039;")}','${E(m.title||'').replace(/'/g,"&#039;")}')">삭제</button></div></div>
  </div>`).join('');
}
function editMaterialAdmin(id){
  const m=ADMIN_MATERIALS.find(x=>String(x.id)===String(id));if(!m)return;
  const box=document.getElementById('adminMaterials');
  box.innerHTML=`<div class="admin-edit">
    <div class="admin-edit-head"><div><div class="admin-kicker">MATERIAL EDIT</div><h3>자료 정보 수정</h3></div><button class="btn light" onclick="renderAdminMaterials(ADMIN_MATERIALS)">← 목록</button></div>
    <div class="admin-edit-body">
      <div class="admin-section"><div class="admin-section-title">기본 정보</div><div class="admin-field-grid">
        <div class="admin-field admin-field-full"><label>제목</label><input id="ame_title" value="${E(m.title||'')}"></div>
        <div class="admin-field admin-field-full"><label>설명</label><textarea id="ame_desc">${E(m.description||'')}</textarea></div>
      </div></div>
      <div class="admin-section"><div class="admin-section-title">분류 정보</div><div class="admin-field-grid three">
        <div class="admin-field admin-field-full"><label>카테고리</label>${categoryPickerHtml('ame_cat',m.category)}</div>
        <div class="admin-field"><label>언어</label><input id="ame_lang" value="${E(m.language||'')}"></div>
        <div class="admin-field"><label>작성연도</label><input id="ame_year" value="${E(m.year||'')}"></div>
      </div></div>
      <div class="admin-section"><div class="admin-section-title">저자 및 파일</div><div class="admin-field-grid three">
        <div class="admin-field"><label>저자</label><input id="ame_author" value="${E(m.author||'')}"></div>
        <div class="admin-field"><label>파일 형식</label><input id="ame_type" value="${E(m.fileType||'')}" readonly></div>
        <div class="admin-field"><label>공개 상태</label><select id="ame_status"><option ${m.status==='공개'?'selected':''}>공개</option><option ${m.status==='비공개'?'selected':''}>비공개</option><option ${m.status==='삭제'?'selected':''}>삭제</option></select></div>
      </div></div>
      <div class="admin-edit-footer"><span class="admin-current-status">현재 상태: ${E(m.status||'-')}</span><button class="btn" onclick="saveMaterialAdmin('${E(String(m.id||'')).replace(/'/g,"&#039;")}')">변경사항 저장</button></div>
      <div id="ame_msg"></div>
    </div>
  </div>`;
}
async function saveMaterialAdmin(id){
  const data={title:document.getElementById('ame_title').value,description:document.getElementById('ame_desc').value,category:selectedCategories('ame_cat'),language:document.getElementById('ame_lang').value,author:document.getElementById('ame_author').value,year:document.getElementById('ame_year').value,fileType:document.getElementById('ame_type').value,status:document.getElementById('ame_status').value};
  try{await A('updateMaterial',[T,id,data]);document.getElementById('ame_msg').innerHTML='<div class="notice ok">변경사항이 저장되었습니다.</div>';await loadAdminMaterials();}
  catch(e){document.getElementById('ame_msg').innerHTML='<div class="notice error">'+E(e.message)+'</div>';}
}
async function deleteMaterialAdmin(id,title){
  if(!confirm('자료를 삭제하시겠습니까?\n\n'+title+'\n\n등록 정보만 삭제 처리됩니다. 직접 올린 기존 파일은 Google Drive에서 별도로 관리하세요.'))return;
  try{await A('deleteMaterial',[T,id]);alert('자료가 삭제되었습니다.');await loadAdminMaterials();}
  catch(e){alert(e.message);}
}

function userAdmin(initialTab='register'){
  window.__memberAdminLoaded=false;
  document.getElementById('app').innerHTML=`<div class="container admin-page member-admin-page"><div class="title"><h2>회원 관리</h2><button class="btn light" onclick="admin()">← 관리자</button></div>
  <div class="member-admin-tabs" role="tablist" aria-label="회원 관리 메뉴">
    <button type="button" id="memberTabRegister" class="active" role="tab" aria-selected="true" onclick="showMemberAdminTab('register')">회원 등록</button>
    <button type="button" id="memberTabManage" role="tab" aria-selected="false" onclick="showMemberAdminTab('manage')">회원 관리 <span id="memberTabCount"></span></button>
  </div>
  <section id="memberRegisterPanel" class="panel form member-register-panel" role="tabpanel" aria-labelledby="memberTabRegister">
    <div class="member-panel-heading"><div><h3>회원 등록</h3><p>새 회원의 계정 정보를 입력하세요.</p></div></div>
    <div class="member-register-grid">
      <div class="member-register-field"><label for="un">이름</label><input id="un" autocomplete="name" placeholder="이름 입력"></div>
      <div class="member-register-field"><label for="uid">아이디</label><input id="uid" autocomplete="username" placeholder="로그인 아이디 입력"></div>
      <div class="member-register-field"><label for="ue">이메일</label><input id="ue" type="email" autocomplete="email" placeholder="이메일 입력"></div>
        <div class="member-register-field"><label for="ub">소속 지부</label><select id="ub">${memberBranchOptions()}</select></div>
      <div class="member-register-field"><label for="ur">권한</label><select id="ur"><option>일반회원</option></select></div>
      <div class="member-register-field"><label for="up">초기 비밀번호</label><input id="up" type="password" minlength="6" autocomplete="new-password" required placeholder="6자 이상 입력"></div>
    </div>
    <div class="member-register-footer"><span class="member-form-note">등록 후 회원 목록에서 계정을 관리할 수 있습니다.</span><button class="btn" onclick="createUser()">회원 등록</button></div>
    <div id="umsg"></div>
  </section>
  <section id="memberManagePanel" class="panel member-manage-panel" role="tabpanel" aria-labelledby="memberTabManage" hidden>
    <div class="member-tools">
      <input id="memberSearch" type="search" placeholder="이름, 아이디, 이메일, 소속 검색" oninput="filterUsers()">
      <select id="memberStatusFilter" onchange="filterUsers()" aria-label="회원 상태"><option value="">전체 상태</option><option value="활성">활성</option><option value="비활성">비활성</option></select>
      <select id="memberRoleFilter" onchange="filterUsers()" aria-label="회원 권한"><option value="">전체 권한</option><option value="관리자">관리자</option><option value="일반회원">일반회원</option></select>
      
    </div>
    <div id="users"><div class="notice">회원 목록을 불러오는 중...</div></div>
  </section></div>`;
  showMemberAdminTab(initialTab);
}
function showMemberAdminTab(tab){
  const register=tab==='register';
  const registerPanel=document.getElementById('memberRegisterPanel');
  const managePanel=document.getElementById('memberManagePanel');
  const registerButton=document.getElementById('memberTabRegister');
  const manageButton=document.getElementById('memberTabManage');
  if(!registerPanel||!managePanel)return;
  registerPanel.hidden=!register;managePanel.hidden=register;
  registerButton?.classList.toggle('active',register);
  manageButton?.classList.toggle('active',!register);
  registerButton?.setAttribute('aria-selected',String(register));
  manageButton?.setAttribute('aria-selected',String(!register));
  if(!register&&!window.__memberAdminLoaded){window.__memberAdminLoaded=true;loadUsers();}
}

let ADMIN_USERS=[];
async function loadUsers(){
  const el=document.getElementById('users');if(!el)return;
  el.innerHTML='<div class="notice">회원 목록을 불러오는 중...</div>';
  try{
    const r=await A('listUsers',[T]);
    ADMIN_USERS=r.users||r.items||r.data||[];
    window.__memberAdminLoaded=true;
    const tabCount=document.getElementById('memberTabCount');if(tabCount)tabCount.textContent=' '+ADMIN_USERS.length;
    filterUsers();
  }catch(e){el.innerHTML='<div class="notice error">'+E(e.message)+'</div>'}
}
function filterUsers(){
  const q=(document.getElementById('memberSearch')?.value||'').trim().toLocaleLowerCase();
  const status=document.getElementById('memberStatusFilter')?.value||'';
  const role=document.getElementById('memberRoleFilter')?.value||'';
  const users=ADMIN_USERS.filter(u=>
    (!q||[u.name,u.username,u.email,u.branch].some(v=>String(v||'').toLocaleLowerCase().includes(q)))&&
    (!status||u.status===status)&&(!role||u.role===role)
  ).sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'ko'));
  renderUsers(users);
}
function renderUsers(users){
  const el=document.getElementById('users');if(!el)return;
  if(!users.length){
    el.innerHTML='<div class="notice">'+(ADMIN_USERS.length?'검색 조건에 맞는 회원이 없습니다.':'등록된 회원이 없습니다.')+'</div>';
    return;
  }
  el.innerHTML=`
    <div class="member-list-wrap">
      <div class="member-list-head"><span>회원 목록</span><span class="member-list-count">${users.length}명 표시 / 전체 ${ADMIN_USERS.length}명</span></div>
      ${users.map(u=>{
        const id=E(u.id||'').replace(/'/g,"&#039;");
        const active=u.status==='활성';
        return `
          <div class="member-row">
            <div class="member-main member-cell">
              <div><div class="member-name">${E(u.name||'-')}</div><div class="member-id">${E(u.username||'-')}</div></div>
              <span class="member-status ${active?'active':'inactive'}">${E(u.status||'-')}</span>
            </div>
            <div class="member-cell member-email" title="${E(u.email||'')}">${E(u.email||'-')}</div>
            <div class="member-cell member-role">${E(u.role||'-')}</div>
            <div class="member-cell member-branch">${E(u.branch||'-')}</div>
            <div class="member-actions">
              <button class="btn light" onclick="editUser('${id}')">수정</button>
              <button class="btn light" onclick="resetMemberPassword('${id}','${E(u.name||u.username||'회원').replace(/'/g,"&#039;")}')">비밀번호 초기화</button>
              <button class="btn light" onclick="toggleUser('${id}','${active?'비활성':'활성'}')">${active?'비활성화':'활성화'}</button>
            </div>
            <div class="member-details">
              <div class="member-detail"><span class="member-detail-label">이메일</span><span class="member-detail-value">${E(u.email||'-')}</span></div>
              <div class="member-detail"><span class="member-detail-label">권한</span><span class="member-detail-value">${E(u.role||'-')}</span></div>
              <div class="member-detail"><span class="member-detail-label">소속 지부</span><span class="member-detail-value">${E(u.branch||'-')}</span></div>
            </div>
          </div>`;
      }).join('')}
    </div>`;
}
function loginHistory(){
  document.getElementById('app').innerHTML=`<div class="container admin-page"><div class="title"><h2>로그인 이력</h2><button class="btn light" onclick="admin()">← 관리자</button></div>
  <div class="panel"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px"><h3 style="margin:0">최근 로그인 기록</h3></div><div id="loginHistory"><div class="notice">불러오는 중...</div></div></div></div>`;
  loadLoginHistory();
}
async function loadLoginHistory(){
  const target=document.getElementById('loginHistory');
  if(!target)return;
  target.innerHTML='<div class="notice">불러오는 중...</div>';
  try{
    const r=await A('loginHistory',[T]);
    const rows=r.history||[];
    target.innerHTML=rows.length
      ? `<div class="login-history-scroll" style="width:100%;max-width:100%;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;border:1px solid var(--line);border-radius:10px"><table style="width:100%;min-width:720px;table-layout:auto;border-collapse:collapse;font-size:14px"><thead><tr><th style="text-align:left;padding:12px;white-space:nowrap;background:#f7f9fa;border-bottom:1px solid var(--line)">로그인 시간</th><th style="text-align:left;padding:12px;white-space:nowrap;background:#f7f9fa;border-bottom:1px solid var(--line)">이름</th><th style="text-align:left;padding:12px;white-space:nowrap;background:#f7f9fa;border-bottom:1px solid var(--line)">아이디</th><th style="text-align:left;padding:12px;white-space:nowrap;background:#f7f9fa;border-bottom:1px solid var(--line)">권한</th><th style="text-align:left;padding:12px;white-space:nowrap;background:#f7f9fa;border-bottom:1px solid var(--line)">지부</th></tr></thead><tbody>${rows.map(x=>`<tr><td style="padding:12px;white-space:nowrap;font-variant-numeric:tabular-nums;border-bottom:1px solid var(--line)">${E(x.loginAt||'-')}</td><td style="padding:12px;white-space:nowrap;border-bottom:1px solid var(--line)">${E(x.name||'-')}</td><td style="padding:12px;white-space:nowrap;border-bottom:1px solid var(--line)">${E(x.username||'-')}</td><td style="padding:12px;white-space:nowrap;border-bottom:1px solid var(--line)">${E(x.role||'-')}</td><td style="padding:12px;white-space:nowrap;border-bottom:1px solid var(--line)">${E(x.branch||'-')}</td></tr>`).join('')}</tbody></table></div><div class="meta" style="margin-top:8px">모바일에서는 표를 좌우로 밀어 전체 항목을 확인할 수 있습니다.</div>`
      : '<div class="notice">로그인 이력이 없습니다.</div>';
  }catch(e){target.innerHTML='<div class="notice error">'+E(e.message)+'</div>'}
}
async function createUser(){
  const data={name:document.getElementById('un').value,username:document.getElementById('uid').value,email:document.getElementById('ue').value,branch:document.getElementById('ub').value,role:document.getElementById('ur').value,initialPassword:document.getElementById('up').value};
  try{await A('createUser',[T,data]);document.getElementById('umsg').innerHTML='<div class="notice ok">회원이 등록되었습니다.</div>';window.__memberAdminLoaded=false;ADMIN_USERS=[];if(document.getElementById('memberTabCount'))document.getElementById('memberTabCount').textContent='';userAdmin('manage');}
  catch(e){document.getElementById('umsg').innerHTML='<div class="notice error">'+E(e.message)+'</div>'}
}
async function toggleUser(id,status){
  if(!confirm(status==='비활성'?'이 회원을 비활성화할까요?':'이 회원을 다시 활성화할까요?'))return;
  try{
    await A('updateUser',[T,{id,status}]);
    await loadUsers();
  }catch(e){alert(e.message)}
}
async function resetMemberPassword(id,name){
  if(!confirm(name+' 회원의 비밀번호를 초기화할까요? 초기화 후 해당 회원은 임시 비밀번호로 로그인해야 합니다.'))return;
  const password=prompt('임시 비밀번호를 입력하세요. 6자 이상으로 설정하세요.');
  if(password===null)return;
  if(password.length<6){alert('비밀번호는 6자 이상이어야 합니다.');return;}
  try{
    await A('resetUserPassword',[T,id,password]);
    alert('비밀번호가 초기화되었습니다.\n\n회원에게 임시 비밀번호를 안전하게 전달해 주세요. 회원은 로그인 후 새 비밀번호를 설정해야 합니다.');
  }catch(e){alert('비밀번호 초기화 실패: '+e.message)}
}
async function editUser(id){
  try{
    const r=await A('listUsers',[T]);
    const u=(r.users||[]).find(x=>String(x.id)===String(id));
    if(!u)throw new Error('회원을 찾을 수 없습니다.');
    const q=v=>E(v==null?'':v);
    document.getElementById('app').innerHTML=`<div class="container"><div class="title"><h2>회원 정보 수정</h2><button class="btn light" onclick="userAdmin('manage')">← 회원 목록</button></div>
      <div class="panel form">
        <label>이름</label><input id="eu_name" value="${q(u.name)}">
        <label>아이디</label><input id="eu_username" value="${q(u.username)}">
        <label>이메일</label><input id="eu_email" value="${q(u.email)}">
        <label for="eu_branch">소속 지부</label><select id="eu_branch">${memberBranchOptions(u.branch)}</select>
        <label>권한</label><select id="eu_role">${['관리자','일반회원'].map(x=>`<option ${x===u.role?'selected':''}>${x}</option>`).join('')}</select>
        <label>상태</label><select id="eu_status"><option ${u.status==='활성'?'selected':''}>활성</option><option ${u.status==='비활성'?'selected':''}>비활성</option></select>
        <button class="btn" style="margin-top:16px" onclick="saveUser('${E(id).replace(/'/g,"&#039;")}')">저장</button>
        <div id="eumsg"></div>
      </div></div>`;
  }catch(e){alert(e.message)}
}
async function saveUser(id){
  const data={
    id,
    name:document.getElementById('eu_name').value,
    username:document.getElementById('eu_username').value,
    email:document.getElementById('eu_email').value,
    branch:document.getElementById('eu_branch').value,
    role:document.getElementById('eu_role').value,
    status:document.getElementById('eu_status').value
  };
  try{
    await A('updateUser',[T,data]);
    alert('회원 정보가 수정되었습니다.');
    userAdmin('manage');
  }catch(e){document.getElementById('eumsg').innerHTML='<div class="notice error">'+E(e.message)+'</div>'}
}
function uploadView(mode='register'){
  document.getElementById('app').innerHTML=`<div class="container admin-page">
    <div class="title"><div><div class="admin-kicker">MATERIALS</div><h2>자료 관리</h2></div><button class="btn light" onclick="admin()">← 관리자</button></div>
    <div class="material-tabs">
      <button class="${mode==='register'?'active':''}" onclick="uploadView('register')">자료 등록</button>
      <button class="${mode==='manage'?'active':''}" onclick="uploadView('manage')">등록 자료 관리</button>
    </div>
    <div id="materialWorkspace"></div>
  </div>`;
  if(mode==='manage'){renderMaterialManager();loadAdminMaterials();}else renderMaterialRegister();
}
function categoryList(value){return String(value||'').split(/[，,;|]/).map(v=>v.trim()).filter(Boolean)}
function categoryPickerHtml(id,selected=''){
 const chosen=new Set(categoryList(selected));
 return '<div class="category-picker" id="'+E(id)+'">'+(CATS||[]).map(c=>{const raw=typeof c==='string'?c:(c.name||c.category||'');return raw?'<label><input type="checkbox" value="'+E(raw)+'" '+(chosen.has(raw)?'checked':'')+'> '+E(categoryLabel(raw))+'</label>':''}).join('')+'</div><div class="category-picker-help">해당하는 카테고리를 여러 개 선택할 수 있습니다.</div>';
}
function selectedCategories(id){return [...document.querySelectorAll('#'+id+' input[type="checkbox"]:checked')].map(x=>x.value).join(', ')}
function categoryTagsHtml(value){return categoryList(value).map(c=>'<span class="category-tag">'+E(categoryLabel(c))+'</span>').join('')}
function renderMaterialRegister(){
  document.getElementById('materialWorkspace').innerHTML=`<div class="material-register-layout">
    <div class="material-intro"><div class="admin-kicker">NEW MATERIAL</div><h3>선교 자료 등록</h3><p>자료 정보를 입력하고 Google Drive 공유 링크를 등록합니다.</p></div>
    <div class="panel form material-register-form">
      <div class="material-form-field">
        <label for="mt">제목</label>
        <input id="mt" placeholder="자료 제목을 입력하세요" autocomplete="off">
      </div>
      <div class="material-form-field">
        <label for="md">설명</label>
        <textarea id="md" placeholder="자료에 대한 간단한 설명을 입력하세요"></textarea>
      </div>
      <div class="material-form-field">
        <label>카테고리</label>
        ${categoryPickerHtml('mc')}
      </div>
      <div class="material-form-meta">
        <div class="material-form-field">
          <label for="ml">언어</label>
          <input id="ml" value="한국어">
        </div>
        <div class="material-form-field">
          <label for="ma">저자</label>
          <input id="ma" placeholder="저자명">
        </div>
        <div class="material-form-field">
          <label for="my">작성연도</label>
          <input id="my" type="number" min="1900" max="2100" value="${new Date().getFullYear()}">
        </div>
      </div>
      <div class="material-form-field">
        <label for="murl">Google Drive 공유 링크</label>
        <input id="murl" type="url" placeholder="https://drive.google.com/file/d/.../view" autocomplete="url">
        <div class="file-help">Google Drive에서 파일을 공유한 뒤 링크를 복사해 붙여넣으세요.</div>
      </div>
      <div class="material-form-submit">
        <button type="button" class="btn" onclick="upload()">링크로 자료 등록</button>
        <div id="uploadmsg" aria-live="polite"></div>
      </div>
    </div>
  </div>`;
}
function renderMaterialManager(){
  document.getElementById('materialWorkspace').innerHTML=`<div class="panel">
    <div class="admin-material-tools">
      <input id="adminMaterialQ" placeholder="제목, 저자, 파일명 검색" oninput="filterAdminMaterials()">
      <select id="adminMaterialCategory" onchange="filterAdminMaterials()"><option value="">전체 분야</option>${(CATS||[]).map(c=>`<option value="${E(c)}">${E(c)}</option>`).join('')}</select>
      <select id="adminMaterialStatus" onchange="filterAdminMaterials()"><option value="">전체 상태</option><option value="공개">공개</option><option value="비공개">비공개</option></select>
    </div>
    <div class="admin-material-result-head"><span id="adminMaterialCount">검색 결과</span><select id="adminMaterialSort" onchange="filterAdminMaterials()"><option value="date">최신 등록순</option><option value="title">제목순</option><option value="views">조회수순</option><option value="year">작성연도순</option></select></div>
    <div id="adminMaterials"><div class="notice">자료를 불러오는 중...</div></div>
  </div>`;
}
function detectFileType(file){
  const mime=(file?.type||'').toLowerCase(), ext=(file?.name||'').split('.').pop().toLowerCase();
  if(mime==='application/pdf'||ext==='pdf')return 'PDF';
  if(mime.includes('presentation')||['ppt','pptx','key'].includes(ext))return 'PPT';
  if(mime.includes('word')||['doc','docx','hwp','hwpx'].includes(ext))return 'DOC';
  if(mime.includes('spreadsheet')||['xls','xlsx','csv'].includes(ext))return 'Excel';
  if(mime.startsWith('image/')||['jpg','jpeg','png','gif','webp','svg'].includes(ext))return '사진';
  if(mime.startsWith('video/')||['mp4','mov','avi','mkv','webm'].includes(ext))return '영상';
  if(mime.startsWith('audio/')||['mp3','wav','m4a','aac'].includes(ext))return '음성';
  if(mime.includes('zip')||['zip','rar','7z'].includes(ext))return '압축파일';
  return ext?ext.toUpperCase():'기타';
}
async function directDriveUpload(file,uploadUrl,msg){
  if(!uploadUrl)throw new Error('Google Drive 업로드 주소를 받지 못했습니다.');
  const chunkSize=3*1024*1024;
  let start=0;
  while(start<file.size){
    const end=Math.min(start+chunkSize,file.size),chunk=file.slice(start,end);
    msg.innerHTML=`<div class="notice">Google Drive에 업로드 중입니다... ${Math.round(start/file.size*100)}%</div>`;
    const proxy='/api?upload=1&url='+encodeURIComponent(uploadUrl);
    const ctl=new AbortController();
    const timer=setTimeout(()=>ctl.abort(),90000);
    let r;
    try{
      r=await fetch(proxy,{method:'POST',headers:{'Content-Range':`bytes ${start}-${end-1}/${file.size}`},body:chunk,signal:ctl.signal});
    }catch(err){
      if(err?.name==='AbortError')throw new Error('파일 업로드 응답이 없습니다. 네트워크 연결을 확인해 주세요.');
      throw err;
    }finally{clearTimeout(timer)}
    if(r.status===200||r.status===201){
      let d=null;try{d=await r.json()}catch(_){}
      msg.innerHTML='<div class="notice">Google Drive 업로드 완료</div>';
      return d;
    }
    if(r.status!==308){
      let t='';try{t=await r.text()}catch(_){}
      throw new Error(t||`Google Drive 업로드 오류 (HTTP ${r.status})`);
    }
    const range=r.headers.get('Range')||r.headers.get('range')||'';
    const m=range.match(/-(\\d+)$/);
    start=m?Number(m[1])+1:end;
    msg.innerHTML=`<div class="notice">Google Drive에 업로드 중입니다... ${Math.round(start/file.size*100)}%</div>`;
  }
  return null;
}

async function upload(){
  const msg=document.getElementById('uploadmsg');
  const btn=document.querySelector('button[onclick="upload()"]');
  const url=String(document.getElementById('murl')?.value||'').trim();
  const title=document.getElementById('mt').value.trim();
  if(!title){msg.innerHTML='<div class="notice error">자료 제목을 입력하세요.</div>';return}
  if(!url){msg.innerHTML='<div class="notice error">Google Drive 공유 링크를 입력하세요.</div>';return}
  let parsed;
  try{parsed=new URL(url)}catch(_){msg.innerHTML='<div class="notice error">올바른 링크 주소를 입력하세요.</div>';return}
  if(parsed.protocol!=='https:'||!['drive.google.com','docs.google.com'].includes(parsed.hostname)){
    msg.innerHTML='<div class="notice error">Google Drive 또는 Google Docs 공유 링크만 등록할 수 있습니다.</div>';return;
  }
  const docType=parsed.hostname==='docs.google.com'
    ? parsed.pathname.match(/^\/(document|spreadsheets|presentation)\/(?:u\/\d+\/)?d\/[^/]+/)?.[1]
    : '';
  const fileType={document:'Google Docs',spreadsheets:'Google Sheets',presentation:'Google Slides'}[docType]||'';
  if(btn){btn.disabled=true;btn.textContent='등록 중...'}
  msg.innerHTML='<div class="notice">자료 정보를 저장하고 있습니다...</div>';
  try{
    await A('finalizeUpload',[T,{
      title,
      description:document.getElementById('md').value,
      category:selectedCategories('mc'),
      language:document.getElementById('ml').value,
      author:document.getElementById('ma').value,
      year:document.getElementById('my').value,
      fileType,
      driveId:url,
      linkOnly:true
    }],45000);
    msg.innerHTML='<div class="notice ok">자료 링크가 등록되었습니다.</div>';
    alert('자료가 등록되었습니다.');
    await home();
  }catch(e){
    msg.innerHTML='<div class="notice error">등록에 실패했습니다.<br>'+E(e.message||'알 수 없는 오류')+'</div>';
  }finally{
    if(btn){btn.disabled=false;btn.textContent='링크로 자료 등록'}
  }
}

async function pw(force=false){
  nav('password');
  document.getElementById('app').innerHTML=`<div class="container"><div class="panel"><div class="form">
  <h2>비밀번호 변경</h2>${force?'<div class="notice">첫 로그인입니다. 새 비밀번호를 설정해 주세요.</div>':''}
  ${force?`<label>비밀번호 찾기용 이메일</label><input id="recoveryEmail" type="email" value="${E(ME?.email||'')}" autocomplete="email" placeholder="example@email.com" required><div class="meta" style="margin-top:-6px;margin-bottom:8px">비밀번호를 잊었을 때 본인 확인에 사용할 이메일 주소입니다.</div>`:''}
  <div class="notice" style="line-height:1.7;margin:12px 0 18px"><strong>비밀번호 입력 안내</strong><br>새 비밀번호를 첫 번째 칸에 입력한 다음, 아래 확인 칸에 <strong>똑같은 비밀번호를 한 번 더 입력</strong>해 주세요. 두 칸의 비밀번호가 서로 같아야 변경됩니다. 비밀번호는 6자 이상이어야 합니다.</div>
  ${force?'':'<label>현재 비밀번호</label><input id="oldpw" type="password" autocomplete="current-password">'}
  <label>새 비밀번호</label><input id="newpw" type="password" minlength="6" autocomplete="new-password" required>
  <label>새 비밀번호 확인</label><input id="newpw2" type="password" minlength="6" autocomplete="new-password" required>
  <button class="btn" style="margin-top:16px" onclick="changePw()">변경하기</button>
  </div></div></div>`;
}

async function changePw(){
  const oldPassword=document.getElementById('oldpw')?.value||'';
  const recoveryEmail=document.getElementById('recoveryEmail')?.value.trim()||'';
  const newPassword=document.getElementById('newpw').value;
  const confirmPassword=document.getElementById('newpw2').value;
  if(document.getElementById('recoveryEmail') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recoveryEmail))return alert('비밀번호 찾기에 사용할 올바른 이메일 주소를 입력해 주세요.');
  if(newPassword.length<6)return alert('새 비밀번호는 6자 이상이어야 합니다.');
  if(newPassword!==confirmPassword)return alert('새 비밀번호가 서로 다릅니다.');
  try{
    await A('changePassword',[T,oldPassword,newPassword,recoveryEmail]);
    alert('비밀번호가 변경되었습니다. 다시 로그인해 주세요.');
    T='';ME=null;localStorage.removeItem('gmc_token');loginPage();
  }catch(e){alert(e.message)}
}

async function logout(){
  if(!T){loginPage();return;}
  gmcIdleLock('로그아웃했습니다.');
}

async function boot(){
  const recoveryToken=readRecoveryToken();
  if(recoveryToken){T='';ME=null;localStorage.removeItem('gmc_token');recoveryPasswordPage(recoveryToken);return}
  if(!T){let msg='';try{msg=sessionStorage.getItem(GMC_IDLE_NOTICE)||'';sessionStorage.removeItem(GMC_IDLE_NOTICE)}catch(e){}loginPage(msg,msg==='로그아웃했습니다.'?'ok':'error');return}
  if(gmcCheckIdle())return;
  if(!gmcActivityTime())gmcStartActivity();
  try{
    const d=await A('me',[T]);
    ME=d.user||d;
    if(ME && (ME.firstLogin===true || ME.firstLogin==='Y' || ME.firstLogin==='예')){pw(true);return}
    await home();
  }catch(e){T='';ME=null;localStorage.removeItem('gmc_token');loginPage();}
}

(function(){
  const topButton=document.getElementById('backToTop');
  if(!topButton)return;
  const updateTopButton=()=>topButton.classList.toggle('visible',window.scrollY>280);
  window.addEventListener('scroll',updateTopButton,{passive:true});
  window.addEventListener('resize',updateTopButton,{passive:true});
  updateTopButton();
})();
let gmcInstallPrompt=null;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();gmcInstallPrompt=e;});
window.addEventListener('appinstalled',function(){gmcInstallPrompt=null;alert('GMC 아카이브가 기기에 추가되었습니다.');});
document.getElementById('installAppBtn')?.addEventListener('click',async function(){
  if(gmcInstallPrompt){gmcInstallPrompt.prompt();try{await gmcInstallPrompt.userChoice;}catch(e){}gmcInstallPrompt=null;return;}
  const ua=navigator.userAgent||'';
  const ios=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(ios){alert('아이폰/아이패드에서는 Safari로 이 사이트를 연 뒤 공유 버튼을 누르고 “홈 화면에 추가”를 선택하세요.');}
  else{alert('브라우저 메뉴에서 “앱 설치” 또는 “홈 화면에 추가”를 선택하세요. Chrome에서는 주소창 오른쪽의 설치 아이콘이나 ⋮ 메뉴를 확인하세요. 설치 메뉴가 보이지 않으면 브라우저가 이 기능을 지원하지 않거나 설치 조건을 충족하지 않은 상태일 수 있습니다.');}
});
window.addEventListener('DOMContentLoaded',boot);
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));}


function gmcQuestionBomb(){
 if(!ME||ME.role!=='관리자')return;
 nav('admin');
 const root=document.getElementById('app');
 root.innerHTML="<div class=\"container admin-page\"><style>\n#qbPanel{--accent:#fbbf24;box-sizing:border-box;position:relative;isolation:isolate;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;min-height:540px;padding:clamp(18px,4vw,44px);border-radius:24px;color:#fff;text-align:center;background:radial-gradient(ellipse at 50% 15%,#263c5d,#101827 70%);overflow:auto;font-family:inherit}\n#qbPanel *{box-sizing:border-box}#qbPanel[data-state=running]{background:radial-gradient(ellipse at center,#4a341c,#111827 72%)}#qbPanel[data-state=stop]{background:radial-gradient(ellipse at center,#a52330,#390d1b 80%)}\n#qbPanel:fullscreen,#qbPanel.qb-expanded{width:100%;height:100%;max-width:none;border-radius:0;min-height:0;overflow:auto;padding:max(16px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left))}\n#qbPanel.qb-expanded{position:fixed;inset:0;z-index:2147483647}\n#qbPanel .qb-top{width:100%;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}#qbPanel #qbSecret{border:0;background:transparent;color:#ffffff94;width:44px;height:44px;padding:0;font-size:18px;line-height:1;touch-action:manipulation}#qbPanel #qbSecret[aria-pressed=true]{color:#fbbf24;text-shadow:0 0 8px #fbbf2470}#qbPanel #qbSecret:focus-visible{outline:2px solid #ffffff80}#qbPanel[data-state=finished] .qb-bomb{display:none}#qbPanel[data-state=finished] #qbStatus{font-size:clamp(32px,7vw,72px)}#qbPanel[data-state=finished] #qbQuestion{color:#fff;font-size:clamp(19px,3.5vw,38px)}\n#qbPanel .qb-small{font-size:12px;color:#d0d9e8;margin:0}#qbPanel .qb-heading{font-size:clamp(24px,5vw,48px);font-weight:900;letter-spacing:.04em;margin:0;color:#fff;line-height:1.12}\n#qbPanel .qb-kicker{color:#fbbf24;font-weight:700;letter-spacing:.12em;font-size:clamp(11px,2vw,16px);margin:0}\n#qbPanel #qbRound{border:1px solid #ffffff40;border-radius:99px;padding:6px 15px;font-size:14px;font-weight:700;margin:0}\n#qbPanel #qbStatus{font-size:clamp(38px,9vw,100px);font-weight:950;line-height:1;letter-spacing:.04em;color:var(--accent);margin:12px 0 0}\n#qbPanel[data-state=stop] #qbStatus{color:#fff}#qbPanel #qbQuestion{font-size:clamp(22px,4.5vw,54px);font-weight:750;line-height:1.5;max-width:1000px;width:100%;margin:4px 0;overflow-wrap:anywhere;word-break:keep-all;min-height:3em}\n#qbPanel .qb-controls{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:9px;width:100%}\n#qbPanel button{border:1px solid #ffffff45;background:#ffffff12;color:white;border-radius:12px;padding:10px 15px;font-weight:700;cursor:pointer;font-size:14px}\n#qbPanel #qbStart{background:#fbbf24;color:#171717;border:0;min-width:min(260px,100%);padding:15px 26px;font-size:clamp(19px,3vw,28px);font-weight:900}#qbPanel button:disabled{opacity:.45;cursor:default}\n#qbPanel .qb-volume{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;font-size:14px}#qbPanel #qbVolume{width:min(48%,240px);accent-color:#fbbf24}\n#qbPanel .qb-meta{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}\n#qbPanel .qb-bomb{width:clamp(48px,9vw,84px);height:auto;color:#fbbf24}#qbPanel[data-state=running] .qb-bomb{animation:qbPulse .5s infinite alternate}#qbPanel[data-state=stop] .qb-bomb{display:none}@keyframes qbPulse{to{transform:scale(1.12);opacity:.65}}@media(prefers-reduced-motion:reduce){#qbPanel .qb-bomb{animation:none!important}}\n@media(max-height:520px) and (orientation:landscape){#qbPanel{gap:5px;justify-content:flex-start}#qbPanel .qb-bomb{display:none}#qbPanel #qbStatus{font-size:40px;margin:0}#qbPanel #qbQuestion{min-height:0;font-size:clamp(20px,4vw,38px)}#qbPanel .qb-heading{font-size:24px}}\n#qbPanel[data-state=paused]{background:radial-gradient(ellipse at center,#34445d,#101827 80%)}#qbPanel[data-state=revealed]{background:radial-gradient(ellipse at center,#233d5d,#101827 80%)}#qbPanel[data-state=revealed] .qb-bomb{display:none}#qbPanel[data-state=revealed] #qbStatus{font-size:clamp(24px,5vw,48px)}#qbPanel #qbQuestion{display:flex;flex-direction:column;justify-content:center;gap:12px;min-height:0}#qbPanel .qb-question-label{font-size:clamp(13px,2vw,20px);letter-spacing:.1em;color:#fbbf24}#qbPanel .qb-question-text{font-size:clamp(25px,5vw,58px);line-height:1.45;text-wrap:balance;word-break:keep-all;overflow-wrap:anywhere}#qbPanel .qb-choice-grid{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:stretch;gap:12px;width:100%}#qbPanel .qb-choice{display:flex;align-items:center;justify-content:center;padding:clamp(12px,3vw,28px);border-radius:16px;font-size:clamp(20px,3.8vw,42px);line-height:1.4;text-wrap:balance;word-break:keep-all;overflow-wrap:anywhere}#qbPanel .qb-a{background:#1e40af;border:1px solid #93c5fd}#qbPanel .qb-b{background:#9f1239;border:1px solid #fda4af}#qbPanel .qb-vs{align-self:center;color:#fbbf24;font-size:clamp(18px,3vw,32px)}#qbPanel .qb-reason{font-size:clamp(16px,2.5vw,25px);color:#e2e8f0} @media(max-width:520px) and (orientation:portrait){#qbPanel .qb-choice-grid{grid-template-columns:1fr;gap:6px}#qbPanel .qb-choice{padding:12px}#qbPanel .qb-vs{line-height:1}}#qbPanel[data-state=revealed]{justify-content:center;gap:10px;background:#101827}#qbPanel[data-state=revealed] .qb-heading{font-size:clamp(20px,3vw,34px)}#qbPanel[data-state=revealed] #qbStatus{display:none}#qbPanel[data-state=revealed] #qbQuestion{width:100%;max-width:1100px;min-height:0;margin:10px auto 16px;padding:clamp(18px,3.5vw,42px);background:#fff;color:#111827;border-radius:20px;gap:clamp(12px,2vw,24px);box-shadow:0 8px 30px #0003}#qbPanel[data-state=revealed] .qb-question-label{color:#475569;font-size:clamp(14px,1.8vw,20px);font-weight:700;letter-spacing:.04em}#qbPanel .qb-question-text{color:#111827;font-size:clamp(26px,4.8vw,60px);font-weight:800;line-height:1.55;letter-spacing:-.025em;text-wrap:pretty;word-break:keep-all;overflow-wrap:break-word;max-width:22em;margin:auto}#qbPanel .qb-choice-grid{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:clamp(8px,2vw,24px)}#qbPanel .qb-choice{font-size:clamp(23px,3.6vw,44px);font-weight:800;line-height:1.45;letter-spacing:-.025em;min-height:3.5em;padding:clamp(14px,2.5vw,30px);color:#111827;text-wrap:pretty;word-break:keep-all;overflow-wrap:break-word}#qbPanel .qb-a{background:#eaf2ff;border:2px solid #2563eb}#qbPanel .qb-b{background:#fff0f2;border:2px solid #be123c}#qbPanel .qb-vs{color:#475569;font-weight:900}#qbPanel .qb-reason{color:#334155;font-size:clamp(18px,2.4vw,27px);font-weight:700;line-height:1.5} @media(max-width:520px) and (orientation:portrait){#qbPanel[data-state=revealed] #qbQuestion{padding:18px 14px}#qbPanel .qb-choice-grid{grid-template-columns:1fr;gap:8px}#qbPanel .qb-choice{min-height:0;padding:14px;font-size:clamp(22px,6vw,30px)}#qbPanel .qb-question-text{font-size:clamp(25px,7vw,34px)}} @media(max-height:520px) and (orientation:landscape){#qbPanel[data-state=revealed]{justify-content:flex-start}#qbPanel[data-state=revealed] #qbQuestion{margin:4px auto;padding:12px 20px;gap:8px}#qbPanel .qb-question-text{font-size:clamp(23px,4vw,38px)}#qbPanel .qb-choice{min-height:0;padding:10px;font-size:clamp(20px,3vw,32px)}}#qbPanel[data-event=gold]{background:radial-gradient(ellipse at center,#b77912,#392309 80%)}#qbPanel[data-event=reverse]{background:radial-gradient(ellipse at center,#174c99,#101827 80%)}#qbPanel[data-event=fake]{background:radial-gradient(ellipse at center,#733326,#101827 80%)}#qbPanel[data-event=throw]{background:radial-gradient(ellipse at center,#7044ab,#1c1435 80%)}#qbPanel[data-event=gold] #qbStatus,#qbPanel[data-event=reverse] #qbStatus,#qbPanel[data-event=fake] #qbStatus,#qbPanel[data-event=throw] #qbStatus{font-size:clamp(34px,7vw,78px);color:#fff}#qbPanel[data-state=quiz],#qbPanel[data-state=quizwin]{background:radial-gradient(ellipse at center,#85550d,#18112d 75%)}#qbPanel[data-state=quiz] .qb-bomb,#qbPanel[data-state=quizwin] .qb-bomb{display:none}#qbPanel[data-state=quiz] #qbStatus,#qbPanel[data-state=quizwin] #qbStatus{font-size:clamp(38px,8vw,90px);color:#ffe58a;text-shadow:0 0 24px #eab308}#qbPanel .qb-gift{font-size:clamp(70px,16vw,150px);line-height:1;animation:qbGift .8s cubic-bezier(.2,.8,.2,1) both;filter:drop-shadow(0 0 24px #fbbf24)}#qbPanel .qb-confetti{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:-1}#qbPanel .qb-confetti i{position:absolute;top:-20px;width:9px;height:18px;animation:qbFall 2.4s ease-out both}@keyframes qbGift{from{transform:scale(.1) rotate(-25deg);opacity:0}to{transform:scale(1) rotate(0);opacity:1}}@keyframes qbFall{to{transform:translateY(110vh) rotate(650deg);opacity:0}}@media(prefers-reduced-motion:reduce){#qbPanel .qb-gift,#qbPanel .qb-confetti i{animation:none}}</style><div class=\"admin-head\"><div><h2>QUESTION BOMB</h2><p>2027년 4지부 친교 게임</p></div><button class=\"btn light\" id=\"qbBack\">관리자 메뉴</button></div><section id=\"qbPanel\" data-state=\"ready\"><div class=\"qb-top\"><p id=\"qbRound\"></p><button id=\"qbSecret\" type=\"button\" aria-label=\"진행자 마지막 질문 예약\" aria-pressed=\"false\">○</button><button id=\"qbFullscreen\" aria-pressed=\"false\">전체화면</button></div><p class=\"qb-kicker\">2027 · 4지부 친교 게임</p><h2 class=\"qb-heading\">QUESTION BOMB</h2><svg class=\"qb-bomb\" viewBox=\"0 0 80 80\" aria-hidden=\"true\"><circle cx=\"35\" cy=\"46\" r=\"25\" fill=\"currentColor\"/><path d=\"M42 22l6-9 10 5-5 9M54 15Q61 3 69 9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M70 2v5m8 3-5 2m-1 8-3-5\" stroke=\"#fff\" stroke-width=\"2.5\" stroke-linecap=\"round\"/><path d=\"M19 40q3-9 11-11\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".7\" stroke-width=\"4\" stroke-linecap=\"round\"/></svg><div id=\"qbStatus\" aria-live=\"polite\">READY</div><div id=\"qbQuestion\" aria-live=\"polite\"></div><div class=\"qb-controls\"><button id=\"qbStart\">START</button></div><div class=\"qb-controls\"><button id=\"qbSound\">효과음 ON</button><button id=\"qbTest\">미리 듣기</button><button id=\"qbReset\">초기화</button></div><label class=\"qb-volume\">볼륨 <input id=\"qbVolume\" type=\"range\" min=\"0\" max=\"100\" step=\"5\" value=\"65\" aria-label=\"효과음 볼륨\"><span id=\"qbVolumeValue\">65%</span></label><div class=\"qb-meta\"><p id=\"qbAudioStatus\" class=\"qb-small\" aria-live=\"polite\">효과음 미리 듣기로 확인하세요.</p><p id=\"qbWake\" class=\"qb-small\" aria-live=\"polite\">화면 켜짐 유지 확인 중</p></div></section></div>";
 const q=["선교사가 되지 않았다면 지금 어떤 일을 하고 있을 것 같으세요?","다른 사람들은 잘 모르지만 자신이 은근히 잘하는 것은?","어린 시절의 하루를 다시 보낼 수 있다면 어떤 날을 선택하시겠어요?","나이가 들면서 새롭게 발견한 인생의 즐거움은?","지금까지 살면서 가장 잘했다고 생각하는 소비는?","최근에 가장 크게 웃었던 일은?","지금까지 여행했던 곳 중 다시 한번 가보고 싶은 곳은?","어렸을 때 좋아했던 음식 중 지금도 좋아하는 음식은?","가족이나 동료에게 배운 좋은 습관은?","어린 시절 친구들이 기억하는 나는 어떤 사람이었을까요?","지금도 들으면 학창 시절이 생각나는 노래는?","아무에게도 방해받지 않는 하루가 주어진다면 어떻게 보내고 싶으세요?","어릴 때는 싫어했지만 지금은 좋아하는 것은?","다시 대학에 입학한다면 어떤 전공을 선택하고 싶으세요?","지금까지 받았던 선물 중 가장 기억에 남는 것은?","일상에서 이상하게 나만 고집하는 방법이 있다면?","무언가를 기다릴 때 자주 하는 행동은 무엇인가요?","지금까지 살아오면서 가장 기억에 남는 생일은?","20년 전의 자신에게 한마디 해준다면?","최근에 다른 사람에게 받은 작은 배려 중 기억에 남는 것은?","미얀마에 처음 왔을 때 가장 당황했던 일은?","선교사 생활을 하면서 뜻밖에 익히게 된 기술은?","현지어를 잘못 사용해서 생긴 재미있는 에피소드는?","한국에 방문할 때 가장 먼저 먹고 싶은 음식은?","한국에서 미얀마로 돌아올 때 꼭 챙겨 오는 물건은?","선교지에서 현지인에게 배운 좋은 습관은?","처음 미얀마에 오는 선교사에게 알려주고 싶은 생활 꿀팁은?","선교지에서 예상치 못하게 맡아 본 역할은 무엇인가요?","미얀마에 오래 살다 보니 한국에 가서 오히려 어색하게 느껴지는 것은?","처음에는 적응하기 어려웠지만 지금은 좋아하게 된 미얀마 문화는?","미얀마 시장에 가면 꼭 들르는 가게나 코너가 있나요?","미얀마에서 먹어본 음식 중 의외로 맛있었던 것은?","미얀마에서 처음 봤을 때 신기했던 교통수단이나 풍경은?","미얀마 생활을 한 장의 사진으로 표현한다면 어떤 모습일까요?","한국에서 방문객이 온다면 가장 먼저 데려가고 싶은 곳은?","미얀마의 여러 소리 중 가장 익숙해진 소리는 무엇인가요?","미얀마에 오기 전과 지금, 가장 크게 달라진 생각은?","지금까지 경험한 하나님의 인도하심 중 가장 뜻밖이었던 일은?","하루 중 가장 좋아하는 시간대와 그 이유는?","2027년에 가족과 새롭게 만들어 보고 싶은 전통은?","2027년에 버리고 싶은 습관 한 가지는?","2027년에 새롭게 배우고 싶은 기술이나 취미는?","2027년에 다시 만나고 싶은 사람은?","2027년에 4지부에서 함께 해보고 싶은 재미있는 활동은?","2027년에 처음 읽어 보고 싶은 분야의 책은 무엇인가요?","2027년에 가족과 함께 꼭 남기고 싶은 사진은 어떤 모습인가요?","2027년에는 어떤 일에 지금보다 더 많은 시간을 쓰고 싶으세요?","2027년에 가장 자주 듣고 싶은 한마디는?","2027년에 가족이나 친구에게 꼭 해주고 싶은 것은?","2027년에 집이나 사무실에 꼭 들이고 싶은 작은 변화는?","2027년에 오랫동안 미뤄왔던 일 중 하나를 해결한다면 무엇인가요?","2027년을 한 단어로 표현한다면 어떤 단어를 고르시겠어요?","2027년 사역에 작은 변화를 하나 준다면 무엇을 해보고 싶으세요?","밸런스 게임: 평생 좋아하는 음식만 먹기 vs 매일 새로운 음식 먹기. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 모든 음식을 맛있게 요리하는 능력 vs 모든 악기를 능숙하게 연주하는 능력. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 한 달간 여행하기 vs 1년 동안 매주 하루씩 완전히 쉬기. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 미얀마어 완벽하게 구사하기 vs 영어 완벽하게 구사하기. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 모든 비행기 비즈니스석 이용 vs 모든 호텔 5성급 이용. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 10년 전의 체력 되찾기 vs 10년 후의 지혜 미리 얻기. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 평생 모기 없는 생활 vs 평생 정전 없는 생활. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 아무 계획 없이 떠나는 여행 vs 모든 일정이 완벽하게 준비된 여행. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 평생 돈 걱정 없이 살기 vs 평생 건강 걱정 없이 살기. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 한국 음식이 가득 담긴 택배 받기 vs 한국에서 반가운 친구가 찾아오기. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 일주일 동안 휴대폰 없이 지내기 vs 일주일 동안 자동차 없이 지내기. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 평생 비자 걱정 없는 생활 vs 평생 항공권 걱정 없는 생활. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 매일 한 가지 멋진 아이디어가 떠오르기 vs 매일 한 가지 문제를 쉽게 해결하기. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 평생 통역사 무료 지원 vs 평생 운전기사 무료 지원. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 양곤의 좋은 집에서 살기 vs 바닷가의 작은 집에서 살기. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 책 한 권을 10분 만에 읽기 vs 영화 한 편을 완벽히 기억하기. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 매일 2시간 혼자만의 시간 vs 매일 2시간 가족과의 시간. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 모든 물건을 잘 고치는 능력 vs 모든 식물을 잘 키우는 능력. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 한국에 매년 한 달씩 방문 vs 3년에 한 번씩 세 달간 방문. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 평생 사진을 잘 찍는 능력 vs 평생 이야기를 재미있게 하는 능력. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 동물의 마음을 알 수 있기 vs 모든 사람의 말씨를 똑같이 흉내 내기. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 평생 청소 걱정 없는 집 vs 평생 요리 걱정 없는 집. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 언제 어디서든 바로 잠들기 vs 적게 자도 항상 개운하기. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 평생 길을 잃지 않는 능력 vs 평생 물건을 잃어버리지 않는 능력. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 매일 아침 완벽한 날씨 vs 매일 저녁 아름다운 노을. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 노래 가사를 한 번 듣고 외우기 vs 춤 동작을 한 번 보고 따라 하기. 무엇을 선택하시겠어요? 그 이유는?","밸런스 게임: 사람들의 이름을 절대 잊지 않는 능력 vs 한 번 들은 이야기를 절대 잊지 않는 능력. 무엇을 선택하시겠어요? 그 이유는?"];
 const $=id=>document.getElementById(id); const panel=$('qbPanel');let round=1,state='ready',timer=null,sound=true,volume=.65,ctx=null,bag=[];
 let wakeLock=null,wakePending=false,closed=false;
 function wakeStatus(message){const el=panel.querySelector('#qbWake');if(el)el.textContent=message;}
 async function keepAwake(){if(closed||!panel.isConnected||document.visibilityState!=='visible'||wakePending||wakeLock)return;if(!navigator.wakeLock){wakeStatus('이 브라우저는 화면 켜짐 유지 기능을 지원하지 않습니다.');return;}wakePending=true;try{const lock=await navigator.wakeLock.request('screen');if(closed||!panel.isConnected){await lock.release();return;}wakeLock=lock;wakeStatus('화면 켜짐 유지 중');lock.addEventListener('release',()=>{if(wakeLock===lock)wakeLock=null;if(!closed)wakeStatus('화면 켜짐 유지 대기 중');});}catch(e){wakeStatus('화면 켜짐 유지가 제한되었습니다.');}finally{wakePending=false;}}
 function cleanupWake(){clearEvents();clearTimeout(timer);stopTicks();exitExpanded();document.removeEventListener('fullscreenchange',syncFull);document.removeEventListener('keydown',fullKey);if(document.fullscreenElement===panel)document.exitFullscreen().catch(()=>{});closed=true;document.removeEventListener('visibilitychange',keepAwake);observer.disconnect();if(wakeLock){wakeLock.release().catch(()=>{});wakeLock=null;}}
 const observer=new MutationObserver(()=>{if(!panel.isConnected)cleanupWake();});observer.observe(root,{childList:true});document.addEventListener('visibilitychange',keepAwake);
 function audioStatus(msg){const el=$('qbAudioStatus');if(el)el.textContent=msg;}
 async function unlock(){try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('unsupported');if(!ctx||ctx.state==='closed')ctx=new Audio();if(ctx.state!=='running')await ctx.resume();audioStatus(ctx.state==='running'?'효과음 준비 완료':'효과음 재생 대기');return ctx.state==='running';}catch(e){audioStatus('효과음 사용 불가: 기기 소리 설정을 확인하세요.');return false;}}
 let tickTimer=null,beatIndex=0,beatGeneration=0,beatNodes=new Set();
 function stopTicks(){clearTimeout(tickTimer);tickTimer=null;beatGeneration++;for(const node of beatNodes){try{node.stop();}catch(e){}}beatNodes.clear();}
 function playBeat(){if(!sound||!volume||!ctx||ctx.state!=='running')return;try{const now=ctx.currentTime,step=beatIndex%8;function voice(type,f1,f2,amp,duration){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f1,now);o.frequency.exponentialRampToValueAtTime(f2,now+duration*.8);g.gain.setValueAtTime(.001,now);g.gain.linearRampToValueAtTime(volume*amp,now+.008);g.gain.exponentialRampToValueAtTime(.001,now+duration);o.connect(g);g.connect(ctx.destination);beatNodes.add(o);o.onended=()=>{beatNodes.delete(o);o.disconnect();g.disconnect();};o.start(now);o.stop(now+duration+.01);}
 if(step===0||step===4){voice('sine',150,48,.72,.19);voice('triangle',220,90,.17,.11);}else if(step===2||step===6){voice('triangle',310,130,.48,.12);voice('sine',185,70,.22,.13);}else{voice('triangle',step===7?980:730,step===7?530:390,.22,.065);}
 if(step===2||step===6||step===7){const len=Math.floor(ctx.sampleRate*.085),b=ctx.createBuffer(1,len,ctx.sampleRate),d=b.getChannelData(0);for(let k=0;k<len;k++)d[k]=(Math.random()*2-1)*Math.exp(-6*k/len);const n=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();n.buffer=b;f.type='highpass';f.frequency.value=step===7?3800:1250;g.gain.value=volume*.32;n.connect(f);f.connect(g);g.connect(ctx.destination);beatNodes.add(n);n.onended=()=>{beatNodes.delete(n);n.disconnect();f.disconnect();g.disconnect();};n.start(now);}
 }catch(e){}}
 async function startTicks(){stopTicks();const generation=beatGeneration;await unlock();if(generation!==beatGeneration||state!=='running'||!panel.isConnected)return;function pulse(){if(generation!==beatGeneration||state!=='running'||!panel.isConnected)return;playBeat();beatIndex++;const pace=beatIndex<8?260:beatIndex<16?225:beatIndex<24?195:175;tickTimer=setTimeout(pulse,pace);}pulse();}
 async function boom(){if(!sound||volume===0)return;if(!await unlock()||!panel.isConnected)return;try{const duration=2.2,n=ctx.createBuffer(1,Math.floor(ctx.sampleRate*duration),ctx.sampleRate),d=n.getChannelData(0);let low=0,rumble=0;for(let i=0;i<d.length;i++){const time=i/ctx.sampleRate,x=Math.random()*2-1;low=.94*low+.06*x;rumble=.985*rumble+.015*x;const crack=x*Math.exp(-time*38),body=low*3.8*Math.exp(-time*4),tail=rumble*6*Math.exp(-time*1.8);d[i]=Math.tanh(crack*1.7+body+tail);}const source=ctx.createBufferSource(),gain=ctx.createGain(),osc=ctx.createOscillator(),bass=ctx.createGain(),now=ctx.currentTime;source.buffer=n;gain.gain.value=volume;source.connect(gain);gain.connect(ctx.destination);osc.type='triangle';osc.frequency.setValueAtTime(105,now);osc.frequency.exponentialRampToValueAtTime(30,now+1.1);bass.gain.setValueAtTime(volume*.8,now);bass.gain.exponentialRampToValueAtTime(.001,now+1.4);osc.connect(bass);bass.connect(ctx.destination);source.start(now);osc.start(now);osc.stop(now+1.45);audioStatus('폭발 효과음 재생');}catch(e){audioStatus('효과음 재생 실패');}}
 function draw(){if(!bag.length)bag=q.slice();return bag.splice(Math.floor(Math.random()*bag.length),1)[0];}
 const quizLimit=10;let quizCount=0,quizNext=3+Math.floor(Math.random()*3),finalArmed=false,finalRound=false;const finalQuestion='2027년을 맞아 우리 4지부 가족들에게 새해 덕담 한마디 해주세요.';let remaining=0,deadline=0,pendingQuestion='',eventTimer=null,eventEnd=null,eventAt=0,eventKind='',eventActive='',golden=false; function clearEvents(){clearTimeout(eventTimer);clearTimeout(eventEnd);eventTimer=null;eventEnd=null;eventActive='';}
 function render(){if(!panel.isConnected)return;$('qbRound').textContent='ROUND '+round;$('qbStatus').textContent=({running:'RUNNING',paused:'PAUSE',stop:'STOP!',revealed:'QUESTION',ready:'READY',quiz:'깜짝 퀴즈!',quizwin:'정답!',finished:'감사합니다!'})[state];if(state==='running'&&eventActive)$('qbStatus').textContent=eventActive==='reverse'?'역방향!':eventActive==='throw'?'던지세요!':'계속!';if(state==='stop'&&golden)$('qbStatus').textContent='황금 폭탄!';if(state==='stop'&&finalRound)$('qbStatus').textContent='마지막 질문!';panel.dataset.state=state;panel.dataset.event=state==='stop'&&golden?'gold':state==='running'?eventActive:'';$('qbStart').disabled=state==='finished';$('qbStart').textContent=({running:'일시정지',paused:'계속하기',stop:'질문 공개',revealed:finalRound?'마무리':'다음 라운드',ready:'START',quiz:'정답!',quizwin:'게임 계속',finished:'게임 종료'})[state];$('qbSecret').disabled=finalRound||state==='finished';$('qbSecret').setAttribute('aria-pressed',String(finalArmed));$('qbSecret').textContent=finalArmed?'●':'○';}
 async function revealSound(){if(!sound||!volume||!await unlock()||!panel.isConnected||state!=='revealed')return;try{const now=ctx.currentTime;[523.25,659.25,783.99,1046.5].forEach((freq,k)=>{const o=ctx.createOscillator(),g=ctx.createGain(),at=now+k*.085;o.type='triangle';o.frequency.value=freq;g.gain.setValueAtTime(.001,at);g.gain.linearRampToValueAtTime(Math.max(.001,volume*.23),at+.015);g.gain.exponentialRampToValueAtTime(.001,at+.24);o.connect(g);g.connect(ctx.destination);o.onended=()=>{o.disconnect();g.disconnect();};o.start(at);o.stop(at+.25);});}catch(e){}}
 function showQuestion(){const el=$('qbQuestion');el.replaceChildren();const raw=pendingQuestion;const make=(tag,cls,txt)=>{const n=document.createElement(tag);n.className=cls;n.textContent=txt;return n;};if(raw.startsWith('밸런스 게임: ')&&raw.includes(' vs ')){const parts=raw.slice('밸런스 게임: '.length).trim().replace(/\. 무엇을 선택하시겠어요\? 그 이유는\?$/,'').split(' vs ');const grid=make('div','qb-choice-grid','');grid.append(make('div','qb-choice qb-a',parts[0]),make('div','qb-vs','VS'),make('div','qb-choice qb-b',parts.slice(1).join(' vs ')));el.append(grid,make('div','qb-reason','무엇을 선택하시겠어요? 그 이유는?'));}else{if(finalRound)el.append(make('div','qb-question-label','마지막 질문'));el.append(make('div','qb-question-text',raw));}}
 function quizVisual(){const el=$('qbQuestion');el.replaceChildren();const gift=document.createElement('div');gift.className='qb-gift';gift.textContent='🎁';const count=document.createElement('div');count.textContent=quizCount+' / '+quizLimit;el.append(gift,count);const old=panel.querySelector('.qb-confetti');if(old)old.remove();const conf=document.createElement('div');conf.className='qb-confetti';for(let j=0;j<48;j++){const p=document.createElement('i');p.style.left=Math.random()*100+'%';p.style.background=['#facc15','#f472b6','#60a5fa','#fff'][j%4];p.style.animationDelay=Math.random()*.65+'s';conf.append(p);}panel.append(conf);setTimeout(()=>conf.remove(),3200);}
 async function quizSound(win){const expected=state;if(!sound||!volume||!await unlock()||!panel.isConnected||state!==expected)return;const now=ctx.currentTime;const notes=win?[523,659,784,1047,1319]:[392,523,659,784,1047];notes.forEach((f,k)=>{const o=ctx.createOscillator(),g=ctx.createGain(),at=now+k*.13;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.001,at);g.gain.linearRampToValueAtTime(Math.max(.001,volume*.48),at+.02);g.gain.exponentialRampToValueAtTime(.001,at+.42);o.connect(g);g.connect(ctx.destination);beatNodes.add(o);o.onended=()=>{beatNodes.delete(o);o.disconnect();g.disconnect();};o.start(at);o.stop(at+.43);});}
 function enterQuiz(){clearEvents();clearTimeout(timer);stopTicks();quizCount++;quizNext=round+3+Math.floor(Math.random()*3);state='quiz';quizVisual();render();quizSound(false);}
 function next(){clearEvents();golden=false;eventKind='';round++;state='ready';pendingQuestion='';$('qbQuestion').replaceChildren();render();}
 function expire(){if(!panel.isConnected||state!=='running'||!ME||ME.role!=='관리자')return;clearEvents();stopTicks();remaining=0;if(finalArmed){finalArmed=false;finalRound=true;golden=false;state='stop';pendingQuestion=finalQuestion;$('qbQuestion').textContent='';boom();render();return;}if(quizCount<quizLimit&&round>=quizNext){enterQuiz();return;}state='stop';pendingQuestion=draw();$('qbQuestion').textContent=golden?'답변할 사람을 지목하세요.':'';boom();render();}
 async function eventSound(kind){if(!sound||!volume||!await unlock()||state!=='running'||!panel.isConnected)return;try{const now=ctx.currentTime;const notes=kind==='reverse'?[1200,650,1200,650]:kind==='throw'?[480,820,1250]:[180,70];notes.forEach((f,k)=>{const o=ctx.createOscillator(),g=ctx.createGain(),at=now+k*.12;o.type=kind==='fake'?'sawtooth':'triangle';o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(f*.55,at+.13);g.gain.setValueAtTime(.001,at);g.gain.linearRampToValueAtTime(Math.max(.001,volume*(kind==='fake'?.35:.85)),at+.01);g.gain.exponentialRampToValueAtTime(.001,at+.16);o.connect(g);g.connect(ctx.destination);beatNodes.add(o);o.onended=()=>{beatNodes.delete(o);o.disconnect();g.disconnect();};o.start(at);o.stop(at+.17);});}catch(e){}}
 function triggerEvent(){if(state!=='running'||!panel.isConnected||!eventKind)return;const kind=eventKind;eventKind='';eventActive=kind;render();if(kind!=='fake')stopTicks();eventSound(kind);eventEnd=setTimeout(()=>{eventActive='';if(state==='running'){render();if(kind!=='fake')startTicks();}},1500);}
 function resumeRound(){state='running';deadline=performance.now()+remaining;render();startTicks();timer=setTimeout(expire,remaining);if(eventKind&&remaining-eventAt>1800)eventTimer=setTimeout(triggerEvent,Math.max(0,eventAt));}
 function start(){keepAwake();if(state==='running'){const elapsed=remaining-Math.max(0,deadline-performance.now());remaining=Math.max(0,deadline-performance.now());eventAt=Math.max(0,eventAt-elapsed);clearTimeout(timer);clearEvents();stopTicks();state='paused';render();return;}if(state==='paused'){resumeRound();return;}if(state==='stop'){state='revealed';showQuestion();render();revealSound();return;}if(state==='quiz'){stopTicks();state='quizwin';quizVisual();render();quizSound(true);return;}if(state==='quizwin'){stopTicks();next();return;}if(state==='revealed'&&finalRound){clearEvents();clearTimeout(timer);stopTicks();state='finished';$('qbQuestion').textContent='2027년에도 함께 기뻐하는 4지부가 되기를 소망합니다.';render();return;}if(state==='revealed'){next();}if(state!=='ready')return;remaining=8000+Math.floor(Math.random()*17001);beatIndex=0;const chance=Math.random();golden=round>1&&chance<.25;eventKind=chance>=.25&&chance<.45?'reverse':chance>=.45&&chance<.65?'fake':chance>=.65&&chance<.80?'throw':'';eventAt=2500+Math.random()*(remaining-5000);resumeRound();}
 let priorOverflow=null;
 function syncFull(){const active=document.fullscreenElement===panel||panel.classList.contains('qb-expanded');const el=panel.querySelector('#qbFullscreen');if(el){el.textContent=active?'전체화면 종료':'전체화면';el.setAttribute('aria-pressed',String(active));}}
 function exitExpanded(){panel.classList.remove('qb-expanded');if(priorOverflow!==null){document.body.style.overflow=priorOverflow;priorOverflow=null;}syncFull();}
 async function toggleFull(){if(document.fullscreenElement===panel){await document.exitFullscreen().catch(()=>{});syncFull();return;}if(panel.classList.contains('qb-expanded')){exitExpanded();return;}try{if(panel.requestFullscreen){await panel.requestFullscreen();syncFull();return;}}catch(e){}priorOverflow=document.body.style.overflow;document.body.style.overflow='hidden';panel.classList.add('qb-expanded');syncFull();}
 function fullKey(e){if(e.key==='Escape'&&panel.classList.contains('qb-expanded'))exitExpanded();}
 document.addEventListener('fullscreenchange',syncFull);document.addEventListener('keydown',fullKey);$('qbFullscreen').onclick=toggleFull;
 $('qbStart').onclick=start;$('qbSecret').onclick=()=>{if(finalRound||state==='finished')return;finalArmed=!finalArmed;$('qbSecret').setAttribute('aria-pressed',String(finalArmed));$('qbSecret').textContent=finalArmed?'●':'○';try{navigator.vibrate?.(finalArmed?60:[35,35,35]);}catch(e){}};$('qbSound').onclick=()=>{sound=!sound;$('qbSound').textContent='효과음 '+(sound?'ON':'OFF');if(sound)unlock();};$('qbVolume').oninput=()=>{volume=Number($('qbVolume').value)/100;$('qbVolumeValue').textContent=$('qbVolume').value+'%';};$('qbTest').onclick=()=>{boom();};$('qbReset').onclick=()=>{clearEvents();golden=false;eventKind='';clearTimeout(timer);stopTicks();round=1;quizCount=0;quizNext=3+Math.floor(Math.random()*3);finalArmed=false;finalRound=false;panel.querySelector('.qb-confetti')?.remove();state='ready';bag=[];pendingQuestion='';remaining=0;$('qbQuestion').textContent='';render();};$('qbBack').onclick=()=>{clearTimeout(timer);stopTicks();if(ctx)ctx.close().catch(()=>{});cleanupWake();admin();};render();keepAwake();
}
