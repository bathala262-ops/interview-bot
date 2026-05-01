chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "ASK_AI") {

    (async () => {
      try {
        const res = await fetch("http://127.0.0.1:8000/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: msg.text })
        });

        const data = await res.json();

        sendResponse({
          answer: data.answer || "No response"
        });

      } catch (err) {
        console.error(err);
        sendResponse({
          answer: "❌ Backend error"
        });
      }
    })();

    return true;
  }
});