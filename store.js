/* Son of God store v4. One page, hash routes, everything drawn from catalog.js.
   Routes here: #/  #/son-of-god  #/angel  #/rfs  #/silenzio  #/shop  #/p/<id>  #/lookbook[/<line>]  #/about  #/notify  #/size  #/privacy
   Every other page (new, collections, c/<id>, sets, search, crest, drops, box, gift, help, care, delivery, faq, order, contact,
   terms, accessibility, thanks, map, doors) is drawn by pages.js, which is loaded first and gets its tools from "kit" below.
   Two modes. First access (the default): no prices and no checkout; "My list" collects pieces and sizes and sends one sign-up.
   Open: shop.js (written by backend/shopify-link.py --open) carries each size's price and Shopify variant. The list becomes
   a bag and "Check out" hands the bag to Shopify's checkout. Nothing is charged or stored here in either mode.
   A line window.SOG_DOORS='closed'; in shop.js (backend/shopify-link.py --doors closed) keeps everybody at the door: one picture, the logo and the sign-up. */
(function(){
'use strict';
var C=window.SOG_CATALOG||{lines:{},products:[],campaign:[],have:[]};
/* v4.31, 12/28: SG01 to SG12 off the store on his word. The store opens on the Silenzio pieces only ("make this so I can see... the Silencio store. Like only. So I can edit
   the Silencio stuff"); the rest is one tap away in the menu and under the pieces. A number on every picture of a piece (piece page, page tops, sets, collections) and an
   L number on every lifestyle picture. The store checks for a newer version when it opens and when it comes back to the front, and loads it by itself. */
var VERSION='4.53';
/* v4.53, 1/1, his word: "Like a built-in tie." On SG39 and SG40 the tie runs inside the waist seam and comes out of two buttonholes, on the shirt and the shorts. */
/* v4.52, 1/1, his word: "With the shorts as well." The tie version is a full set: the shorts have the same silk tie. SG39 and SG40 keep their numbers. */
/* v4.51, 1/1, his word: a version at normal length, just under the waist, with a tie. SG39 in gold and SG40 in ivory, two more styles on the Dragon Silk Set. */
/* v4.50, 1/1, his word: "Almost crop." The dragon silk shirt is cut shorter, one button less; SG35, SG36 and SG37 have new pictures and words. */
/* v4.49, 1/1, his word: "The silk dragon should be long sleeve." SG35, SG36 and SG37: new pictures and words, long sleeves with a button cuff. */
/* v4.48, 12/31, his word: a baggy black silk set with dragons, on the Son of God store and not on Silenzio. SG35 to SG38, one item; "top" in catalog.js stands a new piece first. */
/* v4.30, 12/28, his word: "some of these things would be unisex, like W19": a piece marked unisex in the shared record stands in Women's and in Streetwear, one item, one number. AN20 off too. */
/* v4.29, 12/28, his word on the call: AN01, AN02, AN07, AN08 and AN15 to AN19 come off the store (catalog.js off; nothing deleted, numbers not reused). */
/* v4.28, 12/28: the full Silenzio store is on the store (12 pieces added, numbered), a Silenzio section opens the first page, Club Issue pieces carry a small crown,
   and shared pieces are written from one record (brand/sync-pieces.py). */
/* v4.27, 12/28, James: one brand, Son of God. "We just kinda remove Rich Fit Sick altogether." The pieces listed in catalog.js under "off" are out of
   view everywhere (lists, pages, pictures, search); nothing is deleted, and taking an id out of that list brings the piece back. */
var OFF={};(C.off||[]).forEach(function(i){OFF[i]=1});
/* v4.43, 12/28, his word: "I need like a delete button. On here." The edit view is for James on his own phone: a long press on the version line in the footer turns it on and off.
   It marks pieces on that device only and writes a list he can copy and send; the store itself changes when a piece is added to "off" in catalog.js. */
var OWK='sog_edit_v1',OWL='sog_edit_list_v1',OWT='sog_edit_note_v1',OWN_ON=false,OWN_AT={};
try{OWN_ON=localStorage.getItem(OWK)==='1'}catch(e){}
function owList(){try{var l=JSON.parse(localStorage.getItem(OWL)||'[]');return Array.isArray(l)?l.filter(function(e){return e&&typeof e.id==='string'}):[]}catch(e){return []}}
function owSave(l){try{localStorage.setItem(OWL,JSON.stringify(l))}catch(e){}}
if(OWN_ON)owList().forEach(function(e){if(e.k==='del'){OFF[e.id]=1;OWN_AT[e.id]=1}});
var LINES=C.lines,PRODUCTS=(C.products||[]).filter(function(p){return !OFF[p.id]}),HAVE={},BY=Object.create(null);
(C.have||[]).forEach(function(i){if(!OFF[i.replace(/-(a|b|p|p2|d)$/,'')]&&!/^(hero|look|set|table|box|label)-rfs/.test(i))HAVE[i]=1});
/* 12/27, James: "remove all the models". No picture with a person in it stands anywhere on the store: campaign, lookbook and set pictures, and every worn picture.
   Only the piece itself is shown: product photos (-p), close-ups of the cloth (-d), boxes and labels, and the few first pictures that are the thing alone (THING). The files stay on disk.
   To bring people back one day, empty this block; nothing else was removed for it. */
var THING={'ang-shades-a':1,'ang-shoulder-bag-a':1,'ang-trucker-black-a':1,'ang-trucker-pink-a':1,'rfs-bottle-a':1,'rfs-duffel-a':1,'rfs-run-cap-a':1,'rfs-shield-a':1,'sog-bandana-a':1,'sog-beanie-a':1,'sog-cross-chain-a':1,'sog-trucker-a':1};
function person(i){return /^(hero|look|set|table)-/.test(i)||(!/-(p|p2|d)$/.test(i)&&!/^(box|label)-/.test(i)&&!THING[i])}
Object.keys(HAVE).forEach(function(i){if(person(i))delete HAVE[i]});
/* 12/27 night, James: held pieces are not pictured (trucker hats, thorn cross chain), and pictures that still carry the old two-horse crest or HEAVEN SENT in capitals wait for a redo. The files stay on disk. */
['sog-cross-chain-a','sog-trucker-a','ang-trucker-pink-a','ang-trucker-black-a','box-sog','label-sog','label-angel'].forEach(function(i){delete HAVE[i]});
var FLAT=C.flat||{}; // design drawings: piece id -> the side it shows
// listings can show each piece worn (the model picture) or alone (its product photo); the choice lasts for the visit
var CUT={};(C.cut||[]).forEach(function(i){CUT[i]=1}); // each piece alone on white (backend/cut-white.py)
var VKEY='sog-view',VIEW='alone';/* no worn pictures on the store (12/27): the switch is gone, the view is always the piece alone */ // the clothes lead (James, 12/27); Worn is a choice
PRODUCTS.forEach(function(p){BY[p.id]=p});
/* v4.32, 12/28, his word: "if it's just like the same thing in different colors, you should just group it all in as one item. And I can just change the color when I click on it."
   catalog.js "groups": each list is one item in its colours, the first one leads. Lists show the leader only; its page offers the colours, and each colour keeps its own number and pictures. */
var GRP={},ALLP=PRODUCTS;(C.groups||[]).forEach(function(g){g=g.filter(function(i){return BY[i]});if(g.length>1)g.forEach(function(i){GRP[i]=g})});
function lead(p){var g=GRP[p.id];return !g||g[0]===p.id}
/* v4.47, 12/29, his word: "like the snowsuit. We should just have the one simplified and then like different logos and stuff... When you click on it, it has all the pictures and all the different styles. You could select from there."
   catalog.js "styles": one item in several styles. "title" is the name the item goes by, "pick" the word under each small picture. */
var STY={};(C.styles||[]).forEach(function(x){(GRP[x.id]||[]).forEach(function(i){STY[i]=x})});
function gname(p){return STY[p.id]&&STY[p.id].title||(GRP[p.id]?p.name.replace(/,.*$/,''):p.name)}
function pickLab(p){var x=STY[p.id];return x&&x.pick&&x.pick[p.id]||p.colour[0]}
function lineList(k){return PRODUCTS.map(function(p){if(p.line===k)return p;var g=GRP[p.id];return g&&BY[g.filter(function(i){return BY[i].line===k})[0]]}).filter(Boolean)} // an item that has a style of this line stands on the line's page, shown in that style
var GRP_LEAD=lead;
PRODUCTS=PRODUCTS.filter(lead);
if(VIEW==='alone'&&!PRODUCTS.some(function(p){var ph=own(p);return ph&&ph!==p.img[0]}))VIEW='worn'; // a kept choice means nothing in a store with no product photos: it would leave no way back
var ORDER=['sz','angel'].filter(function(k){return LINES[k]}); // v4.27: Rich Fit Sick is off the store; these are designs of one brand, not brands of their own
var ROUTE=Object.create(null);ORDER.forEach(function(k){ROUTE[LINES[k].route]=k});
var CATS=['Tees & tops','Hoodies & knits','Outerwear','Bottoms','Dresses & sets','Accessories'];
var app=document.getElementById('app'),HOME=document.title;
/* The published store has a real page for every piece, collection and line (/p/<id>/ and so on, written by backend/make-site.py), so a
   link that is sent shows its own picture and a search engine finds it. Such a page is this same store, told by SOG_AT which page it
   is, with that page already drawn in it. Every link from there leads back into the store at the root. */
var AT=typeof window.SOG_AT==='string'?window.SOG_AT:'',PAGES=!!document.querySelector('meta[name="sog-pages"]');
/* v4.44, 12/28, his words: "let's delete all the fucking Son of God just keep Silencio and Angel." "delete these like this sportswear, streetwear, women's accessories like category thing...
   So it should just open up to all items." The store is one page of every piece. The old addresses of the category pages, the Son of God page, Shop all, New in, Collections and Sets open that page. */
var GONE=/^#\/?(rfs|son-of-god|shop|new|collections|c|sets|scene\/(sports|streetwear|womens|pistola))(\/|\?|$)/;
function hash(){var h=location.hash;if(!h.replace(/^#\/?/,'')&&AT)h='#/'+AT;return GONE.test(h)?'#/':h}
/* Sign-ups only send on a host that is known to take them: Netlify's own address, or a domain listed in the
   sog-live-hosts meta tag in index.html. Everywhere else the store is a preview and sends nothing. */
var HOST=(location.hostname||'').toLowerCase();
// a listed address may be typed with https://, www. or a path: only the bare host name is compared
var bare=function(s){return String(s).trim().toLowerCase().replace(/^https?:\/\//,'').replace(/[\/?#:].*$/,'').replace(/^www\./,'')};
var LIVE=((document.querySelector('meta[name="sog-live-hosts"]')||{}).content||'').split(',').map(bare).filter(Boolean);
var PREVIEW=location.protocol==='file:'||!(/\.netlify\.app$/.test(HOST)||LIVE.indexOf(bare(HOST))>-1);
// the address visitors can write to (shown on the privacy page); empty until the owner chooses one
var CONTACT='';
// buying is off until shop.js says the store is open; then each size has a price, a Shopify variant and whether it is in stock
var SHOP=window.SOG_SHOP||null,OPEN=!!(SHOP&&SHOP.open===true&&SHOP.items&&typeof SHOP.items==='object'&&/^https:\/\/\S+\/$/.test(SHOP.checkout||''));
var KEY='sog_list_v4',PKEY='sog_pos_v4',lastKey='',heroTimer=null,heroPaused=false,sel={},started=false,chipRow=-1,pos={},here=0,anchorEl=null,pgAnchor='',lastHash='',FKEY='sog_from_v4';
function fromOf(){var s=history.state;return s&&s.f&&history.length>1?s.f:''} // the page this entry was opened from, kept on the entry itself so it also holds after a reload and when a link left a page that stands as its own file
if('scrollRestoration' in history)history.scrollRestoration='manual'; // route() puts the page back where it was
// the places are kept for this browser tab, so a reload returns to them too
try{pos=JSON.parse(sessionStorage.getItem(PKEY)||'{}');if(!pos||typeof pos!=='object'||Array.isArray(pos))pos={}}catch(e){pos={}}

var COPY={
 sog:{sub:'by James Thomas · Est. 2015',kick:"Drop 01 · Men's",hero:'Black, oxblood and gold.',quote:'The clothes for the trips.',chapter:'Chapter I',shop:'Shop Son of God'},
 angel:{sub:'Heaven sent',kick:"Drop 01 · Women's",hero:'Heaven sent, a little bit trouble.',quote:'Heaven sent.',chapter:'Chapter II',shop:'Shop Angel'},
 rfs:{sub:'The sport line',kick:'Drop 01 · Sport',hero:'Training, speed and snow.',quote:'Rich. Fit. Sick.',chapter:'Chapter III',shop:'Shop RFS'},
  sz:{sub:'Members club',kick:'Drop 01 · Members club',hero:'A private members club.',quote:'A private members club.',chapter:'Chapter IV',shop:'Shop Silenzio'} // 12/27: the Silenzio pieces are a line of this store; its name stands in plain type, no crest, no drawn mark
};
// the words that differ between first access and an open store
var T=OPEN?{joinKick:'Next drop',joinText:'One email when the next drop opens.',joinFine:'No other emails.',
  homeLede:' pieces. Drop 01 is open.',shopLede:' pieces.',onList:'You\'re on the list. One email when the next drop opens.',tick:['Drop 01 is open','Pick your sizes']}
 :{joinKick:'First access',joinText:'One email when Drop 01 opens.',joinFine:'No other emails.',
  homeLede:' pieces. Pick your sizes, send your list, hear first when it opens.',shopLede:' pieces. No prices yet: add what you want to your list and hear first.',
  onList:'You\'re on the list. One email when Drop 01 opens.',tick:['Pick your sizes','Hear first']};
var FIRST=['sog-crest-hoodie','ang-baby-tee-white','rfs-track-jacket','sog-outlaw-leather','ang-cloud-hoodie','rfs-moto-jersey','sog-dress-blues-varsity','ang-racing-jacket']; // faces first, one back with its artwork
// the wall of product photos on the first page: six pieces alone, each line on its own backdrop, no two of a line beside each other
var UPCLOSE=['rfs-tech-hoodie','sog-crest-hoodie','ang-velour-jacket'];
var STUDIO=['sog-script-hoodie','ang-sweat-hoodie','rfs-tech-hoodie','ang-velour-jacket','rfs-compression-ls','sog-official-hoodie'];     // none of the eight above
var CAP={'look-sog-1':'Dusk ride','look-sog-2':'Rings and leather','look-sog-3':'Snow road','look-sog-4':'Church steps','look-sog-5':'The reins','look-sog-6':'The long gallery','look-sog-7':'Profile in oxblood','look-sog-8':'The throne',
 'look-sog-9':'Under the dome','look-sog-10':'Three riders','look-sog-11':'One umbrella','look-sog-12':'Blue hour','look-sog-13':'Wilderness, dawn','look-sog-14':'Parking lot, two a.m.','look-sog-15':'Gloves on',
 'look-angel-1':'Ocean Drive','look-angel-2':'Going up','look-angel-3':'Garage, midnight','look-angel-4':'Hotel corridor','look-angel-5':'Last song','look-angel-6':'Filling station','look-angel-7':'White steps','look-angel-8':'Through the arch',
 'look-angel-9':'Sparkler','look-angel-10':'Chalet mirror','look-angel-11':'Mid-air','look-angel-12':'Frozen lane','look-angel-13':'Laundry day','look-angel-14':'Motel curb','look-angel-15':'Lace gloves',
 'look-rfs-1':'Iron','look-rfs-2':'Powder','look-rfs-3':'Night track','look-rfs-4':'Pit lane','look-rfs-5':'Sand and steel','look-rfs-6':'Hang time','look-rfs-7':'Mirror ball','look-rfs-8':'Fog run',
 'look-rfs-9':'Through the rim','look-rfs-10':'Ice funnel','look-rfs-11':'Whiteout','look-rfs-12':'Rear deck','look-rfs-13':'Boards up','look-rfs-14':'Heavy bag','look-rfs-15':'Flashbulbs','look-rfs-16':'Windscreen'};
// the piece a lookbook picture shows, so a look leads to it (only where the picture really shows that piece)
var WEARS={'look-sog-1':'sog-outlaw-leather','look-sog-2':'sog-signet','look-sog-3':'sog-sermon-coat','look-sog-4':'sog-official-hoodie','look-sog-6':'sog-script-hoodie','look-sog-7':'sog-vespers-jacket','look-sog-8':'sog-cathedral-knit',
 'look-sog-10':'sog-sermon-coat','look-sog-11':'sog-outlaw-leather','look-sog-12':'sog-sermon-coat','look-sog-13':'sog-wilderness-hoodie','look-sog-14':'sog-vespers-jacket','look-sog-15':'sog-night-gloves',
 'look-angel-1':'ang-trucker-pink','look-angel-2':'ang-velour-jacket','look-angel-3':'ang-racing-jacket','look-angel-4':'ang-slip-dress','look-angel-5':'ang-racing-jacket','look-angel-6':'ang-cherry-track-jacket','look-angel-7':'ang-sweetheart-crew',
 'look-angel-9':'ang-cloud-hoodie','look-angel-10':'ang-velour-jacket','look-angel-11':'ang-pleat-skirt','look-angel-12':'ang-cherry-track-jacket','look-angel-14':'ang-trucker-pink','look-angel-15':'ang-lace-gloves',
 'look-rfs-1':'rfs-training-short','look-rfs-2':'rfs-shell','look-rfs-3':'rfs-w-bra','look-rfs-6':'rfs-cold-start-hoodie','look-rfs-7':'rfs-grid-jacket','look-rfs-8':'rfs-training-short','look-rfs-13':'rfs-swim-short'};
// the order pictures are taken in where only a few are shown: the strongest first, the lines in turn; a name that is not on the store yet is passed over
var MIX=['look-sog-14','look-angel-6','look-rfs-5','look-sog-10','look-angel-5','look-rfs-6','look-sog-8','look-angel-11','look-rfs-7','look-sog-13','look-angel-3','look-rfs-2','look-sog-1','look-angel-1','look-rfs-1','look-sog-2','look-angel-4','look-rfs-4','look-sog-4','look-angel-2','look-rfs-3'];
// the opening: pictures that flick past before the first page settles, once in a visit
var OPENING=['look-sog-10','look-angel-3','look-rfs-2','look-sog-2','look-angel-1','look-rfs-1','look-sog-1','look-angel-4','look-rfs-3','look-sog-4','look-rfs-4','look-angel-2'];

/* ---------- small helpers ---------- */
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function slug(s){return s.toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
function src(id,small){return 'assets/img/'+(small?'s/'+id+'.webp':id+'.jpg')} // v4.35: lists take the card-size WebP, the piece page the full picture
// no picture stands twice on one page (12/26): a page notes what it shows (the picture under a pointer does not count), and every place that has a choice takes the first of its pictures that is not on the page yet
var SHOWN={};
function once(a){return firstHave(a.filter(function(i){return !SHOWN[i]}))||firstHave(a)}
function left(a){return a.filter(function(i){return HAVE[i]&&!SHOWN[i]})}
// the pictures with a double-size copy: for looking closer, and (sizes given) for a wide picture on a display with twice the dots
var LARGE=C.large||{},FULL='max(100vw,165vh)'; // id: [width, width of the double-size copy]; FULL: a picture that fills the screen (cut at the sides on a tall one)
function more(id,sizes,held){var w=LARGE[id];return sizes&&w?' '+(held?'data-':'')+'srcset="'+src(id)+' '+w[0]+'w, assets/img/l/'+id+'.webp '+w[1]+'w" sizes="'+sizes+'"':''}
// where the subject sits in a wide picture (left-right, top-bottom), so a tall phone crop lands on a person and not on the gap between two
var AIM={'hero-angel':'56% 12%','hero-angel-2':'54% 10%','hero-sog':'60% 30%','hero-sog-2':'46% 40%','hero-sog-3':'70% 50%','hero-sog-4':'70% 8%','hero-rfs':'50% 0%','hero-rfs-2':'30% 0%','hero-house':'53% 45%','look-sog-4':'40% 30%'};
// a wide picture whose people stand to the right: there the logo and words stand in the open part on the left (wide screens only)
var LEFT={'hero-sog-3':1,'hero-sog-4':1,'hero-angel':1,'hero-sog':1,'hero-rfs':1},NOCR={'hero-sog-2':1}; // NOCR: people stand in the middle of it, so the arms stay in the bar and off their faces
// which wide picture stands where: the first of each row that the store has, so no two pages open with the same picture. The upright cut for phones (img/u) is made by backend/bigger.py
/* 12/27: hero-sog-4 (four men by the stone wall) stands nowhere any more: James does not like those models. The first page opens with the rider, no faces */
var WIDE={
 slide:{sog:['hero-sog','hero-sog-3'],angel:['hero-angel-3','hero-angel'],rfs:['hero-rfs-3','hero-rfs']},
 top:{sog:['hero-sog-3','hero-sog','hero-sog-2'],angel:['hero-angel','hero-angel-2'],rfs:['hero-rfs','hero-rfs-2']},
 banner:{sog:['hero-sog-2'],angel:['hero-angel-2'],rfs:['hero-rfs-2']},
 join:{'':['hero-house','hero-sog-2','hero-sog-3','hero-sog'],sog:['hero-house','hero-sog-2','hero-sog-3','hero-sog'],angel:['hero-angel-3','hero-angel-2','hero-angel'],rfs:['hero-rfs-4','hero-rfs-3','hero-rfs-2','hero-rfs']},
 book:{sog:['hero-sog-2','hero-sog'],angel:['hero-angel-2','hero-angel'],rfs:['hero-rfs-4','hero-rfs-2','hero-rfs']},
 house:['hero-house','hero-sog-2','hero-sog'],drop:['hero-sog-2','hero-house'],shut:['hero-sog-3','hero-house','hero-sog']
};
// the pages take turns with these, so the sign-up does not stand beside the same picture everywhere
function turn(a){var s=norm(hash()),h=0,i;for(i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%9973;return a.length?a[h%a.length]:''}
function wideOf(place,k){var w=WIDE[place];return once(w.length?w:w[k||'']||[])}
function side(id){return LEFT[id]?' at-l':''}
var UP={};(C.upright||[]).forEach(function(i){UP[i]=1});
function pic(id,o){o=o||{};if(!HAVE[id])return '';if(o.cls!=='b')SHOWN[id]=1;
 var up=UP[id]&&o.sizes===FULL?'<source media="(max-width:760px) and (orientation:portrait)" '+(o.held?'data-':'')+'srcset="assets/img/u/'+id+'.webp">':'';
 return (up?'<picture>'+up:'')+'<img class="lz '+(o.cls||'')+'"'+(AIM[id]?' style="--aim:'+AIM[id]+'"':'')+' '+(o.held?'data-':'')+'src="'+src(id,o.small)+'"'+more(id,o.sizes,o.held)+' alt="'+esc(o.alt||'')+'"'+(o.eager?' fetchpriority="high"':o.now||o.held?'':' loading="lazy"')+' decoding="async">'+(up?'</picture>':'')}
// held pictures (the opening's second and third) get their address once the page is there, or just before they are shown
function unhold(root){[].forEach.call((root||document).querySelectorAll('source[data-srcset]'),function(i){i.setAttribute('srcset',i.getAttribute('data-srcset'));i.removeAttribute('data-srcset')});
 [].forEach.call((root||document).querySelectorAll('img[data-src]'),function(i){var ss=i.getAttribute('data-srcset');if(ss){i.setAttribute('srcset',ss);i.removeAttribute('data-srcset')}i.src=i.getAttribute('data-src');i.removeAttribute('data-src')})}
// the design drawing of a piece: stands in until its model picture exists, and stays as an extra view after
function flat(p,o){o=o||{};if(!FLAT[p.id])return '';
 return '<img class="lz fl '+(o.cls||'')+'" src="assets/flat/'+(o.small?'s/':'')+p.id+'.jpg" alt="'+esc(o.alt!==undefined?o.alt:full(p)+', '+p.colour[0]+': design drawing, '+FLAT[p.id])+'"'+(o.eager?' fetchpriority="high"':' loading="lazy"')+' decoding="async">'}
// a picture of a piece page that opens full screen
function closer(img,alt,cap){return '<button class="zb" type="button" data-closer data-cap="'+esc(cap)+'" aria-label="'+esc('Look closer: '+alt)+'">'+img+'</button>'}
function firstHave(a){for(var i=0;i<a.length;i++)if(HAVE[a[i]])return a[i];return ''}
// a piece's product photo (the piece alone) and the photo of its other side, if the site has them; and its pictures in the order they are shown: first model picture, product photos, the rest
function own(p){return p.photo&&HAVE[p.photo]?p.photo:''}
function own2(p){return own(p)&&p.photo2&&HAVE[p.photo2]?p.photo2:''}
function shots(p){var g=p.img.slice(),ph=own(p),o=own2(p);if(ph&&g.indexOf(ph)<0)g.splice(0,0,ph);if(o&&g.indexOf(o)<0)g.splice(g.indexOf(ph)+1,0,o);return g.filter(function(i){return HAVE[i]})}
function lineOf(id){var m=/^(?:hero|look|set|box|label)-(sog|angel|rfs|sz)/.exec(id);return m?m[1]:'sog'}
function sku(p,size){return p.code+'-'+(size==='One size'?'OS':size)}
/* open store only: what the shop holds for one size ({v: Shopify variant, p: price, ok: in stock}), and how a price is written */
function item(p,size){var k=sku(p,size),it=OPEN&&Object.prototype.hasOwnProperty.call(SHOP.items,k)?SHOP.items[k]:null;
 return it&&/^\d+$/.test(it.v)&&isFinite(+it.p)&&+it.p>0?it:null}
function money(n){n=+n;var whole=Math.round(n*100)%100===0;
 try{return new Intl.NumberFormat('en-US',{style:'currency',currency:SHOP.currency||'USD',minimumFractionDigits:whole?0:2,maximumFractionDigits:2}).format(n)}catch(e){return (SHOP.currency||'')+' '+n.toFixed(whole?0:2)}}
// a piece's price: the chosen size's, else the one price, else 'From' the lowest when sizes differ (of the sizes in stock, so it is a price that can be paid)
function priceLine(p,size){
 var its=p.sizes.map(function(s){return item(p,s)}).filter(Boolean);if(!its.length)return 'Coming soon';
 var one=size?item(p,size):null;if(one)return money(one.p);
 var inStock=its.filter(function(i){return i.ok});if(inStock.length)its=inStock;
 var ps=its.map(function(i){return +i.p}),lo=Math.min.apply(null,ps);return (lo<Math.max.apply(null,ps)?'From ':'')+money(lo)}
function cardPrice(p){var t=priceLine(p);return t!=='Coming soon'&&!p.sizes.some(function(s){var i=item(p,s);return i&&i.ok})?'Sold out':t}
// why a size cannot be bought: the shop has none left, or no longer has that size at all
function why(it){return it&&!it.gone?'Sold out':'Not available'}
// a size that cannot be bought stays in the row and can be reached, but says why (small words under the size) and cannot be chosen
function sizeBtn(p,s,named){var on=sel[p.id]===s,it=item(p,s),off=OPEN&&!(it&&it.ok);
 return '<button type="button" data-size="'+esc(s)+'"'+(named?' data-of="'+esc(p.id)+'"':'')+' aria-pressed="'+on+'"'+(on||off?' class="'+(on?'on':'')+(on&&off?' ':'')+(off?'out':'')+'"':'')+(off?' aria-disabled="true"':'')+'>'+esc(s)+(off?' <small>'+why(it)+'</small>':'')+'</button>'}
function web(u){return typeof u==='string'&&/^https:\/\/\S+$/.test(u)} // only a full https address is ever made into a link
function ext(u,t){return '<a href="'+esc(u)+'" target="_blank" rel="noopener">'+t+'<span class="vh"> (opens in a new tab)</span></a>'}
function policies(){var a=[];if(web(SHOP.delivery))a.push(ext(SHOP.delivery,'Delivery'));if(web(SHOP.returns))a.push(ext(SHOP.returns,'Returns'));return a.join(' · ')}
function full(p){var l=LINES[p.line].name;return p.name.indexOf(l+' ')===0?p.name:l+' '+p.name} // line and piece, the line said once
function star(){return '<i class="star" aria-hidden="true"></i>'}
function norm(h){h=String(h||'').replace(/^#\/?/,'').split('?')[0].replace(/\/+$/,'');return h==='home'?'':h} // '#', '#/' and '#/home' are one page; a '?...' tail is not part of the page
function samePage(a,b){return norm(a)===norm(b)}
// said to screen readers: 'live' sits in the page, 'say' sits inside the list drawer
function live(t,id){var s=document.getElementById(id||'live');if(!s)return;s.textContent='';setTimeout(function(){s.textContent=t},200)}
// a message about choosing a size: on an open store's piece page it is shown under the size row and read out from there; anywhere else it is read out only
function tell(t){var m=OPEN?document.getElementById('sizemsg'):null;if(!m){if(t)live(t);return}m.textContent='';if(t)setTimeout(function(){m.textContent=t},60)}

// the house cursive (Son of God, Angel, Rich Fit Sick: the drawn words stand once in index.html). name = said to screen readers; without it the word is an ornament
function cv(k,name){return '<svg class="cv '+k+'"'+(name?' role="img" aria-label="'+esc(name)+'"':' aria-hidden="true" focusable="false"')+'><use href="#cv-'+k+'"/></svg>'}
// a line's coat of arms (assets/logo/crest-*.webp, made by backend/crests.py): the metal it comes in, and how wide it is for its height
var CREST={sog:['gold',969],angel:['pearl',1075],rfs:['silver',1040]};
function crest(k,o){o=o||{};var c=CREST[k],f=o.big?1:.3;if(!c)return ''; // Silenzio has no crest here
 return '<img class="cr" src="assets/logo/crest-'+k+'-'+(o.tint||c[0])+(o.big?'':'-s')+'.webp" width="'+Math.round(c[1]*f)+'" height="'+1000*f+'" alt="'+esc(o.alt||'')+'"'+(o.lazy?' loading="lazy"':'')+' decoding="async">'}
// the stacked logo of a line: crest, small line, capitals, and the cursive laced through their lower half. size '' | 'm'; pale = on Angel's light ground
function lockup(k,size,sub,pale){
 var name=k==='sog'?'<span class="w"><img class="g" src="assets/logo/wordmark-gold.png" width="1200" height="400" alt="Son of God" decoding="async">'+cv('sog')+'</span>'
  :k==='angel'?'<span class="w"><svg class="cap" role="img" aria-label="Angel"><use href="#mk-angel"/></svg>'+cv('angel')+'</span>'
  :k==='sz'?'<span class="w"><span class="szw">Silenzio</span></span>'
   :'<span class="w"><span class="rm">RFS</span>'+cv('rfs')+'</span>';
 return '<span class="lk '+(size||'')+' lk-'+k+(pale?' pale':'')+'">'+crest(k,{tint:pale?'cherry':''})+(sub?'<small>'+esc(sub)+'</small>':'')+name+'</span>';
}
// a heading: the crest of the page's line stands over a page's own title, its small seal between two hairlines over a section's
function head(kick,title,lede,tagName,cls){
 return '<div class="head rv"><i class="'+(tagName==='h1'?'hc':'orn')+'" aria-hidden="true"></i><span class="kicker">'+esc(kick)+'</span><'+(tagName||'h2')+' class="title '+(cls||'sm')+'">'+esc(title)+'</'+(tagName||'h2')+'>'+(lede?'<p class="lede">'+lede+'</p>':'')+'</div>';
}
function tag(k){return ''} // v4.27: one brand, so a card carries no brand label; its number and its name say what it is
// view = 'alone' on a listing set to Product. Everywhere else (the first page, "Wear it with") a card shows the piece worn:
// those pages carry no switch, so a choice made on a listing must not change them.
// 12/28 v4.17, his word: every piece shows its item number, in the same corner of every picture, so he can name it out loud (NUMBERS.md)
// 12/28 v4.28, his word: "Like the club issue. They should have, like, a little marker... That way I know what's there." A piece that is in the Club Issue on the
// Silenzio site carries the small gold crown (the locked crown file) wherever its number shows; the list comes from "club" in catalog.js, written from the shared record
function pof(i){i=String(i||'');return BY[i.replace(/-(o-p|a|b|p|p2|d)$/,'')]||BY[WEARS[i]]||null} // the piece a picture shows
function clb(p,inl){return p&&p.club?'<span class="clb'+(inl?' ni':'')+'" title="Club Issue"><img src="assets/logo/sz/crown.webp" width="240" height="183" alt="Club Issue" decoding="async"></span>'+(inl?' ':''):''}
function num(p){return p&&p.no?'<span class="no">'+esc(p.no)+'</span>'+clb(p):''}
function lno(t){return '<span class="no">'+t+'</span>'}
function ni(p){return p&&p.no?'<span class="no ni">'+esc(p.no)+'</span> '+clb(p,1):''} // the number set in a line of text: set rows, the list, wherever a piece is named without its card
function card(p,mixed,view,now){
 if(view!=='worn'&&CUT[p.id]){ // the piece alone on white; worn when the mouse stands on it
  var wn=own2(p)?pic(own2(p),{small:1,cls:'b'}):p.img[0]&&p.img[0]!==p.photo?pic(p.img[0],{small:1,cls:'b'}):''; // the other side on hover
  return '<a class="card rv" href="#/p/'+p.id+'"><div class="ph cut"><img class="lz a" src="assets/cut/'+p.id+'.webp" width="900" height="1125" alt=""'+(now?'':' loading="lazy"')+' decoding="async">'+wn+(own(p)?'':'<span class="dd"><i>Design </i>drawing</span>')+(mixed?tag(p.line):'')+num(p)+'</div>'+meta(p)+'</a>'}
 var ln=LINES[p.line],ph=own(p),a=pic(p.img[0],{small:1,cls:'a',now:now}),b='',dd='',badge='<span class="dd '+p.line+'"><i>Design </i>drawing</span>'; // the name under the picture names the card, so its pictures stay silent
 if(view==='alone'&&(ph||(!a&&FLAT[p.id]))){ // the piece alone: its product photo (its drawing only if it has no picture at all); its other side on hover, else the worn picture
  if(ph!==p.img[0])b=own2(p)?pic(own2(p),{small:1,cls:'b'}):a.replace('class="lz a"','class="lz b"');
  a=ph?pic(ph,{small:1,cls:'a',now:now}):flat(p,{small:1,cls:'a',alt:''});if(!ph)dd=badge}
 else if(a)b=(ph&&ph!==p.img[0]&&pic(ph,{small:1,cls:'b'}))||(p.img[1]&&pic(p.img[1],{small:1,cls:'b'}))||''; // hover: the product photo, else the second picture
 else{a=flat(p,{small:1,cls:'a',alt:''});if(a)dd=badge}
 var none=a?'':'<span class="none"><span>'+esc(ln.name)+'</span><span>Picture coming</span></span>';
 return '<a class="card rv" href="#/p/'+p.id+'"><div class="ph">'+a+b+none+dd+(mixed?tag(p.line):'')+num(p)+'</div>'+meta(p)+'</a>';
}
function meta(p){return '<div class="meta"><h3>'+esc(gname(p))+'</h3><p>'+(GRP[p.id]||[p.id]).map(function(i){return '<i style="background:'+esc(BY[i].colour[1])+'"></i>'}).join('')+(GRP[p.id]?'<span class="nos">'+esc(GRP[p.id].map(function(i){return BY[i].no}).join(' \u00b7 '))+'</span>':esc(p.colour[0]))+(p.unisex?' \u00b7 Unisex':'')+'</p>'+(OPEN?'<p class="pr">'+esc(cardPrice(p))+'</p>':'')+'</div>'}
// what stands first on a listing: the pieces with a product photo, then the ones still drawn
function photoFirst(l){return l.filter(own).concat(l.filter(function(p){return !own(p)}))}
// pictures of the life without a posed face in them: from behind, hands, helmets, the thing itself
var LIFE={sog:['sog-beanie-a','sog-bandana-a','sog-signet-p','sog-pistola-balaclava-p'],
 angel:['ang-shoulder-bag-a','ang-shades-a'],
 rfs:['rfs-duffel-a','rfs-shield-a','rfs-run-cap-a','rfs-bottle-a'],
  sz:['sz-bowling-bag-p','sz-scarf-p','sz-bucket-hat-p','sz-six-panel-cap-p']};
function strip(ids){return '<div class="strip">'+ids.filter(function(i){return HAVE[i]}).map(function(i){var p=BY[i.replace(/-[ap]$/,'')]||BY[WEARS[i]];
 return '<a href="'+(p?'#/p/'+p.id:'#/lookbook/'+LINES[lineOf(i)].route)+'">'+pic(i,{small:1})+num(p)+'<span>'+esc(p?p.name:CAP[i]||'Lookbook')+'</span></a>'}).join('')+'</div>'}
function shead(t,href,more){return '<div class="shd"><h2>'+esc(t)+'</h2>'+(href?'<a href="'+href+'">'+esc(more)+' <span aria-hidden="true">&#8594;</span></a>':'')+'</div>'}
function look(id,href){
 if(!HAVE[id])return '';
 var k=lineOf(id),w=BY[WEARS[id]];
 return '<a class="look rv" href="'+(href||(w?'#/p/'+w.id:'#/'+LINES[k].route))+'">'+pic(id,{small:1,alt:LINES[k].name+' lookbook: '+(CAP[id]||'')})+'<span>'+esc(CAP[id]||LINES[k].name)+(w&&!href?'<em>'+esc(w.name)+'</em>':'')+'</span></a>';
}
function looksOf(k){var o=MIX.filter(function(i){return lineOf(i)===k});return o.concat(C.campaign.filter(function(i){return /^look-/.test(i)&&lineOf(i)===k&&o.indexOf(i)<0})).filter(function(i){return HAVE[i]})} // a line's pictures, the strongest first
// pictures of one shape laid as a wall: one large, four small, one large the other way round (five fill two rows); fewer than five stand in one row
function mosaic(ids,href){
 var n=Math.floor(ids.length/5)*5,a=ids.slice(0,n),b=ids.slice(n);
 return (n?'<div class="mos">'+a.map(function(i){return look(i,href)}).join('')+'</div>':'')+(b.length>2||(!n&&b.length)?'<div class="four n'+b.length+'">'+b.map(function(i){return look(i,href)}).join('')+'</div>':'');
}
function closeUps(ids){var a=ids.map(function(i){return BY[i]}).filter(function(p){return p&&p.close&&HAVE[p.id+'-d']}); // rows of three, or none
 return a.length<ids.length?'':a.map(function(p){return '<a href="#/p/'+p.id+'">'+pic(p.id+'-d')+num(p)+'<span>'+esc(p.close)+'</span></a>'}).join('')}
function chips(items,label){
 return '<nav class="chips" aria-label="'+esc(label||'Filter')+'">'+items.map(function(i){var t=esc(i.label)+' <b>'+i.n+'</b>';
  return i.off?'<span class="chip off" aria-disabled="true">'+t+'</span>':'<a class="chip'+(i.on?' on" aria-current="true':'')+'" href="'+i.href+'">'+t+'</a>'}).join('')+'</nav>';
}
function joinForm(k){
 return '<form data-form="join" novalidate>'+
  '<label class="field"><span>Email</span><input type="email" name="email" autocomplete="email" required maxlength="254" placeholder="you@email.com"></label>'+
  '<div class="picks" role="group" aria-label="Designs" hidden>'+ORDER.map(function(x){return '<label><input type="checkbox" name="line" value="'+esc(LINES[x].name)+'"'+(!k||k===x?' checked':'')+'><span>'+esc(LINES[x].name)+'</span></label>'}).join('')+'</div>'+
  '<input class="hp" type="text" name="hp_ref" tabindex="-1" autocomplete="off" aria-hidden="true">'+
  '<button class="btn solid wide" type="submit">Put me on the list</button></form>'+
  '<p class="msg" role="status" aria-live="polite"></p><p class="fine">'+T.joinFine+' <a href="#/privacy">Privacy</a></p>';
}
function join(k,title,text){
 var bg=''; // the sign-up stands on plain grey, no picture (12/27)
 return '<section class="join plain" id="join">'+(bg?'<div class="jp">'+pic(bg,{sizes:'(max-width:980px) 100vw,58vw'})+'</div>':'')+'<div class="in rv"><i class="hc" aria-hidden="true"></i>'+
  '<span class="kicker">'+esc(T.joinKick)+'</span><h2 class="title sm">'+esc(title||'Hear first')+'</h2><p>'+(text||T.joinText)+'</p>'+joinForm(k)+'</div></section>';
}

/* ---------- pages ---------- */
/* 12/28, James: the first page is the mark, a few rare women's pieces (Angel), big pictures of the life that each open the pieces that belong to them
   ("shop that"), then a door into every line of the house. Nothing is renamed or removed: a scene is only a chosen group of pieces that already exist. */
var SCENES=[
 {id:'snow',kick:'Snow',name:'The Mountain',text:'Shells, puffers and wool for first lift and the cold walk home.',pic:'assets/sz/snow.webp',aim:'50% 50%',
  items:['rfs-snow-jacket-camo','rfs-balaclava-camo','rfs-shell-camo','rfs-snow-jacket-rose','rfs-balaclava-rose','rfs-snow-jacket','rfs-w-ridge-jacket','rfs-shell','sog-alpine-puffer','ang-snow-set','ang-snow-set-black','rfs-sz-w-snow-set','rfs-sz-w-snow-set-black','rfs-sz-ski-gloves','rfs-balaclava','rfs-sz-balaclava','rfs-sz-balaclava-oxblood','rfs-sz-balaclava-black-on-black','rfs-sz-balaclava-woodland','sog-beanie','sz-beanie','sz-crown-rose-watch-cap','sz-cap-set','sz-scarf','sog-thorn-thermal','rfs-tech-hoodie']},
 {id:'after-dark',kick:'The club',name:'After Dark',text:'For the table, the room and the drive back.',pic:'assets/sz/grandhall.webp',aim:'50% 40%',
  items:['sz-club-jacket','sog-sermon-coat','sog-outlaw-leather','sz-knit-polo','sog-cathedral-knit','sz-tonal-quarter-zip','sz-linen-overshirt','sog-dress-blues-varsity','ang-baby-tee-black','ang-shoulder-bag','ang-nameplate','sog-signet','sz-driving-gloves','sz-scarf','sz-club-raincoat','sz-letter-opener','sz-signet-ring','sz-lighter','sz-playing-cards']},
 {id:'coast',kick:'Salt water',name:'The Coast',text:'Swim, linen and shade for the boat and the long lunch.',pic:'assets/sz/marina.webp',aim:'50% 60%',
  items:['rfs-swim-short','rfs-sz-swim-short','sz-swim-short-black','sz-w-bikini','sz-towel','sz-w-crop-tank','sz-dad-cap','sz-camp-shirt','sz-linen-overshirt','sz-rib-tank','ang-crop-tank','ang-crop-tank-black','sz-cargo-short','sz-cargo-short-cream','sz-sweat-short','sz-bucket-hat','sz-six-panel-cap','rfs-shield','ang-shades','sz-canvas-tote','rfs-run-cap','ang-denim-mini']},
 {id:'pistola',kick:'Capsule',name:'Pistola',text:'The signature, and the pistol taken apart. A capsule within Son of God.',pic:'assets/sz/arches.webp',aim:'50% 30%',door:1,
  items:['sog-pistola-hoodie','sog-pistola-parts-ls','sog-pistola-parts-sog-ls','sog-pistola-ls','sog-pistola-ls-grey','sog-pistola-angel-ls','ang-pistola-ls','sog-pistola-work-pant','sog-pistola-balaclava']}];
/* v4.27, 12/28, James: "we're just shopping, like, sportswear, not necessarily, like, a brand." The store is shopped by the kind of clothes. A section is
   a chosen group of the pieces that exist, like a scene; nothing is renamed or removed for it. Sports leads with the Silenzio sport pieces. */
var isW=function(p){return p.line==='angel'||/-w-/.test(p.id)||/^ang-/.test(p.id)};
var SPORT=['rfs-sz-balaclava','rfs-sz-balaclava-oxblood','rfs-sz-balaclava-black-on-black','rfs-sz-balaclava-woodland','rfs-sz-ski-gloves','rfs-sz-warm-up-tracksuit','rfs-sz-warm-up-tracksuit-oxblood','rfs-sz-gym-tank','rfs-sz-training-long-sleeve','rfs-sz-swim-short','sz-swim-short-black',
 'rfs-sz-w-snow-set','rfs-sz-w-snow-set-black','ang-snow-set','ang-snow-set-black','sog-alpine-puffer','sog-balaclava','sz-sweat-short','sz-sweatpant','sz-zip-hoodie','sz-six-panel-cap'];
var sportOf={};SPORT.forEach(function(i){sportOf[i]=1});
SCENES.push(
 {id:'sports',kick:'Shop by',name:'Sports',text:'Snow, training and swim, in the same look as the rest.',pic:'assets/sz/snowrider.webp',aim:'58% 50%',door:1,sec:1,items:SPORT},
 {id:'streetwear',kick:'Shop by',name:'Streetwear',text:'Hoodies, tees, sweats, cargos and coats in black, oxblood and gold.',pic:'assets/sz/battle.webp',aim:'60% 50%',door:1,sec:1,
  items:PRODUCTS.filter(function(p){return (!isW(p)||p.unisex)&&!sportOf[p.id]&&p.cat!=='Accessories'}).map(function(p){return p.id})},
 {id:'womens',kick:'Shop by',name:'Women\u2019s',text:'A small run of pieces, designed with one woman in mind.',pic:'assets/sz/ballroom.webp',aim:'50% 55%',door:1,sec:1,
  items:PRODUCTS.filter(isW).map(function(p){return p.id})});
function sceneOf(id){for(var i=0;i<SCENES.length;i++)if(SCENES[i].id===id)return SCENES[i];return null}
function scenePieces(s){return s.items.map(function(i){return BY[i]}).filter(function(p){return p&&lead(p)})} // a colour of another piece never stands alone
var LNO={snow:'L01','after-dark':'L02',coast:'L03',pistola:'L04',sz:'L05',sog:'L06',angel:'L08',sports:'L09',streetwear:'L10',womens:'L11',acc:'L12'}; // L07 was Rich Fit Sick: not used again
function sceneDoor(s){var n=scenePieces(s).length;
 return '<a class="hx-scene rv" href="#/scene/'+s.id+'"><img class="lz" src="'+s.pic+'" style="--aim:'+s.aim+'" alt="" loading="lazy" decoding="async">'+lno(LNO[s.id]||'')+'<span class="in"><span class="kicker">'+esc(s.kick)+'</span><b>'+esc(s.name)+'</b><i>'+esc(s.text)+'</i><span class="cue">Shop this<em>'+n+' pieces</em><span aria-hidden="true">&#8594;</span></span></span></a>'}
function scenePage(id){var s=sceneOf(id);if(!s)return missing();var list=scenePieces(s),others=SCENES.filter(function(x){return x!==s&&!x.door&&scenePieces(x).length});
 return {key:'scene:'+id,theme:'sog',title:s.name,html:
  (s.id==='sports'?'<section class="sec tight hx-plain"><h1>'+esc(s.name)+'</h1></section>': // v4.39, his word: "I don't like this sports picture." The page opens straight on the pieces
  '<section class="hx-top"><img src="'+s.pic+'" style="--aim:'+s.aim+'" alt="" fetchpriority="high" decoding="async">'+lno(LNO[s.id]||'')+'<div class="in"><span class="kicker">'+esc(s.door?s.kick:'Shop the scene')+'</span><h1>'+esc(s.name)+'</h1><p>'+esc(s.text)+'</p></div></section>')+
  '<section class="sec hx-pieces">'+shead(list.length+' pieces','#/shop','Shop all')+'<div class="grid">'+list.map(function(p,n){return card(p,true,VIEW,n<4)}).join('')+'</div></section>'+
  '<section class="hx-scenes">'+shead('More of the life')+others.map(sceneDoor).join('')+'</section>'+join('')}}
function home(){
 var seen={};
 var tiles=[['New in','new','sog-script-hoodie-d'],['Hoodies','shop/all/'+slug(CATS[1]),'sog-crest-hoodie-d'],['Outerwear','shop/all/'+slug(CATS[2]),'sog-outlaw-leather-d'],['Tees','shop/all/'+slug(CATS[0]),'sog-official-tee-cream-p'],
  ['Accessories','shop/all/'+slug(CATS[5]),'sog-signet-p'],['Women\u2019s','scene/womens','ang-racing-jacket-p'],['Sports','scene/sports','rfs-sz-balaclava-p']].map(function(t){
  return '<a href="#/'+t[1]+'">'+pic(t[2],{sizes:'(max-width:760px) 50vw,33vw'})+'<span>'+t[0]+'</span></a>'}).join('');
 var pick=FRONT.map(function(i){return BY[i]}).filter(Boolean);pick.forEach(function(p){seen[p.id]=1});
 // the rare ones first: a few Angel pieces, shown large
 var ang=ANGELX.map(function(i){return BY[i]}).filter(Boolean).map(function(p,n){
  return '<a class="'+(n?'':'hx-big ')+'rv" href="#/p/'+p.id+'"><span class="ph cut"><img class="lz" src="assets/cut/'+p.id+'.webp" width="900" height="1125" alt="" '+(n?'loading="lazy" ':'')+'decoding="async">'+num(p)+'</span><span class="cap"><b>'+esc(p.name)+'</b><i>'+esc(p.colour[0])+'</i></span></a>'}).join('');
 var count=function(k){return PRODUCTS.filter(function(p){return p.line===k}).length};
 // v4.28, his word: "on the store, we need to have, like, the top section with Silencio." The Club Issue pieces, in the order of the Silenzio site, each with its crown
 var club=CLUB_ISSUE.map(function(i){return BY[i]}).filter(Boolean).map(function(p,n){return card(p,true,undefined,n<2)}).join('');
 // v4.27: the doors lead to kinds of clothes, not to brands
 var door=function(cls,href,pic,aim,no,small,name,text){return '<a class="hx-door rv '+cls+'" href="'+href+'"><img class="lz" src="'+pic+'" style="--aim:'+aim+'" alt="" loading="lazy" decoding="async">'+lno(no)+'<span class="in"><small>'+small+'</small><b>'+esc(name)+'</b><i>'+esc(text)+'</i><span class="cue">Enter<span aria-hidden="true">&#8594;</span></span></span></a>'};
 var doors=SCENES.filter(function(x){return x.sec}).map(function(x){return door('d-'+x.id,'#/scene/'+x.id,x.pic,x.aim,LNO[x.id],scenePieces(x).length+' pieces',x.name,x.text)}).join('')+
  door('d-acc','#/shop/all/'+slug(CATS[5]),'assets/sz/forum.webp','50% 50%',LNO.acc,PRODUCTS.filter(function(p){return p.cat===CATS[5]}).length+' pieces','Accessories','Gloves, caps, bags and the small things.');
 var designs=[['sz','Silenzio'],['angel','Angel'],['sog','Son of God']].filter(function(x){return LINES[x[0]]}).map(function(x){return '<a href="#/'+LINES[x[0]].route+'">'+lno(LNO[x[0]])+esc(x[1])+'<em>'+count(x[0])+'</em></a>'}).join('');
 var ps=sceneOf('pistola');
 if(ps&&scenePieces(ps).length)designs+='<a href="#/scene/pistola">'+lno(LNO.pistola)+'Pistola<em>'+scenePieces(ps).length+'</em></a>';
 if(0)doors+='<a class="hx-door rv d-pistola" href="#/scene/pistola"><img class="lz" src="'+ps.pic+'" style="--aim:'+ps.aim+'" alt="" loading="lazy" decoding="async">'+lno(LNO.pistola)+'<span class="in"><small>Capsule \u00b7 '+scenePieces(ps).length+' pieces</small><b>Pistola</b><i>'+esc(ps.text)+'</i><span class="cue">Enter<span aria-hidden="true">&#8594;</span></span></span></a>';
 var szAll=PRODUCTS.filter(function(p){return p.line==='sz'}),clubP=CLUB_ISSUE.map(function(i){return BY[i]}).filter(Boolean),restP=szAll.filter(function(p){return clubP.indexOf(p)<0});
 var bk=byKind(PRODUCTS),nAll=0;PRODUCTS.forEach(function(p){nAll+=(GRP[p.id]||[p.id]).length});
 var grid=function(l,first){return '<div class="grid">'+l.map(function(p,n){return card(p,true,undefined,first&&n<4)}).join('')+'</div>'};
 var others=designs.replace(/<a href="#\/silenzio">.*?<\/a>/,'')+'<a href="#/shop">Shop all<em>'+PRODUCTS.length+'</em></a>';
 return {key:'home',theme:'sog',title:'',html:
  '<section class="trio home short" id="hero"><div class="in"><h1>Son of God</h1><p><span class="by">by James Thomas</span></p></div></section>'+
  '<section class="sec hx-club" id="pieces"><h2 class="vh">Every piece</h2><p class="hx-line rv">'+PRODUCTS.length+' pieces \u00b7 Silenzio, Angel and Son of God \u00b7 <span class="clbk">'+clb({club:1},1)+'</span>Club Issue</p>'+ // v4.45: one quiet line, so the clothes show on the first screen
   bk.seps.map(function(x,i){var kp=KPIC[x.id];return (kp?'<div class="hx-band rv"><img class="lz" src="assets/sz/'+kp[0]+'.webp" style="object-position:'+kp[1]+'" alt="" loading="lazy" decoding="async"><h3 class="hx-kind" id="k-'+x.id+'"><i aria-hidden="true"></i>'+esc(x.label)+'<em>'+x.n+'</em></h3></div>':'<h3 class="hx-kind" id="k-'+x.id+'">'+esc(x.label)+'<em>'+x.n+'</em></h3>')+grid(bk.list.slice(x.at,x.at+x.n),i===0)}).join('')+'</section>'+
  join('')};
}
var ANGELX=['ang-racing-jacket','ang-cloud-hoodie','ang-snow-set','ang-velour-jacket']; // the Angel pieces the first page opens with
var HOMEBAND=['sog-outlaw-leather-p','ang-racing-jacket-p','rfs-moto-jersey-p','sog-dress-blues-varsity-p']; // the first thing on the store: four pieces, one from each line and one more of the house, each on its line's backdrop
var FRONT=['sog-crest-hoodie','sog-dress-blues-varsity','ang-racing-jacket','sog-official-tee-cream','rfs-shell','sog-outlaw-leather','ang-cloud-hoodie','rfs-moto-jersey','sog-script-sweatpant','ang-heaven-ringer'];

// worn or alone: only offered once the store has product photos of its own
function viewSwitch(){return '';
 if(!PRODUCTS.some(function(p){var ph=own(p);return ph&&ph!==p.img[0]}))return '';
 return '<span class="vw" role="group" aria-label="Show the pieces">'+[['alone','Product'],['worn','Worn']].map(function(v){return '<button type="button" data-view="'+v[0]+'" aria-pressed="'+(VIEW===v[0])+'">'+v[1]+'</button>'}).join('')+'</span>';
}
// the last row of a grid ends full: pictures of the clothes worn, as many as the columns of this screen leave open (4, 3 or 2 columns: .endt in store.css).
// Where a page has too few pictures left, one tile of the house's own paper takes all the open places (s2, s3 = how many)
function endTiles(n,k,items){ // items = the page shows these pieces only, so only a look that shows one of them may stand there
 if(n<3)return '';
 var open=[4,3,2].map(function(c){return(c-n%c)%c}),a=left(k?looksOf(k):MIX).filter(function(i){return !items||items.indexOf(WEARS[i])>-1}).slice(-Math.max.apply(0,open)||99),l=k||'sog';
 return [4,3,2].map(function(q,x){return open[x]>a.length?'<a class="endt pap rv t-'+l+' c'+q+' s'+open[x]+'" href="#/lookbook/'+LINES[l].route+'"><span>'+crest(l,{lazy:1,tint:l==='angel'?'cherry':''})+'<b class="title sm">The lookbook</b></span></a>':''}).join('')+a.map(function(i,j){
  var c=[4,3,2].filter(function(q,x){return j<open[x]&&a.length>=open[x]}).map(function(q){return ' c'+q}).join('');
  return c&&Math.max.apply(0,open)?'<a class="endt rv'+c+'" href="#/lookbook/'+LINES[lineOf(i)].route+'"><div class="ph">'+pic(i,{small:1})+'</div><div class="meta"><h3>'+esc(CAP[i]||LINES[lineOf(i)].name)+'</h3><p>Lookbook</p></div></a>':''}).join('');
}
function closeRow(res,n,k,items){return res.replace('<!--end-->','')} // after everything on the page that needs a certain picture has taken it
var COLS=4;
// v4.34, his word: "organize all these things by the style... if there's pants, they go together in order". Every list stands by kind of piece; inside a kind the Club Issue pieces first, then by number
var KINDS=[['sets','Full Sets'],['hoodies','Hoodies'],['jackets','Jackets'],['pants','Bottoms'],['tees','Tops'],['hats','Hats and gloves'],['under','Underwear and socks'],['acc','Accessories']];
var KPIC={hoodies:['battle','50% 40%'],jackets:['castle','50% 40%'],pants:['arches','50% 30%'],tees:['marina','50% 46%'],hats:['hall','50% 30%'],under:['ballroom','50% 34%'],acc:['forum','50% 40%']}; // v4.47, his word: "really cool branding images, like the Silencio branding on there": each kind opens on a painted scene // v4.44: few headings; a kind with one piece joins its neighbour
var KIND_NO={hoodies:'W35 W01 W02 W17 W04 W03 SZ05 AN10',jackets:'W05 W18 U02 SZ06 SZ07 AN12 AN05',pants:'W11 W06 W28 SZ04 U09 SZ01 SZ02 SZ03 U15 S09 AN06 AN09 AN11 AN14 AN21 S12 AN13',sets:'W15 W12 W13 W19 W14 W09 W10 W16 AN23 AN25',tees:'S01 S02 S05 S06 S10 S13 U01 U04 AN03 AN04 AN22 AN24 S11 U10 U11 SZ12 SZ13 SZ14 SZ15 SZ16 SZ17',hats:'W27 W29 W30 W32 W07 W31 W34 W24 W25 W26 SZ08 SZ09 SZ10 SZ11',under:'SZ18 SZ19 SZ20 SZ21 SZ22 SZ23 SZ24 SZ25 SZ26 SZ27 SZ28 SZ29 SZ30 G05',acc:'U07 G07 W08 S08 S15 G02 G03 G04'};
var KOF={};Object.keys(KIND_NO).forEach(function(k){KIND_NO[k].split(' ').forEach(function(n){KOF[n]=k})});
function kindOf(p){if(KOF[p.no])return KOF[p.no];var n=p.name.toLowerCase(),c=p.cat;
 if(c===CATS[1])return 'hoodies';if(c===CATS[2])return 'jackets';if(c===CATS[3])return 'pants';if(c===CATS[4])return 'sets';if(c===CATS[0])return 'tees';
 return /glove|\b(cap|beanie|balaclava|hat)\b/.test(n)?'hats':'acc'}
function noKey(p){var m=/^([A-Z]+)(\d+)/.exec(p.no||'');return m?[m[1],+m[2]]:['ZZ',0]}
function byKind(list){var o=[],seps=[];KINDS.forEach(function(k){var l=list.filter(function(p){return kindOf(p)===k[0]}).sort(function(a,b){if(!a.top!==!b.top)return a.top?-1:1;var la=a.line==='angel',lb=b.line==='angel';if(la!==lb)return la?1:-1;if(!!a.club!==!!b.club)return a.club?-1:1;if(a.club&&b.club)return a.club-b.club;var x=noKey(a),y=noKey(b);return x[0]<y[0]?-1:x[0]>y[0]?1:x[1]-y[1]});
 if(l.length){seps.push({at:o.length,label:k[1],n:l.length,id:k[0]});o=o.concat(l)}});return{list:o,seps:seps}}
function results(list,mixed,bannerLine,top,sep){ // top = the listing opens the page, so its first row is asked for at once. sep = {at,label}: the list comes in its own order, with a divider before piece number at
 var out=list.map(function(p,n){return card(p,mixed,VIEW,top&&n<4)});
 if(!sep)list=photoFirst(list);out=list.map(function(p,n){return card(p,mixed,VIEW,top&&n<5)});
 if(sep&&sep.length!==undefined){sep.slice().reverse().forEach(function(x){out.splice(x.at,0,'<p class="gsep kd'+(x.at?'':' k0')+'" id="k-'+x.id+'">'+esc(x.label)+'<em>'+x.n+'</em></p>')})}
 else if(sep&&sep.at>0&&sep.at<out.length)out.splice(sep.at,0,'<p class="gsep">'+esc(sep.label)+'</p>');
 if(0){
  var im=left(WIDE.banner[bannerLine]||[])[0]; // only a picture that does not stand on the page yet
  if(im)out.splice(8,0,'<div class="banner rv">'+pic(im,{sizes:'100vw',alt:LINES[bannerLine].name+' campaign'})+'<div class="in"><span class="q">'+esc(COPY[bannerLine].quote)+'</span></div></div>');
 }
 return '<div id="results"><h2 class="vh">Pieces</h2><div class="rbar"><p class="count">'+list.length+(list.length===1?' piece':' pieces')+'</p><button class="fb" type="button" data-act="filter">Filter</button>'+viewSwitch()+'<span class="dens" role="group" aria-label="Pieces in a row">'+[3,4,5].map(function(n){return '<button type="button" data-cols="'+n+'" aria-pressed="'+(n===COLS)+'" aria-label="'+n+' in a row">'+'<i></i>'.repeat(n)+'</button>'}).join('')+'</span></div><div class="grid" style="--cols:'+COLS+'">'+out.join('')+'<!--end--></div></div>';
}

/* the film of a line: its poster stands on the page; it plays when it is asked to, once, with its sound (the cuts are fast, so it never starts by itself) */
var FILM={sog:'hero-sog-2',angel:'hero-angel-2',rfs:HAVE['hero-rfs-3']?'hero-rfs-3':'hero-rfs-2'}; // the picture on each poster (POSTER in backend/make-film.py): linePage marks it as shown before the pieces are drawn, so it does not come again on the same page
function film(k){if(!FILM[k])return '';var n=esc(LINES[k].name),a='assets/film/'+k+'-';
 return '<section class="film" data-film="'+k+'" data-pic="'+FILM[k]+'" aria-label="The '+n+' film"><picture><source media="(max-width:760px)" srcset="'+a+'t.jpg" width="900" height="1600"><img src="'+a+'w.jpg" width="1600" height="900" alt="The '+n+' film" loading="lazy" decoding="async"></picture>'+
  '<div class="fin"><button type="button" class="btn solid" data-act="film"><i class="fic" aria-hidden="true"></i>Play the film</button><p>Nine seconds, with sound. Fast cuts.</p></div></section>'}
var filmOff=null; // stops the film that is playing; a new page calls it first, so no sound runs on without a picture
function playFilm(b){var s=b.closest('.film');if(!s)return;var k=s.getAttribute('data-film'),url='assets/film/'+k+'-'+(window.matchMedia&&matchMedia('(max-width:760px)').matches?'t':'w')+'.mp4',v=document.createElement('video'),again=false,ran=false,made='';
 var off=function(){filmOff=null;v.onerror=v.onended=null;v.pause();v.remove();s.classList.remove('on');if(made)URL.revokeObjectURL(made);made=''};
 var done=function(){var there=document.activeElement===v;off();b.lastChild.textContent=ran?'Play it again':'Play the film';if(!ran)live('The film did not load. Please try again.');if(there)b.focus({preventScroll:true})};
 if(filmOff)filmOff();filmOff=off;
 v.controls=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('aria-label',LINES[k].name+' film');v.poster=url.replace('.mp4','.jpg');v.onplaying=function(){ran=true};v.onended=done;
 // a server that hands the file out only whole (some browsers will not play that): fetch it first, then play it from here
 v.onerror=function(){if(again||!window.fetch){done();return}again=true;fetch(url).then(function(r){return r.ok?r.blob():Promise.reject()}).then(function(x){if(filmOff!==off)return;made=URL.createObjectURL(new Blob([x],{type:'video/mp4'}));v.src=made;var q=v.play();if(q&&q.catch)q.catch(function(){})}).catch(function(){if(filmOff===off)done()})};
 v.src=url;s.appendChild(v);s.classList.add('on');var q=v.play();if(q&&q.catch)q.catch(function(){});v.focus({preventScroll:true})}
var BAND={sz:['sz-club-hoodie-p','sz-club-jacket-p','sz-zip-hoodie-p','sz-cargo-pant-p'],sog:['sog-sermon-coat-p','sog-cathedral-knit-p','sog-script-crew-p','sog-official-sweatpant-p'],angel:['ang-racing-jacket-p','ang-cloud-hoodie-p','ang-heaven-ringer-p','ang-velour-jacket-p'],rfs:['rfs-shell-p','rfs-moto-jersey-p','rfs-stringer-p','rfs-tech-hoodie-p']}; // the product photos of a line side by side on its own backdrop
// 12/28 v4.15, his word on Rich Fit Sick: snow jackets, white camo, athletic wear, balaclavas and camo, and the house pattern lead; the pieces he did not want up front stay on the page under "Earlier pieces". Nothing is taken off.
// 12/28 v4.16, his word: "all the stuff that's on the club issue obviously is in the store". v4.20, again: "Make sure all the things that are on the Silencio member stuff, all of that is in the store." The sixteen pieces on the Silenzio site's store page (v5.56), in its own order; they open the Silenzio line here.
var CLUB_ISSUE=PRODUCTS.filter(function(p){return p.club}).sort(function(a,b){return a.club-b.club}).map(function(p){return p.id}); // v4.28: read from the shared record (brand/sync-pieces.py), no longer a list kept here by hand
var RFS_LEAD=['rfs-snow-jacket-camo','rfs-balaclava-camo','rfs-shell-camo','rfs-snow-jacket-rose','rfs-balaclava-rose','rfs-snow-jacket','rfs-balaclava','rfs-w-ridge-jacket','rfs-shell','rfs-sz-balaclava-woodland','rfs-sz-balaclava','rfs-sz-balaclava-oxblood','rfs-sz-balaclava-black-on-black','rfs-sz-ski-gloves','rfs-sz-warm-up-tracksuit','rfs-sz-warm-up-tracksuit-oxblood','rfs-sz-training-long-sleeve','rfs-sz-gym-tank','rfs-compression-ls','rfs-w-bra','rfs-w-legging'];
function linePage(k,catSlug){
 var ln=LINES[k],c=COPY[k],list=lineList(k).concat(k==='sz'?PRODUCTS.filter(function(p){return p.line!=='sz'&&CLUB_ISSUE.indexOf(p.id)>=0}):[]); // the Silenzio line also shows the Club Issue pieces that are filed under RFS (balaclava, ski gloves, the two tracksuits)
 var cats=CATS.filter(function(x){return list.some(function(p){return p.cat===x})});
 var cur=cats.filter(function(x){return slug(x)===catSlug})[0]||'';
 var shown=cur?list.filter(function(p){return p.cat===cur}):list;
 
 var items=[{label:'All',n:list.length,href:'#/'+ln.route,on:!cur}].concat(cats.map(function(x){return{label:x,n:list.filter(function(p){return p.cat===x}).length,href:'#/'+ln.route+'/'+slug(x),on:x===cur}}));
 var sep=null;if(k==='sz'&&!cur){var cl=CLUB_ISSUE.map(function(i){return BY[i]}).filter(Boolean),other=list.filter(function(p){return cl.indexOf(p)<0});var bk=byKind(list);shown=bk.list;sep=bk.seps}
 if(k==='rfs'&&!cur){var lead=RFS_LEAD.map(function(i){return BY[i]}).filter(function(p){return p&&p.line==='rfs'&&GRP_LEAD(p)}),rest=list.filter(function(p){return lead.indexOf(p)<0});shown=lead.concat(rest);sep={at:lead.length,label:'Earlier pieces'}}
 var res=results(shown,false,cur?'':k,0,sep),res=closeRow(res,shown.length,k); // a page opened on one type goes straight to its pieces. The pieces are drawn first: their pictures are fixed, the others can choose
 return {key:'line:'+k,theme:k,title:ln.name+' · '+(cur||ln.long||ln.tag),html:
  '<section class="trio '+k+'"><div class="ts" aria-hidden="true">'+(k==='rfs'?'<img class="lz" src="assets/sz/snowrider.webp" width="1536" height="1024" alt="" fetchpriority="high" decoding="async">':BAND[k].filter(function(i){return HAVE[i]}).map(function(i,n){var q=pof(i);return pic(i,{eager:n===0,now:1,sizes:'(max-width:760px) 50vw,25vw'})+(q&&q.no?'<span class="no q'+n+'">'+esc(q.no)+'</span>':'')}).join(''))+'</div><div class="in"><h1>'+esc(ln.name)+'</h1><p>'+esc(ln.line)+'</p><button class="btn solid" type="button" data-act="pieces">Shop '+list.length+' pieces</button></div></section>'+
  '<section class="sec tight" id="pieces">'+shead(cur||'The pieces')+'<div class="shopl"><div id="chipwrap">'+chips(items,'Filter by type')+'</div>'+res+'</div></section>'+
  (0&&(LIFE[k]||[]).some(function(i){return HAVE[i]})?'<section class="sec wide">'+shead('The small things','#/'+ln.route+'/'+slug(CATS[5]),'Accessories')+strip(LIFE[k])+'</section>':'')+
  join(k)};
}

function shop(a,b){
 var k=ROUTE[a]||'',cat=k?b:(a==='all'?b:a);
 var base=k?PRODUCTS.filter(function(p){return p.line===k}):PRODUCTS;
 var cats=CATS.filter(function(x){return base.some(function(p){return p.cat===x})});
 var cur=cats.filter(function(x){return slug(x)===cat})[0]||'';
 var shown=cur?base.filter(function(p){return p.cat===cur}):base;
 var bkS=byKind(shown);shown=bkS.list; // v4.34: by kind of piece, Club Issue first inside each kind
 var pre='#/shop/'+(k?LINES[k].route:'all');
 // each row counts inside the other row's choice, so a chip's number is what its page shows; a line with none of the chosen type is shown but is not a link
 var within=function(x){return PRODUCTS.filter(function(p){return(!x||p.line===x)&&(!cur||p.cat===cur)}).length};
 var r1=[{label:'All designs',n:within(''),href:'#/shop'+(cur?'/all/'+slug(cur):''),on:!k}].concat(ORDER.map(function(x){var n=within(x);
  return{label:LINES[x].name,n:n,href:'#/shop/'+LINES[x].route+(cur?'/'+slug(cur):''),on:x===k,off:!n}}));
 var r2=[{label:'Everything',n:base.length,href:k?pre:'#/shop',on:!cur}].concat(cats.map(function(x){return{label:x,n:base.filter(function(p){return p.cat===x}).length,href:pre+'/'+slug(x),on:x===cur}}));
 return {key:'shop',theme:'sog',title:[k?LINES[k].name:'',cur,'Shop all'].filter(Boolean).join(' · '),html:
  '<section class="sec tight shoptop">'+head('Drop 01','Shop all',PRODUCTS.length+T.shopLede,'h1')+
  '<div class="shopl"><div id="chipwrap">'+chips(r1,'Filter by design')+chips(r2,'Filter by type')+'</div>'+closeRow(results(shown,true,'',1,bkS.seps),shown.length,k)+'</div></section>'+join('')};
}

var SEEN='sog-seen';
function seenList(){try{var v=JSON.parse(sessionStorage.getItem(SEEN)||'[]');return Array.isArray(v)?v.filter(function(i){return typeof i==='string'&&BY[i]}):[]}catch(e){return []}}
function seenBefore(id){return seenList().filter(function(i){return i!==id}).map(function(i){return BY[i]})}
function saw(id){try{sessionStorage.setItem(SEEN,JSON.stringify([id].concat(seenList().filter(function(i){return i!==id})).slice(0,12)))}catch(e){}}
function product(id){
 var p=BY[id];if(!p)return missing();
 var ln=LINES[p.line],k=p.line;
 if(!sel[id]&&p.sizes.length===1)sel[id]=p.sizes[0];
 var sizeLab=p.cat==='Accessories'&&p.sizes.length>1&&p.sizes.every(function(s){return /^\d+(\.5)?$/.test(s)})?'US ring size':'Size'; // the ring is sized in US ring sizes
 var ph=own(p),ph2=own2(p),side=FLAT[p.id]||'front',figs=shots(p).map(function(i,n){var alone=(i===ph||i===ph2)&&i!==p.img[0];var of=ph2&&(alone||i===ph||i===ph2)?', '+(i===ph?side:side==='back'?'front':'back'):'',drawn=i===ph2&&p.photo2Drawn,what=drawn?'Design drawing':'Product photo',alt=full(p)+', '+p.colour[0]+(drawn?': design drawing'+of:alone||of?': product photo'+of:n?', second view':'');
  return '<figure'+(alone||of?' class="pp"':'')+'>'+closer(pic(i,{eager:n===0,sizes:'(max-width:980px) 86vw,33vw',alt:alt}),alt,what+of)+num(p)+(drawn?'<figcaption>Design drawing · back</figcaption>':'')+'</figure>'});
 if(p.close&&HAVE[p.id+'-d'])figs.push('<figure class="cu">'+closer(pic(p.id+'-d',{sizes:'(max-width:980px) 86vw,33vw',alt:full(p)+' up close: '+p.close}),full(p)+' up close: '+p.close,'Up close')+'<figcaption>'+esc(p.close)+'</figcaption></figure>');
 var fl=figs.length?'':flat(p,{eager:1}); // the drawing stands in only for a piece without a picture
 if(fl){
  figs.push('<figure class="spec"><div><span class="kicker">Design notes</span><p class="st">'+esc(p.art)+'</p><dl><dt>Color</dt><dd><i class="sw" style="background:'+esc(p.colour[1])+'"></i> '+esc(p.colour[0])+'</dd><dt>Fabric</dt><dd>'+esc(p.fabric)+'</dd><dt>Fit</dt><dd>'+esc(p.fit)+'</dd><dt>Style</dt><dd>'+esc(p.code)+'</dd></dl></div></figure>');
  figs.push('<figure class="fl">'+closer(fl,full(p)+', '+p.colour[0]+': design drawing, '+FLAT[p.id],'Design drawing, '+FLAT[p.id])+'<figcaption>Design drawing · '+esc(FLAT[p.id])+'</figcaption></figure>');
 }
 if(!figs.length)figs=['<figure><span class="none" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:var(--dim);letter-spacing:.2em;text-transform:uppercase;font-size:12px">Picture coming</span></figure>'];
 var others=PRODUCTS.filter(function(x){return x.line===k&&x.id!==id});
 var half=(p.mates||[]).map(function(i){return BY[i]}).filter(Boolean),pick=[],seen={};seen[p.cat]=1; // the other half of a set stands beside the sizes already
 half.forEach(function(x){seen[x.cat]=1});
 (P.colls||[]).forEach(function(c){if(c.items.indexOf(id)>-1)c.items.forEach(function(i){var x=BY[i];if(x&&x!==p&&pick.length<4&&!seen[x.cat]&&half.indexOf(x)<0){seen[x.cat]=1;pick.push(x)}})}); // first what stands in the same collection
 others.forEach(function(x){if(pick.length<4&&!seen[x.cat]&&half.indexOf(x)<0){seen[x.cat]=1;pick.push(x)}});
 others.forEach(function(x){if(pick.length<4&&pick.indexOf(x)<0&&half.indexOf(x)<0)pick.push(x)});
 pick=pick.filter(function(x){return lead(x)&&(!GRP[id]||GRP[id].indexOf(x.id)<0)});
 // the same piece in another colour, the other half of a set, the collections it stands in, how to look after it, and what was opened before it
 var twins=GRP[id]?[]:others.filter(function(x){return x.name===p.name}),mates=(p.mates||[]).map(function(i){return BY[i]}).filter(function(x){return x&&x.id!==id});
 var inc=(P.colls||[]).filter(function(c){return c.items.indexOf(id)>-1}),wash=P.careText?P.careText(p):'',before=seenBefore(id).filter(function(x){return x.line===k&&pick.indexOf(x)<0&&half.indexOf(x)<0});
 return {key:'p:'+id,theme:k,title:GRP[id]?gname(p)+', '+pickLab(p):p.name+', '+p.colour[0],html:
  '<nav class="crumbs" aria-label="You are here"><a class="bk" href="#/" data-back>Back</a><span>/</span><a href="#/">All pieces</a></nav>'+
  '<section class="pdp"><div class="gl"><div class="gal'+(figs.length===1?' one':'')+'">'+figs.join('')+'</div>'+(C.maker?'':'<p class="gnote">Pictures are design previews of Drop 01.</p>')+'</div>'+
  '<div class="info"><span class="kicker">Son of God'+(k==='sog'?'':' · '+esc(ln.name))+'</span><h1>'+esc(GRP[id]?gname(p):p.name)+'</h1>'+
   '<div class="row"><span class="code">'+(p.no?'<b class="pno">'+esc(p.no)+'</b>':'')+(/^RFS-/.test(p.code)?'':esc(p.code))+'</span>'+(p.club?'<span class="pclub">'+clb(p,1)+'Club Issue</span>':'')+(p.unisex?'<span class="pclub">Unisex</span>':'')+'<span><i class="sw" style="background:'+esc(p.colour[1])+'"></i> '+esc(p.colour[0])+'</span></div>'+
   (OPEN?'<p class="price" id="price">'+esc(priceLine(p,sel[id]))+'</p>':'')+
   '<p class="story">'+esc(p.story)+'</p>'+
   (GRP[id]?'<div class="stys" role="group" aria-label="Pick a style"><span class="sth">'+(STY[id]?'Style':'Colour')+'<b>'+esc(pickLab(p))+'</b></span><div class="str">'+GRP[id].map(function(i){var x=BY[i];return '<a href="#/p/'+x.id+'"'+(x===p?' class="on" aria-current="true"':'')+'><span class="stp">'+(pic(own(x)||x.img[0],{small:1,alt:''})||'')+'</span><span class="stl">'+esc(pickLab(x))+'</span>'+'</a>'}).join('')+'</div></div>':
   twins.length?'<div class="twins"><span>Also in</span>'+twins.map(function(x){return '<a href="#/p/'+x.id+'"><i class="sw" style="background:'+esc(x.colour[1])+'"></i> '+esc(x.colour[0])+' '+ni(x)+'</a>'}).join('')+'</div>':'')+
   '<div class="lab"><span>'+sizeLab+'</span><a href="#/size">Size guide</a></div>'+
   '<div class="sizes" role="group" aria-label="'+sizeLab+'">'+p.sizes.map(function(s){return sizeBtn(p,s)}).join('')+'</div>'+
   (OPEN?'<p class="msg sizemsg" id="sizemsg" role="status" aria-live="polite"></p>':'')+
   '<button class="btn solid wide" type="button" data-add="'+esc(id)+'" style="margin-top:8px">'+addLabel(id)+'</button>'+
   (OPEN?'<p class="note">You pay at checkout, which is run by Shopify. '+policies()+'</p>'
    :'<p class="note">No payment and no account. The price is announced when the drop opens, and your list hears first.</p>')+
   (mates.length?'<div class="mates"><span class="mh">Wear it as a set</span>'+mates.map(function(x){return '<a class="mt" href="#/p/'+x.id+'"><span class="th">'+(pic(own(x)||x.img[0],{small:1,alt:''})||flat(x,{small:1,alt:''}))+'</span><span><b>'+ni(x)+esc(x.name)+'</b><i>'+esc(x.colour[0])+'</i></span></a>'}).join('')+'<a class="ms" href="#/sets/'+ln.route+'">Pick sizes for the set</a></div>':'')+
   '<details class="acc" open><summary>Details</summary><div><ul>'+p.details.map(function(d){return '<li>'+esc(d)+'</li>'}).join('')+'</ul></div></details>'+
   '<details class="acc"><summary>Fit and fabric</summary><div><dl><dt>Fit</dt><dd>'+esc(p.fit)+'</dd><dt>Fabric</dt><dd>'+esc(p.fabric)+'</dd><dt>Color</dt><dd>'+esc(p.colour[0])+'</dd><dt>Artwork</dt><dd>'+esc(p.art)+'</dd></dl>'+(C.maker?'':'<p class="fine">Final fabric and measurements are confirmed when the drop opens.</p>')+'</div></details>'+
   (wash?'<details class="acc"><summary>Care</summary><div><p>'+esc(wash)+'</p><p class="fine">The label in the piece is the final word. <a href="#/care">All care</a></p></div></details>':'')+
   (OPEN?'<details class="acc"><summary>Delivery and returns</summary><div><p>Prices are in '+esc(SHOP.currency||'USD')+'. Delivery options and cost are shown at checkout, before you pay.</p><p class="fine">'+policies()+'</p></div></details>'
    :'<details class="acc"><summary>Price and delivery</summary><div><p>Prices, delivery and returns are published with the drop, before anything is charged. Adding a piece to your list costs nothing and commits you to nothing.</p><p class="fine"><a href="#/delivery">Delivery and returns</a></p></div></details>')+
   '<div class="pend">'+(inc.length?'<p class="inc"><span>In</span>'+inc.map(function(c){return '<a href="#/c/'+c.id+'">'+esc(c.name)+'</a>'}).join('')+'</p>':'')+'<span class="pa"><a class="plain" href="#/contact/'+esc(id)+'">Ask about this piece</a><button type="button" class="plain" data-copy>Copy link</button></span></div>'+
  '</div></section>'+
  '<div class="buy" id="buy" aria-hidden="true"><span><b>'+esc(GRP[id]?gname(p):p.name)+'</b><i>'+esc(GRP[id]?pickLab(p):p.colour[0])+'</i></span><button class="btn solid" type="button" tabindex="-1" data-buy="'+esc(id)+'">'+addLabel(id)+'</button></div>'+
  (pick.length?'<section class="sec">'+head(ln.name,k==='rfs'?'Run it with':'Wear it with','')+'<div class="grid">'+pick.map(function(x){return card(x,false)}).join('')+'</div></section>':'')+
  (before.length>1?'<section class="sec tight seen">'+head('You looked at','Seen before','')+'<div class="grid">'+before.filter(lead).slice(0,4).map(function(x){return card(x,true)}).join('')+'</div></section>':'')+
  join(k)};
}

function lookbook(which){
 var one=ROUTE[which]||'';
 var chaps=(one?[one]:ORDER.filter(function(k){return looksOf(k).length||k!=='sz'})).map(function(k){
  var c=COPY[k],ln=LINES[k],a=wideOf('book',k),bs=['hero-'+k+'-3','hero-'+k,'hero-'+k+'-2','hero-'+k+'-4'].filter(function(i){return HAVE[i]&&i!==a&&!SHOWN[i]}),L=looksOf(k);if(k==='angel'&&one&&bs.slice(0,3).indexOf('hero-angel')>-1)L=L.filter(function(i){return i!=='look-angel-1'}); // the same two girls
  var wide=function(id,t){return id?'<div class="wide two">'+pic(id,{sizes:'max(100vw,605px)',alt:ln.name+' campaign'})+'<div><span class="sub">'+esc(t)+'</span></div></div>':''};
  var top='<div class="wide">'+(a?pic(a,{eager:one?1:0,sizes:'max(100vw,605px)',alt:ln.name+' campaign'}):'')+'<div>'+lockup(k,'m',c.chapter+' · '+ln.tag)+'</div></div>';
  var body=one?mosaic(L.slice(0,5))+wide(bs[0],c.quote)+mosaic(L.slice(5,10))+wide(bs[1],ln.tag+', '+c.chapter.toLowerCase())+mosaic(L.slice(10,15))+wide(bs[2],ln.long||c.hero)
   :'<div class="four n'+Math.min(4,L.length)+'">'+L.slice(0,4).map(function(i){return look(i)}).join('')+'</div>'+wide(bs[0],c.quote);
  return '<section class="chap paper t-'+k+'"><h2 class="vh">'+esc(ln.name)+'</h2>'+top+body+'<div class="end btns mid">'+(one?'':'<a class="btn" href="#/lookbook/'+ln.route+'">The whole chapter</a>')+'<a class="btn solid" href="#/'+ln.route+'">'+esc(c.shop)+'</a></div></section>';
 }).join('');
 var others=one?'<section class="sec tight"><div class="btns mid">'+ORDER.filter(function(k){return k!==one}).map(function(k){return '<a class="btn" href="#/lookbook/'+LINES[k].route+'">'+esc(COPY[k].chapter+' · '+LINES[k].name)+'</a>'}).join('')+'</div></section>':'';
 return {key:'lookbook:'+one,theme:one||'sog',title:'Lookbook'+(one?' · '+LINES[one].name:''),html:(one?'<h1 class="vh">Lookbook, '+esc(LINES[one].name)+'</h1>':'<section class="sec tight" style="padding-bottom:30px">'+head('Drop 01','Lookbook','','h1')+'</section>')+chaps+(one?film(one):'')+others+join(one)};
}

// open store: how buying works (stands where "Your list" is explained in first access)
function buying(){
 return '<section class="sec" id="reserve">'+head('How it works','Buying','Pick your size, add it to your bag and check out.')+
  '<div class="steps"><div class="step rv"><b>1</b><h3>Pick your pieces</h3><p>Open any piece and choose your size.</p></div>'+
  '<div class="step rv"><b>2</b><h3>Add to bag</h3><p>Your bag keeps your pieces while you look around.</p></div>'+
  '<div class="step rv"><b>3</b><h3>Check out</h3><p>You pay at our checkout, which is run by Shopify. '+policies()+'</p></div></div></section>'}
function about(anchor){
 var im=wideOf('house')||firstHave(['sog-crest-hoodie-d']),pl=once(['look-sog-6','look-sog-7','look-sog-2','look-sog-1']);
 var tri=ORDER.map(function(k){var ln=LINES[k];
  return '<div class="paper t-'+k+'">'+lockup(k,'m','',k==='angel')+'<span class="kicker">'+esc(ln.tag)+'</span><p>'+esc(ln.line)+'</p><a class="btn" href="#/'+ln.route+'">'+esc(COPY[k].shop)+'</a></div>'}).join('');
 return {key:'about',theme:'sog',title:'The house',anchor:anchor==='reserve'?'reserve':'',html:
  '<section class="lhero at-l hs">'+(im?pic(im,{eager:1,sizes:FULL,alt:'The Son of God crest, stitched in gold'}):'')+'<div class="in"><i class="hc" aria-hidden="true"></i><span class="k">Established 2015</span><h1 class="title">The house</h1><p>Son of God® is the clothing of James Thomas.</p></div></section>'+
  '<section class="sec abt"><div class="cstg">'+(pl?'<figure class="plate rv"><span>'+pic(pl,{sizes:'(max-width:980px) 90vw,520px',alt:CAP[pl]||'Son of God campaign'})+'</span><figcaption><b>Plate III</b>'+esc(CAP[pl]||'')+'</figcaption></figure>':'<div class="cimg rv">'+crest('sog',{big:1,lazy:1})+'</div>')+
   '<div class="ctx rv"><span class="kicker">Since 2015</span><h2 class="title sm">One brand</h2><p>The clothes for the trips, and the clothes we actually wear.</p>'+
   '<dl class="parts"><div><dt>Son of God</dt><dd>For men.</dd></div><div><dt>Angel</dt><dd>For women.</dd></div><div><dt>Silenzio</dt><dd>A private members club.</dd></div></dl>'+
   '<div class="btns"><a class="btn solid" href="#/crest">Read the crest</a><a class="btn" href="#/drops">The drops</a></div></div></div></section>'+
  '<section class="tri">'+tri+'</section>'+
  (OPEN?buying():'<section class="sec" id="reserve">'+head('How it works','The list','No prices yet, on purpose. Build your list now and hear first when Drop 01 opens.')+
   '<div class="steps"><div class="step rv"><b>1</b><h3>Pick your pieces</h3><p>Open any piece, choose your size and add it to your list.</p></div>'+
   '<div class="step rv"><b>2</b><h3>Send your list</h3><p>One email address. No payment, no account.</p></div>'+
   '<div class="step rv"><b>3</b><h3>Hear first</h3><p>When Drop 01 opens, the list hears first. One email.</p></div></div><div class="btns mid more"><a class="btn" href="#/order">How the list works</a></div></section>')+
  join('')};
}

function notify(){
 return {key:'notify',theme:'sog',title:T.joinKick,html:'<h1 class="vh">'+T.joinKick+'</h1>'+join('','',T.joinText)+
  (OPEN?'<section class="sec">'+head('Drop 01','Open now','')+'<div class="btns" style="justify-content:center"><a class="btn" href="#/shop">Shop all</a></div></section>'
   :DOORS?'':'<section class="sec">'+head('Want specific pieces?','Build a list','Add pieces and sizes to your list and send it instead.')+'<div class="btns" style="justify-content:center"><a class="btn" href="#/shop">Shop all</a></div></section>')};
}

function cm(v){return String(v).split('–').map(function(x){return Math.round(parseFloat(x)*2.54)}).join('–')}
function table(cap,cols,rows,mm){ // body sizes in inches with centimetres beside them; mm = the numbers are millimetres
 return '<div class="tablewrap rv"><table><caption>'+esc(cap)+'</caption><thead><tr>'+cols.map(function(c){return '<th scope="col">'+esc(c)+'</th>'}).join('')+'</tr></thead><tbody>'+
  rows.map(function(r){return '<tr>'+r.map(function(v,i){return i?'<td>'+esc(v)+(mm?' mm':' in <span class="cm">'+cm(v)+' cm</span>')+'</td>':'<th scope="row">'+esc(v)+'</th>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>';
}
function size(){
 return {key:'size',theme:'sog',title:'Size guide',html:'<section class="sec tight">'+head('Help','Size guide',OPEN?'Body measurements. Each piece\'s page gives its fit.':'Body measurements. The garment chart for each piece is published with the drop.','h1')+(P.helpNav?P.helpNav('size'):'')+
  table("Men's, S to XXL: tops and sweats",['Size','Chest','Waist','Hip'],[['S','36–38','29–31','36–38'],['M','38–40','31–33','38–40'],['L','40–42','33–35','40–42'],['XL','42–45','35–38','42–45'],['XXL','45–48','38–41','45–48']])+
  table("Men's work pants and trousers, by waist",['Size','Waist','Hip'],[['28','28','35'],['30','30','37'],['32','32','39'],['34','34','41'],['36','36','43'],['38','38','45']])+
  table("Women's, XS to XL: tops, sweats and velour",['Size','Bust','Waist','Hip'],[['XS','31–32','24–25','34–35'],['S','33–34','26–27','36–37'],['M','35–36','28–29','38–39'],['L','37–39','30–32','40–42'],['XL','40–42','33–35','43–45']])+
  table("Women's denim, by waist",['Size','Waist','Hip'],[['24','24','34'],['25','25','35'],['26','26','36'],['27','27','37'],['28','28','38'],['30','30','40']])+
  table('Socks, US shoe sizes',['Size','Women','Men'],[['S/M','5–9','5–8'],['L/XL','10–13','9–12']])+
  table('Rings, US sizes',['Size','Inside, across','Around the finger'],[['7','17.3','54.4'],['8','18.1','57.0'],['9','19.0','59.5'],['10','19.8','62.1'],['11','20.6','64.6'],['12','21.4','67.2']],1)+
  '<p class="fine mid">For a ring, wrap a strip of paper around the finger, mark where it meets and measure its length. Between two sizes, take the larger.</p><p class="fine mid">Still between sizes? <a href="#/contact">Write to us</a>.</p></section>'+
  '<section class="sec alt" id="measure">'+head('A soft tape and two minutes','How to measure','Measure yourself, not your clothes, and keep the tape level.')+'<div class="meas">'+
   [['Chest or bust','Around the fullest part, under the arms.','<path d="M36 41h48"/>'],['Waist','Around the narrowest part, one finger under the tape.','<path d="M36 65h48"/>'],['Hip','Around the fullest part, feet together.','<path d="M33 88h54"/>']].map(function(m){
    return '<div class="rv"><svg viewBox="0 0 120 130" aria-hidden="true" focusable="false"><path class="b" d="M48 5c1 7 23 7 24 0l15 6c5 2 7 5 8 10l7 34-9 2-8-28c0 12-1 22-1 34 1 9 4 16 4 27l-2 36H64l-4-32-4 32H34l-2-36c0-11 3-18 4-27 0-12-1-22-1-34l-8 28-9-2 7-34c1-5 3-8 8-10z"/><g class="t">'+m[2]+'</g></svg><h3>'+m[0]+'</h3><p>'+m[1]+'</p></div>'}).join('')+'</div>'+
   '<p class="fine mid">Between two sizes? Take the larger one for a loose fit and the smaller one for a close fit.</p></section>'+join('')};
}
function privacy(){
 return {key:'privacy',theme:'sog',title:'Privacy',html:'<section class="sec tight">'+head('Help','Privacy',OPEN?'What this store collects and what it is used for.':'What this site collects and what it is used for.','h1')+(P.helpNav?P.helpNav('privacy'):'')+
  '<div class="prose rv">'+
  '<p><strong>What we collect.</strong> Your email address, the lines you choose, the page you signed up from and which drop you signed up for.'+(OPEN?' If you sent a list before the drop opened, also your first name (if you gave it) and the pieces and sizes you picked.':' If you send a list, also your first name (if you give it) and the pieces and sizes you picked.')+'</p>'+
  '<p><strong>If you write to us.</strong> Your email address, your name (if you give it), what it is about and your message. We use them to answer you.</p>'+
  '<p><strong>What it is for.</strong> '+(OPEN?'One email when a drop opens, and to see which pieces and sizes people want.':'One email when Drop 01 opens, and to see which pieces and sizes people want.')+'</p>'+
  '<p><strong>What we do not do.</strong> We do not sell it or pass it on.</p>'+
  '<p><strong>Where it is kept.</strong> Sign-ups and messages are stored by the form service of our web host. '+(OPEN?'Your bag stays in your own browser.':'Your list is kept in your own browser. We get a copy when you send it.')+'</p>'+
  '<p><strong>Cookies and your browser.</strong> We set no advertising or tracking cookies, so there is no banner to click away. Your browser keeps '+(OPEN?'your bag':'your list')+', the pieces you opened last and where you were on a page, for you and nobody else.</p>'+
  (OPEN?'<p><strong>Orders.</strong> Checkout, payment and delivery details are taken by Shopify, which runs our shop'+(web(SHOP.privacy)?', under the shop\'s '+ext(SHOP.privacy,'privacy policy'):'')+'. To show what is in stock, your browser asks the shop when you open a piece or your bag.</p>':'')+
  '<p><strong>Fonts.</strong> The lettering is loaded from Google Fonts, so your browser asks Google\'s servers for it when you open the store.</p>'+
  '<p><strong>How long.</strong> Until you leave the list or ask us to delete it.</p>'+
  '<p><strong>Leaving the list.</strong> Every email has an unsubscribe link.'+(CONTACT?' To leave sooner or have your details deleted, write to <a href="mailto:'+esc(CONTACT)+'">'+esc(CONTACT)+'</a>.':' To leave sooner or have your details deleted, <a href="#/contact">write to us</a> and choose My details (privacy).')+'</p><p class="fine">Last updated December 26, 2026.</p></div></section>'};
}
// four pieces to go on with, for a page that would otherwise end there
function onward(){var L=FIRST.map(function(i){return BY[i]}).filter(function(x){return x&&HAVE[x.img[0]]}).slice(0,4);return L.length<4?'':'<section class="sec alt">'+head('Drop 01','Start here','')+'<div class="grid">'+L.map(function(x){return card(x,true)}).join('')+'</div></section>'}
function missing(){return {key:'missing',theme:'sog',title:'Not found',html:'<section class="sec" style="min-height:46vh;display:flex;flex-direction:column;justify-content:center">'+head('Nothing here','Lost','That page is not in the store.','h1')+'<div class="btns" style="justify-content:center"><a class="btn solid" href="#/shop">Shop all</a></div></section>'+onward()}}

/* ---------- the other pages (pages.js) ---------- */
var kit={STY:STY,ni:ni,num:num,pof:pof,GRP:GRP,ALLP:ALLP,C:C,LINES:LINES,PRODUCTS:PRODUCTS,BY:BY,ORDER:ORDER,ROUTE:ROUTE,HAVE:HAVE,CATS:CATS,COPY:COPY,T:T,OPEN:OPEN,SHOP:SHOP,PREVIEW:PREVIEW,CONTACT:CONTACT,sel:sel,esc:esc,slug:slug,pic:pic,flat:flat,card:card,head:head,lockup:lockup,crest:crest,cv:cv,
 chips:chips,results:results,closeRow:closeRow,closeUps:closeUps,join:join,joinForm:joinForm,firstHave:firstHave,once:once,left:left,wideOf:wideOf,side:side,FULL:FULL,full:full,sizeBtn:sizeBtn,priceLine:priceLine,policies:policies,missing:missing,onward:onward};
var P=typeof window.SOG_PAGES==='function'?window.SOG_PAGES(kit):{pages:{}}; // without pages.js the shop itself still works
var DOORS=window.SOG_DOORS==='closed'&&P.pages.doors,INSIDE={lookbook:1,privacy:1,terms:1,accessibility:1,contact:1,notify:1}; // closed doors: these can still be read

/* ---------- my list ---------- */
var mem=null; // holds the list when the browser will not store it
// only rows that name a real piece in one of its real sizes, each once, and never more than 100
function getList(){var v=mem,out=[],seen={};if(v===null){try{v=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){v=[]}}
 if(!Array.isArray(v))return out;
 for(var n=0;n<v.length&&out.length<100;n++){var i=v[n],p=i&&typeof i.id==='string'?BY[i.id]:null;
  if(!p||p.sizes.indexOf(i.size)<0||seen[i.id+'|'+i.size])continue;seen[i.id+'|'+i.size]=1;
  var q=Math.min(10,Math.max(1,parseInt(i.q,10)||1));out.push(q>1?{id:i.id,size:i.size,q:q}:{id:i.id,size:i.size})} // q = how many (open store only, 1 to 10)
 return out}
function qty(i){return i.q||1}
function howMany(){var l=getList();return OPEN?l.reduce(function(n,i){return n+qty(i)},0):l.length} // the number on the list button
function onList(id,size){return getList().some(function(i){return i.id===id&&i.size===size})}
function addLabel(id){var s=sel[id];if(!s)return 'Pick a size';
 if(OPEN){var it=item(BY[id],s);return !it?'Coming soon':it.ok?'Add to bag':why(it)}
 return onList(id,s)?'On your list':'Add to my list'}
function syncAdd(){var b=document.querySelector('[data-add]');if(!b)return;var id=b.getAttribute('data-add');b.textContent=addLabel(id); // the piece page's button follows the list
 var bb=document.querySelector('[data-buy]');if(bb)bb.textContent=addLabel(id);
 var pr=document.getElementById('price');if(pr&&BY[id])pr.textContent=priceLine(BY[id],sel[id])} // ... and, in an open store, the price follows the size
// the list as it was last sent, so the drawer can say whether this is the one we have
function sig(){return getList().map(function(i){return i.id+'|'+i.size}).sort().join(',')}
function sentSig(){try{return localStorage.getItem(KEY+'_sent')||''}catch(e){return ''}}
function setList(v){try{localStorage.setItem(KEY,JSON.stringify(v));mem=null}catch(e){mem=v}paintCount()}
function paintCount(bump){var n=howMany(),el=document.getElementById('count');if(el)el.textContent=n;
 if(bump){var b=document.querySelector('.listbtn');if(b){b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}}}
/* ---------- the bag (open store): the same drawer, with prices, how many, a subtotal and the way to Shopify's checkout ---------- */
function bagLines(){return getList().map(function(i){var p=BY[i.id],it=item(p,i.size);return{i:i,p:p,it:it,ok:!!(it&&it.ok),q:qty(i)}})}
// Shopify's checkout link: variant:how-many pairs after the shop's link address. Pieces that cannot be bought are left out.
function checkoutUrl(ls){var a=ls.filter(function(l){return l.ok}).map(function(l){return l.it.v+':'+l.q});return a.length?SHOP.checkout+a.join(','):''}
function bagBody(fk,fd){
 var el=document.getElementById('dr-body');if(!el)return;var ls=bagLines(),ae=document.activeElement,keep=null,inBag=!!(ae&&el.contains(ae));
 // a redraw keeps the visitor on the control they were using
 if(fk)keep=['q',fk,fd];
 else if(ae&&el.contains(ae)&&ae.hasAttribute)keep=ae.hasAttribute('data-q')?['q',ae.getAttribute('data-ql'),+ae.getAttribute('data-q')]:ae.hasAttribute('data-rm')?['rm',ae.getAttribute('data-rm')]:ae.hasAttribute('data-checkout')?['co']:ae.hasAttribute('data-empty')?['em']:null;
 if(!ls.length){el.innerHTML='<div class="empty"><p>Your bag is empty.</p><a class="btn solid" href="#/shop" data-act="close-all">Shop all</a></div>';return}
 var sum=0,gone=0;ls.forEach(function(l){if(l.ok)sum+=l.q*(+l.it.p);else gone++});
 var url=checkoutUrl(ls);
 el.innerHTML=ls.map(function(l){var p=l.p,i=l.i,key=esc(i.id+'|'+i.size),what=esc(p.name)+', '+(i.size==='One size'?'one size':'size '+esc(i.size));
  return '<div class="li"><a class="th" href="#/p/'+p.id+'" data-act="close-all">'+(pic(p.img[0],{small:1,alt:p.name})||flat(p,{small:1}))+'</a>'+
   '<div><h4>'+ni(p)+esc(p.name)+'</h4><p>'+esc(LINES[p.line].name)+' · '+esc(p.colour[0])+'</p><p>'+(i.size==='One size'?'One size':'Size '+esc(i.size))+' · '+(l.ok?esc(money(l.it.p)):'<b class="gone">'+why(l.it)+'</b>')+'</p>'+
   (l.ok?'<div class="qty"><button type="button" data-q="-1" data-ql="'+key+'" aria-label="One less: '+what+'"'+(l.q<2?' disabled':'')+'>−</button><span>'+l.q+'</span><button type="button" data-q="1" data-ql="'+key+'" aria-label="One more: '+what+'"'+(l.q>9?' disabled':'')+'>+</button></div>':'')+
   '</div><button type="button" data-rm="'+key+'" aria-label="Remove '+what+'">Remove</button></div>'}).join('')+
  (mem!==null?'<p class="note">This browser is not saving your bag. Check out before you close the page.</p>':'')+
  (gone?'<p class="note">'+(gone===1?'One piece is':gone+' pieces are')+' not available and will be left out at checkout.</p>':'')+
  '<div class="sum"><span>Subtotal</span><b>'+esc(money(sum))+'</b></div>'+
  (url?'<a class="btn solid wide" href="'+esc(url)+'" data-checkout>Check out</a>':'<button class="btn solid wide" type="button" disabled>Check out</button>')+
  '<p class="note">Delivery and any taxes are shown at checkout, before you pay. Checkout is run by Shopify. '+policies()+'</p>'+
  '<p class="note"><button type="button" class="plain" data-empty>Empty the bag</button></p>';
 if(keep){var nf=null;
  if(keep[0]==='q'){var bs=[].filter.call(el.querySelectorAll('[data-q]'),function(b){return b.getAttribute('data-ql')===keep[1]});
   nf=bs.filter(function(b){return +b.getAttribute('data-q')===keep[2]&&!b.disabled})[0]||bs.filter(function(b){return !b.disabled})[0]}
  else if(keep[0]==='rm')nf=[].filter.call(el.querySelectorAll('[data-rm]'),function(b){return b.getAttribute('data-rm')===keep[1]})[0];
  else nf=el.querySelector(keep[0]==='co'?'[data-checkout]':'[data-empty]');
  if(nf)nf.focus()}
 // the control that was in use is gone (its piece sold out, say): Close takes the keyboard, so it is never left on nothing
 if(inBag&&!el.contains(document.activeElement)){var cb=document.querySelector('#drawer header button');if(cb)cb.focus()}
 marks(el);
}
/* open store: fresh stock and prices. shop.js is a picture of the shop from the day it was linked, so the shop itself is
   asked when a piece or the bag is opened (at most once a minute per size). No answer changes nothing; a size the shop
   says it no longer has is shown as not available. */
var asked={};
function refresh(skus,done){
 if(!OPEN||!SHOP.domain||!window.fetch)return;
 var now=Date.now(),ids=[],its=[];
 skus.forEach(function(k){var it=Object.prototype.hasOwnProperty.call(SHOP.items,k)?SHOP.items[k]:null;
  if(it&&/^\d+$/.test(it.v)&&!(now-(asked[it.v]||0)<60000)){asked[it.v]=now;ids.push('gid://shopify/ProductVariant/'+it.v);its.push(it)}});
 if(!ids.length)return;
 fetch('https://'+SHOP.domain+'/api/'+(SHOP.api||'2026-10')+'/graphql.json',{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({query:'query($ids:[ID!]!){nodes(ids:$ids){... on ProductVariant{id availableForSale price{amount}}}}',variables:{ids:ids}})})
 .then(function(r){return r.ok?r.json():null}).catch(function(){return null}).then(function(d){
  var ns=d&&d.data&&d.data.nodes,ch=false;
  if(!Array.isArray(ns)||ns.length!==ids.length){its.forEach(function(it){delete asked[it.v]});return} // no answer: it may be asked again
  ns.forEach(function(n,x){var it=its[x];
   if(n===null){if(it.ok!==false||!it.gone){it.ok=false;it.gone=true;ch=true}return} // the shop no longer has this size (removed, or taken off the store): it cannot be bought
   if(!n||n.id!==ids[x])return; // an answer about something else leaves that size as it was
   var ok=n.availableForSale===true,p=n.price&&n.price.amount;
   if(it.gone){delete it.gone;ch=true}
   if(it.ok!==ok){it.ok=ok;ch=true}
   if(p!=null&&isFinite(+p)&&+p>0&&(+p).toFixed(2)!==(+it.p).toFixed(2)){it.p=(+p).toFixed(2);ch=true}});
  if(ch&&done)done()});
}
// whatever is on screen follows what the shop answered, whichever question it was the answer to:
// a piece page (sizes, price, button), the prices on cards, and the bag
function repaint(){
 var m=/^p:(.+)$/.exec(lastKey),p=m?BY[m[1]]:null,box=p?app.querySelector('.sizes'):null;
 if(box){var f=document.activeElement,fs=f&&box.contains(f)?f.getAttribute('data-size'):null;
  box.innerHTML=p.sizes.map(function(s){return sizeBtn(p,s)}).join('');
  if(fs!==null){var nb=[].filter.call(box.children,function(b){return b.getAttribute('data-size')===fs})[0];if(nb)nb.focus()}
  syncAdd()}
 [].forEach.call(app.querySelectorAll('.card .pr'),function(e){var c=e.closest('.card'),q=c&&BY[String(c.getAttribute('href')||'').replace(/^#\/p\//,'')];if(q)e.textContent=cardPrice(q)});
 if(document.querySelector('#drawer.on'))bagBody()}
function fresh(p){refresh(p.sizes.map(function(s){return sku(p,s)}),repaint)}
function drawerBody(done){
 if(OPEN){bagBody();return}
 var items=getList(),el=document.getElementById('dr-body');if(!el)return;
 var old=el.querySelector('form'),em=old?old.email.value:'',fn=old?old.first_name.value:''; // a redraw keeps what was typed
 var foc=old&&old.contains(document.activeElement)?document.activeElement.name:''; // ... and the field the visitor was in
 if(done){el.innerHTML='<div class="empty"><span class="title sm">'+(done==='preview'?'Preview':'You\'re in')+'</span><p>'+
  (done==='preview'?'Nothing was sent. Sign-ups switch on when the store is published.':'Your list is in. One email when Drop 01 opens.')+'</p><a class="btn" href="#/shop" data-act="close-all">Keep looking</a><p class="note"><button type="button" class="plain" data-act="list">See my list</button></p></div>';
  var ok=el.firstChild;ok.tabIndex=-1;ok.focus();return} // the message takes focus, so it is read out
 if(!items.length){el.innerHTML='<div class="empty"><p>Your list is empty.</p><p>Add the pieces and sizes you want. No payment, no account.</p><a class="btn solid" href="#/shop" data-act="close-all">Shop all</a></div>';return}
 var was=sentSig();
 el.innerHTML=(was?'<p class="note sent">'+(was===sig()?'We have this list.':'You changed your list. Send it again with the same email and we go by the new one.')+'</p>':'')+items.map(function(i,n){var p=BY[i.id];
  return '<div class="li"><a class="th" href="#/p/'+p.id+'" data-act="close-all">'+(pic(p.img[0],{small:1,alt:p.name})||flat(p,{small:1}))+'</a><div><h4>'+ni(p)+esc(p.name)+'</h4><p>'+esc(LINES[p.line].name)+' · '+esc(p.colour[0])+'</p><p>'+(i.size==='One size'?'One size':'Size '+esc(i.size))+'</p></div><button type="button" data-rm="'+esc(i.id+'|'+i.size)+'" aria-label="Remove '+esc(p.name)+', '+(i.size==='One size'?'one size':'size '+esc(i.size))+'">Remove</button></div>'}).join('')+
  (mem!==null?'<p class="note">This browser is not saving your list. Send it before you close the page.</p>':'')+
  '<form data-form="list" novalidate><label class="field"><span>Email</span><input type="email" name="email" autocomplete="email" required maxlength="254" placeholder="you@email.com"></label>'+
  '<label class="field"><span>First name (optional)</span><input type="text" name="first_name" autocomplete="given-name" maxlength="60"></label>'+
  '<input class="hp" type="text" name="hp_ref" tabindex="-1" autocomplete="off" aria-hidden="true">'+
  '<button class="btn solid wide" type="submit">'+(was?'Send my list again':'Send my list')+'</button><p class="note">No payment. One email when Drop 01 opens. <a href="#/privacy" data-act="close-all">Privacy</a></p></form><p class="msg" role="status" aria-live="polite"></p>';
 var nf=el.querySelector('form');nf.email.value=em;nf.first_name.value=fn;if(foc&&nf[foc]&&nf[foc].focus)nf[foc].focus();
 marks(el);
}
// the menu's three pictures and names are drawn the first time it opens, so a visit that never opens it loads nothing for it
function fillMenu(){
 var m=document.getElementById('sh-lines');if(!m||m.innerHTML)return;
 // v4.27: the menu opens on the kinds of clothes
 m.hidden=true;if(1)return; // v4.44: no category tiles in the menu
 m.innerHTML=SCENES.filter(function(x){return x.sec}).map(function(x){return '<a class="big sec" href="#/scene/'+x.id+'"><img class="bgi" src="'+x.pic+'" alt="">'+lno(LNO[x.id]||'')+'<b class="mn">'+esc(x.name)+'</b><small>'+scenePieces(x).length+' pieces</small></a>'}).join('')+
  '<a class="big sec" href="#/shop/all/'+slug(CATS[5])+'"><img class="bgi" src="assets/sz/forum.webp" alt="">'+lno(LNO.acc)+'<b class="mn">Accessories</b><small>'+PRODUCTS.filter(function(p){return p.cat===CATS[5]}).length+' pieces</small></a>';
}
/* panels: the list drawer and the phone menu. Closed panels are inert, so the keyboard cannot land inside them. */
var opener=null,PANELS='#drawer.on,#sheet.on,#view.on';
function panel(id,on){var e=document.getElementById(id);if(!e)return;e.classList.toggle('on',on);e.setAttribute('aria-hidden',on?'false':'true');
 if(on)e.removeAttribute('inert');else e.setAttribute('inert','');
 var b=id==='view'?null:document.querySelector(id==='sheet'?'.burger':'.listbtn');if(b)b.setAttribute('aria-expanded',on?'true':'false');
 var any=!!document.querySelector(PANELS);document.documentElement.classList.toggle('lock',any); // the page behind stays put while a panel is open ...
 [app,document.getElementById('nav'),document.querySelector('.foot'),document.querySelector('.skip'),document.getElementById('preview')].forEach(function(x){if(x){if(any)x.setAttribute('inert','');else x.removeAttribute('inert')}})} // ... and is out of reach of the keyboard and screen readers
function openPanel(id){if(!document.querySelector(PANELS))opener=document.activeElement;panel(id==='drawer'?'sheet':'drawer',false);panel(id,true);
 document.getElementById('scrim').classList.toggle('on',id==='drawer');
 var f=document.getElementById(id).querySelector('button,a[href]');if(f)setTimeout(function(){try{f.focus({preventScroll:true})}catch(e){}},80)}
function openDrawer(){drawerBody();openPanel('drawer');
 if(OPEN)refresh(getList().map(function(i){return sku(BY[i.id],i.size)}),repaint)}
function closeAll(){var was=document.querySelector(PANELS);if(was&&was.id==='view')leaveView();panel('drawer',false);panel('sheet',false);panel('view',false);document.getElementById('scrim').classList.remove('on');
 if(was&&opener&&opener.focus&&document.contains(opener)){try{opener.focus({preventScroll:true})}catch(e){}}opener=null}
function trapTab(e){var p=document.querySelector(PANELS);if(!p)return;
 var f=[].filter.call(p.querySelectorAll('a[href],button:not([disabled]),input:not(.hp),select,textarea'),function(x){return x.offsetParent!==null});if(!f.length)return;
 var first=f[0],last=f[f.length-1],cur=document.activeElement;
 if(!p.contains(cur)){e.preventDefault();first.focus()}else if(e.shiftKey&&cur===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&cur===last){e.preventDefault();first.focus()}}

/* ---------- look closer: a piece's pictures full screen ---------- */
// One slide a picture, side by side: a phone swipes them, the arrows step them. A press on the picture brings it up close
// (the mouse then moves over it, a finger drags it), another press takes it back; a press beside it closes.
var vAt=0,vMark=false;
function vv(id){return document.getElementById(id)}
function slides(){return vv('vs').children}
function close2(){return document.querySelector('#vs .zz')} // the slide that is up close, if one is
function sharper(im){var id=(im.getAttribute('src').match(/^assets\/img\/([^\/]+)\.jpg$/)||[])[1];if(!id||!LARGE[id])return; // the big file, only when it is looked at
 var b=new Image();b.onload=function(){im.src=b.src};b.src='assets/img/l/'+id+'.webp'}
function openView(n){
 var bs=[].slice.call(app.querySelectorAll('.gal [data-closer]'));if(!bs.length||!vv('view'))return;
 vv('vs').innerHTML=bs.map(function(b){var i=b.querySelector('img');return '<div class="vi" data-cap="'+esc(b.getAttribute('data-cap'))+'"><img src="'+esc(i.getAttribute('src'))+'" alt="'+esc(i.getAttribute('alt'))+'" draggable="false"></div>'}).join('');
 vv('view').classList.toggle('one',bs.length<2);
 openPanel('view');vAt=-1;toSlide(n,true);
 try{history.pushState({k:here,v:1},'');vMark=true}catch(e){vMark=false} // the phone's Back closes the pictures, not the page
}
function leaveView(){far();if(vMark){vMark=false;try{if(history.state&&history.state.v)history.back()}catch(e){}}}
function toSlide(n,now){var k=slides(),m=k.length;if(!m)return;n=Math.max(0,Math.min(m-1,n));far();
 var x=k[n].offsetLeft;try{vv('vs').scrollTo({left:x,behavior:now||(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)?'instant':'smooth'})}catch(e){vv('vs').scrollLeft=x}
 shown(n)}
function shown(n){if(n===vAt)return;vAt=n;var k=slides(),s=k[n],m=k.length;if(!s)return;
 vv('vcap').textContent=s.getAttribute('data-cap');vv('vnum').textContent=(n+1)+' / '+m;
 [].forEach.call(vv('view').querySelectorAll('[data-step]'),function(b){b.setAttribute('aria-disabled',+b.getAttribute('data-step')<0?n===0:n===m-1)});
 sharper(s.firstChild);live('Picture '+(n+1)+' of '+m+': '+s.getAttribute('data-cap')+'.','vsay')}
function box(s){var i=s.firstChild,w=s.clientWidth,h=s.clientHeight,nw=i.naturalWidth||3,nh=i.naturalHeight||4,f=Math.min(w/nw,h/nh);return{w:nw*f,h:nh*f,x:(w-nw*f)/2,y:(h-nh*f)/2}} // where the picture sits in its slide
function near(s,px,py){if(!s)return;var b=box(s),z=Math.max(2.2,Math.min(3,s.clientWidth*1.6/b.w)),w=b.w*z,h=b.h*z,i=s.firstChild; // at least so close that it fills the screen's width
 px=px===undefined?.5:px;py=py===undefined?.42:py;
 i.style.width=w+'px';i.style.height=h+'px';s.classList.add('zz');vv('vs').classList.add('hold');
 s.scrollLeft=px*w-s.clientWidth/2;s.scrollTop=py*h-s.clientHeight/2;vv('vz').setAttribute('aria-pressed','true');sharper(i)}
function far(){var s=close2();if(!s)return;s.classList.remove('zz');s.firstChild.style.width=s.firstChild.style.height='';s.scrollLeft=s.scrollTop=0;vv('vs').classList.remove('hold');vv('vz').setAttribute('aria-pressed','false');vv('vs').scrollLeft=s.offsetLeft}
function onView(e){ // presses inside the pictures
 var t=e.target,a;if((a=t.closest('[data-step]'))){if(a.getAttribute('aria-disabled')!=='true')toSlide(vAt+ +a.getAttribute('data-step'));return true}
 if(t.closest('[data-vzoom]')){if(close2())far();else{near(slides()[vAt]);live('Up close. Use the arrow keys to move over the picture.','vsay')}return true}
 var s=t.closest('.vi');if(!s)return false;if(close2()){far();return true}
 var b=box(s),r=s.getBoundingClientRect(),x=(e.clientX-r.left-b.x)/b.w,y=(e.clientY-r.top-b.y)/b.h;
 if(x<0||y<0||x>1||y>1)closeAll();else near(s,x,y);return true}
function viewKey(e){if(e.ctrlKey||e.metaKey||e.altKey)return; // the browser's own shortcuts stay the browser's
 var k=e.key,s=close2(),d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];
 if(k==='Escape'){if(s)far();else closeAll();e.preventDefault();return}
 if(s&&d){s.scrollLeft+=d[0]*90;s.scrollTop+=d[1]*90;e.preventDefault();return}
 if(d&&d[0]){toSlide(vAt+d[0]);e.preventDefault()}else if(k==='Home'||k==='End'){toSlide(k==='Home'?0:slides().length-1);e.preventDefault()}
 else if((k==='+'||k==='=')&&!s){near(slides()[vAt]);e.preventDefault()}else if(k==='-'&&s){far();e.preventDefault()}}
(function(){var vs=vv('vs'),tm=0;if(!vs)return;
 vs.addEventListener('scroll',function(e){if(e.target!==vs||vs.classList.contains('hold'))return;clearTimeout(tm);tm=setTimeout(function(){var k=slides(),w=vs.clientWidth;if(k.length&&w)shown(Math.max(0,Math.min(k.length-1,Math.round(vs.scrollLeft/w))))},90)},{passive:true});
 vs.addEventListener('mousemove',function(e){var s=close2();if(!s||(e.sourceCapabilities&&e.sourceCapabilities.firesTouchEvents))return;var r=s.getBoundingClientRect();
  s.scrollLeft=(e.clientX-r.left)/r.width*(s.scrollWidth-s.clientWidth);s.scrollTop=(e.clientY-r.top)/r.height*(s.scrollHeight-s.clientHeight)});
 window.addEventListener('resize',function(){if(!document.querySelector('#view.on'))return;far();var s=slides()[vAt];if(s)vs.scrollLeft=s.offsetLeft});
 window.addEventListener('popstate',function(e){if(vMark&&!(e.state&&e.state.v)){vMark=false;if(document.querySelector('#view.on'))closeAll()}})})();

/* ---------- sending a sign-up (Netlify Forms once published) ---------- */
function send(data,done,form){
 if(data.hp_ref){done('ok');return}
 if(PREVIEW){done('preview');return}
 var body=new URLSearchParams(Object.assign({'form-name':form||'reserve'},data)).toString();
 fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body}).then(function(r){done(r.ok?'ok':'fail')}).catch(function(){done('fail')});
}
function onSubmit(e){
 var f=e.target.closest('form[data-form]');if(!f)return;e.preventDefault();
 var kind=f.getAttribute('data-form');if(kind==='search'){if(f.q&&f.q.blur)f.q.blur();return} // the answers are already there: the keyboard goes away
 var msg=f.parentNode.querySelector('.msg'),email=(f.email.value||'').trim();
 function say(t,bad){if(msg){msg.textContent=t;msg.classList.toggle('bad',!!bad)}}
 if(email.length>254||!/^[^\s@,;<>]+@([^\s@.,;<>]+\.)+[^\s@.,;<>]{2,}$/.test(email)){say('Enter a valid email.',1);if(msg){msg.id=msg.id||'msg-'+kind;f.email.setAttribute('aria-describedby',msg.id)}f.email.setAttribute('aria-invalid','true');f.email.focus();return}
 f.email.removeAttribute('aria-invalid');f.email.removeAttribute('aria-describedby');
 if(kind==='contact'){ // a message to the house: its own form at the host, nothing about lists or drops
  var words=(f.message.value||'').trim();if(!words){say('Write a few words first.',1);if(msg){msg.id=msg.id||'msg-'+kind;f.message.setAttribute('aria-describedby',msg.id)}f.message.setAttribute('aria-invalid','true');f.message.focus();return}
  f.message.removeAttribute('aria-invalid');f.message.removeAttribute('aria-describedby');var cb=f.querySelector('button[type=submit]');if(cb)cb.disabled=true;say('Sending…');
  send({email:email,first_name:(f.first_name.value||'').trim(),topic:f.topic.value,message:words,hp_ref:f.hp_ref.value,page:hash()||'#/'},function(r){if(cb)cb.disabled=false;
   if(r==='fail'){say('That did not send. Check your connection and try again.',1);return}
   f.reset();say(r==='preview'?'Preview: nothing was sent. Messages switch on when the store is published.':'Sent. We will reply to the email you gave.')},'contact');return}
 var data={email:email,first_name:f.first_name?f.first_name.value.trim():'',hp_ref:f.hp_ref?f.hp_ref.value:'',page:hash()||'#/',drop:OPEN?'Next drop':'Drop 01 first access',lines:'',pieces:'',skus:''}; // drop = which promise this sign-up was made under
 if(kind==='list'){var items=getList(),ls={};
  data.pieces=items.map(function(i){var p=BY[i.id];ls[LINES[p.line].name]=1;return full(p)+' ('+p.colour[0]+')'+(i.size==='One size'?', one size':' size '+i.size)}).join('; ');
  data.skus=items.map(function(i){return sku(BY[i.id],i.size)}).join(', ');data.lines=Object.keys(ls).join(', ');
 }else if(kind==='join'){data.lines=[].slice.call(f.querySelectorAll('input[name=line]:checked')).map(function(i){return i.value}).join(', ');
  if(!data.lines){say('Choose at least one line.',1);var l1=f.querySelector('input[name=line]');if(l1)l1.focus();return}}
 var btn=f.querySelector('button[type=submit]');if(btn)btn.disabled=true;say('Sending…');
 send(data,function(r){
  if(btn)btn.disabled=false;
  if(r==='fail'){say('That did not send. Check your connection and try again.',1);return}
  if(kind==='list'){if(r==='ok'&&!data.hp_ref){try{localStorage.setItem(KEY+'_sent',sig())}catch(x){}}drawerBody(r);return}
  f.reset();say(r==='preview'?'Preview: nothing was sent. Sign-ups switch on when the store is published.':T.onList);
 });
}

/* ---------- clicks ---------- */
function onClick(e){
 var t=e.target,a;
 if(t.closest('.skip')){e.preventDefault();app.focus();return}
 if(t.closest('#view')&&onView(e))return;
 if((a=t.closest('[data-closer]'))){openView([].indexOf.call(app.querySelectorAll('.gal [data-closer]'),a));return}
 // v4.20, his word: "I should be able to click on it... and go back and not have to restart at the top of the page": Back on a piece, and a link back to the very list it was opened from, step back in history, so the list stands where he left it
 var bk=t.closest('a[data-back],.crumbs a');if(bk&&fromOf()&&!(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)&&(bk.hasAttribute('data-back')||samePage(bk.getAttribute('href'),fromOf()))){e.preventDefault();history.back();return}
 // a link to the page you are on has nothing to do, and letting it through would wipe that entry's saved place
 var same=t.closest('a[href^="#/"]');if(same&&samePage(same.getAttribute('href'),hash())&&!(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)){e.preventDefault();
  var ae=pgAnchor&&document.getElementById(pgAnchor); // ... but a link to a part of this page still goes to that part,
  if(ae){jump(0,ae);try{ae.setAttribute('tabindex','-1');ae.focus({preventScroll:true})}catch(x){}}
  else if(same.closest('#nav,.ft-mark'))window.scrollTo(0,0)} // and the logo or a top link for the page you are on goes to its top
 // a filter chip redraws the grid only; remember which row it sits in (not for a new-tab click)
 var c=t.closest('.chip');chipRow=c&&!samePage(c.getAttribute('href'),hash())&&!(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)?[].indexOf.call(app.querySelectorAll('.chips'),c.parentNode):-1;
 if((a=t.closest('[data-pause]'))){heroPaused=!heroPaused;a.textContent=heroPaused?'Play':'Pause';a.setAttribute('aria-label',heroPaused?'Play the pictures':'Pause the pictures');if(heroPaused)document.documentElement.classList.remove('mv');else startHero();return}
 if((a=t.closest('[data-cols]'))){COLS=+a.getAttribute('data-cols');var gr=app.querySelector('#results .grid');if(gr)gr.style.setProperty('--cols',COLS);[].forEach.call(app.querySelectorAll('[data-cols]'),function(b){b.setAttribute('aria-pressed',+b.getAttribute('data-cols')===COLS)});live(COLS+' in a row.');return}
 if((a=t.closest('[data-view]'))){var v=a.getAttribute('data-view')==='alone'?'alone':'worn';if(v===VIEW)return;VIEW=v;try{sessionStorage.setItem(VKEY,v)}catch(e){}
  // the same cards, each with its other picture: redrawn in place, so the visitor stays where they are
  [].forEach.call(app.querySelectorAll('#results a.card'),function(c){var id=(c.getAttribute('href').match(/#\/p\/([^\/?]+)/)||[])[1],p=BY[id],o=c.querySelector('.ph');if(!p||!o)return;
   var tmp=document.createElement('div');tmp.innerHTML=card(p,!!o.querySelector('.tag'),VIEW);var n=tmp.querySelector('.ph');if(n)o.replaceWith(n)});
  [].forEach.call(app.querySelectorAll('[data-view]'),function(b){b.setAttribute('aria-pressed',b.getAttribute('data-view')===VIEW)});
  marks(app);live(VIEW==='alone'?'Showing each piece alone.':'Showing the pieces worn.');return}
 if((a=t.closest('[data-act]'))){var act=a.getAttribute('data-act');
  if(act==='menu'){fillMenu();openPanel('sheet')}
  else if(act==='list'){openDrawer()}
  else if(act==='film'){playFilm(a)}
  else if(act==='kind'){toPart('k-'+a.getAttribute('data-k'))}
  else if(act==='pieces'||act==='filter'){toPart(act==='pieces'?'pieces':'chipwrap',act==='filter')}
  else{closeAll()}
  if(a.tagName!=='A')return}
 if(t.closest('#sheet a')){closeAll()}
 if((a=t.closest('[data-copy]'))){copyLink(a);return}
 if(t.closest('[data-buy]')){var mb=document.querySelector('[data-add]');if(!mb)return;if(!sel[mb.getAttribute('data-add')]){var sz0=document.querySelector('.info .lab');if(sz0)sz0.scrollIntoView({block:'center'})}mb.click();return} // the bar at the foot of a phone does what the piece's own button does
 if((a=t.closest('[data-addset]'))){addSet(a);return}
 if((a=t.closest('[data-size]'))){var id=a.getAttribute('data-of')||(/^p:/.test(lastKey)?lastKey.slice(2):'');if(!id)return;
  if(a.getAttribute('aria-disabled')==='true'){var sz=a.getAttribute('data-size'),ci=BY[id]&&item(BY[id],sz);tell((sz==='One size'?'This piece':'Size '+sz)+(ci&&!ci.gone?' is sold out.':' is not available.'));return}
  sel[id]=a.getAttribute('data-size');tell('');
  [].forEach.call(a.parentNode.children,function(b){var on=b===a;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  var sp=[].filter.call(app.querySelectorAll('[data-price]'),function(x){return x.getAttribute('data-price')===id})[0];if(sp&&BY[id])sp.textContent=priceLine(BY[id],sel[id]);
  syncAdd();return}
 if((a=t.closest('[data-add]'))){var pid=a.getAttribute('data-add');
  if(!sel[pid]){var s=document.querySelector('.sizes');if(s){if(!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches))s.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:260});var fb=s.querySelector('button');if(fb)fb.focus()}tell('Pick a size first.');return}
  if(OPEN){var it=item(BY[pid],sel[pid]);if(!(it&&it.ok)){tell(!it?'This piece is not in the shop yet.':it.gone?'That size is not available.':'That size is sold out.');return}
   var bag=getList(),row=bag.filter(function(i){return i.id===pid&&i.size===sel[pid]})[0];
   if(row&&qty(row)>9){openDrawer();live('Ten is the most of one size in one order.','say');return}
   if(row)row.q=qty(row)+1;else bag.push({id:pid,size:sel[pid]});
   setList(bag);paintCount(true);openDrawer();
   live(BY[pid].name+', '+(sel[pid]==='One size'?'one size':'size '+sel[pid])+', is in your bag. '+howMany()+(howMany()===1?' piece':' pieces')+' in all.','say');return}
  var list=getList();if(!list.some(function(i){return i.id===pid&&i.size===sel[pid]}))list.push({id:pid,size:sel[pid]});
  setList(list);paintCount(true);syncAdd();openDrawer();
  live(BY[pid].name+', '+(sel[pid]==='One size'?'one size':'size '+sel[pid])+', is on your list. '+list.length+(list.length===1?' piece':' pieces')+' in all.','say');return}
 if((a=t.closest('[data-rm]'))){var rk=a.getAttribute('data-rm');setList(getList().filter(function(i){return i.id+'|'+i.size!==rk}));drawerBody();syncAdd();var rp=BY[rk.split('|')[0]];live((rp?rp.name:'Piece')+' removed. '+howMany()+(OPEN?' left in your bag.':' left on your list.'),'say');var cb=document.querySelector('#drawer header button');if(cb)cb.focus();return}
 if((a=t.closest('[data-q]'))){var qk=a.getAttribute('data-ql'),qd=+a.getAttribute('data-q'),bg=getList(),qr=bg.filter(function(i){return i.id+'|'+i.size===qk})[0];if(!qr)return;
  qr.q=Math.min(10,Math.max(1,qty(qr)+qd));setList(bg);bagBody(qk,qd);
  live(qr.q+' of '+BY[qr.id].name+(qr.size==='One size'?'':', size '+qr.size)+'. '+howMany()+(howMany()===1?' piece':' pieces')+' in your bag.','say');return}
 if((a=t.closest('[data-empty]'))){setList([]);bagBody();syncAdd();live('Your bag is empty.','say');var eb=document.querySelector('#drawer header button');if(eb)eb.focus();return}
 if((a=t.closest('[data-dot]'))){showSlide(+a.getAttribute('data-dot'),true);return}
}

// a whole set at once: every piece needs its size; the first one missing is named and gets the keyboard
function addSet(b){
 var box=b.closest('.set'),msg=box&&box.querySelector('.msg'),ids=b.getAttribute('data-addset').split('|').filter(function(i){return BY[i]});
 ids.forEach(function(i){if(!sel[i]&&BY[i].sizes.length===1)sel[i]=BY[i].sizes[0]});
 var say=function(x){if(msg){msg.textContent='';setTimeout(function(){msg.textContent=x},60)}};
 var miss=ids.filter(function(i){return !sel[i]})[0];
 if(miss){say('Pick a size for the '+BY[miss].name+'.');var g=box&&[].filter.call(box.querySelectorAll('[data-of]'),function(x){return x.getAttribute('data-of')===miss&&x.getAttribute('aria-disabled')!=='true'})[0];if(g)g.focus();return}
 var off=OPEN?ids.filter(function(i){var it=item(BY[i],sel[i]);return !(it&&it.ok)})[0]:'';
 if(off){say(BY[off].name+' is not available in that size.');return}
 var list=getList();ids.forEach(function(i){var row=list.filter(function(x){return x.id===i&&x.size===sel[i]})[0];if(!row)list.push({id:i,size:sel[i]});else if(OPEN&&qty(row)<10)row.q=qty(row)+1});
 setList(list);paintCount(true);say('');openDrawer();live('The set is '+(OPEN?'in your bag':'on your list')+'. '+howMany()+' pieces in all.','say');
}
// a piece's own address, ready to paste (or the phone's share sheet)
function copyLink(b){
 var at=norm(hash()),u=PAGES&&/^[pc]\/[a-z0-9-]+$/.test(at)?document.baseURI.replace(/[#?].*$/,'').replace(/[^\/]*$/,'')+at+'/':location.href.split('#')[0].split('?')[0]+location.hash,said=function(x){b.textContent=x;live(x+'.');setTimeout(function(){b.textContent='Copy link'},2200)};
 var old=function(){var i=document.createElement('textarea');i.value=u;i.style.cssText='position:fixed;left:-999px';document.body.appendChild(i);i.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}i.remove();said(ok?'Link copied':'Copy it from the address bar')};
 if(navigator.share&&window.matchMedia&&matchMedia('(pointer:coarse)').matches){navigator.share({title:document.title,url:u}).catch(function(){});return}
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(function(){said('Link copied')},old);else old();
}

/* ---------- hero ---------- */
function showSlide(i,manual){
 var s=document.querySelectorAll('.slide'),d=document.querySelectorAll('[data-dot]');if(!s.length)return;
 i=(i+s.length)%s.length;unhold(s[i]);[].forEach.call(s,function(x,n){x.classList.toggle('on',n===i);if(n===i)x.removeAttribute('inert');else x.setAttribute('inert','')});[].forEach.call(d,function(x,n){x.classList.toggle('on',n===i);if(n===i)x.setAttribute('aria-current','true');else x.removeAttribute('aria-current')});
 if(manual)startHero();
}
function startHero(){clearInterval(heroTimer);document.documentElement.classList.toggle('mv',!!document.querySelector('.slide')&&!heroPaused);if(!document.querySelector('.slide'))return;
 var still=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches),pb=document.querySelector('[data-pause]');if(pb)pb.hidden=still;
 if(still)return;
 // waits while the tab is hidden, while paused, over a slide's button, or with keyboard focus in the opening
 heroTimer=setInterval(function(){if(document.hidden||heroPaused||document.querySelector('.slide.on a:hover, .slide.on button:hover, #hero :focus-visible:not(.hpause)'))return;var on=document.querySelector('.slide.on');showSlide(on?+on.getAttribute('data-i')+1:0)},6500)}

/* ---------- the opening ---------- */
function opening(){
 var root=document.documentElement,wait=root.classList.contains('op-wait');if(!wait)return; // index.html sets op-wait: first page, first time in this visit, movement allowed
 var nc=navigator.connection||{},ids=nc.saveData||/2g/.test(nc.effectiveType||'')?[]:OPENING.filter(function(i){return HAVE[i]}).slice(0,8),o=document.createElement('div'),done=false,tm=[];
 var end=function(){if(done)return;done=true;tm.forEach(clearTimeout);o.classList.add('out');root.classList.remove('op-wait');['keydown','wheel','touchmove','pointerdown'].forEach(function(n){window.removeEventListener(n,end,true)});setTimeout(function(){o.remove()},700)};
 if(ids.length<6||!o.classList){root.classList.remove('op-wait');return}
 o.className='op';o.innerHTML='<div class="opi">'+ids.map(function(i){return '<img src="'+src(i,1)+'" alt="">'}).join('')+'</div><div class="opm">'+lockup('sog','',COPY.sog.sub)+'</div><button type="button" class="ops">Skip</button>';
 document.body.appendChild(o);['keydown','wheel','touchmove','pointerdown'].forEach(function(n){window.addEventListener(n,end,{capture:true,passive:true})});
 var im=[].slice.call(o.querySelectorAll('.opi img')),left=im.length,go=function(){if(done||o.classList.contains('go'))return;o.classList.add('go');
  im.forEach(function(x,n){tm.push(setTimeout(function(){im.forEach(function(y){y.classList.toggle('on',y===x)})},n*170))}); // 170 a picture: never more than three light changes back and forth in a second
  tm.push(setTimeout(function(){o.classList.add('mk')},im.length*170));tm.push(setTimeout(end,im.length*170+1300))};
 im.forEach(function(x){var ok=function(){if(--left===0)go()};if(x.complete)ok();else{x.onload=ok;x.onerror=ok}});
 tm.push(setTimeout(function(){if(!o.classList.contains('go'))end()},1300)); // a slow line: straight to the store
}

/* ---------- after each draw ---------- */
// a piece's words stay in view beside its pictures; a column taller than the window is pinned by its foot, so all of it can be read
function stick(){var i=app.querySelector('.info'),n=document.getElementById('nav');if(i)i.style.top=Math.min((n?n.offsetHeight:66)+22,window.innerHeight-i.offsetHeight-16)+'px'}
var infoRo=window.ResizeObserver?new ResizeObserver(stick):null;window.addEventListener('resize',stick);
// down to the pieces, or back up to the filters (which then have the keyboard)
function toPart(id,first){var el=document.getElementById(id);if(!el)return;var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
 el.scrollIntoView({behavior:calm?'auto':'smooth',block:'start'});var f=first?el.querySelector('a.on')||el.querySelector('a'):el;if(!first)el.setAttribute('tabindex','-1');if(f)f.focus({preventScroll:true})}
function jump(y,el){try{if(el)el.scrollIntoView({behavior:'instant'});else window.scrollTo({left:0,top:y,behavior:'instant'})}catch(e){if(el)el.scrollIntoView();else window.scrollTo(0,y)}}
var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{rootMargin:'0px 0px -6% 0px'}):null;
var barIo=('IntersectionObserver' in window)?new IntersectionObserver(function(es){var bar=document.getElementById('buy');var on=!!bar&&!es[es.length-1].isIntersecting;if(bar)bar.classList.toggle('on',on);document.documentElement.classList.toggle('buying',on)}):null; // 'buying': nothing scrolls to rest under the bar
// on a fresh page the chosen filter is brought into view in its row (phones scroll the row sideways)
function showChips(){[].forEach.call(app.querySelectorAll('.chips,.helpnav'),function(r){var on=r.querySelector('.chip.on,a.on');if(!on||r.scrollWidth<=r.clientWidth)return;
 var a=on.getBoundingClientRect(),b=r.getBoundingClientRect();r.scrollLeft=Math.max(0,r.scrollLeft+a.left-b.left-(b.width-a.width)/2)})}
function marks(root){[].forEach.call((root||document).querySelectorAll('img.lz'),function(i){if(i.complete&&i.naturalWidth)i.classList.add('ld')})}
/* ---------- foil: the metal of a logo catches the light as it moves past ----------
   A soft band of light, cut to the shape of the mark itself, lies over it. It follows the page as it scrolls and the pointer a little.
   Only added on top: without a script, without masks or with calm motion asked for, the logo stands as it always did. */
var LIT=[],litF=0,litX=0,litT=0,litIo=('IntersectionObserver' in window&&window.requestAnimationFrame)?new IntersectionObserver(function(es){es.forEach(function(x){LIT.forEach(function(l){if(l.of===x.target)l.on=x.isIntersecting})});litSoon()}):null;
function litMask(e){
 if(e.tagName==='IMG')return 'url("'+(e.currentSrc||e.src)+'")';
 if(e.classList.contains('rm')){var c=getComputedStyle(e);return c.webkitMaskImage||c.maskImage||''}
 var u=e.querySelector('use'),s=u&&document.getElementById(String(u.getAttribute('href')).slice(1));
 return s?'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+s.getAttribute('viewBox')+'">'+s.innerHTML+'</svg>')+'")':'';
}
function litPlace(l){var b=l.box.getBoundingClientRect(),r=l.of.getBoundingClientRect(),s=l.g.style;s.left=(r.left-b.left-l.box.clientLeft)+'px';s.top=(r.top-b.top-l.box.clientTop)+'px';s.width=r.width+'px';s.height=r.height+'px'}
function litRun(){litF=0;var h=window.innerHeight||1;LIT.forEach(function(l){if(!l.on)return;var r=l.of.getBoundingClientRect(),p=(r.top+r.height/2)/h;l.g.style.setProperty('--lx',(100*Math.max(0,Math.min(1,1.04-p*1.08+litX))).toFixed(1)+'%')})}
function litSoon(){if(!litF&&LIT.length)litF=requestAnimationFrame(litRun)}
function litAgain(){clearTimeout(litT);litT=setTimeout(function(){LIT.forEach(litPlace);litSoon()},160)}
function foil(){
 LIT.forEach(function(l){litIo.unobserve(l.of)});LIT=[];
 if(!litIo||(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches))return;
 [].forEach.call(app.querySelectorAll('.lk .cr,.lk img.g,.lk .cap,.lk .rm,.cimg .cr,.hang .cr,.gc:not(.t-rfs) .cr'),function(e){
  var g=e.nextElementSibling,m,l;if(!(g&&g.classList.contains('foil'))){m=litMask(e);if(!m||m==='none')return;g=document.createElement('i');g.className='foil';g.setAttribute('aria-hidden','true');g.style.webkitMaskImage=m;g.style.maskImage=m;e.parentNode.insertBefore(g,e.nextSibling)}
  l={of:e,g:g,box:e.parentNode,on:false};LIT.push(l);litPlace(l);litIo.observe(e)});
}

/* ---- the edit view (v4.43) ---- */
function owEl(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e}
function owNote(t,undo){var n=document.getElementById('ownote');if(n)n.remove();n=owEl('div','ownote','<span>'+esc(t)+'</span>'+(undo?'<button type="button" data-ow="undo">Undo</button>':''));n.id='ownote';n.owUndo=undo||null;document.body.appendChild(n);clearTimeout(owNote.t);owNote.t=setTimeout(function(){if(n.parentNode)n.remove()},undo?9000:3200)}
function owSheet(html){owShut();var w=owEl('div','owsheet','<div class="in" role="dialog" aria-modal="true">'+html+'</div>');w.id='owsheet';document.body.appendChild(w);var f=w.querySelector('textarea');if(f){f.focus();f.setSelectionRange(f.value.length,f.value.length)}}
function owShut(){var w=document.getElementById('owsheet');if(w)w.remove()}
function owAll(i){for(var n=0;n<(C.products||[]).length;n++)if(C.products[n].id===i)return C.products[n];return null}
function owHas(i,k){return owList().some(function(e){return e.id===i&&e.k===k})}
function owMark(ids,k,t){var l=owList().filter(function(e){return !(e.k===k&&ids.indexOf(e.id)>-1)});ids.forEach(function(i){var q=owAll(i);if(q)l.push({id:i,no:q.no||'',name:q.name,k:k,t:t||''})});owSave(l)}
function owDrop(ids,k){owSave(owList().filter(function(e){return !(e.k===k&&ids.indexOf(e.id)>-1)}))}
function owNos(ids){return ids.map(function(i){var q=owAll(i);return q?q.no:i}).join(', ')}
function owHere(){var m=/^#\/p\/([\w-]+)/.exec(hash());return m?m[1]:''}
function owGone(ids,whole){ // the marked pieces leave the page at once
 var here=owHere(),g=here&&GRP[here],left;
 try{sessionStorage.setItem(OWT,JSON.stringify({t:owNos(ids)+' hidden',ids:ids}))}catch(e){}
 if(here&&ids.indexOf(here)>-1){left=(g||[]).filter(function(i){return ids.indexOf(i)<0})[0];if(left){location.replace('#/p/'+left);setTimeout(function(){location.reload()},60)}else{if(fromOf())history.back();else location.hash='#/';setTimeout(owDraw,400);owNote(owNos(ids)+' hidden',ids);try{sessionStorage.removeItem(OWT)}catch(e){}}return}
 if(!whole){location.reload();return} // one colour of an item: the item is drawn again without it
 try{sessionStorage.removeItem(OWT)}catch(e){}owDraw();owNote(owNos(ids)+' hidden',ids)}
function owBack(ids){owDrop(ids,'del');if(ids.some(function(i){return OWN_AT[i]}))location.reload();else{[].forEach.call(document.querySelectorAll('a.card[data-owh]'),function(a){a.style.display='';a.removeAttribute('data-owh')});owDraw();owNote(owNos(ids)+' is back')}}
function owText(){var l=owList(),d=l.filter(function(e){return e.k==='del'}),c=l.filter(function(e){return e.k==='chg'}),o=['Store edits (v'+VERSION+')'];
 if(d.length){o.push('','Delete:');d.forEach(function(e){o.push(e.no+' '+e.name)})}
 if(c.length){o.push('','Change:');c.forEach(function(e){o.push(e.no+' '+e.name+': '+e.t)})}
 return o.join('\n')}
function owCopy(){var t=owText(),done=function(){owNote('List copied. Paste it to Claude.')},fall=function(){owSheet('<h4>Copy this list</h4><textarea readonly rows="10">'+esc(t)+'</textarea><div class="row"><button type="button" data-ow="shut">Close</button></div>');var f=document.querySelector('#owsheet textarea');if(f){f.focus();f.select();try{if(document.execCommand('copy')){owShut();done()}}catch(e){}}};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,fall);else fall()}
function owBar(){var b=document.getElementById('owbar'),l=owList(),d=l.filter(function(e){return e.k==='del'}).length,c=l.filter(function(e){return e.k==='chg'}).length;
 if(!b){b=owEl('div','owbar');b.id='owbar';document.body.appendChild(b)}
 b.innerHTML='<button type="button" class="n" data-ow="list">'+(d||c?(d?d+' to delete':'')+(d&&c?' \u00b7 ':'')+(c?c+' to change':''):'Edit view \u00b7 nothing marked')+'</button>'+(d||c?'<button type="button" class="g" data-ow="copy">Copy list</button><button type="button" data-ow="clear">Clear</button>':'<button type="button" data-ow="off">Turn off</button>')}
function owDraw(){
 if(!OWN_ON)return;document.documentElement.classList.add('ow-on');
 var del={},chg={};owList().forEach(function(e){(e.k==='del'?del:chg)[e.id]=1});
 [].forEach.call(document.querySelectorAll('#app a.card[href^="#/p/"]'),function(a){
  var id=a.getAttribute('href').slice(4),s=a.querySelector('.ow');
  if(del[id]){a.style.display='none';a.setAttribute('data-owh','1');return}
  if(!BY[id])return;
  if(!s){s=owEl('span','ow');a.appendChild(s)}
  s.innerHTML='<button type="button" data-ow="del" data-id="'+esc(id)+'">Delete</button><button type="button" class="'+(chg[id]?'on':'')+'" data-ow="chg" data-id="'+esc(id)+'">'+(chg[id]?'Change \u2713':'Change')+'</button>'});
 var here=owHere(),h=here&&BY[here]&&app.querySelector('.info h1'),o;
 if(h){o=app.querySelector('.info .ow');if(!o){o=owEl('div','ow pg');h.parentNode.insertBefore(o,h.nextSibling)}
  o.innerHTML=del[here]?'<span>Marked to delete</span><button type="button" data-ow="back" data-id="'+esc(here)+'">Undo</button>':'<button type="button" data-ow="del" data-id="'+esc(here)+'">Delete '+esc(BY[here].no||'')+'</button><button type="button" class="'+(chg[here]?'on':'')+'" data-ow="chg" data-id="'+esc(here)+'">'+(chg[here]?'Change \u2713':'Change')+'</button>'}
 owBar()}
function owAct(b){
 var a=b.getAttribute('data-ow'),id=b.getAttribute('data-id')||'',p=id&&(BY[id]||owAll(id)),g=id&&GRP[id],l,e,n;
 if(a==='del'&&p){
  if(g&&g.length>1)owSheet('<h4>Delete '+esc(p.name.replace(/,.*$/,''))+'</h4><p>This item has '+g.length+' colors.</p><div class="col">'+
   '<button type="button" data-ow="del1" data-id="'+esc(id)+'">This color only: '+esc(p.no+' '+p.colour[0])+'</button>'+
   '<button type="button" data-ow="delall" data-id="'+esc(id)+'">Whole item: '+esc(owNos(g))+'</button><button type="button" class="q" data-ow="shut">Cancel</button></div>');
  else{owMark([id],'del');owGone([id],true)}}
 else if(a==='del1'&&p){owShut();owMark([id],'del');owGone([id],false)}
 else if(a==='delall'&&g){owShut();owMark(g.slice(),'del');owGone(g.slice(),true)}
 else if(a==='chg'&&p){e=owList().filter(function(x){return x.id===id&&x.k==='chg'})[0];
  owSheet('<h4>Change '+esc((p.no?p.no+' ':'')+p.name)+'</h4><textarea rows="4" placeholder="What should change on this piece?">'+esc(e?e.t:'')+'</textarea><div class="row"><button type="button" class="g" data-ow="chgsave" data-id="'+esc(id)+'">Save</button>'+(e?'<button type="button" data-ow="chgdrop" data-id="'+esc(id)+'">Remove note</button>':'')+'<button type="button" class="q" data-ow="shut">Cancel</button></div>')}
 else if(a==='chgsave'&&p){n=(document.querySelector('#owsheet textarea')||{}).value||'';n=n.replace(/\s+/g,' ').trim().slice(0,400);owShut();if(n){owMark([id],'chg',n);owNote((p.no||'Piece')+' noted')}else owDrop([id],'chg');owDraw()}
 else if(a==='chgdrop'){owShut();owDrop([id],'chg');owDraw()}
 else if(a==='back'){owBack([id])}
 else if(a==='undo'){n=document.getElementById('ownote');l=n&&n.owUndo;if(n)n.remove();if(l)owBack(l)}
 else if(a==='copy')owCopy();
 else if(a==='clear')owSheet('<h4>Clear the list?</h4><p>Every hidden piece comes back on this phone.</p><div class="row"><button type="button" class="g" data-ow="clearyes">Clear</button><button type="button" class="q" data-ow="shut">Cancel</button></div>');
 else if(a==='clearyes'){owSave([]);location.reload()}
 else if(a==='list'){l=owList();owSheet('<h4>Marked on this phone</h4>'+(l.length?'<ul>'+l.map(function(x){return '<li><span><b>'+esc(x.no)+'</b> '+esc(x.name)+(x.k==='chg'?'<i>'+esc(x.t)+'</i>':'<i>Delete</i>')+'</span><button type="button" data-ow="'+(x.k==='chg'?'chgdrop':'back')+'" data-id="'+esc(x.id)+'">Undo</button></li>'}).join('')+'</ul>':'<p>Nothing is marked yet. Tap Delete or Change on a piece.</p>')+'<div class="row">'+(l.length?'<button type="button" class="g" data-ow="copy">Copy list</button>':'')+'<button type="button" data-ow="off">Turn the edit view off</button><button type="button" class="q" data-ow="shut">Close</button></div>')}
 else if(a==='off')owFlip();
 else if(a==='shut')owShut();
 if(a==='copy'||a==='chgdrop'||a==='back')owShut()}
function owFlip(){try{localStorage.setItem(OWK,OWN_ON?'0':'1');sessionStorage.setItem(OWT,JSON.stringify({t:OWN_ON?'Edit view off':'Edit view on: Delete and Change are on every piece'}))}catch(e){}location.reload()}
document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-ow]');if(b){e.preventDefault();e.stopPropagation();owAct(b);return}if(e.target&&e.target.id==='owsheet')owShut()},true);
(function(){var t=0,x=0,y=0,hit=function(e){return e.target&&e.target.closest&&e.target.closest('.legal.note')},stop=function(){clearTimeout(t);t=0};
 var down=function(e){if(!hit(e))return;var p=e.touches?e.touches[0]:e;x=p.clientX;y=p.clientY;stop();t=setTimeout(function(){t=0;owFlip()},700)};
 var move=function(e){if(!t)return;var p=e.touches?e.touches[0]:e;if(Math.abs(p.clientX-x)>12||Math.abs(p.clientY-y)>12)stop()};
 document.addEventListener('touchstart',down,{passive:true});document.addEventListener('touchmove',move,{passive:true});document.addEventListener('touchend',stop);document.addEventListener('touchcancel',stop);
 document.addEventListener('mousedown',down);document.addEventListener('mousemove',move);document.addEventListener('mouseup',stop);
 document.addEventListener('contextmenu',function(e){if(hit(e))e.preventDefault()});
 try{var n=JSON.parse(sessionStorage.getItem(OWT)||'null');sessionStorage.removeItem(OWT);if(n&&n.t)setTimeout(function(){owNote(n.t,OWN_ON&&n.ids?n.ids:null)},500)}catch(e){}})();
function after(){
 marks(document);owDraw();
 // the phone's own Add bar shows while the piece's button is out of sight
 var ab=document.querySelector('#app [data-add]'),bar=document.getElementById('buy');if(barIo){barIo.disconnect();if(ab&&bar)barIo.observe(ab);else document.documentElement.classList.remove('buying')}
 var inf=app.querySelector('.info');if(infoRo){infoRo.disconnect();if(inf)infoRo.observe(inf)}stick();
 setTimeout(unhold,document.readyState==='complete'?900:2500);
 // v4.35, his word: "Make sure all these things are loading." The pictures further down are fetched in order, a few at a time, long before they are scrolled to
 (function(){var l=[].slice.call(app.querySelectorAll('img[loading="lazy"]')),i=0;setTimeout(function step(){var n=0;while(i<l.length&&n<6){if(l[i].isConnected)l[i].loading='eager';i++;n++}if(i<l.length)setTimeout(step,300)},500)})();
 [].forEach.call(app.querySelectorAll('.rv'),function(el,n){if(io){el.style.transitionDelay=Math.min(n%4,3)*70+'ms';io.observe(el)}else el.classList.add('in')});
 var ft=document.querySelector('.foot');if(ft)ft.classList.toggle('nof',!!app.querySelector('#join')); // the page has its own sign-up: the footer does not ask again
 startHero();foil();
}
function route(){
 if(filmOff)filmOff();SHOWN={};
 // each history entry gets a key, so Back and Forward return to where the visitor was
 if(started)pos[here]=window.scrollY;
 var st=history.state,y=0,row=chipRow;chipRow=-1;
 if(st&&st.k){here=st.k;y=+pos[here]||0}else{here=Date.now();var fr='';
  if(started)fr=lastHash;else{try{var rf=document.referrer,root=new URL('.',document.baseURI).href;if(rf&&rf.indexOf(root)===0)fr=sessionStorage.getItem(FKEY)||''}catch(e){}} // a first page of this file: only when the visitor came from the store itself
  try{history.replaceState(fr?{k:here,f:fr}:{k:here},'')}catch(e){}}
 lastHash=hash();try{sessionStorage.setItem(FKEY,lastHash)}catch(e){} // v4.20: where this entry was opened from, so Back on a piece returns to the same card, not the top of a list
 var seg=hash().replace(/^#\/?/,'').split('?')[0].split('/').filter(Boolean).map(function(s){try{return decodeURIComponent(s)}catch(e){return s}});
 var a=seg[0]||'',pg;
 if(!a||a==='home')pg=home();else if(ROUTE[a])pg=linePage(ROUTE[a],seg[1]||'');else if(a==='shop')pg=shop(seg[1]||'',seg[2]||'');
 else if(a==='p')pg=product(seg[1]||'');else if(a==='lookbook')pg=P.pages.cloth?P.pages.cloth(seg):lookbook(seg[1]||''); /* the lookbook was all people: its address now opens the cloth up close (12/27) */else if(a==='about')pg=about(seg[1]||'');
 else if(a==='scene')pg=scenePage(seg[1]||'');else if(a==='notify')pg=notify();else if(a==='size')pg=size();else if(a==='privacy')pg=privacy();else pg=Object.prototype.hasOwnProperty.call(P.pages,a)?P.pages[a](seg):missing();
 if(DOORS&&!INSIDE[a])pg=DOORS();
 document.title=pg.title?pg.title+' · Son of God®':HOME;
 app.setAttribute('aria-label',pg.title||'Home');pgAnchor=pg.anchor||'';
 document.body.className=DOORS?'t-'+pg.theme+' shut':'t-sog t-store';document.body.setAttribute('data-line',pg.theme);
 var meta=document.querySelector('meta[name=theme-color]');if(meta)meta.setAttribute('content',DOORS?'#0c0909':'#ffffff');
 [].forEach.call(document.querySelectorAll('.nav nav a'),function(l){l.classList.toggle('on',l.getAttribute('data-k')===a)});
 if(pg.key===lastKey&&row>-1){var tmp=document.createElement('div');tmp.innerHTML=pg.html;var n=tmp.querySelector('#results'),o=app.querySelector('#results'),nc=tmp.querySelector('#chipwrap'),oc=app.querySelector('#chipwrap');
  if(n&&o){var oL=app.querySelector('#lcolls'),nL=tmp.querySelector('#lcolls'),at=oc?oc.getBoundingClientRect().top:0;
   var oF=app.querySelector('.film'),nF=tmp.querySelector('.film');if(oF&&!nF)oF.remove();else if(!oF&&nF&&app.querySelector('#pieces'))app.querySelector('#pieces').after(nF);
   if(oL&&!nL)oL.remove();else if(!oL&&nL&&app.querySelector('#pieces'))app.querySelector('#pieces').before(nL);
   var xs=[].map.call(app.querySelectorAll('.chips'),function(x){return x.scrollLeft});o.replaceWith(n);
   if(nc&&oc){oc.replaceWith(nc);var rows=nc.querySelectorAll('.chips');[].forEach.call(rows,function(x,i){x.scrollLeft=xs[i]||0});var on=rows[row]&&rows[row].querySelector('.chip.on');if(on)on.focus({preventScroll:true});
    if(oL?!nL:nL)window.scrollBy({top:nc.getBoundingClientRect().top-at,behavior:'instant'})}
   after();live((n.querySelector('.count')||{}).textContent||'');return}}
 clearInterval(heroTimer);
 var pre=!started&&app.getAttribute&&app.getAttribute('data-pre'); // this very page already stands in the file: it is kept, not drawn again
 if(pre!==pg.key+':'+pg.html.length)app.innerHTML=pg.html;
 app.setAttribute('data-key',pg.key);lastKey=pg.key;
 var fm=document.querySelector('.foot .msg');if(fm&&fm.textContent){fm.textContent='';fm.classList.remove('bad');var fi=document.getElementById('ft-email');if(fi){fi.removeAttribute('aria-invalid');fi.removeAttribute('aria-describedby')}} // the footer's message belongs to the page it was shown on
 if(started){try{app.focus({preventScroll:true})}catch(e){}}started=true;
 if(a==='p'&&BY[seg[1]]){saw(seg[1]);if(OPEN)fresh(BY[seg[1]])}
 if(a==='search'&&!seg[1]&&!(here in pos)){var sq=document.getElementById('q');if(sq&&sq.focus)sq.focus({preventScroll:true})}
 showChips();
 // a link to a part of a page goes to that part; Back, Forward and a reload return to where the visitor was instead
 var el=pg.anchor&&!(here in pos)?document.getElementById(pg.anchor):null;anchorEl=el;
 if(el){jump(0,el);try{el.setAttribute('tabindex','-1');el.focus({preventScroll:true})}catch(e){}after();return}
 jump(y);after();
}

/* ---------- start ---------- */
(function(){
 var words=['Drop 01','Son of God','by James Thomas'].concat(DOORS?['Opening soon']:T.tick),one=words.map(function(w){return '<span>'+esc(w)+'</span>'+star()}).join('');
 var tk=document.getElementById('tk');if(tk)tk.innerHTML=one+one+one+one;
 if(!(P.closes&&P.closes().length>5))[].forEach.call(document.querySelectorAll('a[href="#/cloth"]'),function(e){e.parentNode.removeChild(e)}); // not enough close-ups yet for a page of their own
 if(!HAVE['box-sog'])[].forEach.call(document.querySelectorAll('a[href="#/box"]'),function(e){e.textContent='Labels'}); // no box pictures yet: the page shows the labels only
 // an open store: the fixed words of the page (menu, footer, the list button and its drawer) say so too
 if(OPEN){document.documentElement.classList.add('is-open');[].forEach.call(document.querySelectorAll('[data-open]'),function(e){e.textContent=e.getAttribute('data-open')});
  [].forEach.call(document.querySelectorAll('[data-open-label]'),function(e){e.setAttribute('aria-label',e.getAttribute('data-open-label'))})}
 if(PREVIEW){var pv=document.getElementById('preview');if(pv){pv.hidden=false;
  // the opening screen is shortened by the bar's height, so its controls stay on the first screen
  var fit=function(){document.documentElement.style.setProperty('--pvh',pv.offsetHeight+'px')};document.documentElement.classList.add('pv');fit();window.addEventListener('resize',fit)}}
})();
document.addEventListener('load',function(e){var t=e.target;if(t&&t.tagName==='IMG'&&t.classList.contains('lz'))t.classList.add('ld')},true);
document.addEventListener('error',function(e){var t=e.target;if(t&&t.tagName==='IMG'&&t.classList.contains('lz'))t.style.display='none'},true);
document.addEventListener('click',onClick);
document.addEventListener('submit',onSubmit);
// search: the answers follow what is typed, and so does the address, so a reload or a shared link shows the same answers
var qT=0;document.addEventListener('input',function(e){var q=e.target;if(!q||q.id!=='q'||!P.found)return;clearTimeout(qT);qT=setTimeout(function(){
 var r=document.getElementById('sres'),v=q.value.trim();if(!r)return;r.innerHTML=P.found(v);marks(r);live((r.querySelector('.count')||{}).textContent||'');[].forEach.call(r.querySelectorAll('.rv'),function(x){x.classList.add('in')});
 try{history.replaceState(history.state,'','#/search'+(v?'/'+encodeURIComponent(v):''))}catch(x){}},180)});
document.addEventListener('keydown',function(e){if(e.key==='Tab')trapTab(e);else if(document.querySelector('#view.on'))viewKey(e);else if(e.key==='Escape')closeAll()});
// a filter reached with the keyboard is brought fully into its row
document.addEventListener('focusin',function(e){var c=e.target&&e.target.closest?e.target.closest('.chip'):null,r=c&&c.parentNode;if(!r||r.scrollWidth<=r.clientWidth)return;
 var a=c.getBoundingClientRect(),b=r.getBoundingClientRect();if(a.left<b.left+12)r.scrollLeft-=b.left+12-a.left;else if(a.right>b.right-12)r.scrollLeft+=a.right-b.right+12});
// late fonts move things: the chosen filter and a linked-to part of a page are put right again (until the visitor moves)
if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',function(){showChips();if(anchorEl&&document.contains(anchorEl))jump(0,anchorEl)});
['wheel','touchstart','keydown','mousedown'].forEach(function(n){window.addEventListener(n,function(){anchorEl=null},{passive:true})});
// the reduced-motion setting can change while the store is open
window.addEventListener('scroll',litSoon,{passive:true});window.addEventListener('resize',litAgain);window.addEventListener('load',litAgain);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(litAgain);
if(window.matchMedia&&matchMedia('(hover:hover)').matches)window.addEventListener('pointermove',function(e){litX=(e.clientX/(window.innerWidth||1)-.5)*.3;litSoon()},{passive:true});
if(window.matchMedia){var mq=matchMedia('(prefers-reduced-motion:reduce)');if(mq.addEventListener)mq.addEventListener('change',startHero);else if(mq.addListener)mq.addListener(startHero)}
// leaving or reloading: keep this tab's places (the newest 60)
window.addEventListener('pagehide',function(){try{pos[here]=window.scrollY;var o={};Object.keys(pos).sort(function(a,b){return b-a}).slice(0,60).forEach(function(k){o[k]=pos[k]});sessionStorage.setItem(PKEY,JSON.stringify(o))}catch(e){}});
window.addEventListener('hashchange',function(){closeAll();route()});
// another tab changed the list: this one follows (not while this tab is holding a list the browser would not save)
window.addEventListener('storage',function(e){if(mem===null&&(e.key===KEY||e.key===null)){paintCount();if(document.querySelector('#drawer.on'))drawerBody();syncAdd()}});
window.addEventListener('load',function(){setTimeout(unhold,300)});
paintCount();route();opening();
})();

/* v4.31: a normal open picks up the newest version by itself. When the store opens and each time it comes back to the front it asks for version.json past every
   cache; if that names another version than the one running, the page's own files are fetched fresh and the page loads again, once for that version. */
(function(){
 if(!window.fetch)return;var busy=false,last=0;
 function check(){
  var now=Date.now();if(busy||now-last<20000)return;last=now;
  fetch('version.json?t='+now,{cache:'no-store',credentials:'same-origin'}).then(function(r){return r.ok?r.json():null}).then(function(j){
   if(!j||!j.v||j.v===VERSION)return;
   try{if(sessionStorage.getItem('sog-upd')===j.v)return;sessionStorage.setItem('sog-upd',j.v)}catch(e){return}
   busy=true;var urls=[location.pathname+location.search,'index.html','catalog.js','store.js?v='+j.q,'pages.js?v='+j.q,'store.css?v='+j.q];
   try{[].forEach.call(document.querySelectorAll('link[rel="stylesheet"][href],script[src]'),function(n){var u=n.href||n.src;if(u&&u.indexOf(location.origin)===0)urls.push(u)})}catch(e){}
   var done=false,go=function(){if(done)return;done=true;try{location.reload()}catch(e){location.href=location.href}};
   Promise.all(urls.map(function(u){return fetch(u,{cache:'reload',credentials:'same-origin'}).then(function(r){return r&&r.text&&r.text()}).catch(function(){})})).then(go,go);setTimeout(go,5000)}).catch(function(){})}
 check();
 document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')check()});
 window.addEventListener('pageshow',function(e){if(e.persisted)check()});
 window.addEventListener('focus',check);
})();
/* 12/28: pull down from the very top of a page and the store loads again with its newest files. His word: "I wanna be able to pull down on the Son of God store and it loads it."
   For the home-screen app, which has no pull-to-refresh of its own; a browser tab gets the same one. Only from the very top, never on a sideways swipe, and not while the menu, the list or a picture viewer is open. */
(function(){
if(!('ontouchstart' in window)&&!(navigator.maxTouchPoints>0))return;
var TH=84,MAX=150,st=null,ind=null,busy=false;
function atTop(){return (window.pageYOffset||document.documentElement.scrollTop||document.body.scrollTop||0)<=0}
function inner(t){
 for(var n=t;n&&n.nodeType===1&&n!==document.body&&n!==document.documentElement;n=n.parentNode){
  if(n.matches&&n.matches('dialog,[role="dialog"],.sheet,.drawer,.scrim,input,textarea,select'))return true;
  var cs=getComputedStyle(n);
  if(cs.position==='fixed'&&n.tagName!=='HEADER')return true;
  if(/(auto|scroll)/.test(cs.overflowY)&&n.scrollHeight>n.clientHeight+1&&n.scrollTop>0)return true;
 }
 return false}
function make(){
 if(ind)return;
 var s=document.createElement('style');
 s.textContent='#ptr{position:fixed;left:50%;top:env(safe-area-inset-top,0px);z-index:9999;width:44px;height:44px;margin:-52px 0 0 -22px;border-radius:50%;background:#0e0b0b url(assets/logo/sz/crown.webp) center/24px auto no-repeat;border:1px solid rgba(201,165,106,.5);box-shadow:0 6px 22px rgba(0,0,0,.55);pointer-events:none;opacity:0;will-change:transform}'+
  '#ptr.ease{transition:transform .28s ease,opacity .28s ease}'+
  '#ptr.ready{border-color:#c9a56a;box-shadow:0 0 0 3px rgba(201,165,106,.24),0 6px 22px rgba(0,0,0,.55)}'+
  '#ptr.go{animation:ptrp .9s ease-in-out infinite}'+
  '@keyframes ptrp{50%{box-shadow:0 0 0 8px rgba(201,165,106,.14),0 6px 22px rgba(0,0,0,.55)}}'+
  'html{overscroll-behavior-y:contain}';
 document.head.appendChild(s);
 ind=document.createElement('div');ind.id='ptr';ind.setAttribute('aria-hidden','true');document.body.appendChild(ind)}
function set(d,ease){
 make();
 ind.className=(ease?'ease ':'')+(d>=TH?'ready ':'')+(busy?'go':'');
 ind.style.transform='translateY('+Math.round(d)+'px)';
 ind.style.opacity=d<=0?'0':String(Math.min(1,d/36))}
function load(){
 busy=true;set(TH*.86,true);
 var done=false;function go(){if(done)return;done=true;try{location.reload()}catch(e){location.href=location.href}}
 var urls=[location.pathname+location.search];
 try{[].forEach.call(document.querySelectorAll('link[rel="stylesheet"][href],script[src]'),function(n){var u=n.href||n.src;if(u&&u.indexOf(location.origin)===0)urls.push(u)})}catch(e){}
 if(window.fetch){Promise.all(urls.map(function(u){return fetch(u,{cache:'reload',credentials:'same-origin'}).then(function(r){return r&&r.text&&r.text()}).catch(function(){})})).then(go,go)}
 setTimeout(go,window.fetch?4500:250)}
document.addEventListener('touchstart',function(e){
 if(busy||e.touches.length!==1||!atTop()||inner(e.target)){st=null;return}
 st={x:e.touches[0].clientX,y:e.touches[0].clientY,on:false,d:0}},{passive:true});
document.addEventListener('touchmove',function(e){
 if(!st||busy)return;
 if(e.touches.length!==1){if(st.on)set(0,true);st=null;return}
 var t=e.touches[0],dx=t.clientX-st.x,dy=t.clientY-st.y;
 if(!st.on){
  if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>8){st=null;return}
  if(dy<10)return;
  if(!atTop()){st=null;return}
  st.on=true}
 st.d=dy<=0?0:Math.min(MAX,dy*.5);
 if(dy>0&&e.cancelable)e.preventDefault();
 set(st.d,false)},{passive:false});
function end(){
 if(!st)return;var d=st.d,on=st.on;st=null;
 if(!on)return;
 if(d>=TH)load();else set(0,true)}
document.addEventListener('touchend',end);
document.addEventListener('touchcancel',function(){if(st&&st.on)set(0,true);st=null});
})();
