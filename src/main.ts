type ProductStatus = 'draft' | 'pending' | 'approved' | 'rejected';
type ReportStatus = 'pending' | 'approved' | 'rejected';

interface Batch { id: string; farm: string; harvestDate: string; province: string }
interface Report { id: string; batchId: string; lab: string; score: number; status: ReportStatus }
interface Product { id: string; name: string; category: string; producer: string; batchId: string; reportId: string; status: ProductStatus; price: number }
interface Order { id: string; productId: string; distributor: string; quantity: number; totalAmount: number; status: string }
interface Commission { id: string; orderId: string; distributor: string; rate: number; amount: number; settled: boolean }

const state = {
  products: [
    { id: 'P-001', name: '寒地黑豆', category: '杂粮', producer: '禾安黑土供应社', batchId: 'B-2026-001', reportId: 'R-001', status: 'approved', price: 49.9 },
    { id: 'P-002', name: '高原藜麦', category: '谷物', producer: '云岭农业合作社', batchId: 'B-2026-002', reportId: 'R-002', status: 'pending', price: 69 },
    { id: 'P-003', name: '富硒小米', category: '谷物', producer: '齐鲁禾田农场', batchId: 'B-2026-003', reportId: 'R-003', status: 'approved', price: 39.9 }
  ] as Product[],
  batches: [
    { id: 'B-2026-001', farm: '黑龙江有机农场', harvestDate: '2026-04-10', province: '黑龙江' },
    { id: 'B-2026-002', farm: '云南高原庄园', harvestDate: '2026-04-08', province: '云南' },
    { id: 'B-2026-003', farm: '山东生态基地', harvestDate: '2026-04-04', province: '山东' }
  ] as Batch[],
  reports: [
    { id: 'R-001', batchId: 'B-2026-001', lab: '国检华北中心', score: 98, status: 'approved' },
    { id: 'R-002', batchId: 'B-2026-002', lab: '国检西南中心', score: 95, status: 'pending' },
    { id: 'R-003', batchId: 'B-2026-003', lab: '国检华东中心', score: 93, status: 'approved' }
  ] as Report[],
  orders: [
    { id: 'O-1001', productId: 'P-001', distributor: '华北健康馆', quantity: 30, totalAmount: 1497, status: 'shipping' },
    { id: 'O-1002', productId: 'P-003', distributor: '沪上轻食社', quantity: 20, totalAmount: 798, status: 'finished' }
  ] as Order[],
  commissions: [
    { id: 'C-9001', orderId: 'O-1001', distributor: '华北健康馆', rate: 0.12, amount: 179.64, settled: false },
    { id: 'C-9002', orderId: 'O-1002', distributor: '沪上轻食社', rate: 0.12, amount: 95.76, settled: true }
  ] as Commission[],
  showcase: ['P-001'],
  loading: false,
  error: ''
};

const app = document.querySelector<HTMLDivElement>('#app') as HTMLDivElement;

const topNav = [
  ['/', '首页'], ['/products', '商品库'], ['/orders', '订单与佣金'], ['/trace/R-001', '检测追溯'], ['/demo-guide', '演示路径']
];

function toast(message: string) {
  const host = document.querySelector('.toast-host') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'toast-host' }));
  const el = Object.assign(document.createElement('div'), { className: 'toast', textContent: message });
  host.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

function confirmDialog(message: string, onOk: () => void) {
  const yes = window.confirm(message);
  if (yes) onOk();
}

function layout(content: string) {
  const path = location.pathname;
  const breadcrumb = path === '/' ? '首页' : `首页 / ${path.slice(1)}`;
  app.innerHTML = `
  <header class="topbar"><div class="brand">禾安优选 Web Demo</div><nav>${topNav.map(([to, label]) => `<a href="${to}" data-link class="${path === to ? 'active' : ''}">${label}</a>`).join('')}</nav></header>
  <div class="body">
    <aside class="sidebar">
      <h4>角色中心</h4>
      <a href="/producer" data-link>生产者端</a><a href="/distributor" data-link>经销商端</a><a href="/admin" data-link>后台审核</a>
      <h4>业务数据</h4>
      <a href="/products" data-link>商品管理</a><a href="/orders" data-link>订单与佣金</a>
    </aside>
    <main class="content"><div class="breadcrumb">${breadcrumb}</div>${content}</main>
  </div>`;

  app.querySelectorAll<HTMLAnchorElement>('a[data-link]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(a.getAttribute('href') || '/');
    });
  });
}

function stateBox() {
  if (state.loading) return '<div class="state loading">加载中...</div>';
  if (state.error) return `<div class="state error">错误：${state.error}</div>`;
  return '';
}

