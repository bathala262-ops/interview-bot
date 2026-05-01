console.log("✅ AI Copilot Loaded");

// ================= FLOATING BUTTON =================
const dot = document.createElement("div");
dot.innerText = "AI";

Object.assign(dot.style, {
  position: "fixed",
  bottom: "20px",
  right: "20px",
  width: "30px",
  height: "30px",
  background: "rgba(0, 0, 0, 0.5)",
  color: "white",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  borderRadius: "50%",
  cursor: "pointer",
  zIndex: "999999",
  fontWeight: "bold",
  boxShadow: "rgba(0, 0, 0, 0)"
});

document.body.appendChild(dot);


// ================= PANEL =================
const panel = document.createElement("div");

Object.assign(panel.style, {
  position: "fixed",
  top: "0",
  right: "0",
  width: "360px",
  height: "100%",
  background: "rgba(0, 0, 0, 0.06)",
  backdropFilter: "blur(0.7px)",
  color: "black",
  zIndex: "999999",
  transform: "translateX(100%)",
  transition: "0.3s ease",
  display: "flex",
  flexDirection: "column"
});

panel.innerHTML = `
  <!-- HEADER -->
  <div style="padding:10px; display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.1)">
    <span style="font-weight:bold;">GANI Copilot</span>
    <div>
      <button id="micBtn">🎤</button>
      <button id="closePanel">✕</button>
    </div>
  </div>

  <!-- CHAT -->
  <div id="chat" style="flex:1; overflow:auto; padding:10px; display:flex; flex-direction:column;"></div>

  <!-- INPUT AREA -->
  <div style="padding:10px; position:relative;">

    <textarea id="question"
      placeholder="Ask something..."
      style="width:100%; height:60px; border-radius:8px; padding:8px;"></textarea>

    <!-- ACTION ROW -->
    <div style="display:flex; gap:6px; margin-top:6px;">

      <button id="plusBtn"
        style="width:45px; font-size:18px; background:rgba(255,255,255,0.08);">
        ➕
      </button>

      <button id="askBtn" style="flex:1;">Send</button>
    </div>

    <!-- ATTACH MENU -->
    <div id="attachMenu"
      style="
        position:absolute;
        bottom:85px;
        left:10px;

        width:180px;

        background:rgba(0,0,0,0.85);
        border:1px solid rgba(255,255,255,0.1);

        border-radius:12px;

        display:none;
        flex-direction:column;

        overflow:hidden;
      ">

      <button id="uploadFileBtn"
        style="padding:10px; text-align:left; background:none; border:none; color:white; cursor:pointer;">
        📎 Add File
      </button>

      <button id="uploadImageBtn"
        style="padding:10px; text-align:left; background:none; border:none; color:white; cursor:pointer;">
        🖼 Add Photo
      </button>

    </div>

    <input type="file" id="fileInput" hidden />
    <input type="file" id="imageInput" accept="image/*" hidden />

  </div>
`;
document.body.appendChild(panel);


// ================= ELEMENTS (SAFE INIT) =================
let micBtn, askBtn, inputBox, chatBox;

setTimeout(() => {
  micBtn = document.getElementById("micBtn");
  askBtn = document.getElementById("askBtn");
  inputBox = document.getElementById("question");
  chatBox = document.getElementById("chat");

  initEvents();
  initAttachMenu();
}, 100);


// ================= OPEN / CLOSE =================
dot.onclick = () => panel.style.transform = "translateX(0)";

document.addEventListener("click", (e) => {
  if (e.target.id === "closePanel") {
    panel.style.transform = "translateX(100%)";
  }
});

// optional auto open
setTimeout(() => {
  panel.style.transform = "translateX(0)";
}, 1500);


// ================= EVENTS =================
function initEvents() {
  if (askBtn) askBtn.addEventListener("click", ask);

  // ENTER KEY SUPPORT
  if (inputBox) {
    inputBox.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        ask();
      }
    });
  }

  // VOICE BUTTON
  if (micBtn) {
    micBtn.addEventListener("click", () => {
      if (!isListening) startVoice();
      else stopVoice();
    });
  }
}


// ================= CHAT =================
function addMessage(text, type) {
  const msg = document.createElement("div");

  msg.style.margin = "8px 0";
  msg.style.padding = "8px";
  msg.style.borderRadius = "8px";
  msg.style.maxWidth = "85%";

  if (type === "user") {
    msg.style.background = "#6366f1";
    msg.style.alignSelf = "flex-end";
  } else {
    msg.style.background = "rgba(0, 0, 0, 0.4";
    msg.style.alignSelf = "flex-start";
  }

  msg.textContent = text;

  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;

  return msg;
}


