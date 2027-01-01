/* Browser-only supervised fallback. Fit two sparse, bilingual TF-IDF
   nearest-neighbor classifiers from labeled phrases, once per page load.
   Confidence is a match score, not a calibrated probability. No user data
   is stored. The models cannot supply fares, routes, capacity or times. */

  "use strict";
  const travel = {
    budget: [
      "cheap|cheapest|cheaper|affordable|budget|economical|inexpensive|frugal|best value|watching our spending|on a shoestring",
      "spend less|keep costs low|keep expenses down|spend as little as possible|cheapest way there|most affordable option|tight budget|low prices|price low|as cheaply as possible|within budget",
      "save money|save a few dollars|cost matters most|price is the priority|don't break the bank|without breaking the bank",
      "lowest price|lowest fare|low cost|lowest cost|minimize the cost|least expensive|least money|pay less|avoid expensive taxis",
      "take a shared shuttle to save|use the public bus to save money|free shuttle|not too expensive|won't cost a fortune|limit spending",
      "便宜|便宜点|最便宜的办法|省钱|经济实惠|实惠|最低价|少花钱|花费最低|预算有限|低预算|平价|别太贵|费用优先|免费班车|划算|省点钱|价格低|省錢|經濟實惠|預算有限|不要太貴"
    ],
    easy: [
      "easy|easiest|simplest|simple|convenient|convenience|comfortable|comfort|hassle free|stress free|as easy as possible|most convenient|least hassle|no fuss",
      "avoid long walks|avoid walking|no walking|minimal walking|short walk|walk less|can't walk far|not much walking|little walking|avoid walking too much",
      "limited mobility|wheelchair accessible|walker|stroller|mobility scooter|step free access|avoid steps|no stairs|can't climb stairs|bad knees|heavy luggage",
      "direct|direct ride|straight there|door to door|no changes|avoid changing trains|fewest transfers|no transfers|one seat ride|without transfers|nonstop ride|no connections",
      "fastest|quickest|in a hurry|save time|time is tight|shortest travel time|as fast as possible|quick ride|speed over cost",
      "少走路|少步行|别走太远|走不动|不想走太多路|不方便走路|腿脚不便|行动不便|直达|不换乘|不用换乘|少换乘|方便|轻松|省心|最快|省时间|赶时间|轮椅|无障碍|婴儿车|不用爬楼梯|大件行李|行動不便|直達|免轉車|無障礙|輪椅|輕鬆"
    ],
    flexible: [
      "flexible|flexibility|spontaneous|freedom|on our own schedule|our own pace|no fixed schedule|no set pickup time|leave whenever we want",
      "open ended return|change pickup time|choose when to leave|flexible timing|flexible pickup|no timetable|stay longer|unhurried|at our leisure|as we go|take detours|时间灵活",
      "several stops|many stops|multiple stops|more than one stop|stop along the way|make a few stops|detours|custom itinerary|custom route",
      "private driver|hire a driver|driver for the day|car for a few hours|rent a car|explore independently|go at my own speed",
      "灵活|灵活安排|时间自由|随时出发|自己安排时间|自由安排|多站|多个地方|沿途停靠|多停几站|中途停一下|包车|租车|私人司机|自由行|弹性时间|靈活|自由安排行程|包車|私人司機"
    ],
    balance: [
      "compare|compare options|show all options|compare price and time|balance|no preference|either way|give me alternatives|what are my options",
      "cost and convenience|mix of price and comfort|both price and speed|price comparison|compare fares|how much|how much is a taxi|shuttle|walking|taxi|bus|car|travel|day|pickup|driver|free cancellation|what is the fare|public transit",
      "比较一下|对比一下|比较方案|综合考虑|都可以|没有偏好|先看看选项|多少钱|打车价格|比較一下|沒有偏好"
    ]
  };
  const booking = {
    skip: [
      "skip tours|no tours|no guided tours|no excursions|no ads|no offers|avoid recommendations|do not show tours|don't need a tour|not interested in excursions",
      "without booking|without a tour|don't sell me anything|hide paid activities|skip viator|leave out the ads|don't recommend tours|please omit promotions",
      "already booked|booked my own ride|already paid for transport|already have a reservation|already arranged my ride|we booked elsewhere|tour is booked|transfer is booked|no thanks|no suggestions|don't suggest tours|no private driver",
      "taxi only|just a taxi|public transit only|bus only|walking only|only need directions|just directions|only show directions|route only|independent travel only|do it ourselves|no upselling|hide advertising",
      "不要推荐|不需要推荐|别推荐|不要广告|不看广告|不要跟团|不想跟团|不要旅游团|不参加旅行团|只要路线|只要交通|只坐公交|只打车|已订好|已经预订|已安排接送|不要推薦|不要廣告|只要路線|已經預訂"
    ],
    allow: [
      "tours|tour|guided tour|excursions|tour recommendations|show tours|suggest an excursion|show options|compare recommendations|offers|ads|viator|activities",
      "recommendations|recommend a private tour|private driver|book a ride|shuttle|book transport|taxi|bus|public transit|walking|options|directions|route|need a taxi",
      "with no walking|without stairs|no transfers|no changes|not yet booked|not booked|no reservation|haven't booked anything|no preference|flexible booking",
      "推荐|推荐行程|看看一日游|想跟团|包车|跟团|行程|旅游团|路线|交通|公交|出租车|打车|不用换乘|没有预订|推荐接送|推薦行程|沒有預訂"
    ]
  };
  const ignore = new Set(("a an the i me my we you us our your am is are was were would like want need can could should please from to for of it and at with this that these those go get going go there here two four one people adults passengers ship cruise pier terminal port arriving airport time today ride way really very as on in have has do by all aboard pm am").split(" "));
  function normal(value) {
    return value.normalize("NFKC").toLowerCase().replace(/[’‘]/g,"'").replace(/\b(ca|wo|do|does|did|have|has|is|are|would)n'?t\b/g," not ").replace(/\b(cannot|never)\b/g," not ").replace(/[-‐‑–—]/g," ");
  }
  function encode(s) {
    const x = new Set();
    let prev = "";
    for (let t of s.match(/[a-z]+|[\u3400-\u9fff]+/g) || []) {
      if (/^[a-z]/.test(t)) {
        if (ignore.has(t)) continue;
        t = t.replace(/^(walk|climb|spend|book|chang|avoid)ing$/, "$1").replace(/^(taxis|tours|changes|transfers|stops|options|offers|steps|activities|excursions|fares|ads|shuttles|trains|reservations)$/, m=>m.slice(0,-1));
        x.add(t);
        if(prev) x.add(prev+" "+t);
        prev=t;
      } else {
        prev="";
        for (let i=0;i<t.length-1;i++) {
          x.add(t.slice(i,i+2));
          if (i+2<t.length) x.add(t.slice(i,i+3));
        }
      }
    }
    return [...x];
  }
  function fit(corpus) {
    const labels = Object.keys(corpus), df = new Map(), train = [];
    for (const key of labels) for (const phrase of corpus[key].join("|").split("|")) {
      const x=encode(normal(phrase));
      if (!x.length) continue;
      train.push({key,x});
      for (const f of x) df.set(f,(df.get(f)||0)+1);
    }
    for (const [f,n] of df) df.set(f, Math.pow(1+Math.log((1+train.length)/(1+n)),1.25));
    const norm=x=>Math.sqrt(x.reduce((n,k)=>n+df.get(k),0));
    const incidental = new Set(["bus","travel","car","taxi","day","pickup","driver","shuttle","walk","most","time","how","return","route","trip","方案"]);
    for (const row of train) row.norm=norm(row.x);
    return s=>{
      const x=new Set(encode(s).filter(k=>df.has(k)));
      if (!x.size) return {label:null,score:0};
      const scale=norm([...x]), hits=Object.fromEntries(labels.map(k=>[k,[]]));
      for (const row of train) {
        let dot=0, matched=0, contextual=true;
        for (const f of row.x) if (x.has(f)) {
          matched++; dot+=df.get(f);
          if (!incidental.has(f)) contextual=false;
        }
        // A lone generic transport word is not a preference. Similarly,
        // "arranged" alone does not prove that transport was booked.
        if (!dot || (row.key==="skip" && matched<2 && row.x.length>1)) continue;
        const weight=contextual && x.size>matched ? 0.22 : 1;
        hits[row.key].push(weight*dot/(row.norm*scale));
      }
      const ranked=labels.map(label=>{
        const [first=0,second=0,third=0]=hits[label].sort((a,b)=>b-a);
        return {label,value:first + 0.12*second + 0.08*third};
      }).sort((a,b)=>b.value-a.value);
      const [a,b]=ranked;
      return {label:a.label,score:Math.min(0.99,Math.max(0,1.12*a.value-0.69*b.value))};
    };
  }
  const preference=fit(travel), offers=fit(booking);
  const explanation={
    budget:"Lower travel costs come first.",
    easy:"A simpler, more direct trip comes first.",
    flexible:"Flexible timing or extra stops matter.",
    balance:"Compare the available ways to travel."
  };
  export const classify = value=>{
    const s=normal(typeof value==="string"?value.slice(0,1800):"");
    const decline=/\b(?:skip|avoid|exclude|hide|omit|without|not|no)\b(?:\s+(?:want|need|show|suggest|recommend|me|to|see|get|receive|book|a|any|the|all|more|paid|sightseeing|guided|private|tour|sponsored|interested|in)){0,6}\s+(?:ads?|advertising|viator|promotions?|tours?|recommendations?|suggestions?|offers?|excursions?|upsells?|private (?:driver|transfer|ride))\b|\b(?:already booked|taxi only|just directions)\b|(?:不想|不要|别|无需|不用|不需要|不看|拒绝|谢绝).{0,4}(?:推荐|推销|广告|跟团|旅行团|一日游|推薦|廣告|跟團)|(?:只要|仅需)(?:路线|交通|路線)|(?:已订好|已经预订|已經預訂)/i.test(s);
    const noPreference=/\b(?:no preference|no budget|not (?:the )?(?:cheapest|cheap|on a budget|interested in (?:speed|saving money))|money is no object|cost (?:is )?not (?:a )?(?:factor|issue|priority))\b|(?:不考虑|不用考虑|不追求|不要|不在乎)(?:省钱|便宜|价格|低价)|没有偏好/.test(s);
    const p=preference(s), b=offers(s);
    const confidence=noPreference||decline&&p.label==="flexible"&&/\bprivate (?:driver|transfer|ride)\b/.test(s)?0:Math.round(p.score*100)/100;
    const pref=confidence>=0.55?p.label:"balance";
    const skipOffers=decline||(b.label==="skip"&&b.score>=0.55);
    return {pref,confidence,skipOffers,why:explanation[pref]};
  };
