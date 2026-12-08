const $ = (selector, scope = document) => scope.querySelector(selector);

const chat = $('#chat');
const welcome = $('#welcome');
const messages = $('#messages');
const form = $('#composer');
const input = $('#promptInput');
const sendBtn = $('#sendBtn');
const toolsPanel = $('#toolsPanel');
const fileInput = $('#fileInput');

const conversations = JSON.parse(localStorage.getItem('boltaraChats') || '{}');

function saveConversation() {
  const title = $('.history-item.active')?.dataset.chat || 'New conversation';
  conversations[title] = messages.innerHTML;
  localStorage.setItem('boltaraChats', JSON.stringify(conversations));
}

function resizeInput() {
  input.style.height = '48px';
  input.style.height = Math.min(input.scrollHeight, 150) + 'px';
}

function addMessage(text, role, imageUrl = null) {
  welcome.style.display = 'none';
  const message = document.createElement('div');
  message.className = `message ${role}`;
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  if (text) bubble.textContent = text;
  if (imageUrl) {
    const img = document.createElement('img');
    img.src = imageUrl;
    img.alt = 'Uploaded image';
    img.className = 'image-preview';
    bubble.appendChild(img);
  }
  message.appendChild(bubble);
  messages.appendChild(message);
  chat.scrollTop = chat.scrollHeight;
  return bubble;
}

function createReply(prompt) {
  const bubble = addMessage('', 'assistant');
  bubble.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
  window.setTimeout(() => {
    const lower = prompt.toLowerCase();
    let reply;
    if (lower.includes('week') || lower.includes('productive')) {
      reply = 'Here’s a focused weekly plan:\n\n• Monday: Clarify your top three outcomes.\n• Tuesday–Thursday: Protect two 90-minute deep-work blocks each day.\n• Friday: Review progress, close loose ends, and prepare next week.\n• Weekend: Reset, reflect, and leave recovery time open.';
    } else if (lower.includes('app') || lower.includes('concept')) {
      reply = 'Let’s shape an app concept: **Momentum** — a calm personal-action companion.\n\n1. Describe one daily intention.\n2. Break it into a 15-minute starting step.\n3. Track consistency without streak pressure.\n4. Receive adaptive suggestions based on your energy.\n\nCore screen: an intentional dashboard with one active task, a quick capture tool, and a weekly reflection.';
    } else if (lower.includes('explain')) {
      reply = 'Send me the topic you want explained, and tell me the audience or detail level. I can give you a simple overview, a visual analogy, a beginner’s guide, or an in-depth technical breakdown.';
    } else if (lower.includes('image') || lower.includes('photo')) {
      reply = 'I can help interpret the image you attach. After uploading, describe what you’d like to understand: main subject, text, layout, problems, or suggested improvements.';
    } else {
      reply = `I’m ready to work with that.\n\nBased on “${prompt}”, I’d approach it in three steps: clarify the desired outcome, organize the key constraints, then create a practical first draft. Share any extra context and I’ll tailor the result.`;
    }
    bubble.textContent = reply;
    saveConversation();
  }, 850);
}

function sendPrompt(prompt) {
  const clean = prompt.trim();
  if (!clean) return;
  addMessage(clean, 'user');
  input.value = '';
  resizeInput();
  createReply(clean);
  saveConversation();
}

form.addEventListener('submit', event => {
  event.preventEvent;
});
form.onsubmit = event => {
  event.preventDefault();
  sendPrompt(input.value);
};

input.addEventListener('input', resizeInput);
input.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    sendPrompt(input.value);
  }
});

$('.suggestions').addEventListener('click', event => {
  const button = event.target.closest('[data-prompt]');
  if (button) sendPrompt(button.dataset.prompt);
});

function startNewChat() {
  messages.innerHTML = '';
  welcome.style.display = '';
  input.value = '';
  document.querySelectorAll('.history-item').forEach(item => item.classList.remove('active'));
  chat.scrollTop = 0;
}
$('#newChat').addEventListener('click', startNewChat);
$('#newChatButton').addEventListener('click', startNewChat);

document.querySelectorAll('.history-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.history-item').forEach(entry => entry.classList.remove('active'));
    item.classList.add('active');
    const stored = conversations[item.dataset.chat];
    welcome.style.display = 'none';
    messages.innerHTML = stored || '';
    if (!stored) addMessage(`This is a new view for “${item.dataset.chat}”. Ask me anything to continue.`, 'assistant');
    closeSidebar();
  });
});

$('#toolToggle').addEventListener('click', event => {
  event.stopPropagation();
  toolsPanel.classList.toggle('open');
});

document.addEventListener('click', event => {
  if (!toolsPanel.contains(event.target) && event.target !== $('#toolToggle')) toolsPanel.classList.remove('open');
});

document.querySelectorAll('[data-tool]').forEach(button => {
  button.addEventListener('click', () => {
    const tool = button.dataset.tool;
    toolsPanel.classList.remove('open');
    if (tool === 'Analyze image') fileInput.click();
    else if (tool === 'Search') {
      input.value = 'Search the web for ';
      input.focus();
      resizeInput();
    } else if (tool === 'Write') {
      input.value = 'Help me write ';
      input.focus();
      resizeInput();
    } else {
      input.value = 'Help me code ';
      input.focus();
      resizeInput();
    }
  });
});

$('#uploadBtn').addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => {
  const file = fileInput.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    addMessage(file.name, 'user', reader.result);
    createReply('Analyze this image: ' + file.name);
  };
  reader.readAsDataURL(file);
  fileInput.value = '';
});

const micBtn = $('#micBtn');
if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new Recognition();
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.addEventListener('result', event => {
    let transcript = '';
    for (let i = event.resultIndex; i < event.results.length; i++) transcript += event.results[i][0].transcript;
    input.value = transcript;
    resizeInput();
  });
  recognition.addEventListener('end', () => micBtn.classList.remove('listening'));
  micBtn.addEventListener('click', () => {
    micBtn.classList.add('listening');
    recognition.start();
  });
} else {
  micBtn.title = 'Voice input is not supported in this browser';
  micBtn.addEventListener('click', () => alert('Voice input is not supported in this browser. Try Chrome or Edge.'));
}

const sidebar = $('#sidebar');
const backdrop = $('#sidebarBackdrop');
function openSidebar() { sidebar.classList.add('open'); backdrop.classList.add('open'); }
function closeSidebar() { sidebar.classList.remove('open'); backdrop.classList.remove('open'); }
$('#menuBtn').addEventListener('click', openSidebar);
$('#closeSidebar').addEventListener('click', closeSidebar);
backdrop.addEventListener('click', closeSidebar);

document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLower && event.key.toLower() === 'k') {
    event.preventDefault();
    startNewChat();
    input.focus();
  }
});
resizeInput();
