/* رفيق الفريد – «الصف والمعلم»: لوحة المعلم، الانضمام إلى صف برمز، الإعلانات، والمحادثة الفورية.
   يعتمد على Firebase (Authentication + Firestore). الإعدادات في firebase-config.js والقواعد في firestore.rules. */
(function(){
'use strict';
const R=window.RAFIQ;if(!R)return;
const {V,$,esc,ico,toast,num}=R;
const CFG=window.RAFIQ_FIREBASE;
const ON=!!(CFG&&CFG.apiKey&&CFG.projectId);
const FBV='10.12.2';
const FLAG='rafiq.fb.on',TSEL='rafiq.tclass',SEEN='rafiq.tseen';
const ls={get:k=>{try{return localStorage.getItem(k);}catch(e){return null;}},set:(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}},del:k=>{try{localStorage.removeItem(k);}catch(e){}}};

/* ---------- styles ---------- */
const css=`
.cls-auth{max-width:440px;margin-inline:auto}
.cls-auth label{display:block;font-weight:700;font-size:.9rem;margin:10px 0 4px}
.cls-tabs{display:flex;gap:6px;background:var(--soft);padding:4px;border-radius:12px}
.cls-tabs button{flex:1;border:0;background:transparent;border-radius:9px;padding:8px;font:inherit;font-weight:700;color:var(--muted);cursor:pointer}
.cls-tabs button.on{background:var(--card);color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.12)}
.cls-err{color:#D03B3B;font-size:.88rem;min-height:1.2em}
.cls-code{font:800 2rem/1 ui-monospace,Consolas,monospace;letter-spacing:.18em;direction:ltr;background:rgba(255,255,255,.14);padding:10px 16px;border-radius:12px;display:inline-block}
.chat{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--card)}
.chat-log{height:min(52vh,420px);overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:8px;background:var(--soft)}
.msg{max-width:80%;padding:8px 12px;border-radius:14px;background:var(--card);border:1px solid var(--line);white-space:pre-wrap;word-wrap:break-word;align-self:flex-end}
.msg.me{align-self:flex-start;background:var(--accent,#26336F);color:#fff;border-color:transparent}
.msg small{display:block;font-size:.72rem;opacity:.7;margin-top:3px}
.chat-in{display:flex;gap:8px;padding:10px;border-top:1px solid var(--line)}
.chat-in textarea{flex:1;resize:none;min-height:42px;max-height:120px;font:inherit}
.cls-tbl{width:100%;border-collapse:collapse;font-size:.9rem}
.cls-tbl th,.cls-tbl td{padding:9px 8px;border-bottom:1px solid var(--line);text-align:start;white-space:nowrap}
.cls-tbl th{color:var(--muted);font-weight:700;font-size:.8rem}
.cls-tbl tr.pick{cursor:pointer}.cls-tbl tr.pick:hover td{background:var(--soft)}
.cls-tbl tr.sel td{background:var(--soft)}
.cls-scroll{overflow-x:auto}
.cls-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}
.cls-stats div{background:var(--soft);border-radius:12px;padding:12px}
.cls-stats b{display:block;font-size:1.4rem}
.cls-dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#D03B3B;margin-inline-start:6px}
.post{border-inline-start:3px solid var(--accent,#26336F);padding:6px 12px;background:var(--soft);border-radius:8px;white-space:pre-wrap}
.post small{display:block;color:var(--muted);font-size:.75rem;margin-top:4px}
.sbar{display:grid;grid-template-columns:110px 1fr 44px;gap:8px;align-items:center;font-size:.85rem}
.sbar .bar{height:8px}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* ---------- firebase ---------- */
let fb=null,auth=null,db=null,me=null,ready=null,subs=[];
const clearSubs=()=>{subs.forEach(u=>{try{u();}catch(e){}});subs=[];};
window.addEventListener('hashchange',clearSubs);
const TS=()=>fb.firestore.FieldValue.serverTimestamp();
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('net'));document.head.appendChild(s);});}
function init(){
  if(ready)return ready;
  ready=(async()=>{
    const base='https://cdn.jsdelivr.net/npm/firebase@'+FBV+'/';
    if(!window.firebase)await loadScript(base+'firebase-app-compat.js');
    await Promise.all([loadScript(base+'firebase-auth-compat.js'),loadScript(base+'firebase-firestore-compat.js')]);
    fb=window.firebase;if(!fb.apps.length)fb.initializeApp(CFG);
    auth=fb.auth();auth.languageCode='ar';db=fb.firestore();
    await new Promise(res=>{let first=true;auth.onAuthStateChanged(async u=>{try{await loadMe(u);}catch(e){console.error(e);}if(first){first=false;res();}else rerender();});});
  })();
  ready.catch(()=>{ready=null;});
  return ready;
}
async function loadMe(u){
  if(!u){me=null;ls.del(FLAG);return;}
  const d=await db.doc('users/'+u.uid).get();
  me=d.exists?Object.assign({uid:u.uid,email:u.email},d.data()):null;
  if(me){ls.set(FLAG,'1');ls.set('rafiq.fb.had','1');}
}
const onPage=()=>/^#(class|teacher)/.test(location.hash);
function rerender(){if(onPage())R.route(true);}

/* ---------- helpers ---------- */
const when=t=>{if(!t||!t.toDate)return'الآن';const d=t.toDate(),now=new Date();const sameDay=d.toDateString()===now.toDateString();return d.toLocaleString('ar-JO',sameDay?{hour:'numeric',minute:'2-digit'}:{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});};
const ago=t=>{if(!t||!t.toDate)return'—';const m=Math.round((Date.now()-t.toDate())/6e4);if(m<2)return'الآن';if(m<60)return'قبل '+num(m)+' دقيقة';const h=Math.round(m/60);if(h<24)return'قبل '+num(h)+' ساعة';return'قبل '+num(Math.round(h/24))+' يوم';};
const ERR={'auth/invalid-credential':'البريد أو كلمة المرور غير صحيحة','auth/wrong-password':'كلمة المرور غير صحيحة','auth/user-not-found':'لا يوجد حساب بهذا البريد','auth/email-already-in-use':'هذا البريد مسجّل مسبقًا، اختر «تسجيل الدخول»','auth/weak-password':'كلمة المرور قصيرة، استخدم ٦ أحرف على الأقل','auth/invalid-email':'صيغة البريد غير صحيحة','auth/network-request-failed':'لا يوجد اتصال بالإنترنت','auth/too-many-requests':'محاولات كثيرة، انتظر قليلًا ثم أعد المحاولة','permission-denied':'لا تملك صلاحية لهذه العملية','unavailable':'لا يوجد اتصال بالإنترنت'};
const errMsg=e=>{const c=(e&&e.code)||'';if(ERR[c])return ERR[c];
  if(/api-key|configuration-not-found|operation-not-allowed|invalid-api/.test(c))return 'إعداد Firebase غير مكتمل: تأكد من الإعدادات وتفعيل الدخول بالبريد وكلمة المرور';
  if(e)console.warn('[classroom]',c,e.message);return 'حدث خطأ، حاول مرة أخرى';};
const box=(id,inner)=>`<div class="stack" id="${id}">${inner}</div>`;
const loading='<div class="empty">جارٍ التحميل…</div>';
function band(eyebrow,title,sub,b1,b2,extra=''){return `<div class="band stack" style="gap:8px;--b1:${b1};--b2:${b2}"><span class="eyebrow">${eyebrow}</span><h1 style="color:#fff">${title}</h1>${sub?`<p class="muted">${sub}</p>`:''}${extra}</div>`;}
function setupCard(){return `<div class="card stack" style="gap:10px"><h3>هذه الميزة بانتظار التفعيل</h3><p class="muted">ميزة الصف والمحادثة مع المعلم تحتاج إلى ربط التطبيق بخدمة Firebase المجانية. بعد أن يضيف صاحب التطبيق إعدادات المشروع في ملف <b dir="ltr">firebase-config.js</b> ستعمل هنا تلقائيًّا.</p><p class="small muted">باقي أقسام التطبيق تعمل كالمعتاد دون إنترنت.</p></div>`;}
function offlineCard(){return `<div class="card stack" style="gap:10px"><h3>تحتاج اتصالًا بالإنترنت</h3><p class="muted">الصف والمحادثة يعملان عبر الإنترنت. اتصل ثم أعد المحاولة.</p><div><button class="btn pri" onclick="location.reload()">إعادة المحاولة</button></div></div>`;}

/* ---------- progress summary (student → teacher) ---------- */
function summary(){
  const S=R.S();const subj={};let t=0,d=0;
  R.SUBJECTS.forEach(s=>{const p=R.subjProgress(s);subj[s.id]=p.p;t+=p.t;d+=p.d;});
  const mk=Object.values(S.mock||{});const bs=Object.values(S.best||{});
  const lim=new Date();lim.setDate(lim.getDate()-6);const lk=R.dayKey(lim);
  return {pct:t?Math.round(d/t*100):0,done:d,total:t,subj,
    mockAvg:mk.length?Math.round(mk.reduce((a,m)=>a+(+m.best||0),0)/mk.length):null,mockCount:mk.length,
    quizAvg:bs.length?Math.round(bs.reduce((a,b)=>a+(+b||0),0)/bs.length):null,
    wrong:Object.keys(S.wrong||{}).length,streak:R.streakNow(),days7:Object.keys(S.days||{}).filter(k=>k>=lk).length};
}
let lastSync=0;
async function syncProgress(force){
  if(!me||me.role!=='student'||!me.classCode)return false;
  if(!force&&Date.now()-lastSync<60000)return false;
  lastSync=Date.now();
  await db.doc(`classes/${me.classCode}/students/${me.uid}`).set({name:me.name,progress:summary(),lastActive:TS()},{merge:true});
  return true;
}
if(ON&&ls.get(FLAG)==='1'){
  init().then(()=>syncProgress()).catch(()=>{});
  setInterval(()=>{if(me)syncProgress().catch(()=>{});},180000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&me)syncProgress(true).catch(()=>{});});
}

/* ---------- sign in / sign up ---------- */
const firstTime=()=>ls.get('rafiq.fb.had')!=='1';
function authForm(role){
  const up=firstTime();
  return `<div class="card stack cls-auth" style="gap:6px">
    <h3 style="margin:0 0 6px">${up?'أنشئ حسابك للبدء':'سجّل الدخول إلى حسابك'}</h3>
    <div class="cls-tabs" id="aTabs"><button data-m="up" class="${up?'on':''}">إنشاء حساب جديد</button><button data-m="in" class="${up?'':'on'}">لدي حساب: دخول</button></div>
    <div id="aUp" ${up?'':'hidden'}><label>أنا</label><div class="row" id="aRole"><span class="chip ${role==='student'?'on':''}" data-r="student">طالب</span><span class="chip ${role==='teacher'?'on':''}" data-r="teacher">معلم</span></div>
    <label for="aName">الاسم الكامل</label><input class="inp" id="aName" maxlength="60" autocomplete="name"></div>
    <label for="aEmail">البريد الإلكتروني</label><input class="inp" id="aEmail" type="email" dir="ltr" autocomplete="email">
    <label for="aPass">كلمة المرور</label><input class="inp" id="aPass" type="password" dir="ltr" autocomplete="current-password">
    <div class="cls-err" id="aErr"></div>
    <div class="row"><button class="btn pri" id="aGo">${up?'إنشاء الحساب':'دخول'}</button><a href="#" class="small muted" id="aForgot">نسيت كلمة المرور؟</a></div>
    <p class="small muted" style="margin:6px 0 0">يحتاج المعلم والطالب كلٌّ إلى حسابه الخاص. لا يرى المعلم إلا طلاب صفوفه.</p></div>`;
}
function bindAuth(defRole){
  let mode=firstTime()?'up':'in',role=defRole;
  const err=m=>{$('#aErr').textContent=m||'';};
  document.querySelectorAll('#aTabs button').forEach(b=>b.onclick=()=>{mode=b.dataset.m;document.querySelectorAll('#aTabs button').forEach(x=>x.classList.toggle('on',x===b));$('#aUp').hidden=mode!=='up';$('#aGo').textContent=mode==='up'?'إنشاء الحساب':'دخول';$('#aPass').autocomplete=mode==='up'?'new-password':'current-password';err();});
  document.querySelectorAll('#aRole .chip').forEach(c=>c.onclick=()=>{role=c.dataset.r;document.querySelectorAll('#aRole .chip').forEach(x=>x.classList.toggle('on',x===c));});
  $('#aForgot').onclick=async e=>{e.preventDefault();const em=$('#aEmail').value.trim();if(!em){err('اكتب بريدك أولًا ثم اضغط «نسيت كلمة المرور»');return;}try{await auth.sendPasswordResetEmail(em);toast('أرسلنا رابط إعادة التعيين إلى بريدك');}catch(x){err(errMsg(x));}};
  $('#aGo').onclick=async()=>{
    const em=$('#aEmail').value.trim(),pw=$('#aPass').value,nm=($('#aName').value||'').trim();
    if(!em||!pw){err('اكتب البريد وكلمة المرور');return;}
    if(mode==='up'&&nm.length<3){err('اكتب اسمك الكامل');return;}
    $('#aGo').disabled=true;err();
    try{
      if(mode==='up'){
        const c=await auth.createUserWithEmailAndPassword(em,pw);
        await db.doc('users/'+c.user.uid).set({name:nm,role,createdAt:TS()});
        await loadMe(c.user);
      }else{await auth.signInWithEmailAndPassword(em,pw);await loadMe(auth.currentUser);}
      if(me&&me.role==='teacher'&&location.hash!=='#teacher')location.hash='teacher';
      else if(me&&me.role==='student'&&location.hash!=='#class')location.hash='class';
      else R.route(true);
    }catch(x){err(errMsg(x));$('#aGo').disabled=false;}
  };
}
async function signOut(){clearSubs();await auth.signOut();me=null;ls.del(FLAG);R.route(true);}

/* ---------- chat ---------- */
function chatBox(id){return `<div class="chat" id="${id}"><div class="chat-log" id="${id}Log">${loading}</div><div class="chat-in"><textarea class="inp" id="${id}Txt" maxlength="1000" rows="1" placeholder="اكتب رسالتك…"></textarea><button class="btn pri" id="${id}Send">إرسال</button></div></div>`;}
function bindChat(id,code,sid,studentName){
  const log=$('#'+id+'Log'),txt=$('#'+id+'Txt');if(!log)return;
  const col=db.collection(`classes/${code}/chats/${sid}/messages`);
  const u=col.orderBy('at').limitToLast(200).onSnapshot(q=>{
    if(!q.size){log.innerHTML='<div class="empty small">لا رسائل بعد. ابدأ المحادثة.</div>';return;}
    log.innerHTML=q.docs.map(d=>{const m=d.data();const mine=m.from===me.uid;return `<div class="msg ${mine?'me':''}">${esc(m.text||'')}<small>${mine?'أنت':esc(m.name||'')} · ${when(m.at)}</small></div>`;}).join('');
    log.scrollTop=log.scrollHeight;
    if(me.role==='teacher')markSeen(code,sid);
  },e=>{log.innerHTML=`<div class="empty small">${errMsg(e)}</div>`;});
  subs.push(u);
  const send=async()=>{
    const t=txt.value.trim();if(!t)return;txt.value='';
    try{
      await col.add({from:me.uid,role:me.role,name:me.name,text:t.slice(0,1000),at:TS()});
      const meta={lastText:t.slice(0,120),lastAt:TS(),lastFrom:me.role};
      if(me.role==='student')meta.studentName=me.name;
      await db.doc(`classes/${code}/chats/${sid}`).set(meta,{merge:true});
    }catch(e){txt.value=t;toast(errMsg(e));}
  };
  $('#'+id+'Send').onclick=send;
  txt.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}};
}
const seenMap=()=>{try{return JSON.parse(ls.get(SEEN)||'{}');}catch(e){return{};}};
function markSeen(code,sid){const m=seenMap();m[code+'/'+sid]=Date.now();ls.set(SEEN,JSON.stringify(m));const dot=document.querySelector(`[data-unread="${sid}"]`);if(dot)dot.remove();}

/* ---------- posts (announcements) ---------- */
function bindPosts(code,elId,canDelete){
  const el=$('#'+elId);if(!el)return;
  const u=db.collection(`classes/${code}/posts`).orderBy('at','desc').limit(20).onSnapshot(q=>{
    el.innerHTML=q.size?q.docs.map(d=>{const p=d.data();return `<div class="post">${esc(p.text||'')}<small>${when(p.at)}${canDelete?` · <a href="#" data-del="${d.id}">حذف</a>`:''}</small></div>`;}).join(''):'<div class="small muted">لا إعلانات بعد.</div>';
    if(canDelete)el.querySelectorAll('[data-del]').forEach(a=>a.onclick=async e=>{e.preventDefault();if(confirm('حذف هذا الإعلان؟'))try{await db.doc(`classes/${code}/posts/${a.dataset.del}`).delete();}catch(x){toast(errMsg(x));}});
  },e=>{el.innerHTML=`<div class="small muted">${errMsg(e)}</div>`;});
  subs.push(u);
}

/* ================= student page ================= */
V.class=()=>{setTimeout(renderClass);return box('clsBox',band('الصف والمعلم','صفّي ومحادثة المعلم','انضم إلى صف معلمك برمز الصف، وتابع إعلاناته، وتحدّث معه مباشرة.','#7A3FD1','#3A1670')+'<div id="clsBody">'+loading+'</div>');};
async function renderClass(){
  const body=$('#clsBody');if(!body)return;
  if(!ON){body.innerHTML=setupCard();return;}
  try{await init();}catch(e){body.innerHTML=offlineCard();return;}
  if(!$('#clsBody'))return;
  if(!me){body.innerHTML=authForm('student');bindAuth('student');return;}
  if(me.role==='teacher'){body.innerHTML=`<div class="card stack" style="gap:10px"><h3>أنت مسجّل كمعلم</h3><p class="muted">صفوفك وطلابك ومحادثاتهم في لوحة المعلم.</p><div class="row"><a class="btn pri" href="#teacher">${ico('teach')}افتح لوحة المعلم</a><button class="btn" id="sOut">تسجيل الخروج</button></div></div>`;$('#sOut').onclick=signOut;return;}
  if(me.classCode){
    let cls=null,mine=null;
    try{[cls,mine]=await Promise.all([db.doc('classes/'+me.classCode).get(),db.doc(`classes/${me.classCode}/students/${me.uid}`).get()]);}catch(e){body.innerHTML=offlineCard();return;}
    if(!cls.exists||!mine.exists){await db.doc('users/'+me.uid).update({classCode:fb.firestore.FieldValue.delete()}).catch(()=>{});delete me.classCode;toast(cls.exists?'لم تعد عضوًا في الصف السابق':'الصف السابق لم يعد موجودًا');}
    else{
      const c=cls.data(),code=me.classCode;
      body.innerHTML=`<div class="stack">
        <div class="card row" style="justify-content:space-between"><div><b style="font-size:1.15rem">${esc(c.name||'صفّي')}</b><div class="small muted">المعلم: ${esc(c.teacherName||'')} · رمز الصف <b dir="ltr">${esc(code)}</b></div></div>
        <div class="row"><button class="btn" id="sSync">${ico('reset')}أرسل تقدّمي للمعلم</button><button class="btn" id="sLeave">مغادرة الصف</button><button class="btn" id="sOut">خروج</button></div></div>
        <div class="grid2" style="align-items:start"><div class="card stack" style="gap:10px"><h3>${ico('chat')} محادثة المعلم</h3>${chatBox('sc')}<p class="small muted" style="margin:0">المحادثة خاصة بينك وبين معلمك فقط.</p></div>
        <div class="card stack" style="gap:10px"><h3>إعلانات الصف</h3><div class="stack" style="gap:8px" id="sPosts">${loading}</div><p class="small muted" style="margin:0">يرى معلمك نسبة إنجازك ونتائج امتحاناتك التجريبية وعدد أخطائك فقط، ليتابعك ويساعدك.</p></div></div></div>`;
      bindChat('sc',code,me.uid,me.name);bindPosts(code,'sPosts',false);
      syncProgress(true).catch(()=>{});
      $('#sSync').onclick=async()=>{try{await syncProgress(true);toast('وصل تقدّمك إلى المعلم ✓');}catch(e){toast(errMsg(e));}};
      $('#sLeave').onclick=async()=>{if(!confirm('مغادرة الصف؟ ستُحذف بياناتك من لوحة المعلم.'))return;try{clearSubs();await db.doc(`classes/${code}/students/${me.uid}`).delete();await db.doc('users/'+me.uid).update({classCode:fb.firestore.FieldValue.delete()});delete me.classCode;R.route(true);}catch(e){toast(errMsg(e));}};
      $('#sOut').onclick=signOut;
      return;
    }
  }
  body.innerHTML=`<div class="card stack cls-auth" style="gap:10px"><h3>انضم إلى صفّك</h3><p class="muted" style="margin:0">اطلب من معلمك رمز الصف (٦ خانات) واكتبه هنا.</p><input class="inp" id="jCode" dir="ltr" maxlength="6" placeholder="ABC234" style="font:700 1.4rem ui-monospace,Consolas,monospace;letter-spacing:.2em;text-align:center;text-transform:uppercase"><div class="cls-err" id="jErr"></div><div class="row"><button class="btn pri" id="jGo">انضم</button><button class="btn" id="sOut">تسجيل الخروج</button></div><p class="small muted" style="margin:0">مرحبًا ${esc(me.name)}</p></div>`;
  $('#sOut').onclick=signOut;
  $('#jGo').onclick=async()=>{
    const code=$('#jCode').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');
    if(code.length!==6){$('#jErr').textContent='الرمز يتكون من ٦ خانات';return;}
    $('#jGo').disabled=true;
    try{
      const c=await db.doc('classes/'+code).get();
      if(!c.exists){$('#jErr').textContent='لا يوجد صف بهذا الرمز، تأكد منه مع معلمك';$('#jGo').disabled=false;return;}
      await db.doc(`classes/${code}/students/${me.uid}`).set({name:me.name,joinedAt:TS(),progress:summary(),lastActive:TS()});
      await db.doc('users/'+me.uid).update({classCode:code});
      me.classCode=code;toast('انضممت إلى '+(c.data().name||'الصف'));R.route(true);
    }catch(e){$('#jErr').textContent=errMsg(e);$('#jGo').disabled=false;}
  };
}

/* ================= teacher page ================= */
V.teacher=()=>{setTimeout(renderTeacher);return box('tBox',band('للمعلمين','لوحة المعلم','أنشئ صفًّا، شارك رمزه مع طلابك، وتابع تقدّمهم وراسلهم من مكان واحد.','#0F7A5C','#063B2C')+'<div id="tBody">'+loading+'</div>');};
const CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode=()=>Array.from({length:6},()=>CH[Math.random()*CH.length|0]).join('');
async function renderTeacher(){
  const body=$('#tBody');if(!body)return;
  if(!ON){body.innerHTML=setupCard();return;}
  try{await init();}catch(e){body.innerHTML=offlineCard();return;}
  if(!$('#tBody'))return;
  if(!me){body.innerHTML=authForm('teacher');bindAuth('teacher');return;}
  if(me.role!=='teacher'){body.innerHTML=`<div class="card stack" style="gap:10px"><h3>هذه اللوحة للمعلمين</h3><p class="muted">حسابك حساب طالب. صفّك ومحادثة معلمك في صفحة «صفّي».</p><div class="row"><a class="btn pri" href="#class">${ico('chat')}صفّي ومحادثة المعلم</a><button class="btn" id="sOut">تسجيل الخروج</button></div></div>`;$('#sOut').onclick=signOut;return;}
  let classes=[];
  try{const q=await db.collection('classes').where('teacherUid','==',me.uid).get();classes=q.docs.map(d=>Object.assign({code:d.id},d.data())).sort((a,b)=>(a.name||'').localeCompare(b.name||'','ar'));}catch(e){body.innerHTML=offlineCard();return;}
  let sel=ls.get(TSEL);if(!classes.some(c=>c.code===sel))sel=classes[0]&&classes[0].code;
  const cur=classes.find(c=>c.code===sel);
  body.innerHTML=`<div class="stack">
    <div class="card row" style="justify-content:space-between"><div class="row" id="tCls">${classes.map(c=>`<span class="chip ${c.code===sel?'on':''}" data-c="${c.code}">${esc(c.name)}</span>`).join('')||'<span class="muted">لا صفوف بعد، أنشئ صفّك الأول.</span>'}</div>
    <div class="row"><input class="inp" id="tNew" maxlength="40" placeholder="اسم صف جديد، مثل: العاشر أ" style="width:auto;min-width:200px"><button class="btn pri" id="tAdd">إنشاء صف</button><button class="btn" id="sOut">خروج</button></div></div>
    ${cur?`<div class="band row" style="justify-content:space-between;--b1:#0F7A5C;--b2:#063B2C"><div class="stack" style="gap:6px"><b style="font-size:1.2rem">${esc(cur.name)}</b><span class="muted">شارك هذا الرمز مع طلابك ليضيفوه من صفحة «صفّي».</span></div><div class="row"><span class="cls-code">${esc(cur.code)}</span><button class="btn" id="tCopy">انسخ الرمز</button></div></div>
    <div class="cls-stats" id="tStats"></div>
    <div class="card stack" style="gap:10px"><h3>الطلاب</h3><div class="cls-scroll"><table class="cls-tbl"><thead><tr><th>الطالب</th><th>الإنجاز</th><th>الدروس</th><th>الامتحانات التجريبية</th><th>الاختبارات القصيرة</th><th>الأخطاء</th><th>أيام النشاط (٧)</th><th>آخر نشاط</th><th></th></tr></thead><tbody id="tStu"><tr><td colspan="9">${loading}</td></tr></tbody></table></div><p class="small muted" style="margin:0">اضغط على اسم طالب لعرض تفاصيله ومراسلته.</p></div>
    <div class="grid2" style="align-items:start"><div class="card stack" style="gap:10px" id="tDetail"><h3>${ico('chat')} المحادثات</h3><div class="stack" style="gap:6px" id="tChats">${loading}</div></div>
    <div class="card stack" style="gap:10px"><h3>إعلانات الصف</h3><textarea class="inp" id="tPost" rows="3" maxlength="1000" placeholder="اكتب إعلانًا يراه كل طلاب الصف، مثل موعد امتحان أو واجب…"></textarea><div><button class="btn pri" id="tPostGo">انشر الإعلان</button></div><div class="stack" style="gap:8px" id="tPosts">${loading}</div></div></div>`:''}
  </div>`;
  $('#sOut').onclick=signOut;
  document.querySelectorAll('#tCls .chip').forEach(c=>c.onclick=()=>{ls.set(TSEL,c.dataset.c);clearSubs();R.route(true);});
  $('#tAdd').onclick=async()=>{
    const name=$('#tNew').value.trim();if(name.length<2){toast('اكتب اسم الصف');return;}
    $('#tAdd').disabled=true;
    try{let code,tries=0;do{code=newCode();tries++;}while(tries<5&&(await db.doc('classes/'+code).get()).exists);
      await db.doc('classes/'+code).set({name,teacherUid:me.uid,teacherName:me.name,createdAt:TS()});
      ls.set(TSEL,code);toast('أُنشئ الصف، رمزه '+code);clearSubs();R.route(true);
    }catch(e){toast(errMsg(e));$('#tAdd').disabled=false;}
  };
  if(!cur)return;
  const code=cur.code;
  $('#tCopy').onclick=()=>{try{navigator.clipboard.writeText(code).then(()=>toast('نُسخ الرمز'),()=>toast(code));}catch(e){toast(code);}};
  $('#tPostGo').onclick=async()=>{const t=$('#tPost').value.trim();if(!t)return;try{await db.collection(`classes/${code}/posts`).add({text:t.slice(0,1000),at:TS()});$('#tPost').value='';toast('نُشر الإعلان');}catch(e){toast(errMsg(e));}};
  bindPosts(code,'tPosts',true);
  let students={},chats={},openSid=null;
  const drawChats=()=>{
    const el=$('#tChats');if(!el||openSid)return;
    const seen=seenMap();
    const ids=Object.keys(students).sort((a,b)=>((chats[b]&&chats[b].lastAt&&chats[b].lastAt.toMillis())||0)-((chats[a]&&chats[a].lastAt&&chats[a].lastAt.toMillis())||0));
    el.innerHTML=ids.length?ids.map(id=>{const c=chats[id];const unread=c&&c.lastFrom==='student'&&c.lastAt&&c.lastAt.toMillis()>(seen[code+'/'+id]||0);return `<a href="#" class="res" data-open="${id}" style="padding:10px 12px"><b>${esc(students[id].name||'')}${unread?`<span class="cls-dot" data-unread="${id}"></span>`:''}</b><div class="small muted">${c?esc(c.lastText||'')+' · '+ago(c.lastAt):'لا رسائل بعد'}</div></a>`;}).join(''):'<div class="small muted">لم ينضم أي طالب بعد.</div>';
    el.querySelectorAll('[data-open]').forEach(a=>a.onclick=e=>{e.preventDefault();openStudent(a.dataset.open);});
  };
  let chatUnsub=null;
  const openStudent=sid=>{
    const s=students[sid];if(!s)return;openSid=sid;
    if(chatUnsub){chatUnsub();subs=subs.filter(x=>x!==chatUnsub);}
    const p=s.progress||{};
    const bars=R.SUBJECTS.map(x=>{const v=(p.subj&&p.subj[x.id])||0;return `<div class="sbar"><span>${x.name}</span><div class="bar"><i style="width:${v}%"></i></div><span>${num(v)}٪</span></div>`;}).join('');
    $('#tDetail').innerHTML=`<div class="row" style="justify-content:space-between"><h3>${esc(s.name||'')}</h3><button class="btn" id="tBack">← كل المحادثات</button></div>
      <details><summary class="small" style="cursor:pointer">التقدّم في كل مادة</summary><div class="stack" style="gap:6px;margin-top:8px">${bars}</div></details>${chatBox('tc')}`;
    document.querySelectorAll('#tStu tr').forEach(r=>r.classList.toggle('sel',r.dataset.sid===sid));
    bindChat('tc',code,sid,s.name);chatUnsub=subs[subs.length-1];
    $('#tBack').onclick=()=>{if(chatUnsub){chatUnsub();subs=subs.filter(x=>x!==chatUnsub);chatUnsub=null;}openSid=null;$('#tDetail').innerHTML=`<h3>${ico('chat')} المحادثات</h3><div class="stack" style="gap:6px" id="tChats"></div>`;document.querySelectorAll('#tStu tr').forEach(r=>r.classList.remove('sel'));drawChats();};
    $('#tDetail').scrollIntoView({behavior:'smooth',block:'start'});
  };
  subs.push(db.collection(`classes/${code}/students`).onSnapshot(q=>{
    students={};q.docs.forEach(d=>{students[d.id]=d.data();});
    const arr=q.docs.map(d=>Object.assign({id:d.id},d.data())).sort((a,b)=>((b.progress||{}).pct||0)-((a.progress||{}).pct||0));
    const n=arr.length,avg=n?Math.round(arr.reduce((a,s)=>a+((s.progress||{}).pct||0),0)/n):0;
    const wk=arr.filter(s=>s.lastActive&&s.lastActive.toMillis&&Date.now()-s.lastActive.toMillis()<7*864e5).length;
    const mk=arr.map(s=>(s.progress||{}).mockAvg).filter(v=>v!=null);
    $('#tStats').innerHTML=`<div><span class="small muted">عدد الطلاب</span><b>${num(n)}</b></div><div><span class="small muted">متوسط الإنجاز</span><b>${num(avg)}٪</b></div><div><span class="small muted">نشطون هذا الأسبوع</span><b>${num(wk)}</b></div><div><span class="small muted">متوسط الامتحانات</span><b>${mk.length?num(Math.round(mk.reduce((a,b)=>a+b,0)/mk.length))+'٪':'—'}</b></div>`;
    $('#tStu').innerHTML=n?arr.map(s=>{const p=s.progress||{};return `<tr class="pick ${s.id===openSid?'sel':''}" data-sid="${s.id}"><td><b>${esc(s.name||'')}</b></td><td style="min-width:120px"><div class="row" style="gap:6px;flex-wrap:nowrap"><div class="bar" style="flex:1;min-width:60px"><i style="width:${p.pct||0}%"></i></div>${num(p.pct||0)}٪</div></td><td>${num(p.done||0)} / ${num(p.total||0)}</td><td>${p.mockAvg!=null?num(p.mockAvg)+'٪ ('+num(p.mockCount||0)+')':'—'}</td><td>${p.quizAvg!=null?num(p.quizAvg)+'٪':'—'}</td><td>${num(p.wrong||0)}</td><td>${num(p.days7||0)}${p.streak?' · 🔥'+num(p.streak):''}</td><td class="small muted">${ago(s.lastActive)}</td><td><a href="#" class="small muted" data-rm="${s.id}">إزالة</a></td></tr>`;}).join(''):`<tr><td colspan="9" class="muted">لم ينضم أحد بعد. شارك الرمز <b dir="ltr">${esc(code)}</b> مع طلابك.</td></tr>`;
    document.querySelectorAll('#tStu tr.pick').forEach(r=>r.onclick=e=>{if(e.target.closest('[data-rm]'))return;openStudent(r.dataset.sid);});
    document.querySelectorAll('#tStu [data-rm]').forEach(a=>a.onclick=async e=>{e.preventDefault();const s=students[a.dataset.rm];if(!confirm('إزالة '+(s&&s.name||'الطالب')+' من الصف؟'))return;try{await db.doc(`classes/${code}/students/${a.dataset.rm}`).delete();toast('أُزيل الطالب');}catch(x){toast(errMsg(x));}});
    drawChats();
  },e=>{$('#tStu').innerHTML=`<tr><td colspan="9">${errMsg(e)}</td></tr>`;}));
  subs.push(db.collection(`classes/${code}/chats`).onSnapshot(q=>{chats={};q.docs.forEach(d=>{chats[d.id]=d.data();});drawChats();},()=>{}));
}

if(onPage())R.route(true);
})();
