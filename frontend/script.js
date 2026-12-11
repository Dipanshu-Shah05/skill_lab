"use strict";

const $ = (selector) => document.querySelector(selector);
const form = $("#ticketForm");
const textInput = $("#ticketText");
const charCount = $("#charCount");
const csvInput = $("#csvFile");
const processCsvButton = $("#processCsvButton");
const resultPanel = $("#resultPanel");
let currentDraft = "";
let draftEditing = false;

function escapeHtml(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}

function setStatus(element, message, kind) {
  element.textContent = message || "";
  element.className = "form-status" + (kind ? " " + kind : "");
}

function priorityMeaning(priority) {
  return {
    P1: "Critical service or security impact",
    P2: "Urgent or significant impact",
    P3: "Normal issue",
    P4: "Low urgency or general question"
  }[priority] || "";
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function renderChart(element, entries, priorityMode) {
  const values = Object.values(entries);
  const max = Math.max(1, ...values);
  element.className = "bar-chart" + (priorityMode ? " priority-chart" : "");
  element.innerHTML = Object.entries(entries).map(([label, count]) => {
    const height = count ? Math.max(7, Math.round((count / max) * 64)) : 3;
    return '<div class="bar-item"><span class="bar-count">' + count + '</span><div class="bar-track"><span class="bar-fill" style="height:' + height + 'px"></span></div><span class="bar-label">' + escapeHtml(label) + '</span></div>';
  }).join("");
}

async function loadDashboard() {
  const response = await fetch("/api/dashboard");
  if (!response.ok) throw new Error("Dashboard data could not be loaded.");
  const data = await response.json();
  $("#totalCount").textContent = data.total;
  $("#highCount").textContent = data.by_priority.P1 + data.by_priority.P2;
  $("#attentionCount").textContent = data.by_sentiment.Angry + data.by_sentiment.Frustrated;
  $("#teamCount").textContent = Object.values(data.by_team).filter((count) => count > 0).length;
  renderChart($("#categoryChart"), data.by_category, false);
  renderChart($("#priorityChart"), data.by_priority, true);
}

async function loadTickets() {
  const params = new URLSearchParams();
  const q = $("#searchInput").value.trim();
  if (q) params.set("q", q);
  ["category", "priority", "sentiment", "team"].forEach((field) => {
    const value = $("#" + field + "Filter").value;
    if (value) params.set(field, value);
  });
  const response = await fetch("/api/tickets?" + params.toString());
  if (!response.ok) throw new Error("Ticket list could not be loaded.");
  const tickets = await response.json();
  const rows = $("#ticketRows");
  rows.innerHTML = tickets.map((ticket) => {
    const preview = ticket.ticket_text.length > 105 ? ticket.ticket_text.slice(0, 102) + "…" : ticket.ticket_text;
    return '<tr><td><span class="ticket-preview" title="' + escapeHtml(ticket.ticket_text) + '">' + escapeHtml(preview) + '</span><span class="ticket-id">Ticket #' + ticket.id + '</span></td>' +
      '<td><span class="badge badge-category">' + escapeHtml(ticket.category) + '</span></td>' +
      '<td><span class="badge badge-' + ticket.priority.toLowerCase() + '" title="' + escapeHtml(priorityMeaning(ticket.priority)) + '">' + escapeHtml(ticket.priority) + '</span></td>' +
      '<td><span class="badge badge-sentiment">' + escapeHtml(ticket.sentiment) + '</span></td>' +
      '<td>' + escapeHtml(ticket.team) + '</td><td>' + escapeHtml(formatDate(ticket.created_at)) + '</td>' +
      '<td><button class="table-action" type="button" data-ticket-id="' + ticket.id + '">View reply</button></td></tr>';
  }).join("");
  $("#emptyState").classList.toggle("visible", tickets.length === 0);
  $("#resultCount").textContent = "Showing " + tickets.length + (tickets.length === 1 ? " ticket" : " tickets");
  rows.querySelectorAll("[data-ticket-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const ticket = tickets.find((item) => item.id === Number(button.dataset.ticketId));
      if (ticket) showResult(ticket, false);
    });
  });
}

async function refreshPage() {
  try {
    await Promise.all([loadDashboard(), loadTickets()]);
  } catch (error) {
    setStatus($("#singleStatus"), error.message, "error");
  }
}

function showResult(ticket, newlyTriaged) {
  currentDraft = ticket.reply;
  draftEditing = false;
  resultPanel.hidden = false;
  $("#resultContent").innerHTML =
    '<p class="ticket-source">' + escapeHtml(ticket.ticket_text) + '</p>' +
    '<div class="result-grid">' +
    '<div class="result-cell"><span>Ticket ID</span><strong>#' + ticket.id + '</strong></div>' +
    '<div class="result-cell"><span>Category</span><strong>' + escapeHtml(ticket.category) + '</strong></div>' +
    '<div class="result-cell"><span>Priority</span><strong>' + escapeHtml(ticket.priority) + '</strong><div class="priority-meaning">' + escapeHtml(priorityMeaning(ticket.priority)) + '</div></div>' +
    '<div class="result-cell"><span>Sentiment</span><strong>' + escapeHtml(ticket.sentiment) + '</strong></div>' +
    '<div class="result-cell"><span>Assigned team</span><strong>' + escapeHtml(ticket.team) + '</strong></div>' +
    '<div class="result-cell"><span>Created</span><strong>' + escapeHtml(formatDate(ticket.created_at)) + '</strong></div>' +
    '</div><div class="reply-box"><div class="reply-heading"><span>Suggested first reply</span><div class="reply-actions"><button class="mini-button" id="copyReply" type="button">Copy reply</button><button class="mini-button" id="editReply" type="button">Edit reply</button></div></div><div id="replyBody"></div><p class="form-status" id="replyStatus" role="status"></p></div>';
  renderReplyBody();
  $("#copyReply").addEventListener("click", copyReply);
  $("#editReply").addEventListener("click", toggleReplyEdit);
  resultPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  if (newlyTriaged) setStatus($("#singleStatus"), "Ticket #" + ticket.id + " was saved to your queue.", "success");
}

