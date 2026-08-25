/* =============================================================
   VERTEX OPS — Lógica completa
   Tudo em um único arquivo, organizado por responsabilidade.
   Persistência: localStorage
   ============================================================= */

(function () {
  'use strict';

  /* ========== 1. UTILIDADES ========== */

  const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const fmtBRL = (v) => BRL.format(Number(v || 0));
  const fmtDate = (iso) => {
    if (!iso) return '—';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  };
  const todayISO = () => new Date().toISOString().slice(0, 10);
  const isoFromDate = (d) => d.toISOString().slice(0, 10);
  const addDays = (iso, n) => {
    const d = new Date(iso + 'T12:00:00');
    d.setDate(d.getDate() + n);
    return isoFromDate(d);
  };
  const diffDays = (a, b) => {
    const A = new Date(a + 'T12:00:00');
    const B = new Date(b + 'T12:00:00');
    return Math.round((A - B) / (1000 * 60 * 60 * 24));
  };
  const monthKey = (iso) => iso ? iso.slice(0, 7) : '';
  const currentMonthKey = () => monthKey(todayISO());
  const uid = () => Math.random().toString(36).slice(2, 10);
  const initials = (name) =>
    (name || '?').trim().split(/\s+/).slice(0, 2).map(s => s[0]).join('').toUpperCase();

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ========== 2. ESTADO & PERSISTÊNCIA ========== */

  const STORAGE = {
    session: 'vertexops.session',
    clients: 'vertexops.clients',
    tasks:   'vertexops.tasks',
    invoices:'vertexops.invoices',
  };

  function load(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  // SEMENTE DE DADOS INICIAIS --------------------------------------
  function seedClients() {
    return [
      { id: uid(), nome: 'Aurora',          email: 'contato@aurora.com',      plano: 'Premium',   status: 'ativo',   valorMensal: 1800, cadastro: '2025-01-12' },
      { id: uid(), nome: 'Nova',            email: 'oi@nova.app',             plano: 'Business',  status: 'ativo',   valorMensal: 2400, cadastro: '2025-02-03' },
      { id: uid(), nome: 'Delta',           email: 'contato@delta.io',        plano: 'Standard',  status: 'ativo',   valorMensal: 980,  cadastro: '2025-02-21' },
      { id: uid(), nome: 'Vértice Contábil',email: 'financeiro@vertice.com',  plano: 'Premium',   status: 'ativo',   valorMensal: 3100, cadastro: '2024-11-08' },
      { id: uid(), nome: 'Atlas Educação',  email: 'atlas@edu.com',           plano: 'Business',  status: 'ativo',   valorMensal: 2200, cadastro: '2024-09-14' },
      { id: uid(), nome: 'Lume Studio',     email: 'hello@lume.studio',       plano: 'Standard',  status: 'inativo', valorMensal: 750,  cadastro: '2024-07-02' },
      { id: uid(), nome: 'Prisma Saúde',    email: 'admin@prismasaude.com',   plano: 'Premium',   status: 'ativo',   valorMensal: 2750, cadastro: '2024-10-22' },
      { id: uid(), nome: 'Kono Café',       email: 'pedidos@kono.cafe',       plano: 'Standard',  status: 'ativo',   valorMensal: 620,  cadastro: '2025-03-19' },
    ];
  }

  function seedTasks(clients) {
    const t = todayISO();
    const findC = (n) => (clients.find(c => c.nome === n) || {}).id || '';
    return [
      { id: uid(), titulo: 'Reunião de alinhamento',      clienteId: findC('Aurora'),         data: addDays(t, -2), hora: '09:00', concluida: false },
      { id: uid(), titulo: 'Enviar proposta comercial',   clienteId: findC('Nova'),           data: addDays(t, -1), hora: '14:30', concluida: false },
      { id: uid(), titulo: 'Onboarding novo cliente',     clienteId: findC('Atlas Educação'),data: t,              hora: '10:00', concluida: false },
      { id: uid(), titulo: 'Follow-up mensal',            clienteId: findC('Prisma Saúde'),  data: t,              hora: '15:00', concluida: false },
      { id: uid(), titulo: 'Revisar contrato',            clienteId: findC('Vértice Contábil'),data: addDays(t, 1), hora: '11:00', concluida: false },
      { id: uid(), titulo: 'Apresentar relatório',        clienteId: findC('Kono Café'),     data: addDays(t, 3), hora: '16:00', concluida: false },
      { id: uid(), titulo: 'Pagamento processado',        clienteId: findC('Delta'),          data: addDays(t, -5), hora: '08:30', concluida: true  },
    ];
  }

  function seedInvoices(clients) {
    const findC = (n) => (clients.find(c => c.nome === n) || {}).id || '';
    const t = todayISO();
    const monthRef = currentMonthKey();
    return [
      { id: uid(), clienteId: findC('Aurora'),         descricao: 'Mensalidade',  valor: 1800, vencimento: addDays(t, -4),  status: 'pago',     pagoEm: addDays(t, -5),  competencia: monthRef },
      { id: uid(), clienteId: findC('Nova'),           descricao: 'Mensalidade',  valor: 2400, vencimento: addDays(t, -2),  status: 'pago',     pagoEm: addDays(t, -2),  competencia: monthRef },
      { id: uid(), clienteId: findC('Delta'),          descricao: 'Mensalidade',  valor: 980,  vencimento: t,               status: 'pendente', pagoEm: null,           competencia: monthRef },
      { id: uid(), clienteId: findC('Vértice Contábil'),descricao: 'Mensalidade', valor: 3100, vencimento: addDays(t, -10), status: 'atrasado', pagoEm: null,           competencia: monthRef },
      { id: uid(), clienteId: findC('Atlas Educação'), descricao: 'Mensalidade',  valor: 2200, vencimento: addDays(t, 5),   status: 'pendente', pagoEm: null,           competencia: monthRef },
      { id: uid(), clienteId: findC('Prisma Saúde'),   descricao: 'Mensalidade',  valor: 2750, vencimento: addDays(t, -7),  status: 'atrasado', pagoEm: null,           competencia: monthRef },
      { id: uid(), clienteId: findC('Kono Café'),      descricao: 'Mensalidade',  valor: 620,  vencimento: addDays(t, 10),  status: 'pendente', pagoEm: null,           competencia: monthRef },
      // Meses anteriores para o gráfico
      ...generateBackHistory(clients, monthRef),
    ];
  }

  // Gera histórico de 11 meses anteriores para alimentar o gráfico
  function generateBackHistory(clients, currentMonth) {
    const out = [];
    const [y, m] = currentMonth.split('-').map(Number);
    for (let i = 1; i <= 11; i++) {
      const date = new Date(y, m - i, 5);
      const comp = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      clients.filter(c => c.status === 'ativo').forEach(c => {
        out.push({
          id: uid(),
          clienteId: c.id,
          descricao: 'Mensalidade',
          valor: c.valorMensal,
          vencimento: comp + '-05',
          status: 'pago',
          pagoEm: comp + '-03',
          competencia: comp,
        });
      });
    }
    return out;
  }

  let state = {
    clients:  load(STORAGE.clients, null) || seedClients(),
    tasks:    load(STORAGE.tasks,   null),
    invoices: load(STORAGE.invoices, null),
  };
  // garantir inicialização encadeada (tasks e invoices dependem dos ids de clients)
  if (!state.tasks || !state.tasks.length)    state.tasks    = seedTasks(state.clients);
  if (!state.invoices || !state.invoices.length) state.invoices = seedInvoices(state.clients);
  save(STORAGE.clients, state.clients);
  save(STORAGE.tasks, state.tasks);
  save(STORAGE.invoices, state.invoices);

  /* ========== 3. CÁLCULOS DERIVADOS ========== */

  function computeDashboard() {
    const activeClients = state.clients.filter(c => c.status === 'ativo').length;
    const month = currentMonthKey();

    // Receita do mês = faturas PAGAS cuja competência == mês atual
    const monthPaid = state.invoices.filter(i => i.status === 'pago' && monthKey(i.competencia || i.pagoEm || i.vencimento) === month);
    const receita = monthPaid.reduce((s, i) => s + Number(i.valor), 0);

    // Pagamentos atrasados: status atrasado OU pendente com vencimento < hoje
    const today = todayISO();
    const atrasadas = state.invoices.filter(i => {
      if (i.status === 'pago') return false;
      return (i.status === 'atrasado') || (i.vencimento < today);
    });
    const valorAtrasado = atrasadas.reduce((s, i) => s + Number(i.valor), 0);

    // Tarefas de hoje: pendentes com data == hoje + atrasadas
    const tarefasHoje = state.tasks.filter(t => !t.concluida && (t.data === today || t.data < today)).length;

    return { activeClients, receita, atrasadasCount: atrasadas.length, valorAtrasado, tarefasHoje };
  }

  function computePaymentsKPI() {
    const month = currentMonthKey();
    const today = todayISO();
    const pago = state.invoices
      .filter(i => i.status === 'pago' && monthKey(i.competencia || i.pagoEm || i.vencimento) === month)
      .reduce((s, i) => s + Number(i.valor), 0);
    const aReceber = state.invoices
      .filter(i => i.status === 'pendente' && i.vencimento >= today)
      .reduce((s, i) => s + Number(i.valor), 0);
    const atrasado = state.invoices
      .filter(i => i.status !== 'pago' && i.vencimento < today)
      .reduce((s, i) => s + Number(i.valor), 0);
    return { pago, aReceber, atrasado };
  }

  function last12MonthsRevenue() {
    const now = new Date();
    const labels = [];
    const values = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
      labels.push(label);
      const sum = state.invoices
        .filter(inv => inv.status === 'pago' && monthKey(inv.competencia || inv.pagoEm || inv.vencimento) === key)
        .reduce((s, inv) => s + Number(inv.valor), 0);
      values.push(sum);
    }
    return { labels, values };
  }

  /* ========== 4. RENDERIZAÇÃO: DASHBOARD ========== */

  function renderDashboard() {
    const k = computeDashboard();
    $('#kpiClientes').textContent = k.activeClients;
    $('#kpiReceita').textContent = fmtBRL(k.receita);
    $('#kpiAtrasados').textContent = k.atrasadasCount;
    $('#kpiTarefas').textContent = k.tarefasHoje;
    $('#kpiAtrasadosTrend').querySelector('span').textContent =
      k.atrasadasCount === 0 ? 'Sem pendências' : `Total: ${fmtBRL(k.valorAtrasado)}`;

    renderRevenueChart();
    renderDashboardTasks();
    renderDashboardClients();
  }

  function renderRevenueChart() {
    const wrap = $('#revenueChart');
    const { labels, values } = last12MonthsRevenue();
    const w = wrap.clientWidth || 640;
    const h = 280;
    const pad = { top: 16, right: 16, bottom: 28, left: 56 };
    const cw = w - pad.left - pad.right;
    const ch = h - pad.top - pad.bottom;
    const max = Math.max(...values, 1) * 1.15;

    const xStep = cw / (labels.length - 1 || 1);
    const points = values.map((v, i) => ({
      x: pad.left + i * xStep,
      y: pad.top + ch - (v / max) * ch,
      v,
    }));

    // Pontos da área e linha
    const pathLine = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const pathArea = `${pathLine} L ${points[points.length - 1].x.toFixed(1)} ${pad.top + ch} L ${points[0].x.toFixed(1)} ${pad.top + ch} Z`;

    // Eixo Y: 4 marcas
    const yTicks = 4;
    const yMarks = Array.from({ length: yTicks + 1 }, (_, i) => max * (i / yTicks)).reverse();

    const svg = `
      <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="Receita últimos 12 meses">
        <defs>
          <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"  stop-color="#6366f1" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="#6366f1" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        ${yMarks.map((m, i) => `
          <line x1="${pad.left}" x2="${w - pad.right}" y1="${pad.top + (ch / yTicks) * i}" y2="${pad.top + (ch / yTicks) * i}" stroke="#f1f2f6" stroke-width="1"/>
          <text x="${pad.left - 8}" y="${pad.top + (ch / yTicks) * i + 3}" text-anchor="end" fill="#9ca3af" font-size="10">${fmtBRL(m)}</text>
        `).join('')}
        <path d="${pathArea}" fill="url(#revFill)"/>
        <path d="${pathLine}" fill="none" stroke="#4f46e5" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
        ${points.map((p, i) => `
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="#fff" stroke="#4f46e5" stroke-width="2"/>
          <title>${labels[i]}: ${fmtBRL(p.v)}</title>
        `).join('')}
        ${labels.map((lab, i) => `
          <text x="${(pad.left + i * xStep).toFixed(1)}" y="${h - 10}" text-anchor="middle" fill="#9ca3af" font-size="10">${lab}</text>
        `).join('')}
      </svg>
    `;
    wrap.innerHTML = svg;
  }

  function renderDashboardTasks() {
    const today = todayISO();
    const tasks = state.tasks
      .filter(t => !t.concluida && (t.data === today || t.data < today))
      .sort((a, b) => (a.data < b.data ? -1 : 1))
      .slice(0, 6);
    const ul = $('#dashTasks');
    if (!tasks.length) {
      ul.innerHTML = `<li class="task-row"><div class="title">Sem tarefas para hoje.</div></li>`;
      return;
    }
    ul.innerHTML = tasks.map(t => {
      const cli = state.clients.find(c => c.id === t.clienteId);
      const late = t.data < today;
      const cls = late ? 'red' : '';
      const label = late ? `Atrasada · ${fmtDate(t.data)}` : `Hoje · ${t.hora || '--:--'}`;
      return `
        <li class="task-row">
          <span class="dot ${cls}"></span>
          <div>
            <div class="title">${escapeHtml(t.titulo)}</div>
            <div class="meta">${escapeHtml(cli ? cli.nome : 'Sem cliente')} · ${label}</div>
          </div>
          <div class="spacer"></div>
        </li>
      `;
    }).join('');
  }

  function renderDashboardClients() {
    const rows = state.clients.slice(0, 6).map(c => `
      <tr>
        <td>
          <div class="client-cell">
            <div class="avatar-sm">${initials(c.nome)}</div>
            <div>
              <div style="font-weight:500">${escapeHtml(c.nome)}</div>
              <div class="meta">${escapeHtml(c.email || '')}</div>
            </div>
          </div>
        </td>
        <td>${escapeHtml(c.plano || '—')}</td>
        <td><span class="badge ${c.status === 'ativo' ? 'green' : 'gray'}">${c.status === 'ativo' ? 'Ativo' : 'Inativo'}</span></td>
        <td>${fmtBRL(c.valorMensal)}</td>
      </tr>
    `).join('');
    $('#dashClients').innerHTML = rows;
  }

  /* ========== 5. RENDERIZAÇÃO: CLIENTES ========== */

  let clientFilter = 'all';
  let clientSearch = '';

  function renderClientes() {
    const term = clientSearch.trim().toLowerCase();
    const rows = state.clients
      .filter(c => clientFilter === 'all' ? true : c.status === clientFilter)
      .filter(c => !term ||
        c.nome.toLowerCase().includes(term) ||
        (c.email || '').toLowerCase().includes(term) ||
        (c.plano || '').toLowerCase().includes(term))
      .map(c => `
        <tr>
          <td>
            <div class="client-cell">
              <div class="avatar-sm">${initials(c.nome)}</div>
              <div>
                <div style="font-weight:500">${escapeHtml(c.nome)}</div>
                <div class="meta">${escapeHtml(c.email || '')}</div>
              </div>
            </div>
          </td>
          <td>${escapeHtml(c.plano || '—')}</td>
          <td><span class="badge ${c.status === 'ativo' ? 'green' : 'gray'}">${c.status === 'ativo' ? 'Ativo' : 'Inativo'}</span></td>
          <td>${fmtBRL(c.valorMensal)}</td>
          <td>${fmtDate(c.cadastro)}</td>
          <td class="text-right">
            <div style="display:inline-flex;gap:4px">
              <button class="btn btn-soft btn-sm" data-edit-client="${c.id}">Editar</button>
              <button class="btn btn-danger btn-sm" data-del-client="${c.id}">Excluir</button>
            </div>
          </td>
        </tr>
      `).join('');

    $('#clientsTable').innerHTML = rows || '';
    $('#clientsEmpty').classList.toggle('hidden', !!rows);
  }

  /* ========== 6. RENDERIZAÇÃO: AGENDA ========== */

  let taskFilter = 'all';

  function categorizeTask(t) {
    if (t.concluida) return 'concluida';
    const today = todayISO();
    if (t.data < today) return 'atrasada';
    if (t.data === today) return 'hoje';
    if (t.data === addDays(today, 1)) return 'amanha';
    return 'proximas';
  }

  function renderAgenda() {
    const groups = {
      atrasada:  { title: 'Atrasadas',     items: [] },
      hoje:      { title: 'Hoje',          items: [] },
      amanha:    { title: 'Amanhã',        items: [] },
      proximas:  { title: 'Próximos dias', items: [] },
      concluida: { title: 'Concluídas',    items: [] },
    };
    state.tasks.forEach(t => groups[categorizeTask(t)].items.push(t));

    Object.values(groups).forEach(g => {
      g.items.sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : (a.hora || '').localeCompare(b.hora || '')));
    });

    const order = ['atrasada', 'hoje', 'amanha', 'proximas', 'concluida'];
    const filtered = order.filter(k => taskFilter === 'all' || taskFilter === k);
    const wrap = $('#agendaGroups');
    const hasAny = filtered.some(k => groups[k].items.length);

    if (!hasAny) {
      wrap.innerHTML = '';
      $('#agendaEmpty').classList.remove('hidden');
      return;
    }
    $('#agendaEmpty').classList.add('hidden');

    wrap.innerHTML = filtered.map(k => {
      const g = groups[k];
      if (!g.items.length) return '';
      return `
        <div class="agenda-group" data-group="${k}">
          <h4>${g.title} <span class="count">${g.items.length}</span></h4>
          ${g.items.map(t => renderAgendaRow(t)).join('')}
        </div>
      `;
    }).join('');
  }

  function renderAgendaRow(t) {
    const cli = state.clients.find(c => c.id === t.clienteId);
    const today = todayISO();
    const late = !t.concluida && t.data < today;
    const when = t.data === today ? `Hoje · ${t.hora || '--:--'}` :
                 t.data === addDays(today, 1) ? `Amanhã · ${t.hora || '--:--'}` :
                 `${fmtDate(t.data)} · ${t.hora || '--:--'}`;
    return `
      <div class="agenda-task ${t.concluida ? 'done' : ''}" data-task="${t.id}">
        <button class="check" data-toggle-task="${t.id}" aria-label="Concluir">
          <svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
        </button>
        <div class="info">
          <div class="title">${escapeHtml(t.titulo)}</div>
          <div class="meta">${escapeHtml(cli ? cli.nome : 'Sem cliente')} · ${when}${late ? ' · <span style="color:#b91c1c;font-weight:500">Atrasada</span>' : ''}</div>
        </div>
        <div class="actions">
          <button class="btn btn-soft btn-sm" data-edit-task="${t.id}">Editar</button>
          <button class="btn btn-danger btn-sm" data-del-task="${t.id}">Excluir</button>
        </div>
      </div>
    `;
  }

  /* ========== 7. RENDERIZAÇÃO: PAGAMENTOS ========== */

  let invoiceFilter = 'all';

  function refreshInvoiceStatuses() {
    // Mantém coerência: pendentes com vencimento passado viram "atrasado"
    const today = todayISO();
    let changed = false;
    state.invoices.forEach(inv => {
      if (inv.status === 'pago') return;
      const shouldBe = inv.vencimento < today ? 'atrasado' : 'pendente';
      if (inv.status !== shouldBe) { inv.status = shouldBe; changed = true; }
    });
    if (changed) save(STORAGE.invoices, state.invoices);
  }

  function renderPagamentos() {
    refreshInvoiceStatuses();
    const k = computePaymentsKPI();
    $('#payRecebido').textContent = fmtBRL(k.pago);
    $('#payAReceber').textContent = fmtBRL(k.aReceber);
    $('#payAtrasado').textContent = fmtBRL(k.atrasado);

    const today = todayISO();
    const rows = state.invoices
      .filter(i => {
        if (invoiceFilter === 'all') return true;
        if (invoiceFilter === 'paga') return i.status === 'pago';
        if (invoiceFilter === 'pendente') return i.status === 'pendente';
        if (invoiceFilter === 'atrasada') return i.status === 'atrasado';
        return true;
      })
      .sort((a, b) => (a.vencimento < b.vencimento ? 1 : -1))
      .map(i => {
        const cli = state.clients.find(c => c.id === i.clienteId);
        const statusBadge = i.status === 'pago' ? 'green' :
                            i.status === 'atrasado' ? 'red' : 'amber';
        const statusLabel = i.status === 'pago' ? 'Paga' :
                            i.status === 'atrasado' ? 'Atrasada' : 'Pendente';
        return `
          <tr>
            <td>#${i.id.slice(0, 5).toUpperCase()}<div class="meta">${escapeHtml(i.descricao || '—')}</div></td>
            <td>${escapeHtml(cli ? cli.nome : '—')}</td>
            <td>${fmtDate(i.vencimento)}${i.pagoEm ? `<div class="meta">Paga em ${fmtDate(i.pagoEm)}</div>` : ''}</td>
            <td style="font-weight:500">${fmtBRL(i.valor)}</td>
            <td><span class="badge ${statusBadge}">${statusLabel}</span></td>
            <td class="text-right">
              <div style="display:inline-flex;gap:4px">
                ${i.status !== 'pago' ? `<button class="btn btn-success btn-sm" data-pay-invoice="${i.id}">Marcar paga</button>` : ''}
                <button class="btn btn-soft btn-sm" data-edit-invoice="${i.id}">Editar</button>
                <button class="btn btn-danger btn-sm" data-del-invoice="${i.id}">Excluir</button>
              </div>
            </td>
          </tr>
        `;
      }).join('');

    $('#invoicesTable').innerHTML = rows || '';
    $('#invoicesEmpty').classList.toggle('hidden', !!rows);
  }

  /* ========== 8. MODAL GENÉRICO ========== */

  let modalCloseHandler = null;

  function openModal({ title, body, onSubmit, submitLabel = 'Salvar' }) {
    $('#modalTitle').textContent = title;
    $('#modalForm').innerHTML = body;
    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.className = 'btn btn-primary';
    submit.textContent = submitLabel;
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'btn btn-ghost';
    cancel.textContent = 'Cancelar';
    cancel.setAttribute('data-close', 'modal');
    const actions = document.createElement('div');
    actions.className = 'modal-actions';
    actions.appendChild(cancel);
    actions.appendChild(submit);
    $('#modalForm').appendChild(actions);

    $('#modal').classList.remove('hidden');
    modalCloseHandler = onSubmit;
    const first = $('#modalForm input, #modalForm select, #modalForm textarea');
    if (first) first.focus();
  }

  function closeModal() {
    $('#modal').classList.add('hidden');
    $('#modalForm').innerHTML = '';
    modalCloseHandler = null;
  }

  /* ========== 9. FORMULÁRIOS: HELPERS ========== */

  function clientForm(c = {}) {
    return `
      <label class="field"><span>Nome</span><input type="text" name="nome" required value="${escapeAttr(c.nome || '')}" /></label>
      <label class="field"><span>E-mail</span><input type="email" name="email" value="${escapeAttr(c.email || '')}" /></label>
      <div class="row-2">
        <label class="field"><span>Plano</span>
          <select name="plano">
            ${['Standard','Business','Premium'].map(p => `<option ${c.plano===p?'selected':''}>${p}</option>`).join('')}
          </select>
        </label>
        <label class="field"><span>Status</span>
          <select name="status">
            <option value="ativo" ${c.status==='ativo'?'selected':''}>Ativo</option>
            <option value="inativo" ${c.status==='inativo'?'selected':''}>Inativo</option>
          </select>
        </label>
      </div>
      <div class="row-2">
        <label class="field"><span>Valor mensal (R$)</span><input type="number" name="valorMensal" min="0" step="0.01" value="${c.valorMensal ?? 0}" /></label>
        <label class="field"><span>Cadastro</span><input type="date" name="cadastro" value="${c.cadastro || todayISO()}" /></label>
      </div>
    `;
  }

  function taskForm(t = {}) {
    return `
      <label class="field"><span>Título</span><input type="text" name="titulo" required value="${escapeAttr(t.titulo || '')}" /></label>
      <div class="row-2">
        <label class="field"><span>Data</span><input type="date" name="data" required value="${t.data || todayISO()}" /></label>
        <label class="field"><span>Hora</span><input type="time" name="hora" value="${t.hora || '09:00'}" /></label>
      </div>
      <label class="field"><span>Cliente</span>
        <select name="clienteId">
          <option value="">— Sem cliente —</option>
          ${state.clients.map(c => `<option value="${c.id}" ${t.clienteId===c.id?'selected':''}>${escapeHtml(c.nome)}</option>`).join('')}
        </select>
      </label>
    `;
  }

  function invoiceForm(i = {}) {
    return `
      <label class="field"><span>Descrição</span><input type="text" name="descricao" required value="${escapeAttr(i.descricao || 'Mensalidade')}" /></label>
      <label class="field"><span>Cliente</span>
        <select name="clienteId" required>
          ${state.clients.map(c => `<option value="${c.id}" ${i.clienteId===c.id?'selected':''}>${escapeHtml(c.nome)}</option>`).join('')}
        </select>
      </label>
      <div class="row-2">
        <label class="field"><span>Valor (R$)</span><input type="number" name="valor" min="0" step="0.01" required value="${i.valor ?? 0}" /></label>
        <label class="field"><span>Vencimento</span><input type="date" name="vencimento" required value="${i.vencimento || todayISO()}" /></label>
      </div>
      <label class="field"><span>Status</span>
        <select name="status">
          <option value="pendente" ${i.status==='pendente'?'selected':''}>Pendente</option>
          <option value="pago"     ${i.status==='pago'?'selected':''}>Paga</option>
          <option value="atrasado" ${i.status==='atrasado'?'selected':''}>Atrasada</option>
        </select>
      </label>
    `;
  }

  function formData() {
    const fd = new FormData($('#modalForm'));
    const obj = {};
    fd.forEach((v, k) => { obj[k] = v; });
    return obj;
  }

  /* ========== 10. TOAST ========== */

  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2200);
  }

  /* ========== 11. ESCAPE ========== */

  function escapeHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({
      '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
    }[c]));
  }
  function escapeAttr(s) { return escapeHtml(s); }

  /* ========== 12. NAVEGAÇÃO ========== */

  const PAGE_TITLES = {
    dashboard:  { title: 'Dashboard',  sub: 'Visão geral do seu negócio' },
    clientes:   { title: 'Clientes',   sub: 'Gerencie sua carteira de clientes' },
    agenda:     { title: 'Agenda',     sub: 'Organize suas tarefas e prazos' },
    pagamentos: { title: 'Pagamentos', sub: 'Acompanhe faturas e recebimentos' },
  };

  function go(page) {
    $$('.page').forEach(p => p.classList.add('hidden'));
    const el = $('#page-' + page);
    if (el) el.classList.remove('hidden');
    $$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.page === page));
    const meta = PAGE_TITLES[page] || PAGE_TITLES.dashboard;
    $('#pageTitle').textContent = meta.title;
    $('#pageSubtitle').textContent = meta.sub;
    // refresh
    if (page === 'dashboard')  renderDashboard();
    if (page === 'clientes')   renderClientes();
    if (page === 'agenda')     renderAgenda();
    if (page === 'pagamentos') renderPagamentos();
    // fecha sidebar no mobile
    $('.sidebar').classList.remove('open');
  }

  /* ========== 13. AUTENTICAÇÃO (SIMULADA) ========== */

  function login(email) {
    const data = { email, loggedAt: Date.now() };
    save(STORAGE.session, data);
    $('#loginScreen').classList.add('hidden');
    $('#app').classList.remove('hidden');
    $('#userName').textContent = email.split('@')[0].replace(/\./g,' ').replace(/\b\w/g, l => l.toUpperCase());
    $('#userAvatar').textContent = initials($('#userName').textContent);
    go('dashboard');
  }

  function logout() {
    localStorage.removeItem(STORAGE.session);
    $('#app').classList.add('hidden');
    $('#loginScreen').classList.remove('hidden');
  }

  function bootstrapSession() {
    const s = load(STORAGE.session, null);
    if (s && s.email) {
      login(s.email);
    } else {
      $('#loginScreen').classList.remove('hidden');
      $('#app').classList.add('hidden');
    }
  }

  /* ========== 14. EVENTOS ========== */

  function bindEvents() {
    // Login
    $('#loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = $('#loginEmail').value.trim();
      const pass  = $('#loginPassword').value;
      if (!email || !pass) return toast('Preencha e-mail e senha.');
      login(email);
    });

    // Logout
    $('#logoutBtn').addEventListener('click', logout);

    // Navegação
    $$('.nav-item').forEach(b => b.addEventListener('click', () => go(b.dataset.page)));
    $$('[data-jump]').forEach(b => b.addEventListener('click', () => go(b.dataset.jump)));

    // Mobile menu
    $('#menuToggle').addEventListener('click', () => $('.sidebar').classList.toggle('open'));

    // Filtros de clientes
    $$('[data-filter]').forEach(b => b.addEventListener('click', () => {
      $$('[data-filter]').forEach(x => x.classList.toggle('active', x === b));
      clientFilter = b.dataset.filter;
      renderClientes();
    }));
    $('#clientSearch').addEventListener('input', (e) => {
      clientSearch = e.target.value;
      renderClientes();
    });

    // Novo cliente
    $('#newClientBtn').addEventListener('click', () => {
      openModal({
        title: 'Novo cliente',
        body: clientForm({ cadastro: todayISO() }),
        submitLabel: 'Criar cliente',
        onSubmit: (data) => {
          if (!data.nome) return toast('Informe o nome.'), false;
          state.clients.push({
            id: uid(),
            nome: data.nome.trim(),
            email: data.email || '',
            plano: data.plano || 'Standard',
            status: data.status || 'ativo',
            valorMensal: Number(data.valorMensal) || 0,
            cadastro: data.cadastro || todayISO(),
          });
          save(STORAGE.clients, state.clients);
          renderClientes();
          renderDashboard();
          toast('Cliente criado.');
          return true;
        },
      });
    });

    // Editar/Excluir cliente (delegação)
    $('#clientsTable').addEventListener('click', (e) => {
      const edit = e.target.closest('[data-edit-client]');
      const del  = e.target.closest('[data-del-client]');
      if (edit) {
        const c = state.clients.find(x => x.id === edit.dataset.editClient);
        if (!c) return;
        openModal({
          title: 'Editar cliente',
          body: clientForm(c),
          onSubmit: (data) => {
            Object.assign(c, {
              nome: data.nome.trim(),
              email: data.email || '',
              plano: data.plano,
              status: data.status,
              valorMensal: Number(data.valorMensal) || 0,
              cadastro: data.cadastro,
            });
            save(STORAGE.clients, state.clients);
            renderClientes();
            renderDashboard();
            toast('Cliente atualizado.');
            return true;
          },
        });
      }
      if (del) {
        const c = state.clients.find(x => x.id === del.dataset.delClient);
        if (!c) return;
        if (!confirm(`Excluir o cliente "${c.nome}"?`)) return;
        state.clients = state.clients.filter(x => x.id !== c.id);
        save(STORAGE.clients, state.clients);
        renderClientes();
        renderDashboard();
        toast('Cliente excluído.');
      }
    });

    // Filtros de agenda
    $$('[data-task-filter]').forEach(b => b.addEventListener('click', () => {
      $$('[data-task-filter]').forEach(x => x.classList.toggle('active', x === b));
      taskFilter = b.dataset.taskFilter;
      renderAgenda();
    }));

    // Nova tarefa
    $('#newTaskBtn').addEventListener('click', () => {
      openModal({
        title: 'Nova tarefa',
        body: taskForm({ data: todayISO(), hora: '09:00' }),
        onSubmit: (data) => {
          if (!data.titulo) return toast('Informe o título.'), false;
          state.tasks.push({
            id: uid(),
            titulo: data.titulo.trim(),
            data: data.data,
            hora: data.hora || '',
            clienteId: data.clienteId || '',
            concluida: false,
          });
          save(STORAGE.tasks, state.tasks);
          renderAgenda();
          renderDashboard();
          toast('Tarefa criada.');
          return true;
        },
      });
    });

    // Ações de tarefas (delegação)
    $('#agendaGroups').addEventListener('click', (e) => {
      const toggle = e.target.closest('[data-toggle-task]');
      const edit   = e.target.closest('[data-edit-task]');
      const del    = e.target.closest('[data-del-task]');
      if (toggle) {
        const t = state.tasks.find(x => x.id === toggle.dataset.toggleTask);
        if (!t) return;
        t.concluida = !t.concluida;
        save(STORAGE.tasks, state.tasks);
        renderAgenda();
        renderDashboard();
        return;
      }
      if (edit) {
        const t = state.tasks.find(x => x.id === edit.dataset.editTask);
        if (!t) return;
        openModal({
          title: 'Editar tarefa',
          body: taskForm(t),
          onSubmit: (data) => {
            Object.assign(t, {
              titulo: data.titulo.trim(),
              data: data.data,
              hora: data.hora || '',
              clienteId: data.clienteId || '',
            });
            save(STORAGE.tasks, state.tasks);
            renderAgenda();
            renderDashboard();
            toast('Tarefa atualizada.');
            return true;
          },
        });
      }
      if (del) {
        const t = state.tasks.find(x => x.id === del.dataset.delTask);
        if (!t) return;
        if (!confirm('Excluir esta tarefa?')) return;
        state.tasks = state.tasks.filter(x => x.id !== t.id);
        save(STORAGE.tasks, state.tasks);
        renderAgenda();
        renderDashboard();
        toast('Tarefa excluída.');
      }
    });

    // Filtros de faturas
    $$('[data-invoice-filter]').forEach(b => b.addEventListener('click', () => {
      $$('[data-invoice-filter]').forEach(x => x.classList.toggle('active', x === b));
      invoiceFilter = b.dataset.invoiceFilter;
      renderPagamentos();
    }));

    // Nova fatura
    $('#newInvoiceBtn').addEventListener('click', () => {
      openModal({
        title: 'Nova fatura',
        body: invoiceForm({ vencimento: todayISO(), status: 'pendente', valor: 0 }),
        submitLabel: 'Criar fatura',
        onSubmit: (data) => {
          if (!data.clienteId) return toast('Selecione um cliente.'), false;
          state.invoices.push({
            id: uid(),
            clienteId: data.clienteId,
            descricao: data.descricao || 'Mensalidade',
            valor: Number(data.valor) || 0,
            vencimento: data.vencimento,
            status: data.status || 'pendente',
            pagoEm: data.status === 'pago' ? todayISO() : null,
            competencia: monthKey(data.vencimento),
          });
          save(STORAGE.invoices, state.invoices);
          renderPagamentos();
          renderDashboard();
          toast('Fatura criada.');
          return true;
        },
      });
    });

    // Ações de faturas
    $('#invoicesTable').addEventListener('click', (e) => {
      const pay  = e.target.closest('[data-pay-invoice]');
      const edit = e.target.closest('[data-edit-invoice]');
      const del  = e.target.closest('[data-del-invoice]');
      if (pay) {
        const i = state.invoices.find(x => x.id === pay.dataset.payInvoice);
        if (!i) return;
        i.status = 'pago';
        i.pagoEm = todayISO();
        i.competencia = monthKey(todayISO());
        save(STORAGE.invoices, state.invoices);
        renderPagamentos();
        renderDashboard();
        toast('Fatura marcada como paga.');
        return;
      }
      if (edit) {
        const i = state.invoices.find(x => x.id === edit.dataset.editInvoice);
        if (!i) return;
        openModal({
          title: 'Editar fatura',
          body: invoiceForm(i),
          onSubmit: (data) => {
            Object.assign(i, {
              clienteId: data.clienteId,
              descricao: data.descricao,
              valor: Number(data.valor) || 0,
              vencimento: data.vencimento,
              status: data.status,
              pagoEm: data.status === 'pago' ? (i.pagoEm || todayISO()) : null,
              competencia: monthKey(data.vencimento),
            });
            save(STORAGE.invoices, state.invoices);
            renderPagamentos();
            renderDashboard();
            toast('Fatura atualizada.');
            return true;
          },
        });
      }
      if (del) {
        const i = state.invoices.find(x => x.id === del.dataset.delInvoice);
        if (!i) return;
        if (!confirm('Excluir esta fatura?')) return;
        state.invoices = state.invoices.filter(x => x.id !== i.id);
        save(STORAGE.invoices, state.invoices);
        renderPagamentos();
        renderDashboard();
        toast('Fatura excluída.');
      }
    });

    // Modal: submit e fechar
    $('#modalForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!modalCloseHandler) return;
      const data = formData();
      const ok = modalCloseHandler(data);
      if (ok !== false) closeModal();
    });
    $$('[data-close="modal"]').forEach(el => el.addEventListener('click', closeModal));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !$('#modal').classList.contains('hidden')) closeModal();
    });

    // Re-render do gráfico ao redimensionar
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const dash = $('#page-dashboard');
        if (dash && !dash.classList.contains('hidden')) renderRevenueChart();
      }, 120);
    });
  }

  /* ========== 15. INICIALIZAÇÃO ========== */

  function init() {
    bindEvents();
    bootstrapSession();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
