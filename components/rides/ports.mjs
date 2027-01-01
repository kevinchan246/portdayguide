// Resolve the guide to use before planning a ride. A destination never changes
// the URL of the article. Only return slugs in the currently available catalog.

  'use strict';
  const cache = new WeakMap();
  const canonical = slug => slug === 'george-town-grand-cayman' ? 'grand-cayman' : slug;
  const flat = value => String(value || '').normalize('NFKD').replace(/\p{M}/gu, '')
    .replace(/[’‘'ʼ]/g, '').toLowerCase().replace(/[^a-z0-9\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]+/gu, ' ').trim();
  const names = {
    cozumel: '科苏梅尔|科苏梅尔岛|科蘇梅爾|科祖梅尔|科祖梅爾|科苏美|科蘇美|科兹梅尔|科茲梅爾|cozmel|cozumal',
    nassau: '拿骚|拿騷|纳骚|納騷|巴哈马拿骚',
    'costa-maya': 'costamaya|玛雅海岸|瑪雅海岸|科斯塔玛雅|科斯塔瑪雅',
    'st-thomas': 'st thomas|saint thomas|圣托马斯|聖托馬斯',
    roatan: 'roatan island|罗阿坦|羅阿坦|罗丹岛|羅丹島|罗阿檀',
    'san-juan': 'old san juan|圣胡安|聖胡安',
    philipsburg: 'phillipsburg|st maarten|st martin|saint martin|sint maarten|圣马丁岛|聖馬丁島|菲利普斯堡',
    'grand-cayman': 'grand cayman|georgetown grand cayman|cayman islands|grand cayman island|大开曼|大開曼|开曼群岛|開曼群島',
    'falmouth-jamaica': '法尔茅斯|法爾茅斯',
    'ocho-rios': '奥乔里奥斯|奧喬里奧斯',
    'montego-bay': 'montego bay|mobay|蒙特哥湾|蒙特哥灣',
    'amber-cove': '琥珀湾|琥珀灣',
    'puerto-plata': '普拉塔港|银港|銀港',
    'belize-city': '伯利兹城|伯利茲市|貝里斯市',
    'key-west': '基韦斯特|基維斯特|西礁岛|西礁島',
    'oranjestad-aruba': 'aruba|阿鲁巴|阿魯巴|奥拉涅斯塔德',
    'willemstad-curacao': 'curacao|库拉索|庫拉索|威廉斯塔德',
    'kralendijk-bonaire': 'bonaire|博奈尔|波奈爾|博内尔',
    bridgetown: 'barbados|巴巴多斯|巴貝多|布里奇敦',
    castries: 'st lucia|saint lucia|圣卢西亚|聖露西亞|卡斯特里',
    'st-johns-antigua': 'antigua|saint johns antigua|安提瓜|安地卡',
    basseterre: 'st kitts|saint kitts|圣基茨|聖基茨|巴斯特尔',
    'road-town-tortola': 'tortola|托尔托拉|托爾托拉',
    'st-georges-grenada': 'grenada|saint georges grenada|格林纳达|格瑞那達',
    'roseau-dominica': 'dominica|多米尼克|多明尼克|罗索',
    juneau: '朱诺|朱諾|朱努',
    ketchikan: '凯奇坎|凱奇坎|凯切坎|克奇坎|克契坎',
    skagway: '斯卡圭|史凯威|史凱威|斯凯威|斯凱威|史凯威港',
    sitka: '锡特卡|錫特卡',
    'icy-strait-point': 'icy strait|icy straight point|冰峡点|冰峽點|冰峡湾|冰峽灣',
    'victoria-bc': 'victoria bc|victoria british columbia|维多利亚市|卑诗省维多利亚|維多利亞市|維多利亞島|维多利亚岛',
    'cabo-san-lucas': 'cabo|los cabos|卡波圣卢卡斯|卡波聖盧卡斯|洛斯卡沃斯',
    'puerto-vallarta': 'vallarta|巴亚尔塔港|巴亞爾塔港',
    mazatlan: '马萨特兰|馬薩特蘭',
    ensenada: '恩塞纳达|恩塞納達',
    progreso: '普罗格雷索|普羅格雷索',
    barcelona: '巴塞罗那|巴塞隆納|巴塞羅那|巴萨罗那|巴薩隆納',
    'civitavecchia-rome': 'rome|roma|civitavecchia|奇维塔韦基亚|奇維塔韋基亞|罗马|羅馬',
    naples: 'napoli|那不勒斯|拿坡里',
    'livorno-florence': 'livorno|florence|firenze|利沃诺|利佛諾|佛罗伦萨|佛羅倫斯|佛羅倫薩',
    marseille: 'marseilles|马赛港|馬賽港|马赛市|法国马赛|法國馬賽',
    'palma-de-mallorca': 'palma|mallorca|majorca|马略卡|馬略卡|帕尔马港|帕爾馬港',
    'piraeus-athens': 'piraeus|athens|比雷埃夫斯|比雷埃佛斯|雅典',
    santorini: '圣托里尼|聖托里尼|聖多里尼',
    mykonos: '米科诺斯|米克诺斯|米克諾斯|米科諾斯',
    dubrovnik: '杜布罗夫尼克|杜布羅夫尼克|杜布洛夫尼克|杜布羅尼克',
    valletta: 'valetta|瓦莱塔|瓦萊塔|瓦列塔',
    lisbon: 'lisboa|里斯本',
    'yokohama-tokyo': 'yokohama|yokohoma|yokahoma|yokohma|yokohamma|yokahama|tokyo|tokio|横滨|橫濱|横濱|橫滨|横浜|东京|東京|東亰',
    osaka: 'oosaka|大阪|大坂',
    kobe: '神户|神戶|神戸',
    nagasaki: '长崎|長崎',
    fukuoka: '福冈|福岡|博多',
    busan: 'pusan|釜山',
    jeju: 'cheju|seogwipo|济州|濟州|西归浦|西歸浦',
    'hong-kong': 'hongkong|hk|香港|九龙|九龍',
    singapore: '新加坡|狮城|獅城',
    'keelung-taipei': 'keelung|taipei|基隆|台北|臺北',
    shanghai: '上海',
    'laem-chabang-bangkok': 'laem chabang|bangkok|林查班|兰乍邦|蘭乍邦|曼谷',
    'phu-my-ho-chi-minh-city': 'phu my|ho chi minh|hcmc|saigon|富美港|胡志明|西贡市|西貢市',
    'chan-may-hue-da-nang': 'chan may|da nang|danang|hue city|真云港|真雲港|岘港|峴港|顺化|順化',
    'benoa-bali': 'benoa|bali|巴厘岛|巴厘島|峇里岛|峇里島|贝诺瓦|貝諾瓦',
    phuket: '普吉|布吉岛|布吉島',
    'port-canaveral': 'cape canaveral|canaveral|orlando|cocoa beach|卡纳维拉尔|卡纳维拉|卡纳维尔|卡納維拉爾|奥兰多|奧蘭多',
    galveston: 'houston|加尔维斯顿|加爾維斯頓|加尔维斯敦|加尔维斯通|盖维斯顿|休斯顿|休士頓',
    'long-beach': 'long beach|port of los angeles|la cruise port|san pedro cruise|los angeles cruise|长滩港|長灘港|洛杉矶港|洛杉磯港|长滩机场|長灘機場|洛杉矶长滩',
    whittier: '惠蒂尔|惠蒂爾|惠提尔|惠提爾|威蒂尔|威蒂爾'
  };
  const terminals = {
    cozumel: 'puerta maya|punta langosta|ssa international|international pier|international cruise terminal cozumel|普尔塔玛雅|蓬塔兰戈斯塔',
    'yokohama-tokyo': 'osanbashi|osambashi|osan bashi|oshanbashi|osabashi|osambasi|shinko|shinko pier|hammerhead|daikoku|大栈桥|大棧橋|大桟橋|大さん橋|大黑码头|大黑埠头|大黑碼頭|大黒ふ頭|大黒埠頭|新港码头|新港碼頭',
    roatan: 'coxen hole|mahogany bay|isla tropicale', 'grand-cayman': 'royal watler|royal walter|north tender landing|south tender landing',
    'amber-cove': 'amber cove', 'puerto-plata': 'taino bay', 'st-thomas': 'havensight|crown bay', 'san-juan':'pan american pier',
    barcelona: 'moll adossat|moll adosat|palacruceros', osaka: 'tempozan|天保山',
    'long-beach':'world cruise center|swinford street|windsor way|san pedro|圣佩德罗|聖佩德羅|洛杉矶邮轮|洛杉磯郵輪',
    'hong-kong':'kai tak|启德|啟德|海运大厦|海運大廈',
    shanghai:'wusongkou|吴淞口|吳淞口', singapore:'滨海湾邮轮|濱海灣郵輪',
    skagway:'railroad dock|broadway dock|ore dock', ketchikan:'ward cove|downtown berth iv', nassau:'prince george wharf'
  };
  const nearby = {
    'yokohama-tokyo':'hnd|nrt|haneda|narita|shibuya|shinjuku|ginza|minatomirai|minato mirai|羽田|成田机场|成田機場|成田空港|涩谷|澀谷|涉谷|渋谷|新宿|银座|銀座|山下公园|山下公園|红砖仓库|紅磚倉庫|镰仓|鎌倉',
    cozumel:'czm|paradise beach|nachi cocom|nachi|chankanaab park|chankanab|chankanaab|天堂海滩|天堂海灘|纳奇|納奇|昌卡纳布|钱卡纳布|恰卡纳布',
    roatan:'rtb|west bay beach|tabyana|西湾海滩|西灣海灘', nassau:'junkanoo|queen staircase|女王阶梯|女王階梯|贾卡努海滩',
    'grand-cayman':'7 mile beach|seven mile|governors beach|七英里海滩|七英里沙滩|七英里海灘',
    'costa-maya':'马哈瓦尔|馬哈瓦爾|mahahual|majahual', juneau:'jnu|mendenhall|门登霍尔冰川|門登霍爾冰川',
    ketchikan:'ktn|creek st|溪街', skagway:'klondike|gold rush visitor center',
    'civitavecchia-rome':'fco|fiumicino|ciampino|梵蒂冈|梵蒂岡|斗兽场|競技場',
    barcelona:'bcn|el prat|圣家堂|聖家堂|圣家大教堂|聖家大教堂|古埃尔公园',
    osaka:'kix|kansai airport|kaiyukan|海游馆|海遊館|道顿堀|道頓堀|关西机场|關西機場|関西空港',
    'hong-kong':'hkg|victoria harbour|victoria harbor|維多利亞港|维多利亚港|尖沙咀|维多利亚山|太平山顶|太平山頂',
    singapore:'changi|changi airport|樟宜|滨海湾|濱海灣|鱼尾狮|魚尾獅',
    'port-canaveral':'mco|orlando airport|orlando international|port canaveral cruise|kennedy space center',
    'long-beach':'lgb|lax|lax airport|los angeles international|queen mary', galveston:'hou|iah|hobby airport|houston hobby|george bush intercontinental',
    whittier:'anc|anchorage airport|anchorage|安克雷奇|安克拉治',
    'keelung-taipei':'tpe|taoyuan airport|桃园机场|桃園機場|九份', shanghai:'pvg|pudong airport|虹桥机场|浦东机场|浦東機場|外滩|外灘',
    'laem-chabang-bangkok':'bkk|suvarnabhumi|芭提雅', 'benoa-bali':'dps|denpasar|乌布|烏布',
    'phu-my-ho-chi-minh-city':'sgn|tan son nhat','piraeus-athens':'雅典卫城', 'livorno-florence':'比萨斜塔|比薩斜塔',naples:'庞贝|龐貝'
  };
  const regions={
    japan:'日本',mexico:'墨西哥',spain:'西班牙',jamaica:'牙买加|牙買加',italy:'意大利|義大利',greece:'希腊|希臘',
    'south korea':'韩国|韓國|korea','dominican republic':'多米尼加',alaska:'阿拉斯加',bahamas:'巴哈马|巴哈馬'
  };
  const generic=new Set(('ferry pier|port village|old town|national museum|marina|main street|city hall|city walls|old port|market|public market|first street|historical district|historic district|downtown|botanical garden|national park|north|south pier|tender dock|tender pier|old port tender|old port tender landing|tender terminal|clock tower|wildlife sanctuaries|island viewpoints|whale watching|adventure center|salt flats|chinatown|peace park|west end|wharf|the cage|broadway|railroad|ore docks|east passenger terminal|town centre|town center|historic district|independence square|co cathedral|cultural centre|memorial park|turtle beach|chocolate shop|river cruise|the empress|old market square|cathedral basilica|malecon|aquarium|castle|spice estates|old port|chuo wharf cruise center or hakozaki wharf|terminal|port|pier|maritime museum|scenic railway|ocean terminal|freeport|new port|terminal msc|msc cruises|three cities|the circus|windmills|national palace museum|cave tubing|the baths|downtown cruise docks|island village|historic center|historical center').split('|'));
  const list=x=>Array.isArray(x)?x:typeof x==='string'?[x]:[];
  function build(catalog){
    const index=new Map(), available=new Set();
    const put=(slug,name,rank)=>{
      const label=flat(name);
      if(!label||rank<3&&(generic.has(label)||/^(?:pier|terminal|ct|gate|berth) ?[a-z0-9]+$/.test(label)))return;
      let record=index.get(label);
      if(!record||record.rank<rank){record={rank,label,slugs:new Set()};index.set(label,record)}
      if(record.rank===rank)record.slugs.add(slug);
    };
    for(const row of catalog){
      const slug=canonical(row.slug);
      if(!slug)continue;
      available.add(slug);
      const name=row.name||'';
      put(slug,slug,3);
      put(slug,name,3);
      for(const piece of name.split(/[()&]/))put(slug,piece,3);
      for(const word of (names[slug]||'').split('|'))put(slug,word,3);
      for(const word of (terminals[slug]||'').split('|'))put(slug,word,4);
      for(const word of (nearby[slug]||'').split('|'))put(slug,word,2);
      for(const pier of list(row.pier))for(const piece of pier.split(/,|\s+or\s+|\s*\(formerly\s+/i)){
        const term=piece.trim().replace(/^or +/,'');
        if(term.length>=5&&!generic.has(flat(term))&&!/^(?:(?:pier|gate|terminal|berth)\s+[a-z0-9]+|tender landing)$/i.test(term))put(slug,term,3);
      }
      for(const phrase of [...list(row.areas),...list(row.stops),...list(row.highlights)]){
        if(typeof phrase==='string'&&flat(phrase).length>=3)put(slug,phrase,2);
      }
      const country=flat(row.country);
      if(country&&country!=='united states'&&country!=='canada'&&country!=='china'&&country!=='france'){
        put(slug,country,1);
        for(const label of (regions[country]||'').split('|'))put(slug,label,1);
      }
      if(['whittier','juneau','ketchikan','skagway','sitka','icy-strait-point'].includes(slug)){
        put(slug,'alaska',1);put(slug,'阿拉斯加',1);
      }
    }
    return {available,records:[...index.values()]};
  }

  const rejected=/(?:\b(?:not|skip|excluding|exclude|except|avoid|ignore|forget|rather than|instead of|(?:dont|not) (?:need|want|mean)|not asking about|no longer|not in|not from|not to|not for|not about|not going to|not visiting|not interested in|not looking for)(?: (?:a|the|this|trip|plan|ride|to|in|for|about|port of)){0,3}|(?:不是|不在|不想|不去|别去|不要|不用|不考虑|排除|跳过|不看|不需要|不是問|不是问|别给我|不选|不選|换掉|跳過|別去)(?:去|到|看|规划|規劃|选择|選擇|問|问|要去|推荐|推薦|想去|想问|想問)?)\s*$/;
  const pageAfter=/^\s*(?:(?:cruise |port |guide |的|这个|這個|的攻略|攻略|港口)*(?:page|article|tab|screen|页面|頁面|这页|這頁|网页|網頁|这篇|這篇))(?=\b|[^a-z]|$)/;
  const pageBefore=/(?:\b(?:page|article|tab|guide) (?:on|about|for)|\breading (?:about )?|正在看|我在看|这页是|這頁是)\s*$/;
  const requested=/(?:\b(?:plan|itinerary|route|guide|directions|ride|transport|tell me|ask|planning|day|trip|help me)(?: (?:a|an|the|to|trip|day|in|from|at|for|about|on|visit|me|my|around|to the|port of)){0,4}|(?:我想问|我想去|想规划|想知道|請問|请问|幫我|帮我|给我|給我|换成|換成|改成|而是|规划|規劃|要问|想问|想看|問|问)(?:一下|个|一个|一個|关于|去|到|在|的是|的|一个关于)?)\s*$/;
  const clause=/^\s*(?:的|港|港口|旅行|旅游|旅遊|郵輪|邮轮|出发|出發|的交通|的旅遊|的旅游|的行程|cruise |port )*(?:plan|itinerary|route|transportation|transfer|攻略|行程|交通|路线|路線|规划|規劃)/;
  const alphabetic=c=>!!c&&/[a-z0-9]/.test(c);
  export const detectPort = function(text,defaultPort,catalog){
    if(!Array.isArray(catalog))catalog=[];
    if(!cache.has(catalog))cache.set(catalog,build(catalog));
    const {available,records}=cache.get(catalog);
    const current=available.has(canonical(defaultPort))?canonical(defaultPort):null;
    const value=flat(String(text??'').slice(0,3000));
    const hits=[];
    for(const record of records){
      const label=record.label;
      let start=-1;
      while((start=value.indexOf(label,start+1))>=0){
        const end=start+label.length;
        if(alphabetic(label[0])&&alphabetic(value[start-1])||alphabetic(label.at(-1))&&alphabetic(value[end]))continue;
        const left=value.slice(Math.max(0,start-72),start),right=value.slice(end,end+40);
        hits.push({...record,start,end,no:rejected.test(left),page:pageAfter.test(right)||pageBefore.test(left),ask:requested.test(left)||clause.test(right)});
      }
    }
    const longest=hits.filter(h=>!hits.some(g=>g!==h&&g.start<=h.start&&g.end>=h.end));
    let valid=longest.filter(h=>!h.no);
    if(valid.some(h=>h.rank>=2&&!h.page))valid=valid.filter(h=>!h.page);
    const direct=valid.filter(h=>h.rank>=3);
    if(direct.length)valid=direct;
    else if(valid.some(h=>h.rank===2))valid=valid.filter(h=>h.rank===2);
    const candidates=entries=>[...new Set(entries.sort((a,b)=>a.start-b.start).flatMap(h=>[...h.slugs]))];
    const explicitAsk=valid.filter(h=>h.ask);
    if(candidates(explicitAsk).length===1&&candidates(valid).length>1&&!/\b(?:versus|vs|and|or|both|compare|then|between|from|to)\b|和|及|与|與|先去|再去|对比|比較|比较|还是|還是|或者|从.+到|從.+到/.test(value))valid=explicitAsk;
    const ids=candidates(valid);
    if(ids.length)return {port:ids.length===1?ids[0]:null,candidates:ids,ambiguous:ids.length>1,explicit:true};
    return {port:longest.some(h=>h.no&&h.slugs.has(current))?null:current,candidates:[],ambiguous:false,explicit:false};
  };
