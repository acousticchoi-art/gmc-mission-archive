const INDEX_HTML = `<!doctype html><html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#17344f"><link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/icon.svg"><title>GMC Mission Archive</title>
<style>
:root{--n:#17344f;--a:#b18a55;--bg:#f5f7f9;--line:#e1e7ec;--muted:#6d7883;--white:#fff;--danger:#a33d3d}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:#1d2a35;font-family:Arial,"Noto Sans KR",sans-serif}button,input,select,textarea{font:inherit}button{cursor:pointer}
header{height:70px;background:#fff;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;padding:0 5%;position:sticky;top:0;z-index:5}.logo{font-weight:800;letter-spacing:.08em;color:var(--n)}.logo span{font-weight:400;color:#77828d}nav button{border:0;background:transparent;margin-left:14px;color:#56616b}.primary{color:var(--n);font-weight:700}
.hero{background:linear-gradient(135deg,#17344f,#2a4e6b);color:#fff;padding:70px 7vw}.hero-inner,.container{max-width:1120px;margin:auto}.eyebrow{font-size:11px;letter-spacing:.2em;opacity:.7}.hero h1{font-size:48px;margin:12px 0}.hero p{max-width:650px;opacity:.8}.search{display:flex;max-width:850px;background:#fff;border-radius:12px;overflow:hidden;margin-top:28px}.search input{flex:1;border:0;padding:18px;outline:0}.search button{border:0;background:var(--a);color:#fff;padding:0 28px;font-weight:bold}
.container{padding:38px 20px}.title{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px}.title h2{margin:0}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px}.cat,.card,.panel{background:#fff;border:1px solid var(--line);border-radius:13px}.cat{padding:20px;text-align:left}.cat b{display:block;margin-bottom:7px}.cat small,.meta{color:var(--muted);font-size:12px}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:15px}.card{padding:20px}.card h3{margin:9px 0}.card p{color:var(--muted);font-size:14px;line-height:1.55}.tag{font-size:12px;color:var(--a);font-weight:bold}
.panel{padding:24px;margin-bottom:18px}.form{max-width:700px}.form label{display:block;font-size:13px;font-weight:bold;margin:13px 0 6px}.form input,.form select,.form textarea{width:100%;padding:11px;border:1px solid #ccd5dc;border-radius:8px}.form textarea{min-height:90px}.btn{border:0;border-radius:8px;background:var(--n);color:#fff;padding:11px 16px;font-weight:bold}.btn.light{background:#edf2f5;color:#27343e}.btn.danger{background:var(--danger)}.row{display:flex;gap:10px}.row>*{flex:1}.notice{padding:12px;border-radius:8px;background:#eef3f6;margin:12px 0}.error{background:#fff0f0;color:#8f3030}.ok{background:#edf8f0;color:#24653b}
table{width:100%;border-collapse:collapse}th,td{padding:10px;border-bottom:1px solid var(--line);text-align:left;font-size:13px}th{background:#f7f9fa}#loginHistoryRows td,#loginHistoryRows th{white-space:nowrap} .login-history-table-wrap{width:100%;max-width:100%;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain} .login-history-table-wrap table{min-width:900px;table-layout:auto} .login-history-table-wrap th,.login-history-table-wrap td{white-space:nowrap}.statgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.stat{background:#fff;border:1px solid var(--line);border-radius:12px;padding:20px}.stat b{display:block;font-size:28px;color:var(--n);margin-top:6px}
.login{min-height:calc(100vh - 70px);display:grid;place-items:center;padding:30px}.loginbox{background:#fff;border:1px solid var(--line);border-radius:15px;padding:34px;width:min(440px,100%);box-shadow:0 12px 35px #17344f12}footer{text-align:center;padding:45px;color:#8b959e}
@media(max-width:700px){.hero h1{font-size:36px}.hero{padding:52px 22px}.search{display:block}.search button{width:100%;padding:14px}.row{display:block}.row>*{margin-bottom:8px}.statgrid{grid-template-columns:repeat(2,1fr)}header{padding:0 16px}nav button{margin-left:5px}}


/* Install button participates in header layout; never overlays navigation */
header{display:flex;align-items:center;justify-content:space-between;gap:clamp(8px,1.4vw,18px);padding-right:clamp(18px,5vw,72px)}
header .logo{flex:0 0 auto}
header nav{position:static;flex:1 1 auto;min-width:0}
.install-cta{position:static!important;inset:auto!important;transform:none!important;flex:0 0 auto;width:auto;height:auto;display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid #dce4ea;background:#fff;color:#526879;border-radius:8px;padding:7px 10px;font-size:11px;font-weight:650;line-height:1.2;white-space:nowrap;box-shadow:none}
.install-cta svg{width:14px;height:14px;flex:0 0 auto;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.install-cta span{position:static;width:auto;height:auto;padding:0;margin:0;overflow:visible;clip:auto;white-space:nowrap;border:0;font-size:inherit}
.install-cta:hover{background:#f3f6f8;border-color:#bdcbd5;color:#17344f}
.install-cta:focus-visible{outline:2px solid #b8cbd9;outline-offset:2px}
@media(max-width:900px){header{flex-wrap:wrap;gap:8px;padding:12px 16px}.logo{order:1}.install-cta{order:2;margin-left:auto;padding:6px 8px;font-size:10px}.install-cta svg{width:13px;height:13px}header nav{order:3;flex:1 0 100%;width:100%;justify-content:flex-start;overflow-x:auto;flex-wrap:nowrap;padding-bottom:2px}header nav button{flex:0 0 auto}}
</style></head><body><header><div class="logo">GMC <span>MISSION ARCHIVE</span></div><nav id="nav"></nav><button id="installAppBtn" class="install-cta" type="button" aria-label="GMC 아카이브를 바탕화면에 추가"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14v5h14v-5"/></svg><span>바탕화면 추가</span></button></header><main id="app"></main><footer>GMC Mission Archive · Myanmar Mission Resources</footer>
<script>
let T=localStorage.getItem('gmc_token')||'',ME=null,CATS=[];
const A=async(action,args=[])=>{
  const r=await fetch('/api',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action,args})
  });
  const text=await r.text();
  let data;
  try{data=JSON.parse(text)}catch(e){throw new Error('서버 응답을 읽을 수 없습니다.')}
  if(!r.ok || data.ok===false) throw new Error(data.message||'요청 처리 중 오류가 발생했습니다.');
  return data;
};
const E=x=>String(x??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
function nav(){let x=document.getElementById('nav');if(!ME){x.innerHTML='';return}x.innerHTML=\`<button class="primary" onclick="home()">자료실</button>\${ME.role==='관리자'?'<button onclick="admin()">관리자</button>':''}<button onclick="pw()">비밀번호</button><button onclick="logout()">로그아웃</button>\`}
function home(){nav();app.innerHTML=\`<section class="hero"><div class="hero-inner"><div class="eyebrow">GMC · MYANMAR MISSION</div><h1>Mission Archive</h1><p>미얀마 선교의 기록과 지식을 함께 보존하고 나누는 자료 아카이브입니다.</p><div class="search"><input id="q" placeholder="자료 제목, 내용, 작성자 검색" onkeydown="if(event.key==='Enter')search()"><button onclick="search()">검색</button></div></div></section><div class="container"><div class="title"><h2>검색 결과</h2></div><div class="cards" id="cards"></div><div class="title" style="margin-top:40px"><h2>자료 분야</h2></div><div class="grid" id="cats"></div></div>\`;loadCats();search()}
async function loadCats(){if(!CATS.length)CATS=(await A('categories',[T])).categories;cats.innerHTML=CATS.map(c=>\`<button class="cat" onclick="search('\${E(c)}')"><b>\${E(c)}</b><small>자료 찾아보기 →</small></button>\`).join('')}
async function search(cat=''){try{const r=await A('listMaterials',[T,{q:document.getElementById('q')?.value||'',category:cat}]);cards.innerHTML=r.materials.slice(0,12).map(m=>\`<article class="card" onclick="detail('\${E(m.id)}')"><div class="tag">\${E(m.category)} · \${E(m.fileType)}</div><h3>\${E(m.title)}</h3><p>\${E(m.description).slice(0,130)}</p><div class="meta">\${E(m.author)} · \${E(m.year)} · 조회 \${m.views}</div></article>\`).join('')||'<div class="panel">검색 결과가 없습니다.</div>'}catch(e){cards.innerHTML=\`<div class="notice error">\${E(e.message)}</div>\`}}
async function detail(id){const m=(await A('getMaterial',[T,id])).material;const downloadUrl='/download/'+encodeURIComponent(m.id)+'?token='+encodeURIComponent(T);app.innerHTML=\`<div class="container"><button class="btn light" onclick="home()">← 자료실</button><div class="panel" style="margin-top:18px"><div class="tag">\${E(m.category)}</div><h1>\${E(m.title)}</h1><p>\${E(m.description)}</p><div class="meta">\${E(m.author)} · \${E(m.year)} · \${E(m.language)}</div><div class="row" style="margin-top:22px"><a class="btn" href="\${E(m.viewUrl)}" target="_blank" rel="noopener">Google Drive에서 열람</a><a class="btn light" href="\${E(downloadUrl)}">다운로드</a></div></div></div>\`}
function loginView(){app.innerHTML=\`<div class="login"><div class="loginbox"><div class="eyebrow">GMC MISSION ARCHIVE</div><h1>로그인</h1><p class="meta">회원가입은 없으며 관리자가 발급한 계정으로 로그인합니다.</p><div id="lm"></div><div class="form"><label>아이디</label><input id="un" autocomplete="username"><label>비밀번호</label><input id="pw0" type="password" autocomplete="current-password" onkeydown="if(event.key==='Enter'){event.preventDefault();login();}"><button class="btn" style="width:100%;margin-top:18px" onclick="login()">로그인</button></div></div></div>\`}
async function login(){try{const r=await A('login',[un.value,pw0.value]);if(!r.ok){lm.innerHTML=\`<div class="notice error">\${E(r.message)}</div>\`;return}T=r.token;ME=r.user;localStorage.setItem('gmc_token',T);r.user.firstLogin?pw(true):home()}catch(e){lm.innerHTML=\`<div class="notice error">\${E(e.message)}</div>\`}}
function pw(first=false){app.innerHTML=\`<div class="login"><div class="loginbox"><h1>비밀번호 변경</h1>\${first?'<div class="notice">첫 로그인입니다. 새 비밀번호를 설정해야 합니다.</div>':''}<div id="pm"></div><div class="form"><label>새 비밀번호</label><input id="p1" type="password" placeholder="6자 이상"><label>확인</label><input id="p2" type="password"><button class="btn" style="width:100%;margin-top:18px" onclick="savepw()">변경</button></div></div></div>\`}
async function savepw(){if(p1.value!==p2.value){pm.innerHTML='<div class="notice error">비밀번호가 일치하지 않습니다.</div>';return}try{await A('changePassword',[T,p1.value]);home()}catch(e){pm.innerHTML=\`<div class="notice error">\${E(e.message)}</div>\`}}
function admin(){app.innerHTML=\`<div class="container"><div class="title"><h2>관리자 대시보드</h2></div><div class="statgrid" id="stats"></div><div class="grid" style="margin-top:20px"><button class="cat" onclick="users()"><b>회원 관리</b><small>회원 정보와 권한 관리</small></button><button class="cat" onclick="materialsAdmin()"><b>자료 관리</b><small>등록 자료 관리</small></button><button class="cat" onclick="uploadView()"><b>자료 등록</b><small>새 자료 업로드</small></button><button class="cat" onclick="loginHistory()"><b>최근 로그인 기록</b><small>최근 접속 내역 확인</small></button></div></div>\`;dashboard()}
let LOGIN_HISTORY=[];
function loginHistory(){app.innerHTML=\`<div class="container"><div class="title"><div><div class="eyebrow" style="color:var(--muted);opacity:1">ADMINISTRATION</div><h2 style="margin:6px 0">최근 로그인 기록</h2><div class="meta">최근 로그인 내역 최대 200건</div></div><button class="btn light" onclick="admin()">← 관리자 대시보드</button></div><div class="statgrid" id="loginStats"><div class="stat"><small>기록 수</small><b>—</b></div><div class="stat"><small>접속 계정 수</small><b>—</b></div><div class="stat"><small>최근 접속</small><b style="font-size:16px">불러오는 중</b></div><div class="stat"><small>지부 수</small><b>—</b></div></div><div class="panel" style="margin-top:18px"><div class="row" style="align-items:end;gap:12px"><div><label for="loginSearch" style="display:block;font-size:13px;font-weight:bold;margin:0 0 6px">검색</label><input id="loginSearch" placeholder="이름, 아이디, 지부 검색" oninput="filterLoginHistory()" style="width:100%;padding:11px;border:1px solid #ccd5dc;border-radius:8px"></div><div style="max-width:220px"><label for="loginRole" style="display:block;font-size:13px;font-weight:bold;margin:0 0 6px">권한</label><select id="loginRole" onchange="filterLoginHistory()" style="width:100%;padding:11px;border:1px solid #ccd5dc;border-radius:8px;background:#fff"><option value="">전체 권한</option><option>관리자</option><option>일반회원</option><option>코디네이터</option><option>지역대표</option><option>지부장</option><option>지부원</option></select></div><div style="flex:0 0 auto"><button class="btn light" onclick="loadLoginHistory()">새로고침</button></div></div><div id="loginHistoryMessage" class="meta" style="margin:14px 0 8px">기록을 불러오는 중입니다.</div><div class="login-history-table-wrap" style="border:1px solid var(--line);border-radius:10px"><table style="min-width:900px"><thead><tr><th style="width:54px">순번</th><th>이름</th><th>아이디</th><th>권한</th><th>지부</th><th>로그인 시간</th></tr></thead><tbody id="loginHistoryRows"><tr><td colspan="6">불러오는 중입니다.</td></tr></tbody></table></div></div></div>\`;loadLoginHistory()}
async function loadLoginHistory(){const msg=document.getElementById('loginHistoryMessage');if(msg)msg.textContent='로그인 기록을 불러오는 중입니다.';try{const r=await A('loginHistory',[T]);LOGIN_HISTORY=Array.isArray(r.history)?r.history:[];renderLoginStats();filterLoginHistory()}catch(e){if(msg)msg.textContent='로그인 기록을 불러오지 못했습니다: '+E(e.message);const body=document.getElementById('loginHistoryRows');if(body)body.innerHTML='<tr><td colspan="6">기록을 불러오지 못했습니다.</td></tr>'}}
function renderLoginStats(){const unique=new Set(LOGIN_HISTORY.map(x=>String(x.userId||x.username||''))).size;const branches=new Set(LOGIN_HISTORY.map(x=>String(x.branch||'').trim()).filter(Boolean)).size;const latest=LOGIN_HISTORY.length?E(formatLoginTime(LOGIN_HISTORY[0].loginAt)):'기록 없음';const el=document.getElementById('loginStats');if(el)el.innerHTML=\`<div class="stat"><small>전체 기록</small><b>\${LOGIN_HISTORY.length}</b></div><div class="stat"><small>접속 계정 수</small><b>\${unique}</b></div><div class="stat"><small>최근 접속</small><b style="font-size:15px;line-height:1.5">\${latest}</b></div><div class="stat"><small>접속 지부 수</small><b>\${branches}</b></div>\`}
function formatLoginTime(value){const raw=String(value||'').trim();if(!raw)return '-';const m=raw.match(/^(\\d{4})[-/.](\\d{1,2})[-/.](\\d{1,2})[ T](\\d{1,2}):(\\d{2})(?::(\\d{2}))?/);if(m)return m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0')+' '+m[4].padStart(2,'0')+':'+m[5]+(m[6]?':'+m[6]:'');return raw}
function filterLoginHistory(){const q=(document.getElementById('loginSearch')?.value||'').trim().toLowerCase();const role=document.getElementById('loginRole')?.value||'';const list=LOGIN_HISTORY.filter(x=>(!role||String(x.role||'')===role)&&(!q||[x.name,x.username,x.branch,x.role].some(v=>String(v||'').toLowerCase().includes(q))));const body=document.getElementById('loginHistoryRows'),msg=document.getElementById('loginHistoryMessage');if(!body)return;if(!list.length){body.innerHTML='<tr><td colspan="6" style="text-align:center;padding:30px;color:var(--muted)">조건에 맞는 로그인 기록이 없습니다.</td></tr>'}else{body.innerHTML=list.map((x,i)=>\`<tr><td style="color:var(--muted)">\${i+1}</td><td style="font-weight:700;white-space:nowrap">\${E(x.name||'-')}</td><td>\${E(x.username||'-')}</td><td><span style="display:inline-block;padding:4px 8px;border-radius:20px;background:#edf2f5;color:#29445b;white-space:nowrap">\${E(x.role||'-')}</span></td><td>\${E(x.branch||'-')}</td><td style="white-space:nowrap;font-variant-numeric:tabular-nums">\${E(formatLoginTime(x.loginAt))}</td></tr>\`).join('')}if(msg)msg.textContent='전체 '+LOGIN_HISTORY.length+'건 중 '+list.length+'건 표시 · 최근 기록부터 표시'}

async function dashboard(){const s=(await A('dashboard',[T])).stats;stats.innerHTML=[['전체 회원',s.users],['활성 회원',s.activeUsers],['공개 자료',s.materials],['자료 조회',s.views]].map(x=>\`<div class="stat"><small>\${x[0]}</small><b>\${x[1]}</b></div>\`).join('')}
function users(){app.innerHTML=\`<div class="container"><div class="title"><h2>회원 관리</h2><button class="btn light" onclick="admin()">← 관리자</button></div><div class="panel form"><h3>회원 등록</h3><div class="row"><div><label>이름</label><input id="a1"></div><div><label>아이디</label><input id="a2"></div></div><div class="row"><div><label>이메일</label><input id="a3"></div><div><label>소속 지부</label><input id="a4"></div></div><label>권한</label><select id="a5"><option>코디네이터</option><option>지역대표</option><option>지부장</option><option>지부원</option></select><label>초기 비밀번호</label><input id="a6" type="password"><button class="btn" style="margin-top:16px" onclick="addUser()">등록</button><div id="um"></div></div><div class="panel"><div id="ul"></div></div></div>\`;loadUsers()}
async function loadUsers(){const r=await A('listUsers',[T]);ul.innerHTML=\`<table><tr><th>이름</th><th>아이디</th><th>권한</th><th>지부</th><th>상태</th><th>작업</th></tr>\${r.users.map(u=>\`<tr><td>\${E(u.name)}</td><td>\${E(u.username)}</td><td>\${E(u.role)}</td><td>\${E(u.branch)}</td><td>\${E(u.status)}</td><td><button class="btn light" onclick="editUser('\${E(u.id)}')">수정</button> <button class="btn light" onclick="resetpw('\${E(u.id)}')">초기화</button></td></tr>\`).join('')}</table>\`}
async function addUser(){try{await A('createUser',[T,{name:a1.value,username:a2.value,email:a3.value,branch:a4.value,role:a5.value,initialPassword:a6.value}]);um.innerHTML='<div class="notice ok">등록되었습니다.</div>';loadUsers()}catch(e){um.innerHTML=\`<div class="notice error">\${E(e.message)}</div>\`}}
async function editUser(id){const r=await A('listUsers',[T]),u=r.users.find(x=>x.id===id);app.innerHTML=\`<div class="container"><div class="panel form"><h2>회원 수정</h2><label>이름</label><input id="e1" value="\${E(u.name)}"><label>아이디</label><input id="e2" value="\${E(u.username)}"><label>이메일</label><input id="e3" value="\${E(u.email)}"><label>소속 지부</label><input id="e4" value="\${E(u.branch)}"><label>권한</label><select id="e5">\${['코디네이터','지역대표','지부장','지부원'].map(x=>\`<option \${x===u.role?'selected':''}>\${x}</option>\`).join('')}</select><label>상태</label><select id="e6"><option \${u.status==='활성'?'selected':''}>활성</option><option \${u.status==='비활성'?'selected':''}>비활성</option></select><button class="btn" style="margin-top:16px" onclick="saveUser('\${E(id)}')">저장</button></div></div>\`}
async function saveUser(id){try{await A('updateUser',[T,{id:id,name:e1.value,username:e2.value,email:e3.value,branch:e4.value,role:e5.value,status:e6.value}]);users()}catch(e){alert(e.message)}}
async function resetpw(id){const p=prompt('새 초기 비밀번호를 입력하세요. (6자 이상)');if(!p)return;try{await A('resetUserPassword',[T,id,p]);alert('비밀번호가 초기화되었습니다. 다음 로그인 시 변경이 필요합니다.')}catch(e){alert(e.message)}}
async function materialsAdmin(){const r=await A('adminMaterials',[T]);app.innerHTML=\`<div class="container"><div class="title"><h2>자료 관리</h2><button class="btn light" onclick="admin()">← 관리자</button></div><div class="panel"><table><tr><th>제목</th><th>분야</th><th>작성자</th><th>상태</th><th>조회</th><th>작업</th></tr>\${r.materials.map(m=>\`<tr><td>\${E(m.title)}</td><td>\${E(m.category)}</td><td>\${E(m.author)}</td><td>\${E(m.status)}</td><td>\${m.views}</td><td><button class="btn light" onclick="editMaterial('\${E(m.id)}')">수정</button>\${['관리자','코디네이터'].includes(ME.role)?\` <button class="btn danger" onclick="delMaterial('\${E(m.id)}')">삭제</button>\`:''}</td></tr>\`).join('')}</table></div></div>\`}
async function editMaterial(id){const r=await A('adminMaterials',[T]),m=r.materials.find(x=>x.id===id);app.innerHTML=\`<div class="container"><div class="panel form"><h2>자료 수정</h2><label>제목</label><input id="x1" value="\${E(m.title)}"><label>설명</label><textarea id="x2"></textarea><label>카테고리</label><select id="x3">\${CATS.map(c=>\`<option \${c===m.category?'selected':''}>\${E(c)}</option>\`).join('')}</select><label>작성자</label><input id="x4" value="\${E(m.author)}"><label>연도</label><input id="x5" value="\${E(m.year)}"><label>자료형식</label><input id="x6" value="\${E(m.fileType)}"><label>상태</label><select id="x7"><option \${m.status==='공개'?'selected':''}>공개</option><option>비공개</option></select><button class="btn" style="margin-top:16px" onclick="saveMaterial('\${E(id)}')">저장</button></div></div>\`}
async function saveMaterial(id){try{await A('updateMaterial',[T,id,{title:x1.value,description:x2.value,category:x3.value,language:'한국어',author:x4.value,year:x5.value,fileType:x6.value,status:x7.value}]);materialsAdmin()}catch(e){alert(e.message)}}
async function delMaterial(id){if(!confirm('자료를 삭제 처리할까요? Google Drive 파일도 휴지통으로 이동합니다.'))return;try{await A('deleteMaterial',[T,id]);materialsAdmin()}catch(e){alert(e.message)}}
function uploadView(){app.innerHTML=\`<div class="container"><div class="panel form"><h2>자료 등록</h2><label>제목</label><input id="t1"><label>설명</label><textarea id="t2"></textarea><label>카테고리</label><select id="t3">\${CATS.map(c=>\`<option>\${E(c)}</option>\`).join('')}</select><div class="row"><div><label>언어</label><input id="t4" value="한국어"></div><div><label>작성자</label><input id="t5"></div></div><div class="row"><div><label>연도</label><input id="t6" value="\${new Date().getFullYear()}"></div><div><label>자료형식</label><input id="t7" placeholder="PDF / PPT / DOC / 사진 / 영상"></div></div><label>파일 (최대 \${45}MB)</label><input id="t8" type="file"><button class="btn" style="margin-top:16px" onclick="upload()">Google Drive에 저장하고 등록</button><div id="upm"></div></div></div>\`}
function b64(f){return new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(f)})}
async function upload(){const f=document.getElementById('t8')?.files?.[0],button=document.querySelector('.form button[onclick="upload()"]');if(!f){upm.innerHTML='<div class="notice error">파일을 선택하세요.</div>';return}if(button)button.disabled=true;upm.innerHTML='<div class="notice">업로드 중...</div>';try{document.activeElement?.blur();await new Promise(resolve=>setTimeout(resolve,80));const data={title:document.getElementById('t1').value,description:document.getElementById('t2').value,category:document.getElementById('t3').value,language:document.getElementById('t4').value,author:document.getElementById('t5').value,year:document.getElementById('t6').value,fileType:document.getElementById('t7').value||f.type,fileName:f.name,mimeType:f.type,base64:await b64(f)};await A('uploadMaterial',[T,data]);upm.innerHTML='<div class="notice ok">등록되었습니다.</div>'}catch(e){upm.innerHTML=\`<div class="notice error">\${E(e.message)}</div>\`}finally{if(button)button.disabled=false}}
async function logout(){await A('logout',[T]);T='';ME=null;localStorage.removeItem('gmc_token');loginView()}
async function init(){if(T){try{let r=await A('me',[T]);if(r.ok){ME=r.user;nav();return ME.firstLogin?pw(true):home()}}catch(e){}}loginView()}init();
let gmcInstallPrompt=null;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();gmcInstallPrompt=e;});
window.addEventListener('appinstalled',function(){gmcInstallPrompt=null;alert('GMC 아카이브가 기기에 추가되었습니다.');});
document.getElementById('installAppBtn')?.addEventListener('click',async function(){
if(gmcInstallPrompt){gmcInstallPrompt.prompt();try{await gmcInstallPrompt.userChoice;}catch(e){}gmcInstallPrompt=null;return;}
const ua=navigator.userAgent||'';const ios=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
if(ios){alert('아이폰/아이패드에서는 Safari로 이 사이트를 연 뒤 공유 버튼을 누르고 “홈 화면에 추가”를 선택하세요.');}
else{alert('브라우저 메뉴에서 “앱 설치” 또는 “홈 화면에 추가”를 선택하세요. Chrome에서는 주소창 오른쪽의 설치 아이콘이나 ⋮ 메뉴를 확인하세요. 설치 메뉴가 보이지 않으면 브라우저가 이 기능을 지원하지 않거나 설치 조건을 충족하지 않은 상태일 수 있습니다.');}
});
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));}
</script></body></html>`;

