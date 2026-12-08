const form = document.querySelector('#organize-form');
const directoryInput = document.querySelector('#directory');
const organizeButton = document.querySelector('#organize-button');
const stopButton = document.querySelector('#stop-button');
const notice = document.querySelector('#notice');
const activityPanel = document.querySelector('#activity-panel');
const activityList = document.querySelector('#activity-list');
const toolCount = document.querySelector('#tool-count');
const assistantMessage = document.querySelector('#assistant-message');
const approvalCard = document.querySelector('#approval-card');
const approvalTool = document.querySelector('#approval-tool');
const approvalArguments = document.querySelector('#approval-arguments');
const allowApprovalButton = document.querySelector('#allow-approval');
const denyApprovalButton = document.querySelector('#deny-approval');
const questionCard = document.querySelector('#question-card');
const questionPrompt = document.querySelector('#question-prompt');
const questionOptions = document.querySelector('#question-options');

let controller;
let pendingApproval;
let pendingQuestion;
let remoteRunId;
let remoteDirectory;
let remoteInteractionId;
let remoteStatusTimer;
let healthNotice = false;
const activities = new Map();

function setNotice(message, kind = 'info') {
  notice.hidden = !message;
  notice.dataset.kind = kind;
  notice.textContent = message;
}

function formatArguments(args = {}) {
  const values = Object.entries(args).map(([key, value]) => `${key}: ${String(value)}`);
  return values.join(' · ');
}

function toolIcon() {
  const wrapper = document.createElement('span');
  wrapper.className = 'activity-indicator';
  wrapper.setAttribute('aria-hidden', 'true');
  wrapper.innerHTML = '<svg viewBox="0 0 16 16" fill="none"><path d="m6.2 3.2-4 4.1 4 4.1M9.8 3.2l4 4.1-4 4.1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return wrapper;
}

function upsertActivity(item) {
  let row = activities.get(item.id);
  if (!row) {
    row = document.createElement('div');
    row.className = 'activity-item';
    row.dataset.id = item.id;
    row.append(toolIcon());
    const copy = document.createElement('div');
    copy.className = 'activity-copy';
    const name = document.createElement('span');
    name.className = 'activity-name';
    const args = document.createElement('span');
    args.className = 'activity-args';
    copy.append(name, args);
    const state = document.createElement('span');
    state.className = 'activity-state';
    state.setAttribute('aria-label', 'In progress');
    row.append(copy, state);
    activities.set(item.id, row);
    activityList.prepend(row);
  }

  row.dataset.status = item.status || 'running';
  row.querySelector('.activity-name').textContent = item.name || 'Tool call';
  row.querySelector('.activity-args').textContent = formatArguments(item.arguments);
  row.querySelector('.activity-state').setAttribute('aria-label', item.status === 'complete' ? 'Complete' : 'In progress');
  toolCount.textContent = `${activities.size} ${activities.size === 1 ? 'call' : 'calls'}`;
}

