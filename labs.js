/* رفيق الفريد — الرسومات (FIGS) والمختبرات التفاعلية (LABS) */
(function(){
"use strict";
/* ---------- shared SVG styling ---------- */
const st=document.createElement('style');
st.textContent=`
.s-c{stroke:var(--c,var(--accent))}.f-c{fill:var(--c,var(--accent))}
.s-ink{stroke:var(--ink)}.f-ink{fill:var(--ink)}
.s-muted{stroke:var(--muted)}.f-muted{fill:var(--muted)}
.s-bad{stroke:var(--bad)}.f-bad{fill:var(--bad)}
.s-good{stroke:var(--good)}.f-good{fill:var(--good)}
.s-warn{stroke:var(--warn)}.f-warn{fill:var(--warn)}
.s-line{stroke:var(--line)}.f-line{fill:var(--line)}
.f-card{fill:var(--card)}.f-soft{fill:var(--soft)}.f-paper{fill:var(--paper)}
.f-cl{fill:color-mix(in srgb,var(--c,var(--accent)) 16%,var(--card))}
.f-badl{fill:color-mix(in srgb,var(--bad) 16%,var(--card))}
.f-goodl{fill:color-mix(in srgb,var(--good) 18%,var(--card))}
.f-warnl{fill:color-mix(in srgb,var(--warn) 20%,var(--card))}
.nf{fill:none}
svg text{font-family:"IBM Plex Sans Arabic",Tahoma,sans-serif}
svg .mono{font-family:"IBM Plex Mono",Consolas,monospace}
.lab-svg{direction:ltr}
`;
document.head.appendChild(st);
const KS=['c','ink','muted','bad','good','warn'];
const defs=document.createElementNS('http://www.w3.org/2000/svg','svg');
defs.setAttribute('width','0');defs.setAttribute('height','0');defs.style.position='absolute';
defs.innerHTML='<defs>'+KS.map(k=>`<marker id="ah-${k}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="f-${k}"/></marker>`).join('')+'</defs>';
document.addEventListener('DOMContentLoaded',()=>document.body.appendChild(defs));
if(document.body)document.body.appendChild(defs);

const S=(w,h,inner,extra='')=>`<svg class="lab-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" ${extra}>${inner}</svg>`;
const A=(x1,y1,x2,y2,k='c',w=3,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="s-${k}" stroke-width="${w}" ${dash?`stroke-dasharray="${dash}"`:''} marker-end="url(#ah-${k})"/>`;
const L=(x1,y1,x2,y2,k='ink',w=1.5,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="s-${k}" stroke-width="${w}" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
const T=(x,y,t,o={})=>`<text x="${x}" y="${y}" class="f-${o.k||'ink'} ${o.mono?'mono':''}" font-size="${o.s||14}" text-anchor="${o.a||'middle'}" ${o.w?`font-weight="${o.w}"`:''} ${o.dir?`direction="${o.dir}"`:''}>${t}</text>`;
const C=(x,y,r,cls='f-c',extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" class="${cls}" ${extra}/>`;
const R=(x,y,w,h,cls='f-card s-line',rx=8,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${cls}" ${extra}/>`;
const fmt=(n,d=2)=>{if(!isFinite(n))return '—';const v=Math.abs(n)<1e-9?0:n;return (+v.toFixed(d)).toString();};
const sci=n=>{if(n===0)return '0';const e=Math.floor(Math.log10(Math.abs(n)));const m=n/Math.pow(10,e);return `${m.toFixed(2)}×10${sup(e)}`;};
const sup=e=>String(e).split('').map(c=>({'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'}[c])).join('');
const rad=d=>d*Math.PI/180, deg=r=>r*180/Math.PI;
function grid(w,h,step,ox,oy){let g='';for(let x=ox%step;x<=w;x+=step)g+=L(x,0,x,h,'line',1);for(let y=oy%step;y<=h;y+=step)g+=L(0,y,w,y,'line',1);return g;}
function axes(w,h,ox,oy,lx='x',ly='y'){return A(10,oy,w-10,oy,'muted',1.5)+A(ox,h-10,ox,10,'muted',1.5)+T(w-14,oy-8,lx,{k:'muted',s:13})+T(ox+14,20,ly,{k:'muted',s:13});}
function slider(id,label,min,max,step,val,unit=''){return `<label for="${id}">${label}: <span class="v" id="${id}v">${val}${unit}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;}
function ro(items){return `<div class="readout">${items.map(([k,id])=>`<div><small>${k}</small><b id="${id}">—</b></div>`).join('')}</div>`;}
const $=(h,s)=>h.querySelector(s);

/* =========================================================
   FIGS — رسومات الدروس
   ========================================================= */
const F=window.FIGS;

/* ---------- الفيزياء ---------- */
F.vecRep=()=>{const ox=60,oy=230,ang=35,len=230;const x=ox+len*Math.cos(rad(ang)),y=oy-len*Math.sin(rad(ang));
 return{svg:S(420,270,grid(420,270,20,ox,oy)+axes(420,270,ox,oy,'+x','+y')+A(ox,oy,x,y,'c',4)+`<path d="M ${ox+50} ${oy} A 50 50 0 0 0 ${ox+50*Math.cos(rad(ang))} ${oy-50*Math.sin(rad(ang))}" class="s-warn nf" stroke-width="2"/>`+T(ox+70,oy-14,'θ = 35°',{k:'warn',s:14,mono:1})+T(x-10,y-12,'A',{w:700,s:18,k:'c'})+T(ox-8,oy+18,'(0,0) الذيل',{k:'muted',s:12})+T(x+6,y+26,'الرأس',{k:'muted',s:12})+T(250,262,'طول السهم = المقدار (بمقياس رسم) · الزاوية = الاتجاه',{k:'muted',s:12})),cap:'تمثيل متجه بيانيًّا: ذيله عند نقطة الأصل، وطوله يمثل المقدار حسب مقياس الرسم، واتجاهه زاوية θ مع محور +x.'};};

F.dotCross=()=>({svg:'',cap:'حرّك الزاوية θ لترى كيف يتغير الضرب القياسي (cos) والضرب المتجهي (sin) لمتجهين مقدارهما A = 5 و B = 4.',mount:el=>{
 el.innerHTML=`<div style="display:grid;gap:10px">${'<div id="dcS"></div>'}${slider('dcT','الزاوية θ',0,180,1,60,'°')}<div class="readout"><div><small>A·B = AB cosθ</small><b id="dcD">—</b></div><div><small>|A×B| = AB sinθ</small><b id="dcX">—</b></div></div></div>`;
 const draw=()=>{const t=+$(el,'#dcT').value;$(el,'#dcTv').textContent=t+'°';const ox=170,oy=150,a=5*24,b=4*24;
  const bx=ox+b*Math.cos(rad(t)),by=oy-b*Math.sin(rad(t));
  $(el,'#dcS').innerHTML=S(400,190,A(ox,oy,ox+a,oy,'c',4)+A(ox,oy,bx,by,'bad',4)+`<path d="M ${ox+34} ${oy} A 34 34 0 ${t>180?1:0} 0 ${ox+34*Math.cos(rad(t))} ${oy-34*Math.sin(rad(t))}" class="s-warn nf" stroke-width="2"/>`+T(ox+a+14,oy+5,'A',{k:'c',w:700,s:16})+T(bx+(Math.cos(rad(t))>=0?12:-12),by-6,'B',{k:'bad',w:700,s:16})+T(ox+52,oy-22,'θ',{k:'warn',s:15})+(t>0&&t<180?L(bx,by,bx,oy,'muted',1,'4 4')+T(bx+(Math.cos(rad(t))>=0?28:-28),(by+oy)/2,'B sinθ',{k:'muted',s:12,mono:1}):'')+L(ox,oy,bx,oy,'warn',2,'5 4'),'style="max-width:420px"');
  $(el,'#dcD').textContent=fmt(20*Math.cos(rad(t)),2);$(el,'#dcX').textContent=fmt(20*Math.sin(rad(t)),2);};
 $(el,'#dcT').oninput=draw;draw();}});

F.vecAdd=()=>{const o=[40,210];const a=[150,-60],b=[120,70];const p1=[o[0]+a[0],o[1]+a[1]],p2=[p1[0]+b[0],p1[1]+b[1]];
 const s=[470,210];const q1=[s[0]+a[0]*.7,s[1]+a[1]*.7],q2=[q1[0]-b[0]*.7,q1[1]-b[1]*.7];
 return{svg:S(760,260,A(o[0],o[1],p1[0],p1[1],'c',4)+A(p1[0],p1[1],p2[0],p2[1],'bad',4)+A(o[0],o[1],p2[0],p2[1],'good',4,'')+T((o[0]+p1[0])/2-10,(o[1]+p1[1])/2-10,'A',{k:'c',w:700,s:17})+T((p1[0]+p2[0])/2+14,(p1[1]+p2[1])/2-6,'B',{k:'bad',w:700,s:17})+T((o[0]+p2[0])/2,(o[1]+p2[1])/2+24,'R = A + B',{k:'good',w:700,s:15,mono:1})+T(170,250,'الجمع: الذيل على الرأس',{k:'muted',s:13})
 +A(s[0],s[1],q1[0],q1[1],'c',4)+A(q1[0],q1[1],q2[0],q2[1],'bad',4,'6 4')+A(s[0],s[1],q2[0],q2[1],'warn',4)+T((s[0]+q1[0])/2-12,(s[1]+q1[1])/2-8,'A',{k:'c',w:700,s:17})+T((q1[0]+q2[0])/2+22,(q1[1]+q2[1])/2,'−B',{k:'bad',w:700,s:17})+T((s[0]+q2[0])/2+10,(s[1]+q2[1])/2+26,'A − B = A + (−B)',{k:'warn',w:700,s:14,mono:1})+T(600,250,'الطرح: جمع A مع معكوس B',{k:'muted',s:13})),cap:'جمع متجهين بطريقة الذيل على الرأس (يمين)، وطرحهما بجمع المتجه الأول مع سالب الثاني (يسار).'};};

F.vecComp=()=>{const ox=70,oy=240,ang=40,len=240;const x=ox+len*Math.cos(rad(ang)),y=oy-len*Math.sin(rad(ang));
 return{svg:S(440,280,grid(440,280,20,ox,oy)+axes(440,280,ox,oy,'x','y')+A(ox,oy,x,oy,'bad',4)+A(ox,oy,ox,y,'good',4)+L(x,oy,x,y,'muted',1.5,'6 5')+L(ox,y,x,y,'muted',1.5,'6 5')+A(ox,oy,x,y,'c',4)+`<path d="M ${ox+46} ${oy} A 46 46 0 0 0 ${ox+46*Math.cos(rad(ang))} ${oy-46*Math.sin(rad(ang))}" class="s-warn nf" stroke-width="2"/>`+T(ox+64,oy-14,'θ',{k:'warn',s:15})+T(x-30,y-10,'A',{k:'c',w:700,s:18})+T((ox+x)/2,oy+22,'Aₓ = A cosθ',{k:'bad',s:14,mono:1,w:600})+T(ox-6,(oy+y)/2,'A_y = A sinθ',{k:'good',s:14,mono:1,w:600,a:'end'})+T(300,40,'A = √(Aₓ² + A_y²)',{k:'ink',s:14,mono:1})),cap:'تحليل المتجه A إلى مركبتين متعامدتين: أفقية Aₓ ورأسية A_y، ومحصلتهما المتجه نفسه.'};};

F.xtGraph=()=>{const ox=50,oy=230,w=420,h=250;const px=t=>ox+t*36,py=x=>oy-x*18;
 let p1=`M ${px(0)} ${py(4)} L ${px(10)} ${py(4)}`,p2=`M ${px(0)} ${py(0)} L ${px(10)} ${py(9)}`,p3='M '+[...Array(41)].map((_,i)=>{const t=i/4;return `${px(t)} ${py(0.11*t*t)}`;}).join(' L ');
 return{svg:S(w,h+30,grid(w,h,18,ox,oy)+axes(w,h,ox,oy,'t (s)','x (m)')+`<path d="${p1}" class="s-muted nf" stroke-width="3"/><path d="${p2}" class="s-c nf" stroke-width="3"/><path d="${p3}" class="s-bad nf" stroke-width="3"/>`+T(px(8.6),py(4)-8,'ساكن',{k:'muted',s:13})+T(px(7.2),py(6.5)-10,'سرعة ثابتة',{k:'c',s:13,w:600})+T(px(9.1),py(9.6),'متسارع',{k:'bad',s:13,w:600})+T(w/2,h+24,'الميل = السرعة',{k:'muted',s:13})),cap:'منحنى الموقع–الزمن: الخط الأفقي سكون، والخط المستقيم المائل سرعة ثابتة، والمنحنى سرعة متغيرة (تسارع).'};};

F.vtGraph=()=>{const ox=50,oy=230,w=420,h=250;const px=t=>ox+t*34,py=v=>oy-v*9;
 return{svg:S(w,h+30,grid(w,h,17,ox,oy)+axes(w,h,ox,oy,'t (s)','v (m/s)')+`<path d="M ${px(0)} ${py(4)} L ${px(10)} ${py(22)} L ${px(10)} ${oy} L ${px(0)} ${oy} Z" class="f-cl"/><path d="M ${px(0)} ${py(4)} L ${px(10)} ${py(22)}" class="s-c nf" stroke-width="3"/>`+L(px(4),py(11.2),px(8),py(11.2),'warn',2,'5 4')+L(px(8),py(11.2),px(8),py(18.4),'warn',2,'5 4')+T(px(6),py(11.2)+18,'Δt',{k:'warn',s:13,mono:1})+T(px(8)+20,py(14.8),'Δv',{k:'warn',s:13,mono:1})+T(px(5),oy-30,'المساحة = الإزاحة',{k:'c',s:14,w:600})+T(px(3),py(18),'الميل = التسارع a',{k:'warn',s:13})),cap:'منحنى السرعة–الزمن لحركة بتسارع ثابت: الميل يساوي التسارع، والمساحة المظللة تساوي الإزاحة.'};};

F.freeFall=()=>{let g='';const ys=[0,1,2,3,4,5].map(t=>4.9*t*t*0.9);ys.forEach((y,i)=>{const yy=30+y;g+=C(120,yy,9,'f-c')+T(70,yy+5,'t = '+i+' s',{k:'muted',s:12,mono:1,a:'end'})+(i?A(150,yy,150,yy+Math.min(70,i*13),'bad',2.5):'')+(i?T(200,yy+8,'v = '+(9.8*i).toFixed(1),{k:'bad',s:12,mono:1,a:'start'}):T(200,yy+5,'v = 0',{k:'bad',s:12,mono:1,a:'start'}));});
 g+=A(330,40,330,140,'warn',3)+T(345,95,'g = 9.8 m/s²',{k:'warn',s:13,mono:1,a:'start'});
 return{svg:S(480,180+4.9*25*0.9,g),cap:'جسم يسقط سقوطًا حرًّا من السكون: المسافات بين المواقع تزداد كل ثانية لأن السرعة تزداد 9.8 m/s كل ثانية.'};};

F.projectile=()=>{const ox=40,oy=250,v0=26,th=55,g=9.8,sc=4.2;const T_=2*v0*Math.sin(rad(th))/g;let d='';for(let i=0;i<=60;i++){const t=T_*i/60;const x=v0*Math.cos(rad(th))*t,y=v0*Math.sin(rad(th))*t-.5*g*t*t;d+=(i?' L ':'M ')+(ox+x*sc)+' '+(oy-y*sc);}
 const pt=t=>[ox+v0*Math.cos(rad(th))*t*sc,oy-(v0*Math.sin(rad(th))*t-.5*g*t*t)*sc];let arr='';[0,T_*.25,T_*.5,T_*.75,T_].forEach(t=>{const [x,y]=pt(t);const vx=v0*Math.cos(rad(th)),vy=v0*Math.sin(rad(th))-g*t;arr+=A(x,y,x+vx*2.2,y,'bad',2.5)+(Math.abs(vy)>0.5?A(x,y,x,y-vy*2.2,'good',2.5):'')+C(x,y,5,'f-c');});
 const R_=v0*v0*Math.sin(rad(2*th))/g,H=Math.pow(v0*Math.sin(rad(th)),2)/(2*g);
 return{svg:S(560,300,L(20,oy,540,oy,'muted',1.5)+`<path d="${d}" class="s-c nf" stroke-width="2.5" stroke-dasharray="6 5"/>`+arr+L(ox+R_*sc/2,oy,ox+R_*sc/2,oy-H*sc,'warn',1.5,'4 4')+T(ox+R_*sc/2+8,oy-H*sc/2,'أقصى ارتفاع h',{k:'warn',s:13,a:'start'})+A(ox,oy+22,ox+R_*sc,oy+22,'muted',1.5)+T(ox+R_*sc/2,oy+40,'المدى الأفقي R',{k:'muted',s:13})+T(420,40,'vₓ ثابتة',{k:'bad',s:13,a:'start'})+T(420,62,'v_y تتغير',{k:'good',s:13,a:'start'})+T(ox+R_*sc/2,oy-H*sc-14,'v_y = 0',{k:'good',s:12,mono:1})),cap:'مسار المقذوف: المركبة الأفقية للسرعة (أحمر) ثابتة، والمركبة الرأسية (أخضر) تتناقص حتى تصبح صفرًا عند القمة ثم تتزايد نحو الأسفل.'};};

F.circular=()=>{const cx=180,cy=150,r=105;let g=C(cx,cy,r,'nf s-line','stroke-width="2"')+C(cx,cy,4,'f-ink');[30,150,270].forEach(a=>{const x=cx+r*Math.cos(rad(a)),y=cy-r*Math.sin(rad(a));const tx=-Math.sin(rad(a)),ty=-Math.cos(rad(a));g+=C(x,y,9,'f-c')+A(x,y,x+tx*70,y+ty*70,'bad',3)+A(x,y,x+(cx-x)*.45,y+(cy-y)*.45,'good',3);});
 g+=T(380,70,'v: مماسية',{k:'bad',s:14,a:'start',w:600})+T(380,96,'a_c: نحو المركز',{k:'good',s:14,a:'start',w:600})+T(380,130,'a_c = v² / r',{k:'ink',s:15,mono:1,a:'start'});
 return{svg:S(540,300,g),cap:'الحركة الدائرية المنتظمة: السرعة مماسية ثابتة المقدار متغيرة الاتجاه، والتسارع المركزي يتجه دائمًا نحو المركز.'};};

F.fbd=()=>({svg:S(520,300,L(40,210,480,210,'ink',2)+R(200,140,120,70,'f-cl s-c',6,'stroke-width="2"')+T(260,182,'m',{s:18,w:700,k:'c'})+A(320,175,440,175,'c',4)+T(450,170,'F',{k:'c',w:700,s:16,a:'start'})+A(200,190,120,190,'bad',4)+T(110,186,'f (احتكاك)',{k:'bad',s:13,a:'end'})+A(260,210,260,285,'warn',4)+T(272,282,'F_g = mg',{k:'warn',s:14,mono:1,a:'start'})+A(260,140,260,60,'good',4)+T(272,66,'F_N',{k:'good',s:14,mono:1,a:'start'})+T(260,24,'ΣF = F − f = m a',{s:15,mono:1})),cap:'مخطط الجسم الحر لصندوق يُسحب أفقيًّا: القوة الرأسية العمودية تتزن مع الوزن، والقوة المحصلة أفقية.'});

F.newton3=()=>({svg:S(520,220,R(60,80,130,90,'f-cl s-c',10,'stroke-width="2"')+T(125,132,'A',{k:'c',w:700,s:22})+R(330,80,130,90,'f-badl s-bad',10,'stroke-width="2"')+T(395,132,'B',{k:'bad',w:700,s:22})+A(200,110,320,110,'c',4)+T(260,98,'F_AB',{k:'c',s:14,mono:1})+A(320,150,200,150,'bad',4)+T(260,176,'F_BA',{k:'bad',s:14,mono:1})+T(260,210,'F_AB = − F_BA  (على جسمين مختلفين)',{s:14,mono:1})),cap:'القانون الثالث لنيوتن: قوة A في B تساوي قوة B في A مقدارًا وتعاكسها اتجاهًا، وكل منهما تؤثر في جسم مختلف.'});

/* ---------- الكيمياء ---------- */
function wlColor(nm){let r=0,g=0,b=0;if(nm>=380&&nm<440){r=-(nm-440)/60;b=1;}else if(nm<490){g=(nm-440)/50;b=1;}else if(nm<510){g=1;b=-(nm-510)/20;}else if(nm<580){r=(nm-510)/70;g=1;}else if(nm<645){r=1;g=-(nm-645)/65;}else if(nm<=780){r=1;}return `rgb(${Math.round(r*255)},${Math.round(g*255)},${Math.round(b*255)})`;}
F.emSpectrum=()=>{let stops='';for(let nm=380;nm<=750;nm+=10)stops+=`<stop offset="${(nm-380)/370}" stop-color="${wlColor(nm)}"/>`;
 const regions=['غاما','سينية','فوق بنفسجية','','تحت حمراء','ميكروويف','راديو'];let g='';const xs=[20,95,170,245,410,485,560,640];regions.forEach((t,i)=>{if(!t)return;g+=R(xs[i],40,xs[i+1]-xs[i]-4,34,'f-soft s-line',6)+T((xs[i]+xs[i+1])/2-2,62,t,{s:12});});
 return{svg:S(660,200,`<defs><linearGradient id="vis" x1="0" x2="1">${stops}</linearGradient></defs>`+g+`<rect x="245" y="40" width="161" height="34" rx="6" fill="url(#vis)"/>`+T(325,30,'الطيف المرئي',{s:13,w:600})+L(245,80,245,120,'muted',1,'3 3')+L(406,80,406,120,'muted',1,'3 3')+T(245,134,'≈ 350 nm',{k:'muted',s:11,mono:1})+T(406,134,'≈ 800 nm',{k:'muted',s:11,mono:1})+A(30,165,630,165,'c',2)+T(330,190,'الطول الموجي يزداد ← والتردد والطاقة يقلان',{k:'c',s:13})),cap:'الطيف الكهرمغناطيسي: الضوء المرئي حزمة ضيقة. كلما قصر الطول الموجي زاد التردد وطاقة الفوتون (c = λν ، E = hν).'};};

F.bohrLevels=()=>{const y=n=>40+260*(1-1/(n*n))*0.93;let g='';for(let n=1;n<=6;n++){g+=L(70,330-y(n)+40,520,330-y(n)+40,'ink',n===1?2.5:1.5)+T(60,330-y(n)+44,'n = '+n,{s:12,mono:1,a:'end',k:'muted'})+T(530,330-y(n)+44,(-2.18/(n*n)).toFixed(3)+'×10⁻¹⁸ J',{s:11,mono:1,a:'start',k:'muted'});}
 const yy=n=>330-y(n)+40;
 [2,3,4].forEach((n,i)=>g+=A(110+i*22,yy(n),110+i*22,yy(1)-3,'muted',2));g+=T(132,yy(1)+24,'ليمان (فوق بنفسجية)',{s:12,k:'muted'});
 [[3,656],[4,486],[5,434],[6,410]].forEach(([n,nm],i)=>{g+=`<line x1="${250+i*26}" y1="${yy(n)}" x2="${250+i*26}" y2="${yy(2)-3}" stroke="${wlColor(nm)}" stroke-width="3" marker-end="url(#ah-ink)"/>`;});g+=T(290,yy(2)+22,'بالمر (مرئية)',{s:12,w:600});
 [4,5,6].forEach((n,i)=>g+=A(410+i*22,yy(n),410+i*22,yy(3)-3,'bad',2));g+=T(432,yy(3)+22,'باشن (تحت حمراء)',{s:12,k:'bad'});
 g+=T(295,20,'E = 0 عند n = ∞',{k:'muted',s:12});
 return{svg:S(680,360,g),cap:'مستويات الطاقة في ذرة الهيدروجين وسلاسل الانبعاث: الهبوط إلى n = 1 فوق بنفسجي، وإلى n = 2 مرئي (أحمر 656 nm، أزرق مخضر 486 nm، بنفسجي 434 و 410 nm)، وإلى n = 3 تحت أحمر.'};};

F.orbitals=()=>{const lobe=(cx,cy,rx,ry,rot,cls)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" class="${cls}" opacity=".85"/>`;
 const p=(cx,cy,rot,name)=>{const dx=Math.cos(rad(rot))*32,dy=Math.sin(rad(rot))*32;return L(cx-60,cy,cx+60,cy,'line',1)+L(cx,cy-60,cx,cy+60,'line',1)+lobe(cx+dx,cy+dy,32,15,rot,'f-cl s-c')+lobe(cx-dx,cy-dy,32,15,rot,'f-cl s-c')+C(cx,cy,3,'f-ink')+T(cx,cy+82,name,{s:14,mono:1,w:600});};
 return{svg:S(680,200,`<defs><radialGradient id="sg"><stop offset="0" stop-opacity=".9" class="f-c" style="stop-color:var(--c)"/><stop offset="1" stop-opacity=".15" style="stop-color:var(--c)"/></radialGradient></defs>`+`<circle cx="80" cy="90" r="50" fill="url(#sg)"/>`+C(80,90,3,'f-ink')+T(80,172,'s (كروي)',{s:14,w:600})+p(250,90,0,'pₓ')+p(420,90,90,'p_y')+p(590,90,-35,'p_z')),cap:'أشكال الأفلاك: فلك s كروي، وأفلاك p الثلاثة على شكل فصين متقابلين متعامدة (pₓ ، p_y ، p_z).'};};

F.aufbau=()=>{const rows=[['1s'],['2s','2p'],['3s','3p','3d'],['4s','4p','4d','4f'],['5s','5p','5d','5f'],['6s','6p','6d'],['7s','7p']];let g='';const x=c=>70+c*80,y=r=>36+r*42;
 rows.forEach((row,r)=>row.forEach((s,c)=>{g+=R(x(c)-28,y(r)-17,56,30,'f-card s-line',8)+T(x(c),y(r)+5,s,{s:15,mono:1,w:600});}));
 for(let k=0;k<8;k++){const cells=[];for(let c=0;c<4;c++){const r=k-c;if(r>=0&&r<rows.length&&c<rows[r].length)cells.push([r,c]);}if(cells.length<1)continue;const [r0,c0]=cells[0],[r1,c1]=cells[cells.length-1];g+=A(x(c0)+30,y(r0)-22,x(c1)-34,y(r1)+20,'c',2.2);}
 return{svg:S(420,340,g+T(340,320,'اتبع الأسهم من الأعلى',{k:'muted',s:12})),cap:'قاعدة الأسهم القطرية لترتيب ملء المستويات الفرعية: 1s ← 2s ← 2p ← 3s ← 3p ← 4s ← 3d ← 4p ← 5s ← 4d …'};};

F.trends=()=>{let g='';const cw=30,ch=26,x0=40,y0=40;const pos=[[1,1],[1,18],[2,1],[2,2],...[13,14,15,16,17,18].map(c=>[2,c]),[3,1],[3,2],...[13,14,15,16,17,18].map(c=>[3,c]),...[...Array(18)].map((_,i)=>[4,i+1]),...[...Array(18)].map((_,i)=>[5,i+1])];
 pos.forEach(([r,c])=>g+=R(x0+(c-1)*cw,y0+(r-1)*ch,cw-3,ch-3,(c<=2?'f-badl':c>=13?'f-cl':'f-warnl')+' s-line',4));
 g+=A(x0,y0+5*ch+22,x0+18*cw-6,y0+5*ch+22,'c',3)+T(x0+9*cw,y0+5*ch+44,'عبر الدورة: نصف القطر يقل · طاقة التأين والسالبية تزدادان',{s:13,k:'c',w:600});
 g+=A(x0+18*cw+20,y0,x0+18*cw+20,y0+5*ch,'bad',3)+T(x0+18*cw+34,y0+2*ch,'نزولًا:',{s:12,k:'bad',a:'start'})+T(x0+18*cw+34,y0+2*ch+18,'القطر يزداد',{s:12,k:'bad',a:'start'})+T(x0+18*cw+34,y0+2*ch+36,'التأين يقل',{s:12,k:'bad',a:'start'});
 g+=T(x0+cw,y0-10,'s',{k:'bad',s:13,w:700})+T(x0+7*cw,y0-10+3*ch,'d',{k:'warn',s:13,w:700})+T(x0+15*cw,y0-10+ch,'p',{k:'c',s:13,w:700});
 return{svg:S(720,240,g),cap:'الاتجاهات الدورية: عبر الدورة يقل نصف القطر وتزداد طاقة التأين والسالبية الكهربائية، ونزولًا في المجموعة العكس.'};};

F.bonds=()=>{const dots=(cx,cy,r,n,cls='f-ink')=>{let s='';for(let i=0;i<n;i++){const a=i/n*2*Math.PI-Math.PI/2;s+=C(cx+r*Math.cos(a),cy+r*Math.sin(a),4,cls);}return s;};
 let g=T(110,24,'أيونية: انتقال إلكترون',{s:13,w:600})+C(60,90,26,'f-warnl s-warn','stroke-width="2"')+T(60,96,'Na',{s:15,w:700})+C(170,90,32,'f-goodl s-good','stroke-width="2"')+T(170,96,'Cl',{s:15,w:700})+dots(170,90,44,7)+C(60,50,5,'f-bad')+`<path d="M 64 48 Q 115 10 160 44" class="s-bad nf" stroke-width="2" marker-end="url(#ah-bad)"/>`+T(110,160,'Na⁺  Cl⁻',{s:15,mono:1,w:600});
 g+=T(340,24,'تساهمية: تشارك زوج',{s:13,w:600})+C(310,90,30,'f-cl s-c','stroke-width="2"')+C(370,90,30,'f-cl s-c','stroke-width="2"')+T(296,96,'H',{s:16,w:700})+T(384,96,'H',{s:16,w:700})+C(340,82,5,'f-ink')+C(340,98,5,'f-ink')+T(340,160,'H–H',{s:15,mono:1,w:600});
 let sea='';for(let i=0;i<4;i++)for(let j=0;j<3;j++){sea+=C(500+i*44,60+j*40,14,'f-warnl s-warn')+T(500+i*44,65+j*40,'+',{s:14,w:700,k:'warn'});}for(let k=0;k<16;k++){sea+=C(480+((k*37)%160)+10,50+((k*53)%100),3.5,'f-c');}
 g+=T(566,24,'فلزية: بحر إلكترونات',{s:13,w:600})+R(470,38,190,104,'nf s-line',10)+sea+T(566,160,'أيونات موجبة + إلكترونات حرة',{s:12,k:'muted'});
 return{svg:S(680,175,g),cap:'أنواع الروابط: الأيونية بانتقال الإلكترونات، والتساهمية بالتشارك، والفلزية بتجاذب الأيونات الموجبة مع بحر من الإلكترونات الحرة.'};};

F.lattice=()=>{let g='';for(let i=0;i<7;i++)for(let j=0;j<5;j++){const na=(i+j)%2===0;g+=(i<6?L(60+i*70,40+j*55,130+i*70,40+j*55,'line',2):'')+(j<4?L(60+i*70,40+j*55,60+i*70,95+j*55,'line',2):'');}
 for(let i=0;i<7;i++)for(let j=0;j<5;j++){const na=(i+j)%2===0;g+=na?C(60+i*70,40+j*55,12,'f-warn')+T(60+i*70,45+j*55,'+',{s:13,w:700,k:'card'}):C(60+i*70,40+j*55,20,'f-good')+T(60+i*70,46+j*55,'−',{s:15,w:700,k:'card'});}
 return{svg:S(560,300,g+T(280,292,'Na⁺ (صغير) و Cl⁻ (كبير) بالتناوب في شبكة بلورية',{s:13,k:'muted'})),cap:'الشبكة البلورية لكلوريد الصوديوم: كل أيون محاط بأيونات مخالفة الشحنة، لذلك درجة الانصهار مرتفعة والبلورة هشة.'};};

/* ---------- العلوم الحياتية ---------- */
F.naturalSel=()=>{const panels=[[10,10],[8,4],[8,1],[14,0]];let g='';panels.forEach(([gr,br],p)=>{const x0=10+p*170;g+=R(x0,30,155,120,'f-goodl s-line',10);let k=0;for(let i=0;i<gr+br;i++){const x=x0+18+((i*47)%125),y=48+((i*29)%88);const isG=i<gr;g+=`<ellipse cx="${x}" cy="${y}" rx="9" ry="6" class="${isG?'f-good':'f-warn'}"/>`;}g+=T(x0+77,20,['الجيل الأول','الطيور تأكل البني','يبقى الأخضر','الجيل التالي'][p],{s:12,w:600});if(p<3)g+=A(x0+157,90,x0+168,90,'muted',2);g+=T(x0+77,170,`أخضر ${gr} · بني ${br}`,{s:12,k:'muted'});});
 return{svg:S(700,185,g),cap:'الانتخاب الطبيعي: على خلفية خضراء يسهل على الطيور رؤية الخنافس البنية، فيبقى الأخضر ويتكاثر وتزداد نسبته في الجيل التالي.'};};

F.limbs=()=>{const bone=(x,parts)=>{let y=30,g='';parts.forEach(([h,w,cls])=>{g+=R(x-w/2,y,w,h,cls,6);y+=h+4;});return g;};
 const H='f-badl s-bad',RU='f-cl s-c',CA='f-warnl s-warn',PH='f-goodl s-good';
 let g=bone(80,[[70,18,H],[60,26,RU],[20,40,CA],[50,48,PH]])+T(80,270,'الإنسان (ذراع)',{s:13,w:600})+bone(230,[[60,22,H],[70,18,RU],[18,26,CA],[40,22,PH]])+T(230,270,'القط (رِجل)',{s:13,w:600})+bone(380,[[34,30,H],[34,40,RU],[24,56,CA],[70,64,PH]])+T(380,270,'الدلفين (زعنفة)',{s:13,w:600})+bone(530,[[50,16,H],[70,14,RU],[14,24,CA],[80,90,PH]])+T(530,270,'الخفاش (جناح)',{s:13,w:600});
 g+=R(620,40,14,14,H,3)+T(640,52,'العضد',{s:12,a:'start'})+R(620,64,14,14,RU,3)+T(640,76,'الكعبرة والزند',{s:12,a:'start'})+R(620,88,14,14,CA,3)+T(640,100,'الرسغ',{s:12,a:'start'})+R(620,112,14,14,PH,3)+T(640,124,'السلاميات',{s:12,a:'start'});
 return{svg:S(740,290,g),cap:'التشريح المقارن: عظام الطرف الأمامي متشابهة التركيب (العضد، الكعبرة والزند، الرسغ، السلاميات) رغم اختلاف الوظيفة.'};};

F.gradual=()=>{const ax=(x0,t)=>A(x0,250,x0,30,'muted',1.5)+A(x0,250,x0+250,250,'muted',1.5)+T(x0-10,40,'الزمن',{s:12,k:'muted',a:'end'})+T(x0+240,270,'تغيرات شكلية',{s:12,k:'muted',a:'end'})+T(x0+125,20,t,{s:14,w:600});
 let g=ax(40,'نظرية التدرج')+`<path d="M 110 250 L 160 150 L 200 60" class="s-c nf" stroke-width="3"/><path d="M 160 150 L 120 50" class="s-c nf" stroke-width="3"/><path d="M 135 200 L 230 70" class="s-c nf" stroke-width="3"/>`;
 g+=ax(360,'نظرية التوازن المتقطع')+`<path d="M 470 250 L 470 160 L 430 155 L 430 40" class="s-bad nf" stroke-width="3"/><path d="M 470 160 L 470 40" class="s-bad nf" stroke-width="3"/><path d="M 470 200 L 540 195 L 540 40" class="s-bad nf" stroke-width="3"/>`;
 return{svg:S(660,285,g),cap:'التدرج: تغير بطيء ثابت (خطوط مائلة). التوازن المتقطع: قفزات سريعة (خطوط أفقية) تليها مدد طويلة من الاستقرار (خطوط رأسية).'};};

F.virus=()=>{let g=`<polygon points="150,30 190,52 190,98 150,120 110,98 110,52" class="f-cl s-c" stroke-width="2.5"/>`+`<path d="M 130 60 q 10 10 0 20 q -10 10 0 20 M 150 55 q 12 12 0 24 q -12 12 0 24 M 170 62 q 8 9 0 18 q -8 9 0 18" class="s-bad nf" stroke-width="2"/>`+R(140,120,20,70,'f-warnl s-warn',4)+L(140,190,95,235,'ink',2.5)+L(160,190,205,235,'ink',2.5)+L(145,192,120,245,'ink',2.5)+L(155,192,180,245,'ink',2.5)+R(128,186,44,8,'f-ink',2);
 g+=T(260,60,'المحفظة (غلاف بروتيني)',{s:12,a:'start',k:'c'})+L(255,56,192,70,'c',1)+T(260,90,'الحمض النووي',{s:12,a:'start',k:'bad'})+L(255,86,172,84,'bad',1)+T(260,150,'الذيل',{s:12,a:'start',k:'warn'})+L(255,146,162,150,'warn',1)+T(260,230,'ألياف الذيل',{s:12,a:'start'})+L(255,226,205,232,'ink',1)+T(150,270,'آكل البكتيريا (شكل معقد)',{s:13,w:600});
 let spikes='';for(let i=0;i<14;i++){const a=i/14*2*Math.PI;spikes+=L(520+62*Math.cos(a),140+62*Math.sin(a),520+78*Math.cos(a),140+78*Math.sin(a),'good',3)+C(520+80*Math.cos(a),140+80*Math.sin(a),4,'f-good');}
 g+=spikes+C(520,140,62,'f-goodl s-good','stroke-width="2.5"')+C(520,140,44,'f-cl s-c','stroke-width="2"')+`<path d="M 500 130 q 10 -14 20 0 q 10 14 20 0" class="s-bad nf" stroke-width="2.5"/>`+T(520,250,'فيروس مغلّف (الإنفلونزا)',{s:13,w:600})+T(520,272,'غلاف غشائي + محفظة + RNA',{s:12,k:'muted'});
 return{svg:S(660,285,g),cap:'تركيب الفيروس: حمض نووي داخل محفظة بروتينية. آكل البكتيريا له رأس وذيل وألياف، وبعض الفيروسات (كالإنفلونزا) لها غلاف غشائي إضافي.'};};

F.phageCycle=()=>{const box=(x,y,t,cls)=>R(x-62,y-20,124,40,cls,10)+T(x,y+5,t,{s:12.5,w:600});
 let g=box(340,40,'1. الالتصاق','f-card s-line')+box(340,120,'2. حقن الحمض النووي','f-card s-line')+A(340,60,340,98,'muted',2);
 g+=box(170,210,'3. تضاعف وبناء','f-cl s-c')+box(170,290,'4. تجميع','f-cl s-c')+box(170,370,'5. تحلل وتحرر','f-cl s-c')+A(170,230,170,268,'c',2)+A(170,310,170,348,'c',2)+A(300,138,200,190,'c',2)+`<path d="M 108 370 Q 30 200 278 40" class="s-c nf" stroke-width="2" stroke-dasharray="6 5" marker-end="url(#ah-c)"/>`+T(170,410,'الدورة الحالّة',{s:14,w:700,k:'c'});
 g+=box(510,210,'3. اندماج DNA الفيروسي','f-badl s-bad')+box(510,290,'4. انقسام الخلية المصابة','f-badl s-bad')+A(380,138,480,190,'bad',2)+A(510,230,510,268,'bad',2)+`<path d="M 572 290 Q 640 330 560 360" class="s-bad nf" stroke-width="2" marker-end="url(#ah-bad)"/>`+T(600,372,'تكرار',{s:12,k:'bad'})+`<path d="M 448 300 Q 330 340 234 214" class="s-warn nf" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#ah-warn)"/>`+T(340,300,'ظروف معينة',{s:12,k:'warn'})+T(510,410,'الدورة الاندماجية',{s:14,w:700,k:'bad'});
 return{svg:S(680,425,g),cap:'دورتا تكاثر آكل البكتيريا: الحالّة تنتهي بتحلل الخلية، والاندماجية يندمج فيها DNA الفيروسي ويتضاعف مع الخلية، وقد تتحول إلى الحالّة.'};};

F.agents=()=>{const items=[['البكتيريا','خلية كاملة · 1000–5000 nm',300,'f-goodl s-good'],['الفيروس','حمض نووي + محفظة · 20–300 nm',150,'f-cl s-c'],['الفيرويد','RNA حلقي فقط',70,'f-warnl s-warn'],['البريون','بروتين فقط',40,'f-badl s-bad']];let g='';items.forEach(([n,d,w,cls],i)=>{g+=R(170,24+i*52,w,34,cls,8)+T(160,46+i*52,n,{s:14,w:600,a:'end'})+T(180+w,46+i*52,d,{s:12,k:'muted',a:'start'});});
 return{svg:S(680,230,g),cap:'مقارنة العوامل الممرضة من الأعقد إلى الأبسط (الأطوال توضيحية وليست بمقياس رسم حقيقي).'};};

F.taxonomy=()=>{const lv=['النطاق','المملكة','القبيلة','الصف','الرتبة','العائلة','الجنس','النوع'];let g='';lv.forEach((t,i)=>{const w=560-i*58;g+=R(340-w/2,20+i*38,w,32,i===7?'f-c':'f-cl s-c',6)+T(340,41+i*38,t,{s:14,w:600,k:i===7?'card':'ink'});});
 g+=A(30,30,30,320,'muted',2)+T(44,40,'الأعم',{s:12,k:'muted',a:'start'})+T(44,316,'الأخص',{s:12,k:'muted',a:'start'})+A(650,320,650,30,'muted',2)+T(636,316,'أكثر عددًا',{s:12,k:'muted',a:'end'})+T(636,40,'أقل عددًا',{s:12,k:'muted',a:'end'});
 return{svg:S(680,330,g),cap:'هرم مستويات التصنيف: كلما نزلنا نحو النوع قلّ عدد الكائنات وزاد التشابه بينها.'};};

F.bacteria=()=>{let g=`<rect x="60" y="70" width="300" height="130" rx="65" class="f-goodl s-good" stroke-width="5"/><rect x="72" y="82" width="276" height="106" rx="53" class="nf s-c" stroke-width="2"/>`+`<path d="M 150 120 q 20 -20 40 0 t 40 0 q 10 20 -20 30 t -50 -5 q -20 -10 -10 -25" class="s-bad nf" stroke-width="2.5"/>`+C(290,110,12,'nf s-warn','stroke-width="2.5"')+C(110,160,9,'nf s-warn','stroke-width="2.5"');
 for(let i=0;i<10;i++)g+=C(100+i*22,100+((i*13)%60),2.5,'f-ink');
 g+=`<path d="M 360 135 q 30 -20 50 10 t 50 0 t 40 -10" class="s-ink nf" stroke-width="2"/>`;for(let i=0;i<8;i++){const a=i/8*Math.PI*2;g+=L(210+155*Math.cos(a)*.95,135+70*Math.sin(a)*.95,210+170*Math.cos(a)*.95,135+82*Math.sin(a)*.95,'muted',1.5);}
 const lab=(x,y,tx,ty,t,k='ink')=>L(x,y,tx,ty,k,1)+T(tx,ty+(ty<y?-4:14),t,{s:12,k});
 g+=lab(80,100,40,40,'الجدار الخلوي','good')+lab(95,110,140,40,'الغشاء البلازمي','c')+lab(190,125,220,40,'الكروموسوم الحلقي','bad')+lab(290,110,330,40,'بلازميد','warn')+lab(170,110,120,240,'رايبوسومات')+lab(430,140,470,240,'سوط')+lab(330,196,330,240,'شعيرات','muted');
 g+=C(560,60,10,'f-c')+C(582,60,10,'f-c')+C(604,60,10,'f-c')+T(582,90,'كروية',{s:12})+R(548,110,70,18,'f-c',9)+T(582,145,'عصوية',{s:12})+`<path d="M 545 180 q 10 -15 20 0 t 20 0 t 20 0 t 20 0" class="s-c nf" stroke-width="5"/>`+T(582,210,'حلزونية',{s:12});
 return{svg:S(660,265,g),cap:'تركيب الخلية البكتيرية (بدائية النوى) وأشكال البكتيريا الثلاثة: كروية، وعصوية، وحلزونية.'};};

F.protists=()=>{let g=`<path d="M 60 120 q -10 -50 30 -40 q 20 -40 50 -5 q 40 -10 30 30 q 30 30 -10 45 q -10 35 -45 15 q -40 20 -45 -15 q -30 -10 -10 -30 z" class="f-cl s-c" stroke-width="2.5"/>`+C(105,115,12,'f-c')+T(110,215,'الأميبا',{s:14,w:600})+T(110,235,'أقدام كاذبة',{s:12,k:'muted'});
 let cil='';for(let i=0;i<30;i++){const a=i/30*Math.PI*2;cil+=L(320+70*Math.cos(a),120+34*Math.sin(a),320+82*Math.cos(a),120+42*Math.sin(a),'good',1.5);}
 g+=cil+`<ellipse cx="320" cy="120" rx="70" ry="34" class="f-goodl s-good" stroke-width="2.5"/>`+`<ellipse cx="320" cy="120" rx="16" ry="10" class="f-good"/>`+C(345,112,5,'f-ink')+T(320,215,'البراميسيوم',{s:14,w:600})+T(320,235,'أهداب',{s:12,k:'muted'});
 g+=`<path d="M 470 120 q 40 -40 90 -10 q 20 10 0 20 q -50 30 -90 -10 z" class="f-goodl s-good" stroke-width="2.5"/>`+`<path d="M 560 115 q 30 -30 50 -10 t 30 -20" class="s-ink nf" stroke-width="2"/>`+C(545,112,5,'f-bad')+C(510,120,8,'f-good')+T(540,215,'اليوغلينا',{s:14,w:600})+T(540,235,'سوط + بلاستيدات خضراء',{s:12,k:'muted'});
 return{svg:S(680,250,g),cap:'أمثلة على الطلائعيات: الأميبا تتحرك بالأقدام الكاذبة، والبراميسيوم بالأهداب، واليوغلينا بالسوط وتحتوي بلاستيدات خضراء.'};};

F.fungi=()=>{let g=L(40,230,380,230,'muted',2)+`<path d="M 60 225 Q 200 205 360 225" class="s-ink nf" stroke-width="2"/>`;[110,200,290].forEach(x=>{g+=L(x,222,x,90,'ink',2)+C(x,80,18,'f-ink')+L(x,222,x-12,250,'muted',1.5)+L(x,222,x+10,252,'muted',1.5);});
 g+=T(380,80,'كيس بوغي (أبواغ)',{s:12,a:'start'})+L(375,76,310,80,'ink',1)+T(380,150,'هيفا قائمة',{s:12,a:'start'})+L(375,146,292,150,'ink',1)+T(380,215,'هيفا أفقية',{s:12,a:'start'})+T(380,255,'أشباه جذور',{s:12,a:'start',k:'muted'})+T(200,280,'عفن الخبز (اقترانية)',{s:13,w:600});
 g+=`<ellipse cx="560" cy="150" rx="40" ry="32" class="f-warnl s-warn" stroke-width="2.5"/><ellipse cx="612" cy="118" rx="18" ry="15" class="f-warnl s-warn" stroke-width="2.5"/>`+C(555,150,8,'f-warn')+T(570,230,'الخميرة: التبرعم',{s:13,w:600})+T(570,250,'(كيسية، وحيدة الخلية)',{s:12,k:'muted'});
 return{svg:S(680,295,g),cap:'عفن الخبز: هيفات وأكياس بوغية تنتج الأبواغ. والخميرة فطر وحيد الخلية يتكاثر بالتبرعم.'};};

/* ---------- العربية ---------- */
const box=(x,y,w,h,t,cls,tc='ink',s=14)=>R(x,y,w,h,cls,10)+T(x+w/2,y+h/2+5,t,{s,w:600,k:tc});
F.arabicMap1=()=>({svg:S(680,250,box(470,30,180,46,'أداة الشرط','f-cl s-c','c',15)+box(250,30,180,46,'فعل الشرط','f-card s-line')+box(30,30,180,46,'جواب الشرط','f-card s-line')+A(468,53,432,53,'muted',2)+A(248,53,212,53,'muted',2)+T(560,104,'جازمة: إنْ، مَنْ، ما، مهما، متى…',{s:12,k:'muted'})+T(560,124,'غير جازمة: إذا، لو، لولا، كلّما',{s:12,k:'muted'})+box(30,150,620,80,'','f-warnl s-warn')+T(340,178,'يقترن الجواب بالفاء إذا كان:',{s:14,w:700,k:'warn'})+T(340,206,'جملة اسمية · طلبية · فعلًا جامدًا · مسبوقًا بـ: ما، لن، قد، السين، سوف',{s:13})),cap:'بنية أسلوب الشرط ومواضع اقتران جوابه بالفاء.'});
F.arabicMap2=()=>({svg:S(680,230,box(260,20,160,44,'أحرف النداء','f-c s-c','card',15)+A(300,66,150,96,'muted',2)+A(380,66,530,96,'muted',2)+box(60,100,180,44,'للقريب: أ ، أيْ','f-cl s-c')+box(440,100,180,44,'للبعيد: يا، أيا، هيا','f-badl s-bad')+box(160,170,360,44,'«يا» للجميع، وهي الوحيدة التي تُحذف','f-warnl s-warn')),cap:'أحرف النداء بحسب قرب المنادى وبعده.'});
F.arabicMap3=()=>{const W=[['أفعل','التعدية · الصيرورة'],['فعّل','التكثير · التعدية'],['فاعل','المشاركة'],['انفعل','المطاوعة'],['افتعل','المطاوعة · الاتخاذ'],['تفعّل','التكلف · المطاوعة'],['تفاعل','المشاركة · التظاهر'],['استفعل','الطلب · الصيرورة']];let g=C(340,170,56,'f-c')+T(340,166,'الفعل',{s:15,w:700,k:'card'})+T(340,186,'المزيد',{s:15,w:700,k:'card'});W.forEach(([w,m],i)=>{const a=i/8*2*Math.PI-Math.PI/2;const x=340+200*Math.cos(a),y=170+128*Math.sin(a);g+=L(340+56*Math.cos(a),170+56*Math.sin(a),x-50*Math.cos(a),y-24*Math.sin(a),'c',1.5)+R(x-72,y-24,144,48,'f-cl s-c',10)+T(x,y-3,w,{s:15,w:700,k:'c'})+T(x,y+15,m,{s:11});});return{svg:S(680,340,g),cap:'أوزان الفعل المزيد وأشهر معانيها.'};};
F.arabicMap4=()=>{const rows=[['حرفة','فِعالة','زراعة'],['اضطراب وحركة','فَعَلان','غليان'],['داء','فُعال','سعال'],['صوت','فُعال / فَعيل','صراخ · صهيل'],['امتناع','فِعال','إباء'],['لون','فُعْلة','زرقة']];let g='';rows.forEach(([d,w,e],i)=>{const y=20+i*44;g+=R(440,y,200,36,'f-cl s-c',8)+T(540,y+23,d,{s:13,w:600})+A(436,y+18,384,y+18,'muted',1.5)+R(230,y,150,36,'f-card s-line',8)+T(305,y+23,w,{s:15,w:700,k:'c'})+T(150,y+23,e,{s:13,k:'muted'});});return{svg:S(680,290,g),cap:'ضوابط مصادر الأفعال الثلاثية: الدلالة ← الوزن ← المثال.'};};
F.arabicMap5=()=>{const syl=[['بِ','U'],['مَتْ','–'],['تَ','U'],['عَلْ','–'],['لُ','U'],['لُ','U'],['لا','–'],['أَهْ','–'],['لُنْ','–'],['وَ','U'],['لا','–'],['وَ','U'],['طَ','U'],['نُو','–']];const groups=[[0,4,'مُتَفْعِلُن'],[4,7,'فَعِلُن'],[7,11,'مُسْتَفْعِلُن'],[11,14,'فَعِلُن']];let g='';const x=i=>640-i*44;
 syl.forEach(([s,m],i)=>{g+=T(x(i),60,s,{s:17,w:600})+T(x(i),100,m,{s:20,w:700,k:m==='U'?'c':'bad',mono:1});});
 groups.forEach(([a,b,n])=>{const x1=x(a)+20,x2=x(b-1)-20;g+=L(x1,118,x2,118,'warn',2)+L(x1,112,x1,124,'warn',2)+L(x2,112,x2,124,'warn',2)+T((x1+x2)/2,146,n,{s:14,w:700,k:'warn'});});
 return{svg:S(680,170,T(340,24,'بِمَ التعلّلُ لا أهلٌ ولا وطنُ',{s:16,w:700})+g),cap:'تقطيع صدر مطلع قصيدة المتنبي على بحر البسيط: U مقطع قصير (متحرك)، و – مقطع طويل (متحرك + ساكن).'};};

/* ---------- الإنجليزية: خطوط الزمن ---------- */
function tline(items,title){const y=70;let g=A(30,y,650,y,'muted',2)+L(340,y-34,340,y+34,'bad',2,'4 4')+T(340,y+52,'NOW',{s:12,k:'bad',mono:1,w:700})+T(60,y+52,'PAST',{s:12,k:'muted',mono:1})+T(620,y+52,'FUTURE',{s:12,k:'muted',mono:1});
 items.forEach(it=>{if(it.t==='x')g+=T(it.x,y+6,'✕',{s:18,k:it.k||'c',w:700});else if(it.t==='bar')g+=R(it.x1,y-8,it.x2-it.x1,16,'f-cl s-c',8);else if(it.t==='wave'){let d=`M ${it.x1} ${y}`;for(let x=it.x1;x<it.x2;x+=16)d+=` q 4 -10 8 0 t 8 0`;g+=`<path d="${d}" class="s-${it.k||'c'} nf" stroke-width="2.5"/>`;}else if(it.t==='arc')g+=`<path d="M ${it.x1} ${y-6} Q ${(it.x1+it.x2)/2} ${y-50} ${it.x2} ${y-6}" class="s-${it.k||'warn'} nf" stroke-width="2" marker-end="url(#ah-${it.k||'warn'})"/>`;if(it.l)g+=T(it.lx||it.x||((it.x1+it.x2)/2),it.ly||y-20,it.l,{s:12,k:it.lk||'ink',mono:1});});
 return S(680,135,T(340,20,title,{s:14,w:700,mono:1})+g,'style="direction:ltr"');}
F.tensePresent=()=>({svg:tline([{t:'x',x:150},{t:'x',x:250},{t:'x',x:430},{t:'x',x:530,l:'habit',lx:340,ly:44},{t:'wave',x1:300,x2:380,k:'bad'},{t:'x',x:340,k:'bad',l:'now',ly:100,lk:'bad'}],'Present Simple (✕ habits) · Present Continuous (~ now)'),cap:'Present Simple for repeated habits and facts; Present Continuous for actions in progress around now.'});
F.tensePerfect=()=>({svg:tline([{t:'x',x:170,l:'finished (when?)',ly:44},{t:'arc',x1:175,x2:332,k:'warn'},{t:'bar',x1:200,x2:340},{t:'wave',x1:200,x2:340,k:'c',l:'have been + -ing (since / for)',lx:270,ly:104}],'Present Perfect Simple & Continuous'),cap:'Present Perfect connects the past to now: a result (simple) or an activity continuing up to now (continuous).'});
F.tensePast=()=>({svg:tline([{t:'wave',x1:130,x2:280,k:'c',l:'was / were + -ing',lx:205,ly:44},{t:'x',x:220,k:'bad',l:'Past Simple',lx:220,ly:104,lk:'bad'},{t:'x',x:90,k:'warn',l:'had + V3 (earlier)',lx:90,ly:104,lk:'warn'}],'Past Perfect · Past Continuous · Past Simple'),cap:'Narrative tenses: the Past Continuous sets the background, the Past Simple gives main events, the Past Perfect goes further back.'});
F.tenseFuture=()=>({svg:tline([{t:'wave',x1:460,x2:560,k:'c',l:'will be + -ing',lx:510,ly:44},{t:'x',x:440,k:'warn',l:'will have + V3',lx:440,ly:104,lk:'warn'},{t:'bar',x1:600,x2:604},{t:'x',x:602,k:'bad',l:'by …',lx:602,ly:44,lk:'bad'}],'Future Continuous · Future Perfect'),cap:'Future Continuous: in progress at a future time. Future Perfect: completed before a future time (by …).'});

/* =========================================================
   LABS — المختبر التفاعلي
   ========================================================= */
const LB=window.LABS;

/* ---------- 1) جمع المتجهات ---------- */
LB.vectors={subj:'physics',icon:'physics',lesson:'physics-u1l2',title:'محاكي جمع المتجهات',desc:'غيّر مقداري متجهين واتجاهيهما، وشاهد المحصلة والمركبات والضرب القياسي والمتجهي.',
tip:'لاحظ: عندما يكون المتجهان متعاكسين تكون المحصلة أصغر ما يمكن، وعندما يكونان متعامدين يكون الضرب القياسي صفرًا.',
mount(h){h.innerHTML=`<div class="lab"><div class="stage" id="st"></div><div class="ctrl">${slider('am','مقدار A',0,12,0.5,8)}${slider('aa','اتجاه A',0,360,5,30,'°')}${slider('bm','مقدار B',0,12,0.5,6)}${slider('ba','اتجاه B',0,360,5,120,'°')}
<div class="row"><label style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" id="th" checked> الذيل على الرأس</label><label style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" id="cp"> المركبات</label></div>
${ro([['Rₓ','rx'],['R_y','ry'],['|R|','rm'],['اتجاه R','ra'],['A·B','dt'],['|A×B|','cr']])}</div></div>`;
 const draw=()=>{const am=+$(h,'#am').value,aa=+$(h,'#aa').value,bm=+$(h,'#bm').value,ba=+$(h,'#ba').value;['am','aa','bm','ba'].forEach(id=>$(h,'#'+id+'v').textContent=$(h,'#'+id).value+(id.endsWith('a')?'°':''));
  const ax=am*Math.cos(rad(aa)),ay=am*Math.sin(rad(aa)),bx=bm*Math.cos(rad(ba)),by=bm*Math.sin(rad(ba));const rx=ax+bx,ry=ay+by,rm=Math.hypot(rx,ry);let ra=deg(Math.atan2(ry,rx));if(ra<0)ra+=360;
  const W=520,H=420,ox=260,oy=210,k=15;const P=(x,y)=>[ox+x*k,oy-y*k];const tail=$(h,'#th').checked,comp=$(h,'#cp').checked;
  let g=grid(W,H,k,ox,oy)+axes(W,H,ox,oy,'x','y');const [Ax,Ay]=P(ax,ay);const [Bs,Bsy]=tail?[Ax,Ay]:[ox,oy];const [Bx,By]=tail?P(ax+bx,ay+by):P(bx,by);const [Rx,Ry]=P(rx,ry);
  if(comp){g+=L(ox,oy,Ax,oy,'c',2,'5 4')+L(Ax,oy,Ax,Ay,'c',2,'5 4')+L(Bs,Bsy,Bx,Bsy,'bad',2,'5 4')+L(Bx,Bsy,Bx,By,'bad',2,'5 4');}
  if(!tail){g+=L(Ax,Ay,Rx,Ry,'muted',1,'3 4')+L(Bx,By,Rx,Ry,'muted',1,'3 4');}
  g+=(am?A(ox,oy,Ax,Ay,'c',4):'')+(bm?A(Bs,Bsy,Bx,By,'bad',4):'')+(rm>0.05?A(ox,oy,Rx,Ry,'good',4):'')+T(Ax+8,Ay-8,'A',{k:'c',w:700,s:16})+T(Bx+8,By-8,'B',{k:'bad',w:700,s:16})+T(Rx+(rx>=0?14:-14),Ry+(ry>=0?-6:16),'R',{k:'good',w:700,s:16});
  $(h,'#st').innerHTML=S(W,H,g);
  let th=Math.abs(aa-ba)%360;if(th>180)th=360-th;
  $(h,'#rx').textContent=fmt(rx);$(h,'#ry').textContent=fmt(ry);$(h,'#rm').textContent=fmt(rm);$(h,'#ra').textContent=fmt(ra,1)+'°';$(h,'#dt').textContent=fmt(am*bm*Math.cos(rad(th)));$(h,'#cr').textContent=fmt(am*bm*Math.sin(rad(th)));};
 h.querySelectorAll('input').forEach(i=>i.oninput=draw);draw();}};

/* ---------- 2) المقذوفات ---------- */
LB.projectile={subj:'physics',icon:'physics',lesson:'physics-u2l2',title:'محاكي المقذوفات',desc:'اختر سرعة الإطلاق والزاوية ثم أطلق المقذوف؛ احسب أقصى ارتفاع وزمن التحليق والمدى.',
tip:'جرّب الزاويتين 30° و 60° بالسرعة نفسها: ستحصل على المدى نفسه. وأكبر مدى عند 45°.',
mount(h){h.innerHTML=`<div class="lab"><div class="stage" id="st"></div><div class="ctrl">${slider('v0','سرعة الإطلاق v₀',5,40,1,25,' m/s')}${slider('th','زاوية الإطلاق θ',5,85,1,45,'°')}<div class="row"><button class="btn pri" id="go">أطلق</button><button class="btn" id="cl">امسح المسارات</button></div>${ro([['v₀ₓ (m/s)','vx'],['v₀y (m/s)','vy'],['زمن أقصى ارتفاع (s)','th1'],['أقصى ارتفاع h (m)','hh'],['زمن التحليق T (s)','tt'],['المدى R (m)','rr']])}</div></div>`;
 const W=620,H=330,ox=30,oy=300,sc=3.4,g=9.8;let trails=[],anim=null;
 const vals=()=>{const v0=+$(h,'#v0').value,th=+$(h,'#th').value;return{v0,th,vx:v0*Math.cos(rad(th)),vy:v0*Math.sin(rad(th))};};
 const path=(v0,th)=>{const vx=v0*Math.cos(rad(th)),vy=v0*Math.sin(rad(th)),T_=2*vy/g;let d='';for(let i=0;i<=80;i++){const t=T_*i/80;d+=(i?' L ':'M ')+(ox+vx*t*sc).toFixed(1)+' '+(oy-(vy*t-.5*g*t*t)*sc).toFixed(1);}return d;};
 const base=()=>{let s=L(0,oy,W,oy,'muted',2);for(let m=0;m<=170;m+=20)s+=L(ox+m*sc,oy,ox+m*sc,oy+6,'muted',1)+T(ox+m*sc,oy+20,m+'m',{s:10,k:'muted',mono:1});for(let m=20;m<=80;m+=20)s+=L(ox-6,oy-m*sc,ox,oy-m*sc,'muted',1)+T(ox+4,oy-m*sc-3,m+'m',{s:10,k:'muted',mono:1,a:'start'});return s;};
 const draw=(ball)=>{const {v0,th,vx,vy}=vals();let s=base();trails.forEach(d=>s+=`<path d="${d}" class="s-muted nf" stroke-width="1.5" stroke-dasharray="4 4"/>`);s+=`<path d="${path(v0,th)}" class="s-c nf" stroke-width="2" stroke-dasharray="7 5" opacity=".6"/>`;s+=A(ox,oy,ox+Math.cos(rad(th))*50,oy-Math.sin(rad(th))*50,'warn',3);
  if(ball){const [x,y,bvy]=ball;s+=A(x,y,x+vx*1.6,y,'bad',2.5)+(Math.abs(bvy)>.6?A(x,y,x,y-bvy*1.6,'good',2.5):'')+C(x,y,7,'f-c');}
  $(h,'#st').innerHTML=S(W,H,s);
  ['v0','th'].forEach(id=>$(h,'#'+id+'v').textContent=$(h,'#'+id).value+(id==='th'?'°':' m/s'));
  const T_=2*vy/g;$(h,'#vx').textContent=fmt(vx);$(h,'#vy').textContent=fmt(vy);$(h,'#th1').textContent=fmt(vy/g);$(h,'#hh').textContent=fmt(vy*vy/(2*g));$(h,'#tt').textContent=fmt(T_);$(h,'#rr').textContent=fmt(vx*T_);};
 $(h,'#go').onclick=()=>{cancelAnimationFrame(anim);const {v0,th,vx,vy}=vals();const T_=2*vy/g;const t0=performance.now();const speed=1.4;
  const step=now=>{const t=Math.min(T_,(now-t0)/1000*speed);draw([ox+vx*t*sc,oy-(vy*t-.5*g*t*t)*sc,vy-g*t]);if(t<T_)anim=requestAnimationFrame(step);else{trails.push(path(v0,th));if(trails.length>6)trails.shift();draw();}};anim=requestAnimationFrame(step);};
 $(h,'#cl').onclick=()=>{trails=[];draw();};
 h.querySelectorAll('input').forEach(i=>i.oninput=()=>draw());draw();}};

/* ---------- 3) الحركة في بعد واحد ---------- */
LB.motion1d={subj:'physics',icon:'physics',lesson:'physics-u2l1',title:'منحنيات الحركة في بعد واحد',desc:'حدد السرعة الابتدائية والتسارع، وشاهد منحنيي الموقع–الزمن والسرعة–الزمن يتشكلان.',
tip:'اجعل التسارع سالبًا والسرعة موجبة: الجسم يتباطأ حتى يتوقف لحظيًّا ثم يعود. لاحظ قمة منحنى الموقع عندما تكون v = 0.',
mount(h){h.innerHTML=`<div class="lab"><div class="stage" id="st"></div><div class="ctrl">${slider('v0','السرعة الابتدائية v₀',-10,10,0.5,2,' m/s')}${slider('a','التسارع a',-4,4,0.25,1,' m/s²')}${slider('t','الزمن t',0,10,0.1,4,' s')}${ro([['الموقع x (m)','x'],['السرعة v (m/s)','v'],['الحالة','stt']])}</div></div>`;
 const draw=()=>{const v0=+$(h,'#v0').value,a=+$(h,'#a').value,tt=+$(h,'#t').value;['v0','a','t'].forEach(id=>$(h,'#'+id+'v').textContent=$(h,'#'+id).value+({v0:' m/s',a:' m/s²',t:' s'}[id]));
  const xs=[],vs=[];for(let i=0;i<=100;i++){const t=i/10;xs.push(v0*t+.5*a*t*t);vs.push(v0+a*t);}
  const panel=(oy0,arr,lab,cls,cur)=>{const mx=Math.max(1,...arr.map(Math.abs));const W=520,ph=170,ox=50,mid=oy0+ph/2;const px=t=>ox+t*44,py=v=>mid-v/mx*(ph/2-12);let s=R(10,oy0,W-20,ph,'f-card s-line',8)+L(ox,mid,ox+440,mid,'muted',1)+L(ox,oy0+8,ox,oy0+ph-8,'muted',1)+T(ox-6,oy0+20,lab,{s:12,k:'muted',a:'end'})+T(ox-6,mid+4,'0',{s:10,k:'muted',a:'end',mono:1})+T(ox-6,oy0+16+4,'',{});
   s+=T(ox+440,mid+16,'t',{s:11,k:'muted',mono:1})+T(ox-6,py(mx)+4,fmt(mx,1),{s:10,k:'muted',a:'end',mono:1});
   s+=`<path d="M ${arr.map((v,i)=>px(i/10).toFixed(1)+' '+py(v).toFixed(1)).join(' L ')}" class="${cls} nf" stroke-width="3"/>`+L(px(tt),oy0+6,px(tt),oy0+ph-6,'warn',1.5,'4 4')+C(px(tt),py(cur),6,'f-warn');return s;};
  const x=v0*tt+.5*a*tt*tt,v=v0+a*tt;
  $(h,'#st').innerHTML=S(520,370,panel(10,xs,'x','s-c',x)+panel(190,vs,'v','s-bad',v));
  $(h,'#x').textContent=fmt(x);$(h,'#v').textContent=fmt(v);$(h,'#stt').textContent=Math.abs(v)<1e-9?'سكون لحظي':(a===0?'سرعة ثابتة':(Math.sign(v)===Math.sign(a)?'يتسارع':'يتباطأ'));};
 h.querySelectorAll('input').forEach(i=>i.oninput=draw);draw();}};

/* ---------- 4) قانون نيوتن الثاني ---------- */
LB.newton={subj:'physics',icon:'physics',lesson:'physics-u2l3',title:'قانون نيوتن الثاني والوزن',desc:'اسحب صندوقًا بقوة مع وجود احتكاك، واحسب التسارع، وقارن وزن الكتلة نفسها على كواكب مختلفة.',
tip:'ضاعف القوة المحصلة وراقب التسارع يتضاعف، ثم ضاعف الكتلة وراقب التسارع ينقص للنصف.',
mount(h){h.innerHTML=`<div class="lab"><div class="stage" id="st"></div><div class="ctrl">${slider('f','القوة المؤثرة F',0,100,1,40,' N')}${slider('fr','قوة الاحتكاك f',0,50,1,10,' N')}${slider('m','الكتلة m',1,40,1,10,' kg')}<label>الكوكب<select id="pl"><option value="9.8">الأرض (9.8)</option><option value="1.62">القمر (1.62)</option><option value="3.71">المريخ (3.71)</option><option value="24.8">المشتري (24.8)</option></select></label><button class="btn pri" id="go">ابدأ الحركة</button>${ro([['القوة المحصلة ΣF (N)','sf'],['التسارع a (m/s²)','ac'],['الوزن F_g (N)','wt']])}</div></div>`;
 let x=0,v=0,last=0,anim=null;
 const vals=()=>({F:+$(h,'#f').value,f:+$(h,'#fr').value,m:+$(h,'#m').value,g:+$(h,'#pl').value});
 const acc=()=>{const {F,f,m}=vals();return F>f?(F-f)/m:0;};
 const draw=()=>{const {F,f,m,g}=vals();['f','fr','m'].forEach(id=>$(h,'#'+id+'v').textContent=$(h,'#'+id).value+(id==='m'?' kg':' N'));const a=acc();const bw=40+m*1.5,bx=40+(x%420);
  let s=L(10,230,530,230,'ink',2)+R(bx,230-bw*.8,bw,bw*.8,'f-cl s-c',6,'stroke-width="2"')+T(bx+bw/2,230-bw*.4+5,m+' kg',{s:12,w:700,k:'c'})+(F?A(bx+bw,230-bw*.4,bx+bw+F*1.2+10,230-bw*.4,'c',4)+T(bx+bw+F*1.2+16,230-bw*.4-8,'F',{k:'c',s:14,w:700,a:'start'}):'')+(f&&(v>0||F>0)?A(bx,230-8,bx-f*1.2-10,230-8,'bad',4)+T(bx-f*1.2-14,230-16,'f',{k:'bad',s:14,w:700,a:'end'}):'')+A(bx+bw/2,230,bx+bw/2,230+Math.min(70,m*g*.12+10),'warn',3);
  s+=T(270,40,F>f?'ΣF = F − f = '+fmt(F-f,1)+' N':'F ≤ f ⇐ لا حركة (القوة المحصلة صفر)',{s:15,mono:1});
  $(h,'#st').innerHTML=S(540,320,s);$(h,'#sf').textContent=fmt(F>f?F-f:0,1);$(h,'#ac').textContent=fmt(a);$(h,'#wt').textContent=fmt(m*g,1);};
 $(h,'#go').onclick=()=>{cancelAnimationFrame(anim);x=0;v=0;last=performance.now();const t0=last;const step=now=>{const dt=(now-last)/1000;last=now;v+=acc()*dt;x+=v*dt*12;draw();if(now-t0<5000)anim=requestAnimationFrame(step);};anim=requestAnimationFrame(step);};
 h.querySelectorAll('input,select').forEach(i=>i.oninput=draw);draw();}};

/* ---------- 5) ذرة بور ---------- */
LB.bohr={subj:'chemistry',icon:'chemistry',lesson:'chemistry-u1l1',title:'ذرة بور: انتقالات الإلكترون',desc:'اختر المستوى الابتدائي والنهائي للإلكترون في ذرة الهيدروجين، واحسب الطاقة والتردد والطول الموجي ولون الضوء.',
tip:'كل انتقال ينتهي في n = 2 يعطي ضوءًا مرئيًّا (سلسلة بالمر). جرّب 3 ← 2 لتحصل على الخط الأحمر 656 nm.',
mount(h){const opt=s=>[1,2,3,4,5,6].map(n=>`<option ${n===s?'selected':''}>${n}</option>`).join('');
 h.innerHTML=`<div class="lab"><div class="stage" id="st"></div><div class="ctrl"><label>المستوى الابتدائي nᵢ<select id="ni">${opt(3)}</select></label><label>المستوى النهائي n_f<select id="nf">${opt(2)}</select></label><button class="btn pri" id="go">نفّذ الانتقال</button>${ro([['نوع الانتقال','ty'],['|ΔE| (J)','de'],['التردد ν (Hz)','nu'],['الطول الموجي λ (nm)','la'],['المنطقة','rg'],['السلسلة','se']])}<div id="sw" style="height:28px;border-radius:8px;border:1px solid var(--line)"></div></div></div>`;
 const RH=2.18e-18,hP=6.63e-34,c=3e8;let anim=null;
 const yL=n=>300-250*(1-1/(n*n));
 const draw=(p)=>{const ni=+$(h,'#ni').value,nf=+$(h,'#nf').value;let s='';for(let n=1;n<=6;n++){s+=L(140,yL(n),470,yL(n),'ink',n===1?2.5:1.5)+T(130,yL(n)+4,'n='+n,{s:12,mono:1,a:'end',k:'muted'})+T(480,yL(n)+4,(-RH/(n*n)*1e18).toFixed(3),{s:11,mono:1,a:'start',k:'muted'});}
  s+=T(530,24,'×10⁻¹⁸ J',{s:11,mono:1,k:'muted'})+C(70,170,22,'f-badl s-bad')+T(70,175,'p⁺',{s:13,w:700,k:'bad'});
  const dE=ni===nf?0:RH*Math.abs(1/(nf*nf)-1/(ni*ni)),nu=dE/hP,la=dE?c/nu*1e9:0;const col=la>=380&&la<=750?wlColor(la):'';
  const ey=p==null?yL(ni):yL(ni)+(yL(nf)-yL(ni))*p;s+=A(300,yL(ni),300,yL(nf)+(nf>ni?6:-6),ni>nf?'c':'warn',2.5,'5 4')+C(300,ey,9,'f-c');
  if(p!=null&&ni>nf&&p>0.6){let d='M 320 '+((yL(ni)+yL(nf))/2);for(let i=0;i<10;i++)d+=' q 6 -10 12 0 t 12 0';s+=`<path d="${d}" stroke="${col||'var(--muted)'}" stroke-width="3" fill="none"/>`;}
  $(h,'#st').innerHTML=S(560,320,s);
  $(h,'#ty').textContent=ni===nf?'لا انتقال':ni>nf?'انبعاث (فقد طاقة)':'امتصاص (اكتساب طاقة)';$(h,'#de').textContent=dE?sci(dE):'0';$(h,'#nu').textContent=dE?sci(nu):'—';$(h,'#la').textContent=dE?fmt(la,1):'—';
  $(h,'#rg').textContent=!dE?'—':la<350?'فوق بنفسجية':la>800?'تحت حمراء':'مرئية';$(h,'#se').textContent=!dE?'—':({1:'ليمان',2:'بالمر',3:'باشن',4:'براكت',5:'فوند'}[Math.min(ni,nf)]);
  $(h,'#sw').style.background=col||'repeating-linear-gradient(45deg,var(--soft),var(--soft) 6px,var(--card) 6px,var(--card) 12px)';};
 $(h,'#go').onclick=()=>{cancelAnimationFrame(anim);const t0=performance.now();const step=now=>{const p=Math.min(1,(now-t0)/1200);draw(p);if(p<1)anim=requestAnimationFrame(step);};anim=requestAnimationFrame(step);};
 h.querySelectorAll('select').forEach(i=>i.onchange=()=>draw());draw();}};

/* ---------- 6) التوزيع الإلكتروني ---------- */
const EL=[['H','هيدروجين'],['He','هيليوم'],['Li','ليثيوم'],['Be','بيريليوم'],['B','بورون'],['C','كربون'],['N','نيتروجين'],['O','أكسجين'],['F','فلور'],['Ne','نيون'],['Na','صوديوم'],['Mg','مغنيسيوم'],['Al','ألمنيوم'],['Si','سيليكون'],['P','فسفور'],['S','كبريت'],['Cl','كلور'],['Ar','أرغون'],['K','بوتاسيوم'],['Ca','كالسيوم'],['Sc','سكانديوم'],['Ti','تيتانيوم'],['V','فناديوم'],['Cr','كروم'],['Mn','منغنيز'],['Fe','حديد'],['Co','كوبالت'],['Ni','نيكل'],['Cu','نحاس'],['Zn','خارصين'],['Ga','غاليوم'],['Ge','جرمانيوم'],['As','زرنيخ'],['Se','سيلينيوم'],['Br','بروم'],['Kr','كريبتون']];
const ORDER=[['1s',2],['2s',2],['2p',6],['3s',2],['3p',6],['4s',2],['3d',10],['4p',6]];
function configOf(z){let left=z;const out=[];for(const [s,cap] of ORDER){if(left<=0)break;const n=Math.min(cap,left);out.push([s,n]);left-=n;}
 if(z===24||z===29){const d=out.find(x=>x[0]==='3d'),s4=out.find(x=>x[0]==='4s');s4[1]=1;d[1]=z===24?5:10;}return out;}
function posOf(z){if(z===1)return[1,1];if(z===2)return[1,18];if(z<=10)return[2,z<=4?z-2:z+8];if(z<=18)return[3,z<=12?z-10:z];return[4,z-18];}
LB.config={subj:'chemistry',icon:'chemistry',lesson:'chemistry-u2l1',title:'التوزيع الإلكتروني والجدول الدوري',desc:'اختر أي عنصر من 1 إلى 36 لترى توزيعه الإلكتروني ومربعات الأفلاك وموقعه في الجدول الدوري.',
tip:'لاحظ الكروم (24) والنحاس (29): ينتقل إلكترون من 4s إلى 3d ليصبح المستوى d نصف ممتلئ أو ممتلئًا.',
mount(h){let pt='<div class="ptable">';for(let r=1;r<=4;r++)for(let c=1;c<=18;c++){const z=EL.findIndex((_,i)=>{const [pr,pc]=posOf(i+1);return pr===r&&pc===c;})+1;if(z>0){const blk=(c<=2||z===2)?'s':c>=13?'p':'d';pt+=`<button data-z="${z}" class="${blk}" title="${EL[z-1][1]}"><small>${z}</small>${EL[z-1][0]}</button>`;}else pt+='<span></span>';}pt+='</div>';
 h.innerHTML=`<div class="stack"><div class="card" style="overflow-x:auto;padding:12px">${pt}</div><div class="lab"><div class="card stack" id="info" style="gap:12px"></div><div class="ctrl"><label>أو اختر بالعدد الذري<input type="range" id="z" min="1" max="36" value="8"></label>${ro([['الدورة','pe'],['الفئة','bl'],['المجموعة','gr'],['إلكترونات التكافؤ','va'],['إلكترونات منفردة','un']])}</div></div></div>`;
 const show=z=>{const cfg=configOf(z);const [sym,name]=EL[z-1];h.querySelectorAll('.ptable button').forEach(b=>b.classList.toggle('on',+b.dataset.z===z));$(h,'#z').value=z;
  const fullStr=cfg.map(([s,n])=>s+sup(n)).join(' ');const ng=[[36,'Kr'],[18,'Ar'],[10,'Ne'],[2,'He']].find(([q])=>q<z);let short=fullStr;if(ng){let cnt=0;const rest=[];cfg.forEach(([s,n])=>{if(cnt<ng[0]){cnt+=n;}else rest.push(s+sup(n));});short='['+ng[1]+'] '+rest.join(' ');}
  let boxes='',unp=0;cfg.forEach(([s,n])=>{const k={s:1,p:3,d:5}[s[1]];const arr=Array(k).fill(0);for(let i=0;i<n;i++)arr[i%k]++;arr.forEach(c=>{if(c===1)unp++;});boxes+=`<span class="orb"><span class="bx">${arr.map(c=>`<i>${c===2?'↑↓':c===1?'↑':''}</i>`).join('')}</span><small>${s}</small></span>`;});
  const maxN=Math.max(...cfg.map(([s])=>+s[0]));const last=cfg[cfg.length-1][0][1];const blk=z===2?'s':(z>=21&&z<=30)?'d':last;
  const ns=cfg.filter(([s])=>+s[0]===maxN).reduce((a,[s,n])=>a+n,0);const dEl=(cfg.find(x=>x[0]==='3d')||[0,0])[1];
  const group=z===2?18:blk==='s'?ns:blk==='p'?ns+10:(ns+dEl);const val=blk==='d'?'—':ns;
  $(h,'#info').innerHTML=`<div class="row" style="gap:14px"><div style="width:74px;height:74px;border-radius:12px;background:var(--c);color:var(--card);display:grid;place-items:center;font-family:var(--f-display);font-size:1.7rem;direction:ltr">${sym}</div><div><h2>${name}</h2><div class="muted small">العدد الذري: ${z}</div></div></div>
  <div><div class="eyebrow">التوزيع الكامل</div><div class="f" style="font-size:1.15rem">${fullStr}</div></div><div><div class="eyebrow">التوزيع المختصر</div><div class="f" style="font-size:1.15rem">${short}</div></div><div><div class="eyebrow">مربعات الأفلاك (قاعدة هوند)</div><div style="direction:ltr;display:flex;flex-wrap:wrap">${boxes}</div></div>${z===24||z===29?'<div class="note">حالة شاذة: المستوى d نصف الممتلئ أو الممتلئ أكثر استقرارًا.</div>':''}`;
  $(h,'#pe').textContent=maxN;$(h,'#bl').textContent=blk;$(h,'#gr').textContent=group;$(h,'#va').textContent=val;$(h,'#un').textContent=unp;};
 h.querySelectorAll('.ptable button').forEach(b=>b.onclick=()=>show(+b.dataset.z));$(h,'#z').oninput=e=>show(+e.target.value);show(8);}};

/* ---------- 7) الخصائص الدورية ---------- */
const PD={r:[37,31,152,112,85,77,75,73,72,71,186,160,143,118,110,103,99,98,227,197],ie:[1312,2372,520,900,801,1086,1402,1314,1681,2081,496,738,578,787,1012,1000,1251,1521,419,590],en:[2.1,null,1.0,1.5,2.0,2.5,3.0,3.5,4.0,null,0.9,1.2,1.5,1.8,2.1,2.5,3.0,null,0.8,1.0]};
LB.trends={subj:'chemistry',icon:'chemistry',lesson:'chemistry-u2l2',title:'الخصائص الدورية بالأرقام',desc:'قارن نصف القطر الذري وطاقة التأين الأولى والسالبية الكهربائية للعناصر من 1 إلى 20.',
tip:'لاحظ القمم في طاقة التأين عند الغازات النبيلة (He, Ne, Ar) والقيعان عند الفلزات القلوية (Li, Na, K).',
mount(h){h.innerHTML=`<div class="stack"><div class="row" id="pp"><button class="chip on" data-p="r">نصف القطر (pm)</button><button class="chip" data-p="ie">طاقة التأين (kJ/mol)</button><button class="chip" data-p="en">السالبية الكهربائية</button></div><div class="stage card" id="st" style="padding:8px;overflow-x:auto"></div><div class="note" id="ex"></div></div>`;
 const txt={r:'يقل نصف القطر عبر الدورة لزيادة شحنة النواة الفعالة، ويقفز عند بداية كل دورة جديدة (Li, Na, K) لإضافة مستوى طاقة جديد.',ie:'تزداد طاقة التأين عبر الدورة وتقل نزولًا في المجموعة. أعلاها للغازات النبيلة وأقلها للفلزات القلوية.',en:'تزداد السالبية عبر الدورة وتقل نزولًا في المجموعة، وأعلاها للفلور (4.0). الغازات النبيلة ليس لها قيمة لأنها لا تكوّن روابط عادةً.'};
 const draw=p=>{const d=PD[p];const mx=Math.max(...d.filter(v=>v!=null));const W=700,H=300,ox=50,bw=30;let s=L(ox,260,W-10,260,'muted',1.5);
  [0,.25,.5,.75,1].forEach(f=>{const y=260-f*220;s+=L(ox,y,W-10,y,'line',1)+T(ox-6,y+4,fmt(mx*f,p==='en'?1:0),{s:10,k:'muted',a:'end',mono:1});});
  d.forEach((v,i)=>{const x=ox+10+i*32;const per=i<2?1:i<10?2:i<18?3:4;const cls=['f-c','f-bad','f-good','f-warn'][per-1];if(v!=null){const hh=v/mx*220;s+=`<rect x="${x}" y="${260-hh}" width="${bw-6}" height="${hh}" rx="4" class="${cls}"/>`+T(x+12,252-hh,p==='en'?v.toFixed(1):v,{s:9,mono:1,k:'muted'});}else s+=T(x+12,252,'—',{s:11,k:'muted'});s+=T(x+12,276,EL[i][0],{s:11,w:600,mono:1});});
  s+=T(ox+60,294,'الدورة 1',{s:11,k:'c'})+T(ox+200,294,'الدورة 2',{s:11,k:'bad'})+T(ox+455,294,'الدورة 3',{s:11,k:'good'})+T(ox+610,294,'الدورة 4',{s:11,k:'warn'});
  $(h,'#st').innerHTML=S(W,H+6,s);$(h,'#ex').textContent=txt[p];};
 h.querySelectorAll('#pp .chip').forEach(c=>c.onclick=()=>{h.querySelectorAll('#pp .chip').forEach(x=>x.classList.toggle('on',x===c));draw(c.dataset.p);});draw('r');}};

/* ---------- 8) نوع الرابطة ---------- */
const BE={H:[2.1,1,0,'هيدروجين'],Li:[1.0,1,1,'ليثيوم'],Be:[1.5,2,1,'بيريليوم'],B:[2.0,3,0,'بورون'],C:[2.5,4,0,'كربون'],N:[3.0,-3,0,'نيتروجين'],O:[3.5,-2,0,'أكسجين'],F:[4.0,-1,0,'فلور'],Na:[0.9,1,1,'صوديوم'],Mg:[1.2,2,1,'مغنيسيوم'],Al:[1.5,3,1,'ألمنيوم'],Si:[1.8,4,0,'سيليكون'],P:[2.1,-3,0,'فسفور'],S:[2.5,-2,0,'كبريت'],Cl:[3.0,-1,0,'كلور'],K:[0.8,1,1,'بوتاسيوم'],Ca:[1.0,2,1,'كالسيوم'],Fe:[1.8,3,1,'حديد'],Cu:[1.9,2,1,'نحاس'],Br:[2.8,-1,0,'بروم'],I:[2.5,-1,0,'يود']};
const gcd=(a,b)=>b?gcd(b,a%b):a;
LB.bond={subj:'chemistry',icon:'chemistry',lesson:'chemistry-u3l1',title:'ما نوع الرابطة؟',desc:'اختر عنصرين لتعرف نوع الرابطة بينهما من فرق السالبية الكهربائية، والصيغة إن كانت أيونية.',
tip:'الحدود المستخدمة تقريبية: أقل من 0.4 غير قطبية، من 0.4 إلى 1.7 قطبية، وأكثر من 1.7 أيونية غالبًا (بين فلز ولافلز).',
mount(h){const opts=sel=>Object.keys(BE).map(k=>`<option value="${k}" ${k===sel?'selected':''}>${k} — ${BE[k][3]}</option>`).join('');
 h.innerHTML=`<div class="lab"><div class="card stack" id="out"></div><div class="ctrl"><label>العنصر الأول<select id="e1">${opts('Na')}</select></label><label>العنصر الثاني<select id="e2">${opts('Cl')}</select></label>${ro([['EN₁','n1'],['EN₂','n2'],['ΔEN','dn']])}<div id="bar"></div></div></div>`;
 const draw=()=>{const a=$(h,'#e1').value,b=$(h,'#e2').value;const [ea,ca,ma]=BE[a],[eb,cb,mb]=BE[b];const d=Math.abs(ea-eb);let type,desc,formula='';
  if(ma&&mb){type='رابطة فلزية';desc='كلاهما فلز: أيونات موجبة في بحر من الإلكترونات الحرة (سبيكة إن اختلفا).';}
  else if(d>1.7&&(ma||mb)){type='رابطة أيونية';const [M,X,cm,cx]=ma?[a,b,ca,cb]:[b,a,cb,ca];const p=Math.abs(cm),q=Math.abs(cx),g=gcd(p,q);const nm=q/g,nx=p/g;formula=M+(nm>1?sub(nm):'')+X+(nx>1?sub(nx):'');desc=`ينتقل ${p===1?'إلكترون':p+' إلكترونات'} من ${M} إلى ${X}، فيتكون ${M}${p>1?sup(p):''}⁺ و ${X}${q>1?sup(q):''}⁻.`;}
  else if(d<0.4){type='تساهمية غير قطبية';desc='تشارك متساوٍ تقريبًا في الإلكترونات.';}
  else{type='تساهمية قطبية';const neg=ea>eb?a:b;desc=`تشارك غير متساوٍ؛ ${neg} أعلى سالبية فيحمل شحنة جزئية سالبة δ−.`;}
  $(h,'#out').innerHTML=`<div class="eyebrow">النتيجة</div><h2 style="color:var(--c)">${type}</h2><p>${desc}</p>${formula?`<div><div class="eyebrow">الصيغة الكيميائية</div><div class="f" style="font-size:1.6rem">${formula}</div></div>`:''}`;
  $(h,'#n1').textContent=ea;$(h,'#n2').textContent=eb;$(h,'#dn').textContent=d.toFixed(1);
  const W=300;let s=`<defs><linearGradient id="bg1" x1="0" x2="1"><stop offset="0" style="stop-color:var(--good)"/><stop offset=".5" style="stop-color:var(--warn)"/><stop offset="1" style="stop-color:var(--bad)"/></linearGradient></defs><rect x="10" y="20" width="${W-20}" height="14" rx="7" fill="url(#bg1)"/>`;const xv=v=>10+Math.min(v,3.3)/3.3*(W-20);s+=L(xv(0.4),14,xv(0.4),40,'ink',1)+L(xv(1.7),14,xv(1.7),40,'ink',1)+T(xv(0.4),54,'0.4',{s:10,mono:1})+T(xv(1.7),54,'1.7',{s:10,mono:1})+`<polygon points="${xv(d)-7},8 ${xv(d)+7},8 ${xv(d)},18" class="f-ink"/>`;
  $(h,'#bar').innerHTML=S(W,62,s);};
 h.querySelectorAll('select').forEach(i=>i.onchange=draw);draw();}};
const sub=n=>String(n).split('').map(c=>'₀₁₂₃₄₅₆₇₈₉'[+c]).join('');

/* ---------- 9) الانتخاب الطبيعي ---------- */
LB.selection={subj:'biology',icon:'biology',lesson:'biology-u1l1',title:'الانتخاب الطبيعي: العث المرقط',desc:'غيّر لون البيئة (قبل الثورة الصناعية وبعدها)، وشاهد كيف تتغير نسبة العث الأسود والأبيض عبر الأجيال.',
tip:'الطيور تصطاد العث الأوضح على خلفية الشجرة. هذا لا يغيّر الأفراد، بل يغيّر نسب الصفات في الجماعة جيلًا بعد جيل.',
mount(h){h.innerHTML=`<div class="lab"><div class="stage" id="st"></div><div class="ctrl"><label>لون جذوع الأشجار<select id="env"><option value="l">فاتح (قبل الثورة الصناعية)</option><option value="d">داكن بالسناج (بعد الثورة الصناعية)</option></select></label><div class="row"><button class="btn pri" id="g1">جيل واحد</button><button class="btn" id="g10">10 أجيال</button><button class="btn" id="rs">إعادة</button></div>${ro([['الجيل','gn'],['نسبة العث الأسود','pd'],['نسبة العث الأبيض','pl']])}<div id="ch"></div></div></div>`;
 let p=.1,gen=0,hist=[.1];
 const step=()=>{const env=$(h,'#env').value;const sd=env==='d'?.9:.55,sl=env==='d'?.55:.9;p=p*sd/(p*sd+(1-p)*sl);p=Math.min(.99,Math.max(.01,p+(Math.random()-.5)*.02));gen++;hist.push(p);if(hist.length>40)hist.shift();};
 const draw=()=>{const env=$(h,'#env').value;let s=R(0,0,520,300,env==='d'?'f-ink':'f-soft',0)+`<rect x="200" y="0" width="120" height="300" class="${env==='d'?'f-muted':'f-line'}"/>`;
  const n=40,nd=Math.round(p*n);for(let i=0;i<n;i++){const x=30+((i*97)%460),y=20+((i*61)%260);const dark=i<nd;s+=`<g transform="translate(${x} ${y})"><ellipse rx="10" ry="6" class="${dark?'f-ink':'f-card'}" style="stroke:var(--muted);stroke-width:1"/><path d="M -10 0 L -18 -8 L -16 6 Z M 10 0 L 18 -8 L 16 6 Z" class="${dark?'f-ink':'f-card'}" style="stroke:var(--muted);stroke-width:1"/></g>`;}
  $(h,'#st').innerHTML=S(520,300,s);$(h,'#gn').textContent=gen;$(h,'#pd').textContent=Math.round(p*100)+'٪';$(h,'#pl').textContent=Math.round((1-p)*100)+'٪';
  const W=280,H=110;let c=R(0,0,W,H,'f-card s-line',8)+L(30,90,270,90,'muted',1)+L(30,10,30,90,'muted',1)+T(26,14,'100٪',{s:9,a:'end',k:'muted'})+T(26,92,'0',{s:9,a:'end',k:'muted'});c+=`<path d="M ${hist.map((v,i)=>(30+i*(240/39)).toFixed(1)+' '+(90-v*80).toFixed(1)).join(' L ')}" class="s-c nf" stroke-width="2.5"/>`+T(150,106,'نسبة العث الأسود عبر الأجيال',{s:10,k:'muted'});$(h,'#ch').innerHTML=S(W,H,c);};
 $(h,'#g1').onclick=()=>{step();draw();};$(h,'#g10').onclick=()=>{for(let i=0;i<10;i++)step();draw();};$(h,'#rs').onclick=()=>{p=$(h,'#env').value==='d'?.1:.9;gen=0;hist=[p];draw();};$(h,'#env').onchange=draw;draw();}};

/* ---------- 10) دورة الفيروس ---------- */
LB.phage={subj:'biology',icon:'biology',lesson:'biology-u2l1',title:'دورة حياة آكل البكتيريا',desc:'تابع الدورة الحالّة والدورة الاندماجية خطوة بخطوة.',
tip:'في الدورة الاندماجية لا تموت البكتيريا فورًا؛ بل تنقل الحمض الفيروسي إلى كل خلية جديدة عند انقسامها.',
mount(h){const STEPS={ly:[['الالتصاق','يلتصق آكل البكتيريا بمستقبلات خاصة على جدار الخلية البكتيرية.'],['الحقن','يحقن الفيروس حمضه النووي داخل الخلية، وتبقى المحفظة خارجها.'],['التضاعف والبناء','يسيطر الحمض الفيروسي على الخلية فتصنع نسخًا منه وبروتينات فيروسية.'],['التجميع','تتجمع الأجزاء لتكوين فيروسات جديدة كاملة.'],['التحلل والتحرر','تتحلل الخلية وتنفجر، فتخرج الفيروسات الجديدة لتصيب خلايا أخرى.']],
 lg:[['الالتصاق','يلتصق آكل البكتيريا بجدار الخلية البكتيرية.'],['الحقن','يحقن الفيروس حمضه النووي داخل الخلية.'],['الاندماج','يندمج الحمض النووي الفيروسي في الكروموسوم البكتيري (فيروس كامن).'],['انقسام الخلية','تنقسم البكتيريا فينتقل الحمض الفيروسي إلى كل خلية جديدة دون أن تتحلل.'],['التحول إلى الحالّة','في ظروف معينة ينفصل الحمض الفيروسي وتبدأ الدورة الحالّة.']]};
 let mode='ly',i=0;
 h.innerHTML=`<div class="stack"><div class="row"><button class="chip on" data-m="ly">الدورة الحالّة</button><button class="chip" data-m="lg">الدورة الاندماجية</button></div><div class="lab"><div class="stage" id="st"></div><div class="ctrl"><div class="steps" id="sp"></div><div class="card"><h3 id="tt"></h3><p id="dd"></p></div><div class="row"><button class="btn" id="pv">السابق</button><button class="btn pri" id="nx">التالي</button></div></div></div></div>`;
 const phage=(x,y,s=1,inj=false)=>`<g transform="translate(${x} ${y}) scale(${s})"><polygon points="0,-46 16,-37 16,-19 0,-10 -16,-19 -16,-37" class="f-cl s-c" stroke-width="2"/>${inj?'':`<path d="M -6 -36 q 6 6 0 12 q -6 6 0 10" class="s-bad nf" stroke-width="2"/>`}<rect x="-4" y="-10" width="8" height="22" class="f-warnl s-warn" stroke-width="1.5"/>${L(-4,12,-14,24,'ink',2)+L(4,12,14,24,'ink',2)}</g>`;
 const cell=(x,y,w,hh,inner='',burst=false)=>`<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${hh/2}" class="f-goodl s-good" stroke-width="3" ${burst?'stroke-dasharray="14 10"':''}/>`+inner;
 const bdna=(cx,cy,pro=false)=>`<path d="M ${cx-40} ${cy} q 10 -16 20 0 t 20 0 t 20 0 t 20 0" class="s-ink nf" stroke-width="2.5"/>`+(pro?`<path d="M ${cx-10} ${cy} q 5 -10 10 0 t 10 0" class="s-bad nf" stroke-width="4"/>`:'');
 const scene=()=>{let s='';if(mode==='ly'){if(i===0)s=cell(80,150,360,140,bdna(260,220))+phage(260,124);if(i===1)s=cell(80,150,360,140,bdna(260,220)+`<path d="M 260 150 q 10 20 -10 30 q -15 10 5 20" class="s-bad nf" stroke-width="2.5"/>`)+phage(260,124,1,true);
  if(i===2){let r='';for(let k=0;k<6;k++)r+=`<path d="M ${130+k*45} 190 q 8 10 0 20 q -8 10 0 16" class="s-bad nf" stroke-width="2.5"/>`+`<polygon points="${150+k*45},250 ${158+k*45},255 ${158+k*45},265 ${150+k*45},270 ${142+k*45},265 ${142+k*45},255" class="f-cl s-c"/>`;s=cell(80,150,360,140,r);}
  if(i===3){let r='';for(let k=0;k<6;k++)r+=phage(130+k*52,230,.7);s=cell(80,150,360,140,r);}
  if(i===4){let r='';for(let k=0;k<7;k++)r+=phage(70+k*68,110+((k%2)*170),.7);s=cell(80,150,360,140,'',true)+r;}}
  else{if(i===0)s=cell(80,150,360,140,bdna(260,220))+phage(260,124);if(i===1)s=cell(80,150,360,140,bdna(260,220)+`<path d="M 260 150 q 10 20 -10 30" class="s-bad nf" stroke-width="2.5"/>`)+phage(260,124,1,true);if(i===2)s=cell(80,150,360,140,bdna(260,220,true));
  if(i===3)s=cell(20,150,230,130,bdna(135,215,true))+cell(270,150,230,130,bdna(385,215,true));
  if(i===4){let r='';for(let k=0;k<4;k++)r+=phage(150+k*70,230,.6);s=cell(80,150,360,140,r)+T(260,130,'← بدء الدورة الحالّة',{s:13,k:'warn',w:600});}}
  return S(520,320,s);};
 const draw=()=>{const L_=STEPS[mode];$(h,'#st').innerHTML=scene();$(h,'#sp').innerHTML=L_.map((s,k)=>`<button data-i="${k}" class="${k===i?'on':''}">${k+1}. ${s[0]}</button>`).join('');$(h,'#tt').textContent=(i+1)+'. '+L_[i][0];$(h,'#dd').textContent=L_[i][1];h.querySelectorAll('#sp button').forEach(b=>b.onclick=()=>{i=+b.dataset.i;draw();});};
 $(h,'#nx').onclick=()=>{i=(i+1)%5;draw();};$(h,'#pv').onclick=()=>{i=(i+4)%5;draw();};
 h.querySelectorAll('[data-m]').forEach(c=>c.onclick=()=>{mode=c.dataset.m;i=0;h.querySelectorAll('[data-m]').forEach(x=>x.classList.toggle('on',x===c));draw();});draw();}};

/* ---------- 11) المفتاح الثنائي ---------- */
const KEY={
 q1:['هل للكائن تركيب خلوي؟',[['نعم، يتكون من خلية أو أكثر','q2'],['لا، جسيم لا خلوي','q10']]],
 q10:['مِمّ يتكون؟',[['حمض نووي + محفظة بروتينية','!فيروس'],['حمض نووي (RNA) فقط','!فيرويد'],['بروتين فقط','!بريون']]],
 q2:['هل له نواة حقيقية محاطة بغشاء؟',[['لا (بدائي النوى)','q3'],['نعم (حقيقي النوى)','q4']]],
 q3:['هل يعيش في بيئات قاسية وجداره بلا ببتيدوغلايكان؟',[['نعم','!الأثريات (مثل المحبة للملوحة في البحر الميت)'],['لا، جداره من الببتيدوغلايكان','!البكتيريا']]],
 q4:['هل جداره من الكايتين ويتغذى بالامتصاص؟',[['نعم','q5'],['لا','q7']]],
 q5:['هل هو وحيد الخلية؟',[['نعم، ويتكاثر بالتبرعم','!الخميرة (فطر كيسي)'],['لا، يتكون من خيوط فطرية','q6']]],
 q6:['ما الذي يميزه؟',[['أكياس بوغية سوداء على الخبز','!عفن الخبز (فطر اقتراني)'],['قبعة واضحة فوق ساق (مشروم)','!المشروم (فطر قمعي)'],['يعيش على جذور النباتات بعلاقة تكافل','!فطريات الجذور (الكببية)'],['يعيش مع طحلب في علاقة تقايض','!الأشنات']]],
 q7:['هل يحتوي على الكلوروفيل؟',[['نعم','q8'],['لا','q9']]],
 q8:['هل هو وحيد الخلية يتحرك بسوط؟',[['نعم','!اليوغلينا (طلائعي شبيه بالنبات)'],['لا، عديد الخلايا مائي','!الطحالب الخضراء أو البنية']]],
 q9:['كيف يتحرك؟',[['بالأقدام الكاذبة','!الأميبا (جذريات القدم)'],['بالأهداب','!البراميسيوم (الهدبيات)'],['بالأسواط','!الليشمانيا (السوطيات الحيوانية)'],['ينزلق داخل سوائل جسم العائل ويتكاثر بالأبواغ','!البلازموديوم (البوغيات)']]],
};
LB.key={subj:'biology',icon:'biology',lesson:'biology-u3l1',title:'المفتاح الثنائي التفاعلي',desc:'أجب عن الأسئلة المتتالية لتتعرف المجموعة التي ينتمي إليها الكائن: من الفيروسات إلى الفطريات.',
tip:'فكر في كائن تعرفه (مثل الخميرة أو الأميبا) وابدأ الإجابة، ثم جرّب كائنًا آخر.',
mount(h){let path=['q1'];let result=null;
 const draw=()=>{let html='<div class="stack">';html+=`<div class="crumbs">${path.map(k=>KEY[k]?`<span>${KEY[k][0]}</span>`:'').join(' › ')}</div>`;
  if(result){html+=`<div class="card" style="border-color:var(--c)"><div class="eyebrow">النتيجة</div><h2 style="color:var(--c)">${result}</h2></div>`;}
  else{const [q,opts]=KEY[path[path.length-1]];html+=`<div class="card stack"><h2>${q}</h2><div class="opts">${opts.map((o,i)=>`<button class="opt" data-i="${i}"><span class="l">${i+1}</span><span>${o[0]}</span></button>`).join('')}</div></div>`;}
  html+=`<div class="row"><button class="btn" id="bk">رجوع خطوة</button><button class="btn" id="rs">ابدأ من جديد</button></div></div>`;h.innerHTML=html;
  h.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const nx=KEY[path[path.length-1]][1][+b.dataset.i][1];if(nx.startsWith('!'))result=nx.slice(1);else path.push(nx);draw();});
  $(h,'#bk').onclick=()=>{if(result)result=null;else if(path.length>1)path.pop();draw();};$(h,'#rs').onclick=()=>{path=['q1'];result=null;draw();};};
 draw();}};

/* ---------- 12) مقارنة التصنيف ---------- */
const TAX={human:['الإنسان',['حقيقيات النوى','الحيوانات','الحبليات','الثدييات','الرئيسيات','البشريات','Homo','Homo sapiens']],lion:['الأسد',['حقيقيات النوى','الحيوانات','الحبليات','الثدييات','آكلات اللحوم','السنوريات','Panthera','Panthera leo']],cat:['القط المنزلي',['حقيقيات النوى','الحيوانات','الحبليات','الثدييات','آكلات اللحوم','السنوريات','Felis','Felis catus']],wolf:['الذئب',['حقيقيات النوى','الحيوانات','الحبليات','الثدييات','آكلات اللحوم','الكلبيات','Canis','Canis lupus']],oryx:['المها العربي',['حقيقيات النوى','الحيوانات','الحبليات','الثدييات','مزدوجات الأصابع','البقريات','Oryx','Oryx leucoryx']],camel:['الجمل العربي',['حقيقيات النوى','الحيوانات','الحبليات','الثدييات','مزدوجات الأصابع','الجمليات','Camelus','Camelus dromedarius']],wheat:['القمح',['حقيقيات النوى','النباتات','النباتات الوعائية','أحاديات الفلقة','النجيليات','النجيلية','Triticum','Triticum aestivum']]};
const LV=['النطاق','المملكة','القبيلة','الصف','الرتبة','العائلة','الجنس','النوع'];
LB.taxo={subj:'biology',icon:'biology',lesson:'biology-u3l1',title:'قارن تصنيف كائنين',desc:'اختر كائنين لترى مستويات تصنيفهما والمستوى الذي يتوقفان عنده عن الاشتراك.',
tip:'كلما اشترك الكائنان في مستوى أخص (أقرب إلى النوع) كانا أكثر تشابهًا.',
mount(h){const opts=s=>Object.entries(TAX).map(([k,v])=>`<option value="${k}" ${k===s?'selected':''}>${v[0]}</option>`).join('');
 h.innerHTML=`<div class="stack"><div class="grid2"><label class="ctrl" style="gap:4px">الكائن الأول<select id="o1">${opts('lion')}</select></label><label class="ctrl" style="gap:4px">الكائن الثاني<select id="o2">${opts('cat')}</select></label></div><div id="tb"></div></div>`;
 const draw=()=>{const a=TAX[$(h,'#o1').value],b=TAX[$(h,'#o2').value];let last=-1;LV.forEach((_,i)=>{if(a[1][i]===b[1][i]&&last===i-1)last=i;});
  $(h,'#tb').innerHTML=`<div class="tbl-wrap"><table><thead><tr><th>المستوى</th><th>${a[0]}</th><th>${b[0]}</th></tr></thead><tbody>${LV.map((l,i)=>{const same=i<=last;const it=i>=6;return `<tr style="${same?'background:color-mix(in srgb,var(--c) 12%,transparent)':''}"><td><b>${l}</b></td><td ${it?'dir="ltr"':''}>${it?`<i>${a[1][i]}</i>`:a[1][i]}</td><td ${it?'dir="ltr"':''}>${it?`<i>${b[1][i]}</i>`:b[1][i]}</td></tr>`;}).join('')}</tbody></table></div><div class="note">${last>=7?'الكائنان من النوع نفسه.':last>=0?`يشترك الكائنان حتى مستوى <b>${LV[last]}</b>، ويختلفان ابتداءً من مستوى <b>${LV[last+1]}</b>.`:'لا يشتركان في أي مستوى.'}</div>`;};
 h.querySelectorAll('select').forEach(s=>s.onchange=draw);draw();}};

/* ---------- 13) بناء الجمل الإنجليزية ---------- */
const VB={play:['play','plays','played','played','playing','football'],study:['study','studies','studied','studied','studying','English'],go:['go','goes','went','gone','going','to school'],write:['write','writes','wrote','written','writing','an email'],eat:['eat','eats','ate','eaten','eating','breakfast'],watch:['watch','watches','watched','watched','watching','a film'],travel:['travel','travels','travelled','travelled','travelling','to Aqaba'],swim:['swim','swims','swam','swum','swimming','in the sea'],read:['read','reads','read','read','reading','a book']};
const SUBJ=['I','You','He','She','We','They'];
const TENSES={ps:'Present Simple',pc:'Present Continuous',pp:'Present Perfect',ppc:'Present Perfect Continuous',pas:'Past Simple',pac:'Past Continuous',pap:'Past Perfect',ut:'used to',fw:'Future (will)',fg:'be going to',fc:'Future Continuous',fp:'Future Perfect'};
function build(sj,vk,tk,ty){const v=VB[vk];const third=sj==='He'||sj==='She';const be=sj==='I'?'am':third?'is':'are';const was=(sj==='I'||third)?'was':'were';const have=third?'has':'have';const o=v[5];const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);const S_=sj;
 const aux={ps:[third?'does':'do',v[0]],pc:[be,v[4]],pp:[have,v[3]],ppc:[have,'been '+v[4]],pas:['did',v[0]],pac:[was,v[4]],pap:['had',v[3]],ut:['did','use to '+v[0]],fw:['will',v[0]],fg:[be,'going to '+v[0]],fc:['will','be '+v[4]],fp:['will','have '+v[3]]};
 const [a,rest]=aux[tk];const neg={do:"don't",does:"doesn't",did:"didn't",am:"'m not",is:"isn't",are:"aren't",was:"wasn't",were:"weren't",has:"hasn't",have:"haven't",had:"hadn't",will:"won't"};
 if(ty==='a'){if(tk==='ps')return `${S_} ${third?v[1]:v[0]} ${o}.`;if(tk==='pas')return `${S_} ${v[2]} ${o}.`;if(tk==='ut')return `${S_} used to ${v[0]} ${o}.`;return `${S_} ${a} ${rest} ${o}.`;}
 if(ty==='n'){if(a==='am')return `I'm not ${rest} ${o}.`;return `${S_} ${neg[a]} ${rest} ${o}.`;}
 return `${cap(a)} ${S_==='I'?'I':S_.toLowerCase()} ${rest} ${o}?`;}
LB.tenses={subj:'english',icon:'english',lesson:'english-u2g',title:'English Sentence Builder',desc:'اختر الفاعل والفعل والزمن ونوع الجملة، فيُبنى لك المثال الصحيح مع خط الزمن والقاعدة.',
tip:'لاحظ: في الماضي البسيط المنفي والسؤال نعود إلى المصدر بعد did (She didn’t play).',
mount(h){const o=(obj,s)=>Object.entries(obj).map(([k,v])=>`<option value="${k}" ${k===s?'selected':''}>${v}</option>`).join('');
 h.innerHTML=`<div class="lab" dir="ltr"><div class="stack"><div class="card" style="text-align:center"><div class="eyebrow">Your sentence</div><div id="out" style="font-size:1.6rem;font-weight:600;font-family:var(--f-body)"></div><div id="form" class="muted small" style="margin-top:6px"></div></div><div class="fig"><div class="cv" id="tl"></div></div></div>
 <div class="ctrl"><label>Subject<select id="sj">${SUBJ.map(s=>`<option>${s}</option>`).join('')}</select></label><label>Verb<select id="vb">${Object.keys(VB).map(k=>`<option>${k}</option>`).join('')}</select></label><label>Tense<select id="tn">${o(TENSES,'pp')}</select></label><label>Type<select id="ty"><option value="a">Affirmative ( + )</option><option value="n">Negative ( − )</option><option value="q">Question ( ? )</option></select></label></div></div>`;
 const FORMS={ps:'V / V-s',pc:'am/is/are + V-ing',pp:'have/has + V3',ppc:'have/has been + V-ing',pas:'V2',pac:'was/were + V-ing',pap:'had + V3',ut:'used to + V',fw:'will + V',fg:'am/is/are going to + V',fc:'will be + V-ing',fp:'will have + V3'};
 const FIG={ps:'tensePresent',pc:'tensePresent',pp:'tensePerfect',ppc:'tensePerfect',pas:'tensePast',pac:'tensePast',pap:'tensePast',ut:'tensePast',fw:'tenseFuture',fg:'tenseFuture',fc:'tenseFuture',fp:'tenseFuture'};
 const draw=()=>{const tk=$(h,'#tn').value;$(h,'#out').textContent=build($(h,'#sj').value,$(h,'#vb').value,tk,$(h,'#ty').value);$(h,'#form').textContent=TENSES[tk]+': '+FORMS[tk];$(h,'#tl').innerHTML=F[FIG[tk]]().svg;};
 h.querySelectorAll('select').forEach(s=>s.onchange=draw);draw();}};

/* ---------- 14) الميزان الصرفي ---------- */
const ROOTS={'كتب':['af','fa3al','faa3al','ifta3al','tafaa3al','istaf3al'],'علم':['af','fa3al','tafa3al','tafaa3al','istaf3al'],'خرج':['af','fa3al','tafa3al','istaf3al'],'جمع':['af','fa3al','ifta3al','tafa3al','istaf3al'],'قطع':['af','fa3al','faa3al','infa3al','ifta3al','tafa3al','tafaa3al','istaf3al'],'فتح':['fa3al','faa3al','infa3al','ifta3al','tafa3al','istaf3al'],'كسر':['fa3al','infa3al','tafa3al'],'شرك':['af','faa3al','ifta3al','tafaa3al'],'غفر':['istaf3al'],'حسن':['af','fa3al','tafa3al','istaf3al'],'قدم':['af','fa3al','tafa3al','tafaa3al','istaf3al'],'سمع':['af','fa3al','ifta3al','tafaa3al']};
const PAT={af:['أَفْعَلَ','أَFْEَLَ','يُFْEِLُ','إِFْEَالٌ','التعدية، أو الصيرورة، أو الدخول في الزمان أو المكان'],fa3al:['فَعَّلَ','FَEَّLَ','يُFَEِّLُ','تَFْEِيلٌ','التكثير والمبالغة، أو التعدية، أو النسبة'],faa3al:['فَاعَلَ','FَاEَLَ','يُFَاEِLُ','مُFَاEَLَةٌ / FِEَالٌ','المشاركة بين اثنين، أو الموالاة'],infa3al:['اِنْفَعَلَ','اِنْFَEَLَ','يَنْFَEِLُ','اِنْFِEَالٌ','المطاوعة'],ifta3al:['اِفْتَعَلَ','اِFْتَEَLَ','يَFْتَEِLُ','اِFْتِEَالٌ','المطاوعة، أو الاتخاذ، أو المشاركة'],tafa3al:['تَفَعَّلَ','تَFَEَّLَ','يَتَFَEَّLُ','تَFَEُّLٌ','مطاوعة فعّل، أو التكلف، أو التدرج'],tafaa3al:['تَفَاعَلَ','تَFَاEَLَ','يَتَFَاEَLُ','تَFَاEُLٌ','المشاركة، أو التظاهر، أو التدرج'],istaf3al:['اِسْتَفْعَلَ','اِسْتَFْEَLَ','يَسْتَFْEِLُ','اِسْتِFْEَالٌ','الطلب، أو الصيرورة، أو الاعتقاد']};
const fill=(p,r)=>p.replace(/F/g,r[0]).replace(/E/g,r[1]).replace(/L/g,r[2]);
LB.sarf={subj:'arabic',icon:'arabic',lesson:'arabic-u3g1',title:'الميزان الصرفي: الأوزان المزيدة ومصادرها',desc:'اختر جذرًا ثلاثيًّا ووزنًا مزيدًا، لترى الماضي والمضارع والمصدر ومعنى الزيادة.',
tip:'ليست كل الأوزان مستعملة مع كل جذر في اللغة؛ نعلّم الصيغ المستعملة فعلًا بعلامة ✓، أما غيرها فتوليد قياسي للتدريب فقط.',
mount(h){h.innerHTML=`<div class="lab"><div class="card stack" id="out"></div><div class="ctrl"><label>الجذر<select id="rt">${Object.keys(ROOTS).map(r=>`<option>${r}</option>`).join('')}</select></label><label>الوزن<select id="pt">${Object.entries(PAT).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select></label><div class="note small">الرموز: ف = الحرف الأول، ع = الثاني، ل = الثالث.</div></div></div><div class="card" style="margin-top:16px;overflow-x:auto"><h3 style="margin-bottom:8px">كل الأوزان لهذا الجذر</h3><div id="all"></div></div>`;
 const draw=()=>{const r=$(h,'#rt').value,k=$(h,'#pt').value,P=PAT[k];const ok=ROOTS[r].includes(k);
  $(h,'#out').innerHTML=`<div class="eyebrow">الوزن ${P[0]} · الجذر (${r.split('').join(' ')})</div><div class="grid3"><div><div class="eyebrow">الماضي</div><div style="font-size:1.7rem;font-family:var(--f-display)">${fill(P[1],r)}</div></div><div><div class="eyebrow">المضارع</div><div style="font-size:1.7rem;font-family:var(--f-display)">${fill(P[2],r)}</div></div><div><div class="eyebrow">المصدر</div><div style="font-size:1.7rem;font-family:var(--f-display)">${fill(P[3],r)}</div></div></div><div class="note">معنى الزيادة الشائع: ${P[4]}</div><div class="small" style="color:var(--${ok?'good':'warn'})">${ok?'✓ صيغة مستعملة في اللغة':'توليد قياسي للتدريب؛ الصيغة غير شائعة الاستعمال مع هذا الجذر'}</div>`;
  $(h,'#all').innerHTML=`<table><thead><tr><th>الوزن</th><th>الماضي</th><th>المضارع</th><th>المصدر</th><th></th></tr></thead><tbody>${Object.entries(PAT).map(([kk,p])=>`<tr style="${ROOTS[r].includes(kk)?'':'opacity:.5'}"><td>${p[0]}</td><td>${fill(p[1],r)}</td><td>${fill(p[2],r)}</td><td>${fill(p[3],r)}</td><td>${ROOTS[r].includes(kk)?'✓':''}</td></tr>`).join('')}</tbody></table>`;};
 h.querySelectorAll('select').forEach(s=>s.onchange=draw);draw();}};

})();