let CFG = null;
function config(env){
  return {
    SHEET_ID: env.GMC_SHEET_ID || '',
    OPS_SHEET_ID: env.GMC_OPS_SHEET_ID || '11gc83rRet_nPPix_ol3pbH3qH3a2QAAbAu8C1GZGYlE',
    ROOT_FOLDER_ID: env.GMC_ROOT_FOLDER_ID || '',
    BACKUP_FOLDER_ID: env.GMC_BACKUP_FOLDER_ID || '',
    SA_EMAIL: env.GMC_SA_EMAIL || '',
    SA_PRIVATE_KEY: env.GMC_SA_PRIVATE_KEY || '',
    SESSION_SECRET: env.GMC_SESSION_SECRET || '',
    GOOGLE_CLIENT_ID: env.GMC_GOOGLE_CLIENT_ID || '',
    GOOGLE_CLIENT_SECRET: env.GMC_GOOGLE_CLIENT_SECRET || '',
    DRIVE_REFRESH_TOKEN: env.GMC_DRIVE_REFRESH_TOKEN || '',
    SUPABASE_URL: env.GMC_SUPABASE_URL || '',
    SUPABASE_SECRET_KEY: env.GMC_SUPABASE_SECRET_KEY || ''
  };
}

const ROLES = ['관리자','일반회원'];
const MANAGE_ROLES = ['관리자'];
const CATEGORIES = ['미얀마 이해','선교','교회개척','신학교·지도자','교육','어린이·청소년','NGO·개발','문화·사회','GMC 자료','사진·영상','기타'];
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024 * 1024 * 1024; // Google Drive single-file maximum (5 TB)
const SESSION_TTL = 6 * 60 * 60;

let accessTokenCache = {token:'', exp:0};

