/* Turkish word analyzer for the review app: root + suffixes + why, limited to lessons 1-12 grammar. */
(function(G){
const VOW='aeıioöuü', BACK='aıou', HARD='fstkçşhp';
const low=s=>s.replace(/I/g,'ı').replace(/İ/g,'i').toLowerCase();
const isV=c=>VOW.includes(c);
const lastV=s=>{for(let i=s.length-1;i>=0;i--)if(isV(s[i]))return s[i];return 'e'};
const h2=s=>BACK.includes(lastV(s))?'a':'e';
const h4=s=>({a:'ı',ı:'ı',e:'i',i:'i',o:'u',u:'u',ö:'ü',ü:'ü'})[lastV(s)];
const endsV=s=>isV(s[s.length-1]);
const endsH=s=>HARD.includes(s[s.length-1]);
const W2=s=>`آخر حركة قبلها ${lastV(s)}، و${BACK.includes(lastV(s))?' الحروف a و ı و o و u بياخدوا a':' الحروف e و i و ö و ü بياخدوا e'}`;
const W4=s=>{const v=lastV(s);return `آخر حركة قبلها ${v}، و${'aı'.includes(v)?' a و ı بياخدوا ı':'ei'.includes(v)?' e و i بياخدوا i':'ou'.includes(v)?' o و u بياخدوا u':' ö و ü بياخدوا ü'}`};
const NUM={0:'sıfır',1:'bir',2:'iki',3:'üç',4:'dört',5:'beş',6:'altı',7:'yedi',8:'sekiz',9:'dokuz',10:'on',11:'on bir',12:'on iki'};

/* ---------- transliteration to Arabic letters ---------- */
const CONS={b:'ب',c:'دْج',ç:'تْش',d:'د',f:'ف',g:'ج',h:'ه',j:'ج',k:'ك',l:'ل',m:'م',n:'ن',p:'ب',r:'ر',s:'س',ş:'ش',t:'ت',v:'ڤ',y:'ي',z:'ز'};
const MID={a:'َا',e:'َ',ı:'ِ',i:'ِي',o:'ُو',ö:'ُو',u:'ُو',ü:'ُو'};
const INI={a:'أَ',e:'إِ',ı:'إِ',i:'إِي',o:'أُو',ö:'أُو',u:'أُو',ü:'أُو'};
function translitWord(w){w=low(w).replace(/[^a-zçğıöşü0-9]/g,'').replace(/ğ/g,'');let o='';
 for(let i=0;i<w.length;i++){const c=w[i],n=w[i+1];
  if(/[0-9]/.test(c)){o+=c;continue}
  if(isV(c)){const prevV=i>0&&isV(w[i-1]);if(i===0)o+=INI[c];else if(prevV)o+=(c==='i'||c==='ı'?'ئِي':INI[c]);else o+=(i===w.length-1&&c==='e')?'َه':((c==='i'||c==='ı')&&n==='y')?'ِ':MID[c];continue}
  const m=CONS[c]||c;o+=m;if(n&&!isV(n)&&!/[0-9]/.test(n))o+='ْ'}
 return o}
const translit=s=>s.split(/\s+/).map(translitWord).join(' ');

/* ---------- lexicon ---------- */
const LEX={}, VERB={}, NAMES=new Set('ahmet mustafa merve ali hamza nebil leyla murat mahmut nesrin faruk tarık nihat gülay selin emre zeynep hakan ayşe mehmet fatma kemal elif can talha ebru betül burcu yusuf leyla istanbul ankara paris mısır türkiye kahire izmir'.split(' '));
const first=a=>String(a).split(' / ')[0].replace(/\s*\(.*?\)\s*/g,' ').trim();
function addLex(tr,ar,pr,l,note){const k=low(tr);if(!LEX[k])LEX[k]={tr,ar,pr,l,note}}
const EXTRA=[['merhaba','أهلًا / مرحبًا'],['teşekkürler','شكرًا'],['teşekkür','شكر'],['ederim','أعمل (في: teşekkür ederim = شكرًا / rica ederim = العفو)'],['rica','رجاء'],['tamam','تمام / ماشي'],['lira','ليرة'],['iki','اتنين'],['üç','تلاتة'],['dört','أربعة'],['beş','خمسة'],['altı','ستة'],['yedi','سبعة'],['sekiz','تمانية'],['dokuz','تسعة'],['on','عشرة'],['yirmi','عشرين'],['otuz','تلاتين'],['kırk','أربعين'],['elli','خمسين'],['ad','اسم'],['kardeş','أخ / أخت'],['de','كمان / برضه (لما تيجي كلمة لوحدها)'],['da','كمان / برضه (لما تيجي كلمة لوحدها)'],['ile','مع'],['vakit','وقت'],['zaman','وقت'],['ve','و'],['kadar','لحد / قد'],['sohbet','دردشة'],['numara','رقم'],['kaçıncı','رقم كام (الترتيب)'],['renk','لون']];
function init(D){
 for(const w of D.words){const t=w.tr.trim();if(!/\s/.test(t))addLex(t,w.ar,w.pr,w.l);
  else{const parts=t.split(/\s+/);parts.forEach(p=>addLex(p.replace(/[.?!,]/g,''),w.ar,'',w.l,`جزء من «${t}» = ${w.ar}`))}}
 for(const [t,a] of EXTRA)addLex(t,a,'',0,'عبارة جديدة مش من الدروس');
 for(const v of D.verbs){const toks=v.imp.split(/\s+/);const imp=low(toks[toks.length-1]);
  const pres=low(v.c.o[0].split(/\s+/).pop()).replace(/yor$/,'');
  const inf=low(v.inf.split(/\s+/).pop());
  if(!VERB[imp])VERB[imp]={v,imp,pres,inf,compound:toks.length>1?v.imp:''};}
 if(VERB.et&&VERB.et.compound){const G=['أنا بعمل','أنت بتعمل','هو بيعمل','إحنا بنعمل','أنتم بتعملوا','هم بيعملوا'];const c={};PKEY.forEach((k,i)=>c[k]=['','',G[i]+' (مع الكلمة اللي قبلها)']);
  VERB.et={...VERB.et,compound:'',v:{...VERB.et.v,imp:'et',inf:'etmek',ar:'اعمل (بتيجي بعد اسم عربي أو إنجليزي: ziyaret et = زور)',c}}}
}

/* ---------- noun suffix slots ---------- */
const P='poss3';
function slot(i,s,st){ // returns options [{surf,tag,m,why}]
 const o=[];
 if(i===0){o.push({surf:'l'+h4(s),tag:'li',m:'منسوب لـ (من بلد أو مكان)',why:'lı / li / lu / lü: '+W4(s)})}
 if(i===1){o.push({surf:'l'+h2(s)+'r',tag:'pl',m:'جمع',why:'lar / ler: '+W2(s)})}
 if(i===2){const v=endsV(s);
  o.push({surf:(v?'':h4(s))+'m',tag:'p1',m:'بتاعي',why:v?'الكلمة آخرها حرف متحرك فبنزود m بس':'الكلمة آخرها ساكن فبنحط '+h4(s)+' قبل m ('+W4(s)+')'});
  o.push({surf:(v?'':h4(s))+'n',tag:'p2',m:'بتاعك',why:v?'الكلمة آخرها حرف متحرك فبنزود n بس':'الكلمة آخرها ساكن فبنحط '+h4(s)+' قبل n ('+W4(s)+')'});
  o.push({surf:(v?'s':'')+h4(s),tag:P,m:'بتاعه / بتاعها',why:v?'الكلمة آخرها حرف متحرك فبنحط s قبل '+h4(s)+' ('+W4(s)+')':'الكلمة آخرها ساكن فبنحط '+h4(s)+' بس ('+W4(s)+')'});
  o.push({surf:(v?'':h4(s))+'m'+h4(s)+'z',tag:'p4',m:'بتاعنا',why:(v?'الكلمة آخرها حرف متحرك فبنزود m'+h4(s)+'z على طول':'الكلمة آخرها ساكن فبنحط '+h4(s)+' قبل m'+h4(s)+'z')+' ('+W4(s)+')'});
  o.push({surf:(v?'':h4(s))+'n'+h4(s)+'z',tag:'p5',m:'بتاعكم',why:(v?'الكلمة آخرها حرف متحرك فبنزود n'+h4(s)+'z على طول (من غير s)':'الكلمة آخرها ساكن فبنحط '+h4(s)+' قبل n'+h4(s)+'z')+' ('+W4(s)+')'});}
 if(i===3){const n=st.poss3?'n':'';const v=endsV(s),hd=endsH(s)&&!n;
  const loc=n+(hd?'t':'d')+h2(s);
  const why2=(n?'بعد لاحقة "بتاعه" بنحط n الأول. ':'')+(hd?'الكلمة آخرها '+s.slice(-1)+' (واحد من الحروف القاسية f و s و t و k و ç و ş و h و p) فالـ d بتبقى t. ':'')+W2(s);
  o.push({surf:loc,tag:'loc',m:'في / عند / على',why:why2});
  o.push({surf:loc+'n',tag:'abl',m:'من',why:why2});
  o.push({surf:(n||(v?'y':''))+h2(s),tag:'dat',m:'إلى / لـ',why:(n?'بعد لاحقة "بتاعه" بنحط n. ':v?'الكلمة آخرها حرف متحرك فبنحط y بين الحرفين. ':'')+W2(s)});
  o.push({surf:(n||(v?'y':''))+h4(s),tag:'acc',m:'علامة المفعول به المعرَّف (الـ)',why:'الفعل اللي بعدها واقع على حاجة معروفة. '+(n?'بعد لاحقة "بتاعه" بنحط n. ':v?'الكلمة آخرها حرف متحرك فبنحط y. ':'')+W4(s)});
  o.push({surf:(n||(v?'n':''))+h4(s)+'n',tag:'gen',m:'بتاع (المضاف إليه)',why:(n?'بعد لاحقة "بتاعه" بنحط n. ':v?'الكلمة آخرها حرف متحرك فبنحط n قبل '+h4(s)+'n. ':'الكلمة آخرها ساكن فبنحط '+h4(s)+'n بس. ')+'ın / in / un / ün: '+W4(s)});
  o.push({surf:(v?'y':'')+'l'+h2(s),tag:'with',m:'مع',why:(v?'الكلمة آخرها حرف متحرك فبنحط y قبل la/le. ':'')+W2(s)});}
 if(i===4&&!st.nocop){const v=endsV(s);
  o.push({surf:(v?'y':'')+h4(s)+'m',tag:'c1',m:'أنا',why:(v?'الكلمة آخرها حرف متحرك فبنحط y. ':'')+'ım / im / um / üm: '+W4(s)});
  o.push({surf:'s'+h4(s)+'n',tag:'c2',m:'أنت',why:'sın / sin / sun / sün: '+W4(s)});
  o.push({surf:(v?'y':'')+h4(s)+'z',tag:'c4',m:'إحنا',why:(v?'الكلمة آخرها حرف متحرك فبنحط y. ':'')+'ız / iz / uz / üz: '+W4(s)});
  o.push({surf:'s'+h4(s)+'n'+h4(s)+'z',tag:'c5',m:'أنتم',why:'sınız / siniz / sunuz / sünüz: '+W4(s)});}
 return o}
function dfs(s,rest,i,st,parts,out){
 if(!rest){out.push(parts.slice());return}
 for(let k=i;k<5;k++){for(const op of slot(k,s,st)){if(op.surf&&rest.startsWith(op.surf)){
  if(st.mut&&!isV(op.surf[0]))continue;
  const ns={poss3:op.tag===P,nocop:['abl','dat','acc','with','gen','p1','p2','p4','p5',P].includes(op.tag),mut:false};
  parts.push(op);dfs(s+op.surf,rest.slice(op.surf.length),k+1,ns,parts,out);parts.pop()}}}}
const MUT={p:'b',ç:'c',t:'d',k:'ğ'};
function rootsFor(w){const r=[];
 for(const k in LEX){if(w.startsWith(k))r.push({stem:k,lex:LEX[k],mut:false});
  const last=k[k.length-1];if(MUT[last]&&k.length>2){const m=k.slice(0,-1)+(k.endsWith('nk')?'g':MUT[last]);if(m!==k&&w.startsWith(m))r.push({stem:m,lex:LEX[k],mut:true,orig:k})}}
 if(w.startsWith('vakt'))r.push({stem:'vakt',lex:LEX['vakit']||{tr:'vakit',ar:'وقت'},mut:true,orig:'vakit',drop:true});
 if(w.startsWith('ism'))r.push({stem:'ism',lex:{tr:'isim',ar:'اسم'},mut:true,orig:'isim',drop:true});
 return r}
function parseNoun(w,lexOverride){let best=null;
 for(const r of (lexOverride||rootsFor(w))){const out=[];dfs(r.stem,w.slice(r.stem.length),0,{mut:r.mut},[],out);
  for(const p of out){const sc=r.stem.length*10-p.length+(p.length===1&&p[0].tag==='acc'?0.5:0)+(p.some(x=>(x.tag==='p4'||x.tag==='p5'))?-0.2:0)+(p.length&&p[p.length-1].tag==='gen'&&LEX[w]&&/^بتاع/.test(LEX[w].ar)?0.6:0)+(p.length&&['p1','p2','p4','p5',P].includes(p[0].tag)&&r.stem.length>2&&VOW.includes(r.stem.slice(-1))&&LEX[r.stem.slice(0,-1)]?-15:0);if(!best||sc>best.sc)best={sc,root:r,parts:p}}}
 return best}

/* ---------- special forms ---------- */
const DEM={o:'هو / هي / ده',bu:'ده / دي',şu:'ده / دي (اللي هناك)'};
const PRO={ben:'أنا',sen:'أنت',biz:'إحنا',siz:'أنتم',onlar:'هم',bunlar:'دول',şunlar:'دول',kim:'مين',ne:'إيه'};
const CASEM={da:['في / عند','loc'],de:['في / عند','loc'],dan:['من','abl'],den:['من','abl'],a:['إلى / لـ','dat'],e:['إلى / لـ','dat'],u:['المفعول المعرَّف','acc'],ı:['المفعول المعرَّف','acc'],i:['المفعول المعرَّف','acc'],un:['بتاع (الملكية)','gen'],ın:['بتاع (الملكية)','gen'],la:['مع','with'],le:['مع','with'],nla:['مع','with']};
function special(w){
 const R=(root,ar,parts,why,mean)=>({root:{tr:root,ar},parts,why,mean});
 const vk=w.match(/^vakt(im|in|i)$/);
 if(vk){const m={im:'بتاعي',in:'بتاعك',i:'بتاعه'}[vk[1]];return R('vakit','وقت',[{surf:vk[1],tag:'poss',m}],['vakit: الـ i اللي في النص بتقع لما ييجي بعدها حرف متحرك ← vakt','كلمة أصلها عربي (وقت)، فبتاخد im/in/i مش ım'],'وقت'+{im:'ي',in:'ك',i:'ه'}[vk[1]])}
 if(w==='bana'||w==='sana')return R(w==='bana'?'ben':'sen',PRO[w==='bana'?'ben':'sen'],[{surf:'a',tag:'dat',m:'إلى / لـ'}],[`شاذة: ${w==='bana'?'ben + a بقت bana مش bene':'sen + a بقت sana مش sene'}`],w==='bana'?'ليّ / إليّ':'ليك / إليك');
 if(w==='benim'||w==='senin'||w==='bizim'||w==='sizin')return R(w.slice(0,3),PRO[w.slice(0,3)],[{surf:w.slice(3),tag:'gen',m:'بتاع'}],['ضمير الملكية: '+w+' = بتاع'+{benim:'ي',senin:'ك',bizim:'نا',sizin:'كم'}[w]],'بتاع'+{benim:'ي',senin:'ك',bizim:'نا',sizin:'كم'}[w]);
 if(/^(benim|senin|onun|bizim|sizin)l[ae]$/.test(w)){const b=w.slice(0,-2);return R(b,'بتاع',[{surf:w.slice(-2),tag:'with',m:'مع'}],[`مع الضماير بنقول ${b} + ${w.slice(-2)}: ${w} = مع${{benim:'ايا',senin:'اك',onun:'اه',bizim:'انا',sizin:'اكم'}[b]}`],'مع'+{benim:'ايا',senin:'اك',onun:'اه',bizim:'انا',sizin:'اكم'}[b])}
 const m=w.match(/^(o|bu|şu)n(da|dan|a|u|un|la)$/);
 if(m){const c=CASEM[m[2]];return R(m[1],DEM[m[1]],[{surf:'n',tag:'buf',m:'حرف ربط'},{surf:m[2],tag:c[1],m:c[0]}],[`${m[1]} بتاخد n قبل أي لاحقة (${m[1]}n${m[2]} مش ${m[1]}${m[2]})`],null)}
 const m2=w.match(/^(ben|sen|biz|siz|onlar|bunlar|şunlar|kim)(de|da|den|dan|e|a|i|ı|le|la)$/);
 if(m2&&!(m2[1]==='ben'&&m2[2]==='e')&&!(m2[1]==='sen'&&m2[2]==='e')){const c=CASEM[m2[2]];return R(m2[1],PRO[m2[1]],[{surf:m2[2],tag:c[1],m:c[0]}],[(c[1]==='loc'?'مع الضماير والأشخاص da/de معناها "عند". ':'')+W2(m2[1])],null)}
 const m3=w.match(/^(bura|şura|ora|nere)(da|de|dan|den|ya|ye|li)$/);
 if(m3){const b={bura:'هنا',şura:'هناك',ora:'هناك',nere:'فين'}[m3[1]];const c={da:['في','loc'],de:['في','loc'],dan:['من','abl'],den:['من','abl'],ya:['إلى','dat'],ye:['إلى','dat'],li:['من أنهي بلد','li']}[m3[2]];
  return R(m3[1],b,[{surf:m3[2],tag:c[1],m:c[0]}],[/^y/.test(m3[2])?'الكلمة آخرها حرف متحرك فبنحط y قبلها. '+W2(m3[1]):W2(m3[1])],null)}
 const q=w.match(/^m([ıiuü])(y[ıiuü]m|s[ıiuü]n|y[ıiuü]z|s[ıiuü]n[ıiuü]z)?$/);
 if(q){const sfx=q[2]||'';const pm=sfx.length>4?['c5','أنتم']:sfx.endsWith('m')?['c1','أنا']:sfx.endsWith('n')?['c2','أنت']:['c4','إحنا'];const ps=sfx?[{surf:sfx,tag:pm[0],m:pm[1]}]:[];
  return {particle:'q',root:{tr:'m'+q[1],ar:'هل (أداة سؤال)'},parts:ps,why:['أداة السؤال بتيجي بعد الكلمة اللي بنسأل عنها، وحرفها بيتبع آخر حركة في الكلمة اللي قبلها: a ı ← mı، e i ← mi، o u ← mu، ö ü ← mü'].concat(ps.length?['ولو السؤال لـ'+ps[0].m+' بنزود لاحقة الضمير على أداة السؤال']:[]),mean:'هل'+(ps.length?' '+ps[0].m:'')}}
 const d=w.match(/^değil(im|sin|iz|siniz)?$/);
 if(d){const pm={im:'أنا',sin:'أنت',iz:'إحنا',siniz:'أنتم'}[d[1]];return R('değil','ليس / مش',d[1]?[{surf:d[1],tag:'c',m:pm}]:[],['النفي değil بيجي في آخر الجملة'+(d[1]?'، ولاحقة الضمير بتلزق فيه هو مش في الصفة اللي قبله':'')],(pm?pm+' ':'')+'مش')}
 return null}

/* ---------- verbs ---------- */
const PERS=[['um','أنا'],['sun','أنت'],['','هو / هي'],['uz','إحنا'],['sunuz','أنتم'],['lar','هم']];
const PKEY=['ben','sen','o','biz','siz','onlar'];
function negAr(a){return a.replace(/^(أنا|أنت|هو \/ هي|هو|هي|إحنا|نحن|أنتم|هم)\s+/,'$1 مش ')}
function parseVerb(w){
 for(const k in VERB){const V=VERB[k];
  if(w===k)return {verb:V,form:'imp',root:{tr:V.imp,ar:V.v.ar},parts:[],why:['ده الأمر (أصل الفعل): لما تقول '+V.imp+' لوحدها يبقى بتأمر حد (أنت)'],mean:V.v.ar+' (أمر)'};
  if(w===V.inf){const suf=w.slice(V.imp.length);return {verb:V,form:'inf',root:{tr:V.imp,ar:V.v.ar},parts:[{surf:suf,tag:'inf',m:'المصدر (إنك تعمل كذا)'}],why:[suf+': '+W2(V.imp)+'. بنستعمله مع istiyorum: '+V.inf+' istiyorum = عايز أ'+first(V.v.ar)],mean:'إنك '+first(V.v.ar)}}
  for(let i=0;i<6;i++){const p=PERS[i];
   if(w===V.pres+'yor'+p[0]){const link=V.pres.slice(V.imp.length);const parts=[];const why=[];
    if(V.pres.length>V.imp.length&&V.pres.startsWith(V.imp)){parts.push({surf:link,tag:'lnk',m:'حرف ربط'});why.push('الفعل آخره ساكن فبنزود '+link+' قبل yor ('+W4(V.imp)+')')}
    else if(V.pres!==V.imp){if(k==='git'||k==='et')why.push(k+': الـ t بتبقى d قبل حرف متحرك ← '+V.pres+'iyor');else if(k==='ye'||k==='de')why.push(k+' بتبقى '+V.pres+' قبل yor (شاذة)');else why.push('آخر الفعل ('+V.imp.slice(-1)+') بيقع ويبقى '+V.pres.slice(-1)+' قبل yor')}
    parts.push({surf:'yor',tag:'yor',m:'بيعمل دلوقتي (المضارع)'});
    if(p[0]){parts.push({surf:p[0],tag:'pers',m:p[1]});why.push('بعد yor لاحقة الضمير دايمًا بالـ u ('+p[0]+') علشان آخر حركة o')}else why.push('من غير لاحقة يبقى هو / هي');
    return {verb:V,form:'pres',p:PKEY[i],root:{tr:V.imp,ar:V.v.ar},parts,why,mean:V.v.c[PKEY[i]][2]}}
   const neg=V.imp+'m'+h4(V.imp)+'yor'+p[0];
   if(w===neg){const parts=[{surf:'m'+h4(V.imp),tag:'neg',m:'نفي (مش)'},{surf:'yor',tag:'yor',m:'المضارع'}];if(p[0])parts.push({surf:p[0],tag:'pers',m:p[1]});
    return {verb:V,form:'neg',p:PKEY[i],root:{tr:V.imp,ar:V.v.ar},parts,why:['النفي في الفعل بـ m مش değil، وبعدها '+h4(V.imp)+' ('+W4(V.imp)+')'].concat(p[0]?['بعد yor لاحقة الضمير دايمًا بالـ u']:[]),mean:negAr(V.v.c[PKEY[i]][2])}}}}
 return null}

/* ---------- main ---------- */
function meanNoun(root,parts){let b=root.ar==='اسم علم'?root.tr:first(root.ar);const tags=parts.map(p=>p.tag);
 if(tags.includes('pl'))b+=' (جمع)';
 const pos={p1:' بتاعي',p2:' بتاعك',[P]:' بتاعه',p4:' بتاعنا',p5:' بتاعكم'};for(const t in pos)if(tags.includes(t))b+=pos[t];
 if(tags.includes('li'))b='من '+b;
 if(tags.includes('loc'))b='في '+b;if(tags.includes('abl'))b='من '+b;if(tags.includes('dat'))b='إلى '+b;if(tags.includes('with'))b='مع '+b;if(tags.includes('acc'))b=b+' (المعرَّف)';if(tags.includes('gen'))b='بتاع '+b;
 const c={c1:'أنا ',c2:'أنت ',c4:'إحنا ',c5:'أنتم '};for(const t in c)if(tags.includes(t))b=c[t]+b;
 return b}
function analyze(raw){
 const clean=raw.replace(/[.?!,;:"“”()]/g,'').trim();if(!clean)return null;
 let w=low(clean);
 const res={word:clean,pr:'',lex:null,root:null,parts:[],why:[],mean:''};
 const exact=LEX[w.replace(/'/g,'')];
 if(exact){res.lex=exact;res.pr=exact.pr||''}
 // apostrophe: proper noun or number
 if(w.includes("'")){const [a,b]=w.split("'");let base=a;let harm=a;if(/^\d+$/.test(a)){harm=NUM[a]||a;}
  const out=[];dfs(harm,b,0,{},[],out);const p=out.sort((x,y)=>x.length-y.length)[0];
  if(p){res.root={tr:clean.split("'")[0],ar:LEX[a]?LEX[a].ar:(/^\d+$/.test(a)?'الرقم '+a+' ('+harm+')':'اسم علم')};res.parts=p;res.why=p.map(x=>'اللاحقة '+x.surf+': '+x.why.replace(/^[a-zçğıöşü\/ ]+: /,'')).concat(['أسماء الأعلام والأرقام بنفصل اللاحقة عنها بعلامة \'']);res.mean=meanNoun(res.root,p);}
  res.pr=res.pr||translit(clean);return res}
 const sp=special(w);
 if(sp){Object.assign(res,{root:sp.root,parts:sp.parts,why:sp.why,mean:sp.mean||(exact&&exact.ar)||meanNoun(sp.root,sp.parts),particle:sp.particle});res.pr=res.pr||translit(clean);return res}
 const vb=parseVerb(w);
 if(vb){Object.assign(res,{root:vb.root,parts:vb.parts,why:vb.why,mean:vb.mean,verb:vb.verb.v,p:vb.p,form:vb.form});res.pr=res.pr||translit(clean);return res}
 const nb=parseNoun(w,rootsFor(w).filter(r=>r.stem!==w));
 if(nb&&nb.parts.length){const r=nb.root;res.root={tr:r.orig?LEX[r.orig]?.tr||r.orig:r.lex.tr,ar:r.lex.ar};res.parts=nb.parts;
  res.why=nb.parts.map(x=>'اللاحقة '+x.surf+': '+x.why.replace(/^[a-zçğıöşü\/ ]+: /,''));if(r.mut)res.why.unshift(r.drop?'vakit: الـ i بتقع لما ييجي بعدها حرف متحرك ← vakt':`آخر حرف في ${r.orig} اتغير لـ ${r.stem.slice(-1)} علشان جه بعده حرف متحرك`);
  res.mean=exact?exact.ar:meanNoun(res.root,nb.parts);const one=nb.parts.length===1&&nb.parts[0];if(one&&(one.tag==='acc'||one.tag===P)&&!/^[sy]/.test(one.surf))res.why.push('خلي بالك: نفس الحرف ده ممكن يبقى معناه "بتاعه" (زي kızı = بنته) أو علامة المفعول المعرَّف (زي Kalemi bırak = سيب القلم)، والجملة هي اللي بتحدد');res.pr=res.pr||translit(clean);return res}
 if(exact){res.root={tr:exact.tr,ar:exact.ar};res.mean=exact.ar;res.pr=exact.pr||translit(clean);if(exact.note)res.why=[exact.note];return res}
 if(NAMES.has(w)||/^[A-ZÇĞİÖŞÜ]/.test(clean)){res.root={tr:clean,ar:'اسم علم (شخص أو مكان)'};res.mean='اسم';res.pr=translit(clean);return res}
 res.pr=translit(clean);res.unknown=true;return res}
G.Morph={init,analyze,translit,low,LEX,VERB,NAMES};
})(typeof window!=='undefined'?window:globalThis);
