export const intent = /* Cozumel, in-browser only. Supervised text models for destination & priorities.
   People, terminal and time fields use conservative extraction, not predictions. */
(function () {
  'use strict';
  const normalize = s => s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘]/g, "'").replace(/[‐‑–—-]/g, ' ').replace(/\s+/g, ' ').trim();

  // Fit two multilingual linear classifiers on short labelled phrases. Use
  // binary token/n-gram features, an averaged one-vs-rest margin update and
  // an abstention threshold. No remote inference or retained user input.
  function train(rows, stop) {
    const labels = Object.keys(rows), words = s => normalize(s).match(/[a-z]+|[\u3400-\u9fff]+/g) || [];
    const features = s => {
      const x = new Set(), tokens = words(s);
      let last = '';
      for (const w of tokens) {
        if (/^[a-z]/.test(w)) {
          if (!stop.has(w)) x.add(w);
          if (last) x.add(last + ' ' + w);
          last = w;
        } else {
          for (let j = 0; j < w.length - 1; j++) x.add(w.slice(j, j + 2));
          last = '';
        }
      }
      return Array.from(x);
    };
    const examples = labels.flatMap(l => rows[l].split('|').map(s => [l, features(s)]));
    const weights = labels.map(() => new Map()), avg = labels.map(() => new Map());
    const score = (w, x) => x.reduce((v, t) => v + (w.get(t) || 0), 0);
    for (let epoch = 0; epoch < 12; epoch++) {
      for (const [l, x] of examples) {
        labels.forEach((name, i) => {
          const y = name === l ? 1 : -1, w = weights[i];
          const step = Math.max(0, 1 - y * score(w, x)) / Math.max(1, x.length);
          if (step) for (const t of x) w.set(t, (w.get(t) || 0) + y * step);
        });
      }
      weights.forEach((w, i) => w.forEach((v, t) => avg[i].set(t, (avg[i].get(t) || 0) + v / 12)));
    }
    return s => {
      const x = features(s), scores = labels.map((l, i) => [l, score(avg[i], x)]).sort((a,b) => b[1] - a[1]);
      return scores[0][1] >= 0.42 && scores[0][1] - scores[1][1] > 0.38 ? scores[0][0] : null;
    };
  }
  const place = train({
    paradise: 'paradise|paradise beach|paradise beach club|playa paradise|天堂海滩|天堂海灘|天堂沙滩',
    nachi: 'nachi|nachi cocom|nachi cocum|naci cocom|nachi cocom beach club|纳奇科科姆|纳奇海滩|納奇海灘',
    town: 'downtown|town center|town centre|city centre|city center|san miguel|san miguel de cozumel|downtown shopping|市中心|圣米格尔|聖米格爾|市区|市區',
    chank: 'chankanaab|chankanab|chankanaab adventure beach park|chankanaab park|chankanaab lagoon|昌卡纳布|钱卡纳布|恰卡纳布'
  }, new Set('playa beach club adventure park lagoon shopping center centre city town san de cozumel'.split(' ')));
  const priority = train({
    budget: 'cheap|cheaper|cheapest|budget|affordable|economical|economy|save money|least expensive|lowest cost|low cost|low price|lowest fare|best value|inexpensive|keep costs low|spend less|spend as little as possible|minimize cost|on a budget|省钱|省錢|实惠|经济|便宜|最低价|低预算|省点钱',
    easy: 'easy|easiest|easier|convenience|convenient|comfort|comfortable|simplest|accessible|wheelchair|mobility|shortest walk|short walk|minimize walking|minimise walking|least walking|no walking|minimal walking|less walking|avoid walking|walk less|little walking|limited walking|door to door|no stairs|avoid steps|direct ride|no transfers|no changing|fastest|quickest|少走路|少步行|少换乘|方便|省力|轻松|輪椅|轮椅|无障碍|直达|最快',
    flexible: 'flexible|flexibility|freedom|multiple stops|several stops|frequent stops|own schedule|our own pace|private driver|hire a driver|car for the day|stop along the way|explore at leisure|包车|私人司机|多站|灵活|自由行|自由安排'
  }, new Set('a as on the of price fare costs cost keep and or to door no private driver ride walking less little stop stops for at our own minimize minimise'.split(' ')));

  const piers = [
    ['maya', /\bpuert[ao] maya\b|玛雅(?:码头|港)|瑪雅(?:碼頭|港)/],
    ['intl', /\b(?:international|int'?l|ssa)(?: cruise)? (?:pier|dock|port|terminal)\b|\bssa international\b|国际(?:码头|港)|國際(?:碼頭|港)/],
    ['langosta', /\bpunta langosta\b|兰戈斯塔|蘭戈斯塔/]
  ];
  const digitWords = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
  function numerals(s) {
    s = s.replace(/\b[a-z]+\b/g,w => digitWords.includes(w) ? String(digitWords.indexOf(w)) : w);
    return s.replace(/[零一二三四五六七八九两兩十]+(?=个?[人位名点點]|大[人小]|小孩|个孩子)/g,w => {
      const d = a => '零一二三四五六七八九'.indexOf(a.replace(/[两兩]/g,'二'));
      if (w.includes('十')) { const [a,b]=w.split('十'); return String((a ? d(a) : 1)*10 + (b ? d(b) : 0)); }
      return w.length === 1 ? String(d(w)) : w;
    });
  }
  function count(s) {
    const totals = new Set();
    const cn = s.match(/(?:^|\D)(\d{1,2})\s*大\s*(\d{1,2})\s*小/);
    if (cn) return +cn[1] + +cn[2] || null;
    if (/\b\d{1,2}\s*(?:or|to|\/)\s*\d{1,2}\s*(?:people|adults?|guests?|passengers?)\b/.test(s)) return null;
    const rules = [
      /(?:\b(?:party|group|family|crew|team) of|\bwe(?: are|'re)|\bthere are|我们(?:一共|有)?|共)\s*(\d{1,2})(?!\d|[:.]?\d| ?(?:am|pm|hours?|minutes?|adults?|kids?|children|child|toddlers?|teens?|infants?)\b|个?(?:大人|小孩|孩子))/g,
      /(?:^|[^\d$:.])\b(\d{1,2})\s*(?:of us|people|persons?|travell?ers?|passengers?|pax|guests?|riders?|friends?)\b/g,
      /(?:^|[^\d$:.])(\d{1,2})\s*(?:个?人(?!民)|位|名乘客)/g,
      /(?:^|\bfor )(\d{1,2})\s+(?:from|to|at (?:punta|puerta|international))\b/g,
      /(?:^|[^\d$:.])(\d{1,2})\s+in (?:the |our )?(?:party|group|family)\b/g,
      /\b(?:taxi|transport|ride|cab|van|car|trip|plan|round trip) for (\d{1,2})(?=\s*[,;.!?]|\s*$)/g
    ];
    for (const r of rules) for (const m of s.matchAll(r)) totals.add(+m[1]);
    if (totals.size > 1) return null;
    if (/\b\d+ (?:of us|people|guests|passengers) (?:and|plus|\+) \d+/.test(s)) return null;
    if (totals.size === 1) return [...totals][0] || null;
    const ages = [...s.matchAll(/(?:^|[^\d$:.])(\d{1,2})\s*(?:adults?\b|kids?\b|children\b|child\b|teens?\b|infants?\b|toddlers?\b|个?大人|个?小孩|个?孩子|大(?=\d)|小(?=[^\u4e00-\u9fff]|$))/g)];
    if (ages.length && ages.some(m => /adult|大/.test(m[0]))) return ages.reduce((n,m)=>n+(+m[1]),0) || null;
    if (/\b(?:solo|just me|traveling alone|travelling alone)\b/.test(s)) return 1;
    if (/\b(?:couple|my (?:husband|wife|partner) and i|me and my (?:husband|wife|partner))\b/.test(s)) return 2;
    return null;
  }
  function shipClock(s) {
    const times = new Set(), uncertain = new Map();
    s=s.replace(/\bnoon\b/g,'12:00 pm').replace(/\bmidnight\b/g,'00:00')
      .replace(/\b([01]\d|2[0-3])([0-5]\d)\b/g,'$1:$2');
    const cue = /(?:\ball (?:a ?board|on board)|\b(?:back|return|returning)(?: (?:on board|aboard|(?:to|at|on|onto) (?:the |our )?(?:ship|boat|vessel)))?|\bon board|\baboard)(?: (?:ship time|deadline|time|is|at|before|by|no later than|for|around|the ship|must be)){0,4}[\s,:=()]*$/;
    const toTime = (hour,minute,ampm) => {
      if (minute>59 || hour>23 || ampm && (hour===0 || hour>12)) return;
      if (ampm) hour=hour%12+ (ampm==='p'?12:0);
      times.add(String(hour).padStart(2,'0')+':'+String(minute).padStart(2,'0'));
    };
    for (const m of s.matchAll(/(?<![\d:.])((?:凌晨|早上|上午|中午|下午|晚上)?\s*(\d{1,2})(?:(?::(\d{2}))|[点點](?:(半)|(\d{1,2})分?)?)?\s*(?:([ap])\.?m\.?)?)(?![\d:]|[a-z])/g)) {
      const idx = m.index + m[0].length - m[1].length;
      const before = s.slice(0,idx).trimEnd(), after=s.slice(idx+m[1].length).trimStart();
      if (/\b(?:leave|leaves|departs?|departure|sails?|sailaway|arrive|arrives|arrival|docks?)\s*(?:time)?\s*(?:is|at|by)?[\s:=]*$|(?:开船|出发|到港|靠岸|离港|启航)(?:时间|是|在|为|[: ])*$/.test(before)) continue;
      if (/\b(?:local|island|cozumel) time$/.test(before)||/^(?:local|island|cozumel) time\b/.test(after)) continue;
      if (!cue.test(before) && !/(?:回船|返船|上船|回到船上|返回船上|登船)(?:时间|截止|为|是|在|前|最晚|不晚于|[: ])*$/.test(before)
        && !/^(?:(?:前|之前|必须|要|需|准时|以前|最晚)*(?:回船|返船|上船|回到船上|返回船上|登船)|(?:ship time[\s,]*)?all (?:a ?board|on board)\b)/.test(after)) continue;
      if (/(?:\bnot|\bno|不是|不要)\s*(?:all aboard|back|return|返船)?\s*$/.test(before)) continue;
      const ampm=m[6] || (/下午|晚上|中午/.test(m[1])?'p':/早上|上午|凌晨/.test(m[1])?'a':'');
      const hour=+m[2],minute=m[4]?30:+(m[3]||m[5]||0);
      if(!ampm&&hour>=1&&hour<=12&&!m[2].startsWith('0')&&minute<=59){
        if(/^(?:people|persons?|passengers?|adults?|hours?|minutes?|min|guests?|travelers?)\b|^(?:人|位|小时|分钟)/.test(after))continue;
        const am=String(hour%12).padStart(2,'0')+':'+String(minute).padStart(2,'0');
        uncertain.set(am,{am,pm:String(hour%12+12)+am.slice(2)});
        continue;
      }
      if (!ampm && m[3]===undefined && !(hour>=13 && /[点點]/.test(m[1]))) continue;
      toTime(hour,minute,ampm);
    }
    if(times.size+uncertain.size>1)return {deadline:null,confirm:true};
    if(uncertain.size)return {deadline:null,confirm:true,...uncertain.values().next().value};
    return {deadline:times.size ? times.values().next().value : null};
  }
  function cozDirection(text, pier, stop) {
    const pi=pier ? text.search(pier) : -1, si=stop ? text.search(stop) : -1;
    const toward=/\b(?:to|towards?|into|back at|returning to|drop off at|ending at)(?: the| our| my)?\s*$|(?:返回|回到|前往|回|到|去|至|→)\s*$/;
    const away=/\b(?:from|leaving|starting at|pick up at|pickup at)(?: the| our| my)?\s*$|(?:从|從|由)\s*$/;
    const before=i=>text.slice(0,i).replace(/(?:蓬塔|普尔塔|普爾塔)$/,'');
    if(pi>=0&&si>=0){
      if(pi<si){
        if(away.test(before(si))||toward.test(before(pi)))return 'return';
        if(toward.test(before(si))||away.test(before(pi)))return 'out';
      }else{
        if(away.test(before(pi))||toward.test(before(si)))return 'out';
        if(toward.test(before(pi))||away.test(before(si)))return 'return';
      }
    }
    if((pi>=0&&toward.test(before(pi)))||(si>=0&&away.test(before(si)))||
       /\b(?:back|return|returning|ride|cab|taxi|transfer) to (?:the |our |my )?(?:ship|pier|terminal|port|cruise ship)\b|返回(?:游轮|邮轮|码头)|回到码头|回码头/.test(text))return 'return';
    if((pi>=0&&away.test(before(pi)))||(si>=0&&toward.test(before(si))))return 'out';
    return null;
  }
  function parse(text) {
    const s=normalize(String(text || '').slice(0,1200)), numeric=numerals(s);
    const from=piers.filter(([,re])=>re.test(s));
    const explicit=[/\bparadise\b|天堂[沙海]/,/\bnachi\b|\bnaci cocom\b|纳奇|納奇/,/\bdowntown\b|\bsan miguel\b|\b(?:town|city) cent(?:er|re)\b|市中心|市区|市區|圣米格尔|聖米格爾/,/\bchankana+b\b|昌卡纳布|钱卡纳布|恰卡纳布/];
    const hits=explicit.filter(r=>r.test(s)).length;
    const multi=hits>1 || /\b(?:multiple stops|several stops|multi stop|island tour|bar hopping|beach hopping|two stops|2 stops)\b|多站|多个地方/.test(s);
    const other=/\b(?:cancun|playa del carmen|tulum|costa maya|isla mujeres|mr sanchos?|mr\.? sancho'?s|playa mia|el cielo|palancar|chen rio|airport|ferry|hotel zone|punta sur)\b|机场|坎昆|渡轮/.test(s);
    const uncertain=/\b(?:not|except|avoid|skip|instead of|other than)\s+(?:going to |the )?(?:paradise|nachi|chankana+b|downtown|san miguel)\b|不去|别去/.test(s);
    const dest=hits===1 && !multi && !other && !uncertain ? place(s) : null;
    return {pier:from.length===1?from[0][0]:null,dest,people:count(numeric),aboard:shipClock(numeric).deadline,
      direction:cozDirection(s,from[0]?.[1],explicit.find(re=>re.test(s))),
      pref:priority(s),multi,unsupported:other || uncertain || from.length>1 || (!dest && !multi)};
  }
  const clock=s=>shipClock(numerals(normalize(s)));
  return {parse,priority,count:s=>count(numerals(normalize(s))),clock,deadline:s=>clock(s).deadline};
})();