function jsonResponse(data, status=200){
  return new Response(JSON.stringify(data), {status, headers:{'content-type':'application/json; charset=UTF-8','cache-control':'no-store','access-control-allow-origin':'https://gmc-mission-archive-mm.netlify.app','access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'Content-Type'}});
}
function b64u(bytes){
  let s='';
  for(const b of bytes) s+=String.fromCharCode(b);
  return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function b64uText(s){return b64u(new TextEncoder().encode(s));}
function fromB64u(s){
  s=s.replace(/-/g,'+').replace(/_/g,'/');
  while(s.length%4)s+='=';
  const bin=atob(s); const out=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);
  return out;
}
function pemToDer(pem){
  let s=String(pem||'').trim();
  // Cloudflare Secret may contain the JSON key's literal \n sequences rather than real line breaks.
  s=s.replace(/\\n/g,'\n').replace(/\r\n/g,'\n').replace(/\r/g,'\n');
  s=s.replace(/^\"|\"$/g,'').trim();
  const begin='-----BEGIN PRIVATE KEY-----';
  const end='-----END PRIVATE KEY-----';
  const bi=s.indexOf(begin), ei=s.indexOf(end);
  if(bi>=0 && ei>bi) s=s.slice(bi+begin.length,ei);
  s=s.replace(/\s/g,'');
  if(!/^[A-Za-z0-9+/]*={0,2}$/.test(s) || s.length%4!==0) throw new Error('GMC_SA_PRIVATE_KEY 형식이 올바르지 않습니다. JSON 파일의 private_key 전체 값을 그대로 Secret에 넣었는지 확인하세요.');
  try{
    const bin=atob(s); const out=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);
    return out;
  }catch(e){throw new Error('GMC_SA_PRIVATE_KEY를 읽을 수 없습니다. private_key 값을 다시 확인하세요.');}
}
async function importPrivateKey(){
  return crypto.subtle.importKey('pkcs8',pemToDer(CFG.SA_PRIVATE_KEY),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign']);
}
async function getGoogleAccessToken(){
  const now=Math.floor(Date.now()/1000);
  if(accessTokenCache.token && accessTokenCache.exp>now+60)return accessTokenCache.token;
  const header=b64uText(JSON.stringify({alg:'RS256',typ:'JWT'}));
  const claim=b64uText(JSON.stringify({iss:CFG.SA_EMAIL,scope:'https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive',aud:'https://oauth2.googleapis.com/token',iat:now,exp:now+3600}));
  const input=header+'.'+claim;
  const key=await importPrivateKey();
  const sig=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key,new TextEncoder().encode(input));
  const assertion=input+'.'+b64u(new Uint8Array(sig));
  const r=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion})});
  const d=await r.json();
  if(!r.ok)throw new Error('Google 인증 토큰 발급 실패: '+(d.error_description||d.error||'unknown'));
  accessTokenCache={token:d.access_token,exp:now+Number(d.expires_in||3600)};
  return d.access_token;
}
function oauthRedirectUri(request){return 'https://gmc-mission-archive.tyzm.workers.dev/oauth/callback';}
function parseCookies(request){const h=request.headers.get('Cookie')||'';const out={};for(const part of h.split(';')){const i=part.indexOf('=');if(i>0)out[part.slice(0,i).trim()]=decodeURIComponent(part.slice(i+1).trim());}return out;}
function escHtml(x){return String(x??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));}
function htmlResponse(body,status=200,extra={}){return new Response('<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GMC Google 연결</title><style>body{font-family:Arial,"Noto Sans KR",sans-serif;background:#f5f7f9;color:#1d2a35;padding:32px;line-height:1.6}.box{max-width:720px;margin:40px auto;background:#fff;border:1px solid #e1e7ec;border-radius:14px;padding:28px}code{word-break:break-all;background:#f2f4f6;padding:2px 5px;border-radius:4px}.ok{color:#24653b}.err{color:#8f3030}</style><div class="box">'+body+'</div></html>',{status,headers:{'content-type':'text/html; charset=UTF-8','cache-control':'no-store',...extra}});}
function oauthStart(request){
  try{
    if(!CFG.GOOGLE_CLIENT_ID)return htmlResponse('<h2>Google OAuth 설정 필요</h2><p>먼저 Cloudflare에 <code>GMC_GOOGLE_CLIENT_ID</code>를 설정하세요.</p>',500);
    const state=randomHex(16);
    const redirect='https://gmc-mission-archive.tyzm.workers.dev/oauth/callback';
    const u=new URL('https://accounts.google.com/o/oauth2/v2/auth');
    u.searchParams.set('client_id',String(CFG.GOOGLE_CLIENT_ID).trim());
    u.searchParams.set('redirect_uri',redirect);
    u.searchParams.set('response_type','code');
    u.searchParams.set('scope','https://www.googleapis.com/auth/drive');
    u.searchParams.set('access_type','offline');
    u.searchParams.set('prompt','consent');
    u.searchParams.set('state',state);
    return new Response(null,{status:302,headers:{'Location':u.href,'Set-Cookie':`gmc_oauth_state=${state}; Max-Age=600; Path=/oauth; HttpOnly; Secure; SameSite=Lax`,'Cache-Control':'no-store'}});
  }catch(e){
    return htmlResponse('<h2 class="err">OAuth 시작 오류</h2><pre>'+escHtml(String(e&&e.stack||e))+'</pre>',500);
  }
}
async function oauthCallback(request){
  if(!CFG.GOOGLE_CLIENT_ID||!CFG.GOOGLE_CLIENT_SECRET)return htmlResponse('<h2>Google OAuth 설정 필요</h2><p>Cloudflare에 <code>GMC_GOOGLE_CLIENT_ID</code>와 <code>GMC_GOOGLE_CLIENT_SECRET</code>를 설정하세요.</p>',500);
  const url=new URL(request.url),code=url.searchParams.get('code')||'',state=url.searchParams.get('state')||'',cookie=parseCookies(request).gmc_oauth_state||'';
  if(!state||!cookie||state!==cookie)return htmlResponse('<h2 class="err">인증 상태가 일치하지 않습니다.</h2><p>처음부터 다시 시작하세요.</p>',400);
  if(!code)return htmlResponse('<h2 class="err">Google 인증이 취소되었거나 실패했습니다.</h2>',400);
  const body=new URLSearchParams({code,client_id:CFG.GOOGLE_CLIENT_ID,client_secret:CFG.GOOGLE_CLIENT_SECRET,redirect_uri:oauthRedirectUri(request),grant_type:'authorization_code'});
  const r=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body});
  const d=await r.json();
  if(!r.ok)return htmlResponse('<h2 class="err">토큰 발급 실패</h2><pre>'+escHtml(String(d.error_description||d.error||'unknown'))+'</pre>',400);
  if(!d.refresh_token)return htmlResponse('<h2 class="err">Refresh Token을 받지 못했습니다.</h2><p>Google 인증 화면에서 동의를 다시 진행해 주세요.</p>',400);
  return htmlResponse('<h2 class="ok">Google Drive 연결 성공</h2><p>아래 Refresh Token을 복사해서 Cloudflare Worker의 <code>GMC_DRIVE_REFRESH_TOKEN</code> Secret에 저장하세요.</p><p><code>'+escHtml(d.refresh_token)+'</code></p><p>이 토큰은 공개해서는 안 됩니다. 이 화면을 다른 사람에게 공유하지 마세요.</p>');
}
async function getDriveAccessToken(){
  if(!CFG.GOOGLE_CLIENT_ID||!CFG.GOOGLE_CLIENT_SECRET||!CFG.DRIVE_REFRESH_TOKEN)throw new Error('Google Drive OAuth 설정이 필요합니다.');
  const body=new URLSearchParams({client_id:CFG.GOOGLE_CLIENT_ID,client_secret:CFG.GOOGLE_CLIENT_SECRET,refresh_token:CFG.DRIVE_REFRESH_TOKEN,grant_type:'refresh_token'});
  const r=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body});
  const d=await r.json();if(!r.ok)throw new Error('Google Drive OAuth 토큰 갱신 실패: '+(d.error_description||d.error||'unknown'));return d.access_token;
}
async function driveJson(url,opts={}){const token=await getDriveAccessToken();const headers=new Headers(opts.headers||{});headers.set('Authorization','Bearer '+token);const r=await fetch(url,{...opts,headers});const text=await r.text();let d=null;try{d=JSON.parse(text)}catch(_){}if(!r.ok)throw new Error((d&&d.error&&d.error.message)||('Google Drive API 오류 HTTP '+r.status));return d;}
async function googleFetch(url,opts={}){
  const token=await getGoogleAccessToken();
  const headers=new Headers(opts.headers||{}); headers.set('Authorization','Bearer '+token);
  const r=await fetch(url,{...opts,headers});
  if(r.status===401){accessTokenCache={token:'',exp:0};const t=await getGoogleAccessToken();headers.set('Authorization','Bearer '+t);return fetch(url,{...opts,headers});}
  return r;
}
async function googleJson(url,opts={}){
  const method=String(opts.method||'GET').toUpperCase();
  const retryable=method==='GET';
  const maxAttempts=retryable?4:1;
  for(let attempt=0;attempt<maxAttempts;attempt++){
    const r=await googleFetch(url,opts);
    const text=await r.text();
    let d=null;try{d=JSON.parse(text)}catch(_){}
    if(r.ok)return d;
    const message=(d&&d.error&&d.error.message)||('Google API 오류 HTTP '+r.status);
    const transient=[429,500,502,503,504].includes(r.status);
    if(retryable&&transient&&attempt<maxAttempts-1){
      const retryAfter=Number(r.headers.get('retry-after')||0)*1000;
      const backoff=Math.min(8000,1000*Math.pow(2,attempt));
      const delay=Math.max(retryAfter,backoff)+Math.floor(Math.random()*250);
      await new Promise(resolve=>setTimeout(resolve,delay));
      continue;
    }
    const error=new Error(message);error.status=r.status;throw error;
  }
  throw new Error('Google API 요청을 완료하지 못했습니다.');
}
function sheetUrl(range){return 'https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.SHEET_ID)+'/values/'+encodeURIComponent(range);}
// Short-lived per-isolate cache + in-flight request deduplication for Sheets reads.
const SHEET_READ_CACHE=new Map();
const SHEET_READ_PENDING=new Map();
const SHEET_READ_TTL_MS=15000;
function cloneSheetValues(values){return (values||[]).map(row=>Array.isArray(row)?row.slice():row);}
function invalidateSheetReadCache(){SHEET_READ_CACHE.clear();}
async function sheetGet(range){
  const now=Date.now(),cached=SHEET_READ_CACHE.get(range);
  if(cached&&cached.expiresAt>now)return cloneSheetValues(cached.values);
  if(SHEET_READ_PENDING.has(range))return cloneSheetValues(await SHEET_READ_PENDING.get(range));
  const task=(async()=>{
    try{
      const values=(await googleJson(sheetUrl(range)+'?valueRenderOption=FORMATTED_VALUE')).values||[];
      SHEET_READ_CACHE.set(range,{values,expiresAt:Date.now()+SHEET_READ_TTL_MS});
      return values;
    }catch(e){
      if(cached&&Date.now()-cached.expiresAt<=60000)return cached.values;
      throw e;
    }finally{
      SHEET_READ_PENDING.delete(range);
    }
  })();
  SHEET_READ_PENDING.set(range,task);
  return cloneSheetValues(await task);
}
async function sheetAppend(sheet,values){
  const result=await googleJson(sheetUrl(sheet+'!A:Z')+':append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({values:[values]})});
  invalidateSheetReadCache();invalidateOpsReadCache();return result;
}
async function sheetAppendRaw(sheet,values){
  const result=await googleJson(sheetUrl(sheet+'!A:Z')+':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({values:[values]})});
  invalidateSheetReadCache();invalidateOpsReadCache();return result;
}
async function sheetUpdate(range,values){const result=await googleJson(sheetUrl(range)+'?valueInputOption=USER_ENTERED',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({range,majorDimension:'ROWS',values})});invalidateSheetReadCache();invalidateOpsReadCache();return result;}

const OPS_TAB_NAMES = ['회원명단','MK 명단','지부현황','지역선교부 코디','행사관리','사무실 예약','업무관리','운영위원회','사무실 비품대장','결제 요청서'];
function opsQuoteSheet(name){return "'"+String(name).replace(/'/g,"''")+"'";}
function opsRange(name,start='A1',end='AZ'){return opsQuoteSheet(name)+'!'+start+':'+end;}
function opsUrl(range){return 'https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.OPS_SHEET_ID)+'/values/'+encodeURIComponent(range);}
function opsValidateTab(name){
  const tab=String(name||'');
  if(!OPS_TAB_NAMES.includes(tab))throw new Error('허용되지 않은 운영 탭입니다.');
  return tab;
}
// 운영 시트 읽기 캐시: Worker 인스턴스별 30초 TTL + 동시 요청 병합
const OPS_READ_CACHE=new Map(),OPS_READ_PENDING=new Map(),OPS_META_CACHE={value:null,expiresAt:0};
const OPS_READ_TTL_MS=30000;
const SUPABASE_TASK_HEADERS=['등록일','업무','담당','기한','상태','우선순위','메모','회의록'];
function supabaseTasksConfigured(){return Boolean(CFG?.SUPABASE_URL&&CFG?.SUPABASE_SECRET_KEY);}
async function supabaseJson(path,opts={}){
  if(!supabaseTasksConfigured())throw new Error('GMC Supabase 연결이 설정되지 않았습니다.');
  const base=String(CFG.SUPABASE_URL).replace(/\/+$/,''),headers=new Headers(opts.headers||{});
  headers.set('apikey',CFG.SUPABASE_SECRET_KEY);
  if(String(CFG.SUPABASE_SECRET_KEY).startsWith('eyJ'))headers.set('Authorization','Bearer '+CFG.SUPABASE_SECRET_KEY);
  else headers.delete('Authorization');
  if(opts.body&&!headers.has('content-type'))headers.set('content-type','application/json');
  const response=await fetch(base+'/rest/v1/'+path,{...opts,headers});
  const text=await response.text();let data=null;
  try{data=text?JSON.parse(text):null}catch(_){data=text;}
  if(!response.ok)throw new Error((data&&data.message)||('Supabase 요청 실패 HTTP '+response.status));
  return data;
}
async function supabaseTaskRecords(){
  return await supabaseJson('gmc_tasks?select=id,registered_at_text,title,assignee,due_date_text,status,priority,notes,minutes_link&order=id.asc');
}
async function supabaseTaskRows(){
  const records=await supabaseTaskRecords();
  return [SUPABASE_TASK_HEADERS,...records.map(r=>[r.registered_at_text||'',r.title||'',r.assignee||'',r.due_date_text||'',r.status||'',r.priority||'',r.notes||'',r.minutes_link||''])];
}
function supabaseTaskPayload(values){
  return {registered_at_text:safe(values[0]),title:safe(values[1]),assignee:safe(values[2]),due_date_text:safe(values[3]),status:safe(values[4]),priority:safe(values[5]),notes:safe(values[6]),minutes_link:safe(values[7]),updated_at:new Date().toISOString()};
}
async function supabaseTaskAtRow(rowNumber){
  const records=await supabaseTaskRecords(),record=records[rowNumber-2];
  if(!record)throw new Error('수정할 업무를 찾지 못했습니다. 새로고침 후 다시 시도해 주세요.');
  return record;
}
async function supabaseTaskCreate(values){
  const payload={...supabaseTaskPayload(values),source_row_key:'supabase:업무관리:'+crypto.randomUUID()};
  if(!payload.title)throw new Error('업무명을 입력해 주세요.');
  await supabaseJson('gmc_tasks',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify(payload)});
  invalidateOpsReadCache();
}
async function supabaseTaskUpdate(rowNumber,values){
  const record=await supabaseTaskAtRow(rowNumber),payload=supabaseTaskPayload(values);
  if(!payload.title)throw new Error('업무명을 입력해 주세요.');
  await supabaseJson('gmc_tasks?id=eq.'+encodeURIComponent(record.id),{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify(payload)});
  invalidateOpsReadCache();
}
async function supabaseTaskDelete(rowNumber){
  const record=await supabaseTaskAtRow(rowNumber);
  await supabaseJson('gmc_tasks?id=eq.'+encodeURIComponent(record.id),{method:'DELETE',headers:{Prefer:'return=minimal'}});
  invalidateOpsReadCache();
}
function cloneSheetRows(rows){return (rows||[]).map(r=>Array.isArray(r)?r.slice():r);}
function invalidateOpsReadCache(){OPS_READ_CACHE.clear();OPS_READ_PENDING.clear();OPS_META_CACHE.expiresAt=0;}
async function opsGet(name){
  if(!CFG.OPS_SHEET_ID)throw new Error('운영 스프레드시트 ID가 설정되지 않았습니다.');
  name=opsValidateTab(name);
  if(name==='업무관리'&&supabaseTasksConfigured())return await supabaseTaskRows();
  const key=name,now=Date.now(),cached=OPS_READ_CACHE.get(key);
  if(cached&&cached.expiresAt>now)return cloneSheetRows(cached.values);
  if(OPS_READ_PENDING.has(key))return cloneSheetRows(await OPS_READ_PENDING.get(key));
  const task=(async()=>{try{const range=opsRange(name,'A1','AZ'),data=await googleJson(opsUrl(range)+'?valueRenderOption=FORMATTED_VALUE'),values=data.values||[];OPS_READ_CACHE.set(key,{values,expiresAt:Date.now()+OPS_READ_TTL_MS});return values;}catch(e){if(cached&&Date.now()-cached.expiresAt<120000)return cached.values;throw e;}finally{OPS_READ_PENDING.delete(key);}})();
  OPS_READ_PENDING.set(key,task);return cloneSheetRows(await task);
}
async function opsGetMany(names){
  const unique=[...new Set(names.map(opsValidateTab))],out={},missing=[];
  for(const name of unique){const c=OPS_READ_CACHE.get(name);if(c&&c.expiresAt>Date.now())out[name]=cloneSheetRows(c.values);else missing.push(name);}
  const pending=missing.filter(n=>OPS_READ_PENDING.has(n)),fresh=missing.filter(n=>!OPS_READ_PENDING.has(n));
  for(const n of pending)out[n]=cloneSheetRows(await OPS_READ_PENDING.get(n));
  if(fresh.length){
    const ranges=fresh.map(n=>opsRange(n,'A1','AZ'));
    const url='https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.OPS_SHEET_ID)+'/values:batchGet?valueRenderOption=FORMATTED_VALUE&majorDimension=ROWS&'+ranges.map(x=>'ranges='+encodeURIComponent(x)).join('&');
    const data=await googleJson(url),byRange=new Map((data.valueRanges||[]).map(v=>[decodeURIComponent(v.range||''),v.values||[]]));
    fresh.forEach((n,i)=>{const values=(data.valueRanges||[])[i]?.values||[];OPS_READ_CACHE.set(n,{values,expiresAt:Date.now()+OPS_READ_TTL_MS});out[n]=cloneSheetRows(values);});
  }
  if(unique.includes('업무관리')&&supabaseTasksConfigured())out['업무관리']=await supabaseTaskRows();
  return out;
}
async function opsMeta(){
  if(!CFG.OPS_SHEET_ID)throw new Error('운영 스프레드시트 ID가 설정되지 않았습니다.');
  if(OPS_META_CACHE.value&&OPS_META_CACHE.expiresAt>Date.now())return OPS_META_CACHE.value;
  const value=await googleJson('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.OPS_SHEET_ID)+'?fields=sheets.properties(title,sheetId,hidden,gridProperties(rowCount,columnCount))');
  OPS_META_CACHE.value=value;OPS_META_CACHE.expiresAt=Date.now()+60000;return value;
}
function opsLastColumn(count){
  let n=Math.max(1,Number(count)||1),out='';
  while(n>0){const r=(n-1)%26;out=String.fromCharCode(65+r)+out;n=Math.floor((n-1)/26);}
  return out;
}
function opsHasValues(row){return Array.isArray(row)&&row.some(v=>String(v??'').trim()!=='');}
function opsPermissionError(error){
  const message=String(error?.message||error||'');
  if(/403|permission|insufficient|not authorized|forbidden/i.test(message)){
    return new Error('운영 스프레드시트 편집 권한이 없습니다. Google Sheets 공유 설정에서 다음 계정을 편집자로 추가해 주세요: '+CFG.SA_EMAIL+' / 원인: '+message);
  }
  return error instanceof Error?error:new Error(message);
}
async function opsAppend(name,values){
  const range=opsRange(name,'A','AZ');
  const url=opsUrl(range)+':append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS';
  try{
    const result=await googleJson(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({majorDimension:'ROWS',values:[values.map(v=>safe(v))]})});
    invalidateSheetReadCache();invalidateOpsReadCache();
    return result;
  }catch(e){throw opsPermissionError(e);}
}
async function opsUpdateRow(name,rowNumber,values,headerCount){
  const last=opsLastColumn(headerCount);
  const range=opsQuoteSheet(name)+'!A'+rowNumber+':'+last+rowNumber;
  const payload=values.slice(0,headerCount).map(v=>safe(v));
  while(payload.length<headerCount)payload.push('');
  try{
    const result=await googleJson(opsUrl(range)+'?valueInputOption=USER_ENTERED',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({range,majorDimension:'ROWS',values:[payload]})});
    invalidateSheetReadCache();invalidateOpsReadCache();
    return result;
  }catch(e){throw opsPermissionError(e);}
}
async function opsClearRow(name,rowNumber){
  const range=opsQuoteSheet(name)+'!A'+rowNumber+':AZ'+rowNumber;
  try{
    const result=await googleJson(opsUrl(range)+':clear',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({})});
    invalidateSheetReadCache();invalidateOpsReadCache();
    return result;
  }catch(e){throw opsPermissionError(e);}
}

function normalizeRole(v){return String(v||'')==='관리자'?'관리자':'일반회원';}
function rowObj(r,row){return {id:String(r[0]||''),name:String(r[1]||''),username:String(r[2]||''),email:String(r[3]||''),phone:String(r[4]||''),branch:String(r[5]||''),role:normalizeRole(r[6]),hash:String(r[7]||''),salt:String(r[8]||''),firstLogin:String(r[9]).toLowerCase()==='true',status:String(r[10]||''),created:String(r[11]||''),lastLogin:String(r[12]||''),row};}
async function ensureFavoritesSheet(){
  const d=await googleJson('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.SHEET_ID)+'?fields=sheets.properties.title');
  const exists=(d.sheets||[]).some(s=>s.properties?.title==='즐겨찾기');
  if(exists)return;
  await googleJson('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.SHEET_ID)+':batchUpdate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({requests:[{addSheet:{properties:{title:'즐겨찾기'}}}]})});
  await sheetAppend('즐겨찾기',['ID','자료ID','사용자ID','등록일']);
}
async function favoritesRows(){await ensureFavoritesSheet();return await sheetGet('즐겨찾기!A:D');}

async function ensureCommentsSheet(){
  const d=await googleJson('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.SHEET_ID)+'?fields=sheets.properties.title');
  const exists=(d.sheets||[]).some(s=>s.properties?.title==='댓글');
  if(exists)return;
  await googleJson('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.SHEET_ID)+':batchUpdate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({requests:[{addSheet:{properties:{title:'댓글'}}}]})});
  await sheetAppend('댓글',['ID','자료ID','작성자ID','작성자','댓글','작성일','수정일']);
}
async function commentsRows(){await ensureCommentsSheet();return await sheetGet('댓글!A:G');}
let RECENT_VIEWS_READY=false;
async function ensureRecentViewsSheet(){
  if(RECENT_VIEWS_READY)return;
  const d=await googleJson('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.SHEET_ID)+'?fields=sheets.properties.title');
  const exists=(d.sheets||[]).some(s=>s.properties?.title==='최근본자료');
  if(!exists){
    await googleJson('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.SHEET_ID)+':batchUpdate',{
      method:'POST',
      headers:{'content-type':'application/json'},
      body:JSON.stringify({requests:[{addSheet:{properties:{title:'최근본자료'}}}]})
    });
    await sheetAppend('최근본자료',['ID','사용자ID','자료ID','본시간']);
  }
  RECENT_VIEWS_READY=true;
}
async function recentViewsRows(){await ensureRecentViewsSheet();return await sheetGet('최근본자료!A:D');}

async function ensureLoginHistorySheet(){
  const d=await googleJson('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.SHEET_ID)+'?fields=sheets.properties.title');
  const exists=(d.sheets||[]).some(s=>s.properties?.title==='로그인이력');
  if(exists)return;
  await googleJson('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.SHEET_ID)+':batchUpdate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({requests:[{addSheet:{properties:{title:'로그인이력'}}}]})});
  await sheetAppend('로그인이력',['ID','사용자ID','이름','아이디','권한','지부','로그인시간']);
}
async function loginHistoryRows(){await ensureLoginHistorySheet();return await sheetGet('로그인이력!A:G');}
async function usersRows(){return await sheetGet('회원!A:M');}
async function materialsRows(){return await sheetGet('자료!A:O');}
async function findUserByUsername(x){const rows=await usersRows(),q=String(x||'').trim().toLowerCase();for(let i=1;i<rows.length;i++)if(String(rows[i][2]||'').toLowerCase()===q)return rowObj(rows[i],i+1);return null;}
async function findUserById(id){const rows=await usersRows();for(let i=1;i<rows.length;i++)if(String(rows[i][0]||'')===String(id))return rowObj(rows[i],i+1);return null;}
// Reuse the short-lived member-sheet cache during session checks; avoid one forced Sheets read per API call.
async function findUserByIdFresh(id){const rows=await usersRows();for(let i=1;i<rows.length;i++)if(String(rows[i][0]||'')===String(id))return rowObj(rows[i],i+1);return null;}
function publicUser(u){return {id:u.id,name:u.name,username:u.username,email:u.email,branch:u.branch,role:u.role,firstLogin:u.firstLogin};}
function maxNextId(rows,prefix){let n=0;for(let i=1;i<rows.length;i++){const m=String(rows[i][0]||'').match(new RegExp('^'+prefix+'(\\d+)$'));if(m)n=Math.max(n,Number(m[1]));}return prefix+String(n+1).padStart(4,'0');}
async function hashPassword(p,salt){const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(salt)+String(p)));return Array.from(new Uint8Array(d)).map(b=>b.toString(16).padStart(2,'0')).join('');}
function safe(v){const s=String(v??'');return /^[=+\-@]/.test(s)?"'"+s:s;}
function validatePassword(p){if(typeof p!=='string'||p.length<6)throw new Error('비밀번호는 6자 이상이어야 합니다.');}
function parseMaterialTimestamp(value){
  const raw=String(value??'').trim();if(!raw)return null;
  // Google Sheets date/time cells may be returned as serial day numbers.
  if(typeof value==='number'||/^\d{5}(?:\.\d+)?$/.test(raw)){
    const serial=Number(raw);
    if(Number.isFinite(serial)&&serial>20000&&serial<80000)return Date.UTC(1899,11,30)+serial*86400000-390*60000;
  }
  let m=raw.match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})(?:[, T]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  let y,mo,d,h=0,mi=0,se=0;
  if(m){y=+m[1];mo=+m[2];d=+m[3];h=+(m[4]||0);mi=+(m[5]||0);se=+(m[6]||0);}
  else{m=raw.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})(?:[, T]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);if(!m)return null;mo=+m[1];d=+m[2];y=+m[3];h=+(m[4]||0);mi=+(m[5]||0);se=+(m[6]||0);}
  if(mo<1||mo>12||d<1||d>31||h>23||mi>59||se>59)return null;
  const dt=new Date(Date.UTC(y,mo-1,d,h,mi,se));
  if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==mo-1||dt.getUTCDate()!==d)return null;
  return dt.getTime()-390*60000;
}
function nowText(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Yangon',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date()).replace(', ',' ');}
function constEq(a,b){if(a.length!==b.length)return false;let x=0;for(let i=0;i<a.length;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0;}
function randomBytes(n){const x=new Uint8Array(n);crypto.getRandomValues(x);return x;}
function randomHex(n){return Array.from(randomBytes(n)).map(b=>b.toString(16).padStart(2,'0')).join('');}
async function hmac(data){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(CFG.SESSION_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign']);return new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(data)));}
async function makeSession(u){const payload={uid:u.id,role:u.role,username:u.username,pv:b64u(await hmac('session-password:'+u.hash)),exp:Math.floor(Date.now()/1000)+SESSION_TTL};const p=b64uText(JSON.stringify(payload));return p+'.'+b64u(await hmac(p));}
async function session(token){if(!token)throw new Error('로그인이 필요합니다.');const parts=String(token).split('.');if(parts.length!==2)throw new Error('세션이 올바르지 않습니다.');const expected=b64u(await hmac(parts[0]));if(!constEq(expected,parts[1]))throw new Error('세션이 올바르지 않습니다.');let p;try{p=JSON.parse(new TextDecoder().decode(fromB64u(parts[0])))}catch(_){throw new Error('세션이 올바르지 않습니다.')}if(Number(p.exp)<Math.floor(Date.now()/1000))throw new Error('세션이 만료되었습니다. 다시 로그인해주세요.');const u=await findUserByIdFresh(p.uid);if(!u||u.status!=='활성')throw new Error('계정이 비활성화되었거나 존재하지 않습니다. 다시 로그인할 수 없습니다.');if(u.role!==p.role||u.username!==p.username)throw new Error('회원 권한 또는 계정 정보가 변경되었습니다. 다시 로그인해주세요.');const pv=b64u(await hmac('session-password:'+u.hash));if(!p.pv||!constEq(pv,String(p.pv)))throw new Error('비밀번호가 변경되었습니다. 다시 로그인해주세요.');return p;}
async function requireRole(token,roles){const s=await session(token);if(!roles.includes(s.role))throw new Error('권한이 없습니다.');return s;}
async function ensurePublic(fileId){
  if(!fileId||!CFG.DRIVE_REFRESH_TOKEN)return;
  const base='https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(fileId);
  let p={};try{p=await driveJson(base+'/permissions?fields=permissions(id,type,role)&pageSize=100',{method:'GET'});}catch(e){return;}
  const exists=(p.permissions||[]).some(x=>x.type==='anyone'&&x.role==='reader');if(exists)return;
  await driveJson(base+'/permissions?sendNotificationEmail=false',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({type:'anyone',role:'reader'})});
}

async function findMaterial(id){const rows=await materialsRows();for(let i=1;i<rows.length;i++)if(String(rows[i][0]||'')===String(id))return {row:i+1,id:String(rows[i][0]),title:String(rows[i][1]||''),description:String(rows[i][2]||''),category:String(rows[i][3]||''),language:String(rows[i][4]||''),author:String(rows[i][5]||''),year:String(rows[i][6]||''),driveId:String(rows[i][7]||''),fileName:String(rows[i][8]||''),fileType:String(rows[i][9]||''),date:String(rows[i][10]||''),status:String(rows[i][12]||''),views:Number(rows[i][14]||0)};return null;}
async function subfolder(name){const q=encodeURIComponent("'"+CFG.ROOT_FOLDER_ID+"' in parents and name='"+name.replace(/'/g,"\\'")+"' and mimeType='application/vnd.google-apps.folder' and trashed=false");const d=await driveJson('https://www.googleapis.com/drive/v3/files?q='+q+'&fields=files(id,name)&pageSize=10');if(!d.files?.length)throw new Error('Drive 폴더를 찾을 수 없습니다: '+name);return d.files[0].id;}
async function driveUpload(data){const bytes=Uint8Array.from(atob(data.base64),c=>c.charCodeAt(0));if(bytes.length>MAX_UPLOAD_BYTES)throw new Error('Google Drive가 허용하는 최대 파일 크기를 초과했습니다.');const folder=await subfolder(/사진|영상/i.test(data.fileType||'')?'사진·영상':'자료');const boundary='gmc_'+randomHex(12);const meta=JSON.stringify({name:data.fileName,mimeType:data.mimeType||'application/octet-stream',parents:[folder]});const pre='--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+meta+'\r\n--'+boundary+'\r\nContent-Type: '+(data.mimeType||'application/octet-stream')+'\r\n\r\n';const enc=new TextEncoder(),a=enc.encode(pre),b=bytes,c=enc.encode('\r\n--'+boundary+'--\r\n');const body=new Uint8Array(a.length+b.length+c.length);body.set(a,0);body.set(b,a.length);body.set(c,a.length+b.length);return driveJson('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',{method:'POST',headers:{'content-type':'multipart/related; boundary='+boundary},body});}

async function prepareDriveUpload(data){
  const folder=await subfolder(/사진|영상/i.test(data.fileType||'')?'사진·영상':'자료');
  const uploadId=randomHex(16);
  const meta={name:String(data.fileName||'').slice(0,1000),mimeType:data.mimeType||'application/octet-stream',parents:[folder],appProperties:{gmcUploadId:uploadId}};
  const token=await getDriveAccessToken();
  const r=await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,mimeType,size,webViewLink',{method:'POST',headers:{'Authorization':'Bearer '+token,'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':meta.mimeType,'X-Upload-Content-Length':String(data.size||0)},body:JSON.stringify(meta)});
  const text=await r.text();
  if(!r.ok) {let d=null;try{d=JSON.parse(text)}catch(_){} throw new Error((d&&d.error&&d.error.message)||('Google Drive 업로드 세션 생성 실패 HTTP '+r.status));}
  const loc=r.headers.get('Location');
  if(!loc) throw new Error('Google Drive 업로드 세션 주소를 받지 못했습니다.');
  return {uploadUrl:loc,uploadId};
}


async function collectBackupData(){
  const [users,materials,favorites,comments,recentViews,loginHistory]=await Promise.all([sheetGet('회원!A:M'),sheetGet('자료!A:O'),sheetGet('즐겨찾기!A:D'),sheetGet('댓글!A:G'),sheetGet('최근본자료!A:D'),loginHistoryRows()]);
  return {format:'GMC-Mission-Archive-Backup',version:1,createdAt:nowText(),sheets:{회원:users,자료:materials,즐겨찾기:favorites,댓글:comments,최근본자료:recentViews,로그인이력:loginHistory}};
}
async function saveScheduledBackup(){
  if(!CFG.BACKUP_FOLDER_ID)throw new Error('GMC_BACKUP_FOLDER_ID 설정 필요: 회원 인증 정보가 포함된 백업은 접근 제한 폴더에 저장해야 합니다.');
  const backup=await collectBackupData();
  const data=JSON.stringify(backup);
  const boundary='gmcbackup_'+randomHex(12);
  const metadata=JSON.stringify({name:'GMC-Archive-AutoBackup-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json',mimeType:'application/json',parents:[CFG.BACKUP_FOLDER_ID],description:'GMC Mission Archive automatic backup. Contains sensitive member authentication data. Restricted access only.'});
  const body='--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+metadata+'\r\n--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+data+'\r\n--'+boundary+'--\r\n';
  const file=await driveJson('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,createdTime,webViewLink',{method:'POST',headers:{'content-type':'multipart/related; boundary='+boundary},body});
  return {id:file.id,name:file.name,createdTime:file.createdTime,rows:Object.fromEntries(Object.entries(backup.sheets).map(([k,v])=>[k,Math.max(0,v.length-1)]))};
}


// 가족 이력 보호: 이력이 연결된 가족ID는 구성원과 가족ID를 바꾸지 못하게 합니다.
async function assertFamilyHistorySafe(proposedRecords){
  const meta=await opsMeta();
  const titles=new Set((meta.sheets||[]).map(x=>x.properties?.title));
  if(!titles.has('유닛이동이력'))return;
  const history=(await googleJson(opsUrl("'유닛이동이력'!A:J")+'?valueRenderOption=FORMATTED_VALUE')).values||[];
  const protectedIds=new Set(history.slice(1).filter(opsHasValues).map(r=>String(r[1]||'').trim()).filter(Boolean));
  if(!protectedIds.size)return;
  const current=titles.has('가족관리')?((await googleJson(opsUrl("'가족관리'!A:D")+'?valueRenderOption=FORMATTED_VALUE')).values||[]):[];
  const toGroups=rows=>{
    const map=new Map();
    rows.slice(1).filter(opsHasValues).forEach(r=>{
      const id=String(r[0]||'').trim(),name=String(r[1]||'').trim();
      if(!id||!name)return;
      if(!map.has(id))map.set(id,new Set());
      map.get(id).add(name);
    });
    return map;
  };
  const before=toGroups(current);
  const after=toGroups([['가족ID','회원명','가족관계','대표자'],...(proposedRecords||[]).map(x=>[x.familyId,x.name,x.relationship,x.isHead?'TRUE':'FALSE'])]);
  const same=(a,b)=>{const x=[...(a||[])].sort(),y=[...(b||[])].sort();return x.length===y.length&&x.every((v,i)=>v===y[i]);};
  for(const id of protectedIds){
    const oldNames=before.get(id),newNames=after.get(id);
    if(!oldNames||!oldNames.size)throw new Error('이력 '+id+'번 가족의 기존 구성원을 확인할 수 없습니다. 가족 데이터를 임의로 덮어쓰지 않도록 저장을 중단했습니다.');
    if(!newNames||!same(oldNames,newNames))throw new Error('안식년·임시귀국 이력이 연결된 가족('+id+')의 구성원 또는 가족ID는 변경할 수 없습니다. 이력을 보존할 수 있도록 먼저 별도 이전 절차가 필요합니다.');
    for(const name of oldNames){
      if((proposedRecords||[]).some(x=>String(x.name||'').trim()===name&&String(x.familyId||'').trim()!==id))throw new Error('이력이 연결된 가족('+id+')의 구성원 '+name+'은 다른 가족 그룹에 중복 등록할 수 없습니다.');
    }
  }
}

// 사무실 예약은 Worker에서 최신 시트를 다시 읽어 중복을 검증합니다.
let RESERVATION_MUTATION_QUEUE=Promise.resolve();
async function withReservationMutationLock(task){
  const run=RESERVATION_MUTATION_QUEUE.then(task,task);
  RESERVATION_MUTATION_QUEUE=run.then(()=>undefined,()=>undefined);
  return run;
}
function parseWorkerReservationDate(value){
  const raw=String(value||'').trim();
  const m=raw.match(/(20\d{2})[./년 -]\s*(\d{1,2})[./월 -]\s*(\d{1,2})/);
  if(!m)return null;
  const y=Number(m[1]),mo=Number(m[2]),day=Number(m[3]);
  const d=new Date(Date.UTC(y,mo-1,day));
  return mo>=1&&mo<=12&&day>=1&&d.getUTCFullYear()===y&&d.getUTCMonth()===mo-1&&d.getUTCDate()===day?d:null;
}
function parseWorkerReservationTime(value){
  const raw=String(value||'').trim();
  const matches=[...raw.matchAll(/(오전|오후)?\s*(\d{1,2}):(\d{2})\s*(오전|오후)?/g)];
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
function workerReservationNorm(value){
  return String(value||'').normalize('NFKC').replace(/\s+/g,'').toLowerCase();
}
async function validateOfficeReservation(values,skipRowNumber){
  // Office reservation sheet may represent one shared office and therefore have no separate room/space column.
  const rows=await opsGet('사무실 예약');
  const headers=rows[0]||[];
  const ix=re=>headers.findIndex(h=>re.test(String(h||'').trim()));
  const dateIx=ix(/예약일|사용일|이용일|날짜|일자|시작일/);
  const endIx=ix(/종료일|반납일/);
  const roomIx=ix(/장소|공간|회의실|사무실/);
  const timeIx=ix(/시간|이용시간|사용시간/);
  if(dateIx<0)throw new Error('사무실 예약 시트에서 날짜 열을 찾을 수 없습니다. 첫 행의 열 제목을 확인해 주세요.');
  // If no room column exists, treat all reservations as using the same office space.
  const date=parseWorkerReservationDate(values[dateIx]);
  if(!date)throw new Error('예약 날짜를 확인해 주세요. 날짜 열에 유효한 날짜를 입력해야 합니다.');
  const endDate=endIx>=0?(parseWorkerReservationDate(values[endIx])||date):date;
  if(endDate<date)throw new Error('종료일은 시작일보다 빠를 수 없습니다.');
  const room=roomIx>=0?workerReservationNorm(values[roomIx]):'__single_office__';
  if(roomIx>=0&&!room)throw new Error('예약 공간을 입력해 주세요.');
  const time=workerReservationNorm(timeIx>=0?values[timeIx]:'');
  const candidateRange=parseWorkerReservationTime(timeIx>=0?values[timeIx]:'');
  const startDay=Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate());
  const finishDay=Date.UTC(endDate.getUTCFullYear(),endDate.getUTCMonth(),endDate.getUTCDate());
  for(let i=1;i<rows.length;i++){
    if(skipRowNumber&&i+1===skipRowNumber)continue;
    const row=rows[i]||[];
    if(!opsHasValues(row))continue;
    const existingDate=parseWorkerReservationDate(row[dateIx]);
    if(!existingDate)continue;
    const existingEnd=endIx>=0?(parseWorkerReservationDate(row[endIx])||existingDate):existingDate;
    const existingStartDay=Date.UTC(existingDate.getUTCFullYear(),existingDate.getUTCMonth(),existingDate.getUTCDate());
    const existingEndDay=Date.UTC(existingEnd.getUTCFullYear(),existingEnd.getUTCMonth(),existingEnd.getUTCDate());
    if(startDay>existingEndDay||existingStartDay>finishDay)continue;
    if(roomIx>=0&&workerReservationNorm(row[roomIx])!==room)continue;
    const existingTime=workerReservationNorm(timeIx>=0?row[timeIx]:'');
    const existingRange=parseWorkerReservationTime(timeIx>=0?row[timeIx]:'');
    let overlaps=false;
    if(!time||!existingTime)overlaps=true;
    else if(candidateRange&&existingRange)overlaps=candidateRange.start<existingRange.end&&existingRange.start<candidateRange.end;
    else overlaps=time===existingTime;
    if(overlaps){
      const dateText=String(row[dateIx]||'');
      throw new Error('예약이 겹칩니다. 기존 예약('+dateText+(timeIx>=0&&row[timeIx]?' '+row[timeIx]:'')+')과 날짜·시간이 충돌합니다.');
    }
  }
}

function escapeDriveQueryValue(value){
  return String(value??'').replace(/\\/g,'\\\\').replace(/'/g,"\\'");
}

async function api(action,args,ctx=null){
  switch(action){
    case 'login':{const u=await findUserByUsername(args[0]);if(!u||u.status!=='활성')return {ok:false,message:'아이디 또는 비밀번호가 올바르지 않습니다.'};const h=await hashPassword(args[1],u.salt);if(!constEq(h,u.hash))return {ok:false,message:'아이디 또는 비밀번호가 올바르지 않습니다.'};const loginAt=nowText();const token=await makeSession(u);const recordLogin=async()=>{try{await sheetUpdate('회원!M'+u.row+':M'+u.row,[[loginAt]]);const lrows=await loginHistoryRows(),lid=maxNextId(lrows,'L');await sheetAppend('로그인이력',[lid,u.id,safe(u.name),safe(u.username),u.role,safe(u.branch),loginAt]);}catch(e){}};if(ctx?.waitUntil)ctx.waitUntil(recordLogin());else await recordLogin();return {ok:true,token,user:publicUser(u)};}
    case 'logout':return {ok:true};
    case 'me':{const s=await session(args[0]),u=await findUserById(s.uid);if(!u)throw new Error('회원 정보를 찾을 수 없습니다.');return {ok:true,user:publicUser(u)};}
    case 'changePassword':{
      const s=await session(args[0]),u=await findUserById(s.uid);
      if(!u)throw new Error('회원 정보를 찾을 수 없습니다.');
      const newPassword=args[2];
      validatePassword(newPassword);
      // 첫 로그인 또는 관리자가 초기화한 계정은 현재 비밀번호 확인 없이 새 비밀번호를 설정할 수 있다.
      if(!u.firstLogin){
        if(typeof args[1]!=='string'||!args[1])throw new Error('현재 비밀번호를 입력해 주세요.');
        const oldHash=await hashPassword(args[1],u.salt);
        if(!constEq(oldHash,u.hash))throw new Error('현재 비밀번호가 올바르지 않습니다.');
      }
      const salt=randomHex(16),hash=await hashPassword(newPassword,salt);
      await sheetUpdate('회원!H'+u.row+':J'+u.row,[[hash,salt,false]]);
      return {ok:true};
    }
    case 'categories':{await session(args[0]);return {ok:true,categories:['신학교·지도자','교육','어린이·청소년','교회개척','주일학교','제자훈련','전도','사역자훈련','교단협력','기숙사','학사','고아원','BAM','어학원','NGO 개발','문화사역','GMC 자료','사진·영상','서적','미얀마 이해']};}
    case 'listMaterials':{
      await session(args[0]);
      const f=args[1]||{};
      const norm=v=>String(v??'').normalize('NFKC').toLowerCase().replace(/[\u00a0\s]+/g,' ').trim();
      const compact=v=>norm(v).replace(/[\s\-_/.,:;|()[\]{}]+/g,'');
      const q=norm(f.q), qCompact=compact(q);
      const terms=q?q.split(' ').filter(Boolean):[];
      const cat=norm(f.category), lang=norm(f.language);
      // 검색 목록에서는 댓글 수를 표시하지 않으므로 댓글 시트 전체 조회를 생략한다.
      const rows=await materialsRows();
      const out=[];
      for(let i=1;i<rows.length;i++){
        const r=rows[i];
        if(!r[0]) continue;
        const status=norm(r[12]);
        if(status==='삭제'||status==='비공개'||status==='private'||status==='deleted') continue;
        const fields=[r[1],r[2],r[3],r[4],r[5],r[6],r[8],r[9]].map(norm);
        const hay=fields.join(' ');
        const hayCompact=fields.map(compact).join('');
        if(q && !(terms.every(t=>hay.includes(t)) || (qCompact && hayCompact.includes(qCompact)))) continue;
        if(cat && !String(r[3]||'').split(/[，,;|]/).some(c=>compact(c)===compact(cat))) continue;
        if(lang && norm(r[4])!==lang) continue;
        const id=String(r[0]);
        out.push({id,title:String(r[1]||''),description:String(r[2]||''),category:String(r[3]||''),language:String(r[4]||''),author:String(r[5]||''),year:String(r[6]||''),fileName:String(r[8]||''),fileType:String(r[9]||''),date:String(r[10]||''),views:Number(r[14]||0),_row:i,viewUrl:/^https:\/\//i.test(String(r[7]||''))?String(r[7]):'https://drive.google.com/file/d/'+encodeURIComponent(String(r[7]||''))+'/view',downloadUrl:/^https:\/\//i.test(String(r[7]||''))?String(r[7]):'https://drive.google.com/uc?export=download&id='+encodeURIComponent(String(r[7]||''))});
      }
      out.sort((a,b)=>(parseMaterialTimestamp(b.date)??-Infinity)-(parseMaterialTimestamp(a.date)??-Infinity)||b._row-a._row);
      return {ok:true,materials:out.map(({_row,...m})=>m)};
    }
    case 'getMaterial':{const s=await session(args[0]),m=await findMaterial(args[1]);if(!m||m.status!=='공개')throw new Error('자료를 찾을 수 없습니다.');const material={...m,date:m.date,viewUrl:/^https:\/\//i.test(String(m.driveId||''))?String(m.driveId):'https://drive.google.com/file/d/'+encodeURIComponent(m.driveId)+'/view',downloadUrl:/^https:\/\//i.test(String(m.driveId||''))?String(m.driveId):'https://drive.google.com/uc?export=download&id='+encodeURIComponent(m.driveId)};const log=async()=>{try{await sheetUpdate('자료!O'+m.row+':O'+m.row,[[m.views+1]]);const rv=await recentViewsRows(),rid=maxNextId(rv,'R');await sheetAppend('최근본자료',[rid,s.uid,m.id,nowText()]);}catch(e){}};if(ctx?.waitUntil)ctx.waitUntil(log());else await log();return {ok:true,material};}
    case 'listRecentViews':{
      const s=await session(args[0]),rows=await recentViewsRows(),latest=new Map();
      const timeValue=value=>{const raw=String(value||'').trim();if(!raw)return 0;const normalized=raw.replace(/^(\\d{4})-(\\d{2})-(\\d{2}) (\\d{2}:\\d{2}:\\d{2})$/,'$1-$2-$3T$4+06:30');const parsed=Date.parse(normalized);return Number.isFinite(parsed)?parsed:0;};
      for(let i=1;i<rows.length;i++){
        const r=rows[i],userId=String(r[1]||''),materialId=String(r[2]||''),viewedAt=String(r[3]||'');
        if(userId!==String(s.uid)||!materialId||!viewedAt)continue;
        const timestamp=timeValue(viewedAt),previous=latest.get(materialId);
        if(!previous||timestamp>=previous.timestamp)latest.set(materialId,{viewedAt,timestamp,row:i});
      }
      const out=[];
      for(const [materialId,v] of latest){const m=await findMaterial(materialId);if(!m||m.status!=='공개')continue;out.push({id:m.id,title:m.title,description:m.description,category:m.category,language:m.language,author:m.author,year:m.year,fileName:m.fileName,fileType:m.fileType,date:m.date,views:m.views,viewedAt:v.viewedAt,_viewTimestamp:v.timestamp});}
      out.sort((a,b)=>b._viewTimestamp-a._viewTimestamp);
      return {ok:true,materials:out.slice(0,30).map(({_viewTimestamp,...m})=>m)};
    }
    case 'listFavorites':{
      const s=await session(args[0]),rows=await favoritesRows(),materials=await materialsRows(),ids=new Set();
      for(let i=1;i<rows.length;i++)if(String(rows[i][2]||'')===String(s.uid)&&rows[i][1])ids.add(String(rows[i][1]));
      const out=[];
      for(let i=1;i<materials.length;i++){
        const r=materials[i],id=String(r[0]||'');
        if(!id||!ids.has(id))continue;
        const status=String(r[12]||'').trim();
        if(status!=='공개')continue;
        out.push({id,title:String(r[1]||''),description:String(r[2]||''),category:String(r[3]||''),language:String(r[4]||''),author:String(r[5]||''),year:String(r[6]||''),fileName:String(r[8]||''),fileType:String(r[9]||''),date:String(r[10]||''),views:Number(r[14]||0)});
      }
      return {ok:true,materials:out.reverse(),ids:[...ids]};
    }
    case 'addFavorite':{
      const s=await session(args[0]),materialId=String(args[1]||'');
      if(!materialId)throw new Error('자료 정보가 없습니다.');
      const m=await findMaterial(materialId);if(!m||m.status!=='공개')throw new Error('자료를 찾을 수 없습니다.');
      const rows=await favoritesRows();
      const exists=rows.slice(1).some(r=>String(r[1]||'')===materialId&&String(r[2]||'')===String(s.uid));
      if(exists)return {ok:true,exists:true};
      const id=maxNextId(rows,'F');
      await sheetAppend('즐겨찾기',[id,materialId,s.uid,nowText()]);
      return {ok:true,exists:false,id};
    }
    case 'removeFavorite':{
      const s=await session(args[0]),materialId=String(args[1]||'');
      if(!materialId)throw new Error('자료 정보가 없습니다.');
      const rows=await favoritesRows();
      for(let i=1;i<rows.length;i++){
        if(String(rows[i][1]||'')===materialId&&String(rows[i][2]||'')===String(s.uid)){
          await sheetUpdate('즐겨찾기!A'+(i+1)+':D'+(i+1),[['','','','']]);
          break;
        }
      }
      return {ok:true};
    }
    case 'listComments':{
      const s=await session(args[0]),materialId=String(args[1]||'');
      if(!materialId)throw new Error('자료 정보가 없습니다.');
      const rows=await commentsRows(),out=[];
      for(let i=1;i<rows.length;i++){
        const r=rows[i];
        if(String(r[1]||'')!==materialId)continue;
        out.push({id:String(r[0]||''),materialId:String(r[1]||''),userId:String(r[2]||''),author:String(r[3]||''),text:String(r[4]||''),createdAt:String(r[5]||''),updatedAt:String(r[6]||'')});
      }
      out.reverse();
      return {ok:true,comments:out};
    }
    case 'addComment':{
      const s=await session(args[0]),materialId=String(args[1]||''),text=String(args[2]||'').trim();
      if(!materialId||!text)throw new Error('댓글 내용을 입력하세요.');
      if(text.length>2000)throw new Error('댓글은 2,000자 이하로 입력하세요.');
      const m=await findMaterial(materialId);if(!m||m.status!=='공개')throw new Error('자료를 찾을 수 없습니다.');
      const u=await findUserById(s.uid);if(!u)throw new Error('회원 정보를 찾을 수 없습니다.');
      const rows=await commentsRows(),id=maxNextId(rows,'C');
      const now=nowText();
      await sheetAppend('댓글',[id,materialId,s.uid,safe(u.name),safe(text),now,'']);
      return {ok:true,comment:{id,materialId,userId:s.uid,author:u.name,text,createdAt:now,updatedAt:''}};
    }
    case 'updateComment':{
      const s=await session(args[0]),id=String(args[1]||''),text=String(args[2]||'').trim();
      if(!id||!text)throw new Error('댓글 내용을 입력하세요.');
      if(text.length>2000)throw new Error('댓글은 2,000자 이하로 입력하세요.');
      const rows=await commentsRows();let row=0,owner='';
      for(let i=1;i<rows.length;i++)if(String(rows[i][0]||'')===id){row=i+1;owner=String(rows[i][2]||'');break;}
      if(!row)throw new Error('댓글을 찾을 수 없습니다.');
      if(owner!==s.uid)throw new Error('본인이 작성한 댓글만 수정할 수 있습니다.');
      const updated=nowText();
      await sheetUpdate('댓글!E'+row+':G'+row,[[safe(text),String(rows[row-1][5]||''),updated]]);
      return {ok:true,comment:{id,text,updatedAt:updated}};
    }
    case 'deleteComment':{
      const s=await session(args[0]),id=String(args[1]||'');
      if(!id)throw new Error('댓글 정보가 없습니다.');
      const rows=await commentsRows();let row=0,owner='';
      for(let i=1;i<rows.length;i++)if(String(rows[i][0]||'')===id){row=i+1;owner=String(rows[i][2]||'');break;}
      if(!row)throw new Error('댓글을 찾을 수 없습니다.');
      if(owner!==s.uid && s.role!=='관리자')throw new Error('본인이 작성한 댓글이거나 관리자여야 삭제할 수 있습니다.');
      await sheetUpdate('댓글!A'+row+':G'+row,[['','','','','','', '']]);
      return {ok:true};
    }
    case 'prepareUpload':{const s=await requireRole(args[0],['관리자']),data=args[1]||{};if(!data.fileName||!data.size)throw new Error('파일 정보가 없습니다.');if(Number(data.size)>MAX_UPLOAD_BYTES)throw new Error('Google Drive가 허용하는 최대 파일 크기를 초과했습니다.');return {ok:true,...await prepareDriveUpload(data)};}
    case 'findUploadedFile':{
      const s=await requireRole(args[0],['관리자']),data=args[1]||{};
      if(!data.fileName && !data.uploadId)throw new Error('파일 정보가 없습니다.');
      let target=null;
      if(data.uploadId){
        const esc=escapeDriveQueryValue(data.uploadId);
        const q=encodeURIComponent("appProperties has { key='gmcUploadId' and value='"+esc+"' } and trashed=false");
        const d=await driveJson('https://www.googleapis.com/drive/v3/files?q='+q+'&orderBy=modifiedTime desc&fields=files(id,name,mimeType,size,webViewLink,modifiedTime,parents,appProperties)&pageSize=10');
        target=(d.files||[])[0]||null;
      }
      if(!target && data.fileName){
        const name=escapeDriveQueryValue(data.fileName);
        const q=encodeURIComponent("name='"+name+"' and trashed=false");
        const d=await driveJson('https://www.googleapis.com/drive/v3/files?q='+q+'&orderBy=modifiedTime desc&fields=files(id,name,mimeType,size,webViewLink,modifiedTime,parents,appProperties)&pageSize=50');
        let files=d.files||[];
        if(data.size!=null) files=files.filter(f=>Number(f.size||-1)===Number(data.size));
        target=files[0]||null;
      }
      if(!target)throw new Error('Drive에서 업로드된 파일을 찾지 못했습니다.');
      return {ok:true,file:target};
    }
    case 'finalizeUpload':{
      const s=await requireRole(args[0],['관리자']),data=args[1]||{};
      let driveId=data.driveId||'', fileName=data.fileName||'';
      if(data.linkOnly){
        let parsed;try{parsed=new URL(String(driveId));}catch(_){throw new Error('Google Drive 공유 링크가 올바르지 않습니다.');}
        if(parsed.protocol!=='https:'||!['drive.google.com','docs.google.com'].includes(parsed.hostname))throw new Error('Google Drive 또는 Google Docs 링크만 등록할 수 있습니다.');
        if(!fileName)throw new Error('파일명을 입력하세요.');
      }else if(!driveId && data.uploadId){
        let found=null;
        for(let i=0;i<20 && !found;i++){
          try{found=(await api('findUploadedFile',[args[0],{uploadId:data.uploadId,fileName:data.fileName,size:data.size}])).file}catch(_){}
          if(!found)await new Promise(r=>setTimeout(r,1000));
        }
        if(!found)throw new Error('Drive 업로드는 완료되었지만 등록할 파일을 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.');
        driveId=found.id; fileName=found.name||fileName;
      }
      if(!driveId||!fileName)throw new Error('자료 링크 또는 파일 정보가 없습니다.');
      if(!data.linkOnly)await ensurePublic(driveId);
      const rows=await materialsRows(),id=maxNextId(rows,'D');
      await sheetAppendRaw('자료',[id,safe(data.title),safe(data.description),safe(data.category),safe(data.language),safe(data.author),safe(data.year),driveId,safe(fileName),safe(data.fileType),nowText(),s.uid,'공개',nowText(),0]);
      return {ok:true,id};
    }
    case 'uploadMaterial':{const s=await requireRole(args[0],['관리자']),data=args[1]||{};if(!data.fileName||!data.base64)throw new Error('파일이 없습니다.');const f=await driveUpload(data);await ensurePublic(f.id);const rows=await materialsRows(),id=maxNextId(rows,'D');await sheetAppendRaw('자료',[id,safe(data.title),safe(data.description),safe(data.category),safe(data.language),safe(data.author),safe(data.year),f.id,f.name,safe(data.fileType),nowText(),s.uid,'공개',nowText(),0]);return {ok:true,id};}
    case 'updateMaterial':{const s=await requireRole(args[0],MANAGE_ROLES),id=args[1],data=args[2]||{},m=await findMaterial(id);if(!m)throw new Error('자료가 없습니다.');await sheetUpdate('자료!B'+m.row+':G'+m.row,[[safe(data.title),safe(data.description),safe(data.category),safe(data.language),safe(data.author),safe(data.year)]]);await sheetUpdate('자료!J'+m.row+':J'+m.row,[[safe(data.fileType)]]);await sheetUpdate('자료!M'+m.row+':N'+m.row,[[data.status==='비공개'?'비공개':'공개',nowText()]]);return {ok:true};}
    case 'deleteMaterial':{await requireRole(args[0],['관리자']);const m=await findMaterial(args[1]);if(!m)throw new Error('자료가 없습니다.');if(!/^https:\/\//i.test(String(m.driveId||'')))await driveJson('https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(m.driveId),{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({trashed:true})});await sheetUpdate('자료!M'+m.row+':M'+m.row,[['삭제']]);return {ok:true};}
    case 'adminMaterials':{await requireRole(args[0],['관리자']);const rows=await materialsRows();const materials=rows.slice(1).map((r,i)=>({r,row:i+2})).filter(x=>x.r[0]&&x.r[12]!=='삭제').sort((a,b)=>(parseMaterialTimestamp(b.r[10])??-Infinity)-(parseMaterialTimestamp(a.r[10])??-Infinity)||b.row-a.row).map(({r})=>({id:r[0],title:r[1],description:r[2],category:r[3],language:r[4],author:r[5],year:r[6],driveId:r[7],fileName:r[8],fileType:r[9],status:r[12],date:r[10],views:Number(r[14]||0)}));return {ok:true,materials};}
    case 'createUser':{const s=await requireRole(args[0],['관리자']),data=args[1]||{};if(!data.name||!data.username||!data.initialPassword||!ROLES.includes(data.role)||data.role==='관리자')throw new Error('필수 정보를 확인하세요.');validatePassword(data.initialPassword);if(await findUserByUsername(data.username))throw new Error('이미 존재하는 아이디입니다.');const salt=randomHex(16),hash=await hashPassword(data.initialPassword,salt),rows=await usersRows(),id=maxNextId(rows,'M');await sheetAppend('회원',[id,safe(data.name),safe(data.username),safe(data.email),safe(data.phone||''),safe(data.branch),data.role,hash,salt,true,'활성',nowText(),'']);return {ok:true,id};}
    case 'listUsers':{await requireRole(args[0],['관리자']);const rows=await usersRows();return {ok:true,users:rows.slice(1).filter(r=>r[0]).map((r,i)=>({id:r[0],name:r[1],username:r[2],email:r[3],phone:r[4],branch:r[5],role:r[6],firstLogin:String(r[9]).toLowerCase()==='true',status:r[10],created:r[11],lastLogin:r[12]}))};}case 'loginHistory':{await requireRole(args[0],['관리자']);const rows=await loginHistoryRows();return {ok:true,history:rows.slice(1).filter(r=>r[0]).map(r=>({id:r[0],userId:r[1],name:r[2],username:r[3],role:r[4],branch:r[5],loginAt:r[6]})).reverse().slice(0,200)};}
    case 'updateUser':{const s=await requireRole(args[0],['관리자']),data=args[1]||{},u=await findUserById(data.id);if(!u)throw new Error('회원이 없습니다.');const nextName=data.name!==undefined?data.name:u.name,nextUsername=data.username!==undefined?data.username:u.username,nextEmail=data.email!==undefined?data.email:u.email,nextPhone=data.phone!==undefined?data.phone:u.phone,nextBranch=data.branch!==undefined?data.branch:u.branch,nextRole=data.role!==undefined?data.role:u.role,nextStatus=data.status!==undefined?data.status:u.status;if(!ROLES.includes(nextRole))throw new Error('권한은 관리자 또는 일반회원만 선택할 수 있습니다.');if(data.id===s.uid&&nextStatus==='비활성')throw new Error('현재 로그인한 관리자 계정은 비활성화할 수 없습니다.');await sheetUpdate('회원!B'+u.row+':G'+u.row,[[safe(nextName),safe(nextUsername),safe(nextEmail),safe(nextPhone),safe(nextBranch),nextRole]]);await sheetUpdate('회원!K'+u.row+':K'+u.row,[[nextStatus==='비활성'?'비활성':'활성']]);return {ok:true};}
    case 'resetUserPassword':{const s=await requireRole(args[0],['관리자']);validatePassword(args[2]);const u=await findUserById(args[1]);if(!u)throw new Error('회원이 없습니다.');const salt=randomHex(16),hash=await hashPassword(args[2],salt);await sheetUpdate('회원!H'+u.row+':J'+u.row,[[hash,salt,true]]);return {ok:true};}
    case 'makeAllMaterialsPublic':{await requireRole(args[0],['관리자']);const rows=await materialsRows();let count=0,fail=0;for(let i=1;i<rows.length;i++){const driveId=String(rows[i][7]||'');if(!driveId||String(rows[i][12]||'')==='삭제')continue;try{await ensurePublic(driveId);count++;}catch(e){fail++;}}return {ok:true,count,fail};}
    case 'backupStatus':{await requireRole(args[0],['관리자']);const ranges={'회원':'회원!A:M','자료':'자료!A:O','즐겨찾기':'즐겨찾기!A:D','댓글':'댓글!A:G','최근본자료':'최근본자료!A:D','로그인이력':'로그인이력!A:G'};const counts={};for(const [k,v] of Object.entries(ranges)){const rows=k==='로그인이력'?await loginHistoryRows():await sheetGet(v);counts[k]=Math.max(0,rows.length-1);}return {ok:true,counts};}
    case 'exportBackup':{await requireRole(args[0],['관리자']);return {ok:true,backup:await collectBackupData()};}
    case 'restoreBackup':{
      await requireRole(args[0],['관리자']);
      const b=args[1];
      const names={'회원':'A:M','자료':'A:O','즐겨찾기':'A:D','댓글':'A:G','최근본자료':'A:D','로그인이력':'A:G'};
      if(!b||b.format!=='GMC-Mission-Archive-Backup'||b.version!==1||!b.sheets||typeof b.sheets!=='object')throw new Error('GMC 아카이브 백업 파일이 아니거나 버전이 맞지 않습니다.');
      const expected={'회원':['아이디','이름'],'자료':['ID','제목']};
      for(const [name,cols] of Object.entries(names)){
        const rows=b.sheets[name];
        if(!Array.isArray(rows)||!rows.length||!Array.isArray(rows[0])||rows.length>200000)throw new Error('필수 시트가 없거나 행 수/형식이 올바르지 않습니다: '+name);
        if(rows.some(row=>!Array.isArray(row)))throw new Error('시트 행 형식이 올바르지 않습니다: '+name);
        if(rows[0].length===0)throw new Error('제목 행이 비어 있습니다: '+name);
      }
      for(const [name,headers] of Object.entries(expected)){
        const head=b.sheets[name][0].map(v=>String(v||'').trim());
        if(!headers.every(h=>head.includes(h)) && !(name==='자료'&&head.includes('자료ID')&&head.includes('제목')))throw new Error(name+' 시트의 필수 제목 열이 없습니다.');
      }
      const current={};
      for(const [name,cols] of Object.entries(names))current[name]=await sheetGet(name+'!'+cols);
      const counts=Object.fromEntries(Object.entries(b.sheets).map(([k,v])=>[k,Math.max(0,v.length-1)]));
      const currentCounts=Object.fromEntries(Object.entries(current).map(([k,v])=>[k,Math.max(0,v.length-1)]));
      const changed=Object.keys(names).filter(k=>counts[k]!==currentCounts[k]);
      const written=[];
      try{
        for(const [name,cols] of Object.entries(names)){
          const range=name+'!'+cols;
          written.push(name);
          await googleJson(sheetUrl(range)+':clear',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({})});
          await googleJson(sheetUrl(name+'!A1')+'?valueInputOption=RAW',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({range:name+'!A1',majorDimension:'ROWS',values:b.sheets[name]})});
        }
      }catch(err){
        const rollbackErrors=[];
        for(const name of written.reverse()){
          try{
            const cols=names[name];
            await googleJson(sheetUrl(name+'!'+cols)+':clear',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({})});
            if(current[name].length)await googleJson(sheetUrl(name+'!A1')+'?valueInputOption=RAW',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({range:name+'!A1',majorDimension:'ROWS',values:current[name]})});
          }catch(re){rollbackErrors.push(name+': '+String(re.message||re));}
        }
        invalidateSheetReadCache();invalidateOpsReadCache();
        throw new Error('복구 중 오류가 발생했습니다: '+String(err.message||err)+(rollbackErrors.length?' / 자동 되돌리기에도 오류: '+rollbackErrors.join('; '):' / 변경한 시트는 가능한 범위에서 복구를 시도했습니다.'));
      }
      invalidateSheetReadCache();invalidateOpsReadCache();
      return {ok:true,message:'복구 완료. Google Drive 파일 자체는 변경하지 않았습니다.',counts,currentCounts,changed};
    }
    case 'dashboard':{await requireRole(args[0],['관리자']);const us=await usersRows(),ms=await materialsRows();return {ok:true,stats:{users:Math.max(0,us.length-1),activeUsers:us.slice(1).filter(r=>r[10]==='활성').length,materials:ms.slice(1).filter(r=>r[12]==='공개').length,views:ms.slice(1).reduce((a,r)=>a+Number(r[14]||0),0)}};}

    case 'opsListTabs':{
      await requireRole(args[0],['관리자']);
      let meta;
      try{meta=await opsMeta();}
      catch(e){throw new Error('운영 스프레드시트에 접근하지 못했습니다. 공유 설정에서 다음 계정을 편집자로 추가했는지 확인해 주세요: '+CFG.SA_EMAIL+' / 원인: '+String(e.message||e));}
      const byName=new Map((meta.sheets||[]).map(s=>[String(s.properties?.title||''),s.properties||{}]));
      if(!byName.has('결제 요청서')){
        await googleJson('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.OPS_SHEET_ID)+':batchUpdate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({requests:[{addSheet:{properties:{title:'결제 요청서'}}}]})});
        const headers=['요청 ID','요청일','요청자','소속 / 부서','통화별 합계','상태','요청 데이터(JSON)','저장일시'];
        await googleJson(opsUrl("'결제 요청서'!A1:H1")+'?valueInputOption=RAW',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({values:[headers]})});
        byName.set('결제 요청서',{title:'결제 요청서',hidden:false});
        invalidateSheetReadCache();invalidateOpsReadCache();
      }
      if(!byName.has('지역선교부 코디')){
        await googleJson('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.OPS_SHEET_ID)+':batchUpdate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({requests:[{addSheet:{properties:{title:'지역선교부 코디'}}}]})});
        await googleJson(opsUrl("'지역선교부 코디'!A1:F1")+'?valueInputOption=RAW',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({values:[['지역선교부','코디 이름','소속 지부','연락처','이메일','비고']]})});
        byName.set('지역선교부 코디',{title:'지역선교부 코디',hidden:false});
      }
      // Add a position field without changing or shifting any existing coordinator data.
      const coordinatorRows=await opsGet('지역선교부 코디');
      const coordinatorHeaders=coordinatorRows[0]||[];
      if(!coordinatorHeaders.some(h=>/직책|구분|역할|직위/.test(String(h||'')))){
        const nextCol=opsLastColumn(coordinatorHeaders.length+1);
        const sheetId=byName.get('지역선교부 코디')?.sheetId;
        if(sheetId===undefined)throw new Error('지역선교부 코디 시트 ID를 확인하지 못했습니다.');
        await googleJson('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.OPS_SHEET_ID)+':batchUpdate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({requests:[{appendDimension:{sheetId,dimension:'COLUMNS',length:1}}]})});
        const range=opsQuoteSheet('지역선교부 코디')+'!'+nextCol+'1:'+nextCol+'1';
        await googleJson(opsUrl(range)+'?valueInputOption=RAW',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({values:[['직책']]})});
        invalidateSheetReadCache();invalidateOpsReadCache();
      }
      const tabs=OPS_TAB_NAMES.map(name=>{
        const properties=byName.get(name);
        return {name,exists:!!properties,hidden:!!properties?.hidden};
      });
      return {ok:true,tabs,serviceAccountEmail:CFG.SA_EMAIL};
    }

    case 'unitMovementList':{
      await requireRole(args[0],['관리자']);
      const meta=await opsMeta();
      if(!(meta.sheets||[]).some(x=>x.properties?.title==='유닛이동이력'))return {ok:true,records:[]};
      const values=(await googleJson(opsUrl("'유닛이동이력'!A:J")+'?valueRenderOption=FORMATTED_VALUE')).values||[];
      return {ok:true,records:values.slice(1).filter(r=>r.some(v=>String(v||'').trim())).map(r=>({id:String(r[0]||''),familyId:String(r[1]||''),type:String(r[2]||''),startDate:String(r[3]||''),endDate:String(r[4]||''),returnDate:String(r[5]||''),backDate:String(r[6]||''),purpose:String(r[7]||''),note:String(r[8]||'')}))};
    }
    case 'unitMovementGet':{
      await requireRole(args[0],['관리자']);const id=String(args[1]||'');if(!id)throw new Error('가족 식별자가 없습니다.');
      let meta=await opsMeta();if(!(meta.sheets||[]).some(x=>x.properties?.title==='유닛이동이력')){await googleJson('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.OPS_SHEET_ID)+':batchUpdate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({requests:[{addSheet:{properties:{title:'유닛이동이력'}}}]})});await googleJson(opsUrl("'유닛이동이력'!A1:J1")+'?valueInputOption=RAW',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({values:[['이력ID','가족ID','유형','시작일','종료일','귀국일','복귀일','목적','비고','수정일']]})});}
      const v=(await googleJson(opsUrl("'유닛이동이력'!A:J")+'?valueRenderOption=FORMATTED_VALUE')).values||[];return {ok:true,records:v.slice(1).filter(r=>String(r[1]||'')===id).map(r=>({id:String(r[0]||''),type:String(r[2]||''),startDate:String(r[3]||''),endDate:String(r[4]||''),returnDate:String(r[5]||''),backDate:String(r[6]||''),purpose:String(r[7]||''),note:String(r[8]||'')}))};
    }
    case 'unitMovementSave':{
      await requireRole(args[0],['관리자']);const id=String(args[1]||''),records=Array.isArray(args[2])?args[2]:[];if(!id||records.length>100)throw new Error('이력 정보가 올바르지 않습니다.');
      let meta=await opsMeta();if(!(meta.sheets||[]).some(x=>x.properties?.title==='유닛이동이력')){await googleJson('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.OPS_SHEET_ID)+':batchUpdate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({requests:[{addSheet:{properties:{title:'유닛이동이력'}}}]})});}
      const range="'유닛이동이력'!A:J",v=(await googleJson(opsUrl(range)+'?valueRenderOption=FORMATTED_VALUE')).values||[],existingForFamily=v.slice(1).filter(r=>String(r[1]||'')===id&&r.some(x=>String(x||'').trim()));if(existingForFamily.length&&!records.length)throw new Error('기존 이력이 있는 가족의 이력 전체를 빈 목록으로 삭제할 수 없습니다. 이력 보존을 위해 저장을 중단했습니다.');const keep=v.slice(1).filter(r=>String(r[1]||'')!==id),rows=[['이력ID','가족ID','유형','시작일','종료일','귀국일','복귀일','목적','비고','수정일'],...keep,...records.map(x=>[x.id,id,x.type,x.startDate,x.endDate,x.returnDate,x.backDate,x.purpose,x.note,new Date().toISOString()])];
      await googleJson(opsUrl(range)+':clear',{method:'POST',headers:{'content-type':'application/json'},body:'{}'});await googleJson(opsUrl(range)+'?valueInputOption=RAW',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({majorDimension:'ROWS',values:rows})});invalidateSheetReadCache();invalidateOpsReadCache();return {ok:true};
    }
    case 'hrGetOverview':{
      await requireRole(args[0],['관리자']);
      let meta=await opsMeta();
      if(!(meta.sheets||[]).some(x=>x.properties?.title==='가족관리')){
        await googleJson('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.OPS_SHEET_ID)+':batchUpdate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({requests:[{addSheet:{properties:{title:'가족관리'}}}]})});
        invalidateOpsReadCache();
        meta=await opsMeta();
      }
      const names=['회원명단','MK 명단','운영위원회'];
      const ranges=[...names.map(n=>opsRange(n,'A1','AZ')),opsQuoteSheet('가족관리')+'!A:D'];
      const url='https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.OPS_SHEET_ID)+'/values:batchGet?valueRenderOption=FORMATTED_VALUE&majorDimension=ROWS&'+ranges.map(x=>'ranges='+encodeURIComponent(x)).join('&');
      const data=await googleJson(url),valueRanges=data.valueRanges||[];
      const rowsByName={};
      names.forEach((name,index)=>{
        const values=valueRanges[index]?.values||[];
        rowsByName[name]=values;
        OPS_READ_CACHE.set(name,{values,expiresAt:Date.now()+OPS_READ_TTL_MS});
      });
      const familyRows=valueRanges[3]?.values||[];
      const members=rowsByName['회원명단']||[],mk=rowsByName['MK 명단']||[],committee=rowsByName['운영위원회']||[];
      const records=familyRows.slice(1).filter(r=>r.some(v=>String(v||'').trim())).map(r=>({familyId:String(r[0]||''),name:String(r[1]||''),relationship:String(r[2]||''),isHead:String(r[3]||'')==='TRUE'||String(r[3]||'')==='예'}));
      return {ok:true,members:{headers:(members[0]||[]).map((v,i)=>String(v??'').trim()||('항목 '+(i+1))),records:members.slice(1).map((values,i)=>({rowNumber:i+2,values:(members[0]||[]).map((_,j)=>String(values[j]??''))})).filter(x=>x.values.some(v=>v.trim()))},mk:{headers:(mk[0]||[]).map((v,i)=>String(v??'').trim()||('항목 '+(i+1))),records:mk.slice(1).map((values,i)=>({rowNumber:i+2,values:(mk[0]||[]).map((_,j)=>String(values[j]??''))})).filter(x=>x.values.some(v=>v.trim()))},committee:{headers:(committee[0]||[]).map((v,i)=>String(v??'').trim()||('항목 '+(i+1))),records:committee.slice(1).map((values,i)=>({rowNumber:i+2,values:(committee[0]||[]).map((_,j)=>String(values[j]??''))})).filter(x=>x.values.some(v=>v.trim()))},families:records};
    }
    case 'hrGetFamilies':{
      await requireRole(args[0],['관리자']);
      const meta=await googleJson('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.OPS_SHEET_ID)+'?fields=sheets.properties.title');
      if(!(meta.sheets||[]).some(x=>x.properties?.title==='가족관리')){
        await googleJson('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.OPS_SHEET_ID)+':batchUpdate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({requests:[{addSheet:{properties:{title:'가족관리'}}}]})});
        await googleJson(opsUrl("'가족관리'!A1:D1")+'?valueInputOption=RAW',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({values:[['가족ID','회원명','가족관계','대표자']]})});
      }
      const values=(await googleJson(opsUrl("'가족관리'!A:D")+'?valueRenderOption=FORMATTED_VALUE')).values||[];
      return {ok:true,records:values.slice(1).filter(r=>r.some(v=>String(v||'').trim())).map(r=>({familyId:String(r[0]||''),name:String(r[1]||''),relationship:String(r[2]||''),isHead:String(r[3]||'')==='TRUE'||String(r[3]||'')==='예'}))};
    }
    case 'hrAutoBuildFamilies':{
      await requireRole(args[0],['관리자']);
      const existing=(await googleJson(opsUrl("'가족관리'!A:D")+'?valueRenderOption=FORMATTED_VALUE')).values||[];
      if(existing.slice(1).some(r=>r.some(v=>String(v||'').trim())))throw new Error('가족관리 시트에 이미 등록된 데이터가 있습니다. 기존 자료를 보호하기 위해 자동 등록을 중단했습니다.');
      const [members,mks]=await Promise.all([opsGet('회원명단'),opsGet('MK 명단')]);
      const mh=members[0]||[],kh=mks[0]||[];
      const ix=(hs,re)=>hs.findIndex(h=>re.test(String(h||'')));
      const ni=ix(mh,/성명|이름/),bi=ix(mh,/지부/),ui=ix(mh,/유닛/);
      const pi=ix(kh,/부모|선교사/),ki=ix(kh,/MK 이름|이름/);
      if(ni<0||bi<0||ui<0)throw new Error('회원명단에서 성명·지부·유닛 열을 확인하지 못했습니다.');
      if(pi<0||ki<0)throw new Error('MK 명단에서 부모(선교사)·MK 이름 열을 확인하지 못했습니다.');
      const clean=v=>String(v??'').trim();
      const people=(members.slice(1).filter(opsHasValues).map(r=>({name:clean(r[ni]),branch:clean(r[bi]),unit:clean(r[ui])})).filter(x=>x.name));
      const byName=new Map(people.map(p=>[p.name,p]));
      const groups=[];
      const unitMap=new Map();
      people.forEach(p=>{if(p.branch&&p.unit){const k=p.branch+'||'+p.unit;if(!unitMap.has(k))unitMap.set(k,[]);unitMap.get(k).push(p.name);}});
      for(const [key,names] of unitMap){const [branch,unit]=key.split('||');groups.push({branch,unit,names:[...new Set(names)],children:new Set()});}
      const assigned=new Set(groups.flatMap(g=>g.names));
      const parentRows=mks.slice(1).filter(opsHasValues).map(r=>({parent:clean(r[pi]),child:clean(r[ki])})).filter(x=>x.parent);
      const splitParent=s=>s.split(/[·ㆍ,/、&]+/).map(x=>x.trim()).filter(Boolean);
      const pairMap=new Map();
      parentRows.forEach(r=>{const pair=splitParent(r.parent);if(pair.length===2&&pair.every(n=>byName.has(n))&&pair.every(n=>!assigned.has(n)))pairMap.set(pair.slice().sort().join('||'),pair);});
      for(const pair of pairMap.values()){groups.push({branch:'기타',unit:'',names:pair,children:new Set()});pair.forEach(n=>assigned.add(n));}
      const nameGroup=new Map();groups.forEach((g,i)=>g.names.forEach(n=>nameGroup.set(n,i)));
      parentRows.forEach(r=>{
        if(!byName.has(r.child))return;
        const parentNames=splitParent(r.parent);
        const ids=new Set(parentNames.map(n=>nameGroup.get(n)).filter(i=>i!==undefined));
        if(ids.size===1){const id=[...ids][0],g=groups[id];if(!g.names.includes(r.child)){g.names.push(r.child);g.children.add(r.child);nameGroup.set(r.child,id);}}
      });
      const records=[];
      groups.forEach((g,i)=>{
        const familyId='F'+String(i+1).padStart(3,'0');
        const head=g.names.find(n=>!g.children.has(n))||g.names[0];
        g.names.forEach(n=>records.push({familyId,name:n,relationship:g.children.has(n)?'자녀':(n===head?'본인':'배우자'),isHead:n===head}));
      });
      if(records.length>500)throw new Error('가족 구성원이 500명을 초과했습니다.');
      await assertFamilyHistorySafe(records);
      const range="'가족관리'!A:D";
      await googleJson(opsUrl(range)+'?valueInputOption=RAW',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({majorDimension:'ROWS',values:[['가족ID','회원명','가족관계','대표자'],...records.map(x=>[x.familyId,x.name,x.relationship,x.isHead?'TRUE':'FALSE'])]})});
      invalidateSheetReadCache();invalidateOpsReadCache();
      return {ok:true,families:groups.length,members:records.length,unassigned:people.filter(p=>!records.some(x=>x.name===p.name)).map(p=>p.name)};
    }
    case 'hrRepairFamilyGroups':{
      await requireRole(args[0],['관리자']);
      const [familyRows,members,mks]=await Promise.all([
        googleJson(opsUrl("'가족관리'!A:D")+'?valueRenderOption=FORMATTED_VALUE'),
        opsGet('회원명단'),opsGet('MK 명단')
      ]);
      const values=familyRows.values||[];
      const records=values.slice(1).filter(r=>r.some(v=>String(v||'').trim())).map(r=>({
        familyId:String(r[0]||''),name:String(r[1]||'').trim(),relationship:String(r[2]||''),isHead:String(r[3]||'')==='TRUE'||String(r[3]||'')==='예'
      })).filter(x=>x.familyId&&x.name);
      if(!records.length)throw new Error('가족관리 데이터가 없습니다. 먼저 가족 자동 등록을 진행하세요.');
      const mh=members[0]||[],kh=mks[0]||[];
      const ix=(hs,re)=>hs.findIndex(h=>re.test(String(h||'')));
      const ni=ix(mh,/성명|이름/),pi=ix(kh,/부모|선교사/);
      if(ni<0||pi<0)throw new Error('회원명단 또는 MK 명단의 이름 열을 확인하지 못했습니다.');
      const roster=new Set(members.slice(1).filter(opsHasValues).map(r=>String(r[ni]||'').trim()).filter(Boolean));
      const splitParent=v=>String(v||'').split(/[·ㆍ,/、&＋+및]+/).map(x=>x.trim()).filter(Boolean);
      const byName=new Map(records.map(x=>[x.name,x]));
      const parentPairs=new Map();
      mks.slice(1).filter(opsHasValues).forEach(r=>{
        const pair=splitParent(r[pi]).filter(n=>roster.has(n));
        if(pair.length===2)parentPairs.set(pair.slice().sort().join('||'),pair);
      });
      const parent=new Map(records.map(x=>[x.familyId,x.familyId]));
      const find=x=>{let p=parent.get(x)||x;while(p!==parent.get(p))p=parent.get(p);let q=x;while(parent.has(q)&&parent.get(q)!==p){const n=parent.get(q);parent.set(q,p);q=n;}return p;};
      let merged=0,added=0;
      for(const pair of parentPairs.values()){
        const a=byName.get(pair[0]),b=byName.get(pair[1]);
        if(a&&b){
          const fa=find(a.familyId),fb=find(b.familyId);
          if(fa!==fb){parent.set(fb,fa);merged++;}
        }else if(a&&!b){records.push({familyId:find(a.familyId),name:pair[1],relationship:'배우자',isHead:false});byName.set(pair[1],records[records.length-1]);added++;}
        else if(b&&!a){records.push({familyId:find(b.familyId),name:pair[0],relationship:'배우자',isHead:false});byName.set(pair[0],records[records.length-1]);added++;}
      }
      const buckets=new Map();
      records.forEach(x=>{const id=find(x.familyId);if(!buckets.has(id))buckets.set(id,[]);buckets.get(id).push(x);});
      const output=[];
      let n=0;
      for(const group of buckets.values()){
        const id=group[0].familyId||'F'+String(++n).padStart(3,'0');
        // A member may have appeared in more than one former family group.
        // Collapse duplicate names after merging, preferring the representative
        // record and preserving child status when any duplicate marks the member as a child.
        const unique=new Map();
        group.forEach(x=>{
          const prev=unique.get(x.name);
          if(!prev)unique.set(x.name,{...x});
          else{
            prev.isHead=prev.isHead||x.isHead;
            if(x.relationship==='자녀')prev.relationship='자녀';
          }
        });
        const members=[...unique.values()];
        let head=members.find(x=>x.isHead)||members.find(x=>x.relationship==='본인')||members[0];
        members.forEach(x=>{
          x.familyId=id;
          x.isHead=x.name===head.name;
          x.relationship=x.name===head.name?'본인':(x.relationship==='자녀'?'자녀':'배우자');
          output.push(x);
        });
      }
      if(output.length>500)throw new Error('가족 구성원이 500명을 초과했습니다.');
      await assertFamilyHistorySafe(output);
      const rows=[['가족ID','회원명','가족관계','대표자'],...output.map(x=>[x.familyId,x.name,x.relationship,x.isHead?'TRUE':'FALSE'])];
      await googleJson(opsUrl("'가족관리'!A:D")+':clear',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({})});
      await googleJson(opsUrl("'가족관리'!A:D")+'?valueInputOption=RAW',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({majorDimension:'ROWS',values:rows})});
      invalidateSheetReadCache();invalidateOpsReadCache();
      return {ok:true,merged,added,families:buckets.size,members:output.length};
    }
    case 'hrSaveFamilies':{
      await requireRole(args[0],['관리자']);
      const records=Array.isArray(args[1])?args[1]:[];
      if(records.length>500)throw new Error('가족 구성원이 너무 많습니다.');
      await assertFamilyHistorySafe(records);
      const meta=await googleJson('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.OPS_SHEET_ID)+'?fields=sheets.properties.title');
      if(!(meta.sheets||[]).some(x=>x.properties?.title==='가족관리')){
        await googleJson('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.OPS_SHEET_ID)+':batchUpdate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({requests:[{addSheet:{properties:{title:'가족관리'}}}]})});
      }
      const rows=[['가족ID','회원명','가족관계','대표자'],...records.map(x=>[String(x.familyId||''),String(x.name||''),String(x.relationship||''),x.isHead?'TRUE':'FALSE'])];
      const range="'가족관리'!A:D";
      await googleJson(opsUrl(range)+':clear',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({})});
      await googleJson(opsUrl(range)+'?valueInputOption=RAW',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({majorDimension:'ROWS',values:rows})});
      invalidateSheetReadCache();invalidateOpsReadCache();
      return {ok:true,count:records.length};
    }
    case 'orgGetOverview':{
      await requireRole(args[0],['관리자']);
      let meta=await opsMeta();
      const existing=new Set((meta.sheets||[]).map(x=>x.properties?.title));
      if(!existing.has('가족관리')){
        await googleJson('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.OPS_SHEET_ID)+':batchUpdate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({requests:[{addSheet:{properties:{title:'가족관리'}}}]})});
        await googleJson(opsUrl("'가족관리'!A1:D1")+'?valueInputOption=RAW',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({values:[['가족ID','회원명','가족관계','대표자']]})});
        invalidateOpsReadCache();
        meta=await opsMeta();
      }
      const names=['운영위원회','지부현황','회원명단','MK 명단'];
      const ranges=[...names.map(n=>opsRange(n,'A1','AZ')),"'가족관리'!A:D"];
      const hasMovement=(meta.sheets||[]).some(x=>x.properties?.title==='유닛이동이력');
      if(hasMovement)ranges.push("'유닛이동이력'!A:J");
      const url='https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.OPS_SHEET_ID)+'/values:batchGet?valueRenderOption=FORMATTED_VALUE&majorDimension=ROWS&'+ranges.map(x=>'ranges='+encodeURIComponent(x)).join('&');
      const data=await googleJson(url),valueRanges=data.valueRanges||[];
      const sections=names.map((name,index)=>{
        const rows=valueRanges[index]?.values||[];
        OPS_READ_CACHE.set(name,{values:rows,expiresAt:Date.now()+OPS_READ_TTL_MS});
        const headers=(rows[0]||[]).map((v,i)=>String(v??'').trim()||('항목 '+(i+1)));
        const records=[];
        for(let i=1;i<rows.length;i++)if(opsHasValues(rows[i]))records.push({rowNumber:i+1,values:headers.map((_,j)=>String(rows[i][j]??''))});
        return {name,headers,records,count:records.length,needsHeaders:!headers.some(v=>String(v||'').trim())};
      });
      const familyRows=valueRanges[4]?.values||[];
      const families=familyRows.slice(1).filter(r=>opsHasValues(r)).map(r=>({familyId:String(r[0]||''),name:String(r[1]||''),relationship:String(r[2]||''),isHead:String(r[3]||'')==='TRUE'||String(r[3]||'')==='예'}));
      let movements=[];
      if(hasMovement){
        const movementRows=valueRanges[5]?.values||[];
        movements=movementRows.slice(1).filter(r=>opsHasValues(r)).map(r=>({id:String(r[0]||''),familyId:String(r[1]||''),type:String(r[2]||''),startDate:String(r[3]||''),endDate:String(r[4]||''),returnDate:String(r[5]||''),backDate:String(r[6]||''),purpose:String(r[7]||''),note:String(r[8]||'')}));
      }
      return {ok:true,sections,families,movements};
    }
    case 'opsDashboardData':{
      await requireRole(args[0],['관리자']);
      const allRows=await opsGetMany(OPS_TAB_NAMES);
      const sections=OPS_TAB_NAMES.map(name=>{
        const rows=allRows[name]||[];
        const rawHeaders=rows[0]||[];
        const headers=rawHeaders.map((v,i)=>String(v??'').trim()||('항목 '+(i+1)));
        const records=[];
        for(let i=1;i<rows.length;i++)if(opsHasValues(rows[i]))records.push({rowNumber:i+1,values:headers.map((_,j)=>String(rows[i][j]??''))});
        return {name,headers,records,count:records.length,needsHeaders:!rawHeaders.some(v=>String(v??'').trim())};
      });
      return {ok:true,sections};
    }
    case 'opsListRows':{
      await requireRole(args[0],['관리자']);
      const name=opsValidateTab(args[1]);
      const rows=await opsGet(name);
      const headers=(rows[0]||[]).map((v,i)=>String(v??'').trim()||('항목 '+(i+1)));
      const records=[];
      for(let i=1;i<rows.length;i++)if(opsHasValues(rows[i]))records.push({rowNumber:i+1,values:headers.map((_,j)=>String(rows[i][j]??''))});
      return {ok:true,name,headers,records,needsHeaders:headers.length===0||!(rows[0]||[]).some(v=>String(v??'').trim()),readOnly:name==='대시보드',matrix:rows.filter(opsHasValues)};
    }
    case 'opsSetHeaders':{
      await requireRole(args[0],['관리자']);
      const name=opsValidateTab(args[1]);
      if(name==='대시보드')throw new Error('대시보드 탭은 요약용으로 열 이름을 설정할 수 없습니다.');
      const headers=Array.isArray(args[2])?args[2].map(v=>String(v??'').trim()).filter(Boolean):[];
      if(!headers.length||headers.length>52)throw new Error('열 이름을 1개 이상, 52개 이하로 입력하세요.');
      if(new Set(headers).size!==headers.length)throw new Error('중복된 열 이름이 있습니다.');
      const rows=await opsGet(name);
      if(rows.some(opsHasValues))throw new Error('이미 데이터가 있어 열 이름을 새로 만들 수 없습니다. 첫 행에 열 이름을 먼저 입력하거나 데이터가 없는 시트에서만 사용하세요.');
      const last=opsLastColumn(headers.length),range=opsQuoteSheet(name)+'!A1:'+last+'1';
      try{
        await googleJson(opsUrl(range)+'?valueInputOption=RAW',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({range,majorDimension:'ROWS',values:[headers]})});
        invalidateSheetReadCache();invalidateOpsReadCache();
      }catch(e){throw opsPermissionError(e);}
      return {ok:true,headers};
    }
    case 'opsCreateRow':{
      await requireRole(args[0],['관리자']);
      const name=opsValidateTab(args[1]);
      if(name==='대시보드')throw new Error('대시보드 탭은 요약용이며 직접 입력할 수 없습니다.');
      const rows=await opsGet(name),headers=rows[0]||[];
      if(!headers.length||!headers.some(v=>String(v??'').trim()))throw new Error('먼저 열 이름을 설정해 주세요.');
      const values=Array.isArray(args[2])?args[2]:[];
      if(name==='업무관리'&&supabaseTasksConfigured())await supabaseTaskCreate(headers.map((_,i)=>values[i]??''));
      else if(name==='사무실 예약')await withReservationMutationLock(async()=>{await validateOfficeReservation(values);await opsAppend(name,headers.map((_,i)=>values[i]??''));});
      else await opsAppend(name,headers.map((_,i)=>values[i]??''));
      return {ok:true};
    }
    case 'opsUpdateRow':{
      await requireRole(args[0],['관리자']);
      const name=opsValidateTab(args[1]);
      if(name==='대시보드')throw new Error('대시보드 탭은 요약용이며 직접 수정할 수 없습니다.');
      const rowNumber=Number(args[2]),values=Array.isArray(args[3])?args[3]:[];
      if(!Number.isInteger(rowNumber)||rowNumber<2)throw new Error('수정할 행 번호가 올바르지 않습니다.');
      const rows=await opsGet(name),headers=rows[0]||[];
      if(!headers.length||rowNumber>rows.length||!opsHasValues(rows[rowNumber-1]))throw new Error('수정할 행을 찾지 못했습니다. 새로고침 후 다시 시도해 주세요.');
      if(name==='업무관리'&&supabaseTasksConfigured())await supabaseTaskUpdate(rowNumber,headers.map((_,i)=>values[i]??''));
      else if(name==='사무실 예약')await withReservationMutationLock(async()=>{await validateOfficeReservation(values,rowNumber);await opsUpdateRow(name,rowNumber,values,headers.length);});
      else await opsUpdateRow(name,rowNumber,values,headers.length);
      return {ok:true};
    }
    case 'opsDeleteRow':{
      await requireRole(args[0],['관리자']);
      const name=opsValidateTab(args[1]);
      if(name==='대시보드')throw new Error('대시보드 탭은 요약용이며 직접 삭제할 수 없습니다.');
      const rowNumber=Number(args[2]);
      if(!Number.isInteger(rowNumber)||rowNumber<2)throw new Error('삭제할 행 번호가 올바르지 않습니다.');
      const rows=await opsGet(name);
      if(rowNumber>rows.length||!opsHasValues(rows[rowNumber-1]))throw new Error('삭제할 행을 찾지 못했습니다. 새로고침 후 다시 시도해 주세요.');
      if(name==='업무관리'&&supabaseTasksConfigured()){
        await supabaseTaskDelete(rowNumber);
        return {ok:true};
      }
      if(name==='회원명단'){
        const headers=rows[0]||[],nameIndex=headers.findIndex(h=>/성명|이름/.test(String(h||'')));
        if(nameIndex<0)throw new Error('회원명단에서 이름 열을 확인하지 못해 안전한 삭제를 진행할 수 없습니다.');
        const memberName=String(rows[rowNumber-1][nameIndex]||'').trim();
        const familyMeta=await googleJson('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(CFG.OPS_SHEET_ID)+'?fields=sheets.properties.title');
        const familySheetExists=(familyMeta.sheets||[]).some(x=>x.properties?.title==='가족관리');
        const movementSheetExists=(familyMeta.sheets||[]).some(x=>x.properties?.title==='유닛이동이력');
        if(familySheetExists&&movementSheetExists){
          const [familyData,movementData]=await Promise.all([
            googleJson(opsUrl("'가족관리'!A:D")+'?valueRenderOption=FORMATTED_VALUE'),
            googleJson(opsUrl("'유닛이동이력'!A:J")+'?valueRenderOption=FORMATTED_VALUE')
          ]);
          const familyIds=new Set((familyData.values||[]).slice(1).filter(r=>String(r[1]||'').trim()===memberName).map(r=>String(r[0]||'').trim()).filter(Boolean));
          const hasHistory=(movementData.values||[]).slice(1).some(r=>familyIds.has(String(r[1]||'').trim())&&r.some(v=>String(v||'').trim()));
          if(hasHistory)throw new Error('이 회원이 속한 가족에는 안식년·임시귀국 이력이 연결되어 있습니다. 이력과 가족관계를 보존하기 위해 회원 삭제를 차단했습니다.');
        }
      }
      await opsClearRow(name,rowNumber);
      return {ok:true};
    }

    default:throw new Error('지원하지 않는 요청입니다.');
  }
}

