/* رفيق الفريد – «الصف والمعلم»: لوحة المعلم، صف الطالب، المحادثة، الإعلانات، اختبارات المعلم،
   التقرير، حساب ولي الأمر، وحفظ تقدّم الطالب في حسابه.
   يعتمد على Firebase (Authentication + Firestore). الإعدادات في firebase-config.js والقواعد في firestore.rules. */
(function(){
'use strict';
const R=window.RAFIQ;if(!R)return;
const {V,$,esc,ico,toast,num}=R;
const CFG=window.RAFIQ_FIREBASE;
const ON=!!(CFG&&CFG.apiKey&&CFG.projectId);
const FBV='10.12.2';
const FLAG='rafiq.fb.on',HAD='rafiq.fb.had',TSEL='rafiq.tclass',SEEN='rafiq.tseen';
const ls={get:k=>{try{return localStorage.getItem(k);}catch(e){return null;}},set:(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}},del:k=>{try{localStorage.removeItem(k);}catch(e){}}};
const ROLE={student:'طالب',teacher:'معلم',parent:'ولي أمر'};

/* ---------- styles ---------- */
const css=`
.cls-auth{max-width:460px;margin-inline:auto}
.cls-auth label{display:block;font-weight:700;font-size:.9rem;margin:10px 0 4px}
.cls-tabs{display:flex;gap:6px;background:var(--soft);padding:4px;border-radius:12px}
.cls-tabs button{flex:1;border:0;background:transparent;border-radius:9px;padding:8px;font:inherit;font-weight:700;color:var(--muted);cursor:pointer}
.cls-tabs button.on{background:var(--card);color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.12)}
.cls-err{color:#D03B3B;font-size:.88rem;min-height:1.2em}
.cls-code{font:800 2rem/1 ui-monospace,Consolas,monospace;letter-spacing:.18em;direction:ltr;background:rgba(255,255,255,.14);padding:10px 16px;border-radius:12px;display:inline-block}
.cls-code.sm{font-size:1.4rem;background:var(--soft);color:var(--ink)}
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
.qz-item{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px;border:1px solid var(--line);border-radius:12px}
.qz-q{border:1px solid var(--line);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px}
.qz-opt{display:flex;gap:8px;align-items:center;padding:8px 10px;border:1px solid var(--line);border-radius:10px;cursor:pointer}
.qz-opt input{accent-color:var(--accent,#26336F)}
.qz-opt.right{border-color:#3F9D50;background:rgba(63,157,80,.12)}
.qz-opt.wrong{border-color:#D03B3B;background:rgba(208,59,59,.1)}
.qz-ed{display:grid;grid-template-columns:auto 1fr;gap:6px;align-items:center}
.cloud{display:flex;gap:8px;align-items:center;font-size:.88rem}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* ---------- firebase ---------- */
let fb=null,auth=null,db=null,me=null,ready=null,subs=[];
const clearSubs=()=>{subs.forEach(u=>{try{u();}catch(e){}});subs=[];};
window.addEventListener('hashchange',clearSubs);
const TS=()=>fb.firestore.FieldValue.serverTimestamp();
const DEL=()=>fb.firestore.FieldValue.delete();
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
  if(me){ls.set(FLAG,'1');ls.set(HAD,'1');afterLogin();}
}
const onPage=()=>/^#(class|teacher|parent)/.test(location.hash);
const reroute=()=>{clearSubs();R.route(true);};
function rerender(){if(onPage())reroute();}

/* ---------- helpers ---------- */
const when=t=>{if(!t||!t.toDate)return'الآن';const d=t.toDate(),now=new Date();const sameDay=d.toDateString()===now.toDateString();return d.toLocaleString('ar-JO',sameDay?{hour:'numeric',minute:'2-digit'}:{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});};
const ago=t=>{if(!t||!t.toDate)return'—';const m=Math.round((Date.now()-t.toDate())/6e4);if(m<2)return'الآن';if(m<60)return'قبل '+num(m)+' دقيقة';const h=Math.round(m/60);if(h<24)return'قبل '+num(h)+' ساعة';return'قبل '+num(Math.round(h/24))+' يوم';};
const ERR={'auth/invalid-credential':'البريد أو كلمة المرور غير صحيحة','auth/wrong-password':'كلمة المرور غير صحيحة','auth/user-not-found':'لا يوجد حساب بهذا البريد','auth/email-already-in-use':'هذا البريد مسجّل مسبقًا، اختر «لدي حساب: دخول»','auth/weak-password':'كلمة المرور قصيرة، استخدم ٦ أحرف على الأقل','auth/invalid-email':'صيغة البريد غير صحيحة','auth/network-request-failed':'لا يوجد اتصال بالإنترنت','auth/too-many-requests':'محاولات كثيرة، انتظر قليلًا ثم أعد المحاولة','permission-denied':'لا تملك صلاحية لهذه العملية','unavailable':'لا يوجد اتصال بالإنترنت'};
const errMsg=e=>{const c=(e&&e.code)||'';if(ERR[c])return ERR[c];
  if(/api-key|configuration-not-found|operation-not-allowed|invalid-api/.test(c))return 'إعداد Firebase غير مكتمل: تأكد من الإعدادات وتفعيل الدخول بالبريد وكلمة المرور';
  if(e)console.warn('[classroom]',c,e.message);return 'حدث خطأ، حاول مرة أخرى';};
const box=(id,inner)=>`<div class="stack" id="${id}">${inner}</div>`;
const loading='<div class="empty">جارٍ التحميل…</div>';
const qWord=n=>n===1?'سؤال واحد':n===2?'سؤالان':n<=10?num(n)+' أسئلة':num(n)+' سؤالًا';
const pct=v=>v==null?'—':num(v)+'٪';
function band(eyebrow,title,sub,b1,b2){return `<div class="band stack" style="gap:8px;--b1:${b1};--b2:${b2}"><span class="eyebrow">${eyebrow}</span><h1 style="color:#fff">${title}</h1>${sub?`<p class="muted">${sub}</p>`:''}</div>`;}
function setupCard(){return `<div class="card stack" style="gap:10px"><h3>هذه الميزة بانتظار التفعيل</h3><p class="muted">ميزة الصف والمحادثة تحتاج إلى ربط التطبيق بخدمة Firebase. بعد إضافة إعدادات المشروع في ملف <b dir="ltr">firebase-config.js</b> ستعمل هنا تلقائيًّا.</p><p class="small muted">باقي أقسام التطبيق تعمل كالمعتاد دون إنترنت.</p></div>`;}
function offlineCard(){return `<div class="card stack" style="gap:10px"><h3>تحتاج اتصالًا بالإنترنت</h3><p class="muted">الحسابات والصفوف والمحادثة تعمل عبر الإنترنت. اتصل ثم أعد المحاولة.</p><div><button class="btn pri" onclick="location.reload()">إعادة المحاولة</button></div></div>`;}
function wrongRole(want){
  const go={student:['#class','chat','صفّي ومحادثة المعلم'],teacher:['#teacher','teach','لوحة المعلم'],parent:['#parent','user','متابعة ولي الأمر']}[me.role]||['#home','home','الرئيسية'];
  setTimeout(()=>{const b=$('#sOut');if(b)b.onclick=signOut;});
  return `<div class="card stack" style="gap:10px"><h3>أنت مسجّل بحساب ${ROLE[me.role]||''}</h3><p class="muted">هذه الصفحة لحسابات ${ROLE[want]}. صفحتك الخاصة هنا:</p><div class="row"><a class="btn pri" href="${go[0]}">${ico(go[1])}${go[2]}</a><button class="btn" id="sOut">تسجيل الخروج</button></div></div>`;
}
const CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const randCode=n=>Array.from({length:n},()=>CH[Math.random()*CH.length|0]).join('');
const cleanCode=v=>String(v||'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'');

/* ---------- progress summary (student → teacher / parent) ---------- */
function summary(){
  const S=R.S();const subj={};let t=0,d=0;
  (R.ALL_SUBJECTS||R.SUBJECTS).forEach(s=>{const p=R.subjProgress(s);subj[s.id]=p.p;t+=p.t;d+=p.d;});
  const mk=Object.values(S.mock||{});const bs=Object.values(S.best||{});
  const lim=new Date();lim.setDate(lim.getDate()-6);const lk=R.dayKey(lim);
  return {pct:t?Math.round(d/t*100):0,done:d,total:t,subj,
    mockAvg:mk.length?Math.round(mk.reduce((a,m)=>a+(+m.best||0),0)/mk.length):null,mockCount:mk.length,
    quizAvg:bs.length?Math.round(bs.reduce((a,b)=>a+(+b||0),0)/bs.length):null,
    wrong:Object.keys(S.wrong||{}).length,streak:R.streakNow(),days7:Object.keys(S.days||{}).filter(k=>k>=lk).length,
    goal:R.goalOf(),today:R.lessonsToday(),goalStreak:R.goalStreak()};
}
let lastSum='',lastSumAt=0;
async function syncProgress(force){
  if(!me||me.role!=='student')return false;
  const p=summary(),key=JSON.stringify(p);
  if(!force&&(key===lastSum||Date.now()-lastSumAt<60000))return false;
  lastSum=key;lastSumAt=Date.now();
  const w=[db.doc('summaries/'+me.uid).set({name:me.name,progress:p,lastActive:TS(),className:me.className||null},{merge:true})];
  if(me.classCode)w.push(db.doc(`classes/${me.classCode}/students/${me.uid}`).set({name:me.name,progress:p,lastActive:TS()},{merge:true}));
  await Promise.all(w);return true;
}

/* ---------- cloud backup of all study progress (feature 2) ---------- */
const BK=['term','done','best','box','mock','fav','notes','wrong','days','ldays','fixed','pomos','goal','examDate','tasks','seen','last'];
let lastBk='',bkAt=null,restored=false;
const snapshotS=()=>{const S=R.S(),o={};BK.forEach(k=>{if(S[k]!==undefined)o[k]=S[k];});return o;};
function mergeInto(S,c){
  const maxMap=(a,b)=>{const o=Object.assign({},a||{});for(const k in (b||{}))o[k]=Math.max(+o[k]||0,+b[k]||0);return o;};
  const union=(a,b)=>{const o=Object.assign({},a||{});for(const k in (b||{}))if(b[k]&&!o[k])o[k]=b[k];return o;};
  S.done=union(S.done,c.done);S.fav=union(S.fav,c.fav);S.seen=union(S.seen,c.seen);S.wrong=union(S.wrong,c.wrong);
  S.best=maxMap(S.best,c.best);S.box=maxMap(S.box,c.box);S.days=maxMap(S.days,c.days);S.ldays=maxMap(S.ldays,c.ldays);
  const mk=Object.assign({},S.mock||{});for(const k in (c.mock||{}))if(!mk[k]||(+c.mock[k].best||0)>(+mk[k].best||0))mk[k]=c.mock[k];S.mock=mk;
  const nt=Object.assign({},c.notes||{});for(const k in (S.notes||{}))if(S.notes[k])nt[k]=S.notes[k];S.notes=nt;
  S.fixed=Math.max(+S.fixed||0,+c.fixed||0);S.pomos=Math.max(+S.pomos||0,+c.pomos||0);
  if(!S.examDate&&c.examDate)S.examDate=c.examDate;
  if((!S.tasks||!S.tasks.length)&&c.tasks&&c.tasks.length)S.tasks=c.tasks;
  if(!S.last&&c.last)S.last=c.last;
  if(c.goal&&(S.goal==null||S.goal===2))S.goal=c.goal;
}
async function restoreBackup(){
  if(!me||me.role==='parent'||restored)return;restored=true;
  try{
    const d=await db.doc('backups/'+me.uid).get();
    if(d.exists&&d.data().data){
      const S=R.S(),before=JSON.stringify(snapshotS());
      mergeInto(S,JSON.parse(d.data().data));R.save();bkAt=d.data().at||null;
      if(JSON.stringify(snapshotS())!==before){toast('استُرجع تقدّمك المحفوظ في حسابك ☁️');const h=location.hash||'#home';if(/^#(home|me|subjects|subj-)/.test(h))reroute();}
    }
    await backupNow(true);
  }catch(e){console.warn('[backup]',e);restored=false;}
}
async function backupNow(force){
  if(!me||me.role==='parent')return false;
  const str=JSON.stringify(snapshotS());
  if(!force&&str===lastBk)return false;
  if(str.length>900000){toast('ملاحظاتك كبيرة جدًّا للحفظ في الحساب');return false;}
  await db.doc('backups/'+me.uid).set({data:str,at:TS()});lastBk=str;bkAt={toDate:()=>new Date()};
  const el=$('#bkWhen');if(el)el.textContent='آخر حفظ: الآن';
  return true;
}
function afterLogin(){restoreBackup();syncProgress(true).catch(()=>{});}
function tick(){if(!me)return;backupNow().catch(()=>{});syncProgress().catch(()=>{});}
if(ON&&ls.get(FLAG)==='1')init().catch(()=>{});
setInterval(tick,180000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&me){backupNow().catch(()=>{});syncProgress(true).catch(()=>{});}});

/* ---------- sign in / sign up ---------- */
const firstTime=()=>ls.get(HAD)!=='1';
function authForm(role){
  const up=firstTime();
  return `<div class="card stack cls-auth" style="gap:6px">
    <h3 style="margin:0 0 6px">${up?'أنشئ حسابك للبدء':'سجّل الدخول إلى حسابك'}</h3>
    <div class="cls-tabs" id="aTabs"><button data-m="up" class="${up?'on':''}">إنشاء حساب جديد</button><button data-m="in" class="${up?'':'on'}">لدي حساب: دخول</button></div>
    <div id="aUp" ${up?'':'hidden'}><label>أنا</label><div class="row" id="aRole">${Object.keys(ROLE).map(r=>`<span class="chip ${role===r?'on':''}" data-r="${r}">${ROLE[r]}</span>`).join('')}</div>
    <label for="aName">الاسم الكامل</label><input class="inp" id="aName" maxlength="60" autocomplete="name"></div>
    <label for="aEmail">البريد الإلكتروني</label><input class="inp" id="aEmail" type="email" dir="ltr" autocomplete="email">
    <label for="aPass">كلمة المرور</label><input class="inp" id="aPass" type="password" dir="ltr" autocomplete="${up?'new-password':'current-password'}">
    <div class="cls-err" id="aErr"></div>
    <div class="row"><button class="btn pri" id="aGo">${up?'إنشاء الحساب':'دخول'}</button><a href="#" class="small muted" id="aForgot">نسيت كلمة المرور؟</a></div>
    <p class="small muted" style="margin:6px 0 0">لكل شخص حسابه الخاص. لا يرى المعلم إلا طلاب صفوفه، ولا يرى ولي الأمر إلا ابنه أو ابنته.</p></div>`;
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
      const dest={student:'class',teacher:'teacher',parent:'parent'}[me&&me.role];
      if(dest&&location.hash!=='#'+dest)location.hash=dest;else reroute();
    }catch(x){err(errMsg(x));$('#aGo').disabled=false;}
  };
}
async function signOut(){
  clearSubs();
  try{if(me&&me.role!=='parent')await backupNow(true);}catch(e){}
  await auth.signOut();me=null;restored=false;lastBk='';lastSum='';ls.del(FLAG);reroute();
}

/* ---------- chat ---------- */
function chatBox(id){return `<div class="chat" id="${id}"><div class="chat-log" id="${id}Log">${loading}</div><div class="chat-in"><textarea class="inp" id="${id}Txt" maxlength="1000" rows="1" placeholder="اكتب رسالتك…"></textarea><button class="btn pri" id="${id}Send">إرسال</button></div></div>`;}
function bindChat(id,code,sid){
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
  return u;
}
const seenMap=()=>{try{return JSON.parse(ls.get(SEEN)||'{}');}catch(e){return{};}};
function markSeen(code,sid){const m=seenMap();m[code+'/'+sid]=Date.now();ls.set(SEEN,JSON.stringify(m));const dot=document.querySelector(`[data-unread="${sid}"]`);if(dot)dot.remove();}

/* ---------- posts (announcements) ---------- */
function bindPosts(code,elId,canDelete){
  const el=$('#'+elId);if(!el)return;
  subs.push(db.collection(`classes/${code}/posts`).orderBy('at','desc').limit(20).onSnapshot(q=>{
    el.innerHTML=q.size?q.docs.map(d=>{const p=d.data();return `<div class="post">${esc(p.text||'')}<small>${when(p.at)}${canDelete?` · <a href="#" data-del="${d.id}">حذف</a>`:''}</small></div>`;}).join(''):'<div class="small muted">لا إعلانات بعد.</div>';
    if(canDelete)el.querySelectorAll('[data-del]').forEach(a=>a.onclick=async e=>{e.preventDefault();if(confirm('حذف هذا الإعلان؟'))try{await db.doc(`classes/${code}/posts/${a.dataset.del}`).delete();}catch(x){toast(errMsg(x));}});
  },e=>{el.innerHTML=`<div class="small muted">${errMsg(e)}</div>`;}));
}

/* ---------- teacher quizzes: student side (feature 3) ---------- */
function bindStudentQuizzes(code,elId){
  const el=$('#'+elId);if(!el)return;
  let quizzes=[],mine={};
  const draw=()=>{
    if(!$('#'+elId))return;
    if(!quizzes.length){el.innerHTML='<div class="small muted">لم يرسل معلمك اختبارات بعد.</div>';return;}
    el.innerHTML=quizzes.map(q=>{const r=mine[q.id];return `<div class="qz-item"><div><b>${esc(q.title||'اختبار')}</b><div class="small muted">${qWord((q.qs||[]).length)} · ${when(q.at)}</div></div>${r?`<div class="row"><span class="chip on">علامتك ${num(r.score)}/${num(r.total)}</span><button class="btn" data-rev="${q.id}">راجع إجاباتك</button></div>`:`<button class="btn pri" data-take="${q.id}">ابدأ الاختبار</button>`}</div>`;}).join('');
    el.querySelectorAll('[data-take]').forEach(b=>b.onclick=()=>takeQuiz(code,quizzes.find(q=>q.id===b.dataset.take),el,null,draw,mine));
    el.querySelectorAll('[data-rev]').forEach(b=>b.onclick=()=>takeQuiz(code,quizzes.find(q=>q.id===b.dataset.rev),el,mine[b.dataset.rev],draw,mine));
  };
  subs.push(db.collection(`classes/${code}/quizzes`).orderBy('at','desc').limit(30).onSnapshot(async q=>{
    quizzes=q.docs.map(d=>Object.assign({id:d.id},d.data()));
    await Promise.all(quizzes.filter(x=>!mine[x.id]).map(x=>db.doc(`classes/${code}/quizzes/${x.id}/results/${me.uid}`).get().then(r=>{if(r.exists)mine[x.id]=r.data();}).catch(()=>{})));
    draw();
  },e=>{el.innerHTML=`<div class="small muted">${errMsg(e)}</div>`;}));
}
function takeQuiz(code,q,el,result,back,mine){
  if(!q)return;const qs=q.qs||[];const done=!!result;
  el.innerHTML=`<div class="stack" style="gap:10px"><div class="row" style="justify-content:space-between"><b>${esc(q.title||'اختبار')}</b><button class="btn" id="qzBack">← رجوع</button></div>
    ${qs.map((x,i)=>`<div class="qz-q"><b>${num(i+1)}. ${esc(x.q)}</b>${x.o.map((o,j)=>{let cls='';if(done){if(j===x.a)cls='right';else if(result.answers&&result.answers[i]===j)cls='wrong';}return `<label class="qz-opt ${cls}"><input type="radio" name="qz${i}" value="${j}" ${done?'disabled':''} ${done&&result.answers&&result.answers[i]===j?'checked':''}>${esc(o)}</label>`;}).join('')}</div>`).join('')}
    ${done?`<div class="chip on" style="align-self:flex-start">علامتك ${num(result.score)} من ${num(result.total)}</div>`:`<div class="cls-err" id="qzErr"></div><div><button class="btn pri" id="qzGo">سلّم الاختبار</button></div><p class="small muted" style="margin:0">يمكنك التسليم مرة واحدة فقط.</p>`}</div>`;
  $('#qzBack').onclick=back;
  if(done)return;
  $('#qzGo').onclick=async()=>{
    const ans=qs.map((x,i)=>{const c=el.querySelector(`input[name="qz${i}"]:checked`);return c?+c.value:-1;});
    if(ans.includes(-1)){$('#qzErr').textContent='أجب عن كل الأسئلة قبل التسليم';return;}
    if(!confirm('تسليم الاختبار؟ لا يمكن التعديل بعد التسليم.'))return;
    const score=ans.filter((a,i)=>a===qs[i].a).length;
    const res={name:me.name,score,total:qs.length,answers:ans,at:TS()};
    $('#qzGo').disabled=true;
    try{await db.doc(`classes/${code}/quizzes/${q.id}/results/${me.uid}`).set(res);if(mine)mine[q.id]=res;toast("سُلّم الاختبار: "+num(score)+" من "+num(qs.length));takeQuiz(code,q,el,res,back,mine);}
    catch(e){$('#qzErr').textContent=errMsg(e);$('#qzGo').disabled=false;}
  };
}

/* ---------- parent link: student side (feature 6) ---------- */
function bindParentCard(elId){
  const el=$('#'+elId);if(!el)return;
  const draw=links=>{
    if(!$('#'+elId))return;
    el.innerHTML=`<p class="small muted" style="margin:0">أنشئ رمزًا وأعطه لولي أمرك ليكتبه في صفحة «متابعة ولي الأمر»، فيرى تقدّمك فقط (لا يرى محادثاتك).</p>
      <div id="pcOut"></div><div><button class="btn" id="pcGen">${ico('user')}أنشئ رمزًا لولي الأمر</button></div>
      ${links.length?`<div class="stack" style="gap:6px"><b class="small">أولياء الأمور المرتبطون:</b>${links.map(l=>`<div class="row" style="justify-content:space-between"><span>${esc(l.parentName||'ولي أمر')}</span><a href="#" class="small muted" data-unlink="${l.id}">إلغاء الربط</a></div>`).join('')}</div>`:''}`;
    $('#pcGen').onclick=async()=>{
      $('#pcGen').disabled=true;
      try{const code=randCode(8);await db.doc('parentInvites/'+code).set({studentUid:me.uid,name:me.name,at:TS()});
        $('#pcOut').innerHTML=`<div class="row"><span class="cls-code sm">${code}</span><button class="btn" id="pcCopy">انسخ</button></div>`;
        $('#pcCopy').onclick=()=>{try{navigator.clipboard.writeText(code).then(()=>toast('نُسخ الرمز'),()=>toast(code));}catch(e){toast(code);}};
      }catch(e){toast(errMsg(e));}
      $('#pcGen').disabled=false;
    };
    el.querySelectorAll('[data-unlink]').forEach(a=>a.onclick=async e=>{e.preventDefault();if(!confirm('إلغاء ربط ولي الأمر؟ لن يرى تقدّمك بعدها.'))return;try{await db.doc('parentLinks/'+a.dataset.unlink).delete();}catch(x){toast(errMsg(x));}});
  };
  subs.push(db.collection('parentLinks').where('studentUid','==',me.uid).onSnapshot(q=>draw(q.docs.map(d=>Object.assign({id:d.id},d.data()))),()=>draw([])));
}

/* ================= student page ================= */
V.class=()=>{setTimeout(renderClass);return box('clsBox',band('الصف والمعلم','صفّي ومحادثة المعلم','انضم إلى صف معلمك برمز الصف، وحلّ اختباراته، وتابع إعلاناته، وتحدّث معه مباشرة.','#7A3FD1','#3A1670')+'<div id="clsBody">'+loading+'</div>');};
function accountCards(){
  return `<div class="grid2" style="align-items:start">
    <div class="card stack" style="gap:10px"><h3>☁️ تقدّمي محفوظ في حسابي</h3><p class="small muted" style="margin:0">دروسك وعلاماتك وبطاقاتك وملاحظاتك تُحفظ في حسابك تلقائيًّا، فإن غيّرت هاتفك أو حذفت التطبيق سجّل الدخول وسترجع كما هي.</p>
      <div class="cloud"><span id="bkWhen" class="muted">${bkAt?'آخر حفظ: '+ago(bkAt):'جارٍ الحفظ…'}</span></div>
      <div class="row"><button class="btn" id="bkNow">احفظ الآن</button><button class="btn" id="sOut">تسجيل الخروج</button></div><p class="small muted" style="margin:0">${esc(me.name)} · <span dir="ltr">${esc(me.email||'')}</span></p></div>
    <div class="card stack" style="gap:10px"><h3>ولي الأمر</h3><div class="stack" style="gap:10px" id="pCard">${loading}</div></div></div>`;
}
function bindAccount(){
  $('#sOut').onclick=signOut;
  $('#bkNow').onclick=async()=>{try{await backupNow(true);toast('حُفظ تقدّمك في حسابك ✓');}catch(e){toast(errMsg(e));}};
  bindParentCard('pCard');
}
async function renderClass(){
  const body=$('#clsBody');if(!body)return;
  if(!ON){body.innerHTML=setupCard();return;}
  try{await init();}catch(e){body.innerHTML=offlineCard();return;}
  if(!$('#clsBody'))return;
  if(!me){body.innerHTML=authForm('student');bindAuth('student');return;}
  if(me.role!=='student'){body.innerHTML=wrongRole('student');return;}
  if(me.classCode){
    let cls=null,mine=null;
    try{[cls,mine]=await Promise.all([db.doc('classes/'+me.classCode).get(),db.doc(`classes/${me.classCode}/students/${me.uid}`).get()]);}catch(e){body.innerHTML=offlineCard();return;}
    if(!cls.exists||!mine.exists){await db.doc('users/'+me.uid).update({classCode:DEL()}).catch(()=>{});delete me.classCode;me.className=null;toast(cls.exists?'لم تعد عضوًا في الصف السابق':'الصف السابق لم يعد موجودًا');}
    else{
      const c=cls.data(),code=me.classCode;me.className=c.name||null;
      body.innerHTML=`<div class="stack">
        <div class="card row" style="justify-content:space-between"><div><b style="font-size:1.15rem">${esc(c.name||'صفّي')}</b><div class="small muted">المعلم: ${esc(c.teacherName||'')} · رمز الصف <b dir="ltr">${esc(code)}</b></div></div>
        <div class="row"><button class="btn" id="sSync">${ico('reset')}أرسل تقدّمي للمعلم</button><button class="btn" id="sLeave">مغادرة الصف</button></div></div>
        <div class="card stack" style="gap:10px"><h3>${ico('quiz')} اختبارات المعلم</h3><div class="stack" style="gap:8px" id="sQuiz">${loading}</div></div>
        <div class="grid2" style="align-items:start"><div class="card stack" style="gap:10px"><h3>${ico('chat')} محادثة المعلم</h3>${chatBox('sc')}<p class="small muted" style="margin:0">المحادثة خاصة بينك وبين معلمك فقط.</p></div>
        <div class="card stack" style="gap:10px"><h3>إعلانات الصف</h3><div class="stack" style="gap:8px" id="sPosts">${loading}</div><p class="small muted" style="margin:0">يرى معلمك نسبة إنجازك ونتائج امتحاناتك وعدد أخطائك فقط، ليتابعك ويساعدك.</p></div></div>
        ${accountCards()}</div>`;
      bindChat('sc',code,me.uid);bindPosts(code,'sPosts',false);bindStudentQuizzes(code,'sQuiz');bindAccount();
      syncProgress(true).catch(()=>{});
      $('#sSync').onclick=async()=>{try{await syncProgress(true);toast('وصل تقدّمك إلى المعلم ✓');}catch(e){toast(errMsg(e));}};
      $('#sLeave').onclick=async()=>{if(!confirm('مغادرة الصف؟ ستُحذف بياناتك من لوحة المعلم.'))return;try{clearSubs();await db.doc(`classes/${code}/students/${me.uid}`).delete();await db.doc('users/'+me.uid).update({classCode:DEL()});delete me.classCode;me.className=null;reroute();}catch(e){toast(errMsg(e));}};
      return;
    }
  }
  body.innerHTML=`<div class="stack"><div class="card stack cls-auth" style="gap:10px"><h3>انضم إلى صفّك</h3><p class="muted" style="margin:0">اطلب من معلمك رمز الصف (٦ خانات) واكتبه هنا.</p><input class="inp" id="jCode" dir="ltr" maxlength="6" placeholder="ABC234" style="font:700 1.4rem ui-monospace,Consolas,monospace;letter-spacing:.2em;text-align:center;text-transform:uppercase"><div class="cls-err" id="jErr"></div><div><button class="btn pri" id="jGo">انضم</button></div></div>${accountCards()}</div>`;
  bindAccount();
  $('#jGo').onclick=async()=>{
    const code=cleanCode($('#jCode').value);
    if(code.length!==6){$('#jErr').textContent='الرمز يتكون من ٦ خانات';return;}
    $('#jGo').disabled=true;
    try{
      const c=await db.doc('classes/'+code).get();
      if(!c.exists){$('#jErr').textContent='لا يوجد صف بهذا الرمز، تأكد منه مع معلمك';$('#jGo').disabled=false;return;}
      await db.doc(`classes/${code}/students/${me.uid}`).set({name:me.name,joinedAt:TS(),progress:summary(),lastActive:TS()});
      await db.doc('users/'+me.uid).update({classCode:code});
      me.classCode=code;me.className=c.data().name||null;toast('انضممت إلى '+(c.data().name||'الصف'));clearSubs();reroute();
    }catch(e){$('#jErr').textContent=errMsg(e);$('#jGo').disabled=false;}
  };
}

/* ================= parent page (feature 6) ================= */
V.parent=()=>{setTimeout(renderParent);return box('pBox',band('لأولياء الأمور','متابعة ولي الأمر','اربط حسابك بحساب ابنك أو ابنتك برمز يُنشئه من صفحته، وتابع تقدّمه في كل مادة.','#B4561F','#5E2A0C')+'<div id="pBody">'+loading+'</div>');};
function childCard(id,s){
  const p=(s&&s.progress)||{};
  const bars=(R.ALL_SUBJECTS||R.SUBJECTS).map(x=>{const v=(p.subj&&p.subj[x.id])||0;return `<div class="sbar"><span>${x.name}${x.term===2?' ف٢':''}</span><div class="bar"><i style="width:${v}%"></i></div><span>${num(v)}٪</span></div>`;}).join('');
  return `<div class="card stack" style="gap:12px"><div class="row" style="justify-content:space-between"><div><b style="font-size:1.15rem">${esc((s&&s.name)||'')}</b><div class="small muted">${s&&s.className?'الصف: '+esc(s.className)+' · ':''}آخر نشاط: ${ago(s&&s.lastActive)}</div></div><a href="#" class="small muted" data-unlink="${id}">إلغاء الربط</a></div>
    ${s?`<div class="cls-stats"><div><span class="small muted">الإنجاز الكلي</span><b>${num(p.pct||0)}٪</b></div><div><span class="small muted">الدروس المنجزة</span><b>${num(p.done||0)}/${num(p.total||0)}</b></div><div><span class="small muted">الامتحانات التجريبية</span><b>${pct(p.mockAvg)}</b></div><div><span class="small muted">أيام النشاط (آخر ٧)</span><b>${num(p.days7||0)}</b></div><div><span class="small muted">هدف اليوم</span><b>${num(Math.min(p.today||0,p.goal||0))}/${num(p.goal||0)}</b></div><div><span class="small muted">أسئلة بانتظار التصحيح</span><b>${num(p.wrong||0)}</b></div></div>
    <details><summary class="small" style="cursor:pointer">التقدّم في كل مادة</summary><div class="stack" style="gap:6px;margin-top:8px">${bars}</div></details>`:'<p class="muted">لم يُرسل تقدّم بعد. سيظهر حين يفتح ابنك التطبيق وهو مسجّل الدخول.</p>'}</div>`;
}
async function renderParent(){
  const body=$('#pBody');if(!body)return;
  if(!ON){body.innerHTML=setupCard();return;}
  try{await init();}catch(e){body.innerHTML=offlineCard();return;}
  if(!$('#pBody'))return;
  if(!me){body.innerHTML=authForm('parent');bindAuth('parent');return;}
  if(me.role!=='parent'){body.innerHTML=wrongRole('parent');return;}
  body.innerHTML=`<div class="stack"><div id="pKids" class="stack">${loading}</div>
    <div class="card stack cls-auth" style="gap:10px"><h3>أضف ابنًا أو ابنة</h3><p class="small muted" style="margin:0">يفتح ابنك صفحة «صفّي ومحادثة المعلم» ← «أنشئ رمزًا لولي الأمر»، ثم تكتب الرمز هنا (٨ خانات).</p><input class="inp" id="pCode" dir="ltr" maxlength="8" placeholder="ABCD2345" style="font:700 1.3rem ui-monospace,Consolas,monospace;letter-spacing:.18em;text-align:center;text-transform:uppercase"><div class="cls-err" id="pErr"></div><div class="row"><button class="btn pri" id="pGo">اربط الحساب</button><button class="btn" id="sOut">تسجيل الخروج</button></div><p class="small muted" style="margin:0">${esc(me.name)} · <span dir="ltr">${esc(me.email||'')}</span></p></div></div>`;
  $('#sOut').onclick=signOut;
  const kidSubs={};
  subs.push(db.collection('parentLinks').where('parentUid','==',me.uid).onSnapshot(q=>{
    const el=$('#pKids');if(!el)return;
    const links=q.docs.map(d=>Object.assign({id:d.id},d.data()));
    Object.keys(kidSubs).forEach(k=>{if(!links.some(l=>l.id===k)){kidSubs[k]();delete kidSubs[k];}});
    if(!links.length){el.innerHTML='<div class="card"><p class="muted" style="margin:0">لم تربط أي حساب بعد. أضف رمز ابنك بالأسفل.</p></div>';return;}
    el.innerHTML=links.map(l=>`<div id="kid_${l.id}">${loading}</div>`).join('');
    links.forEach(l=>{if(kidSubs[l.id])kidSubs[l.id]();
      kidSubs[l.id]=db.doc('summaries/'+l.studentUid).onSnapshot(d=>{const k=$('#kid_'+l.id);if(!k)return;k.innerHTML=childCard(l.id,d.exists?d.data():{name:l.studentName});
        const a=k.querySelector('[data-unlink]');if(a)a.onclick=async e=>{e.preventDefault();if(!confirm('إلغاء الربط؟'))return;try{await db.doc('parentLinks/'+l.id).delete();}catch(x){toast(errMsg(x));}};
      },e=>{const k=$('#kid_'+l.id);if(k)k.innerHTML=`<div class="card small muted">${errMsg(e)}</div>`;});
      subs.push(kidSubs[l.id]);});
  },e=>{const el=$('#pKids');if(el)el.innerHTML=`<div class="card small muted">${errMsg(e)}</div>`;}));
  $('#pGo').onclick=async()=>{
    const code=cleanCode($('#pCode').value);
    if(code.length!==8){$('#pErr').textContent='الرمز يتكون من ٨ خانات';return;}
    $('#pGo').disabled=true;$('#pErr').textContent='';
    try{
      const inv=await db.doc('parentInvites/'+code).get();
      if(!inv.exists){$('#pErr').textContent='الرمز غير صحيح، اطلب من ابنك رمزًا جديدًا';$('#pGo').disabled=false;return;}
      const s=inv.data();
      await db.doc(`parentLinks/${s.studentUid}_${me.uid}`).set({studentUid:s.studentUid,studentName:s.name||'',parentUid:me.uid,parentName:me.name,code,at:TS()});
      $('#pCode').value='';toast('رُبط حساب '+(s.name||'ابنك'));
    }catch(e){$('#pErr').textContent=errMsg(e);}
    $('#pGo').disabled=false;
  };
}

/* ================= teacher page ================= */
V.teacher=()=>{setTimeout(renderTeacher);return box('tBox',band('للمعلمين','لوحة المعلم','أنشئ صفًّا، شارك رمزه مع طلابك، وتابع تقدّمهم، وأرسل لهم اختبارات، وراسلهم من مكان واحد.','#0F7A5C','#063B2C')+'<div id="tBody">'+loading+'</div>');};
async function renderTeacher(){
  const body=$('#tBody');if(!body)return;
  if(!ON){body.innerHTML=setupCard();return;}
  try{await init();}catch(e){body.innerHTML=offlineCard();return;}
  if(!$('#tBody'))return;
  if(!me){body.innerHTML=authForm('teacher');bindAuth('teacher');return;}
  if(me.role!=='teacher'){body.innerHTML=wrongRole('teacher');return;}
  let classes=[];
  try{const q=await db.collection('classes').where('teacherUid','==',me.uid).get();classes=q.docs.map(d=>Object.assign({code:d.id},d.data())).sort((a,b)=>(a.name||'').localeCompare(b.name||'','ar'));}catch(e){body.innerHTML=offlineCard();return;}
  let sel=ls.get(TSEL);if(!classes.some(c=>c.code===sel))sel=classes[0]&&classes[0].code;
  const cur=classes.find(c=>c.code===sel);
  body.innerHTML=`<div class="stack">
    <div class="card row" style="justify-content:space-between"><div class="row" id="tCls">${classes.map(c=>`<span class="chip ${c.code===sel?'on':''}" data-c="${c.code}">${esc(c.name)}</span>`).join('')||'<span class="muted">لا صفوف بعد، أنشئ صفّك الأول.</span>'}</div>
    <div class="row"><input class="inp" id="tNew" maxlength="40" placeholder="اسم صف جديد، مثل: العاشر أ" style="width:auto;min-width:200px"><button class="btn pri" id="tAdd">إنشاء صف</button><button class="btn" id="sOut">خروج</button></div></div>
    ${cur?`<div class="band row" style="justify-content:space-between;--b1:#0F7A5C;--b2:#063B2C"><div class="stack" style="gap:6px"><b style="font-size:1.2rem">${esc(cur.name)}</b><span class="muted">شارك هذا الرمز مع طلابك ليضيفوه من صفحة «صفّي».</span></div><div class="row"><span class="cls-code">${esc(cur.code)}</span><button class="btn" id="tCopy">انسخ الرمز</button></div></div>
    <div class="cls-stats" id="tStats"></div>
    <div class="card stack" style="gap:10px"><div class="row" style="justify-content:space-between"><h3>الطلاب</h3><div class="row"><button class="btn" id="tCsv">⬇️ تنزيل التقرير (Excel)</button><button class="btn" id="tPrint">🖨️ طباعة / PDF</button></div></div><div class="cls-scroll"><table class="cls-tbl"><thead><tr><th>الطالب</th><th>الإنجاز</th><th>الدروس</th><th>الامتحانات التجريبية</th><th>اختبارات الدروس</th><th>الأخطاء</th><th>أيام النشاط (٧)</th><th>هدف اليوم</th><th>آخر نشاط</th><th></th></tr></thead><tbody id="tStu"><tr><td colspan="10">${loading}</td></tr></tbody></table></div><p class="small muted" style="margin:0">اضغط على اسم طالب لعرض تفاصيله ومراسلته.</p></div>
    <div class="card stack" style="gap:10px" id="tQuizCard"><div class="row" style="justify-content:space-between"><h3>${ico('quiz')} اختبارات الصف</h3><button class="btn pri" id="tQNew">+ اختبار جديد</button></div><div class="stack" style="gap:8px" id="tQuiz">${loading}</div></div>
    <div class="grid2" style="align-items:start"><div class="card stack" style="gap:10px" id="tDetail"><h3>${ico('chat')} المحادثات</h3><div class="stack" style="gap:6px" id="tChats">${loading}</div></div>
    <div class="card stack" style="gap:10px"><h3>إعلانات الصف</h3><textarea class="inp" id="tPost" rows="3" maxlength="1000" placeholder="اكتب إعلانًا يراه كل طلاب الصف، مثل موعد امتحان أو واجب…"></textarea><div><button class="btn pri" id="tPostGo">انشر الإعلان</button></div><div class="stack" style="gap:8px" id="tPosts">${loading}</div></div></div>`:''}
  </div>`;
  $('#sOut').onclick=signOut;
  document.querySelectorAll('#tCls .chip').forEach(c=>c.onclick=()=>{ls.set(TSEL,c.dataset.c);clearSubs();reroute();});
  $('#tAdd').onclick=async()=>{
    const name=$('#tNew').value.trim();if(name.length<2){toast('اكتب اسم الصف');return;}
    $('#tAdd').disabled=true;
    try{let code,tries=0;do{code=randCode(6);tries++;}while(tries<5&&(await db.doc('classes/'+code).get()).exists);
      await db.doc('classes/'+code).set({name,teacherUid:me.uid,teacherName:me.name,createdAt:TS()});
      ls.set(TSEL,code);toast('أُنشئ الصف، رمزه '+code);clearSubs();reroute();
    }catch(e){toast(errMsg(e));$('#tAdd').disabled=false;}
  };
  if(!cur)return;
  const code=cur.code;
  $('#tCopy').onclick=()=>{try{navigator.clipboard.writeText(code).then(()=>toast('نُسخ الرمز'),()=>toast(code));}catch(e){toast(code);}};
  $('#tPostGo').onclick=async()=>{const t=$('#tPost').value.trim();if(!t)return;try{await db.collection(`classes/${code}/posts`).add({text:t.slice(0,1000),at:TS()});$('#tPost').value='';toast('نُشر الإعلان');}catch(e){toast(errMsg(e));}};
  bindPosts(code,'tPosts',true);
  bindTeacherQuizzes(code);
  let students={},chats={},openSid=null,chatUnsub=null;
  const drawChats=()=>{
    const el=$('#tChats');if(!el||openSid)return;
    const seen=seenMap();
    const ids=Object.keys(students).sort((a,b)=>((chats[b]&&chats[b].lastAt&&chats[b].lastAt.toMillis())||0)-((chats[a]&&chats[a].lastAt&&chats[a].lastAt.toMillis())||0));
    el.innerHTML=ids.length?ids.map(id=>{const c=chats[id];const unread=c&&c.lastFrom==='student'&&c.lastAt&&c.lastAt.toMillis()>(seen[code+'/'+id]||0);return `<a href="#" class="res" data-open="${id}" style="padding:10px 12px"><b>${esc(students[id].name||'')}${unread?`<span class="cls-dot" data-unread="${id}"></span>`:''}</b><div class="small muted">${c?esc(c.lastText||'')+' · '+ago(c.lastAt):'لا رسائل بعد'}</div></a>`;}).join(''):'<div class="small muted">لم ينضم أي طالب بعد.</div>';
    el.querySelectorAll('[data-open]').forEach(a=>a.onclick=e=>{e.preventDefault();openStudent(a.dataset.open);});
  };
  const closeChat=()=>{if(chatUnsub){chatUnsub();subs=subs.filter(x=>x!==chatUnsub);chatUnsub=null;}};
  const openStudent=sid=>{
    const s=students[sid];if(!s)return;openSid=sid;closeChat();
    const p=s.progress||{};
    const bars=(R.ALL_SUBJECTS||R.SUBJECTS).map(x=>{const v=(p.subj&&p.subj[x.id])||0;return `<div class="sbar"><span>${x.name}${x.term===2?' ف٢':''}</span><div class="bar"><i style="width:${v}%"></i></div><span>${num(v)}٪</span></div>`;}).join('');
    $('#tDetail').innerHTML=`<div class="row" style="justify-content:space-between"><h3>${esc(s.name||'')}</h3><button class="btn" id="tBack">← كل المحادثات</button></div>
      <details><summary class="small" style="cursor:pointer">التقدّم في كل مادة</summary><div class="stack" style="gap:6px;margin-top:8px">${bars}</div></details>${chatBox('tc')}`;
    document.querySelectorAll('#tStu tr').forEach(r=>r.classList.toggle('sel',r.dataset.sid===sid));
    chatUnsub=bindChat('tc',code,sid);
    $('#tBack').onclick=()=>{closeChat();openSid=null;$('#tDetail').innerHTML=`<h3>${ico('chat')} المحادثات</h3><div class="stack" style="gap:6px" id="tChats"></div>`;document.querySelectorAll('#tStu tr').forEach(r=>r.classList.remove('sel'));drawChats();};
    $('#tDetail').scrollIntoView({behavior:'smooth',block:'start'});
  };
  const sorted=()=>Object.keys(students).map(id=>Object.assign({id},students[id])).sort((a,b)=>((b.progress||{}).pct||0)-((a.progress||{}).pct||0));
  $('#tCsv').onclick=()=>exportReport(cur,sorted(),'csv');
  $('#tPrint').onclick=()=>exportReport(cur,sorted(),'print');
  subs.push(db.collection(`classes/${code}/students`).onSnapshot(q=>{
    students={};q.docs.forEach(d=>{students[d.id]=d.data();});
    const arr=sorted();
    const n=arr.length,avg=n?Math.round(arr.reduce((a,s)=>a+((s.progress||{}).pct||0),0)/n):0;
    const wk=arr.filter(s=>s.lastActive&&s.lastActive.toMillis&&Date.now()-s.lastActive.toMillis()<7*864e5).length;
    const mk=arr.map(s=>(s.progress||{}).mockAvg).filter(v=>v!=null);
    $('#tStats').innerHTML=`<div><span class="small muted">عدد الطلاب</span><b>${num(n)}</b></div><div><span class="small muted">متوسط الإنجاز</span><b>${num(avg)}٪</b></div><div><span class="small muted">نشطون هذا الأسبوع</span><b>${num(wk)}</b></div><div><span class="small muted">متوسط الامتحانات</span><b>${mk.length?num(Math.round(mk.reduce((a,b)=>a+b,0)/mk.length))+'٪':'—'}</b></div>`;
    $('#tStu').innerHTML=n?arr.map(s=>{const p=s.progress||{};return `<tr class="pick ${s.id===openSid?'sel':''}" data-sid="${s.id}"><td><b>${esc(s.name||'')}</b></td><td style="min-width:120px"><div class="row" style="gap:6px;flex-wrap:nowrap"><div class="bar" style="flex:1;min-width:60px"><i style="width:${p.pct||0}%"></i></div>${num(p.pct||0)}٪</div></td><td>${num(p.done||0)} / ${num(p.total||0)}</td><td>${p.mockAvg!=null?num(p.mockAvg)+'٪ ('+num(p.mockCount||0)+')':'—'}</td><td>${pct(p.quizAvg)}</td><td>${num(p.wrong||0)}</td><td>${num(p.days7||0)}${p.streak?' · 🔥'+num(p.streak):''}</td><td>${p.goal?num(Math.min(p.today||0,p.goal))+'/'+num(p.goal):'—'}</td><td class="small muted">${ago(s.lastActive)}</td><td><a href="#" class="small muted" data-rm="${s.id}">إزالة</a></td></tr>`;}).join(''):`<tr><td colspan="10" class="muted">لم ينضم أحد بعد. شارك الرمز <b dir="ltr">${esc(code)}</b> مع طلابك.</td></tr>`;
    document.querySelectorAll('#tStu tr.pick').forEach(r=>r.onclick=e=>{if(e.target.closest('[data-rm]'))return;openStudent(r.dataset.sid);});
    document.querySelectorAll('#tStu [data-rm]').forEach(a=>a.onclick=async e=>{e.preventDefault();const s=students[a.dataset.rm];if(!confirm('إزالة '+(s&&s.name||'الطالب')+' من الصف؟'))return;try{await db.doc(`classes/${code}/students/${a.dataset.rm}`).delete();toast('أُزيل الطالب');}catch(x){toast(errMsg(x));}});
    drawChats();
  },e=>{$('#tStu').innerHTML=`<tr><td colspan="10">${errMsg(e)}</td></tr>`;}));
  subs.push(db.collection(`classes/${code}/chats`).onSnapshot(q=>{chats={};q.docs.forEach(d=>{chats[d.id]=d.data();});drawChats();},()=>{}));
}

/* ---------- teacher quizzes: teacher side (feature 3) ---------- */
function bindTeacherQuizzes(code){
  const el=$('#tQuiz');if(!el)return;
  let quizzes=[],editing=false;
  const list=()=>{
    if(editing||!$('#tQuiz'))return;
    el.innerHTML=quizzes.length?quizzes.map(q=>`<div class="qz-item"><div><b>${esc(q.title||'اختبار')}</b><div class="small muted">${qWord((q.qs||[]).length)} · ${when(q.at)}</div></div><div class="row"><button class="btn" data-res="${q.id}">النتائج</button><a href="#" class="small muted" data-qdel="${q.id}">حذف</a></div></div>`).join(''):'<div class="small muted">لا اختبارات بعد. اضغط «اختبار جديد» واكتب أسئلتك (اختيار من متعدد)، فتُصحَّح تلقائيًّا.</div>';
    el.querySelectorAll('[data-res]').forEach(b=>b.onclick=()=>showResults(code,quizzes.find(q=>q.id===b.dataset.res)));
    el.querySelectorAll('[data-qdel]').forEach(a=>a.onclick=async e=>{e.preventDefault();if(!confirm('حذف هذا الاختبار؟ لن يراه الطلاب بعدها.'))return;try{await db.doc(`classes/${code}/quizzes/${a.dataset.qdel}`).delete();toast('حُذف الاختبار');}catch(x){toast(errMsg(x));}});
  };
  subs.push(db.collection(`classes/${code}/quizzes`).orderBy('at','desc').limit(30).onSnapshot(q=>{quizzes=q.docs.map(d=>Object.assign({id:d.id},d.data()));list();},e=>{el.innerHTML=`<div class="small muted">${errMsg(e)}</div>`;}));
  $('#tQNew').onclick=()=>{editing=true;editor();};
  function editor(){
    const qs=[{q:'',o:['','','',''],a:0}];let title='';
    const draw=()=>{
      el.innerHTML=`<div class="stack" style="gap:10px"><input class="inp" id="qzTitle" maxlength="80" value="${esc(title)}" placeholder="عنوان الاختبار، مثل: اختبار قصير – الوحدة الأولى">
        ${qs.map((x,i)=>`<div class="qz-q"><div class="row" style="justify-content:space-between"><b>السؤال ${num(i+1)}</b>${qs.length>1?`<a href="#" class="small muted" data-qrm="${i}">حذف السؤال</a>`:''}</div>
          <textarea class="inp" rows="2" maxlength="400" data-q="${i}" placeholder="نص السؤال">${esc(x.q)}</textarea>
          <div class="qz-ed">${x.o.map((o,j)=>`<input type="radio" name="qa${i}" value="${j}" ${x.a===j?'checked':''} title="الإجابة الصحيحة"><input class="inp" maxlength="200" data-o="${i}-${j}" placeholder="الخيار ${num(j+1)}" value="${esc(o)}">`).join('')}</div>
          <span class="small muted">اختر الدائرة بجانب الإجابة الصحيحة.</span></div>`).join('')}
        <div class="cls-err" id="qzErr"></div>
        <div class="row"><button class="btn" id="qzAdd">+ سؤال آخر</button><button class="btn pri" id="qzSave">أرسل الاختبار للصف</button><button class="btn" id="qzCancel">إلغاء</button></div></div>`;
      const read=()=>{title=$('#qzTitle').value;qs.forEach((x,i)=>{x.q=el.querySelector(`[data-q="${i}"]`).value.trim();x.o=x.o.map((o,j)=>el.querySelector(`[data-o="${i}-${j}"]`).value.trim());const r=el.querySelector(`input[name="qa${i}"]:checked`);x.a=r?+r.value:0;});};
      el.querySelectorAll('[data-qrm]').forEach(a=>a.onclick=e=>{e.preventDefault();read();qs.splice(+a.dataset.qrm,1);draw();});
      $('#qzAdd').onclick=()=>{read();if(qs.length>=30){toast('الحد الأقصى ٣٠ سؤالًا');return;}qs.push({q:'',o:['','','',''],a:0});draw();};
      $('#qzCancel').onclick=()=>{editing=false;list();};
      $('#qzSave').onclick=async()=>{
        read();title=title.trim();
        if(!title){$('#qzErr').textContent='اكتب عنوان الاختبار';return;}
        const bad=qs.findIndex(x=>!x.q||x.o.filter(Boolean).length<2||!x.o[x.a]);
        if(bad>=0){$('#qzErr').textContent='أكمل السؤال '+num(bad+1)+': نص السؤال، وخياران على الأقل، والإجابة الصحيحة غير فارغة';return;}
        const clean=qs.map(x=>{const opts=[],map={};x.o.forEach((o,j)=>{if(o){map[j]=opts.length;opts.push(o);}});return{q:x.q,o:opts,a:map[x.a]};});
        $('#qzSave').disabled=true;
        try{await db.collection(`classes/${code}/quizzes`).add({title,qs:clean,at:TS()});editing=false;toast('أُرسل الاختبار للطلاب');list();}
        catch(e){$('#qzErr').textContent=errMsg(e);$('#qzSave').disabled=false;}
      };
    };
    draw();
  }
  async function showResults(code,q){
    if(!q)return;editing=true;
    el.innerHTML=loading;
    let rs=[];try{rs=(await db.collection(`classes/${code}/quizzes/${q.id}/results`).get()).docs.map(d=>d.data()).sort((a,b)=>b.score-a.score);}catch(e){el.innerHTML=`<div class="small muted">${errMsg(e)}</div>`;return;}
    const qs=q.qs||[];
    const perQ=qs.map((x,i)=>rs.length?Math.round(rs.filter(r=>r.answers&&r.answers[i]===x.a).length/rs.length*100):null);
    const avg=rs.length?Math.round(rs.reduce((a,r)=>a+r.score/r.total*100,0)/rs.length):null;
    el.innerHTML=`<div class="stack" style="gap:10px"><div class="row" style="justify-content:space-between"><b>${esc(q.title)} · ${num(rs.length)} سلّموا · المتوسط ${pct(avg)}</b><button class="btn" id="qzBack">← رجوع</button></div>
      <div class="cls-scroll"><table class="cls-tbl"><thead><tr><th>الطالب</th><th>العلامة</th><th>النسبة</th><th>وقت التسليم</th></tr></thead><tbody>${rs.map(r=>`<tr><td>${esc(r.name||'')}</td><td>${num(r.score)}/${num(r.total)}</td><td>${num(Math.round(r.score/r.total*100))}٪</td><td class="small muted">${when(r.at)}</td></tr>`).join('')||'<tr><td colspan="4" class="muted">لم يسلّم أحد بعد.</td></tr>'}</tbody></table></div>
      <b class="small">نسبة الإجابة الصحيحة لكل سؤال (الأقل يحتاج إعادة شرح):</b>
      ${qs.map((x,i)=>`<div class="sbar" style="grid-template-columns:1fr 120px 44px"><span>${num(i+1)}. ${esc(x.q.slice(0,70))}</span><div class="bar"><i style="width:${perQ[i]||0}%;${perQ[i]!=null&&perQ[i]<50?'background:#D03B3B':''}"></i></div><span>${pct(perQ[i])}</span></div>`).join('')}</div>`;
    $('#qzBack').onclick=()=>{editing=false;list();};
  }
}

/* ---------- class report (feature 4) ---------- */
async function exportReport(cls,arr,kind){
  let quizzes=[],res={};
  try{
    quizzes=(await db.collection(`classes/${cls.code}/quizzes`).orderBy('at').get()).docs.map(d=>Object.assign({id:d.id},d.data()));
    await Promise.all(quizzes.map(async q=>{res[q.id]={};(await db.collection(`classes/${cls.code}/quizzes/${q.id}/results`).get()).docs.forEach(d=>{res[q.id][d.id]=d.data();});}));
  }catch(e){toast(errMsg(e));}
  const date=new Date().toLocaleDateString('ar-JO');
  const head=['الطالب','الإنجاز ٪','الدروس المنجزة','عدد الدروس','الامتحانات التجريبية ٪','اختبارات الدروس ٪','الأخطاء','أيام النشاط (٧)','أيام متتالية',...(R.ALL_SUBJECTS||R.SUBJECTS).map(s=>s.name+(s.term===2?' ف٢':'')+' ٪'),...quizzes.map(q=>q.title+' (من '+(q.qs||[]).length+')'),'آخر نشاط'];
  const rows=arr.map(s=>{const p=s.progress||{};return [s.name||'',p.pct||0,p.done||0,p.total||0,p.mockAvg==null?'':p.mockAvg,p.quizAvg==null?'':p.quizAvg,p.wrong||0,p.days7||0,p.streak||0,...(R.ALL_SUBJECTS||R.SUBJECTS).map(x=>(p.subj&&p.subj[x.id])||0),...quizzes.map(q=>{const r=res[q.id]&&res[q.id][s.id];return r?r.score:'';}),s.lastActive&&s.lastActive.toDate?s.lastActive.toDate().toLocaleDateString('ar-JO'):''];});
  if(kind==='csv'){
    const cell=v=>{const t=String(v);return /[",\n]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t;};
    const csv='﻿'+[head,...rows].map(r=>r.map(cell).join(',')).join('\r\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download=`تقرير-${(cls.name||'الصف').replace(/[\\/:*?"<>|]/g,'')}-${R.dayKey()}.csv`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);
    toast('نُزّل التقرير، افتحه في Excel');return;
  }
  const html=`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>تقرير ${esc(cls.name||'')}</title><style>body{font-family:Tahoma,Arial,sans-serif;margin:24px;color:#111}h1{font-size:20px;margin:0 0 4px}p{color:#555;margin:0 0 14px;font-size:13px}table{border-collapse:collapse;width:100%;font-size:11px}th,td{border:1px solid #bbb;padding:5px 6px;text-align:center}th{background:#eef1f7}td:first-child,th:first-child{text-align:right}@page{size:landscape;margin:12mm}</style></head><body><h1>تقرير صف ${esc(cls.name||'')}</h1><p>رفيق الفريد · المعلم: ${esc(cls.teacherName||'')} · ${date} · عدد الطلاب: ${arr.length}</p><table><thead><tr>${head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></body></html>`;
  const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0;left:-9999px';document.body.appendChild(f);
  f.contentDocument.open();f.contentDocument.write(html);f.contentDocument.close();
  setTimeout(()=>{try{f.contentWindow.focus();f.contentWindow.print();}catch(e){toast('تعذّرت الطباعة');}setTimeout(()=>f.remove(),60000);},300);
}

if(onPage())reroute();
})();
