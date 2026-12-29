(() => {
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('visible'), 3000);
  }

  // Mobile menu toggle
  const menuToggle = document.querySelector('.ea-menu-toggle');
  const nav = document.getElementById('ea-nav');
  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
  }

  // Executive Approval Queue & Operations Triage Desk
  const desk = document.getElementById('triage-desk');
  if (desk) {
    const OWNERS = [
      'Claire Lindqvist (VP Ops)',
      'Marcus Vance (Controller)',
      'Priya Nair (People Ops)',
      'Henrik Lind (General Counsel)',
    ];

    const INITIAL_ITEMS = [
      {
        id: 'EA-101',
        title: 'Q4 AWS Reserved Instance Commitment — $84,500',
        dept: 'Finance',
        owner: 'Marcus Vance (Controller)',
        impact: 'Saves $24.5k/yr · CFO pre-screened',
        priority: 'Urgent',
        status: 'pending',
      },
      {
        id: 'EA-102',
        title: 'Master Services Agreement Redline: Nordic Logistics',
        dept: 'Legal',
        owner: 'Henrik Lind (General Counsel)',
        impact: 'DPA & liability cap verified',
        priority: 'Urgent',
        status: 'pending',
      },
      {
        id: 'EA-103',
        title: 'Staff Systems Engineer Offer Packet Approval',
        dept: 'People',
        owner: 'Priya Nair (People Ops)',
        impact: 'Band L6 · Target start Nov 04',
        priority: 'Standard',
        status: 'pending',
      },
      {
        id: 'EA-104',
        title: 'Annual SOC 2 Type II Auditor Renewal ($38,000)',
        dept: 'Procurement',
        owner: 'Claire Lindqvist (VP Ops)',
        impact: 'Fixed fee · Fieldwork locked Q1',
        priority: 'Standard',
        status: 'pending',
      },
      {
        id: 'EA-105',
        title: 'Frankfurt Satellite Office Lease Addendum',
        dept: 'Legal',
        owner: 'Henrik Lind (General Counsel)',
        impact: '12-month flexible renewal clause',
        priority: 'Standard',
        status: 'pending',
      },
      {
        id: 'EA-106',
        title: 'Executive Travel Policy Variance — Q1 Client Summit',
        dept: 'Finance',
        owner: 'Marcus Vance (Controller)',
        impact: '$6,200 variance · 4 attendees',
        priority: 'Standard',
        status: 'pending',
      },
    ];

    let items = INITIAL_ITEMS.map((item) => ({ ...item }));
    let activeDept = 'All';
    let nextIdNum = 107;

    const listEl = document.getElementById('triage-queue-list');
    const deptTabs = Array.from(desk.querySelectorAll('.ea-dept-tab'));
    const addForm = document.getElementById('add-ops-form');
    const titleInput = document.getElementById('new-ops-title');
    const deptSelect = document.getElementById('new-ops-dept');
    const prioritySelect = document.getElementById('new-ops-priority');
    const resetBtn = document.getElementById('reset-queue-btn');

    const kpiPending = document.getElementById('kpi-pending');
    const kpiCleared = document.getElementById('kpi-cleared');
    const kpiInfo = document.getElementById('kpi-info');
    const kpiPct = document.getElementById('kpi-progress-pct');
    const kpiBar = document.getElementById('kpi-progress-bar');

    const heroPending = document.getElementById('hero-pending-count');
    const heroCleared = document.getElementById('hero-cleared-count');
    const heroRate = document.getElementById('hero-completion-rate');

    function updateCounters() {
      const pendingCount = items.filter((i) => i.status === 'pending').length;
      const clearedCount = items.filter((i) => i.status === 'approved').length;
      const infoCount = items.filter((i) => i.status === 'info').length;
      const pct = items.length ? Math.round((clearedCount / items.length) * 100) : 0;

      if (kpiPending) kpiPending.textContent = String(pendingCount);
      if (kpiCleared) kpiCleared.textContent = String(clearedCount);
      if (kpiInfo) kpiInfo.textContent = String(infoCount);
      if (kpiPct) kpiPct.textContent = `${pct}%`;
      if (kpiBar) kpiBar.style.width = `${pct}%`;

      if (heroPending) heroPending.textContent = String(pendingCount);
      if (heroCleared) heroCleared.textContent = String(clearedCount);
      if (heroRate) heroRate.textContent = `${pct}%`;

      ['All', 'Finance', 'Legal', 'People', 'Procurement'].forEach((dept) => {
        const badge = desk.querySelector(`[data-count-dept="${dept}"]`);
        if (!badge) return;
        const count = dept === 'All' ? items.length : items.filter((i) => i.dept === dept).length;
        badge.textContent = String(count);
      });
    }

    function renderQueue() {
      updateCounters();
      const filtered = activeDept === 'All' ? items : items.filter((i) => i.dept === activeDept);
      listEl.innerHTML = '';

      if (!filtered.length) {
        const empty = document.createElement('div');
        empty.className = 'ea-queue-empty';
        empty.textContent = `No administrative items in ${activeDept}. Add a new ops item above.`;
        listEl.appendChild(empty);
        return;
      }

      filtered.forEach((item) => {
        const row = document.createElement('article');
        row.className = `ea-queue-row${item.status === 'approved' ? ' is-approved' : item.status === 'info' ? ' is-info' : ''}`;

        const infoCol = document.createElement('div');
        const meta = document.createElement('div');
        meta.className = 'ea-item-meta';

        const idEl = document.createElement('span');
        idEl.className = 'ea-item-id';
        idEl.textContent = item.id;

        const deptEl = document.createElement('span');
        deptEl.className = 'ea-dept-pill';
        deptEl.textContent = item.dept;

        const prioEl = document.createElement('span');
        prioEl.className = 'ea-priority-pill';
        prioEl.textContent = item.priority;

        meta.append(idEl, deptEl, prioEl);

        const titleEl = document.createElement('h4');
        titleEl.className = 'ea-queue-title';
        titleEl.textContent = item.title;

        const subEl = document.createElement('p');
        subEl.className = 'ea-queue-sub';
        subEl.textContent = `Owner: ${item.owner} · ${item.impact}`;

        infoCol.append(meta, titleEl, subEl);

        const statusChip = document.createElement('span');
        statusChip.className = `ea-status-chip${item.status === 'approved' ? ' ea-status-chip--approved' : item.status === 'info' ? ' ea-status-chip--info' : ''}`;
        statusChip.textContent =
          item.status === 'approved'
            ? 'Cleared'
            : item.status === 'info'
            ? 'Info Requested'
            : 'Pending Review';

        const actions = document.createElement('div');
        actions.className = 'ea-row-actions';

        const approveBtn = document.createElement('button');
        approveBtn.type = 'button';
        approveBtn.className = 'ea-action-btn ea-action-btn--approve';
        approveBtn.textContent = item.status === 'approved' ? 'Reopen' : 'Approve';
        approveBtn.addEventListener('click', () => {
          item.status = item.status === 'approved' ? 'pending' : 'approved';
          renderQueue();
          showToast(item.status === 'approved' ? `Approved ${item.id} (${item.dept})` : `Reopened ${item.id} to pending queue`);
        });

        const infoBtn = document.createElement('button');
        infoBtn.type = 'button';
        infoBtn.className = 'ea-action-btn';
        infoBtn.textContent = 'Request Info';
        infoBtn.addEventListener('click', () => {
          item.status = 'info';
          renderQueue();
          showToast(`Follow-up requested from ${item.owner} on ${item.id}`);
        });

        const reassignBtn = document.createElement('button');
        reassignBtn.type = 'button';
        reassignBtn.className = 'ea-action-btn';
        reassignBtn.textContent = 'Reassign';
        reassignBtn.addEventListener('click', () => {
          const idx = OWNERS.indexOf(item.owner);
          item.owner = OWNERS[(idx + 1) % OWNERS.length];
          renderQueue();
          showToast(`Reassigned ${item.id} to ${item.owner}`);
        });

        actions.append(approveBtn, infoBtn, reassignBtn);
        row.append(infoCol, statusChip, actions);
        listEl.appendChild(row);
      });
    }

    deptTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        activeDept = tab.dataset.dept;
        deptTabs.forEach((other) => {
          const active = other === tab;
          other.classList.toggle('active', active);
          other.setAttribute('aria-pressed', String(active));
        });
        renderQueue();
      });
    });

    if (addForm) {
      addForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const title = titleInput.value.trim();
        if (!title) return;
        const dept = deptSelect.value;
        const priority = prioritySelect.value;
        const ownerByDept = {
          Finance: OWNERS[1],
          Legal: OWNERS[3],
          People: OWNERS[2],
          Procurement: OWNERS[0],
        };
        items.unshift({
          id: `EA-${nextIdNum++}`,
          title,
          dept,
          owner: ownerByDept[dept] || OWNERS[0],
          impact: 'Simulated intake · Added just now',
          priority,
          status: 'pending',
        });
        titleInput.value = '';
        renderQueue();
        showToast(`Added simulated ${dept} request to triage queue`);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        items = INITIAL_ITEMS.map((item) => ({ ...item }));
        activeDept = 'All';
        deptTabs.forEach((tab) => {
          const active = tab.dataset.dept === 'All';
          tab.classList.toggle('active', active);
          tab.setAttribute('aria-pressed', String(active));
        });
        renderQueue();
        showToast('Operations triage queue reset to default items');
      });
    }

    renderQueue();
  }

  // Deterministic Operations Lookup (/api/demo)
  const form = document.getElementById('demo-search');
  const typeInput = document.getElementById('search-type');
  const queryInput = document.getElementById('search-query');
  const resultsEl = document.getElementById('search-results');
  const lookupTabs = Array.from(document.querySelectorAll('.ea-lookup-tab'));

  function renderResults(payload) {
    if (!resultsEl) return;
    resultsEl.hidden = false;
    resultsEl.innerHTML = '';

    const top = document.createElement('div');
    top.className = 'ea-results-top';
    const left = document.createElement('div');
    const tag = document.createElement('span');
    tag.className = 'ea-results-tag';
    tag.textContent = 'SIMULATED SEARCH';
    const h4 = document.createElement('h4');
    h4.textContent = `${payload.label} · ${payload.type}${payload.query ? ` — “${payload.query}”` : ''}`;
    left.append(tag, h4);

    const count = document.createElement('span');
    count.className = 'ea-results-count';
    count.textContent = `${payload.results.length} entries`;
    top.append(left, count);

    const grid = document.createElement('div');
    grid.className = 'ea-results-grid';

    payload.results.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'ea-result-card';

      const metaRow = document.createElement('div');
      metaRow.className = 'ea-result-meta-row';
      const badge = document.createElement('span');
      badge.className = 'ea-badge';
      badge.textContent = item.badge;
      const price = document.createElement('strong');
      price.textContent = item.price;
      metaRow.append(badge, price);

      const h5 = document.createElement('h5');
      h5.textContent = item.name;
      const provider = document.createElement('p');
      provider.className = 'ea-result-provider';
      provider.textContent = item.provider;
      const detail = document.createElement('p');
      detail.className = 'ea-result-detail';
      detail.textContent = item.detail;

      const foot = document.createElement('div');
      foot.className = 'ea-result-foot';
      const meta = document.createElement('span');
      meta.textContent = item.meta;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ea-inline-btn';
      btn.textContent = 'Inspect ↗';
      btn.addEventListener('click', () => showToast(`Opened simulated entry: ${item.name}`));
      foot.append(meta, btn);

      card.append(metaRow, h5, provider, detail, foot);
      grid.appendChild(card);
    });

    resultsEl.append(top, grid);
  }

  async function runQuery() {
    if (!form || !typeInput) return;
    const params = new URLSearchParams({
      type: typeInput.value,
      query: queryInput ? queryInput.value.trim() : '',
    });
    try {
      const res = await fetch(`${form.dataset.apiUrl}?${params.toString()}`);
      if (!res.ok) return;
      renderResults(await res.json());
    } catch (_err) {
      showToast('Unable to refresh operations index.');
    }
  }

  lookupTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      if (typeInput) typeInput.value = tab.dataset.searchType;
      lookupTabs.forEach((other) => {
        const active = other === tab;
        other.classList.toggle('active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      runQuery();
    });
  });

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      runQuery();
    });
  }

  document.querySelectorAll('.ea-inline-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      showToast(`Opened simulated entry: ${btn.dataset.resultName || 'Record'}`);
    });
  });
})();
