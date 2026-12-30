// 禁煙天使「どこまで行けるか」：寿命・道具・次の1本・段・出来事。描画とは切り離してある
(function(root){
const S=root.SIM||require('./sim.js'),K=root.TALK||require('./open.js');
const G={life:10,heal:3,red:1.5,per:2,skip:.5,slots:5,rise:.5,foe:[5,7,8,10,11,13,14,15,16,17]};
// 段：禁煙の日数の数え方が、だんだん言い訳になっていく。c は2人に同じく効く決まり
const STAGES=[
 {t:'禁煙3日目',s:'深夜の喫煙所。本日のお迎え対象は、あなた。',c:{}},
 {t:'禁煙0日目',s:'昨日のは、検査でした。',r:'雨で湿っている。灰がゆっくり揺れる',c:{w0:.82}},
 {t:'禁煙1時間目',s:'日数で数えるのを、やめました。',r:'換気扇が回っている。時々、風で灰が揺れる',c:{gust:.5}},
 {t:'禁煙中（通話中）',s:'上司から、着信が続いています。',r:'電話が鳴ると、机ごと震える',c:{phone:9}},
 {t:'停電につき禁煙',s:'暗いので、火が必要です。',r:'灰の長さが見えない。火種の明かりだけが頼り',c:{dark:1}},
 {t:'禁煙外来（待合室）',s:'先生には、吸っていないと言ってあります。',r:'赤い輪が増える。ヤニエルが集中して強い',c:{},red:1},
 {t:'禁煙だと思えば禁煙',s:'報知器の真下しか、空いていませんでした。',r:'一息で吸いすぎると、報知器が鳴って大きく揺れる',c:{alarm:.8}},
 {t:'禁煙の翌朝',s:'帰るのを、忘れました。',r:'寝ていないので、視界も灰もふらつく',c:{drunk:1.2}},
 {t:'禁煙という概念',s:'輪が、禁煙マークに見えてきました。',r:'ヤニエルが息を吹きかけて、じゃまをする',c:{tease:.55}},
 {t:'最後の1本',s:'箱が、空になりました。',r:'火が速い。言い訳は、もうない',c:{rate:1.12,tease:.35}}];
const OVER=[['w0','雨','湿っている',{w0:.82}],['gust','換気扇','風が吹く',{gust:.55}],['phone','着信','電話が震える',{phone:9}],['dark','停電','灰の長さが見えない',{dark:1}],['alarm','報知器','吸いすぎると鳴る',{alarm:.9}],['drunk','徹夜','ふらつく',{drunk:1.2}],['tease','ちょっかい','息を吹きかけてくる',{tease:.7}]];
// 11段目からの相手。癖は sim.js の cough / watch と、下の QUIRK
const WHO={yani:{n:'ヤニエル'},
 shi:{n:'死神',t:'休日出勤',s:'喫煙所に、先客がいた。',r:'死神は咳き込む。前ぶれが見えたら渡すと、向こうの手元で揺れる',c:{cough:1}},
 uri:{n:'悪魔',t:'訪問販売',s:'呼んでいない人が、いちばん良い席にいた。',r:'悪魔は大きく吸って、強く渡してくる。段ごとに1度、負けを半分にごまかす',c:{}},
 kou:{n:'後輩',t:'無煙派',s:'席に着く前から、動画を回している人がいた。',r:'煽られている間に吸うと、手元が揺れる。無視すると、向こうがあせる',c:{taunt:1}},
 jou:{n:'上司',t:'本社（海の底）',s:'呼び出しです。水圧に、ご注意ください。',r:'目が開いている間に吸うと、見つかって揺れる',c:{watch:1}}};
const QUIRK={shi:{shake:1.15},uri:{jolt:.4,lung:.12},jou:{shake:.6},kou:{shake:1.2}};
// 節目：15・20・25・30段目に1人ずつ。その先は5段ごとに誰かが来る。ALL は節目に来る順番
const ALL=['uri','kou','jou','shi'],isBoss=n=>n>=14&&(n+1)%5===0,nextBoss=n=>{while(!isBoss(n))n++;return n};
// 効く物：相手ごとに何通りもある。道具(ID)か、ひとことの性質(vs)で決まる
const VS={shi:['ear','cloth','clock','salt'],uri:['cloth','slip','gum','salt'],kou:['ear','shade','clock','salt'],jou:['shade','tray','slip','salt']};
const works=(w,id,t)=>!!w&&w!=='yani'&&(VS[w].includes(id)||wl(t).some(x=>(x.vs||[]).includes(w)));
// 効き目：効く道具は1、効くひとことは0.5（合わせて4まで）。奪う年数・失う年数・相手の腕に効く（下の VM）
const effOf=u=>u.who==='yani'?0:Math.min(4,u.tools.reduce((a,i)=>a+(VS[u.who].includes(i)?1:0)+(wl(u.tw[i]).some(t=>(t.vs||[]).includes(u.who))?.5:0),0));
// 節目の相手から奪う年数の倍率：効く物が無いと通りにくく、1つごとにはっきり増える
// [寿命, 奪う倍率, 効く物1つの上乗せ, 失う倍率, 効く物1つの軽減]
// UP：30段目からの死神は、1度倒しても、この寿命で起き上がる
const UP=[11];
// 貯めた寿命（34年を超えた分）に応じて、節目の相手の寿命も増える：[ほかの相手, 死神]
const SAVE=[.5,1.2],saved=u=>bossy(u)?Math.round(Math.max(0,u.life-34)*SAVE[u.who==='shi'?1:0]):0;
const VM={shi:[28,1,.22,1.5,.14],uri:[28,1.05,.3,1.35,.15],kou:[28,1,.35,1.3,.15],jou:[28,1.1,.35,1.2,.1]},vm=u=>VM[u.who]||VM.shi,vsMul=u=>vm(u)[1]+vm(u)[2]*effOf(u),vsHit=u=>Math.max(1,vm(u)[3]-vm(u)[4]*effOf(u));
// ヤニエルに付く、ひとこと。その段だけの体調で、勝ち方が変わる
const MOOD=[
 {id:'nemu',n:'寝不足の',d:'手が震える。判断もにぶい',m:{shake:1.8},sk:{plan:.3}},{id:'kan',n:'勘のいい',d:'離すのが、とても上手い',sk:{react:.022,phase:.97}},
 {id:'yoku',n:'欲ばりな',d:'いつも、ぎりぎりまで吸う',sk:{fix:'big'}},{id:'kechi',n:'ちびちび吸う',d:'少しずつしか吸わない',sk:{fix:'min'}},
 {id:'hana',n:'鼻歌まじりの',d:'息が、灰にかかってくる',c:{tease:.5}},{id:'ame',n:'雨に降られた',d:'灰が湿って、ゆっくり揺れる',c:{w0:.84}},
 {id:'nimo',n:'荷物の多い',d:'道具を1つ多く持っている',tool:1},{id:'tebu',n:'手ぶらの',d:'道具を持っていない。寿命は3年多い',tool:-9,life:3},
 {id:'hane',n:'羽の抜けた',d:'寿命が2年少ない',life:-2},{id:'gok',n:'ご機嫌な',d:'越えると、寿命が2年多くもらえる',heal:2},
 {id:'hara',n:'空腹の',d:'奪う年数も、奪われる年数も1.3倍',mul:1.3},{id:'kaze',n:'風邪ぎみの',d:'咳き込む。前ぶれで渡すと、向こうの手元で揺れる',c:{cough:.7}}],MO=Object.fromEntries(MOOD.map(m=>[m.id,m]));
// その段の中身の番号。慣れた人には、近い段どうしが入れ替わって出る
const idx=u=>u.stage<STAGES.length&&u.map?u.map[u.stage]:u.stage;
// n段目（0から）。11段目から先は残業：部屋の決まり1つと、ヤニエルのひとこと。5段ごとに節目の相手
function stage(u){if(u.stage<STAGES.length)return STAGES[idx(u)];const w=WHO[u.who||'yani'],[a]=u.over.map(i=>OVER[i]),d=u.stage-STAGES.length+1;
 if(w.c){const again=u.stage>=30;return{t:w.t,s:again?`${a[1]}の日に、また来た。`:w.s,r:w.r+(again?`。${a[2]}`:''),c:{...(again?a[3]:{}),...w.c}}}
 return{t:`残業 ${d}日目`,s:`${a[1]}。申請は、していません。`,r:a[2],c:{...a[3]}}}
const foeLife=(n,w)=>n<G.foe.length?G.foe[n]:isBoss(n)?VM[w||ALL[Math.min(3,(n-14)/5)]][0]+Math.max(0,(n-29)/5)*3:n<30?9+Math.floor((n-10)*.4):17+Math.floor((n-30)*.8);
// 決まった日付の箱(u.day)は、段・本数ごとに同じ乱数。それ以外は毎回ちがう
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const rand=(u,tag)=>u.day?S.rng(hash([u.day,u.stage,u.k,tag].join())):Math.random;
const foeSkill=(n,w,mo,ef=0)=>{const q=skill0(n,w,mo);if(ef){q.react+=.022*ef;q.phase=Math.max(.2,q.phase-.11*ef);q.plan=Math.max(.05,q.plan-.12*ef);q.eye+=.025*ef}return q};
const skill0=(n,w,mo)=>{const t=Math.min(1,n/9),l=(a,b)=>a+(b-a)*t,o={react:l(.06,.034),eye:l(.075,.045),phase:n===5?.88:l(.6,.88),plan:l(.35,.85),calm:l(.18,.12)};
 // 吸い方の癖：死神は、眠そうに見えて上手い、悪魔は大きく吸う、上司はいつも同じ量をきっちり
 return w==='shi'?{...o,react:.034,phase:.9}:w==='uri'?{...o,fix:'big',plan:.75,phase:.85}:w==='jou'?{...o,fix:'mid',plan:.3,phase:.88,react:.034}:w==='kou'?{...o,react:.04,phase:.8,plan:.7}:{...o,...((MO[mo]||{}).sk||{})}};
// 道具：m=吸う人への効き目。残りの効き目は damage() と redGain() で使う
const TOOLS=[
 {id:'filter',n:'紙のフィルター',g:'長灰',d:'自分の番、灰が少し折れにくい',m:{tough:1.05}},
 {id:'holder',n:'銀のホルダー',g:'長灰',d:'渡す時の衝撃が減る',m:{kick:.84}},
 {id:'leaf',n:'湿気た葉',g:'長灰',d:'灰が折れにくい。ただし吸うのが遅くなる',m:{tough:1.045,rate:.8}},
 {id:'ruler',n:'真鍮の物差し',g:'長灰',d:'3cmを超えた灰を落とさせると、奪う年数1.5倍'},
 {id:'heap',n:'山盛りの灰皿',g:'長灰',d:'続けて勝つほど、奪う年数が増える（1勝ごとに+1年、最大+3年）'},
 {id:'cigar',n:'黒い葉巻',g:'長灰',cost:1,d:'3.2cmを超えた灰を落とさせると、奪う年数2倍',m:{kick:1.05}},
 {id:'match',n:'長いマッチ',g:'押し付け',d:'渡した直後、相手の灰が大きく揺れる',m:{jolt:.65}},
 {id:'tray',n:'回る灰皿',g:'押し付け',d:'1本に2回まで、軽く押すだけで吸わずに渡せる',m:{skip:2}},
 {id:'breath',n:'熱い吐息',g:'押し付け',d:'火が明るい時に上手く渡すと、相手の番の間、灰が折れやすくなる',m:{burn:.05}},
 {id:'lighter',n:'ひびの入ったライター',g:'呪い',d:'奪う年数+1.5年。ただし自分の手が震える',m:{shake:2.2}},
 {id:'photo',n:'遺影の額縁',g:'呪い',d:'寿命が4年以下の間、灰がとても折れにくい'},
 {id:'tako',n:'名状しがたい灰皿',g:'呪い',d:'自分が黒い節を燃やすたび、この1本で奪う年数+2年。足が増える'},
 {id:'belt',n:'変身ライター',g:'お守り',d:'寿命が3年以下になると、1度だけ光って寿命+4年'},
 {id:'lip',n:'赤い口紅',g:'輪',d:'赤い輪でもらえる寿命が、1.5年から2.5年になる'},
 {id:'lens',n:'拡大鏡',g:'輪',d:'どの1本にも、赤い輪が1つ増える'},
 {id:'glove',n:'黒い手袋',g:'輪',d:'黒い節を燃やしても揺れず、代わりに寿命+0.5年',m:{calmK:1}},
 {id:'lung',n:'大きな肺',g:'輪',d:'一息で吸える量が増え、遠くの輪まで届く',m:{lung:.2}},
 {id:'dice',n:'角の丸いサイコロ',g:'気まぐれ',d:'奪う年数が、毎回0.6〜2.2倍の間で変わる'},
 {id:'coin',n:'裏しかないコイン',g:'気まぐれ',d:'灰を落とした時、半々の確率で、失う年数が半分になる'},
 {id:'gum',n:'噛みかけのガム',g:'お守り',d:'1本に1度だけ、入ったひびがくっつく',m:{gum:1}},
 {id:'mirror',n:'曇った鏡',g:'気まぐれ',d:'1本ごとに、相手の道具を1つまねる'},
 {id:'box',n:'忘れ物の箱',g:'気まぐれ',d:'段を越えるたび、別の道具がもう1つ入っている。机がいっぱいなら寿命+2年'},
 {id:'ear',n:'耳栓',g:'構え',d:'咳・電話・報知器・煽りで揺れにくくなる',m:{ear:.65}},
 {id:'shade',n:'黒い眼鏡',g:'構え',d:'見られても、煽られても、息をかけられても、揺れにくい',m:{shade:.75}},
 {id:'cloth',n:'濡れた布巾',g:'構え',d:'受け取った時の、灰の揺れを半分にする',m:{catch:.5}},
 {id:'clock',n:'目覚まし時計',g:'構え',d:'渡した直後に鳴り、相手の灰が少し揺れる。朝の音が苦手な相手には、よく効く',m:{jolt:.3}},
 {id:'salt',n:'盛り塩',g:'お守り',d:'人ではない相手に効く。ヤニエルは、見ないふりをする。置いた時に、寿命+2年',life:2},
 {id:'slip',n:'領収書の束',g:'お守り',d:'失う年数が1年減る。書類に弱い相手なら2年。言い逃れも、通らない'}],T=Object.fromEntries(TOOLS.map(t=>[t.id,t]));
// 道具に付く、ひとこと。毎回ちがう組み合わせになる（m:手元 mul/add:奪う年数 red/black:輪と節でもらう年数）
const TW=[
 {id:'wet',n:'湿った',d:'灰が少し折れにくいが、吸うのが遅い',m:{tough:1.03,rate:.92}},{id:'dry',n:'乾いた',d:'吸うのが速い。奪う年数+0.5年',m:{rate:1.12},add:.5},
 {id:'cold',n:'冷えた',d:'手の震えが減る',m:{shake:.75}},{id:'soft',n:'角の取れた',d:'渡す時の衝撃が、少し減る',m:{kick:.93}},
 {id:'free',n:'拾いものの',d:'1本に1回、吸わずに渡せる',m:{skip:1}},{id:'sea',n:'潮くさい',d:'黒い節を燃やすと、寿命+1年',black:1},
 {id:'name',n:'名前入りの',d:'赤い輪でもらえる寿命+0.5年。名前は、他人のもの',red:.5},{id:'bad',n:'曰くつきの',d:'奪う年数1.25倍。ただし手が震える',m:{shake:1.5},mul:1.25},
 {id:'hot',n:'まだ熱い',d:'渡した直後、相手の灰が少し揺れる',m:{jolt:.25}},{id:'old',n:'年季の入った',d:'置いた時に、寿命+1.5年',life:1.5},
 {id:'big',n:'やけに大きい',d:'一息で吸える量が増える',m:{lung:.08}},{id:'last',n:'最後の1個の',d:'寿命が5年以下の間、奪う年数1.4倍',low:1.4},
 {id:'deaf',n:'耳の遠い',d:'咳や音で、少し揺れにくい',m:{ear:.35},vs:['shi','kou']},{id:'avert',n:'目をそらす',d:'見られたり煽られたりしても、少し揺れにくい',m:{shade:.4},vs:['kou','jou']},
 {id:'palm',n:'手になじむ',d:'受け取った時の揺れが、少し減る',m:{catch:.25},vs:['shi','uri']},{id:'ward',n:'厄除けの',d:'人ではない相手に、少し効く',vs:['shi','uri','kou','jou']},
 {id:'rich',n:'無駄に高い',d:'奪う年数+1年。置いた時に、寿命−1年',add:1,life:-1},{id:'first',n:'一番乗りの',d:'どの段も、1本目だけ奪う年数1.5倍',k1:1.5},
 {id:'late',n:'終電を逃した',d:'同じ段の4本目から、奪う年数+1年',k4:1},{id:'odd',n:'割り切れない',d:'勝つたび、寿命+0.5年',win:.5},
 {id:'cry',n:'泣き虫の',d:'負けた時、失う年数−0.5年',cut:.5},{id:'long',n:'背の高い',d:'3cmを超えた灰なら、奪う年数1.3倍',tall:1.3},
 {id:'rush',n:'せっかちな',d:'2.6cmより短い灰なら、奪う年数1.35倍',low_a:1.35},{id:'lone',n:'ひとりぼっちの',d:'道具が2つ以下の間、奪う年数1.5倍',lone:1.5},
 {id:'full',n:'にぎやかな',d:'机がいっぱいの間、奪う年数1.15倍',full:1.15},{id:'smoke',n:'煙たい',d:'半々で、赤い輪が1つ増える',ring:.5},
 {id:'whim',n:'気まぐれな',d:'奪う年数が、0.7〜1.7倍の間で変わる',whim:1},{id:'nana',n:'名状しがたい',d:'1本ごとに、別のひとことに化ける',wild:1}],W_=Object.fromEntries(TW.map(t=>[t.id,t]));
// ひとことは2つ重なることもある（'wet,name' の形）
const wl=w=>(w||'').split(',').map(x=>W_[x]).filter(Boolean);
// 箱（銘柄）：強くなるのではなく、遊び方が変わる。need(記録)で開く
const BOX=[
 {id:'std',n:'いつもの箱',d:'迷ったら、これ'},
 {id:'short',n:'ミジカメ',d:'寿命8年で始まる。奪う年数も、奪われる年数も1.8倍',how:'3段目まで行く',need:r=>r.best>=3},
 {id:'yami',n:'ヤミナベ',d:'道具は選べない。勝つたびに、勝手に1つ増える。いっぱいなら入れ替わる',how:'3回遊ぶ',need:r=>r.runs>=3},
 {id:'curse',n:'フシアナ',d:'「名状しがたい灰皿」を持って始まる。どの1本にも、黒い節が2つ増える',how:'6段目まで行く',need:r=>r.best>=6},
 {id:'sky',n:'ソラモヨウ',d:'1本ごとに、天気や部屋の決まりが変わる。奪う年数1.2倍',how:'8段目まで行く',need:r=>r.best>=8},
 {id:'bare',n:'テブラ',d:'道具を持てない。代わりに、勝つたび寿命+1.5年。赤い輪が1つ増える',how:'10段目まで行く',need:r=>r.best>=10},
 {id:'long',n:'ナガイキ',d:'寿命18年で始まる。段を越えても、寿命は増えない',how:'上司に会う',need:r=>r.best>=13}],X=Object.fromEntries(BOX.map(b=>[b.id,b]));
// 1周に1度だけ：お迎えの書類が差し戻される。毎回ちがう2つから選ぶ
const REDO=[
 {id:'stamp',n:'訂正印で済ませる',s:'寿命6年。何も失わない',f:u=>{u.life=6}},
 {id:'swap',n:'添付品を差し替える',s:'寿命10年。道具が、すべて別の物に変わる',ok:u=>u.tools.length>0,f:(u,r)=>{const n=u.tools.length,t=pick(TOOLS.filter(t=>!u.tools.includes(t.id)),n,r);u.tools=[];u.tw={};for(const x of t)put(u,x.id,tw(r));u.life=10}},
 {id:'bond',n:'連帯保証人を立てる',s:'寿命9年。相手の寿命も+4年',f:u=>{u.life=9;u.foe=r1(u.foe+4);u.foeMax=Math.max(u.foeMax,u.foe)}},
 {id:'loan',n:'来月分を前借りする',s:'寿命13年。この先3段、越えても寿命が増えない',f:u=>{u.life=13;u.loan=3}},
 {id:'pawn',n:'道具を1つ預ける',s:'寿命10年。道具が1つ減る',ok:u=>u.tools.length>0,f:(u,r)=>{const t=pick(u.tools,1,r)[0];u.tools=u.tools.filter(x=>x!==t);u.life=10}},
 {id:'luck',n:'サイコロで決める',s:'寿命が3〜15年のどこかになる',f:(u,r)=>{u.life=3+Math.floor(r()*13)}}];
const tw=(r,n=0,two=0)=>two||r()<.65?pick(TW,two||r()<(n>4?.22:.08)?2:1,r).map(t=>t.id).join():null,put=(u,id,w)=>{u.tools.push(id);if(w)u.tw[id]=w;else delete u.tw[id];const d=wl(w).reduce((a,t)=>a+(t.life||0),T[id].life||0);if(d)u.life=Math.max(.5,r1(u.life+d))};
const nameOf=(id,w)=>wl(w).map(t=>t.n).join('')+T[id].n;
const FOE=['match','breath','holder','lip','leaf','lung'];
// 次の1本：2人とも同じ条件になる
const CIGS=[
 {id:'plain',n:'ふつうの1本',d:'赤い輪が1つ、黒い節が1つ',red:1,black:1},
 {id:'thin',n:'細巻き',d:'折れやすい。奪う年数1.4倍',red:1,black:1,mul:1.4,c:{limit:.86}},
 {id:'fat',n:'太巻き',d:'灰が長く伸びる',red:1,black:1,c:{limit:1.16}},
 {id:'ring',n:'赤い輪の1本',d:'赤い輪が3つ',red:3,black:0},
 {id:'knot',n:'節だらけの1本',d:'黒い節が3つ',red:0,black:3},
 {id:'wet',n:'湿った1本',d:'灰がゆっくり揺れる',red:1,black:1,c:{w0:.78}},
 {id:'wind',n:'換気扇の下の席',d:'時々、風で灰が揺れる。赤い輪が2つ',red:2,black:0,c:{gust:.55}},
 {id:'deep',n:'深い海の1本',d:'潮の匂い。ゆっくり大きく揺れる。赤い輪が2つ、黒い節が2つ',red:2,black:2,c:{w0:.74}},
 {id:'strong',n:'強い葉',d:'速く燃える。奪う年数+0.5年',red:1,black:1,add:.5,c:{rate:1.35}}],C=Object.fromEntries(CIGS.map(c=>[c.id,c]));
const pick=(a,n,r)=>{a=[...a];const o=[];while(o.length<n&&a.length)o.push(a.splice(r()*a.length|0,1)[0]);return o},r1=x=>Math.round(x*10)/10;
function create(r,o={}){const u={v:4,life:G.life,stage:0,foe:0,foeMax:0,tools:[],tw:{},otw:{},foeTools:[],streak:[0,0],n:0,wins:0,first:0,best:0,cig:null,step:'cig',offer:[],k:0,over:[],add:0,cut:0,red:0,seen:[],picks:[],box:o.box||'std',day:o.day||0,who:'yani',yasa:0,sasoi:0,redo:0,mood:null,wild:{},mem:o.mem||{},heard:[],tseen:[]};
 r=r||rand(u,'create');if(o.mix){const a=[...STAGES.keys()],mix=q=>pick(q,q.length,r);u.map=[0,...mix([1,2,3]),...mix([4,5,6]),...mix([7,8]),9]}
 if(u.box==='short')u.life=8;if(u.box==='long')u.life=18;if(u.box==='curse')put(u,'tako',null);
 enter(u,r);u.offer=cigs(u,r);return u}
function enter(u,r){const n=u.stage,b=isBoss(n);u.k=0;u.up=0;u.fib=0;u.rage=0;u.intro=0;const lb=u.lastBoss;u.who=!b?'yani':n<30?ALL[(n-14)/5]:pick(ALL.filter(w=>w!==lb),1,r)[0];if(b)u.lastBoss=u.who;
 u.mood=!b&&n>1&&r()<(n<10?.35:.85)?pick(MOOD,1,r)[0].id:null;const m=MO[u.mood]||{};
 u.foe=u.foeMax=Math.max(3,foeLife(n,u.who)+saved(u)+(m.life||0)-u.cut);u.cut=0;u.foeTools=pick(FOE,b?2:Math.max(0,Math.min(3,Math.floor((n+2)/3))+(m.tool||0)),r);u.over=pick(OVER.map((_,i)=>i),2,r);u.streak=[0,0]}
// 試し遊び：段とビルドを選んで始める。寿命は、人がその段に着いた時の実測に近い値
const BUILDS=[{id:'none',n:'道具なし',t:[]},{id:'ash',n:'長灰',s:'長く伸ばして、大きく奪う',t:['filter','holder','ruler','heap','cigar']},{id:'push',n:'押し付け',s:'上手く渡して、相手に落とさせる',t:['match','breath','tray','holder','heap']},{id:'curse',n:'呪い',s:'節と少ない寿命を、力に変える',t:['tako','lighter','photo','belt','filter']},{id:'ring',n:'輪',s:'赤い輪で、寿命を増やす',t:['lip','lens','glove','lung','filter']},{id:'any',n:'くじ引き',t:[]},{id:'vs',n:'効く物',t:[]}];
const LIFE=[10,10,11,15,18,20,22,24,25,26];
function trial(n,b,r=Math.random,who){const u=create(r);u.test=b;u.stage=n;u.life=n>=14?34:LIFE[Math.min(n,9)];if(n>=9)u.lit=1;u.past=1;enter(u,r);if(who&&who!==u.who){u.who=who;u.mood=null;u.foe=u.foeMax=foeLife(n,who)}const l0=u.life,eff=b==='vs'?pick(VS[u.who]||[],3,r):[],any=b==='any'||b==='vs'?[...eff,...pick(TOOLS.filter(t=>!eff.includes(t.id)),5-eff.length,r).map(t=>t.id)]:null;for(const i of any||BUILDS.find(x=>x.id===b).t)put(u,i,any?tw(r,n):null);u.life=l0;u.offer=cigs(u,r);return u}
const cigs=(u,r)=>u.n===0?['plain']:pick(CIGS.map(c=>c.id),2,r);
const list=(u,w)=>w?u.foeTools:u.tools;
const ADD=['lung','skip','jolt','burn','calmK','gum','ear','shade','catch'],mix=(o,m)=>{for(const k in m||{})ADD.includes(k)?o[k]+=m[k]:o[k]*=m[k]};
const tws=u=>u.tools.flatMap(i=>wl(u.tw[i]).map(t=>t.wild?W_[(u.wild||{})[i]]||t:t)),bossy=u=>u.who!=='yani';
function mods(u,w){const o={...S.M0};for(const id of list(u,w))mix(o,T[id].m);if(w){mix(o,QUIRK[u.who]);mix(o,(MO[u.mood]||{}).m);if(u.who==='uri'&&u.rage)o.jolt+=.3}else{if(u.tools.includes('clock')&&['shi','kou'].includes(u.who))o.jolt+=.5;for(const t of tws(u))mix(o,t.m);if(u.copy)mix(o,T[u.copy].m)}if(list(u,w).includes('photo')&&(w?u.foe:u.life)<=4)o.tough*=1.16;return o}
function rings(c,u,r){const o=[],n={red:c.red+[0,1].filter(w=>list(u,w).includes('lens')).length,black:c.black};for(const k in n)for(let i=0;i<n[k];i++)for(let g=0;g<60;g++){const a=.55+r()*2.35;if(o.every(q=>Math.abs(q.a-a)>.3)){o.push({a,k});break}}return o}
function cond(u,c){const o={limit:1,w0:1,rate:1};for(const q of[stage(u).c,c||{},(MO[u.mood]||{}).c||{},u.rage?{rush:1}:{},u.sky!=null?OVER[u.sky][3]:{}])for(const k in q)['limit','w0','rate'].includes(k)?o[k]*=q[k]:o[k]=Math.max(o[k]||0,q[k]);return o}
function begin(u,id,r=rand(u,'begin')){const c=C[id],b=u.box;u.sky=b==='sky'?Math.floor(r()*OVER.length):null;if(bossy(u)&&!u.rage&&u.foe<=u.foeMax/2)u.rage=1;u.wild={};for(const i of u.tools)if(wl(u.tw[i]).some(t=>t.wild))u.wild[i]=pick(TW.filter(t=>!t.wild&&!t.life),1,r)[0].id;const sm=tws(u).filter(t=>t.ring&&r()<t.ring).length;const q=u.foeTools.filter(i=>!u.tools.includes(i));u.copy=u.tools.includes('mirror')&&q.length?pick(q,1,r)[0]:null;u.cig=id;u.n++;u.k++;return S.create(r()*1e9|0,u.first,S.R,{mods:[mods(u,0),mods(u,1)],cig:cond(u,c.c),rings:rings({...c,red:Math.min(5,c.red+(stage(u).red||0)+u.red+sm+(b==='bare'?1:0)),black:c.black+(b==='curse'?2:0)},u,r)})}
// by が落とさせた時に奪う年数：自分が吸った長さ1cmにつき2年
function damage(u,by,s){const a=s.a,h=x=>list(u,by).includes(x),c=C[u.cig]||{},bo=bossy(u);let m=(c.mul||1)*((MO[u.mood]||{}).mul||1),d=s.bet[by]*G.per,ad=0;if(h('ruler')&&a>3)m*=1.5;if(h('cigar')&&a>3.2)m*=2;
 if(!by){if(bo)m*=vsMul(u);for(const t of tws(u)){if(t.mul)m*=t.mul;if(t.low&&u.life<=5)m*=t.low;if(t.k1&&u.k<=1)m*=t.k1;if(t.k4&&u.k>=4)ad+=t.k4;if(t.tall&&a>3)m*=t.tall;if(t.low_a&&a<2.6)m*=t.low_a;if(t.lone&&u.tools.length<=2)m*=t.lone;if(t.full&&u.tools.length>=G.slots)m*=t.full;ad+=t.add||0}}
 m=Math.min(m,3.5);if(u.box==='short')m*=1.8;if(u.box==='sky')m*=1.2;if(h('heap'))d+=Math.min(3,u.streak[by]);if(h('lighter'))d+=1.5;d=d*m+(c.add||0)+ad+rise(u);
 if(by){if(bo)d*=vsHit(u);if(u.stage>=30)d*=1+.07*(u.stage-29);if(u.tools.includes('slip'))d-=['uri','jou'].includes(u.who)?2:1;for(const t of tws(u))d-=t.cut||0;d=Math.max(.5,d)}return r1(d)}
// 同じ段階で本数を重ねるほど、賭けが上がる（3本目から）
const rise=u=>G.rise*Math.max(0,u.k-2);
const redGain=(u,w)=>G.red+(list(u,w).includes('lip')?1:0)+(w?0:tws(u).reduce((a,t)=>a+(t.red||0),0));
function red(u,w){const g=redGain(u,w);if(w)u.foe=Math.max(u.foe,Math.min(u.foeMax,r1(u.foe+g)));else u.life=r1(u.life+g);return g}
const black=(u,w)=>{if(!w){const e=tws(u).reduce((a,t)=>a+(t.black||0),0);if(e)u.life=r1(u.life+e)}if(!w&&u.tools.includes('tako')){u.add=r1(u.add+2);return 2}if(!list(u,w).includes('glove'))return 0;if(w)u.foe=Math.min(Math.max(u.foe,u.foeMax),r1(u.foe+.5));else u.life=r1(u.life+.5);return .5};
const free=(u)=>TOOLS.filter(t=>!u.tools.includes(t.id));
// 会話：id の会話を始める。終わったら aft（'next' なら次の札）へ
const seen=(u,id)=>((u.mem||{}).seen||[]).includes(id);
const cnt=(u,k,w)=>{const m=u.mem=u.mem||{},c=m.c=m.c||{};if(w){c[k]=c[k]||{};c[k][w]=(c[k][w]||0)+1}else c[k]=(c[k]||0)+1};
function talk(u,id,aft,r){const t=K.BY[id],m=u.mem=u.mem||{};if(/^(in|in2|m)_/.test(id))cnt(u,'met',id.split('_')[1]);u.tk=id;u.aft=aft;u.step='talk';u.ga=[r(),r(),r()];u.tseen=[...(u.tseen||[]),id];u.cx=K.ctx(u,t.w||(/^(in|out)_/.test(id)?id.split('_')[1]:''));u.opt=t.hint?null:K.deal(t,u,r);u.pre=t.gen&&(m.seen||[]).includes(id)&&r()<.4?at(K.AGAIN,r()):null;m.seen=(m.seen||[]).filter(x=>x!==id);m.seen.push(id);if(t.hint)hear(u,id)}
const hear=(u,id)=>{u.heard=u.heard||[];if(!u.heard.includes(id))u.heard.push(id);const m=u.mem;m.heard=m.heard||[];if(!m.heard.includes(id))m.heard.push(id)},heardOf=(u,w)=>(u.heard||[]).map(i=>K.BY[i]).filter(h=>h.w===w);
// まだ聞いていない噂。別の道具の話と、初めての話を先に
function rumor(u,w,r){let a=K.HINTS.filter(h=>h.w===w&&!(u.heard||[]).includes(h.id)&&(!h.need||h.need(u.mem||{})));for(const f of[h=>!heardOf(u,w).some(x=>x.i===h.i),h=>!seen(u,h.id)]){const b=a.filter(f);if(b.length&&r()<.8)a=b}return a.length?pick(a,1,r)[0]:null}
const at=(a,x)=>a[Math.floor(x*a.length)%a.length];
const fl=(u,a)=>[].concat(a).map(l=>K.fill(l,u.mem,u.cx));
function tkOf(u){const t=K.BY[u.tk];if(!t.hint)return{...t,l:fl(u,u.pre?[u.pre,...t.l]:t.l),a:(u.opt||[0,1,2]).map(i=>typeof i==='string'?K.GEN[+i.slice(1)]:t.a[i]).filter(Boolean)};const c=at(K.CARE,u.ga[1]),d=at(K.CARE.filter(x=>x!==c),u.ga[2]);return{...t,a:[at(K.ASK,u.ga[0]),c,d]}}
function answer(u,i,r=rand(u,'talk')){const t=tkOf(u),a=t.a[i];if(!a)return null;const m=u.mem,o={r:fl(u,a.rs?at(a.rs,r()):a.r),fx:[]};if(a.k==='y')u.yasa++;if(a.k==='s')u.sasoi++;if(a.m)m[a.m[0]]=a.m[1];if(a.fr){m.fr=m.fr||{};const w=u.tk.split('_')[1];m.fr[w]=(m.fr[w]||0)+1}
 const note=h=>{hear(u,h.id);o.fx.push(`聞いた話：${h.memo}`)};if(t.hint)o.fx.push(`聞いた話：${t.memo}`);if(a.h)note(K.BY[a.h]);
 if(a.e==='hint'){const h=r()<.6?rumor(u,t.w,r):null;if(h){o.r=h.l.slice();note(h)}else o.r=at(K.NONE,r()).slice();if(!t.hint&&!h){life(u,1);o.fx.push('寿命+1年')}}
 else if(a.e){const[,k,d]=/^(life|add|foe)([+-].+)$/.exec(a.e),n=+d;if(k==='life'){life(u,n);o.fx.push(`寿命+${n}年`)}if(k==='add'){u.add=r1(u.add+n);o.fx.push(`次に勝つと、奪う年数+${n}年`)}if(k==='foe'){u.foe=u.foeMax=Math.max(3,r1(u.foe+n));o.fx.push(`${WHO[u.who].n}の寿命−${-n}年`)}}
 if(u.aft==='next')next(u,r);else if(K.BY[u.aft])talk(u,u.aft,K.BY[u.aft].nx,r);else u.step=u.aft;return o}
// 1本目の前の場面。会話だけで、寿命や道具は変わらない
function start(u,r=Math.random){const id=K.start(u,r);if(id)talk(u,id,K.BY[id].nx,r)}
// 節目の相手と顔を合わせる会話。2回目からは、別の話か、省略
const meet=(u,r,p=1)=>!seen(u,'in_'+u.who)?'in_'+u.who:r()>=p?null:!seen(u,'in2_'+u.who)&&r()<.35?'in2_'+u.who:K.group('m_',u.who,u,r);
// お迎えが済んだ回数を数える（会話で使う）
const died=u=>{if(!u.gone){u.gone=1;cnt(u,'dead');cnt(u,'by',u.who)}};
// 節目が近づくと、次の相手に効く物が混じりやすい。節目を越えた時は、どれにもひとことが2つ付く
function offerTools(u,r,prize){u.offer=pick(free(u),3,r).map(t=>t.id);u.otw={};for(const i of u.offer)u.otw[i]=tw(r,u.stage,prize?1:0);
 const w=ahead(u);if(w&&!u.offer.some(i=>works(w,i,u.otw[i]))&&r()<.5){const q=VS[w].filter(i=>!u.tools.includes(i)&&!u.offer.includes(i)),kn=q.filter(i=>heardOf(u,w).some(h=>h.i===i)),p=pick(kn.length&&r()<.75?kn:q,1,r)[0];if(p){delete u.otw[u.offer[2]];u.offer[2]=p;u.otw[p]=tw(r,u.stage,prize?1:0)}}}
// いま備えるべき節目の相手（10段目から見える。31段目からは、来るまでわからない）
const ahead=u=>u.stage<9?null:bossy(u)?u.who:nextBoss(u.stage)<30?ALL[(nextBoss(u.stage)-14)/5]:null;
function finish(u,s,r=rand(u,'finish')){const by=s.loser^1,o={by,win:by===0};let d=damage(u,by,s)+(by===0?u.add:0);
 if(by===0&&u.tools.includes('dice')){const q=[.6,.8,1,1.3,1.7,2.2][r()*6|0];d*=q;o.dice=q}
 if(by===0)for(const t of tws(u))if(t.whim)d*=.7+r();
 if(by===0&&u.who==='uri'&&!u.fib&&!u.tools.includes('slip')){u.fib=1;d/=2;o.fib=true}
 if(by===1&&u.tools.includes('coin')){o.coin=r()<.5?1:-1;if(o.coin>0)d/=2}
 o.dmg=d=r1(d);u.add=0;u.first=s.loser;u.streak[by]++;u.streak[s.loser]=0;
 if(by===0){u.wins++;u.best=Math.max(u.best,d);u.foe=Math.max(0,r1(u.foe-d))}else u.life=Math.max(0,r1(u.life-d));
 if(!o.win&&u.life>0&&u.life<=3&&!u.belt&&u.tools.includes('belt')){u.belt=1;u.life=r1(u.life+4);o.belt=true}
 if(by===0&&u.foe<=0&&u.who==='shi'&&u.stage>=29&&!u.up){u.up=1;u.foe=UP[0];o.up=u.foe}
 if(u.life<=0){if(!u.redo&&!u.test){u.redo=1;u.step='redo';u.offer=pick(REDO.filter(x=>!x.ok||x.ok(u)),2,r).map(x=>x.id);o.redo=true}else{u.step='dead';o.dead=true;died(u)}return o}
 if(o.win&&u.box==='bare'){u.life=r1(u.life+1.5);o.bonus=1.5}
 if(o.win){const e=tws(u).reduce((a,t)=>a+(t.win||0),0);if(e){u.life=r1(u.life+e);o.bonus=r1((o.bonus||0)+e)}}
 if(u.foe<=0){o.stage=u.stage;o.who=u.who;o.boss=bossy(u);if(o.boss)u.fork=1;o.heal=u.box==='long'?0:u.loan?0:G.heal+(o.boss?3:0)+((MO[u.mood]||{}).heal||0);if(u.loan)u.loan--;u.life=r1(u.life+o.heal);u.stage++;u.red=0;if(u.tools.includes('box')){if(u.tools.length<G.slots){const t=pick(free(u),1,r)[0];put(u,t.id,tw(r));o.box=t.id}else{u.life=r1(u.life+2);o.box='life'}}enter(u,r);u.first=1;u.ev=1}
 u.offer=[];if(o.win&&u.box==='yami'){const t=pick(free(u),1,r)[0];if(u.tools.length>=G.slots)u.tools.splice(r()*u.tools.length|0,1);put(u,t.id,tw(r));o.got=t.id}
 else if(o.win&&u.box!=='bare')offerTools(u,r,o.boss);
 if(o.boss){cnt(u,'beat',o.who);const id=!seen(u,'out_'+o.who)?'out_'+o.who:r()<.85?K.group('o_',o.who,u,r):null;if(id){talk(u,id,u.offer.length?'tool':'next',r);return o}}
 if(!o.win&&u.life<=3&&!u.lowt&&u.stage>0&&(!seen(u,'low')||r()<.75)){u.lowt=1;talk(u,!seen(u,'low')?'low':K.group('low_','',u,r)||'low','next',r);return o}
 u.step=u.offer.length?'tool':'cig';if(u.step==='cig')next(u,r);return o}
// 差し戻し：選んだ条件で、同じ相手の続きから。null なら、そのままお迎え
function redo(u,id,r=rand(u,'redo')){if(!id){u.step='dead';died(u);return}REDO.find(x=>x.id===id).f(u,r);u.redo=2;u.first=0;u.step='cig';u.offer=cigs(u,r)}
// 道具を選んだ後：段を越えた直後なら出来事、10段目の前と14段目の前は分かれ道、それ以外は次の1本
function next(u,r=rand(u,'next')){if(u.prep===2){u.prep=0;const e=VS[u.who].filter(i=>!u.tools.includes(i));if(e.length){const g=pick(e,2,r);u.offer=pick([...g,...pick(free(u).map(t=>t.id).filter(i=>!e.includes(i)),3-g.length,r)],3,r);u.otw={};for(const i of u.offer)u.otw[i]=tw(r,u.stage);u.given=1;u.step='tool';return}}u.given=0;
 if(u.fork){u.fork=0;const e=ends(u);if(!u.test&&(!u.past||e.asa||e.ochi)){u.ev=1;u.step='end';return}}
 if(u.ev&&bossy(u)){u.ev=0;u.event='prep';u.eo=[0,...pick([1,2,3,4,5,6,7,8],2,r)].sort((a,b)=>a-b);u.step='event';return}
 if(u.ev&&u.ev!==3){const w=ahead(u),nb=nextBoss(u.stage),d=nb-u.stage,odd=u.stage%2;let id=null;
  // 5段前から噂が混じる。3段前までに1つも聞いていなければ、必ず聞ける
  if(w&&d===2&&!seen(u,'pre_'+w))id='pre_'+w;else if(w&&d===2&&r()<.6)id=K.group('p_',w,u,r);else if(w&&r()<(d<=3&&!heardOf(u,w).length?1:.5))id=(rumor(u,w,r)||{}).id;
  if(id){u.ev=odd?0:3;talk(u,id,'next',r);return}
  if(odd&&(id=K.choose(u,r))){u.ev=0;talk(u,id,'next',r);return}}
 if(u.ev){u.ev=0;let p=EVENTS.filter(e=>(e.n||0)<=u.stage).map(e=>e.id).filter(i=>!u.seen.includes(i));if(!p.length){u.seen=[];p=EVENTS.map(e=>e.id)}u.event=pick(p,1,r)[0];evPick(u,r);u.seen.push(u.event);u.step='event';return}
 if(u.stage===9&&!u.lit){u.step='last';return}
 if(bossy(u)&&!u.intro&&!u.k){u.intro=1;const id=meet(u,r);if(id){talk(u,id,'next',r);return}}
 u.step='cig';u.offer=cigs(u,r)}
const NEED=6,ends=u=>({asa:u.yasa>=NEED||u.stage>=30,ochi:u.sasoi>=NEED||u.stage>=30});
// 上司の後の分かれ道：go=続ける asa=2人で朝を迎える ochi=一緒に堕ちる
function end(u,k,r=rand(u,'end')){if(k!=='go'){if(!ends(u)[k])return false;u.step=k;return true}u.past=1;next(u,r);return true}
const life=(u,d)=>{u.life=Math.max(.5,r1(u.life+d))},gift=(u,r)=>{const t=pick(TOOLS.filter(t=>!u.tools.includes(t.id)),1,r)[0];if(!t||u.tools.length>=G.slots){life(u,2);return'机がいっぱいなので、寿命を2年もらった。'}{const w=tw(r,u.stage);put(u,t.id,w);return`「${nameOf(t.id,w)}」を手に入れた。${wl(w).map(t=>t.d+'。').join('')}`}};
// 段の合間の出来事。a[].f は結果の文を返す
const EVENTS=[
 {id:'vend',t:'自動販売機',d:'「あたたかい」の列に、なぜか道具が並んでいる。',a:[{n:'2年ぶんの寿命を入れる',s:'道具が1つ出る',ok:u=>u.life>3,f:(u,r)=>{life(u,-2);return gift(u,r)}},{k:'s',n:'蹴る',s:'半々で、道具か、痛い目',f:(u,r)=>r()<.5?gift(u,r):(life(u,-1),'足の小指をぶつけた。寿命−1年。')}]},
 {id:'butt',t:'落ちている1本',d:'まだ長い。誰も見ていない。ヤニエルは、見ている。',a:[{k:'s',n:'拾う',s:'次に勝つと、奪う年数+3年',f:u=>{u.add+=3;return'「……今のは、清掃です。よね？」'}},{k:'y',n:'見なかったことにする',s:'寿命+1年',f:u=>{life(u,1);return'ヤニエルが、心から残念そうな顔をした。'}}]},
 {id:'nap',t:'ヤニエルの仮眠',d:'座ったまま寝ている。手だけが、箱を離さない。',a:[{k:'y',n:'起こさない',s:'寿命+2年',f:u=>{life(u,2);return'「……寝ていません。目を閉じて、監視していました」'}},{k:'s',n:'道具を1つ借りる',s:'相手の道具が1つ減る',ok:u=>u.foeTools.length>0,f:(u,r)=>{const t=pick(u.foeTools,1,r)[0];u.foeTools=u.foeTools.filter(x=>x!==t);return`「${T[t].n}」を、こちらの棚に移した。`}}]},
 {id:'exam',t:'出張健康診断',d:'医者が言う。「8年ですね」。何がとは、言わなかった。',a:[{k:'y',n:'受ける',s:'寿命がちょうど8年になる',f:u=>{u.life=8;return'診断書には「8年。以上」とだけ書いてある。'}},{k:'s',n:'断る',s:'何も起きない',f:()=>'「私も、断っています」と、ヤニエルが小声で言った。'}]},
 {id:'memo',t:'上司の置き手紙',d:'封筒に「ヤニエルへ。必読」。まだ開いていない。',a:[{k:'y',n:'そっと渡す',s:'この段の相手の寿命−2年',f:u=>{u.foe=u.foeMax=Math.max(3,r1(u.foe-2));return'読み終えたヤニエルが、しばらく窓を見ていた。'}},{k:'s',n:'灰皿の下に敷く',s:'寿命+1年',f:u=>{life(u,1);return'安定した。灰皿が。'}}]},
 {id:'dove',t:'本物の鳩',d:'窓に白い鳩。ヤニエルが、羽の色を見比べている。',a:[{k:'y',n:'パンをやる',s:'寿命−1年。この段、赤い輪が1つ増える',ok:u=>u.life>2,f:u=>{life(u,-1);u.red=1;return'鳩が、赤い輪をくわえて置いていった。'}},{k:'s',n:'窓を閉める',s:'寿命+0.5年',f:u=>{life(u,.5);return'「……負けたとは、思っていません」'}}]},
 {id:'swap',t:'両替機',d:'「道具」と「年」しか、選べない。',a:[{n:'道具を1つ入れる',s:'最初に置いた道具が、寿命4年になる',ok:u=>u.tools.length>0,f:u=>{const t=u.tools.shift();life(u,4);return`「${T[t].n}」が、4年になった。`}},{n:'3年を入れる',s:'道具が1つ出る',ok:u=>u.life>4&&u.tools.length<G.slots,f:(u,r)=>{life(u,-3);return gift(u,r)}}]},
 {id:'book',t:'灰色の本',d:'自販機の裏に、湿った本。題名は読めない。ヤニエルは、読めている。',a:[{k:'s',n:'1行だけ読む',s:'黒い節を燃やすと得をする灰皿か、寿命−1年',f:(u,r)=>{if(!u.tools.includes('tako')&&u.tools.length<G.slots&&r()<.65){put(u,'tako',null);return'灰皿の足が、1本増えた。もとは、0本だった。'}life(u,-1);return'「そこ、誤字です」と、ヤニエルが言った。寿命−1年。'}},{k:'y',n:'灰皿の台にする',s:'寿命+1.5年',f:u=>{life(u,1.5);return'ちょうどいい厚さだった。遠くで、何かが怒っている。'}}]},
 {id:'eye',t:'窓に、目',d:'窓いっぱいに、大きな目。まばたきの音がする。「……上司です。お気になさらず」',a:[{k:'s',n:'会釈する',s:'この段、赤い輪が1つ増える',f:u=>{u.red=1;return'目が、少し細くなった。笑ったらしい。'}},{k:'y',n:'カーテンを閉める',s:'この段の相手の寿命−2年',f:u=>{u.foe=u.foeMax=Math.max(3,r1(u.foe-2));return'「……助かりました。あとで、怒られますけど」'}}]},
 {id:'hero',t:'屋上のヒーロー',d:'マスクの男が、煙を吸えずに困っている。口の所が、開かない。',a:[{k:'y',n:'開け方を教える',s:'「変身ライター」か、寿命+2年',f:u=>{if(!u.tools.includes('belt')&&u.tools.length<G.slots){put(u,'belt',null);return'「礼だ」。ベルトに見えたものは、ライターだった。'}life(u,2);return'男は無言で親指を立て、階段で帰った。寿命+2年。'}},{k:'s',n:'見守る',s:'寿命+1年',f:u=>{life(u,1);return'「変身、解けばいいのに」と、ヤニエルが言った。'}}]},
 {id:'candy',t:'白い棒の飴',d:'ヤニエルが箱を差し出す。「画面の都合で、今日はこれを、と言われました」',a:[{k:'y',n:'1本もらう',s:'寿命+2年',f:u=>{life(u,2);return'2人で、飴をなめた。……ヤニエルが、火をつけようとした。'}},{k:'s',n:'「いつものを」',s:'次に勝つと、奪う年数+3年',f:u=>{u.add+=3;return'「……ですよね」。今日いちばんの、いい顔だった。'}}]},
 {id:'vow',t:'禁煙の誓約書',d:'署名欄が2つある。1つは、もう書いてある。何回も。',a:[{k:'y',n:'署名する',s:'寿命+3年。次の1本は、こちらが先に吸う',f:u=>{life(u,3);u.first=0;return'「明日から、ですよね。わかります」'}},{k:'s',n:'裏に落書きする',s:'次に勝つと、奪う年数+2年',f:u=>{u.add+=2;return'ヤニエルの似顔絵。本人が、そっと折って持ち帰った。'}}]},
 {id:'ramen',t:'深夜のラーメン',d:'湯気が立っている。2人とも、これは煙ではない、と思うことにした。',a:[{k:'y',n:'半分こする',s:'寿命+2年。なるとは譲る',f:u=>{life(u,2);return'ヤニエルが、なるとの渦を、しばらく見ていた。目が、そっくりだった。'}},{k:'s',n:'食後の1本を約束する',s:'次に勝つと、奪う年数+3年',f:u=>{u.add+=3;return'「……食後のは、別腹です。いえ、別肺です」'}}]},
 {id:'uranai',t:'占い師',d:'水晶の中が、ずっと煙っている。「掃除は、しない主義でね」',a:[{n:'未来を占う',s:'寿命が、−2年から+4年のどれか',ok:u=>u.life>3,f:(u,r)=>{const d=[-2,-1,1,2,3,4][r()*6|0];life(u,d);return`「あなたは、近いうちに息を吸う」。当たった。寿命${d>0?'+':'−'}${Math.abs(d)}年。`}},{k:'y',n:'ヤニエルを占ってもらう',s:'寿命+1年',f:u=>{life(u,1);return'「この人は……人では、ないね」。ヤニエルが、小さく拍手した。'}}]},
 {id:'mix',t:'福袋（年中）',d:'「中身は選べません」と、大きく書いてある。小さく「私も知りません」。',a:[{n:'道具を全部、中身と取り替える',s:'いまの道具が、すべて別の道具になる',ok:u=>u.tools.length>0,f:(u,r)=>{const n=u.tools.length,q=pick(free(u),n,r);u.tools=[];u.tw={};for(const x of q)put(u,x.id,tw(r));return`袋は、空になった。机は、知らない机になった。`}},{k:'y',n:'袋だけもらう',s:'寿命+1.5年',f:u=>{life(u,1.5);return'ヤニエルが、袋をかぶって静かにしている。落ち着くらしい。'}}]},
 {id:'cake',t:'だれかの誕生日',d:'ろうそくが1本だけ残ったケーキ。名前の所は、溶けて読めない。',a:[{k:'y',n:'2人で吹き消す',s:'寿命+2年',f:u=>{life(u,2);return'消えた後の煙を、2人で、黙って見ていた。長めに。'}},{k:'s',n:'ろうそくで火をつける',s:'この段の相手の寿命−2年',f:u=>{u.foe=u.foeMax=Math.max(3,r1(u.foe-2));return'「おめでとうございます。……誰か」'}}]},
 {id:'shift',t:'寝ている死神',n:2,d:'喫煙所の隅に、鎌を抱えて寝ている人がいる。名札に「勤続400年」。',a:[{k:'y',n:'毛布をかける',s:'寿命+2年',f:u=>{life(u,2);return'寝言で「定時……」と言った。定時という概念を、まだ信じている。'}},{k:'s',n:'名簿をのぞく',s:'道具が1つ出る。寿命−1年',ok:u=>u.life>2,f:(u,r)=>{life(u,-1);return'あなたの名前の横に、丸が付いていた。'+gift(u,r)}}]},
 {id:'sales',t:'路地の売り子',n:3,d:'「お客さん、いい顔色だね。土みたいで」。角の生えた人が、鞄を開けた。帽子のライターから、火が出ている。',a:[{k:'s',n:'試供品をもらう',s:'半々で、道具か、次に勝つと奪う年数+4年',f:(u,r)=>{if(r()<.5)return gift(u,r);u.add+=4;return'「無料だよ。1本目は、ね」。いい笑顔だった。'}},{k:'y',n:'ヤニエルの分も断る',s:'寿命+2年',f:u=>{life(u,2);return'ヤニエルが、断られた側の顔をした。'}}]},
 {id:'lift',t:'エレベーター',n:4,d:'地下のボタンが、数えきれないほどある。いちばん下だけ、濡れている。',a:[{k:'s',n:'いちばん下を押す',s:'相手の寿命+3年。この段、赤い輪が2つ増える',f:u=>{u.foe=u.foeMax=r1(u.foe+3);u.red=2;return'扉が開くと、海だった。扉を閉めた。輪が2つ、入ってきていた。'}},{k:'y',n:'階段で行く',s:'寿命+1.5年',f:u=>{life(u,1.5);return'「羽、使わないんですか」「……羽は、飾りです」'}}]}];
// 出来事に足す選択肢：もとの2つと混ぜて、毎回3つまで出す
const li=(n,s,d,m,k)=>({n,s:s||`寿命+${d}年`,k,f:u=>{life(u,d);return m}}),ad=(n,d,m,k='s')=>({n,s:`次に勝つと、奪う年数+${d}年`,k,f:u=>{u.add=r1(u.add+d);return m}}),fo=(n,d,m,k='y')=>({n,s:`この段の相手の寿命−${d}年`,k,f:u=>{u.foe=u.foeMax=Math.max(3,r1(u.foe-d));return m}}),rg=(n,m,k)=>({n,s:'この段、赤い輪が1つ増える',k,f:u=>{u.red=1;return m}});
const EXTRA={
 vend:[li('「つめたい」を押す','',1.5,'出てきたのは、つめたい、おしるこだった。だれも、得をしなかった。','y'),ad('お釣りの口を、のぞく',2,'奥に、赤い目が1つ。目が合った。10円、くれた。')],
 butt:[li('灰皿に、入れてあげる','',1.5,'「……丁寧な、お見送りです」。ヤニエルが、手を合わせた。','y'),fo('ヤニエルに、譲る',2,'「い、いえ。私は、その。……」。5分後、なくなっていた。')],
 nap:[ad('隣で、寝る',2.5,'起きると、羽が半分、こちらにかかっていた。羽の主は、寝たふりをしている。'),li('寝言を、聞く','',1.5,'「……あと、1本……」。ヤニエルは、寝ていても、ヤニエルだった。','y')],
 exam:[li('ヤニエルを、診てもらう','',1.5,'「天使ですね」と、医者は言った。それで、終わった。','y'),ad('息を吐く検査を、受ける',2.5,'機械が、煙を吐いて止まった。「……機械の、ほうですね」')],
 memo:[rg('透かして見る','透けたのは、裏の落書きだった。灰皿の絵。上司の、自画像らしい。','s'),li('「読んだ？」と聞く','',1,'「読みました。……封は、開けていませんけど」。毎週、同じ文らしい。','y')],
 dove:[li('ヤニエルを、紹介する','',1.5,'鳩が、深く頭を下げた。ヤニエルも、下げた。5回、くり返した。','y'),ad('「どっちが、本物？」',2,'「…………本物、の、定義に、よります」')],
 swap:[li('機械を、ほめる','',1,'『ドウモ』と、出た。お釣りの所から、1年、出てきた。','y'),ad('裏側を、のぞく',2.5,'中に、人がいた。会釈された。閉めた。')],
 book:[ad('声に出して、読む',3,'ヤニエルが、耳をふさいだ。「……発音が、よすぎます」'),li('図書館に、返しに行く','',2,'延滞、4000年。「……私が、払っておきました。鳩で」','y')],
 eye:[ad('じゃんけんを、する',2.5,'目は、3回まばたきした。……パー、だったらしい。勝った。'),li('目薬を、さしてあげる','',1.5,'1本では、足りなかった。窓が、少し、うれしそうに曇った。','y')],
 hero:[ad('ポーズを、教わる',2.5,'ヤニエルも、小さくやっていた。決めの所で、灰が落ちた。'),fo('写真を、頼む',2,'男と、ヤニエルと、あなた。ヤニエルだけ、目を閉じていた。')],
 candy:[ad('火を、つけてみる',2,'甘い匂い。2人で、少しだけ、黙った。「……ありですね」'),fo('半分に、折る',2,'「はい。……大きいほうを、どうぞ。いえ、こっちが。……いえ」')],
 vow:[li('ヤニエルの分に、日付を足す','',2,'『来世から』。ヤニエルが、2回、うなずいた。','y'),ad('紙飛行機にする',2.5,'よく飛んだ。上司の窓に、刺さった。「……帰りましょう」')],
 ramen:[li('七味を、かける','',1.5,'かかりすぎた。ヤニエルの、輪が、少し赤くなった。','y'),fo('チャーシューを、あげる',2,'「……お供え、ですか」。3秒で、なくなった。')],
 uranai:[ad('占い師を、占う',2.5,'「あんた、いい目をしてるね」。水晶は、ただの、丸い灰皿だった。'),li('「掃除しようか」','',2,'水晶を拭くと、ヤニエルの顔が映った。後ろから、のぞいていただけだった。','y')],
 mix:[li('袋を、2人でかぶる','',2,'暗い。「……近いです。……あの。もう少しだけ」','s'),ad('値段を、聞く',2,'「気持ちで、結構です」。気持ちを、置いてきた。少し、軽くなった。')],
 cake:[li('名前の所に、「ヤニエル」と書く','',2.5,'「……わ、私は、今日では。……今日で、いいです」','y'),rg('ろうそくを、もう1本足す','「……2歳、ですか」。火が、2つになった。','s')],
 shift:[fo('肩に、付せんを貼る',2.5,'『本日、休み』。だれも、起こしに来なくなった。'),ad('寝言に、返事をする',2.5,'「……承知しました」と、寝たまま言われた。何かが、承認された。')],
 sales:[li('世間話だけ、する','',2,'天気と、腰の話で、30分。「……売るの、忘れてた」','y'),fo('「似合う帽子だね」',2,'角が、少し赤くなった。商売道具を1つ、置き忘れていった。')],
 lift:[ad('全部の階を、押す',3,'全部の階で、同じ人が乗ってきた。「……あなたでしたね。乗ってきたの」'),li('開くのボタンを、押し続ける','',2,'「どなたか、来るんですか」。だれも、来なかった。でも、待つ時間は、増えた。','y')]};
const EVENTS2=[
 {id:'mirror2',t:'トイレの鏡',d:'2人で並んで、手を洗う。鏡には、1人しか、映っていない。',a:[li('どっちが映ってる？','',1.5,'「……私です。……え。では、あなたは」。まばたきすると、2人いた。','y'),ad('手を振る',2.5,'鏡の中のほうが、少し早かった。「……先を、越されましたね」'),fo('曇らせる',2,'曇りに、ヤニエルが『禁煙』と書いた。すぐ、垂れて消えた。')]},
 {id:'karaoke',t:'だれもいないカラオケ',d:'扉が開いている。次の曲が、もう、入っている。題名は『あと1本』。',a:[li('2人で、歌う','',2,'92点。ヤニエルの所だけ、採点が、煙で読めなかった。','y'),ad('ヤニエルに、任せる',3,'歌い出しから、サビだった。「……それしか、知らなくて」'),rg('マイクを、灰皿の横に置く','灰の落ちる音が、部屋中に響いた。「……いい音、ですね」','s')]},
 {id:'post',t:'宛先のない手紙',n:1,d:'ポストの上に、1通。『これを開けた人へ』。',a:[li('開けて、読む','',2,'『寒いので、あたたかくしてください』。それだけだった。','y'),ad('返事を、書く',2.5,'『あなたも』。次の日、ポストが、少し、得意そうだった。','y'),fo('ヤニエルに、読んでもらう',2,'「……これ、私の字です。……いつの、でしょう」')]},
 {id:'moonbus',t:'終電の後のバス',n:2,d:'行き先は『つきあたり』。運転手が、いない。席は、2つ、空いている。',a:[li('乗らないで、見送る','',2,'バスは、少し待って、それから行った。窓に、手を振る人が、映っていた。','y'),ad('1区間だけ、乗る',3,'着いたのは、同じ停留所だった。ヤニエルの髪に、砂が付いていた。'),{n:'時刻表を見る',s:'道具が1つ出る。寿命−1年',ok:u=>u.life>2,f:(u,r)=>{life(u,-1);return'次は『4000年後』。'+gift(u,r)}}]},
 {id:'claw',t:'クレーンゲーム',d:'景品は、灰皿と、灰皿と、灰皿。1つだけ、小さい天使の人形。',a:[li('天使を、ねらう','',2,'取れた。ヤニエルに、似ていない。「……似ています。目が」','y'),{n:'灰皿を、ねらう',s:'半々で、道具か、痛い目',k:'s',f:(u,r)=>r()<.5?gift(u,r):(life(u,-1),'「……惜しい。あと、1回だけ」。12回、やった。寿命−1年。')},ad('台を、ゆらす',2,'警報の代わりに、お経が流れた。2人で、頭を下げて出た。')]},
 {id:'nightschool',t:'禁煙教室',n:3,d:'「では、やめられた方、手を挙げて」。先生も、挙げていない。',a:[li('手を、挙げる','',2,'拍手された。ヤニエルが、いちばん、強く拍手していた。','y'),fo('ヤニエルに、発表させる',2.5,'「3日、です。……延べ、で」。教室が、どよめいた。'),ad('休憩時間を、聞く',3,'全員が、同じ場所に集まった。先生も、いた。')]},
 {id:'fog',t:'深い霧',n:4,d:'前が見えない。遠くで、大きいものが、ゆっくり息をしている。',a:[li('手を、つなぐ','',2,'冷たい手だった。霧が晴れると、だれも、つないでいなかった。……では、だれと。','s'),ad('名前を、呼ぶ',3,'3つ、返事が返ってきた。1つは、ヤニエル。1つは、こだま。もう1つは、数えないことにした。'),fo('じっと、待つ',2.5,'「……霧では、ありませんでした。……長い、ため息です。上司の」')]},
 {id:'lost',t:'迷子の人魂',d:'小さい火が、足もとを、行ったり来たりしている。',a:[li('送っていく','',2,'出口まで、100歩。最後に、くるっと回って、消えた。「……お見送り、上手ですね」','y'),ad('火を、借りる',2.5,'「……その使い方は、想定外だと、思います」。火は、少し誇らしそうだった。'),rg('ヤニエルに、渡す','手のひらで、丸くなった。「……あったかい。……報告、しないでおきます」','y')]}];
EVENTS.push(...EVENTS2);for(const e of EVENTS)if(EXTRA[e.id])e.a.push(...EXTRA[e.id]);
// 今回出す選択肢を決める（1つは必ず押せる物）
const evPick=(u,r)=>{const e=EVENTS.find(q=>q.id===u.event),ix=e.a.map((_,i)=>i),fr=pick(ix.filter(i=>!e.a[i].ok),1,r);u.eo=[...fr,...pick(ix.filter(i=>!fr.includes(i)),2,r)].sort((a,b)=>a-b)};
const PREPX=[li('深呼吸を、3回','',2.5,'2回目で、ヤニエルが、むせた。何も、吸っていないのに。','y'),ad('上着を、借りる',4,'羽の穴が、2つ。煙と、少しだけ、石けんの匂い。'),{n:'先に、席に着く',s:'寿命+1.5年。次の1本は、こちらが先に吸う',f:u=>{life(u,1.5);u.first=0;return'椅子が、まだ、冷たい。……相手の席も、少しだけ、離しておいた。'}},{n:'作戦会議をする',s:'相手の話を1つ聞ける。寿命+1年',k:'y',f:(u,r)=>{life(u,1);const h=rumor(u,u.who,r);if(!h)return'「……作戦は、全部、出ました」。あとは、吸うだけだ。';hear(u,h.id);return'紙に、丸と、矢印。ヤニエルが、端に書き足した。「'+h.memo+'」'}},rg('お守りを、結ぶ','赤い糸だった。……よく見ると、輪が、付いていた。','y'),fo('椅子を、低くしておく',3,'「……せこい、ですか」「いえ。……もう少し、低く」')];
// 節目の直前：備える
const PREP={shi:'通路の奥から、咳が聞こえる。ヤニエルが、声をひそめた。「先輩です。……音に気をつけて。受け取る時も」',uri:'甘い匂いがする。ヤニエルが、財布を伏せた。「重いのを、押し付けてきます。……受け取り方です、大事なのは」',kou:'自撮り棒の影が、先に見えた。ヤニエルが、ため息をついた。「何を言われても、吸わないで。……言い返しても、だめです」',jou:'床が、濡れている。ヤニエルが、背筋を伸ばした。「目が開いたら、息を止めて。……領収書は、お持ちですか」'};
const prep=u=>({id:'prep',t:`${u.stage+1}段目の前に`,d:PREP[u.who],a:[{n:'ヤニエルの備品を見せてもらう',s:'3つの中から、1つ選べる。全部が役に立つとは限らない。寿命−2年',ok:u=>u.life>3&&VS[u.who].some(i=>!u.tools.includes(i)),f:u=>{life(u,-2);u.prep=2;return'ヤニエルが、机の下から箱を出した。「備品です。……私物の、備品です」'}},{n:'先に名簿をのぞく',s:`${WHO[u.who].n}の寿命−4年`,f:u=>{u.foe=u.foeMax=Math.max(3,r1(u.foe-4));return`${WHO[u.who].n}の欄に、消しゴムをかけた。4年ぶん、薄くなった。`}},{k:'y',n:'2人で、ひと休みする',s:'寿命+3年',f:u=>{life(u,3);return'何も燃やさずに、5分いた。5分は、長かった。'}},...PREPX]});
const evOf=u=>{const e=u.event==='prep'?prep(u):EVENTS.find(e=>e.id===u.event);return u.eo?{...e,a:u.eo.map(i=>e.a[i]).filter(Boolean)}:{...e,a:e.a.slice(0,3)}};
function choose(u,i,r=rand(u,'choose')){const a=evOf(u).a[i];if(!a||a.ok&&!a.ok(u))return null;if(a.k==='y')u.yasa++;if(a.k==='s')u.sasoi++;const m=a.f(u,r);next(u,r);return m}
// 10段目の前：火をつけるか、つけないか。つけなければ真の結末
function last(u,lit,r=rand(u,'last')){if(!lit){u.step='true';return}u.lit=1;next(u,r)}
// 机がいっぱいの時は、drop で片づける道具を選ぶ
function take(u,id,r=rand(u,'take'),drop=null){if(id){if(u.tools.length>=G.slots){if(!u.tools.includes(drop))return false}else drop=null;const c=T[id].cost||0;if(u.life<=c)return false;u.life=r1(u.life-c);if(drop){u.tools=u.tools.filter(t=>t!==drop);delete u.tw[drop]}put(u,id,(u.otw||{})[id])}else u.life=r1(u.life+G.skip);next(u,r);return true}
root.RUN={start,UP,SAVE,cnt,died,VM,vsMul,vsHit,talk,tkOf,answer,meet,heardOf,rumor,effOf,ALL,VS,works,ahead,isBoss,nextBoss,MOOD,MO,wl,evOf,bossy,OVER,WHO,TW:W_,BOX,X,REDO,redo,end,ends,NEED,idx,nameOf,rand,put,G,BUILDS,trial,STAGES,EVENTS,stage,foeSkill,foeLife,choose,last,cond,TOOLS,T,CIGS,C,FOE,create,begin,finish,take,damage,rise,red,black,redGain,mods};if(typeof module!=='undefined')module.exports=root.RUN;
})(typeof window!=='undefined'?window:globalThis);