async function readJsonLimited(request,maxBytes=2*1024*1024){
  const declared=Number(request.headers.get('content-length')||0);
  if(declared>maxBytes){const error=new Error('요청 본문이 허용 크기(2 MiB)를 초과했습니다.');error.status=413;throw error;}
  if(!request.body)return {};
  const reader=request.body.getReader(),chunks=[];
  let total=0;
  try{
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      total+=value.byteLength;
      if(total>maxBytes){
        try{await reader.cancel();}catch(_){}
        const error=new Error('요청 본문이 허용 크기(2 MiB)를 초과했습니다.');error.status=413;throw error;
      }
      chunks.push(value);
    }
  }finally{try{reader.releaseLock();}catch(_){}}
  const bytes=new Uint8Array(total);let offset=0;
  for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
  return JSON.parse(new TextDecoder().decode(bytes));
}

async function handleApi(request,env,ctx){
  try{
    config(env);
    if(!CFG.SHEET_ID||!CFG.ROOT_FOLDER_ID||!CFG.SA_EMAIL||!CFG.SA_PRIVATE_KEY||!CFG.SESSION_SECRET)return jsonResponse({ok:false,message:'Cloudflare Worker Secret/Variable 설정이 아직 완료되지 않았습니다.'},500);
    const body=await readJsonLimited(request);const result=await api(String(body.action||''),Array.isArray(body.args)?body.args:[],ctx);return jsonResponse(result);
  }catch(e){return jsonResponse({ok:false,message:String(e?.message||e)},Number(e?.status)||400);}
}