function handleEvent(eventName, value) {
  if (eventName === 'status') assistantMessage.textContent = value.message || 'Working through the folder…';
  if (eventName === 'tool') upsertActivity(value);
  if (eventName === 'confidential') {
    setNotice(`Flagged ${value.path} as confidential (${value.reason}). Moving it into Confidential/ requires your approval.`, 'info');
  }
  if (eventName === 'approval') {
    pendingApproval = value;
    approvalTool.textContent = `Tool: ${value.tool}`;
    approvalArguments.textContent = JSON.stringify(value.arguments || {});
    approvalCard.hidden = false;
    allowApprovalButton.disabled = false;
    denyApprovalButton.disabled = false;
    const destination = value.arguments?.to || 'Confidential/';
    setNotice(`Approval needed: allow or deny moving ${value.arguments?.from || 'this file'} to ${destination}.`, 'info');
    assistantMessage.textContent = 'Waiting for your decision before moving this confidential file.';
    approvalCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  if (eventName === 'question') {
    pendingQuestion = value;
    approvalCard.hidden = true;
    questionPrompt.textContent = value.question || 'Choose the organization preference that suits you.';
    questionOptions.replaceChildren();
    for (const option of Array.isArray(value.options) ? value.options : []) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'question-option';
      button.textContent = option;
      button.addEventListener('click', () => void answerQuestion(option));
      questionOptions.append(button);
    }
    questionCard.hidden = questionOptions.childElementCount === 0;
    setNotice('The organizer is waiting for your folder preference.', 'info');
    assistantMessage.textContent = 'Choose an option. I’ll remember it for next time.';
    questionCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  if (eventName === 'message' && value.text) assistantMessage.textContent = value.text;
  if (eventName === 'done') {
    approvalCard.hidden = true;
    questionCard.hidden = true;
    if (value.message) assistantMessage.textContent = value.message;
    if (value.status === 'completed' && value.deniedCount) setNotice(`${value.deniedCount} confidential file(s) were left in place because approval was declined.`, 'info');
    else if (value.status === 'completed') setNotice('All done. Your files are tucked into their new folders.', 'success');
    else if (value.status === 'cancelled') setNotice('The organize run was stopped. Completed file moves remain in place.', 'info');
    else setNotice(value.error || 'The organize run could not be completed.', 'error');
  }
}

async function answerApproval(decision) {
  if (!pendingApproval) return;
  allowApprovalButton.disabled = true;
  denyApprovalButton.disabled = true;
  try {
    const response = await fetch('/api/approval', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        runId: pendingApproval.runId,
        interactionId: pendingApproval.interactionId,
        decision,
      }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Could not submit the approval decision.');
    approvalCard.hidden = true;
    assistantMessage.textContent = decision === 'once' ? 'Approval received. Completing the move…' : 'Approval declined. The file will be left in place.';
    pendingApproval = undefined;
  } catch (error) {
    setNotice(error.message, 'error');
    allowApprovalButton.disabled = false;
    denyApprovalButton.disabled = false;
  }
}

async function answerQuestion(answer) {
  if (!pendingQuestion) return;
  const buttons = [...questionOptions.querySelectorAll('button')];
  buttons.forEach((button) => { button.disabled = true; });
  try {
    const response = await fetch('/api/answer', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        runId: pendingQuestion.runId,
        interactionId: pendingQuestion.interactionId,
        answer,
      }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Could not save this preference.');
    questionCard.hidden = true;
    assistantMessage.textContent = 'Preference saved. Continuing with your choice…';
    pendingQuestion = undefined;
  } catch (error) {
    setNotice(error.message, 'error');
    buttons.forEach((button) => { button.disabled = false; });
  }
}

allowApprovalButton.addEventListener('click', () => void answerApproval('once'));
denyApprovalButton.addEventListener('click', () => void answerApproval('deny'));

async function consumeStream(response) {
  if (!response.ok) {
    let data;
    try { data = await response.json(); } catch { data = {}; }
    const error = new Error(data.error || `The organizer returned ${response.status}.`);
    error.status = response.status;
    throw error;
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let eventName = 'message';
  let dataLines = [];

  const dispatch = () => {
    if (dataLines.length) {
      try { handleEvent(eventName, JSON.parse(dataLines.join('\n'))); } catch { /* Ignore malformed activity payloads. */ }
    }
    eventName = 'message';
    dataLines = [];
  };

  while (true) {
    const { value, done } = await reader.read();
    buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
    let boundary;
    while ((boundary = buffer.indexOf('\n')) !== -1) {
      let line = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 1);
      if (line.endsWith('\r')) line = line.slice(0, -1);
      if (!line) { dispatch(); continue; }
      if (line.startsWith('event:')) eventName = line.slice(6).trim();
      if (line.startsWith('data:')) dataLines.push(line.slice(5).trimStart());
    }
    if (done) break;
  }
  if (buffer.trim() || dataLines.length) dispatch();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (organizeButton.disabled) return;
  const runId = window.bahOrganizerRunId?.();
  const directory = directoryInput.value.trim();
  window.clearTimeout(remoteStatusTimer);
  remoteRunId = undefined;
  remoteDirectory = undefined;
  remoteInteractionId = undefined;
  activities.clear();
  questionCard.hidden = true;
  questionOptions.replaceChildren();
  activityList.replaceChildren();
  toolCount.textContent = '0 calls';
  assistantMessage.textContent = 'Taking a first look around…';
  activityPanel.hidden = false;
  setNotice('The organizer will gather files, remove empty folders, then sort everything into subfolders.', 'info');
  organizeButton.disabled = true;
  organizeButton.querySelector('span').textContent = 'Organizing…';
  stopButton.hidden = false;
  stopButton.textContent = 'Stop';
  controller = new AbortController();

  try {
    const response = await fetch('/api/organize', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ directory, runId }),
      signal: controller.signal,
    });
    await consumeStream(response);
  } catch (error) {
    if (error.status === 409) {
      setNotice(error.message, 'info');
      await syncActiveRun(directory, { force: true });
    } else if (error.name === 'AbortError') setNotice('The organize run was stopped. Completed file moves remain in place.', 'info');
    else setNotice(error.message || 'Could not reach the local organizer.', 'error');
  } finally {
    controller = undefined;
    if (remoteRunId) {
      organizeButton.disabled = true;
      organizeButton.querySelector('span').textContent = 'Run active';
      stopButton.hidden = false;
      stopButton.textContent = 'Stop active run';
    } else {
      pendingApproval = undefined;
      pendingQuestion = undefined;
      approvalCard.hidden = true;
      questionCard.hidden = true;
      organizeButton.disabled = false;
      organizeButton.querySelector('span').textContent = 'Organize';
      stopButton.hidden = true;
      stopButton.textContent = 'Stop';
    }
    window.dispatchEvent(new CustomEvent('organizer:finished', { detail: { runId } }));
  }
});

