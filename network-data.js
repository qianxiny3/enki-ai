// Public subset of the workbench furniture network. Only scenario accounts and orders.
window.ENKI_DATA = (() => {
  const nodes = [], edges = [];
  const add = (id, type, label, description, fields = {}) => {
    nodes.push({id, type, label, description, facts: Object.entries(fields)});
  };
  const link = (from, rel, ...targets) => {
    for (const to of targets) {
      if (!edges.some(e => e.from === from && e.to === to && e.rel === rel)) {
        edges.push({from, to, rel});
      }
    }
  };

  const markets = {DE:'德国', CA:'加拿大', AU:'澳大利亚', FR:'法国', PT:'葡萄牙'};
  const accounts = {
    RW:['Rhein Wohnen','DE','汉堡','家具零售与电商','偏好能单件寄送的包装，批量采购前会先看样。'],
    NL:['Northline Hospitality','CA','温哥华','酒店家具采购','分两期采购家具，公共区和客房沿用同一版胡桃色板。'],
    HL:['Harbour Living','AU','悉尼','家具展厅','展厅常把组合沙发和旋转茶几一起采购，关注面套和电机备件。'],
    AM:['Atelier Maison','FR','巴黎','室内设计','公寓家具按图纸复核尺寸，餐桌和斗柜需要统一木色。'],
    TB:['Tagus Boutique Hotel','PT','里斯本','精品酒店','床和斗柜成套采购，大货前先核对面料样和木色板。'],
    MI:['Maple Interior Supply','CA','多伦多','项目家具经销','收纳家具需要加固包装，并随箱附上统一的装配说明。']
  };
  for (const [id, name] of Object.entries(markets)) {
    add(id,'国家',name,'查看这个市场的客户、选品记录与采购订单。',{市场代码:id});
  }
  for (const [id,[name,market,city,segment,description]] of Object.entries(accounts)) {
    add(id,'客户',name,description,{国家:markets[market],城市:city,采购类型:segment});
    link(id,'所在市场',market);
  }
  const factories = {
    living:['客厅家具厂','旋转茶几、模块沙发','转轴结构、面料与备件版本'],
    cabinet:['柜体与卧室家具厂','斗柜、鞋架和软包床','木色、面料和拆装包装'],
    dining:['餐厅家具厂','餐桌椅组合','台面尺寸与椅架饰面'],
    partner:['协作家具厂','餐厅家具与柜体加工','备选产能和色板版本']
  };
  for (const [id,[name,range,checks]] of Object.entries(factories)) {
    add(id,'厂家',name,'按供货品类查找配套资料和生产条件。',{供货范围:range,核对事项:checks});
  }
  const products = {
    table:['白蜡木旋转茶几','DLT-260526','living','旋转咖啡桌的两层桌面可以错开使用。买家常问展开方式、木纹和转轴结构。',['白蜡木','双层旋转桌面']],
    dresser:['胡桃色六斗柜','DE-2308','cabinet','酒店与公寓常用的六抽屉储物柜，补单时按上次确认的木色配套。',['胡桃色','柜宽 120 cm']],
    sofa:['电动模块沙发','SU11','living','展厅可按空间组合座位，售后需核对原订单的电机版本与面套色号。',['电动躺位','可换面套']],
    bed:['蘑菇灰软包床','SJ008','cabinet','酒店卧室用软包床，与同批斗柜一起核对面料和木色。',['蘑菇灰面料','160 × 200 cm']],
    shoe:['旋转鞋架','木质收纳系列','cabinet','旋转式收纳家具，电商发货时需核对拆装尺寸与护角。',['360° 旋转']],
    diningSet:['大理石餐桌椅','VAH-1029','dining','餐桌与餐椅组合，酒店项目按实际桌数和椅数分别报价。',['大理石台面','标准六椅组合']]
  };
  for (const [id,[name,sku,factory,description,attrs]] of Object.entries(products)) {
    add(id,'商品',name,description,{型号:sku,商品属性:attrs.join(' · '),供货厂家:factories[factory][0]});
    link(id,'供货厂家',factory);
    attrs.forEach((label,i) => {
      const key = id+'-spec-'+i;
      add(key,'商品属性',label,name+'的商品档案。',{适用商品:name,型号:sku});
      link(id,'商品属性',key);
    });
  }
  for (const id of ['diningSet','dresser','shoe']) link(id,'备选厂家','partner');
  link('table','配套采购','sofa');
  link('bed','配套采购','dresser');
  link('diningSet','配套采购','dresser');
  link('dresser','配套采购','shoe');

  const needs = {
    parcel:['电商运输包装','按单件寄送要求核对护角、外箱和跌落测试规格。'],
    sample:['大货前寄样','先寄实物或材料样，等客户确认后再安排大货。'],
    papers:['材质文件','按具体型号和销售市场查找材料证明及检测文件。'],
    walnut:['统一胡桃色','餐椅、柜体和配套家具使用同一版客户确认色板。'],
    combine:['拼柜交付','多家工厂分别确认装箱清单和集货时间，再合并订舱。'],
    fabric:['面料确认','按色号和样片版本确认面料，避免凭照片选色。'],
    parts:['备件服务','按原订单批次匹配电机和替换面套，核实库存后再报价。'],
    size:['尺寸复核','按项目图纸核对产品尺寸和包装尺寸。'],
    repeat:['复购颜色一致','追加订单先调出首批签样记录，确认是否沿用。'],
    manual:['装配说明','统一各款产品的零件编号、装配图和随箱语言版本。']
  };
  for (const [id,[name,description]] of Object.entries(needs)) add(id,'采购要求',name,description);
  add('europe','客户经理','欧洲客户经理','负责欧洲买家的寄样、报价与包装确认。');
  add('overseas','客户经理','项目客户经理','跟进酒店分期采购、展厅选品和配件需求。');

  const inquiries = {
    'RW-01':['德国零售选品','旋转茶几 40 张、六斗柜 20 件、旋转鞋架 50 件。请分别报价，三款都要能用快递单件寄送。',['table','dresser','shoe'],['parcel','sample','papers']],
    'RW-02':['茶几追加寄样','上次选的旋转茶几，能先寄两张样品吗？请确认外箱跌落测试标准。样品合适的话，我们会考虑追加。',['table'],['sample','parcel','size']],
    'NL-01':['酒店首期配套','温哥华酒店需要 18 张餐桌、72 把餐椅和 30 件六斗柜。餐椅和柜体能统一胡桃色吗？',['diningSet','dresser'],['walnut','combine','sample']],
    'NL-02':['二期客房补单','再加 12 张软包床、4 套模块沙发和 12 件斗柜。能沿用首批确认的颜色吗？',['bed','sofa','dresser'],['repeat','fabric','combine']],
    'HL-01':['悉尼展厅选品','需要 12 套电动沙发和 18 张旋转茶几。请对比面料方案，并确认能否一起发运。',['sofa','table'],['combine','fabric','parts']],
    'HL-02':['展厅备件询价','上次展厅的电动沙发有配套电机和备用面套吗？我们想合并采购一批售后备件。',['sofa'],['parts','fabric']],
    'AM-01':['巴黎公寓配套','需要 8 套餐桌椅和 16 件斗柜，请核对尺寸、木色和最早能一起交货的时间。',['diningSet','dresser'],['walnut','size','combine']],
    'TB-01':['酒店卧室寄样','需要 24 张 SJ008 软包床和 24 件配套斗柜。批量生产前，想先确认面料样和色板。',['bed','dresser'],['sample','fabric','walnut']],
    'MI-01':['多伦多收纳系列','请报 60 件斗柜和 80 件旋转鞋架的价格。请提供统一的装配说明和加固包装方案。',['dresser','shoe'],['parcel','manual']]
  };
  for (const [id,[name,body,items,requirements]] of Object.entries(inquiries)) {
    const account = id.slice(0,2);
    const [buyer,market] = accounts[account];
    add(id,'历史询盘',name,body,{询盘编号:id,采购客户:buyer,采购要求:requirements.map(k=>needs[k][0]).join('、')});
    link(account,'发起询盘',id);
    link(id,'采购要求',...requirements);
    link(id,'跟进人',['FR','PT','DE'].includes(market)?'europe':'overseas');
    for (const item of items) {
      link(market,'市场需求',item);
      link(id,'询问商品',item);
    }
  }
  link('RW-01','追加寄样','RW-02');
  link('NL-01','二期补单','NL-02');
  link('HL-01','售后跟进','HL-02');
  link('RW-02','同类寄样','TB-01');
  link('RW-02','同类包装','MI-01');

  const orders = {
    'RW-01':['EUR 24,780','包装方案确认中','分列三款商品和单件运输包装费。',{table:'40 张',dresser:'20 件',shoe:'50 件'}],
    'NL-01':['USD 18,460','样品已确认','客户指定每桌四椅，餐桌与餐椅分别计价。',{diningSet:'18 桌 72 椅',dresser:'30 件'}],
    'NL-02':['USD 14,680','追加订单待确认','沿用首批色板，另核对新款床和沙发的面料。',{bed:'12 张',sofa:'4 套',dresser:'12 件'}],
    'HL-01':['AUD 16,920','生产排期中','模块沙发和旋转茶几配套发运。',{sofa:'12 套',table:'18 张'}],
    'TB-01':['EUR 21,840','样板确认中','床和斗柜成套报价，保留面料和色板确认记录。',{bed:'24 张',dresser:'24 件'}]
  };
  for (const [id,[amount,status,terms,quantities]] of Object.entries(orders)) {
    const account = id.slice(0,2), code = id.slice(3);
    const quote = account+'-QT-'+code, order = account+'-PO-'+code;
    const items = Object.keys(quantities), buyer = accounts[account][0];
    add(quote,'报价',quote,terms,{客户:buyer,报价版本:'V2',组合报价:amount});
    add(order,'订单',order,terms,{客户:buyer,订单进度:status,采购商品:items.map(k=>products[k][0]).join('、')});
    link(id,'形成报价',quote);
    link(quote,'对应订单',order);
    link(id,'转为订单',order);
    link(order,'采购客户',account);
    for(const item of items)link(order,'采购 '+quantities[item],item);
  }
  link('NL-PO-01','二期补单','NL-PO-02');
  link('HL-02','追溯订单','HL-PO-01');
  add('CA-01','履约与发运','温哥华拼柜','按酒店分期订单汇总箱单，分别确认各厂集货窗口后再订舱。',{路线:'上海港 → 温哥华',核对单据:'分厂箱单、订舱单'});
  add('EU-01','履约与发运','欧洲分批发运','零售与酒店订单分开核对外箱标签、目的港和交付窗口。',{目的地:'汉堡、里斯本',核对单据:'装箱清单、包装确认单'});
  for (const id of ['NL-PO-01','NL-PO-02']) link(id,'拼柜发运','CA-01');
  for (const id of ['RW-PO-01','TB-PO-01']) link(id,'分批发运','EU-01');
  link('CA-01','集货厂家','dining','cabinet','living');
  link('EU-01','集货厂家','cabinet','living');

  add('AU-01','履约与发运','悉尼展厅拼柜','按展厅采购要求合并沙发和茶几的装箱清单，结合生产排期安排集货。',{目的地:'悉尼',交付方式:'配套拼柜'});
  link('HL-PO-01','拼柜发运','AU-01');
  link('AU-01','集货厂家','living');

  const gallery = [
    ['open','展开全景','两层桌面错开，展示展开后的使用空间。','table-spec-1'],
    ['closed','收拢效果','与展开图并排展示，让买家比较收拢前后的占地。','table-spec-1'],
    ['grain','木纹特写','放大桌面纹理和边缘收口，方便买家核对材质。','table-spec-0'],
    ['pivot','转轴结构','从侧面展示上下桌面如何连接，回答买家关于旋转结构的问题。','table-spec-1']
  ].map(([id,label,description,spec]) => {
    const image = './assets/table-'+id+'.jpg';
    add(id,'商品图片',label,description,{适用型号:products.table[1],图片用途:id==='open'?'商品主图':'详情页补图'});
    nodes.at(-1).image = image;
    link(spec,'对应图片',id);
    return {id,label,image};
  });
  add('cert','证书','木材来源证书','根据茶几型号、木材种类和供货厂家，关联产品档案中的木材来源证书。',{商品型号:'DLT-260526',材质:'白蜡木',供货厂家:'客厅家具厂'});
  add('report','证书','外箱跌落报告','按商品型号和外箱版本，调出对应的测试标准和包装记录。',{商品型号:'DLT-260526',适用环节:'电商运输包装'});
  link('living','提供文件','cert');
  link('table-spec-0','匹配证书','cert');
  link('papers','对应文件','cert');
  link('parcel','对应文件','report');
  link('table','匹配文件','report');

  // Build the order views from the same customer, inquiry and SKU records.
  // Paths contain only original links. A shortcut never makes an inquiry a sale.
  const labels = {
    'RW-01':'德国零售','NL-01':'酒店一期','NL-02':'酒店二期',
    'HL-01':'悉尼展厅','TB-01':'里斯本酒店'
  };
  const followUps = {'RW-01':'RW-02','HL-01':'HL-02'};
  const orderBook = Object.keys(orders).map(inquiry=>{
    const buyer = inquiry.slice(0,2);
    const [name,market,city] = accounts[buyer];
    const [amount,status,,quantities] = orders[inquiry];
    const id = inquiry.replace('-','-PO-');
    return {id, label:labels[inquiry], buyer, name, market, city, amount, status, inquiry,
      quote:inquiry.replace('-','-QT-'), items:Object.keys(quantities), quantities, records:[]};
  });
  const original = edges.slice();
  const typeOf = new Map(nodes.map(n=>[n.id,n.type]));
  const outgoing = (id,rel)=>original.filter(e=>e.from===id&&e.rel===rel).map(e=>e.to);
  const pair = (a,b)=>[a,b].sort().join('|');
  const linked = new Set(original.map(e=>pair(e.from,e.to)));
  const groups = ['订单资料','商品资料','采购履约','同款参考'];
  for(const order of orderBook){
    const {id,buyer,market,quote,inquiry,items,records} = order;
    const seen = new Set();
    function bind(group,rel,...path){
      const target = path.at(-1);
      if(seen.has(target))return;
      seen.add(target);
      records.push({id:target,group,rel,path:[id,...path]});
      if(!linked.has(pair(id,target))){
        edges.push({from:id,to:target,rel,shortcut:true});
        linked.add(pair(id,target));
      }
    }
    bind(0,'采购客户',buyer);
    bind(0,'客户市场',buyer,market);
    bind(0,'来源询盘',inquiry);
    bind(0,'对应报价',quote);
    for(const manager of outgoing(inquiry,'跟进人'))bind(0,'客户经理',inquiry,manager);
    const follow = followUps[inquiry];
    if(follow)bind(0,follow==='RW-02'?'追加寄样':'售后询盘',inquiry,follow);
    for(const item of items)bind(1,'采购 '+order.quantities[item],item);
    for(const item of items){
      for(const spec of outgoing(item,'商品属性')){
        bind(1,'商品属性',item,spec);
        for(const image of outgoing(spec,'对应图片'))bind(1,'商品图片',item,spec,image);
        for(const cert of outgoing(spec,'匹配证书'))bind(1,'材质文件',item,spec,cert);
      }
      for(const file of outgoing(item,'匹配文件'))bind(1,'包装文件',item,file);
    }
    for(const {from,to} of original){
      if(from===id&&typeOf.get(to)==='履约与发运')bind(2,'发运安排',to);
    }
    for(const item of items){
      for(const factory of outgoing(item,'供货厂家'))bind(2,'供货厂家',item,factory);
      for(const alternate of outgoing(item,'备选厂家'))bind(2,'备选厂家',item,alternate);
    }
    for(const need of inquiries[inquiry][3])bind(2,'采购要求',inquiry,need);
    if(follow)for(const need of inquiries[follow][3])bind(2,'跟进要求',inquiry,follow,need);

    // Link other orders by the actual ordered item, or by the documented repeat purchase.
    for(const other of orderBook){
      if(other===order)continue;
      const common=items.find(item=>other.items.includes(item));
      if(other.buyer===buyer)bind(0,other.inquiry==='NL-01'?'首期订单':'二期补单',other.id);
      else if(common)bind(3,'同款订单',common,other.id);
    }
    // These buyers requested the same items but have no PO in this network.
    for(const [key,[,,requested,needs]] of Object.entries(inquiries)){
      const prospect=key.slice(0,2);
      if(orderBook.some(o=>o.buyer===prospect))continue;
      const common=items.find(item=>requested.includes(item));
      if(!common)continue;
      bind(3,'同款询盘',common,key);
      bind(3,'同款询价方',common,key,prospect);
      bind(3,'询价市场',common,key,prospect,accounts[prospect][1]);
      for(const need of needs)bind(3,'同款询价要求',common,key,need);
    }
  }

  const routes = [
    {title:'上品选图',links:[[0,1],[1,2],[1,3],[3,4],[4,5],[4,6],[3,7]],
      question:'这款旋转茶几还缺哪些细节图？',
      answer:'买家关心茶几怎么转、收起来多大。给 DLT-260526 的展开图配上收拢图和转轴特写，再按白蜡木材质匹配木纹图和木材来源证书。',
      ids:['grain','table-spec-0','cert','table','table-spec-1','closed','pivot','RW-PO-01'], demo:0},
    {title:'询盘推荐',links:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]],
      question:'德国老客户想要两件样品，推荐哪一款？',
      answer:'Rhein Wohnen 上次选了能单件寄送的旋转茶几。这次优先推荐同款 DLT-260526，附展开和收拢图。再按外箱版本调出跌落测试报告。',
      ids:['RW-PO-01','RW','RW-01','table','RW-02','parcel','report'], demo:1},
    {title:'成交意愿',links:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]],
      question:'这次追加询盘值得优先跟进吗？',
      answer:'值得。过去只问加固包装的收纳项目仍在询价，要求先看样的酒店项目已下单。这次买家明确要两件样品，还提到追加采购。先确认收件地址和验样时间。',
      ids:['MI-01','parcel','RW-02','sample','TB-01','TB-QT-01','TB-PO-01'], demo:1},
    {title:'组合报价',links:[[0,1],[1,2],[2,3],[2,4],[2,5],[5,6]],
      question:'18 张餐桌，按套装报价会多算多少把椅子？',
      answer:'VAH-1029 标配六椅，18 套共 108 把。酒店首单只要 72 把，按每桌四椅拆开报价。另列 30 件六斗柜，餐椅和柜体按同一版色板核价。',
      ids:['diningSet-spec-1','diningSet','NL-01','dresser','walnut','NL-QT-01','NL-PO-01']},
    {title:'复购补单',links:[[0,1],[1,2],[2,3],[3,4],[3,5],[5,6]],
      question:'二期客房补单，怎样和首批家具配色？',
      answer:'从 Northline 的首单找回胡桃色板，沿用到新增的 12 件斗柜。软包床和模块沙发另寄面料样，等买家确认后再安排拼柜。',
      ids:['walnut','NL-01','NL','NL-02','repeat','NL-PO-02','CA-01']},
    {title:'售后备件',links:[[0,1],[1,2],[1,3],[3,4],[4,5],[4,6]],
      question:'悉尼展厅需要哪一版电机和面套？',
      answer:'原订单包含 SU11 电动模块沙发和旋转茶几。先按沙发批次核对电机接口和面套色号，再请客厅家具厂确认库存，合并成一份备件清单。',
      ids:['HL','HL-02','parts','HL-PO-01','sofa','living','sofa-spec-1']}
  ];
  return {nodes,edges,routes,gallery,orderBook,groups};
})();