export default {
  async fetch(request,env,ctx){
    CFG=config(env);
    const url=new URL(request.url);
    if(url.pathname==='/manifest.webmanifest')return new Response(JSON.stringify({id:'/',name:'GMC Mission Archive',short_name:'GMC Archive',description:'GMC 선교 자료 아카이브',start_url:'/',scope:'/',display:'standalone',background_color:'#f5f7f9',theme_color:'#17344f',icons:[{src:'/icon.svg',sizes:'any',type:'image/svg+xml',purpose:'any maskable'}]}),{headers:{'content-type':'application/manifest+json; charset=UTF-8','cache-control':'public, max-age=3600'}});
    if(url.pathname==='/icon.svg')return new Response("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 512 512\">\n  <title>GMC Achieve</title>\n  <defs>\n    <linearGradient id=\"paper\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n      <stop offset=\"0\" stop-color=\"#ffffff\"/>\n      <stop offset=\"1\" stop-color=\"#f9fbfd\"/>\n    </linearGradient>\n    <linearGradient id=\"navy\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">\n      <stop offset=\"0\" stop-color=\"#1c3b5b\"/>\n      <stop offset=\"1\" stop-color=\"#102944\"/>\n    </linearGradient>\n  </defs>\n  <rect width=\"512\" height=\"512\" rx=\"112\" fill=\"url(#paper)\"/>\n  <text x=\"256\" y=\"282\" text-anchor=\"middle\" font-family=\"Georgia, 'Times New Roman', serif\" font-size=\"170\" font-weight=\"700\" letter-spacing=\"-7\" fill=\"url(#navy)\">GMC</text>\n  <g fill=\"none\" stroke=\"#667789\" stroke-width=\"2.5\">\n    <path d=\"M91 331H151\"/>\n    <path d=\"M361 331H421\"/>\n  </g>\n  <text x=\"256\" y=\"344\" text-anchor=\"middle\" font-family=\"Arial, Helvetica, sans-serif\" font-size=\"36\" font-weight=\"500\" letter-spacing=\"12\" fill=\"#596b7e\">ACHIEVE</text>\n</svg>",{headers:{'content-type':'image/svg+xml','cache-control':'public, max-age=86400'}});
    if(url.pathname==='/sw.js')return new Response("const CACHE='gmc-archive-shell-v1';const SHELL=['/','/manifest.webmanifest','/icon.svg'];self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('gmc-archive-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin||u.pathname==='/api'||u.pathname.startsWith('/api/'))return;if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(CACHE).then(k=>k.put('/',c));}return x;}).catch(()=>caches.match('/')));return;}if(SHELL.includes(u.pathname))e.respondWith(fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(CACHE).then(k=>k.put(r,c));}return x;}).catch(()=>caches.match(r)));});",{headers:{'content-type':'application/javascript; charset=UTF-8','cache-control':'no-cache'}});
    if(url.pathname==='/'||url.pathname==='/index.html')return new Response(INDEX_HTML,{headers:{'content-type':'text/html; charset=UTF-8','cache-control':'no-store'}});
    if(url.pathname==='/oauth/start')return oauthStart(request);
    if(url.pathname==='/oauth/callback')return oauthCallback(request);
    if(url.pathname.startsWith('/download/')){try{const id=decodeURIComponent(url.pathname.slice('/download/'.length));if(!id||id.length>128||/[/?#]/.test(id))return new Response('잘못된 자료 ID입니다.',{status:400});const token=url.searchParams.get('token')||'';const user=await session(token);const material=await findMaterial(id);if(!material||material.status!=='공개')return new Response('자료를 찾을 수 없습니다.',{status:404});const accessToken=await getDriveAccessToken();const headers=new Headers({Authorization:'Bearer '+accessToken});const range=request.headers.get('Range');if(range)headers.set('Range',range);const upstream=await fetch('https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(material.driveId)+'?alt=media',{headers});if(!upstream.ok){const detail=await upstream.text();let message='Google Drive 파일 다운로드에 실패했습니다.';try{message=JSON.parse(detail)?.error?.message||message}catch(_){}return new Response(message,{status:upstream.status===404?404:502,headers:{'content-type':'text/plain; charset=UTF-8','cache-control':'no-store'}});}const filename=String(material.fileName||'download').replace(/[\\r\\n"]/g,'_');const responseHeaders=new Headers({'Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent(filename),'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'});responseHeaders.set('Content-Type',upstream.headers.get('Content-Type')||'application/octet-stream');for(const key of ['Content-Length','Content-Range','Accept-Ranges']){const value=upstream.headers.get(key);if(value)responseHeaders.set(key,value);}return new Response(upstream.body,{status:upstream.status,headers:responseHeaders});}catch(e){return new Response(String(e?.message||'다운로드 요청을 처리하지 못했습니다.'),{status:401,headers:{'content-type':'text/plain; charset=UTF-8','cache-control':'no-store'}});}}
    if(url.pathname==='/api/health')return jsonResponse({ok:true,service:'gmc-worker',version:'v35-supabase-tasks',tasksDatabase:supabaseTasksConfigured()?'supabase':'google-sheets'});
    if(url.pathname==='/api'){if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{'access-control-allow-origin':'https://gmc-mission-archive-mm.netlify.app','access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'Content-Type'}});if(request.method!=='POST')return jsonResponse({ok:false,message:'POST only'},405);return handleApi(request,env,ctx);}
    return new Response('Not Found',{status:404});
  }
};

// GitHub Actions deployment test marker - keep vars
