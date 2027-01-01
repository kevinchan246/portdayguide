// Resolve within the selected port. A single plausible suggestion is not proof of
// a traveler's terminal. Only exact, ordered endpoints may start a transfer.

  'use strict';
  const norm=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f'’]/g,'')
    .replace(/(?:->|=>|→|⇒|⟶|⟹)/g,' to ').replace(/[^a-z0-9\u3040-\u9fff]+/g,' ').trim();
  const synonyms={
    'Tokyo Station':'tokyo stn|東京駅|東京站|东京站|东京车站|東京車站',
    'Tokyo hotel':'hotel in tokyo|my hotel in tokyo|tokyo hotels|tokyo city hotel|central tokyo hotel|东京酒店|東京酒店|东京的酒店|東京的酒店|东京市区酒店|東京市區酒店|东京饭店|東京飯店',
    'Haneda Airport (HND)':'haneda|hnd|羽田',
    'Shibuya Station':'shibuya|涩谷|澀谷|涉谷|渋谷',
    'Osanbashi Cruise Terminal':'osanbashi|osambashi|osan bashi|oshanbashi|大栈桥|大棧橋|大さん橋|大桟橋',
    'Shinko Cruise Terminal':'shinko|hammerhead|新港|新港码头|新港碼頭',
    'Daikoku Cruise Terminal':'daikoku|大黑|大黒',
    'Tempozan Cruise Terminal':'tempozan|天保山',
    'Osaka Aquarium Kaiyukan':'kaiyukan|aquarium|海游馆|海遊館',
    'Osaka Castle':'castle|大阪城',
    'Orlando Airport (MCO)':'mco|orlando airport|orlando international airport|奥兰多机场|奧蘭多機場|奥兰多国际机场|奧蘭多國際機場',
    'Houston Hobby (HOU)':'hou|hobby|威廉霍比|霍比机场|霍比機場',
    'Houston Intercontinental (IAH)':'iah|george bush|bush intercontinental|休斯顿洲际机场|休斯頓洲際機場|布什机场|布什機場|布希機場',
    'Long Beach Airport (LGB)':'lgb|long beach airport|长滩机场|長灘機場',
    'Long Beach Cruise Terminal':'long beach cruise port|windsor way|queen mary|长滩邮轮码头|長灘郵輪碼頭|长滩港|長灘港',
    'World Cruise Center, San Pedro':'san pedro|world cruise center|swinford|圣佩德罗|聖佩德羅',
    'Barcelona Airport (BCN)':'bcn|el prat|barcelona airport|barcelona international airport|巴塞罗那机场|巴塞隆納機場|巴塞羅那機場',
    'Sagrada Família':'sagrada familia|sagrada|圣家堂|聖家堂|圣家大教堂|聖家大教堂',
    'Whittier Cruise Terminal':'whittier port|whittier cruise port|whittier terminal|惠蒂尔码头|惠蒂爾碼頭|惠提尔码头|惠提爾碼頭',
    'Anchorage Airport (ANC)':'anc|anchorage airport|ted stevens|anchorage international airport|安克雷奇机场|安克雷奇機場|安克雷奇国际机场',
    'Coxen Hole':'coxen hole|考克森霍尔|考克森霍爾',
    'Mahogany Bay / Isla Tropicale':'mahogany bay|isla tropicale|红木湾|紅木灣|桃花心木湾|桃花心木灣',
    'West Bay Beach':'west bay|tabyana|西湾海滩|西灣海灘|西湾沙滩',
    'Royal Watler tender landing':'royal watler|royal walter',
    'North tender landing':'north terminal|north tender|north landing|north pier|北码头|北碼頭',
    'South tender landing':'south terminal|south tender|south landing|south pier|南码头|南碼頭',
    'Seven Mile Beach · Governor’s Beach':'seven mile beach|seven mile|governors beach|7 mile beach|7 mile|七英里海滩|七英里海灘',
    'Prince George Wharf':'prince george|拿骚邮轮港|拿騷郵輪港|乔治王子码头|喬治王子碼頭',
    'Junkanoo Beach':'junkanoo|贾卡努海滩|賈卡努海灘',
    'Queen’s Staircase':'queen staircase|queens staircase|女王阶梯|女王階梯',
    'Costa Maya Cruise Port':'costa maya port|costa maya pier|costa maya cruise terminal|玛雅海岸邮轮港|科斯塔玛雅港|科斯塔瑪雅港',
    'Mahahual Malecón':'mahahual|mahahual beach|malecon|马哈瓦尔|馬哈瓦爾',
    'Downtown cruise docks':'downtown docks|downtown juneau|juneau downtown|朱诺市中心|朱諾市中心',
    'Mendenhall Glacier Visitor Center':'mendenhall|glacier visitor center|门登霍尔冰川|門登霍爾冰川',
    'Ward Cove':'ward cove|沃德湾|沃德灣',
    'Downtown Berth IV':'berth iv|berth 4|downtown berth 4|4号泊位|4號泊位',
    'Creek Street':'creek st|溪街',
    'Broadway Dock':'broadway pier|百老汇码头|百老匯碼頭',
    'Ore Dock':'ore pier|矿石码头|礦石碼頭',
    'Railroad Dock':'railroad pier|railway dock|铁路码头|鐵路碼頭',
    'Klondike Gold Rush Visitor Center':'klondike|historic district|downtown skagway|gold rush visitor center|淘金热|淘金熱',
    'Red Brick Warehouse':'red brick warehouses|赤レンガ倉庫|红砖仓库|紅磚倉庫',
    'Yamashita Park':'山下公园|山下公園',
    'Merlion Park':'鱼尾狮公园|魚尾獅公園'
  };
  const registry=new Map(Object.entries(synonyms).map(([k,v])=>[norm(k),v.split('|')]));
  function aliases(name){
    const a=[name,...(registry.get(norm(name))||[])];
    const terminal=/terminal (10|16|25|28|[1-9]|[abde]|msc)$/i.exec(name);
    if(terminal){
      const x=terminal[1].toLowerCase();
      a.push('terminal '+x,'terminal'+x,'ct '+x,'ct'+x,'t'+x,x+'号邮轮码头',x+'号邮轮港',x+'號郵輪碼頭',x+'号码头',x+'號碼頭',x+'码头',x+'碼頭','码头'+x,'碼頭'+x);
      if(name.startsWith('Galveston'))a.push('pier '+x,'pier'+x);
      if(name.startsWith('Moll Adossat')){
        if(x==='d')a.push('palacruceros');
        if(x==='e')a.push('helix');
      }
    }
    return [...new Set(a.map(norm).filter(Boolean))];
  }
  // Latin names require whole tokens. CJK names may touch particles or digits.
  function find(s,labels){
    let best;
    for(const label of labels){
      const name=norm(label);
      if(!name)continue;
      let pos=-1;
      while((pos=s.indexOf(name,pos+1))>=0){
        const end=pos+name.length;
        if((/^[a-z0-9]/.test(name)&&/[a-z0-9]/.test(s[pos-1]||''))||(/[a-z0-9]$/.test(name)&&/[a-z0-9]/.test(s[end]||'')))continue;
        const before=s.slice(0,pos);
        if(/(?:\b(?:not|except|avoid|skip|instead of|other than) (?:the |from |to )?|(?:不要|不从|不從|不去|不是|排除|避开|避開)\s*)$/.test(before))continue;
        if(!best||name.length>best.name.length)best={name,pos,end};
      }
    }
    return best;
  }
  function role(s,hit){
    if(!hit)return null;
    const head=s.slice(0,hit.pos).trimEnd(),tail=s.slice(hit.end).trimStart();
    if(/(?:\bfrom|\bleaving|\bdock(?:ing)? at|\bdisembark(?:ing)? at|\bpicked up at|\bstarting at|\bpickup at|\bdeparting|从|從|由)\s*(?:the|my|our|a|an)?$/.test(head))return 'from';
    if(/(?:\bto|\btowards|\binto|\breach|前往|到|去|往|至|抵达|抵達)\s*(?:the|my|our|a|an)?$/.test(head))return 'to';
    if(/^(?:出发|出發|下船|上车|上車)/.test(tail))return 'from';
    return null;
  }
  function reversed(s,a,b){
    const ar=role(s,a),br=role(s,b);
    if(ar==='from'&&br!=='from'||br==='to'&&ar!=='to')return false;
    if(br==='from'&&ar!=='from'||ar==='to'&&br!=='to')return true;
    return a.pos>b.pos;
  }
  const walkWords=/\b(?:walk(?:ing)?(?: tour| route| guide)?|on foot|stroll|explore on foot)\b|步行|散步|徒步|走路|漫步/;
  const avoidWalk=/\b(?:less|minimal|avoid|reduce|no|little|limit|limited) walk(?:ing)?\b|少走|不走|少步行|不要步行|避免步行/;
  const leg=r=>r.direction||'visit';
  export const chooseRoute = function pdgRoute(text,list){
    const s=norm(String(text||'').slice(0,1400)),none={index:-1,choices:[],direction:null};
    if(!s||!Array.isArray(list)||!list.length)return none;
    const walk=walkWords.test(s)&&!avoidWalk.test(s),port=list[0].port;
    const points=new Map();
    for(const r of list)for(const name of [r.from,r.to]){
      if(!points.has(name))points.set(name,find(s,aliases(name)));
    }
    const yoko=port==='yokohama-tokyo';
    const city=yoko&&find(s,['Tokyo','东京','東京','Tokyo city']);
    const portCity=yoko&&find(s,['Yokohama','横滨','橫濱','横浜']);
    const japanPier=yoko&&['Osanbashi','Daikoku','Shinko'].map(part=>points.get(part+' Cruise Terminal')).find(Boolean);
    let direction=null;
    if(yoko){
      const cityEnd=points.get('Tokyo hotel')||points.get('Haneda Airport (HND)')||points.get('Shibuya Station')||points.get('Tokyo Station')||city;
      const terminal=japanPier||portCity;
      if(cityEnd&&terminal)direction=reversed(s,cityEnd,terminal)?'arrive':'embark';
      else if(cityEnd&&role(s,cityEnd))direction=role(s,cityEnd)==='to'?'arrive':'embark';
      else if(japanPier&&role(s,terminal))direction=role(s,terminal)==='to'?'embark':'arrive';
    }
    if(!direction&&/\b(?:embark(?:ing|ation)?|board(?:ing)? (?:my |our |the )?(?:ship|cruise)|to (?:the )?(?:pier|ship|cruise port|cruise terminal))\b|登船|上船|去邮轮码头|去郵輪碼頭/.test(s))direction='embark';
    if(!direction&&/\b(?:disembark(?:ing|ation)?|after (?:the |my |our )?cruise|from (?:the )?(?:cruise port|cruise terminal))\b|下船|离船|離船/.test(s))direction='arrive';
    const anyDirectional=direction&&list.some(r=>leg(r)===direction);
    const nonwalk=list.filter(r=>leg(r)!=='walk');
    const grounded=new Set(nonwalk.flatMap(r=>[r.from,r.to]).filter(x=>points.get(x)));
    // Do not silently decide which way "between" means, or treat an airport's
    // terminal number as a confirmed cruise berth.
    const unsure=/\bbetween\b|\beither\b|\bor (?:[0-9]{1,2}|[abde])\b|(?:或者|还是|還是)\s*[0-9abde]|之间|之間/.test(s);
    const airportSide=/\b(?:mco|iah|hou|bcn|airport) (?:terminal ?|t)[0-9abde]{1,2} (?:at |in )?(?:to|towards|for|going|heading|and|then|arriv)|\bterminal ?[0-9abde]{1,2} (?:at|of) (?:mco|iah|hou|bcn|the airport)\b/.test(s);
    const stationHotel=yoko&&/\b(?:hotel (?:near|next to|by|at|opposite) tokyo station|tokyo station hotel)\b|(?:东京站|東京站|東京駅)(?:附近|旁|周边|周邊|旁边的|边上)?(?:的)?(?:酒店|饭店|飯店)/.test(s);
    const many=grounded.size>2||unsure||airportSide||stationHotel;
    const ranked=[];
    for(let i=0;i<list.length;i++){
      const r=list[i],d=leg(r),a=points.get(r.from),b=points.get(r.to);
      if(d==='walk'){
        const area=find(s,[r.area]),via=find(s,[r.via]);
        if(a&&b&&!reversed(s,a,b))ranked.push({i,score:100,exact:true,d});
        else if(walk&&!grounded.size&&(a||b||area||via||nonwalk.length===0||yoko&&!city))ranked.push({i,score:85,exact:true,d});
        else if(!grounded.size&&(a||b||via||area&&norm(r.area)!==norm(port)))ranked.push({i,score:30,exact:false,d});
        continue;
      }
      if(a&&b){
        if(!reversed(s,a,b)&&a.pos!==b.pos)ranked.push({i,score:110,exact:true,d});
        continue;
      }
      if(anyDirectional&&direction!==d)continue;
      if(a||b){
        if(role(s,a)==='to'||role(s,b)==='from')continue;
        if(grounded.size>1&&!many)continue;
        if(yoko&&city&&!points.get('Haneda Airport (HND)')&&r.from.includes('Haneda'))continue;
        ranked.push({i,score:65+(a?2:0)+(r.from==='Tokyo Station'?1:0),exact:false,d});
      }else if(!grounded.size&&direction===d){
        if(yoko&&city&&r.from.includes('Haneda'))continue;
        ranked.push({i,score:20+(r.from==='Tokyo Station'?2:0),exact:false,d});
      }
    }
    ranked.sort((a,b)=>b.score-a.score||a.i-b.i);
    const exact=ranked.filter(r=>r.exact);
    const options=exact.length?exact:ranked;
    const inferred=unsure?null:options.length&&options.every(v=>v.d===options[0].d)?options[0].d:direction;
    const index=exact.length===1&&!many?exact[0].i:-1;
    return {index,choices:options.map(x=>x.i),direction:index>=0?leg(list[index]):inferred||null};
  };
