(() => {
  const SITE_DEMO = {"demo_label": "Operations index", "demo_preset_only": false, "demo_types": [{"id": "tasks", "label": "Approvals"}, {"id": "team", "label": "Owners"}, {"id": "operations", "label": "Runbooks"}], "demo_items": [{"name": "Q4 Cloud Reserved Instance Sign-Off", "provider": "Finance Desk · CAPEX Review", "detail": "36-month compute commitment with verified 29% annual infrastructure savings.", "price": "$84,500", "meta": "REQ-401 · Priority High", "badge": "Finance", "types": ["tasks"]}, {"name": "Nordic Logistics MSA Redline Clearance", "provider": "Legal Desk · Commercial Counsel", "detail": "Liability cap and data-processing addendum cleared for final COO countersignature.", "price": "Due Today", "meta": "REQ-402 · Counsel Ready", "badge": "Legal", "types": ["tasks"]}, {"name": "Annual SOC 2 Type II Audit Engagement", "provider": "Procurement Desk · Compliance", "detail": "Vendor renewal packet with fixed fee schedule and Q1 fieldwork calendar.", "price": "$38,000", "meta": "REQ-403 · Renewal", "badge": "Procurement", "types": ["tasks"]}, {"name": "Claire Lindqvist · VP Operations", "provider": "Executive Roster · Zurich / Remote", "detail": "Primary approver for procurement contracts, vendor SLAs, and quarterly budgets.", "price": "Online · 2 open", "meta": "OWN-201 · Tier 1", "badge": "Operations", "types": ["team"]}, {"name": "Marcus Vance · Corporate Controller", "provider": "Executive Roster · New York", "detail": "Handles treasury authorizations, spend variances, and board financial packages.", "price": "Online · 3 open", "meta": "OWN-202 · Tier 1", "badge": "Finance", "types": ["team"]}, {"name": "Priya Nair · Head of People Ops", "provider": "Executive Roster · London", "detail": "Oversees senior offer approvals, equity grants, and regional entity onboarding.", "price": "In Review · 1 open", "meta": "OWN-203 · Tier 1", "badge": "People", "types": ["team"]}, {"name": "Monday Executive Triage Cadence", "provider": "Operating Playbook · Weekly", "detail": "25-minute structured clearance of all pending legal, finance, and hiring sign-offs.", "price": "08:30 CET", "meta": "OPS-301 · Active", "badge": "Cadence", "types": ["operations"]}, {"name": "Board Deck Data Lock Checklist", "provider": "Operating Playbook · Quarterly", "detail": "14-point administrative sign-off sequence 72 hours before quarterly board review.", "price": "14 checks", "meta": "OPS-302 · Active", "badge": "Governance", "types": ["operations"]}, {"name": "Vendor Security & DPA Intake Flow", "provider": "Operating Playbook · Procurement", "detail": "Standardized intake routing new SaaS spend over $10k to Finance and Legal in parallel.", "price": "SLA 24h", "meta": "OPS-303 · Active", "badge": "Workflow", "types": ["operations"]}]};
  const origFetch = window.fetch ? window.fetch.bind(window) : null;
  if (!origFetch) return;

  function buildDemoPayload(urlString) {
    const parsed = new URL(urlString, window.location.origin);
    const validTypes = new Set(SITE_DEMO.demo_types.map((t) => t.id));
    const kind = (parsed.searchParams.get("type") || SITE_DEMO.demo_types[0].id).toLowerCase();
    if (!validTypes.has(kind)) {
      return { status: 400, body: { error: "Choose one of the available demo categories." } };
    }
    const rawQuery = SITE_DEMO.demo_preset_only
      ? ""
      : (parsed.searchParams.get("query") || "").trim().slice(0, 120);
    let items = SITE_DEMO.demo_items.filter((item) => item.types.includes(kind));
    if (rawQuery && !SITE_DEMO.demo_preset_only) {
      const needle = rawQuery.toLowerCase();
      items = [...items].sort((a, b) => {
        const aHit = Object.values(a).join(" ").toLowerCase().includes(needle) ? 0 : 1;
        const bHit = Object.values(b).join(" ").toLowerCase().includes(needle) ? 0 : 1;
        return aHit - bHit;
      });
      items = items.map((item) => ({ ...item, name: `${rawQuery} · ${item.name}` }));
    }
    return {
      status: 200,
      body: {
        demo: true,
        type: kind,
        query: rawQuery,
        label: SITE_DEMO.demo_label,
        results: items.slice(0, 3),
      },
    };
  }

  window.fetch = function staticDemoFetch(input, init) {
    const urlStr = typeof input === "string" ? input : (input && input.url) || "";
    if (/(^|\/)(api\/demo|api\/search)(\?|$)/.test(urlStr)) {
      const res = buildDemoPayload(urlStr);
      return Promise.resolve(
        new Response(JSON.stringify(res.body), {
          status: res.status,
          headers: { "Content-Type": "application/json" },
        })
      );
    }
    return origFetch(input, init);
  };
})();
