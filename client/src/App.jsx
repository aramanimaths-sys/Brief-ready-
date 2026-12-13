import { useState, useEffect } from "react";
import {
  LayoutDashboard, FileText, Clock3, Settings, Bell,
  Sparkles, ArrowUpRight, Plus, Search, ChevronDown,
  ShieldCheck, Zap, CircleHelp, AlertTriangle,
  CheckCircle2, ArrowRight, Menu, X, RotateCcw,
  Wallet, Trash2
} from "lucide-react";
import { analyzeRequest, analyzeScopeChange } from "./services/analyzer";
import "./App.css";
import "./Round2Additions.css";

const sampleRequest =
  "I need a modern e-commerce website with user login, payment integration and mobile-friendly design. The project should be completed ASAP.";
function PaymentTracker() {
  const [payments, setPayments] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("briefready_payments") || "[]"
      );
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState({
    project: "",
    client: "",
    total: "",
    clientPaid: "",
    developer: "",
    developerTotal: "",
    developerPaid: "",
    milestone: "",
    dueDate: ""
  });

  useEffect(() => {
    localStorage.setItem(
      "briefready_payments",
      JSON.stringify(payments)
    );
  }, [payments]);

  const updateForm = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const addPayment = (e) => {
    e.preventDefault();

    const total = Number(form.total);
    const clientPaid = Number(form.clientPaid || 0);
    const developerTotal = Number(form.developerTotal || 0);
    const developerPaid = Number(form.developerPaid || 0);

    if (!form.project.trim() || !form.client.trim() || total <= 0) {
      alert("Enter project, client and a valid project amount.");
      return;
    }

    if (
      clientPaid < 0 ||
      clientPaid > total ||
      developerPaid < 0 ||
      developerTotal < 0 ||
      developerPaid > developerTotal
    ) {
      alert("Please check the payment amounts.");
      return;
    }

    const newPayment = {
      id: Date.now(),
      ...form,
      total,
      clientPaid,
      developerTotal,
      developerPaid,
      createdAt: new Date().toISOString()
    };

    setPayments(previous => [newPayment, ...previous]);

    setForm({
      project: "",
      client: "",
      total: "",
      clientPaid: "",
      developer: "",
      developerTotal: "",
      developerPaid: "",
      milestone: "",
      dueDate: ""
    });
  };

  const totalValue = payments.reduce(
    (sum, p) => sum + p.total, 0
  );

  const received = payments.reduce(
    (sum, p) => sum + p.clientPaid, 0
  );

  const pending = totalValue - received;

  const developerPaid = payments.reduce(
    (sum, p) => sum + p.developerPaid, 0
  );

  const developerPending = payments.reduce(
    (sum, p) => sum + p.developerTotal - p.developerPaid, 0
  );

  const formatMoney = (amount) =>
    "₹" + amount.toLocaleString("en-IN");

  const getStatus = (p) => {
    if (p.clientPaid >= p.total) return "Paid";
    if (p.clientPaid > 0) return "Partially Paid";
    return "Pending";
  };

  const isOverdue = (p) =>
    p.dueDate &&
    new Date(p.dueDate + "T23:59:59") < new Date() &&
    p.clientPaid < p.total;

  const deletePayment = (id) => {
    if (window.confirm("Delete this payment record?")) {
      setPayments(previous =>
        previous.filter(p => p.id !== id)
      );
    }
  };

  return (
    <section className="br-payment-page">

      <div className="br-payment-heading">
        <div>
          <div className="br-eyebrow">
            <Wallet size={15} /> FINANCIAL WORKSPACE
          </div>
          <h1>Payment Tracker</h1>
          <p>
            Track client payments, developer payments
            and project milestones in one place.
          </p>
        </div>
      </div>

      <div className="br-payment-stats">

        <div className="br-payment-stat">
          <span>Total Project Value</span>
          <strong>{formatMoney(totalValue)}</strong>
        </div>

        <div className="br-payment-stat">
          <span>Client Payments Received</span>
          <strong className="payment-green">
            {formatMoney(received)}
          </strong>
        </div>

        <div className="br-payment-stat">
          <span>Client Payments Pending</span>
          <strong className="payment-orange">
            {formatMoney(pending)}
          </strong>
        </div>

        <div className="br-payment-stat">
          <span>Developer Payments Remaining</span>
          <strong>{formatMoney(developerPending)}</strong>
        </div>

      </div>

      <div className="br-payment-form-card">
        <h2><Plus size={20} /> Add Project Payment</h2>

        <form onSubmit={addPayment}>
          <div className="br-payment-form-grid">

            <label>
              Project Name *
              <input
                name="project"
                value={form.project}
                onChange={updateForm}
                placeholder="E-commerce website"
                required
              />
            </label>

            <label>
              Client Name *
              <input
                name="client"
                value={form.client}
                onChange={updateForm}
                placeholder="Client name"
                required
              />
            </label>

            <label>
              Total Project Amount (₹) *
              <input
                type="number"
                min="1"
                name="total"
                value={form.total}
                onChange={updateForm}
                placeholder="20000"
                required
              />
            </label>

            <label>
              Client Amount Received (₹)
              <input
                type="number"
                min="0"
                name="clientPaid"
                value={form.clientPaid}
                onChange={updateForm}
                placeholder="5000"
              />
            </label>

            <label>
              Developer Name
              <input
                name="developer"
                value={form.developer}
                onChange={updateForm}
                placeholder="Developer name"
              />
            </label>

            <label>
              Developer Agreed Amount (₹)
              <input
                type="number"
                min="0"
                name="developerTotal"
                value={form.developerTotal}
                onChange={updateForm}
                placeholder="10000"
              />
            </label>

            <label>
              Developer Amount Paid (₹)
              <input
                type="number"
                min="0"
                name="developerPaid"
                value={form.developerPaid}
                onChange={updateForm}
                placeholder="3000"
              />
            </label>

            <label>
              Current Milestone
              <input
                name="milestone"
                value={form.milestone}
                onChange={updateForm}
                placeholder="UI design completed"
              />
            </label>

            <label>
              Client Payment Due Date
              <input
                type="date"
                name="dueDate"
                value={form.dueDate}
                onChange={updateForm}
              />
            </label>

          </div>

          <button className="br-payment-submit" type="submit">
            <Plus size={17} /> Add Payment Record
          </button>
        </form>
      </div>

      <div className="br-payment-list">
        <h2>Project Payment Records</h2>

        {payments.length === 0 ? (
          <div className="br-payment-empty">
            <Wallet size={35} />
            <h3>No payment records yet</h3>
            <p>Add your first project to start tracking payments.</p>
          </div>
        ) : (
          payments.map(p => (
            <div className="br-payment-record" key={p.id}>

              <div className="br-payment-record-top">
                <div>
                  <h3>{p.project}</h3>
                  <p>Client: {p.client}</p>
                  {p.developer && (
                    <p>Developer: {p.developer}</p>
                  )}
                </div>

                <span className={
                  "br-payment-status " +
                  (isOverdue(p) ? "overdue" : getStatus(p).toLowerCase().replace(" ", "-"))
                }>
                  {isOverdue(p) ? "Overdue" : getStatus(p)}
                </span>
              </div>

              <div className="br-payment-details">
                <div>
                  <small>Project Value</small>
                  <strong>{formatMoney(p.total)}</strong>
                </div>
                <div>
                  <small>Client Received</small>
                  <strong>{formatMoney(p.clientPaid)}</strong>
                </div>
                <div>
                  <small>Client Pending</small>
                  <strong>{formatMoney(p.total - p.clientPaid)}</strong>
                </div>
                <div>
                  <small>Developer Remaining</small>
                  <strong>
                    {formatMoney(p.developerTotal - p.developerPaid)}
                  </strong>
                </div>
              </div>

              {p.milestone && (
                <p className="br-payment-milestone">
                  <CheckCircle2 size={15} />
                  Milestone: {p.milestone}
                </p>
              )}

              {p.dueDate && (
                <p className="br-payment-date">
                  Due date: {p.dueDate}
                </p>
              )}

              <button
                className="br-payment-delete"
                onClick={() => deletePayment(p.id)}
              >
                <Trash2 size={15} /> Delete record
              </button>

            </div>
          ))
        )}
      </div>

    </section>
  );
}

