import React, { useState, useEffect, useRef } from "react";

export default function App() {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [autoMode, setAutoMode] = useState(false);
  const [translated, setTranslated] = useState(""); 
  const [category, setCategory] = useState("inspire");
  const intervalRef = useRef(null);

  const gradients = [
    "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
    "linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)",
    "linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)",
    "linear-gradient(135deg, #fdcbf1 0%, #e6dee9 100%)",
    "linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)",
  ];

  const categories = [
    { value: "inspire", label: "Motivational" },
    { value: "happiness", label: "Happy" },
    { value: "sad", label: "Sad" },
    { value: "love", label: "Love" },
    { value: "wisdom", label: "Wisdom" },
    { value: "funny", label: "Funny" },
    { value: "life", label: "Life" },
    { value: "success", label: "Success" },
    { value: "friendship", label: "Friendship" },
    { value: "inspirational", label: "Inspirational" },
    { value: "romance", label: "Romance" },
    { value: "adventure", label: "Adventure" },
    { value: "philosophy", label: "Philosophy" },
    { value: "gratitude", label: "Gratitude" },
    { value: "spiritual", label: "Spiritual" },
  ];

  async function fetchQuote() {
    try {
      setLoading(true);
      setError("");

      let url = `https://api.quotable.io/random`;
      if (category && category !== "inspire") {
        url = `https://api.quotable.io/random?tags=${category}`;
      }

      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch quote");
      const data = await res.json();
      setQuote(data);
      setCopied(false);
      setTranslated("");
      translateToHindi(data.content);
    } catch (err) {
      setError("Something went wrong, try again!");
    } finally {
      setLoading(false);
    }
  }

  // Simple Hindi translation
  async function translateToHindi(text) {
    try {
      const res = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
          text
        )}&langpair=en|hi`
      );
      const data = await res.json();

      let simpleHindi = data.responseData.translatedText;

      // Simple replacements for easy reading
      const replacements = {
        "जीवन": "life",
        "प्रेरणा": "motivation",
        "सफलता": "success",
        "दोस्ती": "friendship",
        "प्यार": "love",
        "दुख": "sad",
      };

      Object.keys(replacements).forEach((key) => {
        const regex = new RegExp(key, "g");
        simpleHindi = simpleHindi.replace(regex, replacements[key]);
      });

      // Trim if too long
      if (simpleHindi.length > 100) {
        simpleHindi = simpleHindi.substring(0, 100) + "...";
      }

      setTranslated(simpleHindi);
    } catch (err) {
      console.error("Translation error", err);
    }
  }

  function copyToClipboard() {
    if (!quote) return;
    navigator.clipboard.writeText(
      `"${quote.content}" — ${quote.author}\n(Hindi: ${translated})`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function downloadQuote() {
    if (!quote) return;
    const text = `"${quote.content}" — ${quote.author}\nHindi: ${translated}`;
    const blob = new Blob([text], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "quote.txt";
    link.click();
  }

  function shareOnWhatsApp() {
    if (!quote) return;
    const text = `"${quote.content}" — ${quote.author}\nHindi: ${translated}`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  }

  function toggleAutoMode() {
    if (autoMode) {
      clearInterval(intervalRef.current);
      setAutoMode(false);
    } else {
      fetchQuote();
      intervalRef.current = setInterval(fetchQuote, 10000);
      setAutoMode(true);
    }
  }

  function speakBoth() {
    if (!quote) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const en = new SpeechSynthesisUtterance(
      `"${quote.content}" by ${quote.author}`
    );
    en.lang = "en-US";
    en.rate = 1;
    const hi = new SpeechSynthesisUtterance(translated || "");
    hi.lang = "hi-IN";
    hi.rate = 1;
    synth.speak(en);
    if (translated) setTimeout(() => synth.speak(hi), 1500);
  }

  function speakHindiOnly() {
    if (!translated) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const hi = new SpeechSynthesisUtterance(translated);
    hi.lang = "hi-IN";
    hi.rate = 1;
    synth.speak(hi);
  }

  useEffect(() => {
    return () => clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    fetchQuote();
  }, [category]);

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: gradients[Math.floor(Math.random() * gradients.length)],
      }}
    >
      <div className="bg-white/90 backdrop-blur-md rounded-3xl p-6 max-w-md w-full text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-3">
          💡 Random Quote Generator
        </h1>

        {/* Category Dropdown */}
        <div className="mb-5 flex justify-center">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-44 p-2 rounded-xl bg-gray-50 border border-gray-300 text-gray-700 font-semibold focus:outline-none"
          >
            {categories.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        {loading && <p className="text-gray-500 mb-3">Loading...</p>}
        {error && <p className="text-red-500 mb-3">{error}</p>}

        {quote && !loading && (
          <>
            <p className="text-base text-gray-700 italic mb-2">"{quote.content}"</p>
            {translated && (
              <p className="text-sm text-green-700 italic font-semibold mb-2">
                👉 {translated}
              </p>
            )}
            <p className="text-gray-600 font-medium mb-5">— {quote.author}</p>
          </>
        )}

        {/* Buttons */}
        <div className="flex flex-wrap justify-center gap-2">
          <button className="btn-neumorphic mr-1 bg-blue-500 text-white" onClick={fetchQuote}>🔄 New</button>
          <button className="btn-neumorphic mr-1 bg-green-500 text-white" onClick={copyToClipboard}>📋 {copied ? "Copied!" : "Copy"}</button>
          <button className="btn-neumorphic mr-1 bg-purple-500 text-white" onClick={downloadQuote}>⬇️ Download</button>
          <button className="btn-neumorphic mr-1 bg-teal-500 text-white" onClick={shareOnWhatsApp}>💬 WhatsApp</button>
          <button className={`btn-neumorphic mr-1 ${autoMode ? "bg-red-500 text-white" : "bg-orange-500 text-white"}`} onClick={toggleAutoMode}>
            {autoMode ? "⏹ Stop" : "⏱ Auto"}
          </button>
          <button className="btn-neumorphic mr-1 bg-indigo-500 text-white" onClick={speakBoth}>🔊 Both</button>
          <button className="btn-neumorphic mr-1 bg-pink-500 text-white" onClick={speakHindiOnly}>🔊 Hindi</button>
        </div>
      </div>

      {/* Styles */}
      <style jsx>{`
        .btn-neumorphic {
          border: none;
          border-radius: 9999px;
          padding: 12px 20px;
          font-weight: 600;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}