stopButton.addEventListener('click', async () => {
  if (controller) {
    controller.abort();
    return;
  }
  if (!remoteRunId || !remoteDirectory) return;
  stopButton.disabled = true;
  try {
    const response = await fetch('/api/stop-run', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ directory: remoteDirectory }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Could not stop the active run.');
    setNotice('Stop requested for the run in the other window.', 'info');
  } catch (error) {
    setNotice(error.message, 'error');
  } finally {
    stopButton.disabled = false;
  }
});

async function syncActiveRun(directory, { force = false } = {}) {
  if (controller && !force) return;
  const selected = directory.trim();
  if (!selected) return;
  try {
    const response = await fetch(`/api/run-status?directory=${encodeURIComponent(selected)}`);
    const status = await response.json();
    if (!response.ok) return;
    if (status.active) {
      remoteRunId = status.runId;
      remoteDirectory = selected;
      if (!controller) {
        organizeButton.disabled = true;
        organizeButton.querySelector('span').textContent = 'Run active';
        stopButton.hidden = false;
        stopButton.textContent = 'Stop active run';
      }
      activityPanel.hidden = false;
      if (status.interaction && status.interaction.interactionId !== remoteInteractionId) {
        remoteInteractionId = status.interaction.interactionId;
        handleEvent(status.interaction.kind, status.interaction);
      } else if (!status.interaction) {
        remoteInteractionId = undefined;
        approvalCard.hidden = true;
        questionCard.hidden = true;
        pendingApproval = undefined;
        pendingQuestion = undefined;
        setNotice(`A run for ${status.directory || selected} is active in another window.`, 'info');
        assistantMessage.textContent = 'The organizer is working in another window…';
      }
      window.clearTimeout(remoteStatusTimer);
      remoteStatusTimer = window.setTimeout(() => void syncActiveRun(selected), 1400);
      return;
    }

    if (remoteRunId) {
      remoteRunId = undefined;
      remoteDirectory = undefined;
      remoteInteractionId = undefined;
      if (!controller) {
        approvalCard.hidden = true;
        questionCard.hidden = true;
        pendingApproval = undefined;
        pendingQuestion = undefined;
        organizeButton.disabled = false;
        organizeButton.querySelector('span').textContent = 'Organize';
        stopButton.hidden = true;
        stopButton.textContent = 'Stop';
        setNotice('The run in the other window has finished. You can organize this folder again.', 'success');
      }
    }
    window.clearTimeout(remoteStatusTimer);
  } catch {
    // Cross-window status is a convenience; the current run stream remains authoritative.
  }
}

directoryInput.addEventListener('change', () => {
  if (controller) return;
  window.clearTimeout(remoteStatusTimer);
  remoteRunId = undefined;
  remoteDirectory = undefined;
  remoteInteractionId = undefined;
  approvalCard.hidden = true;
  questionCard.hidden = true;
  organizeButton.disabled = false;
  organizeButton.querySelector('span').textContent = 'Organize';
  stopButton.hidden = true;
  void syncActiveRun(directoryInput.value.trim());
});

async function refreshStatus() {
  try {
    const response = await fetch('/api/status');
    const status = await response.json();
    if (status.ready) {
      organizeButton.disabled = false;
      if (healthNotice) setNotice('');
      healthNotice = false;
      void syncActiveRun(directoryInput.value.trim());
      return;
    }
    const message = status.message || 'The organizer is starting up.';
    const starting = message.includes('Starting');
    healthNotice = true;
    setNotice(message, starting ? 'info' : 'error');
    if (starting) window.setTimeout(refreshStatus, 1100);
  } catch {
    setNotice('Could not connect to the local organizer.', 'error');
  }
}

void refreshStatus();
