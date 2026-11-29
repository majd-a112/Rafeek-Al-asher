/* رفيق الفريد — المسائل الكلامية التفاعلية
   كل مسألة تعرض مشهدًا متحركًا (سيارة، كرة، صندوق، موجة…) مع أزرار تشغيل وشريط زمن وقراءات حية
   ومنحنيات، ثم يكتب الطالب إجابته ويتحقق منها، ويفتح الحل خطوة بخطوة. */
(function(){
'use strict';
const PR=window.PROBLEMS={};
const rad=d=>d*Math.PI/180;
const fmt=(n,d=2)=>{if(!isFinite(n))return '—';const v=Math.abs(n)<1e-9?0:n;return (+v.toFixed(d)).toString();};
const AR='٠١٢٣٤٥٦٧٨٩';const num=s=>String(s).replace(/\d/g,d=>AR[d]);

/* ------------------------------------------------------------------
   بيانات المسائل
   sid: معرّف المادة · lesson: معرّف الدرس · scene: نوع المشهد ومعاملاته
   ask: [السؤال، الوحدة، الإجابة، نسبة السماح]
------------------------------------------------------------------ */
const LIST=[
/* ===== فيزياء الفصل الأول: الحركة ===== */
{id:'carAccel',sid:'physics',lesson:'u2l1',title:'سيارة تتسارع من السكون',
 story:'بدأت سيارة حركتها من السكون نحو <b>اليمين</b> على طريق مستقيم بتسارع ثابت مقداره <b>3 m/s²</b> مدة <b>6 s</b>. احسب: (أ) سرعتها النهائية. (ب) المسافة التي قطعتها.',
 given:[['v₀','0 m/s'],['a','3 m/s²'],['t','6 s']],
 ask:[['السرعة النهائية v','m/s',18],['المسافة x','m',54]],
 sol:'<p>(أ) <span class="f">v = v₀ + a t = 0 + 3 × 6 = 18 m/s</span></p><p>(ب) <span class="f">x = v₀ t + ½ a t² = 0 + ½ × 3 × 36 = 54 m</span></p><p>لاحظ في المحاكاة: المسافات المقطوعة في كل ثانية تزداد، ومنحنى الموقع–الزمن قطع مكافئ، ومنحنى السرعة–الزمن خط مستقيم ميله التسارع.</p>',
 scene:{type:'road',T:6,xmax:60,objs:[{x0:0,v0:0,a:3,color:'c',label:'السيارة'}],graphs:['x','v']}},

{id:'carBrake',sid:'physics',lesson:'u2l1',title:'مسافة توقف سيارة',
 story:'تسير سيارة نحو <b>اليمين</b> بسرعة <b>20 m/s</b>، فضغط سائقها على المكابح فتباطأت بانتظام بمقدار <b>4 m/s²</b> حتى توقفت. احسب: (أ) زمن التوقف. (ب) مسافة التوقف.',
 given:[['v₀','20 m/s'],['a','−4 m/s²'],['v','0 m/s']],
 ask:[['زمن التوقف t','s',5],['مسافة التوقف x','m',50]],
 sol:'<p>(أ) <span class="f">v = v₀ + a t ⟹ 0 = 20 − 4t ⟹ t = 5 s</span></p><p>(ب) <span class="f">v² = v₀² + 2 a x ⟹ 0 = 400 − 8x ⟹ x = 50 m</span></p><p>لاحظ: سهم السرعة يقصر تدريجيًّا، والتسارع (الأحمر) يعاكس اتجاه الحركة.</p>',
 scene:{type:'road',T:5,xmax:55,objs:[{x0:0,v0:20,a:-4,color:'c',label:'السيارة',stop:true}],graphs:['x','v'],showAcc:true}},

{id:'twoCars',sid:'physics',lesson:'u2l1',title:'متى تلتقي السيارتان؟',
 story:'انطلقت سيارة (أ) من النقطة 0 نحو <b>اليمين</b> بسرعة ثابتة <b>15 m/s</b>، وفي اللحظة نفسها انطلقت سيارة (ب) من نقطة تبعد <b>300 m</b> نحو <b>اليسار</b> بسرعة ثابتة <b>10 m/s</b>. متى تلتقيان؟ وعلى أي بعد من نقطة انطلاق (أ)؟',
 given:[['x₀(أ)','0 m'],['v(أ)','+15 m/s'],['x₀(ب)','300 m'],['v(ب)','−10 m/s']],
 ask:[['زمن الالتقاء t','s',12],['موقع الالتقاء x','m',180]],
 sol:'<p>موقع (أ): <span class="f">x₁ = 15t</span>، وموقع (ب): <span class="f">x₂ = 300 − 10t</span></p><p>عند الالتقاء x₁ = x₂: <span class="f">15t = 300 − 10t ⟹ 25t = 300 ⟹ t = 12 s</span></p><p><span class="f">x = 15 × 12 = 180 m</span></p><p>لاحظ في منحنى الموقع–الزمن: نقطة تقاطع الخطين هي لحظة الالتقاء.</p>',
 scene:{type:'road',T:14,xmax:300,objs:[{x0:0,v0:15,a:0,color:'c',label:'أ'},{x0:300,v0:-10,a:0,color:'bad',label:'ب'}],graphs:['x'],meet:true}},

{id:'freeFall',sid:'physics',lesson:'u2l1',title:'سقوط حر من مبنى',
 story:'سقطت كرة سقوطًا حرًّا من سطح مبنى ارتفاعه <b>44.1 m</b> (g = 9.8 m/s²، أهمل مقاومة الهواء). احسب: (أ) زمن وصولها إلى الأرض. (ب) سرعتها لحظة الاصطدام.',
 given:[['h','44.1 m'],['v₀','0'],['g','9.8 m/s²']],
 ask:[['زمن السقوط t','s',3],['سرعة الاصطدام v','m/s',29.4]],
 sol:'<p>(أ) <span class="f">h = ½ g t² ⟹ 44.1 = 4.9 t² ⟹ t² = 9 ⟹ t = 3 s</span></p><p>(ب) <span class="f">v = g t = 9.8 × 3 = 29.4 m/s</span> نحو الأسفل.</p><p>لاحظ: المسافة بين مواقع الكرة في الثواني المتتالية تزداد لأن السرعة تزداد.</p>',
 scene:{type:'vertical',T:3,h0:44.1,v0:0,g:9.8,ymax:46,building:true,graphs:['y','v']}},

{id:'projectile30',sid:'physics',lesson:'u2l2',title:'قذيفة بزاوية 30°',
 story:'قُذفت كرة من سطح الأرض بسرعة <b>20 m/s</b> بزاوية <b>30°</b> فوق الأفقي (g = 9.8 m/s²). احسب: (أ) زمن التحليق. (ب) أقصى ارتفاع. (ج) المدى الأفقي.',
 given:[['v₀','20 m/s'],['θ','30°'],['g','9.8 m/s²']],
 ask:[['زمن التحليق T','s',2.04],['أقصى ارتفاع H','m',5.1],['المدى R','m',35.35]],
 sol:'<p><span class="f">vₓ = 20 cos30° = 17.32 m/s ، v_y = 20 sin30° = 10 m/s</span></p><p>(أ) <span class="f">T = 2v_y / g = 20 / 9.8 ≈ 2.04 s</span></p><p>(ب) <span class="f">H = v_y² / 2g = 100 / 19.6 ≈ 5.1 m</span></p><p>(ج) <span class="f">R = vₓ T = 17.32 × 2.04 ≈ 35.35 m</span></p><p>لاحظ: السهم الأفقي (vₓ) ثابت طوال الحركة، والرأسي (v_y) يقصر حتى يصبح صفرًا عند القمة ثم ينعكس.</p>',
 scene:{type:'projectile',v0:20,th:30,g:9.8}},

{id:'boxPush',sid:'physics',lesson:'u2l3',title:'صندوق يُسحب مع احتكاك',
 story:'سُحب صندوق كتلته <b>10 kg</b> من السكون نحو <b>اليمين</b> بقوة أفقية <b>40 N</b>، وقوة الاحتكاك <b>10 N</b>. احسب: (أ) تسارعه. (ب) سرعته بعد 4 s. (ج) المسافة التي يقطعها خلالها.',
 given:[['m','10 kg'],['F','40 N'],['f','10 N'],['t','4 s']],
 ask:[['التسارع a','m/s²',3],['السرعة v','m/s',12],['المسافة x','m',24]],
 sol:'<p>(أ) <span class="f">ΣF = F − f = 40 − 10 = 30 N ⟹ a = ΣF / m = 30 / 10 = 3 m/s²</span></p><p>(ب) <span class="f">v = a t = 3 × 4 = 12 m/s</span></p><p>(ج) <span class="f">x = ½ a t² = ½ × 3 × 16 = 24 m</span></p>',
 scene:{type:'road',T:4,xmax:26,objs:[{x0:0,v0:0,a:3,color:'c',label:'10 kg',box:true,F:40,f:10}],graphs:['x','v']}},

/* ===== فيزياء الفصل الثاني ===== */
{id:'bucket',sid:'physics2',lesson:'u4l2',title:'قوة الشد في حبل دلو',
 story:'يُرفع دلو ماء كتلته <b>10 kg</b> من بئر بحبل إلى <b>أعلى</b> بتسارع <b>2 m/s²</b> (g = 10 m/s²، الحبل مهمل الكتلة). احسب قوة الشد في الحبل. وما قوة الشد لو تحرك الدلو بسرعة ثابتة؟',
 given:[['m','10 kg'],['a','2 m/s² (لأعلى)'],['g','10 m/s²']],
 ask:[['قوة الشد F_T (تسارع لأعلى)','N',120],['قوة الشد (سرعة ثابتة)','N',100]],
 sol:'<p>نطبق القانون الثاني لنيوتن على الدلو (الأعلى موجب):</p><p><span class="f">F_T − m g = m a ⟹ F_T = m g + m a = 100 + 20 = 120 N</span></p><p>عند السرعة الثابتة a = 0: <span class="f">F_T = m g = 100 N</span></p><p>غيّر التسارع في المحاكاة ولاحظ طول سهم الشد يتغير بينما يبقى سهم الوزن ثابتًا.</p>',
 scene:{type:'pulley',m:10,a:2,g:10,T:3}},

{id:'incline',sid:'physics2',lesson:'u4l2',title:'صندوق ينزلق على مستوى مائل',
 story:'تُرك صندوق كتلته <b>4 kg</b> من السكون ينزلق على مستوى مائل <b>أملس</b> يميل <b>15°</b> عن الأفقي، وطول المستوى <b>5.2 m</b> (g = 10 m/s²، sin15° = 0.26). احسب: (أ) تسارع الصندوق. (ب) زمن وصوله إلى أسفل المستوى. (ج) سرعته عندها.',
 given:[['m','4 kg'],['θ','15°'],['L','5.2 m'],['sin15°','0.26']],
 ask:[['التسارع a','m/s²',2.6],['الزمن t','s',2],['السرعة v','m/s',5.2]],
 sol:'<p>(أ) القوة المحصلة على المستوى الأملس هي مركبة الوزن الموازية: <span class="f">a = g sinθ = 10 × 0.26 = 2.6 m/s²</span></p><p>(ب) <span class="f">L = ½ a t² ⟹ 5.2 = 1.3 t² ⟹ t = 2 s</span></p><p>(ج) <span class="f">v = a t = 2.6 × 2 = 5.2 m/s</span></p><p>جرّب زيادة معامل الاحتكاك في المحاكاة ولاحظ كيف يقل التسارع، وقد يبقى الصندوق ساكنًا.</p>',
 scene:{type:'incline',th:15,L:5.2,g:10,mu:0}},

{id:'curveCar',sid:'physics2',lesson:'u4l3',title:'سيارة في منعطف دائري',
 story:'تتحرك سيارة كتلتها <b>1500 kg</b> بسرعة ثابتة المقدار <b>15 m/s</b> في منعطف أفقي دائري نصف قطره <b>50 m</b>. احسب: (أ) التسارع المركزي. (ب) القوة المركزية. ما القوة التي تؤدي دورها؟',
 given:[['m','1500 kg'],['v','15 m/s'],['r','50 m']],
 ask:[['التسارع المركزي a_c','m/s²',4.5],['القوة المركزية F_c','N',6750]],
 sol:'<p>(أ) <span class="f">a_c = v² / r = 225 / 50 = 4.5 m/s²</span> نحو مركز المنعطف.</p><p>(ب) <span class="f">F_c = m a_c = 1500 × 4.5 = 6750 N</span></p><p>تؤدي <b>قوة الاحتكاك السكوني</b> بين الإطارات والطريق دور القوة المركزية. اضغط «طريق زلق» في المحاكاة لترى السيارة تخرج مماسيًّا عن المنعطف.</p>',
 scene:{type:'circle',m:1500,v:15,r:50}},

{id:'buoyancy',sid:'physics2',lesson:'u5l1',title:'الوزن الظاهري وقوة الطفو',
 story:'عُلّق جسم بميزان نابضي فكانت قراءته في الهواء <b>9 N</b>، وعند غمره كليًّا في الماء صارت قراءته <b>6 N</b> (ρ الماء = 1000 kg/m³، g = 10 m/s²). احسب: (أ) قوة الطفو. (ب) حجم الجسم.',
 given:[['الوزن الحقيقي','9 N'],['الوزن الظاهري','6 N'],['ρ الماء','1000 kg/m³']],
 ask:[['قوة الطفو F_B','N',3],['حجم الجسم V (×10⁻⁴ m³)','×10⁻⁴ m³',3]],
 sol:'<p>(أ) <span class="f">F_B = الوزن الحقيقي − الوزن الظاهري = 9 − 6 = 3 N</span></p><p>(ب) بحسب قاعدة أرخميدس: <span class="f">F_B = ρ V g ⟹ V = 3 / (1000 × 10) = 3 × 10⁻⁴ m³</span></p><p>لاحظ في المحاكاة: كلما زاد الجزء المغمور قلّت قراءة الميزان وارتفع سطح الماء، وتثبت القراءة بعد الغمر الكلي.</p>',
 scene:{type:'buoy',W:9,FB:3,T:4}},

{id:'pipe',sid:'physics2',lesson:'u5l2',title:'الماء في أنبوب يضيق',
 story:'يجري ماء في أنبوب أفقي مساحة مقطعه <b>4 cm²</b> بسرعة <b>2 m/s</b>، ثم يضيق الأنبوب إلى <b>1 cm²</b>. احسب سرعة الماء في الجزء الضيق، ومعدل التدفق الحجمي.',
 given:[['A₁','4 cm²'],['v₁','2 m/s'],['A₂','1 cm²']],
 ask:[['السرعة في الجزء الضيق v₂','m/s',8],['معدل التدفق Q (×10⁻⁴ m³/s)','×10⁻⁴ m³/s',8]],
 sol:'<p>معادلة الاستمرارية: <span class="f">A₁ v₁ = A₂ v₂ ⟹ 4 × 2 = 1 × v₂ ⟹ v₂ = 8 m/s</span></p><p><span class="f">Q = A₁ v₁ = 4 × 10⁻⁴ × 2 = 8 × 10⁻⁴ m³/s</span></p><p>لاحظ: الجسيمات تتسارع عند دخول الجزء الضيق، ومقياسا الضغط يبيّنان أن الضغط هناك أقل (برنولي).</p>',
 scene:{type:'pipe',A1:4,A2:1,v1:2}},

{id:'wave',sid:'physics2',lesson:'u6l1',title:'موجة على حبل',
 story:'يهتز طرف حبل بتردد <b>5 Hz</b> فتتولد موجات مستعرضة طولها الموجي <b>0.4 m</b>. احسب: (أ) سرعة الموجة. (ب) الزمن الدوري.',
 given:[['ƒ','5 Hz'],['λ','0.4 m']],
 ask:[['سرعة الموجة v','m/s',2],['الزمن الدوري T','s',0.2]],
 sol:'<p>(أ) <span class="f">v = ƒ λ = 5 × 0.4 = 2 m/s</span></p><p>(ب) <span class="f">T = 1 / ƒ = 1 / 5 = 0.2 s</span></p><p>لاحظ: النقطة الحمراء على الحبل تهتز إلى أعلى وأسفل فقط (لا تنتقل مع الموجة)، بينما تنتقل القمة الخضراء بسرعة الموجة.</p>',
 scene:{type:'wave',f:5,lam:0.4}},

/* ===== رياضيات الفصل الثاني ===== */
{id:'carDeriv',sid:'math2',lesson:'u6l2',title:'سرعة سيارة من اقتران موقعها',
 story:'تتحرك سيارة نحو <b>اليمين</b> على طريق مستقيم، وموقعها بالأمتار بعد t ثانية يعطى بالاقتران <b>s(t) = t² + 3t</b>. جد: (أ) سرعتها عند t = 4 s. (ب) تسارعها.',
 given:[['s(t)','t² + 3t']],
 ask:[['السرعة v(4)','m/s',11],['التسارع a','m/s²',2]],
 sol:'<p>السرعة مشتقة الموقع: <span class="f">v(t) = s′(t) = 2t + 3</span> ⟹ <span class="f">v(4) = 8 + 3 = 11 m/s</span></p><p>التسارع مشتقة السرعة: <span class="f">a(t) = v′(t) = 2 m/s²</span></p><p>لاحظ في المنحنى: المماس عند t = 4 ميله 11، وهو قراءة عدّاد السرعة في تلك اللحظة.</p>',
 scene:{type:'road',T:6,xmax:56,objs:[{fn:t=>t*t+3*t,dfn:t=>2*t+3,color:'c',label:'السيارة'}],graphs:['x','v'],tangent:true,mark:4}},

{id:'ballMax',sid:'math2',lesson:'u6l3',title:'أقصى ارتفاع لكرة مقذوفة',
 story:'قُذفت كرة رأسيًّا إلى أعلى، وارتفاعها بالأمتار بعد t ثانية <b>s(t) = 25t − 5t²</b>. متى تصل إلى أقصى ارتفاع؟ وما هو؟',
 given:[['s(t)','25t − 5t²']],
 ask:[['زمن أقصى ارتفاع t','s',2.5],['أقصى ارتفاع','m',31.25]],
 sol:'<p><span class="f">s′(t) = 25 − 10t = 0 ⟹ t = 2.5 s</span></p><p>إشارة المشتقة تتغير من موجبة إلى سالبة ⟹ قيمة عظمى.</p><p><span class="f">s(2.5) = 62.5 − 31.25 = 31.25 m</span></p><p>لاحظ: المماس عند القمة أفقي (ميله صفر)، والسهم الأخضر للسرعة يختفي لحظيًّا ثم ينعكس.</p>',
 scene:{type:'vertical',T:5,fn:t=>25*t-5*t*t,dfn:t=>25-10*t,ymax:34,graphs:['y'],tangent:true}},

{id:'boatRiver',sid:'math2',lesson:'u7l2',title:'قارب يعبر نهرًا',
 story:'يعبر قارب نهرًا عرضه <b>40 m</b>؛ سرعته بالنسبة للماء <b>〈0, 4〉 m/s</b> (عموديًّا على الضفة)، وسرعة تيار النهر <b>〈3, 0〉 m/s</b>. جد: (أ) مقدار السرعة المحصلة للقارب. (ب) زمن العبور. (ج) مقدار انجراف القارب مع التيار.',
 given:[['v القارب','〈0, 4〉 m/s'],['v التيار','〈3, 0〉 m/s'],['عرض النهر','40 m']],
 ask:[['مقدار السرعة المحصلة','m/s',5],['زمن العبور','s',10],['الانجراف','m',30]],
 sol:'<p>(أ) المحصلة: <span class="f">〈0, 4〉 + 〈3, 0〉 = 〈3, 4〉</span> ومقدارها <span class="f">√(9 + 16) = 5 m/s</span></p><p>(ب) العبور يعتمد على المركبة العمودية فقط: <span class="f">t = 40 / 4 = 10 s</span></p><p>(ج) الانجراف: <span class="f">3 × 10 = 30 m</span></p>',
 scene:{type:'river',vb:4,vr:3,w:40}},
];

/* ------------------------------------------------------------------
   أدوات الرسم
------------------------------------------------------------------ */
function colors(el){const cs=getComputedStyle(el);const g=n=>cs.getPropertyValue(n).trim();return{c:g('--c')||'#26336F',ink:g('--ink')||'#14182B',muted:g('--muted')||'#6B7280',line:g('--line')||'#E5E7EB',card:g('--card')||'#fff',soft:g('--soft')||'#F3F4F6',bad:'#D03B3B',good:'#2E9D57',warn:'#E8920C',sky:'#CFE8FF',water:'#7EC4F2'};}
function arrow(x,c,x1,y1,x2,y2,col,w=3,label){const L=Math.hypot(x2-x1,y2-y1);if(L<2)return;x.save();x.strokeStyle=col;x.fillStyle=col;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke();const a=Math.atan2(y2-y1,x2-x1),hs=8+w;x.beginPath();x.moveTo(x2,y2);x.lineTo(x2-hs*Math.cos(a-0.4),y2-hs*Math.sin(a-0.4));x.lineTo(x2-hs*Math.cos(a+0.4),y2-hs*Math.sin(a+0.4));x.closePath();x.fill();if(label){x.font='bold 13px system-ui,sans-serif';x.textAlign='center';x.fillText(label,x2+(x2>=x1?14:-14)*(Math.abs(x2-x1)>Math.abs(y2-y1)?1:0),y2+(Math.abs(y2-y1)>=Math.abs(x2-x1)?(y2>y1?16:-8):-8));}x.restore();}
function text(x,s,px,py,col,size=13,align='center',bold){x.save();x.fillStyle=col;x.font=(bold?'bold ':'')+size+'px system-ui,"Segoe UI",Tahoma,sans-serif';x.textAlign=align;x.textBaseline='middle';x.fillText(s,px,py);x.restore();}
function car(x,cx,by,col,dir,wheelAng,K){const w=62,h=20;x.save();x.translate(cx,by);if(dir<0)x.scale(-1,1);
 x.fillStyle=col;x.beginPath();x.roundRect(-w/2,-h-12,w,h,6);x.fill();
 x.beginPath();x.moveTo(-w/2+14,-h-12);x.lineTo(-w/2+22,-h-28);x.lineTo(w/2-16,-h-28);x.lineTo(w/2-6,-h-12);x.closePath();x.fill();
 x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.moveTo(-w/2+19,-h-14);x.lineTo(-w/2+24,-h-25);x.lineTo(-2,-h-25);x.lineTo(-2,-h-14);x.closePath();x.fill();
 x.beginPath();x.moveTo(2,-h-14);x.lineTo(2,-h-25);x.lineTo(w/2-18,-h-25);x.lineTo(w/2-10,-h-14);x.closePath();x.fill();
 x.fillStyle='#FFD34D';x.fillRect(w/2-5,-h-7,5,5);
 [-w/2+14,w/2-14].forEach(wx=>{x.fillStyle='#1F2430';x.beginPath();x.arc(wx,-8,9,0,7);x.fill();x.strokeStyle='#C9CFD9';x.lineWidth=2;for(let i=0;i<3;i++){const a=wheelAng+i*Math.PI/3;x.beginPath();x.moveTo(wx-7*Math.cos(a),-8-7*Math.sin(a));x.lineTo(wx+7*Math.cos(a),-8+7*Math.sin(a));x.stroke();}});
 x.restore();}
function graph(x,K,gx,gy,gw,gh,T,fn,tNow,lab,col,opts={}){
 let lo=Infinity,hi=-Infinity;const N=120;const pts=[];for(let i=0;i<=N;i++){const t=T*i/N;const v=fn(t);pts.push([t,v]);lo=Math.min(lo,v);hi=Math.max(hi,v);}
 (opts.extra||[]).forEach(f=>{for(let i=0;i<=N;i++){const v=f.fn(T*i/N);lo=Math.min(lo,v);hi=Math.max(hi,v);}});
 lo=Math.min(lo,0);hi=Math.max(hi,0);if(hi-lo<1e-6)hi=lo+1;const pad=(hi-lo)*0.1;lo-=pad;hi+=pad;
 const px=t=>gx+34+(t/T)*(gw-44),py=v=>gy+gh-18-(v-lo)/(hi-lo)*(gh-30);
 x.save();x.fillStyle=K.card;x.strokeStyle=K.line;x.lineWidth=1;x.beginPath();x.roundRect(gx,gy,gw,gh,8);x.fill();x.stroke();
 x.strokeStyle=K.muted;x.beginPath();x.moveTo(px(0),gy+8);x.lineTo(px(0),gy+gh-12);x.moveTo(px(0),py(0));x.lineTo(px(T),py(0));x.stroke();
 text(x,lab,gx+14,gy+14,col,13,'center',true);text(x,'t (s)',px(T)-6,py(0)+11,K.muted,10,'end');
 text(x,fmt(hi-pad,1),px(0)-4,py(hi-pad),K.muted,9,'end');
 const draw=(fn2,c2,dash)=>{x.strokeStyle=c2;x.lineWidth=2.5;x.setLineDash(dash||[]);x.beginPath();for(let i=0;i<=N;i++){const t=T*i/N;const X=px(t),Y=py(fn2(t));i?x.lineTo(X,Y):x.moveTo(X,Y);}x.stroke();x.setLineDash([]);};
 draw(fn,col,[5,4]);(opts.extra||[]).forEach(f=>draw(f.fn,f.col,[5,4]));
 x.strokeStyle=col;x.lineWidth=3;x.beginPath();for(let i=0;i<=N;i++){const t=Math.min(tNow,T*i/N);const X=px(t),Y=py(fn(t));i?x.lineTo(X,Y):x.moveTo(X,Y);if(T*i/N>tNow)break;}x.stroke();
 (opts.extra||[]).forEach(f=>{x.strokeStyle=f.col;x.beginPath();for(let i=0;i<=N;i++){const t=Math.min(tNow,T*i/N);const X=px(t),Y=py(f.fn(t));i?x.lineTo(X,Y):x.moveTo(X,Y);if(T*i/N>tNow)break;}x.stroke();x.fillStyle=f.col;x.beginPath();x.arc(px(tNow),py(f.fn(tNow)),5,0,7);x.fill();});
 if(opts.slope){const m=opts.slope(tNow),y0=fn(tNow),dt=T*0.18;x.strokeStyle=K.warn;x.lineWidth=2;x.beginPath();x.moveTo(px(tNow-dt),py(y0-m*dt));x.lineTo(px(tNow+dt),py(y0+m*dt));x.stroke();text(x,'الميل = '+fmt(m,2),Math.min(px(tNow)+10,gx+gw-60),Math.max(py(y0)-16,gy+28),K.warn,11,'start',true);}
 x.fillStyle=col;x.beginPath();x.arc(px(tNow),py(fn(tNow)),5,0,7);x.fill();
 if(opts.meetT!=null&&tNow>=opts.meetT){x.fillStyle=K.warn;x.beginPath();x.arc(px(opts.meetT),py(fn(opts.meetT)),7,0,7);x.fill();}
 x.restore();}

/* ------------------------------------------------------------------
   المشاهد: كل مشهد يعيد {T, controls, draw(ctx,W,H,t,K), read(t), extra(h)}
------------------------------------------------------------------ */
const SCENES={};

SCENES.road=(sc)=>{
 const objs=sc.objs.map(o=>{const stopT=o.stop&&o.a<0?-o.v0/o.a:Infinity;
  const pos=o.fn||(t=>{const tt=Math.min(t,stopT);return o.x0+o.v0*tt+0.5*o.a*tt*tt;});
  const vel=o.dfn||(t=>t>=stopT?0:o.v0+o.a*t);return Object.assign({},o,{pos,vel});});
 let meetT=null;if(sc.meet&&objs.length===2){const a=objs[0],b=objs[1];meetT=(b.x0-a.x0)/(a.v0-b.v0);}
 return{T:sc.T,
  read:t=>objs.flatMap(o=>[[`x (${o.label})`,fmt(o.pos(t),1)+' m'],[`v (${o.label})`,fmt(o.vel(t),1)+' m/s']]).concat(meetT!=null?[['المسافة بينهما',fmt(Math.abs(objs[1].pos(t)-objs[0].pos(t)),1)+' m']]:[]),
  draw(x,W,H,t,K){
   const roadY=150,x0=40,x1=W-40,sx=v=>x0+(v/sc.xmax)*(x1-x0);
   x.fillStyle=K.sky;x.fillRect(0,0,W,roadY-30);x.fillStyle='#8FCF8F';x.fillRect(0,roadY-30,W,12);
   x.fillStyle='#4B5160';x.fillRect(0,roadY-18,W,44);x.strokeStyle='#F5F5F5';x.lineWidth=3;x.setLineDash([18,14]);x.beginPath();x.moveTo(0,roadY+4);x.lineTo(W,roadY+4);x.stroke();x.setLineDash([]);
   const step=sc.xmax<=60?10:sc.xmax<=120?20:50;for(let m=0;m<=sc.xmax+1e-9;m+=step){const X=sx(m);x.strokeStyle=K.muted;x.lineWidth=1;x.beginPath();x.moveTo(X,roadY+26);x.lineTo(X,roadY+34);x.stroke();text(x,m+' m',X,roadY+44,K.muted,11);}
   objs.forEach((o,i)=>{const X=sx(o.pos(t)),v=o.vel(t),col=K[o.color]||o.color;const dir=v<0||(v===0&&(o.v0||0)<0)?-1:1;
    if(o.box){x.fillStyle=col;x.beginPath();x.roundRect(X-26,roadY-62,52,44,6);x.fill();text(x,o.label,X,roadY-40,'#fff',13,'center',true);
     arrow(x,K,X+26,roadY-40,X+26+o.F*1.6,roadY-40,K.good,3,'F');arrow(x,K,X-26,roadY-24,X-26-o.f*1.6,roadY-24,K.bad,3,'f');}
    else{car(x,X,roadY+10,col,dir,-o.pos(t)/1.4,K);text(x,o.label,X,roadY-62,col,13,'center',true);}
    const vy=o.box?roadY-82:roadY-80-(i*0);
    if(Math.abs(v)>0.05)arrow(x,K,X,vy,X+v*(sc.xmax>100?2.2:5),vy,K.c,3,'v');
    if(sc.showAcc&&v!==0)arrow(x,K,X,vy-18,X+(o.a||0)*7,vy-18,K.bad,3,'a');
   });
   if(meetT!=null&&t>=meetT){const X=sx(objs[0].pos(meetT));x.strokeStyle=K.warn;x.lineWidth=2;x.setLineDash([5,4]);x.beginPath();x.moveTo(X,10);x.lineTo(X,roadY+26);x.stroke();x.setLineDash([]);text(x,'نقطة الالتقاء',X,18,K.warn,12,'center',true);}
   text(x,'t = '+fmt(t,2)+' s',W-12,16,K.ink,14,'end',true);
   const gs=sc.graphs||[];const gw=(W-20-(gs.length-1)*10)/Math.max(1,gs.length);gs.forEach((g,i)=>{const gx=10+i*(gw+10),gy=roadY+60;const o=objs[0];
    if(g==='x')graph(x,K,gx,gy,gw,H-gy-8,sc.T,o.pos,t,'x (m)',K.c,{extra:objs.slice(1).map(b=>({fn:b.pos,col:K[b.color]})),meetT,slope:sc.tangent?o.vel:null});
    else graph(x,K,gx,gy,gw,H-gy-8,sc.T,o.vel,t,'v (m/s)',K.bad,{});});
  },H:360};
};

SCENES.vertical=(sc)=>{
 const pos=sc.fn||(t=>Math.max(0,sc.h0+sc.v0*t-0.5*sc.g*t*t));
 const vel=sc.dfn||(t=>(pos(t)<=0&&t>0)?0:sc.v0-sc.g*t);
 return{T:sc.T,read:t=>[['الارتفاع y',fmt(pos(t),2)+' m'],['السرعة v',fmt(vel(t),2)+' m/s'],[ 'الاتجاه',Math.abs(vel(t))<0.05?'سكون لحظي':vel(t)>0?'إلى أعلى ↑':'إلى أسفل ↓']],
  draw(x,W,H,t,K){const gW=Math.min(W*0.45,300),sW=W-gW-20;const top=20,bot=H-30,sy=v=>bot-(v/sc.ymax)*(bot-top);
   x.fillStyle=K.sky;x.fillRect(0,0,sW,bot);x.fillStyle='#8FCF8F';x.fillRect(0,bot,sW,H-bot);
   const bx=sW*0.55;
   if(sc.building){x.fillStyle='#9AA3B2';x.fillRect(bx-110,sy(sc.h0),80,bot-sy(sc.h0));x.fillStyle='#C9D3E2';for(let yy=sy(sc.h0)+10;yy<bot-14;yy+=22)for(let xx=bx-102;xx<bx-40;xx+=20)x.fillRect(xx,yy,12,12);}
   for(let m=0;m<=sc.ymax;m+=sc.ymax>40?10:5){const Y=sy(m);x.strokeStyle=K.muted;x.lineWidth=1;x.beginPath();x.moveTo(8,Y);x.lineTo(16,Y);x.stroke();text(x,m+' m',20,Y,K.muted,10,'start');}
   for(let k=0;k<=Math.floor(t);k++){const Y=sy(pos(k));x.fillStyle='rgba(38,51,111,.25)';x.beginPath();x.arc(bx,Y,7,0,7);x.fill();text(x,'t='+k,bx+28,Y,K.muted,10,'start');}
   const Y=sy(pos(t));x.fillStyle=K.bad;x.beginPath();x.arc(bx,Y,11,0,7);x.fill();
   const v=vel(t);if(Math.abs(v)>0.05)arrow(x,K,bx-30,Y,bx-30,Y-v*2.2,K.good,3,'v');
   text(x,'t = '+fmt(t,2)+' s',sW-10,16,K.ink,14,'end',true);
   graph(x,K,sW+10,10,gW,(H-30)/((sc.graphs||[]).length>1?2:1)-(sc.graphs.length>1?4:0),sc.T,pos,t,'y (m)',K.c,{slope:sc.tangent?vel:null});
   if((sc.graphs||[]).includes('v'))graph(x,K,sW+10,10+(H-30)/2+4,gW,(H-30)/2-4,sc.T,vel,t,'v (m/s)',K.bad,{});
  },H:340};
};

SCENES.projectile=(sc)=>{const g=sc.g;let v0=sc.v0,th=sc.th;const comp=()=>({vx:v0*Math.cos(rad(th)),vy:v0*Math.sin(rad(th))});
 const api={get T(){const {vy}=comp();return 2*vy/g;},
  controls:[{id:'v0',label:'سرعة الإطلاق v₀',min:5,max:30,step:1,val:sc.v0,unit:' m/s',set:v=>v0=v},{id:'th',label:'زاوية الإطلاق θ',min:10,max:80,step:1,val:sc.th,unit:'°',set:v=>th=v}],
  read:t=>{const {vx,vy}=comp();return[['x',fmt(vx*t,2)+' m'],['y',fmt(vy*t-0.5*g*t*t,2)+' m'],['vₓ',fmt(vx,2)+' m/s'],['v_y',fmt(vy-g*t,2)+' m/s']];},
  draw(x,W,H,t,K){const {vx,vy}=comp();const T=2*vy/g,R=vx*T,Hm=vy*vy/(2*g);const ox=36,oy=H-36,sc2=Math.min((W-70)/Math.max(R,40),(H-70)/Math.max(Hm,12));
   x.fillStyle=K.sky;x.fillRect(0,0,W,oy);x.fillStyle='#8FCF8F';x.fillRect(0,oy,W,H-oy);
   for(let m=0;m<=Math.max(R,40);m+=10){const X=ox+m*sc2;if(X>W-10)break;text(x,m+' m',X,oy+14,K.muted,10);}
   x.strokeStyle=K.c;x.setLineDash([6,5]);x.lineWidth=2;x.beginPath();for(let i=0;i<=80;i++){const tt=T*i/80;const X=ox+vx*tt*sc2,Y=oy-(vy*tt-0.5*g*tt*tt)*sc2;i?x.lineTo(X,Y):x.moveTo(X,Y);}x.stroke();x.setLineDash([]);
   const tt=Math.min(t,T);const X=ox+vx*tt*sc2,Y=oy-(vy*tt-0.5*g*tt*tt)*sc2;
   x.strokeStyle=K.warn;x.setLineDash([4,4]);x.beginPath();x.moveTo(ox+vx*(T/2)*sc2,oy);x.lineTo(ox+vx*(T/2)*sc2,oy-Hm*sc2);x.stroke();x.setLineDash([]);text(x,'H = '+fmt(Hm,2)+' m',ox+vx*(T/2)*sc2+6,oy-Hm*sc2/2,K.warn,12,'start',true);
   text(x,'R = '+fmt(R,2)+' m',ox+R*sc2,oy-12,K.c,12,'center',true);
   x.fillStyle=K.bad;x.beginPath();x.arc(X,Y,9,0,7);x.fill();
   arrow(x,K,X,Y,X+vx*2.4,Y,K.c,3,'vₓ');const vyy=vy-g*tt;if(Math.abs(vyy)>0.3)arrow(x,K,X,Y,X,Y-vyy*2.4,K.good,3,'v_y');
   text(x,'t = '+fmt(tt,2)+' s',W-10,16,K.ink,14,'end',true);
  },H:330};return api;};

SCENES.pulley=(sc)=>{let a=sc.a;const g=sc.g,m=sc.m;
 return{T:sc.T,controls:[{id:'a',label:'تسارع الدلو a (موجب لأعلى)',min:-4,max:4,step:0.5,val:sc.a,unit:' m/s²',set:v=>a=v}],
  read:t=>[['الوزن m g',fmt(m*g,1)+' N'],['قوة الشد F_T',fmt(m*g+m*a,1)+' N'],['السرعة',fmt(a*t,2)+' m/s'],['الحالة',a>0?'يتسارع لأعلى':a<0?'يتسارع لأسفل':'سكون أو سرعة ثابتة']],
  draw(x,W,H,t,K){const cx=W*0.35,py=40;x.fillStyle=K.soft;x.fillRect(0,0,W,H);
   x.fillStyle='#8B5E3C';x.fillRect(cx-90,py-26,180,10);x.fillStyle=K.muted;x.beginPath();x.arc(cx,py,16,0,7);x.fill();x.fillStyle=K.card;x.beginPath();x.arc(cx,py,5,0,7);x.fill();
   const span=H-160,y0=H-90;let dy=0.5*a*t*t*12;dy=Math.max(-40,Math.min(span-30,dy));const by=y0-dy;
   x.strokeStyle='#6B4F2A';x.lineWidth=3;x.beginPath();x.moveTo(cx-16,py);x.lineTo(cx-16,by-24);x.moveTo(cx+16,py);x.lineTo(cx+16,py+40);x.stroke();
   x.fillStyle='#9BA6B5';x.beginPath();x.moveTo(cx-40,by-22);x.lineTo(cx+8,by-22);x.lineTo(cx+2,by+20);x.lineTo(cx-34,by+20);x.closePath();x.fill();x.fillStyle=K.water;x.fillRect(cx-37,by-14,42,10);
   text(x,m+' kg',cx-16,by+4,'#fff',12,'center',true);
   const T_=m*g+m*a;arrow(x,K,cx-16,by-26,cx-16,by-26-T_*0.6,K.c,4,'F_T');arrow(x,K,cx-16,by+22,cx-16,by+22+m*g*0.6,K.bad,4,'mg');
   if(a!==0)arrow(x,K,cx+50,by,cx+50,by-a*12,K.warn,3,'a');
   x.fillStyle='#6E7A8A';x.fillRect(cx-80,H-40,160,40);text(x,'البئر',cx,H-20,'#fff',12,'center',true);
   text(x,'F_T − m g = m a',W*0.75,H*0.35,K.ink,16,'center',true);text(x,'F_T = '+fmt(m*g,0)+' + '+fmt(m*a,0)+' = '+fmt(T_,0)+' N',W*0.75,H*0.35+30,K.c,15,'center',true);
   text(x,'t = '+fmt(t,2)+' s',W-10,16,K.ink,14,'end',true);
  },H:340};};

SCENES.incline=(sc)=>{let mu=sc.mu,th=sc.th;const g=sc.g;
 const acc=()=>{const s=Math.sin(rad(th)),c=Math.cos(rad(th));return Math.max(0,g*s-mu*g*c);};
 const tEnd=()=>{const a=acc();return a>0?Math.sqrt(2*sc.L/a):3;};
 return{get T(){return tEnd();},controls:[{id:'th',label:'زاوية الميل θ',min:5,max:40,step:1,val:sc.th,unit:'°',set:v=>th=v},{id:'mu',label:'معامل الاحتكاك الحركي μ',min:0,max:0.6,step:0.02,val:sc.mu,unit:'',set:v=>mu=v}],
  read:t=>{const a=acc();const tt=Math.min(t,tEnd());return[['g sinθ',fmt(g*Math.sin(rad(th)),2)+' m/s²'],['التسارع a',fmt(a,2)+' m/s²'],['المسافة',fmt(Math.min(sc.L,0.5*a*tt*tt),2)+' m'],['السرعة',fmt(a*tt,2)+' m/s']];},
  draw(x,W,H,t,K){x.fillStyle=K.soft;x.fillRect(0,0,W,H);const ang=rad(th);const Lpx=Math.min(W*0.62,(H-80)/Math.sin(ang)*0.95,W-120);const bx=W*0.12,by=H-30;const tx=bx+Lpx*Math.cos(ang),ty=by;const topx=bx,topy=by-Lpx*Math.sin(ang);
   x.fillStyle='#C9B79C';x.beginPath();x.moveTo(bx,by);x.lineTo(bx+Lpx*Math.cos(ang),by);x.lineTo(bx,topy);x.closePath();x.fill();
   text(x,th+'°',tx-44,by-12,K.ink,14,'center',true);
   const a=acc();const tt=Math.min(t,tEnd());const s=Math.min(sc.L,0.5*a*tt*tt)/sc.L;const px=topx+(tx-topx)*s,py=topy+(ty-topy)*s;
   x.save();x.translate(px,py);x.rotate(ang);x.fillStyle=K.c;x.beginPath();x.roundRect(-4,-40,44,40,5);x.fill();x.restore();
   const cxp=px+18*Math.cos(ang)+20*Math.sin(ang),cyp=py+18*Math.sin(ang)-20*Math.cos(ang);
   arrow(x,K,cxp,cyp,cxp,cyp+60,K.bad,3,'mg');
   arrow(x,K,cxp,cyp,cxp+55*Math.cos(ang)*Math.sin(ang)*2.2,cyp+55*Math.sin(ang)*Math.sin(ang)*2.2,K.warn,2.5,'mg sinθ');
   arrow(x,K,cxp,cyp,cxp-55*Math.sin(ang),cyp-55*Math.cos(ang),K.good,2.5,'F_N');
   if(mu>0)arrow(x,K,cxp,cyp,cxp-mu*120*Math.cos(ang),cyp-mu*120*Math.sin(ang),K.muted,2.5,'f');
   text(x,a>0?'a = g sinθ − μ g cosθ = '+fmt(a,2)+' m/s²':'الاحتكاك يمنع الانزلاق: الصندوق ساكن',W*0.62,40,a>0?K.c:K.bad,14,'center',true);
   text(x,'t = '+fmt(tt,2)+' s',W-10,16,K.ink,14,'end',true);
  },H:320};};

SCENES.circle=(sc)=>{let slip=false,slipT=null;const {m,v,r}=sc;const w=v/r;
 return{T:2*Math.PI/w*1.2,buttons:[{label:'طريق زلق (لا احتكاك)',on:t=>{slip=true;slipT=t;}},{label:'إعادة الاحتكاك',on:()=>{slip=false;slipT=null;}}],
  read:t=>[['السرعة المماسية',fmt(v,1)+' m/s'],['a_c = v²/r',fmt(v*v/r,2)+' m/s²'],['F_c = m v²/r',fmt(m*v*v/r,0)+' N'],['القوة المركزية من',slip?'لا شيء — تنزلق مماسيًّا':'الاحتكاك السكوني']],
  draw(x,W,H,t,K){x.fillStyle='#9FD39F';x.fillRect(0,0,W,H);const cx=W/2,cy=H/2,R=Math.min(W,H)*0.36;
   x.strokeStyle='#4B5160';x.lineWidth=34;x.beginPath();x.arc(cx,cy,R,0,7);x.stroke();x.strokeStyle='#F5F5F5';x.lineWidth=2;x.setLineDash([12,10]);x.beginPath();x.arc(cx,cy,R,0,7);x.stroke();x.setLineDash([]);
   x.fillStyle=K.ink;x.beginPath();x.arc(cx,cy,4,0,7);x.fill();text(x,'المركز',cx,cy+14,K.ink,11);
   let ang,px,py,vx,vy;const ts=slip&&slipT!=null?slipT:t;ang=-w*ts;px=cx+R*Math.cos(ang);py=cy+R*Math.sin(ang);vx=Math.sin(ang);vy=-Math.cos(ang);
   if(slip&&slipT!=null){const d=(t-slipT)*v*(R/r);px+=vx*d;py+=vy*d;}
   x.save();x.translate(px,py);x.rotate(Math.atan2(vy,vx));x.fillStyle=K.c;x.beginPath();x.roundRect(-18,-10,36,20,5);x.fill();x.fillStyle='rgba(255,255,255,.7)';x.fillRect(4,-7,8,14);x.restore();
   arrow(x,K,px,py,px+vx*60,py+vy*60,K.good,3,'v');
   if(!slip)arrow(x,K,px,py,px+(cx-px)*0.45,py+(cy-py)*0.45,K.bad,3,'F_c');
   if(slip){x.strokeStyle=K.warn;x.setLineDash([5,5]);x.lineWidth=2;const sx=cx+R*Math.cos(-w*slipT),sy=cy+R*Math.sin(-w*slipT);x.beginPath();x.moveTo(sx,sy);x.lineTo(sx+Math.sin(-w*slipT)*600,sy-Math.cos(-w*slipT)*600);x.stroke();x.setLineDash([]);text(x,'تتحرك في خط مستقيم مماسي (القانون الأول لنيوتن)',W/2,22,K.bad,13,'center',true);}
   text(x,'r = '+r+' m',cx+R/2,cy-8,K.ink,12,'center',true);x.strokeStyle=K.ink;x.lineWidth=1;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+R,cy);x.stroke();
  },H:340};};

SCENES.buoy=(sc)=>{const {W:Wt,FB}=sc;
 return{T:sc.T,read:t=>{const f=Math.min(1,Math.max(0,(t-1)/2));return[['نسبة الجزء المغمور',fmt(f*100,0)+'%'],['قوة الطفو',fmt(FB*f,2)+' N'],['قراءة الميزان',fmt(Wt-FB*f,2)+' N']];},
  draw(x,W,H,t,K){x.fillStyle=K.soft;x.fillRect(0,0,W,H);const cx=W*0.4;const f=Math.min(1,Math.max(0,(t-1)/2));const lower=Math.min(1,t/3);
   const bkX=cx-90,bkW=180,bkTop=150,bkBot=H-20;const wl0=bkTop+60;const rise=f*16;
   x.fillStyle=K.water;x.fillRect(bkX,wl0-rise,bkW,bkBot-(wl0-rise));x.strokeStyle=K.ink;x.lineWidth=3;x.beginPath();x.moveTo(bkX,bkTop);x.lineTo(bkX,bkBot);x.lineTo(bkX+bkW,bkBot);x.lineTo(bkX+bkW,bkTop);x.stroke();
   const blkH=60,blkTopStart=wl0-blkH-30;const blkTop=blkTopStart+lower*(blkH+30+10);
   x.fillStyle='#7A8597';x.fillRect(cx-25,blkTop,50,blkH);
   const scY=20;x.fillStyle=K.card;x.strokeStyle=K.ink;x.lineWidth=2;x.beginPath();x.roundRect(cx-30,scY,60,70,8);x.fill();x.stroke();
   const reading=Wt-FB*f;text(x,fmt(reading,2)+' N',cx,scY+50,K.c,15,'center',true);text(x,'ميزان',cx,scY+18,K.muted,11);
   x.strokeStyle=K.ink;x.lineWidth=2;x.beginPath();x.moveTo(cx,scY+70);x.lineTo(cx,blkTop);x.stroke();
   arrow(x,K,cx+40,blkTop+blkH/2,cx+40,blkTop+blkH/2+Wt*7,K.bad,3,'الوزن');if(f>0)arrow(x,K,cx-40,blkTop+blkH,cx-40,blkTop+blkH-FB*f*12,K.good,3,'الطفو');
   text(x,'الوزن الظاهري = الوزن − الطفو',W*0.8,H*0.45,K.ink,13,'center',true);text(x,fmt(Wt,0)+' − '+fmt(FB*f,2)+' = '+fmt(reading,2)+' N',W*0.8,H*0.45+26,K.c,14,'center',true);
  },H:330};};

SCENES.pipe=(sc)=>{const {A1,A2,v1}=sc;const v2=A1*v1/A2;let parts=[];for(let i=0;i<40;i++)parts.push({u:Math.random(),w:Math.random()});
 return{T:6,read:()=>[['v₁',fmt(v1,1)+' m/s'],['v₂ = A₁v₁/A₂',fmt(v2,1)+' m/s'],['Q = A v',fmt(A1*v1,1)+' ×10⁻⁴ m³/s']],
  draw(x,W,H,t,K){x.fillStyle=K.soft;x.fillRect(0,0,W,H);const cy=H*0.55,h1=110,h2=h1*Math.sqrt(A2/A1)*1.2;const xa=40,xb=W*0.42,xc=W*0.58,xd=W-40;
   const hAt=X=>X<xb?h1:X>xc?h2:h1+(h2-h1)*(X-xb)/(xc-xb);
   x.fillStyle=K.water;x.beginPath();x.moveTo(xa,cy-h1/2);x.lineTo(xb,cy-h1/2);x.lineTo(xc,cy-h2/2);x.lineTo(xd,cy-h2/2);x.lineTo(xd,cy+h2/2);x.lineTo(xc,cy+h2/2);x.lineTo(xb,cy+h1/2);x.lineTo(xa,cy+h1/2);x.closePath();x.fill();
   x.strokeStyle=K.ink;x.lineWidth=3;x.stroke();
   const Ltot=xd-xa;parts.forEach(p=>{let X=xa+((p.u*Ltot+t*0)%Ltot);p._x=p._x==null?X:p._x;});
   parts.forEach(p=>{const X=p._x;const sp=(X<xb?v1:X>xc?v2:v1+(v2-v1)*(X-xb)/(xc-xb))*6;p._x=X+sp*(1/60);if(p._x>xd){p._x=xa;}const hh=hAt(p._x);x.fillStyle='#fff';x.beginPath();x.arc(p._x,cy+(p.w-0.5)*hh*0.8,3,0,7);x.fill();});
   text(x,'A₁ = '+A1+' cm²',(xa+xb)/2,cy-h1/2-14,K.ink,13,'center',true);text(x,'v₁ = '+v1+' m/s',(xa+xb)/2,cy+h1/2+18,K.c,13,'center',true);
   text(x,'A₂ = '+A2+' cm²',(xc+xd)/2,cy-h2/2-14,K.ink,13,'center',true);text(x,'v₂ = '+fmt(v2,1)+' m/s',(xc+xd)/2,cy+h2/2+18,K.bad,13,'center',true);
   [[(xa+xb)/2,h1,70],[(xc+xd)/2,h2,30]].forEach(([X,hh,lv])=>{x.strokeStyle=K.muted;x.lineWidth=6;x.beginPath();x.moveTo(X,cy-hh/2);x.lineTo(X,cy-hh/2-90);x.stroke();x.strokeStyle=K.water;x.beginPath();x.moveTo(X,cy-hh/2);x.lineTo(X,cy-hh/2-lv);x.stroke();});
   text(x,'الضغط أكبر حيث السرعة أقل',W/2,22,K.ink,13,'center',true);
  },H:320,continuous:true};};

SCENES.wave=(sc)=>{let f=sc.f,lam=sc.lam;
 return{T:2,controls:[{id:'f',label:'التردد ƒ',min:1,max:8,step:0.5,val:sc.f,unit:' Hz',set:v=>f=v},{id:'lam',label:'الطول الموجي λ',min:0.2,max:1,step:0.05,val:sc.lam,unit:' m',set:v=>lam=v}],
  read:()=>[['v = ƒ λ',fmt(f*lam,2)+' m/s'],['T = 1/ƒ',fmt(1/f,3)+' s'],['عدد الموجات على الشاشة',fmt(2/lam,1)]],
  draw(x,W,H,t,K){x.fillStyle=K.soft;x.fillRect(0,0,W,H);const x0=40,x1=W-30,cy=H*0.5,A=50;const metres=2;const sx=m=>x0+m/metres*(x1-x0);const ts=t*0.25;
   x.strokeStyle=K.muted;x.setLineDash([4,4]);x.beginPath();x.moveTo(x0,cy);x.lineTo(x1,cy);x.stroke();x.setLineDash([]);
   const k=2*Math.PI/lam,w=2*Math.PI*f;const y=m=>A*Math.sin(k*m-w*ts);
   x.strokeStyle=K.c;x.lineWidth=3;x.beginPath();for(let i=0;i<=400;i++){const m=metres*i/400;const X=sx(m),Y=cy-y(m);i?x.lineTo(X,Y):x.moveTo(X,Y);}x.stroke();
   x.fillStyle=K.ink;x.fillRect(x0-14,cy-y(0)-14,10,28);
   const mp=0.5;x.fillStyle=K.bad;x.beginPath();x.arc(sx(mp),cy-y(mp),8,0,7);x.fill();
   const crest=((w*ts+Math.PI/2)/k)%lam;for(let c=crest;c<metres;c+=lam){x.fillStyle=K.good;x.beginPath();x.arc(sx(c),cy-A,6,0,7);x.fill();break;}
   x.strokeStyle=K.warn;x.lineWidth=2;const c0=((w*ts+Math.PI/2)/k)%lam+lam;x.beginPath();x.moveTo(sx(c0),cy-A-16);x.lineTo(sx(c0+lam),cy-A-16);x.stroke();text(x,'λ = '+lam+' m',sx(c0+lam/2),cy-A-28,K.warn,12,'center',true);
   for(let m=0;m<=metres;m+=0.5)text(x,m+' m',sx(m),H-14,K.muted,10);
   text(x,'الزمن مُبطّأ ×4 لتتمكن من المتابعة',W-10,16,K.muted,11,'end');
  },H:300,continuous:true};};

SCENES.river=(sc)=>{const {vb,vr,w}=sc;const T=w/vb;
 return{T,read:t=>{const tt=Math.min(t,T);return[['المسافة عبر النهر',fmt(vb*tt,1)+' m'],['الانجراف مع التيار',fmt(vr*tt,1)+' m'],['|v المحصلة|',fmt(Math.hypot(vb,vr),2)+' m/s']];},
  draw(x,W,H,t,K){const tt=Math.min(t,T);const bank=40;x.fillStyle='#9FD39F';x.fillRect(0,0,W,H);x.fillStyle=K.water;x.fillRect(0,bank,W,H-2*bank);
   for(let i=0;i<14;i++){const X=((i*90+t*vr*14)%(W+60))-30,Y=bank+20+((i*37)%(H-2*bank-40));arrow(x,K,X,Y,X+24,Y,'rgba(255,255,255,.7)',2);}
   const sy=(H-2*bank)/w;const x0=60,y0=H-bank;const sx=sy;const bx=x0+vr*tt*sx,by=y0-vb*tt*sy;
   x.strokeStyle=K.warn;x.setLineDash([5,5]);x.lineWidth=2;x.beginPath();x.moveTo(x0,y0);x.lineTo(x0+vr*T*sx,y0-w*sy);x.stroke();x.setLineDash([]);
   x.save();x.translate(bx,by);x.fillStyle=K.bad;x.beginPath();x.moveTo(0,-18);x.lineTo(10,8);x.lineTo(-10,8);x.closePath();x.fill();x.restore();
   arrow(x,K,bx,by,bx,by-vb*14,K.c,3,'v القارب');arrow(x,K,bx,by,bx+vr*14,by,K.good,3,'v التيار');arrow(x,K,bx,by,bx+vr*14,by-vb*14,K.warn,3,'المحصلة');
   text(x,'عرض النهر '+w+' m',W-12,H/2,K.ink,12,'end',true);text(x,'t = '+fmt(tt,2)+' s',W-10,16,K.ink,14,'end',true);
  },H:330};};

/* ------------------------------------------------------------------
   المحرك: يركّب المسألة في عنصر
------------------------------------------------------------------ */
const css=`.prob{display:flex;flex-direction:column;gap:12px}
.prob .story{line-height:2}
.prob .given{display:flex;flex-wrap:wrap;gap:6px}.prob .given span{background:var(--soft);border-radius:8px;padding:3px 10px;font-size:.88rem;direction:ltr}
.prob canvas{width:100%;display:block;border-radius:12px;border:1px solid var(--line);background:var(--card)}
.prob .pctrl{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.prob .pctrl input[type=range]{flex:1;min-width:160px}
.prob .pread{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}
.prob .pread div{background:var(--soft);border-radius:10px;padding:8px 10px;font-size:.85rem}.prob .pread b{display:block;font-size:1.05rem;direction:ltr;text-align:start}
.prob .pask{display:flex;flex-direction:column;gap:8px}
.prob .pask .row label{flex:1;min-width:180px;font-size:.9rem}
.prob .pask input{width:120px;direction:ltr}
.prob .ok{color:#2E9D57;font-weight:700}.prob .no{color:#D03B3B;font-weight:700}
.prob .psl label{display:flex;flex-direction:column;gap:2px;font-size:.85rem;flex:1;min-width:180px}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

function mount(host,p){
 const sc=SCENES[p.scene.type](p.scene);let t=0,playing=false,last=0,raf=0,speed=1;
 host.innerHTML=`<div class="prob">
  <div class="card stack" style="gap:8px"><div class="story">${p.story}</div><div class="given">${p.given.map(g=>`<span>${g[0]} = ${g[1]}</span>`).join('')}</div></div>
  <canvas></canvas>
  <div class="pctrl"><button class="btn pri" data-a="play">▶ تشغيل</button><button class="btn" data-a="reset">↺ إعادة</button>
   <select class="inp" data-a="speed" style="width:auto"><option value="0.5">×0.5</option><option value="1" selected>×1</option><option value="2">×2</option></select>
   <input type="range" data-a="t" min="0" max="1000" value="0" aria-label="الزمن">
   ${(sc.buttons||[]).map((b,i)=>`<button class="btn" data-b="${i}">${b.label}</button>`).join('')}</div>
  ${(sc.controls||[]).length?`<div class="pctrl psl">${sc.controls.map(c=>`<label>${c.label}: <b data-v="${c.id}">${c.val}${c.unit}</b><input type="range" data-c="${c.id}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.val}"></label>`).join('')}<span class="small muted" style="flex-basis:100%">غيّر القيم لتستكشف، ثم أعد القيم الأصلية لتتحقق من إجابة المسألة.</span></div>`:''}
  <div class="pread"></div>
  <div class="card pask"><b>احسب ثم تحقق من إجابتك:</b>${p.ask.map((a,i)=>`<div class="row"><label>${a[0]}${a[1]?` (${a[1]})`:''}</label><input class="inp" data-q="${i}" inputmode="decimal" placeholder="إجابتك"><span data-r="${i}"></span></div>`).join('')}
   <div class="row"><button class="btn pri" data-a="check">تحقق</button><span class="small muted">تُقبل الإجابة إذا كانت قريبة (±٢٪) بسبب التقريب.</span></div>
   <details><summary>اعرض الحل خطوة بخطوة</summary><div class="a" style="margin-top:8px">${p.sol}</div></details></div></div>`;
 const cv=host.querySelector('canvas');cv.setAttribute('dir','ltr');const x=cv.getContext('2d');if('direction' in x)x.direction='ltr';const q=s=>host.querySelector(s);
 const H=sc.H||320;
 const size=()=>{const w=cv.clientWidth||600,dpr=window.devicePixelRatio||1;cv.width=w*dpr;cv.height=H*dpr;cv.style.height=H+'px';x.setTransform(dpr,0,0,dpr,0,0);};
 const T=()=>sc.T;
 const render=()=>{if(!host.isConnected){cancelAnimationFrame(raf);return;}const K=colors(host);const w=cv.clientWidth||600;x.clearRect(0,0,w,H);sc.draw(x,w,H,t,K);
  q('.pread').innerHTML=sc.read(t).map(r=>`<div>${r[0]}<b>${r[1]}</b></div>`).join('');q('[data-a="t"]').value=Math.round(t/T()*1000);};
 const loop=now=>{if(!host.isConnected)return;const dt=Math.min(0.05,(now-last)/1000);last=now;if(playing){t+=dt*speed;if(t>=T()&&!sc.continuous){t=T();playing=false;q('[data-a="play"]').textContent='▶ تشغيل';}if(sc.continuous&&t>T()*50)t=0;}render();raf=requestAnimationFrame(loop);};
 q('[data-a="play"]').onclick=e=>{if(!playing&&t>=T()&&!sc.continuous)t=0;playing=!playing;e.currentTarget.textContent=playing?'⏸ إيقاف':'▶ تشغيل';last=performance.now();};
 q('[data-a="reset"]').onclick=()=>{t=0;playing=false;q('[data-a="play"]').textContent='▶ تشغيل';};
 q('[data-a="speed"]').onchange=e=>speed=+e.target.value;
 q('[data-a="t"]').oninput=e=>{playing=false;q('[data-a="play"]').textContent='▶ تشغيل';t=+e.target.value/1000*T();};
 host.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>sc.buttons[+b.dataset.b].on(t));
 host.querySelectorAll('[data-c]').forEach(inp=>inp.oninput=()=>{const c=sc.controls.find(c=>c.id===inp.dataset.c);c.set(+inp.value);q(`[data-v="${c.id}"]`).textContent=inp.value+c.unit;if(t>T())t=T();});
 q('[data-a="check"]').onclick=()=>{p.ask.forEach((a,i)=>{const raw=(q(`[data-q="${i}"]`).value||'').replace(/[٠-٩]/g,d=>AR.indexOf(d)).replace(',', '.').trim();const r=q(`[data-r="${i}"]`);if(!raw){r.className='';r.textContent='';return;}const v=parseFloat(raw);const ok=isFinite(v)&&Math.abs(v-a[2])<=Math.max(Math.abs(a[2])*0.02,0.011);r.className=ok?'ok':'no';r.textContent=ok?'✓ صحيح':'✗ حاول مرة أخرى';});};
 size();window.addEventListener('resize',()=>{if(host.isConnected)size();});last=performance.now();raf=requestAnimationFrame(loop);
}

/* ------------------------------------------------------------------
   الربط بالدروس
------------------------------------------------------------------ */
LIST.forEach(p=>{PR[p.id]=p;});
window.PROB={list:LIST,get:id=>PR[id],mount,
 forLesson:(sid,lid)=>LIST.filter(p=>p.sid===sid&&p.lesson===lid)};
(window.SUBJECTS||[]).forEach(s=>s.units.forEach(u=>u.lessons.forEach(l=>{const ps=LIST.filter(p=>p.sid===s.id&&p.lesson===l.id);if(ps.length)l.prob=ps.map(p=>p.id);})));
})();
