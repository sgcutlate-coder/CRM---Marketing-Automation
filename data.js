/**
 * MarketAuto CRM - Data Store & LocalStorage Persistence (WD-CRM-005)
 * Stores campaigns, subscribers, email templates, automation workflows,
 * landing pages, and simulated user accounts using JavaScript objects/arrays.
 */

const STORAGE_KEY = "marketauto_crm_v1";

function createDefaultState() {
  return {
    theme: "light",
    currentUser: {
      id: 1,
      name: "Alex Rivera",
      email: "alex@dataalcott.com",
      role: "Marketing Lead",
      company: "Data Alcott Systems"
    },
    users: [
      {
        id: 1,
        name: "Alex Rivera",
        email: "alex@dataalcott.com",
        role: "Marketing Lead",
        company: "Data Alcott Systems"
      },
      {
        id: 2,
        name: "Priya Sharma",
        email: "priya@dataalcott.com",
        role: "CRM Strategist",
        company: "Data Alcott Systems"
      }
    ],
    campaigns: [
      {
        id: 1,
        name: "Summer Sale 2026",
        type: "Email Campaign",
        status: "in-progress",
        audience: "All Subscribers",
        sent_date: "2026-06-20",
        created_at: "2026-06-15",
        templateId: 1,
        sentCount: 2450,
        open_rate: 45.2,
        click_rate: 12.8,
        bounce_rate: 1.4,
        conversions: 118,
        budget: 450,
        revenue: 3420,
        abTest: {
          enabled: true,
          subjectA: "Summer Sale: 30% Off Everything!",
          subjectB: "Unlock Your VIP Summer Savings Today",
          openA: 41.0,
          openB: 49.4,
          winner: "Variant B"
        }
      },
      {
        id: 2,
        name: "Product Launch: AI CRM 2.0",
        type: "Product Launch",
        status: "scheduled",
        audience: "Engaged Subscribers",
        sent_date: "2026-06-25",
        created_at: "2026-06-18",
        templateId: 2,
        sentCount: 0,
        open_rate: 0,
        click_rate: 0,
        bounce_rate: 0,
        conversions: 0,
        budget: 600,
        revenue: 0,
        abTest: {
          enabled: true,
          subjectA: "Meet AI CRM 2.0 — Built for Speed",
          subjectB: "Early Access: AI CRM 2.0 Is Live",
          openA: 0,
          openB: 0,
          winner: "Pending"
        }
      },
      {
        id: 3,
        name: "Q2 VIP Loyalty Rewards",
        type: "Promotional",
        status: "completed",
        audience: "VIP Customers",
        sent_date: "2026-05-12",
        created_at: "2026-05-05",
        templateId: 1,
        sentCount: 1120,
        open_rate: 58.6,
        click_rate: 21.4,
        bounce_rate: 0.8,
        conversions: 164,
        budget: 320,
        revenue: 4890,
        abTest: {
          enabled: true,
          subjectA: "Your Q2 VIP Gift Inside",
          subjectB: "Claim 2x Loyalty Points This Week",
          openA: 55.1,
          openB: 62.0,
          winner: "Variant B"
        }
      },
      {
        id: 4,
        name: "Monthly Growth Digest #14",
        type: "Newsletter",
        status: "completed",
        audience: "All Subscribers",
        sent_date: "2026-05-28",
        created_at: "2026-05-22",
        templateId: 3,
        sentCount: 3180,
        open_rate: 39.5,
        click_rate: 9.7,
        bounce_rate: 1.9,
        conversions: 72,
        budget: 210,
        revenue: 1580,
        abTest: { enabled: false }
      },
      {
        id: 5,
        name: "Abandoned Cart Win-Back",
        type: "Drip Sequence",
        status: "draft",
        audience: "Cart Abandoners",
        sent_date: "2026-07-02",
        created_at: "2026-06-19",
        templateId: 4,
        sentCount: 0,
        open_rate: 0,
        click_rate: 0,
        bounce_rate: 0,
        conversions: 0,
        budget: 180,
        revenue: 0,
        abTest: { enabled: false }
      },
      {
        id: 6,
        name: "Spring Clearance Flash",
        type: "Promotional",
        status: "cancelled",
        audience: "New Leads",
        sent_date: "2026-04-14",
        created_at: "2026-04-10",
        templateId: 1,
        sentCount: 0,
        open_rate: 0,
        click_rate: 0,
        bounce_rate: 0,
        conversions: 0,
        budget: 150,
        revenue: 0,
        abTest: { enabled: false }
      }
    ],
    subscribers: [
      { id: 1, name: "John Smith", email: "john@email.com", segment: "Engaged Subscribers", status: "active", engagement: 92, subscribed_date: "2026-01-15" },
      { id: 2, name: "Sarah Johnson", email: "sarah@email.com", segment: "VIP Customers", status: "active", engagement: 96, subscribed_date: "2026-02-20" },
      { id: 3, name: "Aarav Patel", email: "aarav.patel@techcorp.in", segment: "New Leads", status: "active", engagement: 74, subscribed_date: "2026-03-11" },
      { id: 4, name: "Elena Gomez", email: "elena@studio9.co", segment: "VIP Customers", status: "active", engagement: 89, subscribed_date: "2026-03-27" },
      { id: 5, name: "Marcus Chen", email: "m.chen@retailhub.com", segment: "Cart Abandoners", status: "active", engagement: 61, subscribed_date: "2026-04-08" },
      { id: 6, name: "Neha Verma", email: "neha.v@cloudpeak.io", segment: "Engaged Subscribers", status: "active", engagement: 85, subscribed_date: "2026-04-22" },
      { id: 7, name: "Liam O'Connor", email: "liam@northstar.org", segment: "New Leads", status: "unsubscribed", engagement: 18, subscribed_date: "2026-05-03" },
      { id: 8, name: "Sophia Kim", email: "sophia@invalid-mail.test", segment: "Cart Abandoners", status: "bounced", engagement: 0, subscribed_date: "2026-05-19" }
    ],
    templates: [
      {
        id: 1,
        name: "Red Promo Spotlight",
        category: "Promotional",
        subject: "Big Savings Inside — Up to 30% Off!",
        previewText: "Limited-time offer exclusively for our subscribers.",
        content: `<div style="font-family:Inter,sans-serif;max-width:560px;margin:auto;border:1px solid #ece2e2;border-radius:12px;overflow:hidden;">
  <div style="background:#dc2626;color:#ffffff;padding:24px;text-align:center;">
    <h1 style="margin:0;font-size:22px;">Summer Sale 2026 Is Here</h1>
  </div>
  <div style="padding:24px;color:#18181b;line-height:1.6;">
    <p>Hi {{name}},</p>
    <p>Take <strong>30% off</strong> all automation plans through Friday. Upgrade your marketing stack and turn leads into loyal customers.</p>
    <p style="text-align:center;margin:24px 0;">
      <a href="#claim" style="background:#dc2626;color:#ffffff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:700;display:inline-block;">Claim 30% Discount</a>
    </p>
    <p style="font-size:12px;color:#64748b;">MarketAuto CRM · Unsubscribe anytime</p>
  </div>
</div>`
      },
      {
        id: 2,
        name: "Welcome Onboarding Series",
        category: "Welcome",
        subject: "Welcome to MarketAuto CRM, {{name}}!",
        previewText: "3 quick steps to launch your first automated campaign.",
        content: `<div style="font-family:Inter,sans-serif;max-width:560px;margin:auto;padding:24px;border:1px solid #ece2e2;border-radius:12px;">
  <h2 style="color:#dc2626;margin-top:0;">Welcome Aboard!</h2>
  <p>Thanks for joining MarketAuto CRM. Here is how to get started in under 5 minutes:</p>
  <ul>
    <li>Import or segment your subscriber list</li>
    <li>Pick a conversion-ready email template</li>
    <li>Activate a welcome automation workflow</li>
  </ul>
  <a href="#start" style="background:#dc2626;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:600;display:inline-block;margin-top:12px;">Open Dashboard</a>
</div>`
      },
      {
        id: 3,
        name: "Monthly Growth Digest",
        category: "Newsletter",
        subject: "Your Monthly Marketing Insights & Benchmarks",
        previewText: "Top performing subject lines and conversion tips.",
        content: `<div style="font-family:Inter,sans-serif;max-width:560px;margin:auto;padding:24px;border:1px solid #ece2e2;border-radius:12px;">
  <span style="background:#fee2e2;color:#dc2626;padding:4px 10px;border-radius:99px;font-size:12px;font-weight:700;">MONTHLY DIGEST</span>
  <h2 style="margin:12px 0;">3 Ways to Boost Email Open Rates</h2>
  <p>Segmented campaigns achieved 2.1x higher click rates this month compared to unsegmented blasts.</p>
  <hr style="border:none;border-top:1px solid #ece2e2;margin:18px 0;" />
  <p style="font-size:13px;color:#64748b;">Read the full benchmark report inside your CRM.</p>
</div>`
      },
      {
        id: 4,
        name: "Cart Recovery Reminder",
        category: "Cart Recovery",
        subject: "You left something behind in your cart",
        previewText: "Complete checkout today with free priority onboarding.",
        content: `<div style="font-family:Inter,sans-serif;max-width:560px;margin:auto;padding:24px;border:1px solid #ece2e2;border-radius:12px;">
  <h2 style="color:#dc2626;margin-top:0;">Still Thinking It Over?</h2>
  <p>Your selected plan is reserved for the next 24 hours. Finish your checkout now to lock in your bonus credits.</p>
  <a href="#checkout" style="background:#dc2626;color:#fff;padding:11px 22px;border-radius:8px;text-decoration:none;font-weight:700;display:inline-block;">Resume Checkout</a>
</div>`
      }
    ],
    workflows: [
      {
        id: 1,
        name: "New Subscriber Welcome Journey",
        trigger: "New Subscriber Signup",
        delay: "Immediately",
        actions: ["Send Welcome Email", "Wait 2 Days", "Assign Tag: Onboarding", "Send Case Study"],
        status: "active",
        enrolled: 412,
        completed: 348
      },
      {
        id: 2,
        name: "Abandoned Cart Recovery",
        trigger: "Cart Abandoned (2 hrs)",
        delay: "1 Hour",
        actions: ["Send Reminder Email", "Wait 24 Hours", "Check Purchase", "Send 10% Coupon"],
        status: "active",
        enrolled: 186,
        completed: 94
      },
      {
        id: 3,
        name: "Lead Nurture & Scoring",
        trigger: "Landing Page Form Submit",
        delay: "24 Hours",
        actions: ["Send Growth Playbook", "Wait 3 Days", "Invite to Live Demo"],
        status: "paused",
        enrolled: 129,
        completed: 71
      }
    ],
    landingPages: [
      {
        id: 1,
        title: "2026 Marketing Automation Playbook",
        headline: "Automate Your Growth & Double Email ROI",
        subheadline: "Download our proven 14-day CRM drip templates and segmentation checklist for free.",
        ctaText: "Send Me the Playbook",
        segment: "New Leads",
        status: "published",
        views: 1840,
        leads: 312
      },
      {
        id: 2,
        title: "VIP Early Access Waitlist",
        headline: "Get Early Access to AI Campaign Copilot",
        subheadline: "Join 500+ growth teams testing automated subject-line optimization.",
        ctaText: "Join VIP Waitlist",
        segment: "VIP Customers",
        status: "published",
        views: 920,
        leads: 194
      }
    ],
    notifications: [
      { id: 1, text: "Summer Sale 2026 reached 45.2% open rate", time: "12 mins ago" },
      { id: 2, text: "New subscriber Sarah Johnson joined VIP Customers", time: "1 hour ago" },
      { id: 3, text: "Welcome Journey workflow completed 18 runs today", time: "3 hours ago" }
    ]
  };
}

function loadCRMState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const defaults = createDefaultState();
    return {
      ...defaults,
      ...parsed,
      currentUser: parsed.currentUser || defaults.currentUser
    };
  } catch (err) {
    console.warn("Failed to parse saved CRM state, using defaults:", err);
    return createDefaultState();
  }
}

function saveCRMState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn("Unable to persist CRM state to localStorage:", err);
  }
}

function resetCRMState() {
  const fresh = createDefaultState();
  saveCRMState(fresh);
  return fresh;
}