function renderReplyBody() {
  const body = $("#replyBody");
  if (draftEditing) {
    body.innerHTML = '<textarea class="edit-reply" id="draftInput" aria-label="Edit suggested reply">' + escapeHtml(currentDraft) + '</textarea><div class="reply-actions" style="margin-top:8px"><button class="mini-button" id="applyDraft" type="button">Apply draft</button><button class="mini-button" id="cancelDraft" type="button">Cancel</button></div>';
    $("#applyDraft").addEventListener("click", () => {
      currentDraft = $("#draftInput").value.trim();
      draftEditing = false;
      renderReplyBody();
      setStatus($("#replyStatus"), "Draft updated in this view. The saved ticket reply is unchanged.", "success");
    });
    $("#cancelDraft").addEventListener("click", () => { draftEditing = false; renderReplyBody(); });
  } else {
    body.innerHTML = '<p class="reply-text">' + escapeHtml(currentDraft) + '</p>';
  }
}

async function copyReply() {
  try {
    await navigator.clipboard.writeText(currentDraft);
    setStatus($("#replyStatus"), "Reply copied to clipboard.", "success");
  } catch (_) {
    setStatus($("#replyStatus"), "Clipboard access is unavailable in this browser. Select the reply text to copy it.", "error");
  }
}

function toggleReplyEdit() {
  draftEditing = true;
  renderReplyBody();
  $("#draftInput").focus();
}

textInput.addEventListener("input", () => { charCount.textContent = textInput.value.length + " / 2500"; });
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  setStatus($("#singleStatus"), "Classifying and saving…");
  $("#triageButton").disabled = true;
  try {
    const response = await fetch("/api/triage", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticket_text: textInput.value })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "Ticket could not be triaged.");
    showResult(data, true);
    await refreshPage();
  } catch (error) {
    setStatus($("#singleStatus"), error.message, "error");
  } finally {
    $("#triageButton").disabled = false;
  }
});

$("#sampleButton").addEventListener("click", () => {
  textInput.value = "I was charged twice for my monthly subscription and this is getting frustrating. Could someone review the duplicate charge?";
  textInput.dispatchEvent(new Event("input"));
  textInput.focus();
});
$("#loadSamplesButton").addEventListener("click", () => $("#sampleButton").click());
$("#closeResult").addEventListener("click", () => { resultPanel.hidden = true; });
$("#refreshButton").addEventListener("click", refreshPage);

function selectFile(file) {
  if (!file) return;
  csvInput.files = new DataTransfer().files;
  const transfer = new DataTransfer(); transfer.items.add(file); csvInput.files = transfer.files;
  $("#fileName").textContent = file.name;
  processCsvButton.disabled = !file.name.toLowerCase().endsWith(".csv");
}
csvInput.addEventListener("change", () => selectFile(csvInput.files[0]));
const dropZone = $("#dropZone");
dropZone.addEventListener("dragover", (event) => { event.preventDefault(); dropZone.classList.add("drag-over"); });
dropZone.addEventListener("dragleave", () => dropZone.classList.remove("drag-over"));
dropZone.addEventListener("drop", (event) => {
  event.preventDefault(); dropZone.classList.remove("drag-over");
  if (event.dataTransfer.files[0]) selectFile(event.dataTransfer.files[0]);
});
processCsvButton.addEventListener("click", async () => {
  if (!csvInput.files[0]) return;
  processCsvButton.disabled = true;
  setStatus($("#csvStatus"), "Processing rows…");
  const formData = new FormData(); formData.append("file", csvInput.files[0]);
  try {
    const response = await fetch("/api/upload-csv", { method: "POST", body: formData });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "CSV could not be processed.");
    const errorSummary = data.errors.length ? " " + data.errors.length + " row(s) need attention." : " No invalid rows.";
    setStatus($("#csvStatus"), data.processed + " ticket(s) saved." + errorSummary, data.errors.length ? "error" : "success");
    if (data.errors.length) console.warn("CSV rows skipped:", data.errors);
    if (data.tickets.length) showResult(data.tickets[0], false);
    await refreshPage();
  } catch (error) {
    setStatus($("#csvStatus"), error.message, "error");
  } finally {
    processCsvButton.disabled = !csvInput.files[0];
  }
});

let searchTimer;
$("#searchInput").addEventListener("input", () => { clearTimeout(searchTimer); searchTimer = setTimeout(loadTickets, 220); });
["category", "priority", "sentiment", "team"].forEach((field) => $("#" + field + "Filter").addEventListener("change", loadTickets));
$("#clearFilters").addEventListener("click", () => {
  $("#searchInput").value = "";
  ["category", "priority", "sentiment", "team"].forEach((field) => { $("#" + field + "Filter").value = ""; });
  loadTickets();
});

refreshPage();