function renderHome() {
  const values = [['健康标准','围绕人群膳食目标建立分层健康标准。'],['检测追溯','每个商品绑定批次和检测报告，支持一键追溯。'],['合规分销','经销商按规则上架、成交与结算。'],['AI 上架助手','自动生成卖点与内容模板。'],['区域特色馆','按省份搭建特色专题馆。']];
  layout(`<h2>平台总览 Dashboard</h2><div class="grid two"><section class="panel"><h3>演示聚焦</h3><ul><li>统一导航、侧边栏、面包屑</li><li>多角色 Dashboard</li><li>业务链路联动</li></ul></section><section class="panel"><h3>16:9 说明</h3><p>页面布局为宽屏投影优化，核心内容优先首屏展示。</p></section></div><h2>平台价值说明</h2><div class="grid three">${values.map(([t,d])=>`<section class="panel"><h3>${t}</h3><p>${d}</p></section>`).join('')}</div>`);
}

function renderProducts() {
  const table = state.products.map((p) => `<div class="row"><span>${p.name}</span><span>${p.status}</span><span>${p.batchId}</span><span>${p.reportId}</span><span><a href="/products/${p.id}" data-link>详情</a></span></div>`).join('');
  layout(`<h2>商品库</h2><button id="refresh">模拟刷新</button>${stateBox()}<div class="table"><div class="row header"><span>商品</span><span>状态</span><span>批次</span><span>检测</span><span>操作</span></div>${table || '<div class="state empty">暂无商品</div>'}</div>`);
  document.getElementById('refresh')?.addEventListener('click', () => {
    state.loading = true; state.error = ''; renderProducts();
    setTimeout(() => { state.loading = false; state.error = Math.random() < 0.25 ? '网络波动' : ''; renderProducts(); }, 500);
  });
}

function renderProductDetail(id: string) {
  const p = state.products.find((x) => x.id === id);
  if (!p) return layout('<div class="state error">商品不存在</div>');
  const b = state.batches.find((x) => x.id === p.batchId);
  layout(`<h2>${p.name}</h2><div class="grid two"><section class="panel"><p>商品编码：${p.id}</p><p>生产者：${p.producer}</p><p>价格：¥${p.price.toFixed(2)}</p></section><section class="panel"><p>批次：${b?.id ?? '-'}</p><p>产地：${b?.province ?? '-'}</p><a href="/trace/${p.reportId}" data-link>进入检测追溯页</a></section></div>`);
}

function renderTrace(reportId: string) {
  const r = state.reports.find((x) => x.id === reportId);
  if (!r) return layout('<div class="state error">未找到检测报告</div>');
  const b = state.batches.find((x) => x.id === r.batchId);
  const p = state.products.find((x) => x.reportId === r.id);
  layout(`<h2>检测追溯</h2><div class="grid three"><section class="panel"><h3>报告</h3><p>${r.id}</p><p>${r.lab}</p><p>${r.status}</p></section><section class="panel"><h3>批次</h3><p>${b?.id}</p><p>${b?.farm}</p><p>${b?.harvestDate}</p></section><section class="panel"><h3>商品</h3><p>${p?.name}</p><p>${p?.id}</p></section></div>`);
}

function renderOrders() {
  const rows = state.orders.map((o) => {
    const p = state.products.find((x) => x.id === o.productId);
    const c = state.commissions.find((x) => x.orderId === o.id);
    return `<div class="row"><span>${o.id}</span><span>${p?.name ?? '-'}</span><span>${o.distributor}</span><span>¥${o.totalAmount}</span><span>${c ? `¥${c.amount.toFixed(2)} ${c.settled ? '已结算' : '待结算'}` : '-'}</span></div>`;
  }).join('');
  layout(`<h2>订单与佣金 Dashboard</h2><div class="table"><div class="row header"><span>订单</span><span>商品</span><span>经销商</span><span>金额</span><span>佣金</span></div>${rows}</div>`);
}

