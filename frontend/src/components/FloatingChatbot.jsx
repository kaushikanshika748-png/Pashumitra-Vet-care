import React, { useState, useEffect, useRef } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { api } from "../services/api";
import { MessageSquare, Mic, MicOff, Volume2, VolumeX, Send, X, Bot, User, Sparkles, AlertTriangle } from "lucide-react";

export default function FloatingChatbot({ setActiveTab }) {
  const { language, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: language === "hi"
        ? "नमस्ते! मैं पशुमित्र एआई सहायक हूँ। आप मुझसे अपने पशु के लक्षण, दवाइयों की उपलब्धता या डॉक्टर खोजने के बारे में पूछ सकते हैं। आप माइक दबाकर बोल भी सकते हैं!"
        : "Hello! I am the Pashumitra Veterinary Assistant. Ask me about animal symptoms, medicine stock, or booking registered veterinarians. Tap the mic to speak!",
      isHindi: language === "hi"
    }
  ]);
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [voiceReplyEnabled, setVoiceReplyEnabled] = useState(true);
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Initialize Web Speech API for Voice Input
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = language === "hi" ? "hi-IN" : "en-IN";

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = (e) => {
        console.warn("Speech recognition error:", e.error);
        setIsListening(false);
      };
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInput(transcript);
          handleSend(transcript);
        }
      };

      recognitionRef.current = recognition;
    }
  }, [language]);

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Please type your query.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.lang = language === "hi" ? "hi-IN" : "en-IN";
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.warn("Speech error:", err);
      }
    }
  };

  const speakText = (text, isHindi) => {
    if (!voiceReplyEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel(); // stop previous
    const cleanText = text.replace(/[*_#`]/g, "");
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = isHindi ? "hi-IN" : "en-US";
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (userText) => {
    const textToSend = userText || input;
    if (!textToSend.trim()) return;

    const newMsg = { role: "user", content: textToSend };
    setMessages((prev) => [...prev, newMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await api.sendChatMessage(textToSend, language);
      if (res.success) {
        const assistantMsg = {
          role: "assistant",
          content: res.reply,
          isHindi: res.isHindi,
          actionType: res.actionType,
          disclaimer: res.disclaimer
        };
        setMessages((prev) => [...prev, assistantMsg]);
        speakText(res.reply, res.isHindi);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I am having trouble answering right now. Please check your network or try again.",
          isHindi: false
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const sampleChips = language === "hi" ? [
    "मेरी गाय को बुखार है और खाना नहीं खा रही",
    "नजदीकी डॉक्टर खोजें",
    "मैस्टाइटिस की दवा कहाँ मिलेगी?",
    "कुत्ते को खुजली और बाल झड़ रहे हैं"
  ] : [
    "My cow has fever and is not eating",
    "Find large animal vet near me",
    "Where can I get Amoxicillin Bolus?",
    "Dog has severe mange and itching"
  ];

  return (
    <>
      {/* Floating Trigger Button */}
      <div className="fixed bottom-6 right-6 z-40 flex items-center gap-3">
        {!isOpen && (
          <div
            onClick={() => setIsOpen(true)}
            className="hidden sm:flex items-center gap-2 px-3 py-2 bg-white text-slate-800 rounded-full shadow-lg border border-slate-200 text-xs font-bold cursor-pointer hover:shadow-xl transition soft-pulse"
          >
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>🐾 {language === "hi" ? "मुझसे बात करें!" : "Chat with me!"}</span>
          </div>
        )}

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-14 h-14 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-700 text-white flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition cursor-pointer border-2 border-white"
          title={t("chatWithMe")}
        >
          {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
        </button>
      </div>

      {/* Chat Widget Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-4 sm:right-6 w-[92vw] sm:w-[420px] h-[560px] max-h-[82vh] bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 flex flex-col overflow-hidden text-xs">
          
          {/* Top Bar */}
          <div className="bg-gradient-to-r from-emerald-700 to-teal-700 text-white px-4 py-3 flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-base">
                🐾
              </div>
              <div>
                <h4 className="font-bold text-sm leading-tight">{t("aiAssistantTitle")}</h4>
                <span className="text-[10px] text-emerald-200 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span> Online • Voice Enabled (EN/HI)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setVoiceReplyEnabled(!voiceReplyEnabled)}
                className={`p-1.5 rounded-lg hover:bg-white/15 transition ${voiceReplyEnabled ? "text-emerald-200" : "text-white/50"}`}
                title={voiceReplyEnabled ? "Voice Output ON" : "Voice Output MUTED"}
              >
                {voiceReplyEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/15 transition text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex gap-2.5 ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.role === "assistant" && (
                  <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                    AI
                  </div>
                )}

                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 shadow-2xs leading-relaxed whitespace-pre-wrap ${
                    m.role === "user"
                      ? "bg-emerald-600 text-white rounded-tr-xs"
                      : "bg-white text-slate-800 border border-slate-200 rounded-tl-xs"
                  }`}
                >
                  <p>{m.content}</p>

                  {/* Action Link shortcuts */}
                  {m.actionType === "medicine_search" && (
                    <button
                      onClick={() => { setActiveTab("medicines"); setIsOpen(false); }}
                      className="mt-2 inline-flex items-center gap-1 px-3 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold rounded-md text-[11px] transition"
                    >
                      💊 {t("qaFindMedicine")} →
                    </button>
                  )}

                  {m.actionType === "vet_booking" && (
                    <button
                      onClick={() => { setActiveTab("vets"); setIsOpen(false); }}
                      className="mt-2 inline-flex items-center gap-1 px-3 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold rounded-md text-[11px] transition"
                    >
                      🩺 {t("qaFindVet")} →
                    </button>
                  )}

                  {m.disclaimer && (
                    <p className="mt-2 pt-1.5 border-t border-slate-100 text-[10px] text-slate-400 italic">
                      {m.disclaimer}
                    </p>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-2 items-center text-slate-400 text-xs pl-2">
                <div className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce" />
                <div className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce delay-100" />
                <div className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce delay-200" />
                <span>Pashumitra AI is thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Prompt Chips */}
          <div className="px-3 py-2 bg-slate-100 border-t border-slate-200 overflow-x-auto flex gap-1.5 whitespace-nowrap scrollbar-none">
            {sampleChips.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(chip)}
                className="px-2.5 py-1 rounded-full bg-white border border-slate-300 text-slate-700 hover:bg-emerald-50 hover:border-emerald-400 text-[10px] font-medium transition"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Voice Listening Banner */}
          {isListening && (
            <div className="bg-rose-50 border-t border-rose-200 px-3 py-1.5 text-rose-700 flex items-center justify-between text-[11px] font-semibold animate-pulse">
              <span className="flex items-center gap-1.5">
                <Mic className="w-3.5 h-3.5 text-rose-600" /> {t("listening")} ({language === "hi" ? "हिन्दी" : "English"})
              </span>
              <button onClick={toggleVoiceInput} className="text-rose-600 underline text-[10px]">Stop</button>
            </div>
          )}

          {/* Input Box */}
          <div className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2">
            <button
              onClick={toggleVoiceInput}
              className={`p-2 rounded-xl transition ${
                isListening
                  ? "bg-rose-600 text-white animate-pulse"
                  : "bg-slate-100 text-slate-700 hover:bg-emerald-100 hover:text-emerald-700"
              }`}
              title={t("voiceInputBtn")}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder={t("askAnything")}
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-600 focus:bg-white transition"
            />

            <button
              onClick={() => handleSend()}
              disabled={!input.trim()}
              className="p-2 rounded-xl bg-emerald-600 text-white disabled:opacity-40 hover:bg-emerald-700 transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
