<!-- =========================================================================
     TRTT CLIENTFLOW DIAMOND EDITION — COMMAND CENTER & BUSINESS SIGNALS MODULE
     Theme: #11152D | Gold (#FFD700) | Cyan (#38BDF8) | Pink (#F472B6)
     ========================================================================= -->
<style>
  .cc-wrap {
    background: #181E3E;
    border: 1px solid #2C366B;
    border-top: 3px solid #FFD700;
    border-radius: 14px;
    padding: 18px;
    margin-bottom: 18px;
    color: #F8FAFC;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans Bengali", sans-serif;
  }
  .cc-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 14px;
  }
  .cc-title { color: #FFD700; font-size: 1.05rem; font-weight: 800; }
  .cc-sub { color: #94A3B8; font-size: 0.78rem; }
  .cc-quick-actions { display: flex; flex-wrap: wrap; gap: 8px; }
  .cc-btn {
    background: #1F274F;
    color: #38BDF8;
    border: 1px solid #2C366B;
    border-radius: 8px;
    padding: 6px 11px;
    font-size: 0.78rem;
    font-weight: 700;
    cursor: pointer;
  }
  .cc-btn.gold { background: #FFD700; color: #11152D; border-color: #FFD700; }

  .cc-kpi-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
    gap: 12px;
    margin-bottom: 16px;
  }
  .cc-kpi {
    background: #1F274F;
    border: 1px solid #2C366B;
    border-left: 3px solid #38BDF8;
    border-radius: 10px;
    padding: 12px;
  }
  .cc-kpi.gold { border-left-color: #FFD700; }
  .cc-kpi.pink { border-left-color: #F472B6; }
  .cc-kpi.green { border-left-color: #34D399; }
  .cc-kpi-label { font-size: 0.75rem; color: #94A3B8; }
  .cc-kpi-num { font-size: 1.3rem; font-weight: 800; margin: 4px 0; }
  .cc-kpi-delta { font-size: 0.74rem; color: #34D399; }

  .cc-signals-box {
    background: #11152D;
    border: 1px solid #2C366B;
    border-radius: 10px;
    padding: 12px 14px;
  }
  .cc-signals-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
    font-size: 0.84rem;
    font-weight: 800;
    color: #F472B6;
  }
  .signal-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    border-radius: 8px;
    background: #181E3E;
    border: 1px solid #2C366B;
    margin-bottom: 7px;
    font-size: 0.8rem;
  }
  .signal-item:last-child { margin-bottom: 0; }
  .sig-tag {
    font-size: 0.7rem;
    font-weight: 800;
    padding: 2px 8px;
    border-radius: 999px;
    white-space: nowrap;
  }
  .sig-warn { background: rgba(244, 114, 182, 0.18); color: #F472B6; }
  .sig-opp  { background: rgba(56, 189, 248, 0.18); color: #38BDF8; }
  .sig-win  { background: rgba(52, 211, 153, 0.18); color: #34D399; }
</style>

<div class="cc-wrap" id="diamondCommandCenter">
  <div class="cc-top">
    <div>
      <div class="cc-title">💎 DIAMOND COMMAND CENTER &amp; EXECUTIVE SIGNALS</div>
      <div class="cc-sub">Live Pipeline KPIs, Revenue Velocity &amp; Automated Business Signals (Local / Synced State)</div>
    </div>
    <div class="cc-quick-actions">
      <button type="button" class="cc-btn gold" onclick="if(window.openLeadModal) openLeadModal();">+ Quick Lead</button>
      <button type="button" class="cc-btn" onclick="if(window.switchView) switchView('pipeView');">Pipeline</button>
      <button type="button" class="cc-btn" onclick="if(window.switchView) switchView('portalView');">Client Portal</button>
      <button type="button" class="cc-btn" id="ccRefreshBtn">Refresh Signals</button>
    </div>
  </div>

  <div class="cc-kpi-row">
    <div class="cc-kpi gold">
      <div class="cc-kpi-label">Weighted Pipeline Value</div>
      <div class="cc-kpi-num" id="ccWeightedVal">৳0</div>
      <div class="cc-kpi-delta" id="ccWeightedMeta">Stage probability applied</div>
    </div>
    <div class="cc-kpi">
      <div class="cc-kpi-label">Avg. Deal Size</div>
      <div class="cc-kpi-num" id="ccAvgDeal">৳0</div>
      <div class="cc-kpi-delta" id="ccDealCountMeta">0 active records</div>
    </div>
    <div class="cc-kpi pink">
      <div class="cc-kpi-label">High-Priority Proposals</div>
      <div class="cc-kpi-num" id="ccProposalCount">0</div>
      <div class="cc-kpi-delta" id="ccProposalVal">৳0 in Proposal</div>
    </div>
    <div class="cc-kpi green">
      <div class="cc-kpi-label">Task Completion Health</div>
      <div class="cc-kpi-num" id="ccTaskHealth">0%</div>
      <div class="cc-kpi-delta" id="ccTaskBreakdown">0 / 0 completed</div>
    </div>
  </div>

  <div class="cc-signals-box">
    <div class="cc-signals-head">
      <span>⚡ ACTIVE BUSINESS SIGNALS</span>
      <span style="font-size:0.72rem;color:#94A3B8;" id="ccSignalCount">0 signals</span>
    </div>
    <div id="ccSignalsList"></div>
  </div>
</div>

<script>
  (function () {
    const STAGE_WEIGHTS = {
      New: 0.15,
      Qualified: 0.35,
      Proposal: 0.65,
      Won: 1.0,
      Lost: 0.0
    };

    function getActiveCurrencyConfig() {
      const sel = document.getElementById("currencySelect");
      const code = sel ? sel.value : "BDT";
      if (code === "EUR") return { sym: "€", rate: 0.0078, isBdt: false };
      if (code === "USD") return { sym: "$", rate: 0.0084, isBdt: false };
      return { sym: "৳", rate: 1, isBdt: true };
    }

    function formatVal(bdtAmount) {
      const cfg = getActiveCurrencyConfig();
      const val = Number(bdtAmount || 0) * cfg.rate;
      return cfg.sym + (cfg.isBdt ? Math.round(val).toLocaleString() : val.toFixed(2));
    }

    function readCurrentCrmData() {
      const currentLeads = Array.isArray(window.leads)
        ? window.leads
        : JSON.parse(localStorage.getItem("trtt_clientflow_leads_v5") || localStorage.getItem("trtt_clientflow_leads_v4") || "[]");
      const currentTasks = Array.isArray(window.tasks)
        ? window.tasks
        : JSON.parse(localStorage.getItem("trtt_clientflow_tasks_v5") || localStorage.getItem("trtt_clientflow_tasks_v4") || "[]");
      return { currentLeads, currentTasks };
    }

    window.renderCommandCenterSignals = function () {
      const { currentLeads, currentTasks } = readCurrentCrmData();

      const weightedBdt = currentLeads.reduce((sum, l) => {
        const w = STAGE_WEIGHTS[l.stage] ?? 0.2;
        return sum + Number(l.valueBdt || 0) * w;
      }, 0);

      const totalBdt = currentLeads.reduce((sum, l) => sum + Number(l.valueBdt || 0), 0);
      const avgBdt = currentLeads.length ? totalBdt / currentLeads.length : 0;

      const proposals = currentLeads.filter(l => l.stage === "Proposal");
      const proposalBdt = proposals.reduce((sum, l) => sum + Number(l.valueBdt || 0), 0);

      const doneTasks = currentTasks.filter(t => t.done).length;
      const taskPct = currentTasks.length ? Math.round((doneTasks / currentTasks.length) * 100) : 100;

      document.getElementById("ccWeightedVal").textContent = formatVal(weightedBdt);
      document.getElementById("ccAvgDeal").textContent = formatVal(avgBdt);
      document.getElementById("ccDealCountMeta").textContent = currentLeads.length + " total leads/clients";
      document.getElementById("ccProposalCount").textContent = proposals.length;
      document.getElementById("ccProposalVal").textContent = formatVal(proposalBdt) + " pending close";
      document.getElementById("ccTaskHealth").textContent = taskPct + "%";
      document.getElementById("ccTaskBreakdown").textContent = doneTasks + " / " + currentTasks.length + " tasks done";

      const signals = [];

      if (proposals.length > 0) {
        signals.push({
          type: "sig-opp",
          tag: "CLOSING SIGNAL",
          text: proposals.length + " deal(s) in Proposal stage worth " + formatVal(proposalBdt) + " — follow up to close."
        });
      }

      const openTasksCount = currentTasks.filter(t => !t.done).length;
      if (openTasksCount > 0) {
        signals.push({
          type: "sig-warn",
          tag: "ACTION NEEDED",
          text: openTasksCount + " follow-up task(s) still open in your queue."
        });
      }

      const wonCount = currentLeads.filter(l => l.stage === "Won").length;
      if (wonCount > 0) {
        signals.push({
          type: "sig-win",
          tag: "REVENUE SIGNAL",
          text: wonCount + " client(s) in Won stage — verify onboarding & retention notes."
        });
      }

      const intlLeads = currentLeads.filter(l => l.segment === "International");
      if (intlLeads.length > 0) {
        signals.push({
          type: "sig-opp",
          tag: "MULTI-CURRENCY",
          text: intlLeads.length + " International account(s) active — switch currency to EUR/USD for client view."
        });
      }

      if (!signals.length) {
        signals.push({
          type: "sig-opp",
          tag: "READY",
          text: "Add leads or follow-up tasks to generate live business signals."
        });
      }

      document.getElementById("ccSignalCount").textContent = signals.length + " active signals";
      document.getElementById("ccSignalsList").innerHTML = signals.map(s => `
        <div class="signal-item">
          <span>${s.text}</span>
          <span class="sig-tag ${s.type}">${s.tag}</span>
        </div>
      `).join("");
    };

    document.getElementById("ccRefreshBtn").addEventListener("click", window.renderCommandCenterSignals);
    document.getElementById("currencySelect")?.addEventListener("change", () => setTimeout(window.renderCommandCenterSignals, 10));
    document.addEventListener("click", () => setTimeout(window.renderCommandCenterSignals, 30));

    window.renderCommandCenterSignals();
  })();
</script>
