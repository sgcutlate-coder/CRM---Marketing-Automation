/**
 * MarketAuto CRM - Application Controller (WD-CRM-005)
 * Handles routing, CRUD operations, search/filtering, visual template builder,
 * simulated A/B testing, CSV import/export, landing page lead capture, and reports.
 */

(function () {
  "use strict";

  let state = loadCRMState();
  let currentView = "dashboard";
  let activeSegmentFilter = "All Subscribers";
  let visualBlocks = [];
  let activePreviewTemplateId = null;

  const VIEW_META = {
    dashboard: { title: "Dashboard", subtitle: "Real-time campaign metrics & audience growth" },
    campaigns: { title: "Campaign Management", subtitle: "Create, schedule, launch, and track marketing campaigns" },
    templates: { title: "Email Templates", subtitle: "Design reusable templates with visual blocks or HTML" },
    subscribers: { title: "Subscriber List", subtitle: "Segment audiences, import/export CSV, and manage contacts" },
    analytics: { title: "Campaign Analytics", subtitle: "Open rates, click rates, bounce stats & A/B test winners" },
    workflows: { title: "Automation Workflows", subtitle: "Automate welcome, nurture, and cart recovery sequences" },
    "landing-pages": { title: "Landing Pages", subtitle: "Build opt-in pages and capture live test leads" },
    reports: { title: "Reports & ROI", subtitle: "Financial attribution, conversion ledger & CSV/PDF export" },
    "user-management": { title: "User Management", subtitle: "Manage profile, switch accounts, or reset demo data" }
  };

  const STATUS_LABELS = {
    draft: "📝 Draft",
    scheduled: "📤 Scheduled",
    "in-progress": "🔄 In Progress",
    completed: "✅ Completed",
    cancelled: "❌ Cancelled"
  };

  // ==================== UTILITIES ====================
  function escapeHTML(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function nextId(arr) {
    return arr.length ? Math.max(...arr.map((item) => Number(item.id) || 0)) + 1 : 1;
  }

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  function showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast ${type === "success" ? "toast-success" : type === "error" ? "toast-error" : ""}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3200);
  }

  function addActivity(text) {
    state.notifications.unshift({
      id: Date.now(),
      text,
      time: "Just now"
    });
    state.notifications = state.notifications.slice(0, 12);
    saveCRMState(state);
    renderNotifications();
  }

  function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add("is-open");
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove("is-open");
  }

  function downloadCSV(filename, rows) {
    const csv = rows
      .map((row) =>
        row
          .map((cell) => {
            const val = String(cell ?? "").replace(/"/g, '""');
            return `"${val}"`;
          })
          .join(",")
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  // ==================== THEME & NAVIGATION ====================
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    const moon = document.getElementById("theme-icon-moon");
    const sun = document.getElementById("theme-icon-sun");
    if (theme === "dark") {
      moon.classList.add("hidden");
      sun.classList.remove("hidden");
    } else {
      moon.classList.remove("hidden");
      sun.classList.add("hidden");
    }
    saveCRMState(state);
  }

  function closeMobileSidebar() {
    document.getElementById("sidebar").classList.remove("is-open");
    document.getElementById("sidebar-backdrop").classList.remove("is-open");
  }

  function navigateTo(view) {
    if (!VIEW_META[view]) view = "dashboard";
    currentView = view;

    document.querySelectorAll(".view-section").forEach((sec) => {
      sec.classList.toggle("active", sec.id === view);
    });
    document.querySelectorAll(".nav-link").forEach((link) => {
      link.classList.toggle("active", link.dataset.nav === view);
    });

    document.getElementById("page-title").textContent = VIEW_META[view].title;
    document.getElementById("page-subtitle").textContent = VIEW_META[view].subtitle;

    if (window.location.hash !== `#${view}`) {
      history.replaceState(null, "", `#${view}`);
    }

    closeMobileSidebar();
    renderCurrentView();
  }

  function renderBadgesAndUser() {
    document.getElementById("badge-campaigns").textContent = state.campaigns.length;
    document.getElementById("badge-subscribers").textContent = state.subscribers.length;

    const u = state.currentUser;
    const initials = u.name
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    document.getElementById("sidebar-avatar").textContent = initials || "MA";
    document.getElementById("sidebar-user-name").textContent = u.name;
    document.getElementById("sidebar-user-role").textContent = u.role;
  }

  function renderNotifications() {
    const list = document.getElementById("notif-list");
    const dot = document.getElementById("notif-dot");
    dot.classList.toggle("hidden", state.notifications.length === 0);

    if (!state.notifications.length) {
      list.innerHTML = `<li>No recent activity notifications.</li>`;
      return;
    }

    list.innerHTML = state.notifications
      .map((n) => `<li>${escapeHTML(n.text)}<small>${escapeHTML(n.time)}</small></li>`)
      .join("");
  }

  function renderCurrentView() {
    renderBadgesAndUser();
    switch (currentView) {
      case "dashboard":
        renderDashboard();
        break;
      case "campaigns":
        renderCampaigns();
        break;
      case "templates":
        renderTemplates();
        break;
      case "subscribers":
        renderSubscribers();
        break;
      case "analytics":
        renderAnalytics();
        break;
      case "workflows":
        renderWorkflows();
        break;
      case "landing-pages":
        renderLandingPages();
        break;
      case "reports":
        renderReports();
        break;
      case "user-management":
        renderUserManagement();
        break;
    }
  }

  // ==================== 1. DASHBOARD ====================
  function renderDashboard() {
    const activeSubs = state.subscribers.filter((s) => s.status === "active").length;
    const sentCampaigns = state.campaigns.filter((c) => c.sentCount > 0);
    const avgOpen = sentCampaigns.length
      ? (sentCampaigns.reduce((sum, c) => sum + c.open_rate, 0) / sentCampaigns.length).toFixed(1)
      : "0.0";
    const avgClick = sentCampaigns.length
      ? (sentCampaigns.reduce((sum, c) => sum + c.click_rate, 0) / sentCampaigns.length).toFixed(1)
      : "0.0";
    const totalSpend = state.campaigns.reduce((s, c) => s + (Number(c.budget) || 0), 0);
    const totalRev = state.campaigns.reduce((s, c) => s + (Number(c.revenue) || 0), 0);
    const roi = totalSpend > 0 ? Math.round(((totalRev - totalSpend) / totalSpend) * 100) : 0;

    document.getElementById("dash-active-subs-pill").textContent = `${activeSubs} Active`;

    document.getElementById("dashboard-kpis").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label">Total Campaigns</span><span class="kpi-icon">📢</span></div>
        <div class="kpi-value">${state.campaigns.length}</div>
        <div class="kpi-meta"><strong>${state.campaigns.filter((c) => c.status === "in-progress" || c.status === "scheduled").length}</strong> active or scheduled</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label">Active Subscribers</span><span class="kpi-icon">👥</span></div>
        <div class="kpi-value">${activeSubs}</div>
        <div class="kpi-meta">Out of <strong>${state.subscribers.length}</strong> total contacts</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label">Avg. Open Rate</span><span class="kpi-icon">📬</span></div>
        <div class="kpi-value">${avgOpen}%</div>
        <div class="kpi-meta"><strong>+4.8%</strong> vs industry benchmark</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label">Avg. Click Rate</span><span class="kpi-icon">🖱️</span></div>
        <div class="kpi-value">${avgClick}%</div>
        <div class="kpi-meta">Estimated ROI: <strong>${roi}%</strong></div>
      </div>
    `;

    // Charts
    const perfSource = state.campaigns.filter((c) => c.sentCount > 0).slice(0, 6);
    drawDualLineChart(
      document.getElementById("chart-email-performance"),
      perfSource.map((c) => c.name),
      perfSource.map((c) => c.open_rate),
      perfSource.map((c) => c.click_rate),
      "Open Rate %",
      "Click Rate %"
    );

    const monthCounts = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((m, idx) => {
      const monthStr = `2026-0${idx + 1}`;
      const base = (idx + 1) * 2;
      const actual = state.subscribers.filter((s) => (s.subscribed_date || "").startsWith(monthStr)).length;
      return base + actual;
    });
    drawBarChart(
      document.getElementById("chart-subscriber-growth"),
      ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
      monthCounts,
      "#dc2626"
    );

    // Recent Campaigns Table
    document.getElementById("dashboard-recent-campaigns").innerHTML = state.campaigns
      .slice(0, 5)
      .map(
        (c) => `
        <tr>
          <td><strong>${escapeHTML(c.name)}</strong><br><small style="color:var(--text-muted)">${escapeHTML(c.type)}</small></td>
          <td><span class="status-badge status-${escapeHTML(c.status)}">${STATUS_LABELS[c.status] || escapeHTML(c.status)}</span></td>
          <td>${escapeHTML(c.audience)}</td>
          <td>${c.open_rate}%</td>
          <td>${c.click_rate}%</td>
        </tr>
      `
      )
      .join("");

    // Mini Workflows
    document.getElementById("dashboard-workflows-mini").innerHTML =
      `<strong style="font-size:0.82rem;color:var(--text-muted)">Active Automations</strong>` +
      state.workflows
        .slice(0, 3)
        .map(
          (wf) => `
          <div class="mini-wf-row">
            <span>${escapeHTML(wf.name)}</span>
            <span class="status-badge status-${wf.status}">${wf.status === "active" ? "Active" : "Paused"}</span>
          </div>
        `
        )
        .join("");
  }

  // ==================== 2. CAMPAIGN MANAGEMENT ====================
  function renderCampaigns() {
    const query = document.getElementById("campaign-search").value.trim().toLowerCase();
    const statusFilter = document.getElementById("campaign-status-filter").value;
    const typeFilter = document.getElementById("campaign-type-filter").value;

    const summaryBar = document.getElementById("campaign-status-summary");
    const counts = {
      all: state.campaigns.length,
      draft: state.campaigns.filter((c) => c.status === "draft").length,
      scheduled: state.campaigns.filter((c) => c.status === "scheduled").length,
      "in-progress": state.campaigns.filter((c) => c.status === "in-progress").length,
      completed: state.campaigns.filter((c) => c.status === "completed").length,
      cancelled: state.campaigns.filter((c) => c.status === "cancelled").length
    };
    summaryBar.innerHTML = Object.entries(counts)
      .map(
        ([key, cnt]) =>
          `<button class="chip-btn ${statusFilter === key ? "active" : ""}" data-camp-chip="${key}">
            ${key === "all" ? "All" : STATUS_LABELS[key]} (${cnt})
          </button>`
      )
      .join("");

    const filtered = state.campaigns.filter((c) => {
      const matchQuery =
        !query ||
        c.name.toLowerCase().includes(query) ||
        c.audience.toLowerCase().includes(query) ||
        c.type.toLowerCase().includes(query);
      const matchStatus = statusFilter === "all" || c.status === statusFilter;
      const matchType = typeFilter === "all" || c.type === typeFilter;
      return matchQuery && matchStatus && matchType;
    });

    const tbody = document.getElementById("campaigns-table-body");
    const empty = document.getElementById("campaigns-empty");

    if (!filtered.length) {
      tbody.innerHTML = "";
      empty.classList.remove("hidden");
      return;
    }

    empty.classList.add("hidden");
    tbody.innerHTML = filtered
      .map((c) => {
        const abLabel = c.abTest && c.abTest.enabled ? `A/B (${escapeHTML(c.abTest.winner || "Active")})` : "—";
        const canLaunch = c.status === "draft" || c.status === "scheduled";
        return `
        <tr>
          <td><strong>${escapeHTML(c.name)}</strong></td>
          <td>${escapeHTML(c.type)}</td>
          <td><span class="status-badge status-${escapeHTML(c.status)}">${STATUS_LABELS[c.status] || escapeHTML(c.status)}</span></td>
          <td>${escapeHTML(c.audience)}</td>
          <td>${escapeHTML(c.sent_date)}</td>
          <td><strong>${c.open_rate}%</strong> / ${c.click_rate}%</td>
          <td>${abLabel}</td>
          <td class="text-right">
            <div class="table-actions">
              ${canLaunch ? `<button class="action-btn" data-launch-camp="${c.id}">Launch</button>` : ""}
              <button class="action-btn" data-edit-camp="${c.id}">Edit</button>
              <button class="action-btn" data-dup-camp="${c.id}">Duplicate</button>
              <button class="action-btn danger" data-del-camp="${c.id}">Delete</button>
            </div>
          </td>
        </tr>
      `;
      })
      .join("");
  }

  function openCampaignModal(campId = null) {
    const templateSelect = document.getElementById("camp-template");
    templateSelect.innerHTML = state.templates
      .map((t) => `<option value="${t.id}">${escapeHTML(t.name)}</option>`)
      .join("");

    const form = document.getElementById("campaign-form");
    form.reset();
    document.getElementById("camp-id").value = "";
    document.getElementById("camp-date").value = todayISO();
    document.getElementById("camp-ab-enabled").checked = false;
    document.getElementById("camp-ab-fields").classList.add("hidden");

    if (campId) {
      const c = state.campaigns.find((item) => item.id === campId);
      if (!c) return;
      document.getElementById("campaign-modal-title").textContent = "Edit Campaign";
      document.getElementById("camp-id").value = c.id;
      document.getElementById("camp-name").value = c.name;
      document.getElementById("camp-type").value = c.type;
      document.getElementById("camp-status").value = c.status;
      document.getElementById("camp-audience").value = c.audience;
      document.getElementById("camp-date").value = c.sent_date;
      document.getElementById("camp-template").value = c.templateId || (state.templates[0] && state.templates[0].id) || "";
      document.getElementById("camp-budget").value = c.budget || 350;
      if (c.abTest && c.abTest.enabled) {
        document.getElementById("camp-ab-enabled").checked = true;
        document.getElementById("camp-ab-fields").classList.remove("hidden");
        document.getElementById("camp-subject-a").value = c.abTest.subjectA || "";
        document.getElementById("camp-subject-b").value = c.abTest.subjectB || "";
      }
    } else {
      document.getElementById("campaign-modal-title").textContent = "Create Campaign";
    }

    openModal("campaign-modal");
  }

  function launchCampaign(id) {
    const c = state.campaigns.find((item) => item.id === id);
    if (!c) return;
    const targetAudienceCount =
      c.audience === "All Subscribers"
        ? state.subscribers.filter((s) => s.status === "active").length * 180
        : state.subscribers.filter((s) => s.segment === c.audience && s.status === "active").length * 220;
    const sent = Math.max(targetAudienceCount, 480);
    const open = Number((36 + Math.random() * 22).toFixed(1));
    const click = Number((8 + Math.random() * 12).toFixed(1));
    const bounce = Number((0.6 + Math.random() * 1.4).toFixed(1));
    const conversions = Math.max(12, Math.round((sent * click) / 1000));

    c.status = "in-progress";
    c.sentCount = sent;
    c.open_rate = open;
    c.click_rate = click;
    c.bounce_rate = bounce;
    c.conversions = conversions;
    c.revenue = conversions * 28;
    if (c.abTest && c.abTest.enabled) {
      c.abTest.openA = Number((open - 3.2).toFixed(1));
      c.abTest.openB = Number((open + 3.2).toFixed(1));
      c.abTest.winner = "Variant B";
    }
    saveCRMState(state);
    addActivity(`Campaign "${c.name}" launched to ${sent.toLocaleString()} recipients`);
    showToast(`Launched "${c.name}"! Simulated ${open}% open rate.`, "success");
    renderCurrentView();
  }

  // ==================== 3. EMAIL TEMPLATES ====================
  function renderTemplates() {
    const query = document.getElementById("template-search").value.trim().toLowerCase();
    const cat = document.getElementById("template-category-filter").value;

    const filtered = state.templates.filter((t) => {
      const matchQ =
        !query ||
        t.name.toLowerCase().includes(query) ||
        t.subject.toLowerCase().includes(query);
      const matchCat = cat === "all" || t.category === cat;
      return matchQ && matchCat;
    });

    const grid = document.getElementById("templates-grid");
    if (!filtered.length) {
      grid.innerHTML = `<div class="card empty-state"><p>No email templates found.</p></div>`;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (t) => `
      <article class="card template-card">
        <div>
          <div class="card-header" style="margin-bottom:8px;">
            <div>
              <h3 class="card-title">${escapeHTML(t.name)}</h3>
              <p class="card-subtitle">Subject: ${escapeHTML(t.subject)}</p>
            </div>
            <span class="pill pill-red">${escapeHTML(t.category)}</span>
          </div>
          <div class="template-preview-snippet">${escapeHTML(t.previewText || "Responsive HTML email template")}</div>
        </div>
        <div class="card-footer-actions">
          <button class="btn btn-sm btn-primary" data-preview-tpl="${t.id}">Preview &amp; Test</button>
          <div class="table-actions">
            <button class="action-btn" data-edit-tpl="${t.id}">Edit</button>
            <button class="action-btn danger" data-del-tpl="${t.id}">Delete</button>
          </div>
        </div>
      </article>
    `
      )
      .join("");
  }

  function blocksToHtml(blocks) {
    const inner = blocks
      .map((b) => {
        if (b.type === "hero") {
          return `<div style="background:#dc2626;color:#ffffff;padding:22px;text-align:center;border-radius:8px;margin-bottom:14px;"><h2 style="margin:0;">${escapeHTML(b.value)}</h2></div>`;
        }
        if (b.type === "cta") {
          return `<p style="text-align:center;margin:20px 0;"><a href="#action" style="background:#dc2626;color:#ffffff;padding:11px 22px;border-radius:8px;text-decoration:none;font-weight:700;display:inline-block;">${escapeHTML(b.value)}</a></p>`;
        }
        if (b.type === "divider") {
          return `<hr style="border:none;border-top:1px solid #ece2e2;margin:16px 0;" />`;
        }
        return `<p style="color:#18181b;line-height:1.6;margin:10px 0;">${escapeHTML(b.value)}</p>`;
      })
      .join("\n");
    return `<div style="font-family:Inter,sans-serif;max-width:560px;margin:auto;padding:24px;border:1px solid #ece2e2;border-radius:12px;">\n${inner}\n</div>`;
  }

  function renderVisualBlocks() {
    const container = document.getElementById("tpl-visual-blocks");
    if (!visualBlocks.length) {
      container.innerHTML = `<p style="font-size:0.82rem;color:var(--text-muted)">Click buttons above to insert email blocks, or switch to HTML Source.</p>`;
      return;
    }
    container.innerHTML = visualBlocks
      .map(
        (b, idx) => `
      <div class="visual-block-item">
        <span class="pill pill-neutral" style="min-width:74px;justify-content:center">${b.type.toUpperCase()}</span>
        ${
          b.type === "divider"
            ? `<span style="flex:1;font-size:0.8rem;color:var(--text-muted)">Horizontal separator line</span>`
            : `<input type="text" class="form-control" data-block-idx="${idx}" value="${escapeHTML(b.value)}" />`
        }
        <button type="button" class="action-btn danger" data-remove-block="${idx}">&times;</button>
      </div>
    `
      )
      .join("");
  }

  function openTemplateModal(tplId = null) {
    document.getElementById("template-form").reset();
    document.getElementById("tpl-id").value = "";
    visualBlocks = [
      { type: "hero", value: "Exclusive Marketing Offer" },
      { type: "text", value: "Hi {{name}}, discover how MarketAuto CRM streamlines your campaigns." },
      { type: "cta", value: "Explore Now" }
    ];

    if (tplId) {
      const t = state.templates.find((item) => item.id === tplId);
      if (!t) return;
      document.getElementById("template-modal-title").textContent = "Edit Email Template";
      document.getElementById("tpl-id").value = t.id;
      document.getElementById("tpl-name").value = t.name;
      document.getElementById("tpl-category").value = t.category;
      document.getElementById("tpl-subject").value = t.subject;
      document.getElementById("tpl-preview-text").value = t.previewText || "";
      document.getElementById("tpl-content").value = t.content;
      switchTemplateTab("html");
    } else {
      document.getElementById("template-modal-title").textContent = "Create Email Template";
      document.getElementById("tpl-content").value = blocksToHtml(visualBlocks);
      switchTemplateTab("blocks");
    }

    renderVisualBlocks();
    openModal("template-modal");
  }

  function switchTemplateTab(tab) {
    document.querySelectorAll("[data-tpl-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tplTab === tab);
    });
    document.getElementById("tpl-tab-blocks").classList.toggle("hidden", tab !== "blocks");
    document.getElementById("tpl-tab-html").classList.toggle("hidden", tab !== "html");
  }

  function openEmailPreview(tplId) {
    const t = state.templates.find((item) => item.id === tplId);
    if (!t) return;
    activePreviewTemplateId = tplId;
    document.getElementById("preview-modal-title").textContent = `Preview: ${t.name}`;
    document.getElementById("email-preview-meta").innerHTML = `
      <strong>Subject:</strong> ${escapeHTML(t.subject)}<br />
      <strong>Preheader:</strong> ${escapeHTML(t.previewText || "—")}
    `;
    document.getElementById("test-email-recipient").value = state.currentUser.email;
    const frame = document.getElementById("email-preview-frame");
    frame.className = "email-preview-frame desktop";
    frame.innerHTML = t.content.replace(/\{\{name\}\}/g, escapeHTML(state.currentUser.name));
    openModal("email-preview-modal");
  }

  // ==================== 4. SUBSCRIBER LIST ====================
  function renderSubscribers() {
    const segments = ["All Subscribers", "Engaged Subscribers", "VIP Customers", "New Leads", "Cart Abandoners"];
    document.getElementById("segment-chips-bar").innerHTML = segments
      .map((seg) => {
        const count =
          seg === "All Subscribers"
            ? state.subscribers.length
            : state.subscribers.filter((s) => s.segment === seg).length;
        return `<button class="chip-btn ${activeSegmentFilter === seg ? "active" : ""}" data-seg-chip="${escapeHTML(seg)}">${escapeHTML(seg)} (${count})</button>`;
      })
      .join("");

    const query = document.getElementById("subscriber-search").value.trim().toLowerCase();
    const status = document.getElementById("subscriber-status-filter").value;

    const filtered = state.subscribers.filter((s) => {
      const matchSeg = activeSegmentFilter === "All Subscribers" || s.segment === activeSegmentFilter;
      const matchQ =
        !query ||
        s.name.toLowerCase().includes(query) ||
        s.email.toLowerCase().includes(query) ||
        s.segment.toLowerCase().includes(query);
      const matchStatus = status === "all" || s.status === status;
      return matchSeg && matchQ && matchStatus;
    });

    const tbody = document.getElementById("subscribers-table-body");
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="7" class="empty-state">No subscribers found in this view.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map(
        (s) => `
      <tr>
        <td><strong>${escapeHTML(s.name)}</strong></td>
        <td>${escapeHTML(s.email)}</td>
        <td><span class="pill pill-neutral">${escapeHTML(s.segment)}</span></td>
        <td><span class="status-badge status-${escapeHTML(s.status)}">${escapeHTML(s.status)}</span></td>
        <td>${s.engagement ?? 75}%</td>
        <td>${escapeHTML(s.subscribed_date)}</td>
        <td class="text-right">
          <div class="table-actions">
            <button class="action-btn" data-edit-sub="${s.id}">Edit</button>
            <button class="action-btn danger" data-del-sub="${s.id}">Delete</button>
          </div>
        </td>
      </tr>
    `
      )
      .join("");
  }

  function openSubscriberModal(subId = null) {
    document.getElementById("subscriber-form").reset();
    document.getElementById("sub-id").value = "";
    if (subId) {
      const s = state.subscribers.find((item) => item.id === subId);
      if (!s) return;
      document.getElementById("subscriber-modal-title").textContent = "Edit Subscriber";
      document.getElementById("sub-id").value = s.id;
      document.getElementById("sub-name").value = s.name;
      document.getElementById("sub-email").value = s.email;
      document.getElementById("sub-segment").value = s.segment;
      document.getElementById("sub-status").value = s.status;
    } else {
      document.getElementById("subscriber-modal-title").textContent = "Add Subscriber";
    }
    openModal("subscriber-modal");
  }

  // ==================== 5. CAMPAIGN ANALYTICS ====================
  function renderAnalytics() {
    const sentCamps = state.campaigns.filter((c) => c.sentCount > 0);
    const totalSent = sentCamps.reduce((s, c) => s + c.sentCount, 0);
    const avgOpen = sentCamps.length ? (sentCamps.reduce((s, c) => s + c.open_rate, 0) / sentCamps.length).toFixed(1) : "0.0";
    const avgClick = sentCamps.length ? (sentCamps.reduce((s, c) => s + c.click_rate, 0) / sentCamps.length).toFixed(1) : "0.0";
    const avgBounce = sentCamps.length ? (sentCamps.reduce((s, c) => s + (c.bounce_rate || 1.2), 0) / sentCamps.length).toFixed(1) : "0.0";
    const totalConv = sentCamps.reduce((s, c) => s + (c.conversions || 0), 0);

    document.getElementById("analytics-kpis").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label">Emails Delivered</span><span class="kpi-icon">📨</span></div>
        <div class="kpi-value">${totalSent.toLocaleString()}</div>
        <div class="kpi-meta">Across <strong>${sentCamps.length}</strong> sent campaigns</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label">Mean Open Rate</span><span class="kpi-icon">👁️</span></div>
        <div class="kpi-value">${avgOpen}%</div>
        <div class="kpi-meta">Bounce rate: ${avgBounce}%</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label">Mean Click Rate</span><span class="kpi-icon">🔗</span></div>
        <div class="kpi-value">${avgClick}%</div>
        <div class="kpi-meta">Click-to-open strong</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label">Total Conversions</span><span class="kpi-icon">🎯</span></div>
        <div class="kpi-value">${totalConv}</div>
        <div class="kpi-meta">Attributed campaign signups/orders</div>
      </div>
    `;

    drawGroupedBarChart(
      document.getElementById("chart-analytics-comparison"),
      sentCamps.map((c) => c.name),
      sentCamps.map((c) => c.open_rate),
      sentCamps.map((c) => c.click_rate),
      "Open Rate %",
      "Click Rate %"
    );

    const openedTotal = Math.round(sentCamps.reduce((s, c) => s + (c.sentCount * c.open_rate) / 100, 0));
    const clickedTotal = Math.round(sentCamps.reduce((s, c) => s + (c.sentCount * c.click_rate) / 100, 0));
    const bouncedTotal = Math.round(sentCamps.reduce((s, c) => s + (c.sentCount * (c.bounce_rate || 1)) / 100, 0));
    const unopenedTotal = Math.max(0, totalSent - openedTotal - bouncedTotal);

    drawDonutChart(document.getElementById("chart-delivery-donut"), [
      { label: "Opened", value: openedTotal, color: "#dc2626" },
      { label: "Clicked", value: clickedTotal, color: "#16a34a" },
      { label: "Unopened", value: unopenedTotal, color: "#94a3b8" },
      { label: "Bounced", value: bouncedTotal, color: "#d97706" }
    ]);

    document.getElementById("analytics-table-body").innerHTML = state.campaigns
      .map((c) => {
        const abText = c.abTest && c.abTest.enabled
          ? `<span class="pill pill-red">${escapeHTML(c.abTest.winner || "Pending")}</span>`
          : "No A/B Test";
        return `
          <tr>
            <td><strong>${escapeHTML(c.name)}</strong></td>
            <td>${(c.sentCount || 0).toLocaleString()}</td>
            <td>${c.open_rate}%</td>
            <td>${c.click_rate}%</td>
            <td>${c.bounce_rate || 0}%</td>
            <td>${c.conversions || 0}</td>
            <td>${abText}</td>
          </tr>
        `;
      })
      .join("");
  }

  // ==================== 6. AUTOMATION WORKFLOWS ====================
  function renderWorkflows() {
    const container = document.getElementById("workflows-list");
    if (!state.workflows.length) {
      container.innerHTML = `<div class="card empty-state"><p>No automation workflows created yet.</p></div>`;
      return;
    }

    container.innerHTML = state.workflows
      .map((wf) => {
        const nodesHtml = [
          `<div class="wf-node"><small>Trigger</small><span>${escapeHTML(wf.trigger)}</span></div>`,
          `<span class="wf-arrow">→</span>`,
          `<div class="wf-node"><small>Delay</small><span>${escapeHTML(wf.delay)}</span></div>`,
          ...wf.actions.flatMap((act) => [
            `<span class="wf-arrow">→</span>`,
            `<div class="wf-node"><small>Action</small><span>${escapeHTML(act)}</span></div>`
          ])
        ].join("");

        return `
          <article class="card workflow-card">
            <div class="workflow-header">
              <div>
                <h3 class="card-title">${escapeHTML(wf.name)}</h3>
                <p class="card-subtitle">${wf.enrolled} enrolled · ${wf.completed} completed</p>
              </div>
              <div class="table-actions">
                <span class="status-badge status-${wf.status}">${wf.status === "active" ? "Active" : "Paused"}</span>
                <button class="action-btn" data-toggle-wf="${wf.id}">${wf.status === "active" ? "Pause" : "Activate"}</button>
                <button class="action-btn" data-run-wf="${wf.id}">Test Run</button>
                <button class="action-btn" data-edit-wf="${wf.id}">Edit</button>
                <button class="action-btn danger" data-del-wf="${wf.id}">Delete</button>
              </div>
            </div>
            <div class="workflow-nodes">${nodesHtml}</div>
          </article>
        `;
      })
      .join("");
  }

  function openWorkflowModal(wfId = null) {
    document.getElementById("workflow-form").reset();
    document.getElementById("wf-id").value = "";
    if (wfId) {
      const wf = state.workflows.find((w) => w.id === wfId);
      if (!wf) return;
      document.getElementById("workflow-modal-title").textContent = "Edit Automation Workflow";
      document.getElementById("wf-id").value = wf.id;
      document.getElementById("wf-name").value = wf.name;
      document.getElementById("wf-trigger").value = wf.trigger;
      document.getElementById("wf-delay").value = wf.delay;
      document.getElementById("wf-actions").value = wf.actions.join(", ");
      document.getElementById("wf-status").value = wf.status;
    } else {
      document.getElementById("workflow-modal-title").textContent = "Create Automation Workflow";
    }
    openModal("workflow-modal");
  }

  // ==================== 7. LANDING PAGES ====================
  function renderLandingPages() {
    const grid = document.getElementById("landing-pages-grid");
    if (!state.landingPages.length) {
      grid.innerHTML = `<div class="card empty-state"><p>Create your first campaign landing page.</p></div>`;
      return;
    }

    grid.innerHTML = state.landingPages
      .map((lp) => {
        const conv = lp.views > 0 ? ((lp.leads / lp.views) * 100).toFixed(1) : "0.0";
        return `
        <article class="card landing-card">
          <div>
            <div class="card-header" style="margin-bottom:8px;">
              <div>
                <h3 class="card-title">${escapeHTML(lp.title)}</h3>
                <p class="card-subtitle">Segment: ${escapeHTML(lp.segment)}</p>
              </div>
              <span class="status-badge status-${lp.status === "published" ? "published" : "draft"}">${lp.status === "published" ? "Published" : "Draft"}</span>
            </div>
            <p style="font-size:0.86rem;font-weight:600;margin-bottom:4px;">${escapeHTML(lp.headline)}</p>
            <p style="font-size:0.8rem;color:var(--text-muted);">${escapeHTML(lp.subheadline)}</p>
            <div style="display:flex;gap:16px;margin-top:12px;font-size:0.8rem;">
              <span><strong>${lp.views}</strong> Views</span>
              <span><strong>${lp.leads}</strong> Leads</span>
              <span><strong>${conv}%</strong> Conv.</span>
            </div>
          </div>
          <div class="card-footer-actions">
            <button class="btn btn-sm btn-primary" data-preview-lp="${lp.id}">Open Live Form</button>
            <div class="table-actions">
              <button class="action-btn" data-toggle-lp="${lp.id}">${lp.status === "published" ? "Unpublish" : "Publish"}</button>
              <button class="action-btn" data-edit-lp="${lp.id}">Edit</button>
              <button class="action-btn danger" data-del-lp="${lp.id}">Delete</button>
            </div>
          </div>
        </article>
      `;
      })
      .join("");
  }

  function openLandingModal(lpId = null) {
    document.getElementById("landing-form").reset();
    document.getElementById("lp-id").value = "";
    if (lpId) {
      const lp = state.landingPages.find((item) => item.id === lpId);
      if (!lp) return;
      document.getElementById("landing-modal-title").textContent = "Edit Landing Page";
      document.getElementById("lp-id").value = lp.id;
      document.getElementById("lp-title").value = lp.title;
      document.getElementById("lp-headline").value = lp.headline;
      document.getElementById("lp-subheadline").value = lp.subheadline;
      document.getElementById("lp-cta").value = lp.ctaText;
      document.getElementById("lp-segment").value = lp.segment;
    } else {
      document.getElementById("landing-modal-title").textContent = "Create Landing Page";
    }
    openModal("landing-modal");
  }

  function openLandingPreview(lpId) {
    const lp = state.landingPages.find((item) => item.id === lpId);
    if (!lp) return;
    lp.views += 1;
    saveCRMState(state);

    document.getElementById("lp-preview-title").textContent = lp.title;
    document.getElementById("lp-preview-canvas").innerHTML = `
      <div style="background:linear-gradient(135deg,#dc2626,#991b1b);color:#ffffff;padding:36px 28px;text-align:center;">
        <span style="background:rgba(255,255,255,0.2);padding:4px 12px;border-radius:99px;font-size:12px;font-weight:700;">FEATURED CAMPAIGN</span>
        <h2 style="margin:14px 0 8px;font-size:1.65rem;">${escapeHTML(lp.headline)}</h2>
        <p style="max-width:520px;margin:0 auto;opacity:0.92;font-size:0.95rem;">${escapeHTML(lp.subheadline)}</p>
      </div>
      <form id="lp-live-capture-form" data-lp-id="${lp.id}" style="padding:28px;max-width:440px;margin:0 auto;display:flex;flex-direction:column;gap:12px;">
        <h4 style="margin:0;text-align:center;">Test Live Lead Capture → Adds to "${escapeHTML(lp.segment)}"</h4>
        <input type="text" id="lp-cap-name" class="form-control" placeholder="Full Name" required />
        <input type="email" id="lp-cap-email" class="form-control" placeholder="Email Address" required />
        <button type="submit" class="btn btn-primary">${escapeHTML(lp.ctaText)}</button>
      </form>
    `;

    document.getElementById("lp-live-capture-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("lp-cap-name").value.trim();
      const email = document.getElementById("lp-cap-email").value.trim();
      if (!name || !email) return;

      state.subscribers.unshift({
        id: nextId(state.subscribers),
        name,
        email,
        segment: lp.segment,
        status: "active",
        engagement: 90,
        subscribed_date: todayISO()
      });
      lp.leads += 1;
      saveCRMState(state);
      addActivity(`Lead "${name}" captured from "${lp.title}"`);
      showToast(`Lead captured! ${name} added to ${lp.segment}.`, "success");
      closeModal("landing-preview-modal");
      renderCurrentView();
    });

    openModal("landing-preview-modal");
  }

  // ==================== 8. REPORTS & ROI ====================
  function getFilteredReportCampaigns() {
    const filter = document.getElementById("report-status-filter").value;
    return state.campaigns.filter((c) => filter === "all" || c.status === filter);
  }

  function renderReports() {
    const list = getFilteredReportCampaigns();
    const totalSpend = list.reduce((s, c) => s + (Number(c.budget) || 0), 0);
    const totalRev = list.reduce((s, c) => s + (Number(c.revenue) || 0), 0);
    const totalConv = list.reduce((s, c) => s + (Number(c.conversions) || 0), 0);
    const roiPct = totalSpend > 0 ? Math.round(((totalRev - totalSpend) / totalSpend) * 100) : 0;

    document.getElementById("reports-kpis").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label">Total Campaign Spend</span><span class="kpi-icon">💳</span></div>
        <div class="kpi-value">$${totalSpend.toLocaleString()}</div>
        <div class="kpi-meta">Across ${list.length} campaigns</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label">Attributed Revenue</span><span class="kpi-icon">💰</span></div>
        <div class="kpi-value">$${totalRev.toLocaleString()}</div>
        <div class="kpi-meta">Net profit: <strong>$${(totalRev - totalSpend).toLocaleString()}</strong></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label">Overall ROI</span><span class="kpi-icon">📈</span></div>
        <div class="kpi-value">${roiPct}%</div>
        <div class="kpi-meta">Return on marketing investment</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><span class="kpi-label">Conversions</span><span class="kpi-icon">🏆</span></div>
        <div class="kpi-value">${totalConv}</div>
        <div class="kpi-meta">Avg CPA: $${totalConv > 0 ? (totalSpend / totalConv).toFixed(2) : "0.00"}</div>
      </div>
    `;

    drawGroupedBarChart(
      document.getElementById("chart-roi-bar"),
      list.map((c) => c.name),
      list.map((c) => Number(c.budget) || 0),
      list.map((c) => Number(c.revenue) || 0),
      "Spend ($)",
      "Revenue ($)",
      "$"
    );

    const bestCamp = [...list].sort((a, b) => (b.revenue || 0) - (a.revenue || 0))[0];
    document.getElementById("report-executive-summary").innerHTML = `
      <div class="summary-row"><span>Top Revenue Campaign</span><strong>${bestCamp ? escapeHTML(bestCamp.name) : "—"}</strong></div>
      <div class="summary-row"><span>Active Audience Size</span><strong>${state.subscribers.filter((s) => s.status === "active").length} contacts</strong></div>
      <div class="summary-row"><span>Active Workflows</span><strong>${state.workflows.filter((w) => w.status === "active").length} sequences</strong></div>
      <div class="summary-row"><span>Report Generated</span><strong>${todayISO()}</strong></div>
    `;

    document.getElementById("reports-table-body").innerHTML = list
      .map((c) => {
        const spend = Number(c.budget) || 0;
        const rev = Number(c.revenue) || 0;
        const campRoi = spend > 0 ? Math.round(((rev - spend) / spend) * 100) : 0;
        return `
        <tr>
          <td><strong>${escapeHTML(c.name)}</strong></td>
          <td><span class="status-badge status-${escapeHTML(c.status)}">${STATUS_LABELS[c.status] || escapeHTML(c.status)}</span></td>
          <td>$${spend.toLocaleString()}</td>
          <td>$${rev.toLocaleString()}</td>
          <td>${c.conversions || 0}</td>
          <td><strong style="color:${campRoi >= 0 ? "var(--success)" : "var(--danger)"}">${campRoi}%</strong></td>
        </tr>
      `;
      })
      .join("");
  }

  // ==================== 9. USER MANAGEMENT ====================
  function renderUserManagement() {
    const u = state.currentUser;
    document.getElementById("profile-name").value = u.name;
    document.getElementById("profile-email").value = u.email;
    document.getElementById("profile-role").value = u.role;
    document.getElementById("profile-company").value = u.company;

    document.getElementById("team-accounts-list").innerHTML = state.users
      .map((member) => {
        const isActive = member.email === u.email;
        const initials = member.name
          .split(" ")
          .map((p) => p[0])
          .join("")
          .slice(0, 2)
          .toUpperCase();
        return `
        <li class="team-item">
          <div class="team-item-left">
            <div class="avatar-circle">${escapeHTML(initials)}</div>
            <div>
              <strong style="font-size:0.88rem;">${escapeHTML(member.name)}</strong>
              <div style="font-size:0.76rem;color:var(--text-muted);">${escapeHTML(member.role)} · ${escapeHTML(member.email)}</div>
            </div>
          </div>
          ${
            isActive
              ? `<span class="pill pill-red">Active</span>`
              : `<button class="btn btn-sm btn-outline" data-switch-user="${member.id}">Switch</button>`
          }
        </li>
      `;
      })
      .join("");
  }

  // ==================== EVENT LISTENERS ====================
  function bindEvents() {
    // Sidebar & Navigation
    document.querySelectorAll("[data-nav]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        navigateTo(el.dataset.nav);
      });
    });

    document.getElementById("mobile-menu-btn").addEventListener("click", () => {
      document.getElementById("sidebar").classList.add("is-open");
      document.getElementById("sidebar-backdrop").classList.add("is-open");
    });
    document.getElementById("sidebar-close-btn").addEventListener("click", closeMobileSidebar);
    document.getElementById("sidebar-backdrop").addEventListener("click", closeMobileSidebar);

    document.addEventListener("click", (e) => {
      const gotoBtn = e.target.closest("[data-goto]");
      if (gotoBtn) navigateTo(gotoBtn.dataset.goto);

      const closeBtn = e.target.closest("[data-close-modal]");
      if (closeBtn) closeModal(closeBtn.dataset.closeModal);

      if (e.target.classList.contains("modal")) {
        e.target.classList.remove("is-open");
      }
    });

    // Global Search
    document.getElementById("global-search").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const q = e.target.value.trim();
        if (!q) return;
        document.getElementById("campaign-search").value = q;
        navigateTo("campaigns");
      }
    });

    // Theme Toggle
    document.getElementById("theme-toggle-btn").addEventListener("click", () => {
      applyTheme(state.theme === "dark" ? "light" : "dark");
      renderCurrentView();
    });

    // Notifications Popover
    const notifBtn = document.getElementById("notif-btn");
    const notifPop = document.getElementById("notif-popover");
    notifBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      notifPop.classList.toggle("hidden");
    });
    document.addEventListener("click", (e) => {
      if (!notifPop.contains(e.target) && e.target !== notifBtn) {
        notifPop.classList.add("hidden");
      }
    });
    document.getElementById("clear-notif-btn").addEventListener("click", () => {
      state.notifications = [];
      saveCRMState(state);
      renderNotifications();
    });

    // Quick Actions & Top CTA
    document.getElementById("top-new-campaign-btn").addEventListener("click", () => openCampaignModal());
    document.getElementById("qa-create-campaign").addEventListener("click", () => openCampaignModal());
    document.getElementById("qa-create-template").addEventListener("click", () => openTemplateModal());
    document.getElementById("qa-add-subscriber").addEventListener("click", () => openSubscriberModal());
    document.getElementById("qa-create-workflow").addEventListener("click", () => openWorkflowModal());

    // Campaigns Events
    document.getElementById("create-campaign-btn").addEventListener("click", () => openCampaignModal());
    document.getElementById("campaign-search").addEventListener("input", renderCampaigns);
    document.getElementById("campaign-status-filter").addEventListener("change", renderCampaigns);
    document.getElementById("campaign-type-filter").addEventListener("change", renderCampaigns);
    document.getElementById("reset-campaign-filters").addEventListener("click", () => {
      document.getElementById("campaign-search").value = "";
      document.getElementById("campaign-status-filter").value = "all";
      document.getElementById("campaign-type-filter").value = "all";
      renderCampaigns();
    });

    document.getElementById("campaign-status-summary").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-camp-chip]");
      if (!chip) return;
      document.getElementById("campaign-status-filter").value = chip.dataset.campChip;
      renderCampaigns();
    });

    document.getElementById("campaigns-table-body").addEventListener("click", (e) => {
      const launchBtn = e.target.closest("[data-launch-camp]");
      const editBtn = e.target.closest("[data-edit-camp]");
      const dupBtn = e.target.closest("[data-dup-camp]");
      const delBtn = e.target.closest("[data-del-camp]");

      if (launchBtn) launchCampaign(Number(launchBtn.dataset.launchCamp));
      if (editBtn) openCampaignModal(Number(editBtn.dataset.editCamp));
      if (dupBtn) {
        const orig = state.campaigns.find((c) => c.id === Number(dupBtn.dataset.dupCamp));
        if (!orig) return;
        const copy = {
          ...JSON.parse(JSON.stringify(orig)),
          id: nextId(state.campaigns),
          name: `${orig.name} (Copy)`,
          status: "draft",
          sentCount: 0,
          open_rate: 0,
          click_rate: 0,
          conversions: 0,
          revenue: 0,
          created_at: todayISO()
        };
        state.campaigns.unshift(copy);
        saveCRMState(state);
        showToast("Campaign duplicated as draft.", "success");
        renderCurrentView();
      }
      if (delBtn) {
        const id = Number(delBtn.dataset.delCamp);
        state.campaigns = state.campaigns.filter((c) => c.id !== id);
        saveCRMState(state);
        showToast("Campaign deleted.", "info");
        renderCurrentView();
      }
    });

    document.getElementById("camp-ab-enabled").addEventListener("change", (e) => {
      document.getElementById("camp-ab-fields").classList.toggle("hidden", !e.target.checked);
    });

    document.getElementById("campaign-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const idVal = document.getElementById("camp-id").value;
      const abEnabled = document.getElementById("camp-ab-enabled").checked;
      const payload = {
        name: document.getElementById("camp-name").value.trim(),
        type: document.getElementById("camp-type").value,
        status: document.getElementById("camp-status").value,
        audience: document.getElementById("camp-audience").value,
        sent_date: document.getElementById("camp-date").value,
        templateId: Number(document.getElementById("camp-template").value) || 1,
        budget: Number(document.getElementById("camp-budget").value) || 0,
        abTest: abEnabled
          ? {
              enabled: true,
              subjectA: document.getElementById("camp-subject-a").value.trim() || "Variant A",
              subjectB: document.getElementById("camp-subject-b").value.trim() || "Variant B",
              winner: "Pending"
            }
          : { enabled: false }
      };

      if (idVal) {
        const idx = state.campaigns.findIndex((c) => c.id === Number(idVal));
        if (idx !== -1) {
          state.campaigns[idx] = { ...state.campaigns[idx], ...payload };
          showToast("Campaign updated.", "success");
        }
      } else {
        const isCompleted = payload.status === "completed" || payload.status === "in-progress";
        state.campaigns.unshift({
          id: nextId(state.campaigns),
          ...payload,
          created_at: todayISO(),
          sentCount: isCompleted ? 1250 : 0,
          open_rate: isCompleted ? 42.5 : 0,
          click_rate: isCompleted ? 11.4 : 0,
          bounce_rate: isCompleted ? 1.1 : 0,
          conversions: isCompleted ? 48 : 0,
          revenue: isCompleted ? 1450 : 0
        });
        addActivity(`Created campaign "${payload.name}"`);
        showToast("Campaign created!", "success");
      }

      saveCRMState(state);
      closeModal("campaign-modal");
      renderCurrentView();
    });

    // Templates Events
    document.getElementById("create-template-btn").addEventListener("click", () => openTemplateModal());
    document.getElementById("template-search").addEventListener("input", renderTemplates);
    document.getElementById("template-category-filter").addEventListener("change", renderTemplates);

    document.querySelectorAll("[data-tpl-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchTemplateTab(btn.dataset.tplTab));
    });

    document.querySelectorAll("[data-add-block]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const type = btn.dataset.addBlock;
        const defaults = {
          hero: "New Campaign Announcement",
          text: "Write your persuasive email copy here.",
          cta: "Learn More",
          divider: ""
        };
        visualBlocks.push({ type, value: defaults[type] });
        document.getElementById("tpl-content").value = blocksToHtml(visualBlocks);
        renderVisualBlocks();
      });
    });

    document.getElementById("tpl-visual-blocks").addEventListener("input", (e) => {
      if (e.target.dataset.blockIdx !== undefined) {
        visualBlocks[Number(e.target.dataset.blockIdx)].value = e.target.value;
        document.getElementById("tpl-content").value = blocksToHtml(visualBlocks);
      }
    });

    document.getElementById("tpl-visual-blocks").addEventListener("click", (e) => {
      const rem = e.target.closest("[data-remove-block]");
      if (!rem) return;
      visualBlocks.splice(Number(rem.dataset.removeBlock), 1);
      document.getElementById("tpl-content").value = blocksToHtml(visualBlocks);
      renderVisualBlocks();
    });

    document.getElementById("template-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const idVal = document.getElementById("tpl-id").value;
      const payload = {
        name: document.getElementById("tpl-name").value.trim(),
        category: document.getElementById("tpl-category").value,
        subject: document.getElementById("tpl-subject").value.trim(),
        previewText: document.getElementById("tpl-preview-text").value.trim(),
        content: document.getElementById("tpl-content").value
      };

      if (idVal) {
        const idx = state.templates.findIndex((t) => t.id === Number(idVal));
        if (idx !== -1) state.templates[idx] = { ...state.templates[idx], ...payload };
        showToast("Template updated.", "success");
      } else {
        state.templates.unshift({ id: nextId(state.templates), ...payload });
        addActivity(`Created template "${payload.name}"`);
        showToast("Template saved!", "success");
      }

      saveCRMState(state);
      closeModal("template-modal");
      renderCurrentView();
    });

    document.getElementById("templates-grid").addEventListener("click", (e) => {
      const prevBtn = e.target.closest("[data-preview-tpl]");
      const editBtn = e.target.closest("[data-edit-tpl]");
      const delBtn = e.target.closest("[data-del-tpl]");
      if (prevBtn) openEmailPreview(Number(prevBtn.dataset.previewTpl));
      if (editBtn) openTemplateModal(Number(editBtn.dataset.editTpl));
      if (delBtn) {
        const id = Number(delBtn.dataset.delTpl);
        state.templates = state.templates.filter((t) => t.id !== id);
        saveCRMState(state);
        showToast("Template deleted.");
        renderCurrentView();
      }
    });

    document.querySelectorAll("[data-preview-device]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dev = btn.dataset.previewDevice;
        const frame = document.getElementById("email-preview-frame");
        frame.className = `email-preview-frame ${dev}`;
        document.querySelectorAll("[data-preview-device]").forEach((b) => {
          b.className = `btn btn-sm ${b.dataset.previewDevice === dev ? "btn-primary" : "btn-outline"}`;
        });
      });
    });

    document.getElementById("send-test-email-btn").addEventListener("click", () => {
      const recipient = document.getElementById("test-email-recipient").value.trim();
      if (!recipient) {
        showToast("Enter a recipient email address.", "error");
        return;
      }
      const t = state.templates.find((item) => item.id === activePreviewTemplateId);
      addActivity(`Sent test email "${t ? t.name : "Template"}" to ${recipient}`);
      showToast(`Simulated test email sent to ${recipient}!`, "success");
    });

    // Subscribers Events
    document.getElementById("segment-chips-bar").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-seg-chip]");
      if (!chip) return;
      activeSegmentFilter = chip.dataset.segChip;
      renderSubscribers();
    });
    document.getElementById("subscriber-search").addEventListener("input", renderSubscribers);
    document.getElementById("subscriber-status-filter").addEventListener("change", renderSubscribers);
    document.getElementById("add-subscriber-btn").addEventListener("click", () => openSubscriberModal());

    document.getElementById("subscriber-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const idVal = document.getElementById("sub-id").value;
      const payload = {
        name: document.getElementById("sub-name").value.trim(),
        email: document.getElementById("sub-email").value.trim(),
        segment: document.getElementById("sub-segment").value,
        status: document.getElementById("sub-status").value
      };

      if (idVal) {
        const idx = state.subscribers.findIndex((s) => s.id === Number(idVal));
        if (idx !== -1) state.subscribers[idx] = { ...state.subscribers[idx], ...payload };
        showToast("Subscriber updated.", "success");
      } else {
        state.subscribers.unshift({
          id: nextId(state.subscribers),
          ...payload,
          engagement: 82,
          subscribed_date: todayISO()
        });
        addActivity(`Added subscriber ${payload.name}`);
        showToast("Subscriber added!", "success");
      }
      saveCRMState(state);
      closeModal("subscriber-modal");
      renderCurrentView();
    });

    document.getElementById("subscribers-table-body").addEventListener("click", (e) => {
      const editBtn = e.target.closest("[data-edit-sub]");
      const delBtn = e.target.closest("[data-del-sub]");
      if (editBtn) openSubscriberModal(Number(editBtn.dataset.editSub));
      if (delBtn) {
        const id = Number(delBtn.dataset.delSub);
        state.subscribers = state.subscribers.filter((s) => s.id !== id);
        saveCRMState(state);
        showToast("Subscriber removed.");
        renderCurrentView();
      }
    });

    document.getElementById("export-subscribers-btn").addEventListener("click", () => {
      const rows = [
        ["ID", "Name", "Email", "Segment", "Status", "Subscribed Date"],
        ...state.subscribers.map((s) => [s.id, s.name, s.email, s.segment, s.status, s.subscribed_date])
      ];
      downloadCSV("marketauto-subscribers.csv", rows);
      showToast("Subscribers exported to CSV.", "success");
    });

    document.getElementById("import-subscribers-btn").addEventListener("click", () => {
      document.getElementById("import-csv-form").reset();
      openModal("import-csv-modal");
    });

    document.getElementById("csv-file-input").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        document.getElementById("csv-paste-area").value = ev.target.result;
      };
      reader.readAsText(file);
    });

    document.getElementById("import-csv-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const raw = document.getElementById("csv-paste-area").value.trim();
      if (!raw) {
        showToast("Please upload or paste CSV rows.", "error");
        return;
      }
      const lines = raw.split(/\r?\n/).filter((l) => l.trim());
      let added = 0;
      lines.forEach((line, idx) => {
        const parts = line.split(",").map((p) => p.replace(/^"|"$/g, "").trim());
        if (idx === 0 && parts[1] && parts[1].toLowerCase() === "email") return;
        if (parts.length >= 2 && parts[1].includes("@")) {
          state.subscribers.unshift({
            id: nextId(state.subscribers),
            name: parts[0] || "Subscriber",
            email: parts[1],
            segment: parts[2] || "New Leads",
            status: "active",
            engagement: 78,
            subscribed_date: todayISO()
          });
          added += 1;
        }
      });
      saveCRMState(state);
      closeModal("import-csv-modal");
      showToast(`Imported ${added} subscriber(s).`, added > 0 ? "success" : "error");
      renderCurrentView();
    });

    // Workflows Events
    document.getElementById("create-workflow-btn").addEventListener("click", () => openWorkflowModal());
    document.getElementById("workflow-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const idVal = document.getElementById("wf-id").value;
      const actions = document
        .getElementById("wf-actions")
        .value.split(",")
        .map((a) => a.trim())
        .filter(Boolean);
      const payload = {
        name: document.getElementById("wf-name").value.trim(),
        trigger: document.getElementById("wf-trigger").value,
        delay: document.getElementById("wf-delay").value,
        actions: actions.length ? actions : ["Send Automated Email"],
        status: document.getElementById("wf-status").value
      };

      if (idVal) {
        const idx = state.workflows.findIndex((w) => w.id === Number(idVal));
        if (idx !== -1) state.workflows[idx] = { ...state.workflows[idx], ...payload };
        showToast("Workflow updated.", "success");
      } else {
        state.workflows.unshift({
          id: nextId(state.workflows),
          ...payload,
          enrolled: 0,
          completed: 0
        });
        addActivity(`Created workflow "${payload.name}"`);
        showToast("Workflow created!", "success");
      }
      saveCRMState(state);
      closeModal("workflow-modal");
      renderCurrentView();
    });

    document.getElementById("workflows-list").addEventListener("click", (e) => {
      const toggleBtn = e.target.closest("[data-toggle-wf]");
      const runBtn = e.target.closest("[data-run-wf]");
      const editBtn = e.target.closest("[data-edit-wf]");
      const delBtn = e.target.closest("[data-del-wf]");

      if (toggleBtn) {
        const wf = state.workflows.find((w) => w.id === Number(toggleBtn.dataset.toggleWf));
        if (wf) {
          wf.status = wf.status === "active" ? "paused" : "active";
          saveCRMState(state);
          showToast(`Workflow "${wf.name}" is now ${wf.status}.`, "success");
          renderCurrentView();
        }
      }
      if (runBtn) {
        const wf = state.workflows.find((w) => w.id === Number(runBtn.dataset.runWf));
        if (wf) {
          wf.enrolled += 1;
          wf.completed += 1;
          saveCRMState(state);
          addActivity(`Simulated run completed for "${wf.name}"`);
          showToast(`Test run succeeded for "${wf.name}".`, "success");
          renderCurrentView();
        }
      }
      if (editBtn) openWorkflowModal(Number(editBtn.dataset.editWf));
      if (delBtn) {
        const id = Number(delBtn.dataset.delWf);
        state.workflows = state.workflows.filter((w) => w.id !== id);
        saveCRMState(state);
        showToast("Workflow deleted.");
        renderCurrentView();
      }
    });

    // Landing Pages Events
    document.getElementById("create-landing-btn").addEventListener("click", () => openLandingModal());
    document.getElementById("landing-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const idVal = document.getElementById("lp-id").value;
      const payload = {
        title: document.getElementById("lp-title").value.trim(),
        headline: document.getElementById("lp-headline").value.trim(),
        subheadline: document.getElementById("lp-subheadline").value.trim(),
        ctaText: document.getElementById("lp-cta").value.trim(),
        segment: document.getElementById("lp-segment").value
      };

      if (idVal) {
        const idx = state.landingPages.findIndex((l) => l.id === Number(idVal));
        if (idx !== -1) state.landingPages[idx] = { ...state.landingPages[idx], ...payload };
        showToast("Landing page updated.", "success");
      } else {
        state.landingPages.unshift({
          id: nextId(state.landingPages),
          ...payload,
          status: "published",
          views: 1,
          leads: 0
        });
        addActivity(`Published landing page "${payload.title}"`);
        showToast("Landing page created!", "success");
      }
      saveCRMState(state);
      closeModal("landing-modal");
      renderCurrentView();
    });

    document.getElementById("landing-pages-grid").addEventListener("click", (e) => {
      const prevBtn = e.target.closest("[data-preview-lp]");
      const toggleBtn = e.target.closest("[data-toggle-lp]");
      const editBtn = e.target.closest("[data-edit-lp]");
      const delBtn = e.target.closest("[data-del-lp]");

      if (prevBtn) openLandingPreview(Number(prevBtn.dataset.previewLp));
      if (toggleBtn) {
        const lp = state.landingPages.find((l) => l.id === Number(toggleBtn.dataset.toggleLp));
        if (lp) {
          lp.status = lp.status === "published" ? "draft" : "published";
          saveCRMState(state);
          renderCurrentView();
        }
      }
      if (editBtn) openLandingModal(Number(editBtn.dataset.editLp));
      if (delBtn) {
        const id = Number(delBtn.dataset.delLp);
        state.landingPages = state.landingPages.filter((l) => l.id !== id);
        saveCRMState(state);
        showToast("Landing page deleted.");
        renderCurrentView();
      }
    });

    // Reports Events
    document.getElementById("report-status-filter").addEventListener("change", renderReports);
    document.getElementById("export-report-csv-btn").addEventListener("click", () => {
      const list = getFilteredReportCampaigns();
      const rows = [
        ["Campaign", "Type", "Status", "Spend ($)", "Revenue ($)", "Conversions", "Open Rate %", "Click Rate %"],
        ...list.map((c) => [c.name, c.type, c.status, c.budget || 0, c.revenue || 0, c.conversions || 0, c.open_rate, c.click_rate])
      ];
      downloadCSV("marketauto-roi-report.csv", rows);
      showToast("ROI report exported as CSV.", "success");
    });
    document.getElementById("print-report-btn").addEventListener("click", () => {
      window.print();
    });

    // User Management & Auth Events
    document.getElementById("profile-form").addEventListener("submit", (e) => {
      e.preventDefault();
      state.currentUser.name = document.getElementById("profile-name").value.trim();
      state.currentUser.email = document.getElementById("profile-email").value.trim();
      state.currentUser.role = document.getElementById("profile-role").value.trim();
      state.currentUser.company = document.getElementById("profile-company").value.trim();

      const idx = state.users.findIndex((u) => u.id === state.currentUser.id);
      if (idx !== -1) state.users[idx] = { ...state.currentUser };

      saveCRMState(state);
      renderBadgesAndUser();
      renderUserManagement();
      showToast("Profile updated!", "success");
    });

    document.getElementById("open-auth-btn").addEventListener("click", () => openModal("auth-modal"));
    document.getElementById("switch-account-btn").addEventListener("click", () => openModal("auth-modal"));

    document.querySelectorAll("[data-auth-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.dataset.authTab;
        document.querySelectorAll("[data-auth-tab]").forEach((b) => b.classList.toggle("active", b.dataset.authTab === tab));
        document.getElementById("login-form").classList.toggle("hidden", tab !== "login");
        document.getElementById("register-form").classList.toggle("hidden", tab !== "register");
      });
    });

    document.getElementById("login-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("login-email").value.trim().toLowerCase();
      const found = state.users.find((u) => u.email.toLowerCase() === email);
      if (found) {
        state.currentUser = { ...found };
      } else {
        const nameGuess = email.split("@")[0].replace(/[._]/g, " ");
        const created = {
          id: nextId(state.users),
          name: nameGuess.charAt(0).toUpperCase() + nameGuess.slice(1),
          email,
          role: "Marketing Specialist",
          company: "Data Alcott Systems"
        };
        state.users.push(created);
        state.currentUser = created;
      }
      saveCRMState(state);
      closeModal("auth-modal");
      showToast(`Signed in as ${state.currentUser.name}`, "success");
      renderCurrentView();
    });

    document.getElementById("register-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const newUser = {
        id: nextId(state.users),
        name: document.getElementById("reg-name").value.trim(),
        email: document.getElementById("reg-email").value.trim(),
        role: document.getElementById("reg-role").value.trim(),
        company: "Data Alcott Systems"
      };
      state.users.push(newUser);
      state.currentUser = newUser;
      saveCRMState(state);
      closeModal("auth-modal");
      addActivity(`Registered new account: ${newUser.name}`);
      showToast(`Account created! Welcome, ${newUser.name}.`, "success");
      renderCurrentView();
    });

    document.getElementById("team-accounts-list").addEventListener("click", (e) => {
      const sw = e.target.closest("[data-switch-user]");
      if (!sw) return;
      const found = state.users.find((u) => u.id === Number(sw.dataset.switchUser));
      if (found) {
        state.currentUser = { ...found };
        saveCRMState(state);
        showToast(`Switched account to ${found.name}`, "success");
        renderCurrentView();
      }
    });

    document.getElementById("reset-demo-data-btn").addEventListener("click", () => {
      state = resetCRMState();
      applyTheme(state.theme);
      renderNotifications();
      showToast("Demo CRM data restored to defaults.", "info");
      renderCurrentView();
    });

    // Redraw charts on resize
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (["dashboard", "analytics", "reports"].includes(currentView)) {
          renderCurrentView();
        }
      }, 160);
    });
  }

  // ==================== INITIALIZATION ====================
  function init() {
    applyTheme(state.theme || "light");
    renderNotifications();
    bindEvents();

    const hashView = window.location.hash.replace("#", "");
    navigateTo(VIEW_META[hashView] ? hashView : "dashboard");
  }

  document.addEventListener("DOMContentLoaded", init);
})();
