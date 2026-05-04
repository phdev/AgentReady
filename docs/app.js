"use strict";

const state = {
  data: null,
  selectedId: null
};

const escapeHtml = (value) => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#039;");

function resultLabel(scenario) {
  return scenario.resultLabel || scenario.result.toUpperCase();
}

function resultClass(result) {
  return result === "pass" || result === "fail" || result === "partial" ? result : "mixed";
}

function renderList(items, emptyText = "None") {
  if (!items || items.length === 0) {
    return `<p>${escapeHtml(emptyText)}</p>`;
  }

  return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

function renderScenarioCard(scenario) {
  const selectedClass = scenario.id === state.selectedId ? " is-selected" : "";

  return `
    <article class="card${selectedClass}">
      <div class="card-header">
        <div>
          <h3>${escapeHtml(scenario.name)}</h3>
          <div class="meta-row">
            <span class="badge">${escapeHtml(scenario.docsVersion)}</span>
            <span class="badge">${escapeHtml(scenario.scoreLabel)}</span>
          </div>
        </div>
        <span class="result-badge ${resultClass(scenario.result)}">${escapeHtml(resultLabel(scenario))}</span>
      </div>
      <p>${escapeHtml(scenario.summary)}</p>
      <div class="card-actions">
        <button type="button" data-scenario-id="${escapeHtml(scenario.id)}">View Report</button>
      </div>
    </article>
  `;
}

function renderScorecard(scorecard) {
  return `
    <table class="scorecard">
      <thead>
        <tr>
          <th>Dimension</th>
          <th>Result</th>
        </tr>
      </thead>
      <tbody>
        ${scorecard.map((row) => `
          <tr>
            <td>${escapeHtml(row.dimension)}</td>
            <td><span class="result-badge ${resultClass(row.result)}">${escapeHtml(row.result)}</span></td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function renderEvidence(groups) {
  if (!groups?.length) {
    return "";
  }

  return `
    <div class="evidence">
      <h3>Evidence Excerpts</h3>
      ${groups.map((group) => `
        <h4>${escapeHtml(group.label)}</h4>
        <pre><code>${escapeHtml(JSON.stringify(group.steps, null, 2))}</code></pre>
      `).join("")}
    </div>
  `;
}

function renderReportDetail(scenario) {
  const links = scenario.links?.length
    ? `<div class="link-row">${scenario.links.map((link) => `<a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a>`).join("")}</div>`
    : "";

  const disclaimer = scenario.disclaimer ? `<p class="disclaimer">${escapeHtml(scenario.disclaimer)}</p>` : "";

  return `
    <div class="detail-header">
      <div>
        <h3>${escapeHtml(scenario.name)}</h3>
        <p>${escapeHtml(scenario.scenario)} · ${escapeHtml(scenario.docsVersion)} · ${escapeHtml(scenario.scoreLabel)}</p>
      </div>
      <span class="result-badge ${resultClass(scenario.result)}">${escapeHtml(resultLabel(scenario))}</span>
    </div>
    ${disclaimer}
    ${links}
    ${renderScorecard(scenario.scorecard)}
    <div class="detail-grid">
      <section class="detail-box">
        <h3>Observed Failures</h3>
        ${renderList(scenario.observedFailures, "No observed failures.")}
      </section>
      <section class="detail-box">
        <h3>Likely AX Causes</h3>
        ${renderList(scenario.likelyAXCauses, "No likely AX causes identified.")}
      </section>
      <section class="detail-box">
        <h3>Recommended Fixes</h3>
        ${renderList(scenario.recommendedFixes, "No recommended fixes.")}
      </section>
    </div>
    ${renderEvidence(scenario.evidenceExcerpts)}
  `;
}

function renderStaticLists(data) {
  document.getElementById("whyQuestions").innerHTML = data.whyQuestions
    .map((question) => `<div class="question">${escapeHtml(question)}</div>`)
    .join("");

  document.getElementById("weakDocsList").innerHTML = data.beforeAfter.weakDocs
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");

  document.getElementById("agentReadyDocsList").innerHTML = data.beforeAfter.agentReadyDocs
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");

  document.getElementById("standardsGrid").innerHTML = data.standards
    .map((standard) => `<div class="standard">${escapeHtml(standard)}</div>`)
    .join("");
}

function render() {
  const data = state.data;
  const selected = data.scenarios.find((scenario) => scenario.id === state.selectedId) || data.scenarios[0];
  state.selectedId = selected.id;

  document.getElementById("scenarioCards").innerHTML = data.scenarios.map(renderScenarioCard).join("");
  document.getElementById("reportDetail").innerHTML = renderReportDetail(selected);

  document.querySelectorAll("[data-scenario-id]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedId = button.getAttribute("data-scenario-id");
      window.location.hash = `report-${state.selectedId}`;
      render();
      document.getElementById("reportDetail").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function selectedFromHash(data) {
  const match = window.location.hash.match(/^#report-(.+)$/);
  if (!match) {
    return data.scenarios[0]?.id;
  }

  return data.scenarios.some((scenario) => scenario.id === match[1]) ? match[1] : data.scenarios[0]?.id;
}

async function init() {
  const response = await fetch("./report-data.json");
  if (!response.ok) {
    throw new Error(`Unable to load report data: ${response.status}`);
  }

  state.data = await response.json();
  state.selectedId = selectedFromHash(state.data);
  renderStaticLists(state.data);
  render();
}

init().catch((error) => {
  document.getElementById("scenarioCards").innerHTML = `
    <article class="card">
      <h3>Report data unavailable</h3>
      <p>${escapeHtml(error.message)}</p>
    </article>
  `;
});
