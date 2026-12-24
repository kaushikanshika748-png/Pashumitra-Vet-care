const Medicine = require("../models/Medicine");
const Veterinarian = require("../models/Veterinarian");

// AI Veterinary Assistant "Chat with Me"
exports.sendMessage = async (req, res) => {
  try {
    const { message, language } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, error: "Please provide a message" });
    }

    const text = message.toLowerCase().trim();
    const isHindi = language === "hi" || /[\u0900-\u097F]/.test(message);

    let reply = "";
    let actionType = "general";
    let actionPayload = null;

    // 1. Emergency Warning Triage
    if (text.includes("poison") || text.includes("severe bleeding") || text.includes("choking") || text.includes("ज़हर") || text.includes("खून") || text.includes("सांस नहीं")) {
      reply = isHindi
        ? "⚠️ **आपातकालीन चेतावनी:** यह लक्षण गंभीर प्रतीत होता है! कृपया घरेलू उपचार का इंतज़ार न करें। तुरंत निकटतम पंजीकृत पशु चिकित्सक या पशु चिकित्सालय से संपर्क करें।"
        : "⚠️ **EMERGENCY WARNING:** This condition appears severe! Do not wait for home remedies. Please contact a registered veterinarian or animal hospital immediately.";
      actionType = "emergency";
    }
    // 2. Cow / Cattle fever / not eating
    else if (text.includes("cow") || text.includes("गाय") || text.includes("खाना नहीं") || text.includes("vomit") || text.includes("fever") || text.includes("बुखार") || text.includes("भूख")) {
      reply = isHindi
        ? "पशुओं में भूख न लगना और बुखार कई कारणों से हो सकता है, जैसे कि मैस्टाइटिस (थानैला), मौसमी संक्रमण या पेट की समस्या। \n\nसुझाव:\n1. पशु का तापमान मापें (सामान्य: 101.5°F - 102.5°F)\n2. ताज़ा पानी दें और छायादार स्थान पर रखें\n3. सटीक निदान और एंटीबायोटिक खुराक के लिए डॉक्टर से परामर्श करें।"
        : "Loss of appetite and fever in cattle can stem from mastitis, seasonal infection, or ruminal acidosis.\n\nRecommended steps:\n1. Check rectal temperature (Normal: 101.5°F - 102.5°F)\n2. Provide clean fresh water and shade\n3. Book an online tele-consultation with a large-animal vet for proper medication.";
      actionType = "symptom_triage";
      actionPayload = { suggestBooking: true };
    }
    // 3. Find medicine
    else if (text.includes("medicine") || text.includes("dawa") || text.includes("दवा") || text.includes("ivermectin") || text.includes("amoxicillin")) {
      reply = isHindi
        ? "आप पशुमित्र के 'दवा खोजें' (Find Medicine) मॉड्यूल का उपयोग करके अपने नजदीकी सप्लायरों के पास दवाओं का लाइव स्टॉक देख सकते हैं और होम डिलीवरी ऑर्डर कर सकते हैं।"
        : "You can find medicines with real-time pharmacy inventory on our 'Find Medicine' map. You can also order directly for home delivery or store pickup.";
      actionType = "medicine_search";
    }
    // 4. Find or book vet
    else if (text.includes("doctor") || text.includes("vet") || text.includes("डॉक्टर") || text.includes("अपॉइंटमेंट") || text.includes("book")) {
      reply = isHindi
        ? "आप पशुमित्र पर योग्य पशु चिकित्सकों की सूची देख सकते हैं, उनकी विशेषज्ञता (गाय/भैंस, पालतू कुत्ते-बिल्लियाँ) चुन सकते हैं और तुरंत ऑनलाइन या क्लीनिक अपॉइंटमेंट बुक कर सकते हैं।"
        : "You can discover verified veterinarians nearby, view their consultation fees and slots, and book instant tele-consultations or clinic visits.";
      actionType = "vet_booking";
    }
    // 5. Default
    else {
      reply = isHindi
        ? `नमस्ते! मैं पशुमित्र एआई सहायक हूँ। मैं आपको पशु स्वास्थ्य, केस-शीट डिजिटलीकरण, नजदीकी डॉक्टर ढूंढने और दवाओं की उपलब्धता में मदद कर सकता हूँ। आप मुझसे बोलकर भी पूछ सकते हैं!`
        : `Hello! I am the Pashumitra Veterinary Assistant. I can assist you with animal health guidance, finding verified doctors, checking live medicine stock, and case sheet OCR. Feel free to speak via microphone!`;
    }

    res.json({
      success: true,
      reply,
      isHindi,
      actionType,
      actionPayload,
      disclaimer: isHindi
        ? "पशुमित्र एआई सुझाव केवल सूचनात्मक हैं और पेशेवर पशु चिकित्सा निदान का विकल्प नहीं हैं।"
        : "AI-assisted information only, not a veterinary medical prescription."
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