// ================= ASK =================
async function ask() {
  const text = inputBox.value.trim();
  if (!text) return;

  addMessage(text, "user");
  inputBox.value = "";

  const botMsg = addMessage("", "bot");

  try {
    const res = await fetch("http://127.0.0.1:8000/ask", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({ text })
    });

    const data = await res.json();
    streamText(botMsg, data.answer || "No response");

  } catch {
    botMsg.textContent = "❌ Backend error";
  }
}


// ================= STREAMING =================
function streamText(el, text) {
  el.textContent = "";

  let i = 0;

  const t = setInterval(() => {
    if (i < text.length) {
      el.textContent += text[i];
      i++;
    } else {
      clearInterval(t);
    }
  }, 20);
}
function initAttachMenu() {

  const plusBtn = document.getElementById("plusBtn");
  const menu = document.getElementById("attachMenu");

  const fileInput = document.getElementById("fileInput");
  const imageInput = document.getElementById("imageInput");
  if (!plusBtn || !menu) return;

  plusBtn.onclick = () => {
    menu.style.display = menu.style.display === "flex" ? "none" : "flex";
  };

  document.getElementById("uploadFileBtn").onclick = () => fileInput.click();
  document.getElementById("uploadImageBtn").onclick = () => imageInput.click();

  fileInput.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    addMessage("📎 " + file.name, "user");

    const fd = new FormData();
    fd.append("file", file);

    try {
      const res = await fetch("http://127.0.0.1:8000/upload-file", {
        method: "POST",
        body: fd
      });

      const data = await res.json();
      addMessage(data.response || "File uploaded", "bot");

    } catch {
      addMessage("❌ File upload failed", "bot");
    }
  };

  imageInput.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    addMessage("🖼 " + file.name, "user");

    const fd = new FormData();
    fd.append("image", file);

    try {
      const res = await fetch("http://127.0.0.1:8000/upload-image", {
        method: "POST",
        body: fd
      });

      const data = await res.json();
      addMessage(data.response || "Image processed", "bot");

    } catch {
      addMessage("❌ Image upload failed", "bot");
    }
  };
}

// ================= VOICE =================
// ================= VOICE AUTO MODE =================

// ================= SMART VOICE (FIXED) =================
let recognition;
let isListening = false;
let silenceTimer;
let finalTextBuffer = "";

// ================= INIT VOICE =================
function initVoice() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    console.warn("❌ Speech not supported");
    return false;
  }

  recognition = new SpeechRecognition();

  recognition.lang = "en-US";
  recognition.continuous = true;
  recognition.interimResults = true;

  recognition.onresult = (event) => {
    let interim = "";
    let finalText = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const res = event.results[i][0];

      if (event.results[i].isFinal) {
        finalText += res.transcript;
      } else {
        interim += res.transcript;
      }
    }

    finalTextBuffer += finalText;

    const full = finalTextBuffer + interim;

    const input = document.getElementById("question");
    if (input) input.value = full;

    // reset silence timer
    clearTimeout(silenceTimer);

    silenceTimer = setTimeout(() => {
      autoStopAndSend(full);
    }, 1200);
  };

  recognition.onerror = (e) => {
    console.error("Mic error:", e.error);
    stopVoice();
  };

  recognition.onend = () => {
    if (isListening) {
      recognition.start(); // auto restart
    }
  };

  return true;
}


// ================= START VOICE =================
function startVoice() {
  if (!recognition) {
    const ok = initVoice();
    if (!ok) return;
  }

  try {
    recognition.start();
    isListening = true;
    updateMicUI();
  } catch (e) {
    console.warn("Start error:", e);
  }
}


// ================= STOP VOICE =================
function stopVoice() {
  try {
    if (recognition) recognition.stop();
  } catch {}

  isListening = false;
  clearTimeout(silenceTimer);
  updateMicUI();
}


// ================= AUTO PROCESS =================
function autoStopAndSend(text) {
  stopVoice();

  const cleaned = text.trim();

  if (cleaned.length < 4) return;

  // simple intelligence detection
  const keywords = [
    "what", "why", "how", "explain",
    "tell", "difference", "define", "describe"
  ];

  const isQuestion = keywords.some(k => cleaned.toLowerCase().includes(k));

  if (isQuestion || cleaned.length > 10) {
    if (typeof ask === "function") ask();
  }

  finalTextBuffer = "";
}


// ================= UI UPDATE =================
function updateMicUI() {
  const micBtn = document.getElementById("micBtn");

  if (!micBtn) return;

  micBtn.innerText = isListening ? "⏹ Listening..." : "🎤 Speak";
}


// ================= SAFE BUTTON BINDING =================
function bindMicButton() {
  const micBtn = document.getElementById("micBtn");

  if (!micBtn) {
    setTimeout(bindMicButton, 300); // retry until DOM ready
    return;
  }

  micBtn.onclick = () => {
    if (!isListening) startVoice();
    else stopVoice();
  };
}

// start binding after load
document.addEventListener("DOMContentLoaded", bindMicButton);