window.addEventListener("DOMContentLoaded", () => {
  const chat = document.getElementById("chat");
  const message = document.getElementById("message");
  const status = document.getElementById("status");

  const WORKER_URL =
    "https://jarvis-ai.j28857176.workers.dev";

  async function sendMessage() {
    const text = message.value.trim();
    if (!text) return;

    chat.textContent = "YOU: " + text;
    message.value = "";
    status.textContent = "JARVIS THINKING...";

    try {
      const response = await fetch(WORKER_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: text })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.reply || "Server error " + response.status);
      }

      const reply = data.reply || "No reply received.";

      chat.textContent += "\n\nJARVIS: " + reply;

      if (data.audio) {
        const audio = new Audio(
          "data:audio/mp3;base64," + data.audio
        );
        await audio.play();
      }

      status.textContent = "SYSTEM ONLINE";

    } catch (error) {
      console.error(error);
      chat.textContent += "\n\nJARVIS: " + error.message;
      status.textContent = "CONNECTION ERROR";
    }
  }

  function listen() {
    const Recognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!Recognition) {
      status.textContent = "MIC  NOT SUPPORTED";
      return;
    }

    const recognition = new Recognition();

    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    status.textContent = "LISTENING...";

    recognition.onresult = event => {
      message.value =
        event.results[0][0].transcript;
      sendMessage();
    };

    recognition.onerror = event => {
      status.textContent = "MIC ERROR : " + event.error;
    };

    recognition.onend = () => {
      if (status.textContent === "LISTENING...") {
        status.textContent = "SYSTEM ONLINE";
      }
    };

    recognition.start();
  }

  window.sendMessage = sendMessage;
  window.listen = listen;

  status.textContent = "SYSTEM ONLINE";
});