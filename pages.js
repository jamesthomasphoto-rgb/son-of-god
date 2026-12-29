/* Son of God store: the pages beside the shop itself (new in, collections, sets, search, the crest, drops, labels and box, every help page).
   store.js draws the frame, the first page, the lines, the shop, a piece and the lookbook. It calls SOG_PAGES(kit) once and asks the
   answer for a page by the first word of the address; each page returns {key, theme, title, html, anchor}.
   What stands here has to be true of the store today: no delivery times, stock counts, reviews, street addresses or opening dates are made up.
   kit.OPEN says whether the store sells (shop.js); every page that speaks of the list or of prices has its words for both. */
window.SOG_PAGES=function(S){
'use strict';
var C=S.C,LINES=S.LINES,PRODUCTS=S.PRODUCTS,BY=S.BY,ORDER=S.ORDER,OPEN=S.OPEN,esc=S.esc,head=S.head,pic=S.pic,card=S.card,join=S.join;
var COLLS=(C.collections||[]).filter(function(c){return ORDER.indexOf(c.line)>-1}),ART={};(C.art||[]).forEach(function(i){ART[i]=1});

/* ---------- small parts ---------- */
function a(href,text,cls){return '<a'+(cls?' class="'+cls+'"':'')+' href="'+href+'">'+esc(text)+'</a>'}
function btn(href,text,solid){return a(href,text,'btn'+(solid?' solid':''))}
function btns(list){return '<div class="btns mid">'+list.join('')+'</div>'}
function text(paras){return '<div class="prose rv">'+paras.map(function(p){return '<p>'+p+'</p>'}).join('')+'</div>'}
function fold(items,open){return '<div class="folds rv">'+items.map(function(i,n){return '<details class="acc"'+(open&&n===0?' open':'')+(i[2]?' id="'+i[2]+'"':'')+'><summary>'+esc(i[0])+'</summary><div>'+i[1]+'</div></details>'}).join('')+'</div>'}
function p(t){return '<p>'+t+'</p>'}
// a painting or a drawn figure of the house (assets/art), framed, with its caption
function plate(id,name,no,cls){return ART[id]?'<figure class="plate rv '+(cls||'')+'"><span><img class="lz" src="assets/art/'+id+'.jpg" alt="'+esc(name)+'" loading="lazy" decoding="async"></span><figcaption>'+(no?'<b>'+esc(no)+'</b>':'')+esc(name)+'</figcaption></figure>':''}
// the two rows of links every help page ends with
var HELP=[['size','Size guide'],['care','Care'],['delivery','Delivery and returns'],['faq','Questions'],['order',OPEN?'Order help':'How the list works'],['contact','Contact'],['privacy','Privacy'],['terms','Terms'],['accessibility','Accessibility']];
if(window.SOG_DOORS==='closed')HELP=HELP.filter(function(h){return /^(contact|privacy|terms|accessibility)$/.test(h[0])}); // closed doors: only what can be read
function helpNav(cur){return '<nav class="helpnav" aria-label="Help pages">'+HELP.map(function(h){return '<a href="#/'+h[0]+'"'+(h[0]===cur?' class="on" aria-current="page"':'')+'>'+esc(h[1])+'</a>'}).join('')+'</nav>'}
function help(key,title,lede,body,extra){return {key:key,theme:'sog',title:title,anchor:extra||'',html:'<section class="sec tight">'+head('Help',title,lede,'h1')+helpNav(key)+body+'</section>'}}

/* ---------- new in ---------- */
var NEWIN=['sog-dress-blues-varsity','ang-racing-jacket','rfs-track-jacket','sog-sermon-coat','ang-cloud-hoodie','rfs-shell','sog-crest-hoodie','ang-velour-jacket','rfs-tech-hoodie','sog-outlaw-leather','ang-heaven-ringer','rfs-moto-jersey'];
function fresh(seg){
 var all=(C.fresh||[]).map(function(i){return BY[i]}).filter(Boolean),few=all.length<4;if(few)all=NEWIN.map(function(i){return BY[i]}).filter(Boolean); // until the new pieces have their pictures: four from each line
 var k=S.ROUTE[seg[1]]||'',list=k?all.filter(function(x){return x.line===k}):all;
 var items=[{label:'All designs',n:all.length,href:'#/new',on:!k}].concat(ORDER.map(function(x){var n=all.filter(function(q){return q.line===x}).length;return{label:LINES[x].name,n:n,href:'#/new/'+LINES[x].route,on:x===k,off:!n}}));
 return {key:'new',theme:'sog',title:'New in'+(k?' · '+LINES[k].name:''),html:'<section class="sec tight">'+head('Drop 01','New in',few?'A few of the newest pieces.':'The latest pieces to join the drop.','h1')+
  '<div id="chipwrap">'+S.chips(items,'Filter by design')+'</div>'+S.closeRow(S.results(list,true,'',1),list.length,'')+'</section>'+join('')};
}

/* ---------- collections ---------- */
function cpic(c){var a=[c.img].concat(c.more||[]),w=S.left(a.filter(function(i){return !/-p$/.test(i)}));return w[0]||S.once(a)} // a collection's picture: its first one, or the next when the page shows that one already; clothes on people before a photo of the piece alone
function collCard(c,w,odd){return '<a class="cc rv '+c.line+' s'+(w||2)+(odd&&(w||2)<4?' odd':'')+'" href="#/c/'+c.id+'">'+(function(i){var q=S.pof(i);return pic(i,{small:!(w>2),alt:''})+(q?S.num(q):'')})(cpic(c))+'<span class="ct"><b>'+esc(c.name)+'</b><i>'+esc(c.text)+'</i></span></a>'}
function ofLine(k){return COLLS.filter(function(c){return c.line===k})}
// how many sixths of a row each card takes: every row is full, whatever the number of cards
var ROWS={1:[6],2:[3,3],3:[2,2,2],4:[4,2,2,4],5:[4,2,2,2,2],6:[4,2,2,4,3,3],7:[4,2,2,2,2,3,3]};
function cwall(list,even){var r=!even&&ROWS[list.length]||null,small=r?r.filter(function(w){return w<4}).length:list.length; // on a phone the small ones stand in pairs
 return '<div class="cgrid">'+list.map(function(c,n){return collCard(c,r?r[n]:2,small%2)}).join('')+'</div>'}
function collections(){
 return {key:'collections',theme:'sog',title:'Collections',html:'<section class="sec tight">'+head('Drop 01','Collections','Smaller stories inside the drop. Start with one and stay in it.','h1')+'</section>'+
  '<section class="sec paper t-sog"><h2 class="vh">Collections</h2>'+cwall(COLLS,true)+'</section>'+join('')};
}
function collection(seg){
 var c=COLLS.filter(function(x){return x.id===seg[1]})[0];if(!c)return S.missing();
 var k=c.line,ln=LINES[k],list=c.items.map(function(i){return BY[i]}).filter(Boolean),more=ofLine(k).filter(function(x){return x.id!==c.id}).slice(0,3);
 var res=S.results(list,false,''),op=pic(cpic(c),{eager:1,sizes:'(max-width:980px) 100vw,50vw',alt:ln.name+', '+c.name}),wall=more.length?cwall(more):'';res=S.closeRow(res,list.length,k,c.items); // the pieces first: their pictures are fixed
 return {key:'c:'+c.id,theme:k,title:c.name+' · '+ln.name,html:
  '<section class="opener"><div class="im">'+op+'</div><div class="tx"><i class="hc" aria-hidden="true"></i><span class="kicker">'+esc(ln.name)+' · Collection</span><h1 class="title sm">'+esc(c.name)+'</h1><p class="lede">'+esc(c.text)+'</p>'+
   '<div class="btns">'+btn('#/'+ln.route,'All of '+ln.name)+'</div></div></section>'+
  '<section class="sec">'+res+'</section>'+
  (more.length?'<section class="sec alt">'+head(ln.name,'More collections','')+wall+'</section>':'')+join(k)};
}

/* ---------- sets ---------- */
function groups(){var seen={},out=[];PRODUCTS.forEach(function(q){if(seen[q.id]||!(q.mates||[]).length)return;var g=[q.id],i=0;seen[q.id]=1;
  while(i<g.length)(BY[g[i++]].mates||[]).forEach(function(m){if(BY[m]&&!seen[m]){seen[m]=1;g.push(m)}});if(g.length>1)out.push(g.map(function(x){return BY[x]}))});return out}
// what the pieces of a set have in common: the first two words, else the first word of one that the next one has too, else the first piece's name
function setName(g){var A=g[0].name.split(' '),two=A.slice(0,2).join(' '),B=' '+g[1].name+' ',w=A.filter(function(x){return B.indexOf(' '+x+' ')>-1})[0];return g[1].name.indexOf(two+' ')===0?two:w||(A.length>2?two:g[0].name)}
// the picture of a set, under the id of any of its pieces: both pieces on one person, head to foot (the first of the row that the store has, else the first piece's own)
var SETPIC={'sog-official-hoodie':['set-sog-official','sog-official-hoodie-b'],'sog-script-hoodie':['set-sog-script','sog-script-hoodie-b'],'ang-sweat-hoodie':['set-angel-sweats'],'ang-cloud-hoodie':['ang-cloud-flare-a'],'rfs-tech-jogger':['set-rfs-tech','rfs-tech-hoodie-a'],'rfs-snow-jacket':['set-rfs-whiteout']};
function sets(seg){
 var gs=groups(),k=S.ROUTE[seg[1]]||'';
 gs.forEach(function(g){g.forEach(function(q){if(!S.sel[q.id]&&q.sizes.length===1)S.sel[q.id]=q.sizes[0]})}); // the one size there is, is chosen
 var list=gs.filter(function(g){return !k||g[0].line===k});
 var items=[{label:'All designs',n:gs.length,href:'#/sets',on:!k}].concat(ORDER.map(function(x){var n=gs.filter(function(g){return g[0].line===x}).length;return{label:LINES[x].name,n:n,href:'#/sets/'+LINES[x].route,on:x===k,off:!n}}));
 return {key:'sets',theme:'sog',title:'Sets'+(k?' · '+LINES[k].name:''),html:'<section class="sec tight">'+head('Top to bottom','Sets','Pieces made to be worn together. Pick a size for each and add them all at once. <a href="#/size">Size guide</a>','h1')+
  '<div id="chipwrap">'+S.chips(items,'Filter by design')+'</div><div id="results"><h2 class="vh">Sets</h2><p class="count">'+list.length+(list.length===1?' set':' sets')+'</p><div class="sets">'+
  list.map(function(g){var ln=LINES[g[0].line],sp=S.firstHave(g.reduce(function(a,q){return a.concat(SETPIC[q.id]||[])},[])),
    // v4.26: a set that has no picture of its own shows its pieces side by side, each as its card shows it (up to four)
    duo=sp?'':g.slice(0,4).map(function(q){return '<span class="dq">'+((S.C.cut||[]).indexOf(q.id)>-1?'<img class="lz ct" src="assets/cut/'+q.id+'.webp" width="900" height="1125" alt="" loading="lazy" decoding="async">':pic(q.photo&&S.HAVE[q.photo]?q.photo:'',{sizes:'(max-width:760px) 46vw,20vw',alt:''})||S.flat(q,{small:1,alt:''}))+S.num(q)+'</span>'}).join('');
   return '<article class="set rv t-'+g[0].line+(duo?' duo':'')+'"><a class="im'+(duo?' n'+Math.min(g.length,4):'')+'" href="#/p/'+g[0].id+'" tabindex="-1" aria-hidden="true">'+(duo||pic(sp||g[0].img[0],{sizes:'(max-width:760px) 92vw,40vw',alt:''}))+'</a><div class="tx"><span class="kicker">'+esc(ln.name)+'</span><h3>'+esc(setName(g))+' set</h3>'+
    g.map(function(q){return '<div class="sp"><a class="th" href="#/p/'+q.id+'" tabindex="-1" aria-hidden="true">'+(pic(q.photo&&S.HAVE[q.photo]?q.photo:q===g[0]?'':q.img[0],{small:1,alt:''})||S.flat(q,{small:1,alt:''})||pic(q.img[0],{small:1,alt:''}))+'</a><div><h4><a href="#/p/'+q.id+'">'+S.ni(q)+esc(q.name)+'</a></h4><p>'+esc(q.colour[0])+(OPEN?' · <span data-price="'+q.id+'">'+esc(S.priceLine(q,S.sel[q.id]))+'</span>':'')+'</p>'+
     '<div class="sizes'+(q.sizes.length>5?' many':'')+'" role="group" aria-label="Size, '+esc(q.name)+'">'+q.sizes.map(function(s){return S.sizeBtn(q,s,1)}).join('')+'</div></div></div>'}).join('')+
    '<button class="btn solid wide" type="button" data-addset="'+esc(g.map(function(q){return q.id}).join('|'))+'">'+(OPEN?'Add the set to bag':'Add the set to my list')+'</button><p class="msg" role="status" aria-live="polite"></p></div></article>'}).join('')+'</div></div></section>'+join('')};
}

/* ---------- search ---------- */
// other words people use for a thing: typed word -> the words that stand in the catalogue
var ALSO={tshirt:'tee',shirt:'tee shirt jersey rugby',pants:'pant trouser jean jogger legging cargo sweatpant',trousers:'trouser pant',sweatpants:'sweatpant jogger',joggers:'jogger sweatpant',jeans:'jean denim',sweater:'knit cardigan crew',jumper:'knit crew',hat:'trucker cap beanie',hats:'trucker cap beanie',cap:'trucker cap',
 bag:'bag duffel',purse:'bag',sunglasses:'shades shield',glasses:'shades shield',ring:'ring signet',jewelry:'chain ring necklace cufflinks',jewellery:'chain ring necklace cufflinks',swim:'swim',bikini:'swim',bathing:'swim',gym:'training compression stringer short',ski:'snow ski shell balaclava',
 suit:'suit',camouflage:'camo',gloves:'gloves',coat:'coat trench puffer',tracksuit:'track vespers velour grid',red:'oxblood cherry infrared',silver:'silver chrome steel ice',grey:'grey graphite ice',gray:'grey graphite ice',sport:'rfs',sports:'rfs'};
var KIND={'Hoodies & knits':'','Tees & tops':'top tops','Dresses & sets':''}; // a type that joins two things does not make a knit a hoodie
var INDEX=PRODUCTS.map(function(q){var cs=COLLS.filter(function(c){return c.items.indexOf(q.id)>-1}).map(function(c){return c.name}).join(' ');
 var hers=q.line==='angel'||/^rfs-w-/.test(q.id)||/^Women/.test(q.name),both=q.line==='rfs'&&q.cat==='Accessories',who=(hers||both?' women womens girls ladies':'')+(!hers||both?' men mens guys':''),flatten=function(t){return ' '+t.toLowerCase().replace(/[^a-z0-9]+/g,' ')+' '};
 return{p:q,name:flatten((S.STY[q.id]?S.STY[q.id].title+' ':'')+(S.GRP[q.id]||[q.id]).map(function(i){var g=BY[i];return g.name+' '+LINES[g.line].name+(S.STY[i]&&S.STY[i].pick&&S.STY[i].pick[i]?' '+S.STY[i].pick[i]:'')}).join(' ')),rest:flatten([LINES[q.line].tag.replace(/'s\b/,''),q.cat in KIND?KIND[q.cat]:q.cat,q.colour[0],(S.GRP[q.id]||[q.id]).map(function(i){var g=BY[i];return [g.code,g.fit,g.fabric,g.art,g.details.join(' ')].join(' ')}).join(' '),cs,who,(S.GRP[q.id]||[q.id]).map(function(i){return BY[i].no+' '+BY[i].colour[0]}).join(' ')].join(' '))}});
function find(q){
 var ws=String(q).toLowerCase().replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(Boolean).slice(0,8);if(!ws.length)return [];
 return INDEX.map(function(x){var n=0;for(var i=0;i<ws.length;i++){var w=ws[i],s=x.name.indexOf(' '+w)>-1?9:x.rest.indexOf(' '+w+(w.length<4?' ':''))>-1?3:0; // a short word must be the whole word: tee is not teeth
   if(s<9&&w.length>3&&/s$/.test(w)){var o=w.slice(0,-1);s=Math.max(s,x.name.indexOf(' '+o)>-1?8:x.rest.indexOf(' '+o)>-1?3:0)} // hoodies finds hoodie
   var al=Object.prototype.hasOwnProperty.call(ALSO,w)?ALSO[w].split(' '):[];al.forEach(function(y){s=Math.max(s,x.name.indexOf(' '+y)>-1?7:x.rest.indexOf(' '+y)>-1?2:0)});
   if(!s)return null;n+=s}return{p:x.p,n:n}}).filter(Boolean).sort(function(m,o){return o.n-m.n}).map(function(x){return x.p});
}
function found(q){
 var list=find(q),t=String(q).trim();
 if(!t)return '<p class="count">Try one of these</p><div class="tags">'+['Hoodies','Tracksuit','Leather','Baby tee','Velour','Camo','Ski','Gym','Gloves','Beanie'].filter(function(w){return find(w).length}).map(function(w){return a('#/search/'+encodeURIComponent(w.toLowerCase()),w)}).join('')+'</div>'+
  cwall(ORDER.map(function(k){return ofLine(k)[0]}).filter(Boolean));
 if(!list.length)return '<p class="count">Nothing by that name</p><div class="empty"><p>No piece matches “'+esc(t)+'”. Try a type or a color.</p>'+btns([btn('#/shop','Shop all',1),btn('#/collections','Collections')])+'</div>';
 return '<p class="count">'+list.length+(list.length===1?' piece':' pieces')+'</p><h2 class="vh">Pieces</h2><div class="grid">'+list.map(function(x,n){return card(x,true,'',n<4)}).join('')+'</div>';
}
function search(seg){var q=(seg[1]||'').slice(0,60);
 return {key:'search',theme:'sog',title:'Search'+(q?' · '+q:''),html:'<section class="sec tight srch">'+head('Find a piece','Search','','h1')+
  '<form class="sform" data-form="search" role="search" novalidate><label class="vh" for="q">Search the store</label><input id="q" name="q" type="search" value="'+esc(q)+'" placeholder="Hoodie, velour, leather…" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60" enterkeyhint="search"></form>'+
  '<div id="sres">'+found(q)+'</div></section>'};
}

/* ---------- the crest ---------- */
var PARTS={
 sog:['Two horses, one cross.',[['The crown','Who we answer to.'],['The horses','Two stallions, neither one led.'],['The thorn cross','The price that was paid.'],['The rose','What grows through it.'],['The ribbon','The name, said once.']]],
 angel:['Heaven sent, in writing.',[['The light','It comes from above, and it follows her.'],['Two angels','Nobody goes out alone.'],['The winged A','Heaven sent, a little bit trouble.'],['The bow','Tied by hand, undone by midnight.'],['The ribbon','Two words. That is the whole story.']]],
 rfs:['Speed, with teeth.',[['The winged helmet','Go fast. Protect your head.'],['The laurel','Earned, never given.'],['Two lions','Training partners.'],['The star','One star, cut in three. Rich. Fit. Sick.'],['The ribbon','Rich, fit, sick. All three.']]]};
// the lines that have arms, boxes and gift cards of their own; Silenzio is shown by its name alone (12/27)
function houses(){return ORDER.filter(function(k){return PARTS[k]})}
var UP={sog:['sog-crest-hoodie','sog-outlaw-leather','sog-crest-tee'],angel:['ang-velour-jacket','ang-baby-tee-white','ang-baby-tee-black'],rfs:['rfs-tech-hoodie','rfs-pump-tee','rfs-compression-ls']}; // the marks up close, on the clothes
function marks(k,first){
 var ln=LINES[k],P=PARTS[k],w=S.closeUps(UP[k]);
 return '<section class="sec paper t-'+k+' cst" id="crest-'+k+'"><div class="cstg"><div class="cimg rv">'+S.crest(k,{big:1,lazy:!first,tint:k==='angel'?'cherry':'',alt:ln.name+' coat of arms'})+'</div>'+
  '<div class="ctx rv"><span class="kicker">'+esc(ln.name)+'</span><h2 class="title sm">'+esc(P[0])+'</h2><dl class="parts">'+P[1].map(function(x){return '<div><dt>'+esc(x[0])+'</dt><dd>'+esc(x[1])+'</dd></div>'}).join('')+'</dl><div class="btns">'+btn('#/'+ln.route,S.COPY[k].shop,1)+'</div></div></div>'+
  (w?'<div class="wall up rv">'+w+'</div>':'')+'</section>';
}
function crestPage(seg){var k=S.ROUTE[seg[1]]||'';
 return {key:'crest',theme:'sog',title:'The crest',anchor:k?'crest-'+k:'',html:'<section class="sec tight">'+head('The house','The crest','The arms on the clothes, and what they mean.','h1')+
  '<nav class="tags" aria-label="The three crests">'+houses().map(function(x){return a('#/crest/'+LINES[x].route,LINES[x].name)}).join('')+'</nav></section>'+houses().map(function(x,n){return marks(x,!n)}).join('')+join('')};
}

/* ---------- drops ---------- */
function drops(){
 var n=function(k){return PRODUCTS.filter(function(x){return x.line===k}).length};
 return {key:'drops',theme:'sog',title:'Drops',html:'<section class="sec tight">'+head('The calendar','Drops','We make a drop, we open it, we close it. Then the next one.','h1')+
  '<article class="drop rv"><div class="im">'+pic(S.wideOf('drop'),{sizes:'(max-width:980px) 100vw,60vw',alt:'Son of God campaign'})+'</div><div class="tx"><span class="kicker">'+(OPEN?'Open now':'First access')+'</span><h2 class="title sm">Drop 01</h2><p>The first drop. '+PRODUCTS.length+' pieces.</p>'+
   '<dl>'+ORDER.map(function(k){return '<div><dt>'+esc(LINES[k].name)+'</dt><dd>'+n(k)+' pieces</dd></div>'}).join('')+'<div><dt>Opens</dt><dd>'+(OPEN?'Now':'No date yet')+'</dd></div></dl>'+
   '<div class="btns">'+btn('#/shop','See the pieces',1)+btn('#/cloth','Up close')+'</div></div></article></section>'+
  join('')};
}

/* ---------- labels and box ---------- */
function tagCard(k,kind){var ln=LINES[k],ang=k==='angel';
 return '<div class="lb t-'+k+' '+kind+'"><div class="lbx">'+(kind==='hang'?'<i class="hole"></i>'+S.crest(k,{tint:ang?'cherry':'',lazy:1})+'<span class="lbn">'+S.cv(k)+'</span><small>'+esc(S.COPY[k].sub)+'</small>':kind==='neck'?'<span class="lbn">'+S.cv(k)+'</span><small>'+esc(ln.tag)+' · Drop 01</small>':'<svg class="seal" aria-hidden="true" focusable="false"><use href="#seal-'+k+'"/></svg>')+'</div></div>'}
function boxes(){return [['box-sog','sog','The black box. Gold crest, cream tissue.'],['box-angel','angel','The pink box. Cherry ribbon, white tissue.'],['box-rfs','rfs','The silver box. Black letters, signed in red.']].filter(function(x){return S.HAVE[x[0]]})}
var LAID={sog:'Matte black card, gold foil, the name laced through in cream. An oxblood seal closes the tissue.',angel:'Pink card, cherry foil, a red cord on the tag. The card inside says thank you.',rfs:'A brushed steel tag on a ball chain, soft rubber at the neck, one line of infrared.'};
var SEWN={sog:'Woven in gold at the neck. The tag hangs on a black cord.',angel:'Cherry thread on pink satin. The tag hangs on a red cord.',rfs:'Raised letters at the neck. The tag is steel, on a ball chain.'};
function box(){
 var shots=boxes(),has=shots.length>0,laid=ORDER.filter(function(k){return S.HAVE['table-'+k]}),sewn=ORDER.filter(function(k){return S.HAVE['label-'+k]});
 var figs=function(l){return '<div class="boxes">'+l.map(function(x){return '<figure class="rv">'+pic(x[0],{sizes:'(max-width:760px) 92vw,32vw',alt:LINES[x[1]].name+x[3]})+'<figcaption>'+esc(x[2])+'</figcaption></figure>'}).join('')+'</div>'};
 return {key:'box',theme:'sog',title:has?'Labels and box':'Labels',html:'<section class="sec tight">'+head('The details',has?'Labels and box':'Labels',has?'What is sewn in, what hangs off it, and what it comes in.':'What is sewn in and what hangs off it.','h1')+
  (laid.length?'':has?figs(shots.map(function(x){return x.concat(' packaging')})):'')+'</section>'+
  laid.map(function(k){return '<figure class="laid rv">'+pic('table-'+k,{sizes:S.FULL,alt:LINES[k].name+': the box, both sides of the hang tag, the labels, the seal and the card, laid out together'})+'<figcaption><b>'+esc(LINES[k].name)+'</b> '+esc(LAID[k])+'</figcaption></figure>'}).join('')+
  (laid.length&&has?'<section class="sec">'+head('Closed','The box','What it comes in.')+figs(shots.map(function(x){return x.concat(' packaging')}))+'</section>':'')+
  '<section class="sec alt">'+head('Sewn in','The labels','A woven label at the neck, a tag on the string, a seal on the hem.')+(sewn.length===3?figs(sewn.map(function(k){return ['label-'+k,k,SEWN[k],' neck label and hang tag']})):'')+(laid.length===3?'':'<div class="lbs">'+houses().map(function(k){return '<div class="lbc rv">'+tagCard(k,'hang')+'<div class="lbr">'+tagCard(k,'neck')+tagCard(k,'hem')+'</div></div>'}).join('')+'</div>')+
  '<p class="fine mid">'+(has?'Labels and boxes':'Labels')+' are design previews until the maker\'s samples are in.</p></section>'+join('')};
}

/* ---------- the cloth, up close ---------- */
// every piece that has a close-up, the three lines by turns; the links to this page show once there are six
function closes(){var by=ORDER.map(function(k){return PRODUCTS.filter(function(p){return p.line===k&&p.close&&S.HAVE[p.id+'-d']})}),out=[],n=0;
 while(by.some(function(l){return l.length>n})){by.forEach(function(l){if(l[n])out.push(l[n])});n++}return out}
function cloth(){
 var L=closes(),n=Math.floor(L.length/5)*5,one=function(p){return '<a class="look" href="#/p/'+p.id+'">'+pic(p.id+'-d',{sizes:'(max-width:760px) 92vw,48vw'})+'<span>'+esc(p.close)+'<em>'+esc(p.name)+'</em></span></a>'};
 return {key:'cloth',theme:'sog',title:'Up close',html:'<section class="sec tight">'+head('Thread by thread','Up close','The stitching, the stones, the foil and the leather, as near as a lens gets.','h1')+
  (n?'<div class="mos">'+L.slice(0,n).map(one).join('')+'</div>':'')+(L.length>n?'<div class="four n'+(L.length-n)+'">'+L.slice(n).map(one).join('')+'</div>':'')+
  '</section>'+join('')};
}

/* ---------- gift cards ---------- */
function gift(){
 return {key:'gift',theme:'sog',title:'Gift cards',html:'<section class="sec tight">'+head('For somebody else','Gift cards',OPEN?'Gift cards for the store. They are not on sale yet.':'Gift cards for the store. They open with the drop.','h1')+
  '<div class="gifts">'+houses().map(function(k){return '<div class="gc rv t-'+k+'"><div class="gcx">'+S.crest(k,{lazy:1})+S.cv(k)+'<small>Gift card</small></div><p>'+esc(LINES[k].name)+'</p></div>'}).join('')+'</div>'+
  text(OPEN?['A gift card is sent by email and can be spent on anything in the store. When they go on sale they are sold at our checkout, like any piece.']:['A gift card is sent by email and can be spent on anything in the store. Nothing is on sale yet, so there is nothing to pay today.','Leave your email below and you will hear when the drop opens.'])+'</section>'+join('')};
}

/* ---------- help ---------- */
// small signs for the help doors, drawn with the same thin pen as the ornaments
var SIGNS={size:'M3 11h26v10H3zM7.300 11v4M11.700 11v6M16 11v4M20.300 11v6M24.700 11v4',care:'M4 11l3 14h18l3-14M4 11c2.700 2.400 5.300 2.400 8 0 2.700 2.400 5.300 2.400 8 0 2.700 2.400 5.300 2.400 8 0',delivery:'M5 10.500l11-5 11 5v12l-11 5-11-5zM5 10.500l11 5 11-5M16 15.500v12M10.500 8l11 5v4',
 faq:'M16 3.500a12.500 12.500 0 1 0 0 25 12.500 12.500 0 0 0 0-25zM12.300 13a3.700 3.700 0 1 1 5.300 3.400c-1.200.600-1.600 1.300-1.600 2.700M16 22.400v.200',order:'M8 5h16v23l-4-2.600-4 2.600-4-2.600L8 28zM12 11h8M12 15.500h8M12 20h5',contact:'M4 8h24v17H4zM4 8.500l12 9.500 12-9.500',
 box:'M11 4h10l4 5v19H7V9zM16 10.300a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3zM11.500 17h9M13.500 21h5',gift:'M4 9h24v15H4zM11 9v15M4 14.500h24M11 14.500c-4.600-.300-6-5-3-5.500 2-.300 3 2.700 3 5.500 0-2.800 1-5.800 3-5.500 3 .500 1.600 5.200-3 5.500z'};
function sign(k){return SIGNS[k]?'<svg class="sign" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="'+SIGNS[k]+'"/></svg>':''}
function helpHome(){
 var T=[['size','Size guide','Body measurements and how to take them.'],['care','Care','How to wash it, press it and keep it.'],['delivery','Delivery and returns',OPEN?'How it gets to you and how it goes back.':'Shipping, duties and returns.'],['faq','Questions','Short answers.'],
  ['order',OPEN?'Order help':'How the list works',OPEN?'Find, change or return an order.':'What it is and how to change it.'],['contact','Contact','Write to us.'],['box','Labels and box',boxes().length?'What is sewn in and what it comes in.':'What is sewn in.'],['gift','Gift cards',OPEN?'Not on sale yet.':'They open with the drop.']];
 return {key:'help',theme:'sog',title:'Help',html:'<section class="sec tight">'+head('The house','Help','','h1')+'<div class="tiles">'+T.map(function(t){return '<a class="tile rv" href="#/'+t[0]+'">'+sign(t[0])+'<b>'+esc(t[1])+'</b><span>'+esc(t[2])+'</span></a>'}).join('')+'</div></section>'+join('')};
}
// care by what a piece is made of; careText() puts together what one piece needs from its own words
var CARE=[
 ['cotton','Fleece and jersey','Wash cold and inside out, with like colors. Hang it or dry it on low. Hot water is what fades black.'],
 ['print','Prints and flock','Inside out, cold, and never an iron on the print. Skip the hot dryer: heat is what cracks a print before its time.'],
 ['stitch','Embroidery, chenille and patches','Inside out in a wash bag. Press from the back with a cloth between.'],
 ['stones','Rhinestones','Hand wash cold, or inside out in a wash bag. Do not wring it and do not tumble it.'],
 ['fur','Faux fur','Wash cold and inside out in a wash bag. Hang it to dry and keep the fur away from heat.'],
 ['velour','Velour','Cold and inside out, then hang it. When it is dry, brush the pile one way with a soft brush.'],
 ['denim','Denim','Wash it as little as you can stand to. Cold, inside out, hang dry.'],
 ['leather','Leather','Never in the machine. Wipe it with a dry cloth, keep it on a wide hanger and away from heaters. For anything worse, a leather cleaner.'],
 ['gloves','Gloves','Never in the machine. Wipe them with a damp cloth and let them dry open, away from heat.'],
 ['wool','Wool','Dry clean. Brush it after you wear it and give it a day off between.'],
 ['mixed','Wool with leather','Never in the machine. Brush the wool and wipe the leather with a dry cloth. For anything worse, a cleaner who handles leather.'],
 ['tech','Compression, mesh and shells','Cold wash, no fabric softener: it blocks the cloth from breathing. Close every zip first. Hang dry.'],
 ['down','Down','Close every zip. Wash cold on gentle with a down soap, no softener. Tumble on low until it is dry right through, so the fill lofts again.'],
 ['swim','Swim','Rinse it in cold water after every swim. Wash it by hand, do not wring it, and dry it flat in the shade.'],
 ['silk','Silk and lace','Hand wash cold or dry clean. Iron inside out on low, or steam it.'],
 ['knit','Knits','Hand wash cold and dry flat, so it keeps its shape.'],
 ['cap','Caps','Spot clean with a damp cloth. The washing machine is how a cap loses its front.'],
 ['metal','Rings, chains and metal','Keep it dry, wipe it with a soft cloth after you wear it, and put it away dry.'],
 ['bag','Bags','Wipe it with a soft damp cloth and let it air. A glossed bag wants a dry cloth, and no heat.'],
 ['bottle','Bottles','By hand, lid off, and let it dry open.'],
 ['lens','Sunglasses','Rinse the lens, then dry it with the soft cloth. Never on a T-shirt.']];
// the main cloth decides: the name, the type and the fabric up to its first comma or full stop (a satin lining does not make a wool coat silk)
function careOf(q){var w=(q.name+' '+q.fabric.split(/[,.;]/)[0]+' '+q.cat).toLowerCase(),all=(q.name+' '+q.fabric+' '+q.fit+' '+q.art+' '+q.details.join(' ')).toLowerCase(),t=function(r){return r.test(w)},h=function(r){return r.test(all)};
 return t(/shades|shield|lens/)?'lens':t(/bottle/)?'bottle':t(/duffel|\bbag\b|bowler/)?'bag':t(/\bring\b|signet|\bchain\b|necklace|cufflink|\blinks\b|letter opener|lighter|playing cards/)?'metal':t(/trucker|run cap|\bcap\b/)?'cap':t(/swim|bikini/)?'swim':h(/\bdown[- ]fill/)?'down':t(/glove/)&&!t(/lace/)?'gloves':
  t(/wool/)&&h(/leather sleeves/)?'mixed':t(/leather/)&&!t(/denim/)?'leather':t(/velour/)?'velour':t(/denim|jean/)?'denim':t(/beanie|scarf|cardigan|lambswool|merino/)?'knit':t(/wool|suiting/)?'wool':t(/\bsilk|satin|\blace\b/)?'silk':
  t(/nylon|elastane|compression|mesh|polyester|shell|ripstop|softshell|neoprene|sculpting|tricot|woven stretch|thermal knit/)&&!t(/fleece/)?'tech':'cotton'}
function rule(k){var r=CARE.filter(function(c){return c[0]===k})[0];return r?r[2]:''}
function careText(q){
 var k=careOf(q),all=(q.fabric+' '+q.art+' '+q.details.join(' ')).toLowerCase(),art=q.art.toLowerCase(),x=rule(k),gems=/rhinestone/.test(all);
 if(k==='cotton'&&gems)return rule('stones');
 if(k==='cotton'&&/faux[- ]fur/.test(all))return rule('fur');
 if(k==='cotton'&&!/^(washed |faded |deep )?(black|carbon|oxblood|navy|midnight)/i.test(q.colour[0]))x=x.replace(' Hot water is what fades black.','');
 if(k==='velour'&&gems)x+=' Do not wring it: the stones do not like it.';
 if(k==='silk'&&gems)return 'Hand wash cold, do not wring it, and dry it flat.';
 if(k==='tech'&&!/zip/.test(all+' '+q.name.toLowerCase()))x=x.replace(' Close every zip first.','');
 if(k==='bag')x=/gloss|patent|leather/.test(all)?'Wipe it with a soft dry cloth. Keep it away from water and heat.':'Wipe it with a soft damp cloth and let it air.';
 if((k==='cotton'||k==='tech')&&/print|flock|\bink\b/.test(art)&&!/no print/.test(art))x+=' Never an iron on the print.';
 return x}
function care(){
 return help('care','Care','General care, by what the piece is made of.',
  '<p class="big rv">The label in your piece is the final word.</p><div class="cares">'+CARE.map(function(c){return '<div class="rv" id="care-'+c[0]+'"><h2>'+esc(c[1])+'</h2><p>'+esc(c[2])+'</p></div>'}).join('')+'</div>'+
  (C.maker?'':'<p class="fine mid">Care for each piece is confirmed by the maker before the drop opens.</p>'));
}
function delivery(){
 var pol=OPEN?S.policies():'';
 return help('delivery','Delivery and returns',OPEN?'How it gets to you, and how it goes back.':'Nothing is on sale yet and nothing is charged.',
  OPEN?fold([['Delivery',p('Delivery options and their cost are shown at checkout, before you pay.')+(pol?p(pol):'')],['Duties and taxes',p('Prices are in '+esc(S.SHOP.currency||'USD')+'. Any taxes are shown at checkout. If your country charges import duty, the carrier asks you for it on arrival.')],
    ['Returns and exchanges',p(pol?'The return terms, and how to start a return, are in the shop\'s policy.':'The return terms are shown at checkout. To start a return, write to us with your order number.')+(pol?p(pol):'')],['Something is wrong with it',p('Write to us with your order number and what is wrong. We ask for a picture in our reply. '+a('#/contact','Contact'))]],1)
  :'<p class="big rv">Shipping, duties and returns are set out here before you can order.</p>'+text(['Asking about your country? Write to us. Your list is not an order, so there is nothing to cancel.'])+btns([btn('#/contact','Contact',1),btn('#/order','How the list works')]));
}
function faq(){
 var list='<a href="#/order">',Q=OPEN?[['How do I buy?',p('Open a piece, pick your size, add it to your bag and check out. You pay at our checkout, which is run by Shopify.')],['Do I need an account?',p('No.')],['Which size should I take?',p('Start with the '+a('#/size','size guide')+'. Every piece\'s page says how it is meant to fit.')],
   ['A size is sold out. Will it come back?',p('We cannot promise it. Join the list and you hear about the next drop.')],['Where do you ship, and what does it cost?',p('It is shown at checkout before you pay. More under '+a('#/delivery','delivery and returns')+'.')],['How do I look after it?',p('See '+a('#/care','care')+'. The label in the piece is the final word.')]]
  :[['Can I buy something today?',p('Not yet. Drop 01 is in first access: you can look at every piece, pick sizes and send us your list. Nothing is charged.')],['When does Drop 01 open?',p('No date yet. The list gets one email when it opens.')],['What will it cost?',p('Prices are announced when the drop opens.')],
   ['What is the list?',p('The pieces and sizes you want, kept in your own browser. We get a copy when you send it. '+list+'How the list works</a>.')],['Does my list reserve a piece?',p('No. It tells us what people want, and you get the email when the drop opens.')],['Can I change my list after I send it?',p('Yes. Open My list, change it and send it again with the same email. We go by the last one.')],
   ['Are the pictures photographs?',p('They are design previews of Drop 01. Final fabric, color and measurements are confirmed before the drop opens.')],['Which size should I take?',p('Start with the '+a('#/size','size guide')+'. Every piece\'s page says how it is meant to fit.')],['Where will you ship?',p('Not set yet. It is published before the first order. '+a('#/contact','Ask about your country')+'.')]];
 Q=Q.concat([['What are Silenzio and Angel?',p('They are designs of Son of God, not brands of their own. '+a('#/silenzio','Silenzio')+' is the line of the private members club, and '+a('#/angel','Angel')+' is the name on the women\'s pieces. One brand: Son of God.')],['How do I leave the list?',p('Every email has an unsubscribe link.'+(S.CONTACT?'':' You can also write to us under '+a('#/contact','contact')+'.'))]]);
 return help('faq','Questions','Short answers. If yours is not here, write to us.',fold(Q,1)+btns([btn('#/contact','Contact')]));
}
function order(){
 return OPEN?help('order','Order help','Your order email is the place to start.',fold([['Where is my order?',p('The email you got when you paid has a link to your order. The tracking number is added there when it ships.')],['I need to change it',p('Write to us as soon as you can with your order number. Once a parcel has left we cannot change it.')],['I want to send something back',p('See '+a('#/delivery','delivery and returns')+'.')],['I never got the email',p('Look in your spam folder first. If it is not there, write to us from the address you ordered with. '+a('#/contact','Contact'))]],1))
  :help('order','How the list works','What it is, and what happens to it.','<div class="steps"><div class="step rv"><b>1</b><h2>Pick your pieces</h2><p>Open any piece, choose your size and add it.</p></div><div class="step rv"><b>2</b><h2>Send it</h2><p>One email address. No payment, no account.</p></div><div class="step rv"><b>3</b><h2>Hear first</h2><p>One email when Drop 01 opens.</p></div></div>'+
   fold([['Does it reserve a piece?',p('No. It tells us what people want, and you get the email when the drop opens.')],['I want to change it',p('Open My list and take a piece off or add one. If you already sent it, send it again with the same email. We go by the last one.')],['Where is it kept?',p('In your own browser. We get a copy when you send it. More under '+a('#/privacy','privacy')+'.')]])+'<div class="btns mid"><button class="btn solid" type="button" data-act="list">Open my list</button>'+btn('#/shop','Shop all')+'</div>');
}
function contact(seg){
 var q=BY[seg&&seg[1]]||null,about=q?'About the '+S.full(q)+', '+q.colour[0]+' ('+q.code+'):\n':'';
 var tops=['A piece','My size',OPEN?'My order':'My list','Press','Wholesale','My details (privacy)','Something else'];
 return help('contact','Contact',S.CONTACT?'Write to us here, or to <a href="mailto:'+esc(S.CONTACT)+'">'+esc(S.CONTACT)+'</a>.':'Questions about a piece, your size or your details? Write to us.',
  '<form class="cform rv" data-form="contact" novalidate><label class="field"><span>What is it about?</span><select name="topic">'+tops.map(function(t){return '<option>'+esc(t)+'</option>'}).join('')+'</select></label>'+
  '<label class="field"><span>Name (optional)</span><input type="text" name="first_name" autocomplete="name" maxlength="80"></label>'+
  '<label class="field"><span>Email</span><input type="email" name="email" autocomplete="email" required maxlength="254" placeholder="you@email.com"></label>'+
  '<label class="field all"><span>Message</span><textarea name="message" rows="6" maxlength="2000" required placeholder="The piece, its style code and your size help us answer.">'+esc(about)+'</textarea></label>'+
  '<input class="hp" type="text" name="hp_ref" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn solid wide all" type="submit">Send</button></form><p class="msg mid" role="status" aria-live="polite"></p>'+
  '<p class="fine mid">We use your email to answer you and for nothing else. '+a('#/privacy','Privacy')+'</p>');
}
function terms(){
 return help('terms','Terms','What you agree to when you use this store.',text([
  '<strong>What this site is.</strong> '+(OPEN?'The Son of God store. Orders and payments are taken at a checkout run by Shopify, under the terms shown there.':'A first look at Drop 01. Nothing is sold here yet and nothing is charged.'),
  OPEN?'<strong>Your bag.</strong> A piece in your bag is not held for you. It is yours when your order has gone through.':'<strong>Your list.</strong> It is a wish, not an order. It holds no piece and binds neither of us to anything.',
  '<strong>Pictures and pieces.</strong> Pictures show the design. '+(C.maker?'Colors can look different from screen to screen.':'Fabric, color, fit and measurements can still change before the drop opens.'),
  '<strong>What is ours.</strong> The names, crests, lettering, artwork, pictures and words on this site belong to the house. Do not use them without asking.',
  '<strong>Fair use of the site.</strong> Do not try to break it, copy it in bulk or send things through the forms that are not yours to send.',
  '<strong>Changes.</strong> When these terms change, we publish the new ones on this page.',
  '<strong>Questions.</strong> '+a('#/contact','Write to us')+'.','Last updated December 26, 2026.']));
}
function access(){
 return help('accessibility','Accessibility','The store is built so that everybody can use it.',text([
  '<strong>Keyboard.</strong> Every link, size and button can be reached and used without a mouse. Panels keep the keyboard inside until you close them, and Escape closes them.',
  '<strong>Screen readers.</strong> Pictures that matter are described, and the store says out loud what changed: a piece added, a filter chosen, a size missing.',
  '<strong>Movement.</strong> The opening pictures and the line at the top can be paused. If your device asks for less movement, they hold still.',
  '<strong>Small screens and big type.</strong> The store works on narrow phones and when you zoom in.',
  '<strong>Not perfect yet.</strong> If something stops you, '+a('#/contact','tell us')+' what it was and we will fix it.']));
}
function thanks(){return {key:'thanks',theme:'sog',title:'Thank you',html:'<section class="sec tall">'+head('The house','Thank you',S.PREVIEW?'This is a preview: sign-ups and messages switch on when the store is published.':'If you sent us your email or a message, we have it.','h1')+btns([btn('#/shop','Keep looking',1),btn('#/cloth','Up close')])+'</section>'+S.onward()}}
// every page of the store, for people and for search engines
function map(){
 var li=function(L){return '<ul>'+L.map(function(x){return '<li>'+a('#/'+x[0],x[1])+'</li>'}).join('')+'</ul>'};
 return {key:'map',theme:'sog',title:'All pages',html:'<section class="sec tight">'+head('Everything','All pages','','h1')+'<div class="map">'+
  '<div><h2>Shop</h2>'+li([['','All pieces'],['gift','Gift cards'],['search','Search']])+'</div>'+
  ORDER.map(function(k){return '<div><h2>'+esc(LINES[k].name)+'</h2>'+li([[LINES[k].route,'All of '+LINES[k].name]])+'</div>'}).join('')+
  '<div><h2>The house</h2>'+li([['about','The house'],['crest','The crest'],['drops','Drops'],['box',boxes().length?'Labels and box':'Labels']].concat(closes().length>5?[['cloth','Up close']]:[],[['notify',S.T.joinKick]]))+'</div><div><h2>Help</h2>'+li([['help','Help']].concat(HELP))+'</div></div></section>'};
}
// the store before it opens to anybody: shop.js can hold window.SOG_DOORS='closed'
function doors(){return {key:'doors',theme:'sog',title:'Opening soon',html:'<section class="closed'+S.side(S.wideOf('shut'))+'">'+pic(S.wideOf('shut'),{eager:1,sizes:S.FULL,alt:'Son of God campaign'})+'<div class="in">'+S.lockup('sog','',S.COPY.sog.sub)+'<h1 class="vh">Son of God, opening soon</h1><p>The doors are closed until the drop. Leave your email and you hear first.</p>'+S.joinForm('')+'<p class="fine"><a href="#/contact">Contact</a></p></div></section>'}}

return {closes:closes,pages:{'new':fresh,collections:collections,c:collection,sets:sets,search:search,crest:crestPage,drops:drops,box:box,cloth:cloth,gift:gift,help:helpHome,care:care,delivery:delivery,faq:faq,order:order,contact:contact,terms:terms,accessibility:access,thanks:thanks,map:map,doors:doors},
 collCard:collCard,cwall:cwall,ofLine:ofLine,colls:COLLS,plate:plate,art:ART,helpNav:helpNav,found:found,careText:careText,setName:setName,groups:groups};
};