const BRIEF_SECTION_LABELS = {
  projectOverview: "Project overview",
  scope: "Project scope",
  deliverables: "Deliverables",
  assumptions: "Assumptions",
  outOfScope: "Out-of-scope items",
  timeline: "Project timeline",
  acceptanceCriteria: "Acceptance criteria"
};

function buildBriefText(sections) {
  return `BRIEFREADY — PROFESSIONAL PROJECT BRIEF

${Object.entries(BRIEF_SECTION_LABELS)
  .map(([key, label]) => `
${label.toUpperCase()}
--------------------------------
${sections[key] || "To be confirmed."}
`)
  .join("\n")}

IMPORTANT NOTE
--------------------------------
This is a preliminary project brief.
Review all sections and obtain client approval
before treating the document as an agreed scope.

Generated by BriefReady.
`;
}
const navItems = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "My Briefs", icon: FileText },
  { name: "Recent Activity", icon: Clock3 },
  { name: "Payment Tracker", icon: Wallet }
];

function App() {
  const [request, setRequest] = useState("");
  const [result, setResult] = useState(null);
  const [originalScope, setOriginalScope] = useState(
  "E-commerce website with login, product catalogue and online payments."
);

const [newClientRequest, setNewClientRequest] = useState(
  "Also add live chat, delivery tracking and loyalty points."
);

const [scopeResult, setScopeResult] = useState(null);
const [scopeError, setScopeError] = useState("");
const handleScopeCheck = () => {
  try {
    const comparison = analyzeScopeChange(
      originalScope,
      newClientRequest
    );

    setScopeResult(comparison);
    setScopeError("");
  } catch (err) {
    setScopeError(err.message || "Unable to compare project scope.");
    setScopeResult(null);
  }
};
    const [clarificationAnswers, setClarificationAnswers] = useState({});
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [generatedBrief, setGeneratedBrief] = useState("");

  const [briefSections, setBriefSections] = useState(null);

const [savedBriefs, setSavedBriefs] = useState(() => {
  try {
    return JSON.parse(
      localStorage.getItem("briefready_saved_briefs") || "[]"
    );
  } catch {
    return [];
  }
});

// Analyze client request
const handleAnalyze = () => {
  try {
    const analysis = analyzeRequest(request, clarificationAnswers);

    setResult(analysis);
    setGeneratedBrief("");
    setBriefSections(null);
    setError("");
  } catch (err) {
    setError(err.message || "Unable to analyze the request.");
  }
};

// Reset analysis
const resetAnalysis = () => {
  setResult(null);
  setGeneratedBrief("");
  setBriefSections(null);
  setClarificationAnswers({});
  setError("");
  setRequest("");
};

// Download project brief
const handleDownloadBrief = () => {
  if (!generatedBrief) {
    alert("Generate a project brief first.");
    return;
  }

  const blob = new Blob(
    [generatedBrief],
    { type: "text/plain;charset=utf-8" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "BriefReady-Project-Brief.txt";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
};
const [selectedBrief, setSelectedBrief] = useState(null);
useEffect(() => {
  localStorage.setItem(
    "briefready_saved_briefs",
    JSON.stringify(savedBriefs)
  );
}, [savedBriefs]);
const handleSaveBrief = () => {
  if (!result || !generatedBrief) {
    alert("Generate a project brief before saving.");
    return;
  }

  const newBrief = {
    id: Date.now(),
    title: request.trim().slice(0, 55),
    originalRequest: request,
    content: generatedBrief,
    clarityScore: result.clarityScore ?? 0,
    createdAt: new Date().toLocaleString()
  };

  setSavedBriefs(previous => [newBrief, ...previous]);
  setSelectedBrief(newBrief);
  setActivePage("My Briefs");

  alert("Project brief saved successfully!");
};

  const handleSaveAnswer = (field) => {
    const answer = (clarificationAnswers[field] || "").trim();
    if (!answer) {
      setError(`Please enter an answer for ${field}.`);
      return;
    }

    const updatedAnswers = { ...clarificationAnswers, [field]: answer };
    try {
      const updatedAnalysis = analyzeRequest(request, updatedAnswers);
      setClarificationAnswers(updatedAnswers);
      setResult(updatedAnalysis);
      setGeneratedBrief("");
      setError("");
    } catch (err) {
      setError(err.message || "Unable to save this clarification.");
    }
  };

  const handleDeleteBrief = (id) => {
    if (!window.confirm("Delete this saved project brief?")) return;
    setSavedBriefs(previous => previous.filter(brief => brief.id !== id));
    if (selectedBrief?.id === id) setSelectedBrief(null);
  };

  const handleOpenBrief = (brief) => {
    setSelectedBrief(brief);
  };

 const handleGenerateBrief = () => {
  if (!result) {
    setError("Analyze a client request before generating a brief.");
    return;
  }

  const confirmed = (result.confirmed || [])
    .map(item =>
      `- ${item.category || item.field}: ${item.evidence || item.value}`
    )
    .join("\n");

  const unclear = (result.unclear || [])
    .map(item =>
      `- ${item.term || item.field}: ${item.evidence} — ${item.question}`
    )
    .join("\n");

  const missing = (result.missing || [])
    .map(item =>
      `- ${item.field}: ${item.impact}`
    )
    .join("\n");

  const risks = (result.risks || [])
    .map(item =>
      `- ${item.title}: ${item.description}`
    )
    .join("\n");

  const questions = (result.questions || [])
    .map((question, index) =>
      `${index + 1}. ${question}`
    )
    .join("\n");

  const sections = {
    projectOverview:
      `Original client request:\n${result.original}\n\n` +
      `Clarity score: ${result.clarityScore ?? 0}%\n` +
      `Clarity level: ${result.clarityLevel || "Not calculated"}`,

    scope:
      confirmed ||
      "No specific requirements have been confirmed yet. Review the original request with the client.",

    deliverables:
      "Suggested deliverables — review and confirm:\n" +
      "- Completed project based on the approved scope.\n" +
      "- Agreed source code and project files.\n" +
      "- Testing and delivery documentation.\n" +
      "- Additional deliverables agreed with the client.",

    assumptions:
      "MISSING INFORMATION:\n" +
      (missing || "No missing details detected.") +
      "\n\nUNCLEAR REQUIREMENTS:\n" +
      (unclear || "No unclear terms detected.") +
      "\n\nPROJECT RISKS:\n" +
      (risks || "No risks identified.") +
      "\n\nQUESTIONS FOR THE CLIENT:\n" +
      (questions || "No additional questions identified."),

    outOfScope:
      "Not specified in the original request.\n" +
      "Confirm which features, services and additional work are excluded from the agreed project.",

    timeline:
      "Project start date: To be confirmed.\n" +
      "Development milestones: To be agreed.\n" +
      "Final delivery date: To be confirmed with the client.",

    acceptanceCriteria:
      "Acceptance criteria require client confirmation.\n" +
      "- All agreed features work as expected.\n" +
      "- Approved requirements are satisfied.\n" +
      "- Testing and approval conditions are documented.\n" +
      "- Final delivery is approved by the client."
  };

  setBriefSections(sections);
  setGeneratedBrief(buildBriefText(sections));
  setError("");
};

const handleBriefSectionChange = (key, value) => {
  const updatedSections = {
    ...briefSections,
    [key]: value
  };

  setBriefSections(updatedSections);
  setGeneratedBrief(buildBriefText(updatedSections));
};

const handleCopyBrief = async () => {
  try {
    await navigator.clipboard.writeText(generatedBrief);
    alert("Project brief copied successfully!");
  } catch {
    alert("Copy failed. Please select and copy the brief manually.");
  }
};

const handleDownloadPDF = (content, filename = "BriefReady-Project-Brief") => {
  if (!content) {
    alert("Generate a project brief first.");
    return;
  }

  const printWindow = window.open("", "_blank");

  if (!printWindow) {
    alert("Please allow pop-ups to export the PDF.");
    return;
  }

  const safeContent = content.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${filename}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            color: #222;
            padding: 36px;
            line-height: 1.6;
          }

          h1 {
            color: #28243b;
            border-bottom: 2px solid #7664d8;
            padding-bottom: 12px;
          }

          pre {
            white-space: pre-wrap;
            overflow-wrap: anywhere;
            font-family: Arial, sans-serif;
            font-size: 12px;
          }

          @media print {
            body {
              padding: 15px;
            }
          }
        </style>
      </head>
      <body>
        <h1>BriefReady — Project Brief</h1>
        <pre>${safeContent}</pre>
        <script>
          window.onload = function() {
            window.print();
          };
        <\/script>
      </body>
    </html>
  `);

  printWindow.document.close();
};

  return (
    <div className="br-app">
      {sidebarOpen && (
        <div className="br-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`br-sidebar ${sidebarOpen ? "br-sidebar-open" : ""}`}>
        <div className="br-brand">
          <div className="br-brand-icon"><FileText size={22} /></div>
          <span>BriefReady<span className="br-brand-dot">.</span></span>
          <button className="br-close-sidebar" onClick={() => setSidebarOpen(false)}>
            <X size={19} />
          </button>
        </div>

        <div className="br-workspace">
          <div className="br-workspace-avatar">B</div>
          <div>
            <strong>My Workspace</strong>
            <small>Personal workspace</small>
          </div>
          <ChevronDown size={15} />
        </div>

        <div className="br-nav-label">WORKSPACE</div>

        <nav className="br-nav">
          {navItems.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`br-nav-item ${activePage === name ? "selected" : ""}`}
              onClick={() => {
                setActivePage(name);
                setSidebarOpen(false);
              }}
            >
              <Icon size={19} />
              <span>{name}</span>
              {name === "My Briefs" && <span className="br-nav-count">{savedBriefs.length}</span>}
            </button>
          ))}
        </nav>

        <div className="br-sidebar-bottom">
          <div className="br-help-card">
            <div className="br-help-icon"><CircleHelp size={18} /></div>
            <strong>Need a hand?</strong>
            <p>Make your project requests clearer with BriefReady.</p>
          </div>

          <button className="br-nav-item">
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="br-profile">
            <div className="br-profile-avatar">BR</div>
            <div>
              <strong>BriefReady User</strong>
              <small>Free plan</small>
            </div>
            <ChevronDown size={15} />
          </div>
        </div>
      </aside>

      <main className="br-main">
        <header className="br-topbar">
          <div className="br-top-left">
            <button className="br-menu-button" onClick={() => setSidebarOpen(true)}>
              <Menu size={21} />
            </button>
            <div className="br-breadcrumb">
              Workspace <span>/</span> {activePage}
            </div>
          </div>
          <div className="br-top-actions">
            <span className="br-plan-label"><Zap size={14} /> REQUEST ANALYSIS</span>
            <button className="br-icon-button" aria-label="Notifications">
              <Bell size={19} />
              <span className="br-notification-dot" />
            </button>
            <div className="br-top-avatar">BR</div>
          </div>
        </header>

        {activePage === "Overview" ? (
          <>
            <section className="br-welcome">
              <div>
                <div className="br-eyebrow">
                  <Sparkles size={14} /> PROJECT INTELLIGENCE WORKSPACE
                </div>
                <h1>Good work starts with <span>clarity.</span></h1>
                <p>Turn unclear client requests into structured, actionable project briefs.</p>
              </div>
              <div className="br-welcome-decoration"><Sparkles size={42} /></div>
            </section>

<section className="br-workflow">
  <div className="br-workflow-step">
    <span>01</span>
    <div>
      <strong>Paste request</strong>
      <small>Enter client requirements</small>
    </div>
  </div>

  <div className="br-workflow-arrow">→</div>

  <div className="br-workflow-step">
    <span>02</span>
    <div>
      <strong>Analyze gaps</strong>
      <small>Identify missing details</small>
    </div>
  </div>

  <div className="br-workflow-arrow">→</div>

  <div className="br-workflow-step">
    <span>03</span>
    <div>
      <strong>Generate brief</strong>
      <small>Create project document</small>
    </div>
  </div>
</section>

            <section className="br-analyzer">
              <div className="br-section-heading">
                <div className="br-section-icon"><Sparkles size={20} /></div><div>
                  <h2>Start with a client request</h2>
                  <p>Paste the original message. We'll help uncover what is clear and what is missing.</p>
                </div>
              </div>

              <div className="br-input-label">
                CLIENT PROJECT DESCRIPTION
                <span>REQUIRED</span>
              </div>

              <textarea
                className="br-textarea"
                value={request}
                onChange={(e) => {
                  setRequest(e.target.value);
                  setError("");
                }}
                placeholder="Example: I need a website for my business with online payments, customer accounts and an admin dashboard..."
              />

              <div className="br-analyzer-bottom">
                <span>{request.length} characters</span>
                <div className="br-analyzer-actions">
                  <button className="br-sample-button" onClick={() => setRequest(sampleRequest)}>
                    Try sample request
                  </button>
                  <button className="br-analyze-button" onClick={handleAnalyze}>
                    <Sparkles size={16} /> Analyze request <ArrowRight size={16} />
                  </button>
                </div>
              </div>

              {error && <div className="br-error"><AlertTriangle size={17} />{error}</div>}
            </section>

<section className="br-result-panel br-scope-checker">
  <div className="br-section-heading">
    <div className="br-section-icon">
      <ShieldCheck size={20} />
    </div>
    <div>
      <h2>Scope-change checker</h2>
      <p>
        Compare the original agreed scope with a new client request
        to identify features that may need additional discussion.
      </p>
    </div>
  </div>

  <label className="br-scope-label">
    ORIGINAL AGREED PROJECT SCOPE
    <textarea
      className="br-textarea"
      value={originalScope}
      onChange={(e) => setOriginalScope(e.target.value)}
      placeholder="Describe the original agreed features..."
    />
  </label>

  <label className="br-scope-label">
    NEW CLIENT REQUEST
    <textarea
      className="br-textarea"
      value={newClientRequest}
      onChange={(e) => setNewClientRequest(e.target.value)}
      placeholder="Enter the new features requested by the client..."
    />
  </label>

  <button
    className="br-analyze-button"
    onClick={handleScopeCheck}
  >
    <Search size={16} /> Compare project scope
    <ArrowRight size={16} />
  </button>

  {scopeError && (
    <div className="br-error">
      <AlertTriangle size={17} />
      {scopeError}
    </div>
  )}

  {scopeResult && (
    <div className="br-scope-results">
      <h3>Scope comparison results</h3>

      <p>
        Original features detected:{" "}
        <strong>{scopeResult.summary.originalFeatures}</strong>
      </p>

      <p>
        Features detected in new request:{" "}
        <strong>{scopeResult.summary.newRequestFeatures}</strong>
      </p>

      <h3>Possible additions requiring review</h3>

      {scopeResult.possibleAdditions.length > 0 ? (
        scopeResult.possibleAdditions.map((item) => (
          <div className="br-risk-row" key={item.feature}>
            <div className="br-risk-icon">
              <AlertTriangle size={17} />
            </div>
            <div className="br-risk-content">
              <strong>{item.feature}</strong>
              <p>{item.reason}</p>
              <small>{item.status}</small>
            </div>
          </div>
        ))
      ) : (
        <p>No additional feature keywords were detected.</p>
      )}

      <p className="br-score-note">{scopeResult.note}</p>
    </div>
  )}
</section>


            {result && (
              <section className="br-results">
                <div className="br-results-header">
                  <div>
                    <div className="br-eyebrow"><Sparkles size={14} /> ANALYSIS COMPLETE</div>
                    <h2>Your project clarity report</h2>
                    <p>Preliminary findings based on the client's original message.</p>
                  </div>
                  <button className="br-reset-button" onClick={resetAnalysis}>
                    <RotateCcw size={15} /> New analysis
                  </button>
                </div>

                <div className="br-result-stats">
                  <div><CheckCircle2 /><small>CONFIRMED</small><strong>{result.summary?.confirmed ?? result.confirmed?.length ?? 0}</strong></div>
                  <div><CircleHelp /><small>UNCLEAR</small><strong>{result.summary?.unclear ?? result.unclear?.length ?? 0}</strong></div>
                  <div><AlertTriangle /><small>MISSING</small><strong>{result.summary?.missing ?? result.missing?.length ?? 0}</strong></div>
                </div>

                <div className="br-clarity-card">
  <div className="br-clarity-heading">
    <div>
      <span className="br-panel-label">PROJECT HEALTH</span>
      <h3>Project clarity score</h3>
      <p>Based on confirmed, unclear and missing information.</p>
    </div>
    <div className="br-score-circle">
      <strong>{result.clarityScore ?? 0}%</strong>
    </div>
  </div>

  <div className="br-score-track">
    <div
      className="br-score-fill"
      style={{ width: `${result.clarityScore ?? 0}%` }}
    />
  </div>

  <div className="br-score-footer">
    <span>Clarity level</span>
    <strong>{result.clarityLevel || "Not calculated"}</strong>
  </div>
</div>

                {[
                  { title: "Confirmed requirements", icon: CheckCircle2, items: result.confirmed || [], type: "confirmed" },
                  { title: "Unclear requirements", icon: CircleHelp, items: result.unclear || [], type: "unclear" },
                  { title: "Missing project details", icon: AlertTriangle, items: result.missing || [], type: "missing" }
                ].map(({ title, icon: Icon, items, type }) => (
                  <div className="br-result-panel" key={type}>
                    <h3><Icon size={19} /> {title}</h3>
                    {items.length ? items.map((item, index) => (
                      <div className="br-result-row" key={index}>
                        <div>
                          <strong>{item.category || item.field || item.evidence || "Requirement"}</strong>
                          <p>{item.evidence || item.question || "Not specified in the original request."}</p>
                        </div>
                        <span className={`br-status ${type}`}>{type}</span>
                      </div>
                    )) : <p className="br-empty">No findings in this category.</p>}
                  </div>
                ))}

{(result.missing || []).length > 0 && (
  <div className="br-result-panel br-clarification-panel">
    <h3><CircleHelp size={19} /> Clarify missing project details</h3>
    <p>Enter the information agreed with your client. The report and clarity score will update after each answer.</p>
    {result.missing.map((item) => (
      <div className="br-clarification-row" key={item.field}>
        <label htmlFor={`answer-${item.field}`}>
          <strong>{item.field}</strong>
          <small>{item.question}</small>
        </label>
        <div className="br-clarification-input-row">
          <input
            id={`answer-${item.field}`}
            type="text"
            value={clarificationAnswers[item.field] || ""}
            onChange={(e) => setClarificationAnswers(previous => ({ ...previous, [item.field]: e.target.value }))}
            placeholder={`Enter ${item.field.toLowerCase()}`}
          />
          <button type="button" onClick={() => handleSaveAnswer(item.field)}>Save answer</button>
        </div>
      </div>
    ))}
  </div>
)}

<div className="br-result-panel br-score-breakdown">
  <h3><ShieldCheck size={19} /> How the clarity score is calculated</h3>
  <p>Starting score: {result.scoreBreakdown?.startingScore ?? 100}</p>
  <p>High-priority missing details: {result.scoreBreakdown?.highPriorityMissing ?? 0} × 15 = −{result.scoreBreakdown?.highMissingPenalty ?? 0}</p>
  <p>Other missing details: {result.scoreBreakdown?.otherMissing ?? 0} × 8 = −{result.scoreBreakdown?.otherMissingPenalty ?? 0}</p>
  <p>Unclear terms: {result.scoreBreakdown?.unclearCount ?? 0} × 5 = −{result.scoreBreakdown?.unclearPenalty ?? 0}</p>
  <strong>Total penalty: −{result.scoreBreakdown?.totalPenalty ?? 0}</strong>
  <p className="br-score-note">This is a rule-based estimate of request completeness, not a guarantee of project success.</p>
</div>
<div className="br-result-panel br-risk-panel">
  <h3>
    <AlertTriangle size={19} />
    Project risk assessment
  </h3>

  {(result.risks || []).length > 0 ? (
    result.risks.map((risk, index) => (
      <div className="br-risk-row" key={index}>
        <div className="br-risk-icon">
          <AlertTriangle size={17} />
        </div>

        <div className="br-risk-content">
          <strong>{risk.title}</strong>
          <p>{risk.description}</p>
        </div>

        <span className={`br-priority ${risk.priority}`}>
          {risk.priority}
        </span>
      </div>
    ))
  ) : (
    <p className="br-empty">No risks identified.</p>
  )}
</div>


                <div className="br-result-panel">
                  <h3><FileText size={19} /> Questions to ask your client</h3>
                  {(result.questions || []).map((question, index) => (
                    <div className="br-question" key={index}>
                      <span>{index + 1}</span>{question}
                    </div>
                  ))}
                </div>

<div className="br-generator">
  <div className="br-generator-heading">
    <div>
      <h3><FileText size={20} /> Client-ready project brief</h3>
      <p>Convert your analysis into a structured project document.</p>
    </div>
  </div>

  <button
    className="br-generate-button"
    onClick={handleGenerateBrief}
  >
    <Sparkles size={17} />
    Generate project brief
    <ArrowRight size={17} />
  </button>

  {generatedBrief && (
    <div className="br-generated-output">
      <div className="br-generated-header">
        <strong>Your generated brief</strong>

        <div className="br-generated-actions">
          <button onClick={handleCopyBrief}>
            Copy
          </button>


          <button onClick={handleDownloadBrief}>
            Download TXT
          </button>

<button
  onClick={() => handleDownloadPDF(generatedBrief)}
>
  Download PDF
</button>

          <button onClick={handleSaveBrief}>
  Save brief
</button>

        </div>
      </div>

     <div className="br-brief-editor">
  <div className="br-editor-notice">
    <ShieldCheck size={18} />
    Review and edit each section before sharing the brief with your client.
  </div>

  {Object.entries(BRIEF_SECTION_LABELS).map(([key, label], index) => (
    <div className="br-editor-section" key={key}>
      <label htmlFor={`brief-${key}`}>
        <span>{String(index + 1).padStart(2, "0")}</span>
        {label}
      </label>

      <textarea
        id={`brief-${key}`}
        value={briefSections?.[key] || ""}
        onChange={(e) =>
          handleBriefSectionChange(key, e.target.value)
        }
        rows={5}
      />
    </div>
  ))}
</div>
    </div>
  )}
</div>


                <div className="br-disclaimer">
                  <ShieldCheck size={18} />
                  Preliminary automated analysis. Confirm findings with your client before treating them as agreed requirements.
                </div>
              </section>
            )}

            {!result && (
              <section className="br-features">
                <div className="br-feature-heading">
                  <div><h2>From confusion to clarity</h2><p>Three ways BriefReady improves project beginnings.</p></div>
                  <span>HOW IT WORKS</span>
                </div>
                <div className="br-feature-grid">
                  <div className="br-feature">
                    <div className="br-feature-icon purple"><Search size={21} /></div>
                    <h3>Understand</h3>
                    <p>Identify requirements and the evidence behind them.</p>
                    <span>01 <ArrowUpRight size={15} /></span>
                  </div>
                  <div className="br-feature">
                    <div className="br-feature-icon orange"><CircleHelp size={21} /></div>
                    <h3>Question</h3>
                    <p>Find vague statements and decisions that need clarification.</p>
                    <span>02 <ArrowUpRight size={15} /></span>
                  </div>
                  <div className="br-feature">
                    <div className="br-feature-icon green"><FileText size={21} /></div>
                    <h3>Structure</h3>
                    <p>Prepare a clearer foundation for your project brief.</p>
                    <span>03 <ArrowUpRight size={15} /></span>
                  </div>
                </div>
              </section>
            )}

            <footer className="br-footer">
              <span>BriefReady © 2026</span>
              <span>Clarity before commitment.</span>
            </footer>
          </>
        
        ) : activePage === "Payment Tracker" ? (
          <PaymentTracker />
        ) : activePage === "My Briefs" ? (
          <section className="br-saved-briefs-page">
            <div className="br-results-header">
              <div>
                <div className="br-eyebrow"><FileText size={14} /> YOUR WORKSPACE</div>
                <h2>My Project Briefs</h2>
                <p>Saved project briefs stay available in this browser.</p>
              </div>
              <button className="br-reset-button" onClick={() => { setActivePage("Overview"); setSelectedBrief(null); }}>
                <Plus size={15} /> Create new brief
              </button>
            </div>

            {selectedBrief ? (
              <div className="br-result-panel br-saved-brief-view">
                <div className="br-generated-header">
                  <div>
                    <h3>{selectedBrief.title || "Untitled project brief"}</h3>
                    <p>Saved {selectedBrief.createdAt} · Clarity {selectedBrief.clarityScore}%</p>
                  </div>
                  <div className="br-generated-actions">
                    <button onClick={() => setSelectedBrief(null)}>Back to list</button>
                    <button onClick={() => {
                      const blob = new Blob([selectedBrief.content], { type: "text/plain;charset=utf-8" });
                      const url = URL.createObjectURL(blob);
                      const link = document.createElement("a");
                      link.href = url;
                      link.download = "BriefReady-Saved-Project-Brief.txt";
                      link.click();
                      URL.revokeObjectURL(url);
                    }}>Download</button>
                  </div>
                </div>
                <textarea className="br-generated-text" value={selectedBrief.content} readOnly rows={22} />
              </div>
            ) : savedBriefs.length === 0 ? (
              <div className="br-payment-empty">
                <FileText size={35} />
                <h3>No saved briefs yet</h3>
                <p>Analyze a client request, generate a brief and select “Save brief”.</p>
                <button className="br-analyze-button" onClick={() => setActivePage("Overview")}>Go to analyzer <ArrowRight size={16} /></button>
              </div>
            ) : (
              <div className="br-saved-brief-list">
                {savedBriefs.map((brief) => (
                  <article className="br-saved-brief-card" key={brief.id}>
                    <div>
                      <h3>{brief.title || "Untitled project brief"}</h3>
                      <p>{brief.createdAt} · Clarity score: {brief.clarityScore}%</p>
                      <p>{(brief.originalRequest || "").slice(0, 150)}{(brief.originalRequest || "").length > 150 ? "…" : ""}</p>
                    </div>
                    <div className="br-generated-actions">
                      <button onClick={() => handleOpenBrief(brief)}>Open brief</button>
                      <button onClick={() => handleDeleteBrief(brief.id)}>Delete</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : activePage === "Recent Activity" ? (
          <section className="br-saved-briefs-page">
            <div className="br-eyebrow"><Clock3 size={14} /> WORKSPACE HISTORY</div>
            <h2>Recent Activity</h2>
            <p>Recently saved project briefs appear here.</p>
            {savedBriefs.length === 0 ? (
              <div className="br-payment-empty"><Clock3 size={35} /><h3>No recent activity</h3><p>Your saved project briefs will appear here.</p></div>
            ) : (
              <div className="br-saved-brief-list">
                {savedBriefs.slice(0, 8).map((brief) => (
                  <article className="br-saved-brief-card" key={brief.id}>
                    <div><h3>{brief.title || "Untitled project brief"}</h3><p>{brief.createdAt} · Clarity {brief.clarityScore}%</p></div>
                    <button onClick={() => { setSelectedBrief(brief); setActivePage("My Briefs"); }}>View brief</button>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : (
          <section className="br-placeholder">
            <div className="br-section-icon"><Settings size={25} /></div>
            <h2>{activePage}</h2>
            <p>Settings will be available in a future version.</p>
            <button onClick={() => setActivePage("Overview")}>Back to overview <ArrowRight size={16}/></button>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;