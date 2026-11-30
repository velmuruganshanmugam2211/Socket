import { useEffect, useRef, useState } from "react";

// Message Type
type Message = {
  text: string;
  sender: "user" | "server";
};

function App() {
  const socketRef = useRef<WebSocket | null>(null);

  const [message, setMessage] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<string>("Connecting...");

  // WebSocket Connection
  useEffect(() => {
    const socket = new WebSocket("ws://localhost:3031");

    socketRef.current = socket;

    socket.onopen = () => {
      console.log("Connected to WebSocket Server");
      setStatus("Online");
    };

    // Receive Message
    socket.onmessage = (event: MessageEvent) => {
      console.log("Server:", event.data);

      setMessages((prev) => [
        ...prev,
        { text: String(event.data), sender: "server" }
      ]);
    };

    // Connection Closed
    socket.onclose = () => {
      console.log("WebSocket Disconnected");
      setStatus("Disconnected");
    };

    // Connection Error
    socket.onerror = (error: Event) => {
      console.log("WebSocket Error:", error);
      setStatus("Error");
    };

    // Cleanup
    return () => {
      socket.close();
      socketRef.current = null;
    };
  }, []);

  // Send Message
  const handleSend = () => {
    if (!message.trim()) return;

    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(message);

      setMessages((prev) => [
        ...prev,
        { text: message, sender: "user" }
      ]);

      setMessage("");
    }
  };

  return (
    <div className="min-h-screen bg-[#edf2f5] flex items-center justify-center p-4">

      <div className="w-full max-w-md h-[580px] bg-white rounded-xl shadow-lg overflow-hidden flex flex-col">

        {/* Header */}
        <div className="bg-[#4A90E2] px-6 py-10 text-center">
          <h1 className="text-3xl font-bold text-white">
            WebSocket Chat
            <br />
            Application
          </h1>

          <p className="text-sm text-blue-100 mt-2">
            ● {status}
          </p>
        </div>

        {/* Chat Body */}
        <div className="flex-1 bg-[#f7f9fb] p-5 overflow-y-auto space-y-3">

          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${
                msg.sender === "user"
                  ? "justify-end"
                  : "justify-start"
              }`}
            >
              <div
                className={`max-w-[80%] px-4 py-3 rounded-xl text-sm ${
                  msg.sender === "user"
                    ? "bg-blue-500 text-white"
                    : "bg-white border border-gray-200 text-gray-700"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

        </div>

        {/* Message Input */}
        <div className="p-3 border-t border-gray-200 bg-white">
          <div className="flex items-center gap-2">

            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSend();
              }}
              placeholder="Type your message here..."
              className="flex-1 min-w-0 border border-gray-300 rounded-lg px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <button
              type="button"
              onClick={handleSend}
              disabled={status !== "Online"}
              className="bg-[#4A90E2] hover:bg-blue-600 disabled:opacity-50 text-white font-medium px-6 py-3 rounded-lg text-sm transition-colors"
            >
              Send
            </button>

          </div>
        </div>

      </div>
    </div>
  );
}

export default App;