function renderProducer() {
  const rows = state.products.map((p) => `<div class="row"><span>${p.name}</span><span>${p.status}</span><span>${p.reportId}</span><span><button data-submit="${p.id}" ${p.status !== 'draft' ? 'disabled' : ''}>提交审核</button></span><span>AI 上架助手可生成详情文案</span></div>`).join('');
  layout(`<h2>生产者 Dashboard</h2><div class="grid two"><section class="panel"><h3>创建商品草稿</h3><input id="draft-name" placeholder="例如：有机荞麦面"/><button id="create-draft">保存草稿</button></section><section class="panel"><h3>统计</h3><p>草稿：${state.products.filter((p)=>p.status==='draft').length}</p><p>待审：${state.products.filter((p)=>p.status==='pending').length}</p><p>已通过：${state.products.filter((p)=>p.status==='approved').length}</p></section></div><div class="table"><div class="row header"><span>商品</span><span>状态</span><span>检测</span><span>操作</span><span>备注</span></div>${rows}</div>`);
  document.getElementById('create-draft')?.addEventListener('click', () => {
    const input = document.getElementById('draft-name') as HTMLInputElement | null;
    const name = input?.value.trim() || '';
    if (!name) return toast('请输入商品名称');
    state.products.unshift({ id: `P-DRAFT-${Date.now().toString().slice(-4)}`, name, category: '待分类', producer: '当前生产者', batchId: '待绑定', reportId: '待上传', status: 'draft', price: 0 });
    toast('商品草稿已创建'); renderProducer();
  });
  app.querySelectorAll<HTMLButtonElement>('button[data-submit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.submit as string;
      confirmDialog(`确定提交 ${id} 进入审核吗？`, () => {
        const p = state.products.find((x)=>x.id===id); if (p) p.status = 'pending';
        toast(`已提交审核：${id}`); renderProducer();
      });
    });
  });
}

function renderDistributor() {
  const approved = state.products.filter((p) => p.status === 'approved');
  layout(`<h2>经销商 Dashboard</h2><div class="grid two"><section class="panel"><h3>商品库选品</h3>${approved.map((p) => `<div class="inline"><span>${p.name}（${p.id}）</span><button data-add="${p.id}">加入橱窗</button></div>`).join('')}</section><section class="panel"><h3>我的橱窗</h3>${state.showcase.length ? `<ul>${state.showcase.map((id) => `<li>${state.products.find((p) => p.id === id)?.name ?? id}</li>`).join('')}</ul>` : '<div class="state empty">橱窗为空</div>'}</section></div>`);
  app.querySelectorAll<HTMLButtonElement>('button[data-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.add as string;
      if (state.showcase.includes(id)) return toast('该商品已在橱窗中');
      state.showcase.push(id);
      toast(`已加入橱窗：${id}`);
      renderDistributor();
    });
  });
}

function renderAdmin() {
  layout(`<h2>后台审核 Dashboard</h2><div class="grid two"><section class="panel"><h3>商品审核</h3>${state.products.map((p) => `<div class="inline"><span>${p.name}（${p.status}）</span><div><button data-p-pass="${p.id}">通过</button><button data-p-reject="${p.id}">驳回</button></div></div>`).join('')}</section><section class="panel"><h3>报告审核</h3>${state.reports.map((r) => `<div class="inline"><span>${r.id}（${r.status}）</span><div><button data-r-pass="${r.id}">通过</button><button data-r-reject="${r.id}">驳回</button></div></div>`).join('')}</section></div>`);
  app.querySelectorAll<HTMLButtonElement>('button[data-p-pass],button[data-p-reject],button[data-r-pass],button[data-r-reject]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pPass = btn.dataset.pPass; const pReject = btn.dataset.pReject; const rPass = btn.dataset.rPass; const rReject = btn.dataset.rReject;
      if (pPass || pReject) { const p = state.products.find((x) => x.id === (pPass || pReject)); if (p) p.status = pPass ? 'approved' : 'rejected'; }
      if (rPass || rReject) { const r = state.reports.find((x) => x.id === (rPass || rReject)); if (r) r.status = rPass ? 'approved' : 'rejected'; }
      toast('审核操作已记录');
      renderAdmin();
    });
  });
}

function renderGuide() {
  const steps = ['首页讲平台价值', '商品库展示关联关系', '商品详情跳转检测追溯', '生产者创建草稿并提交', '后台审核商品与检测', '经销商加入橱窗', '订单与佣金闭环'];
  layout(`<h2>/demo-guide 演示路径说明</h2><section class="panel"><ol>${steps.map((s) => `<li>${s}</li>`).join('')}</ol></section>`);
}

function render404() { layout('<div class="state error">页面不存在</div>'); }

function navigate(path: string) {
  history.pushState({}, '', path);
  router();
}

function router() {
  const path = location.pathname;
  if (path === '/') return renderHome();
  if (path === '/products') return renderProducts();
  if (path.startsWith('/products/')) return renderProductDetail(path.split('/')[2]);
  if (path.startsWith('/trace/')) return renderTrace(path.split('/')[2]);
  if (path === '/orders') return renderOrders();
  if (path === '/producer') return renderProducer();
  if (path === '/distributor') return renderDistributor();
  if (path === '/admin') return renderAdmin();
  if (path === '/demo-guide') return renderGuide();
  return render404();
}

window.addEventListener('popstate', router);
router();
