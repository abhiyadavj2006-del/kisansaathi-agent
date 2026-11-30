"use strict";
/* ============================================================================
   KisanSaathi Agent — decision engine (REFERENCE implementation, mirrors the
   shipped app index.html exactly — same knowledge base, same thresholds,
   same rules). StudentChakra Agentic-AI Hackathon (#2) — Team Abhi Yadav (solo)
   ----------------------------------------------------------------------------
   HONESTY: There is NO LLM in this build. No API key, no model call, no
   network call. Every decision is either a RULE (deterministic lookup /
   threshold) or STRUCTURED SCORING (Hindi phrase substring match against a
   fixed table). The LLM slot is a documented FUTURE step, not a working part.
   This file runs in Node (module.exports) so the same rules are tested
   headlessly; index.html is the shipped app and carries the same logic.
   ============================================================================ */

var KB = {
  wheat: { name: "गेहूं", en: "Wheat", mandi: [["लखनऊ (Lucknow)", 2385], ["कानपुर (Kanpur)", 2360]], issues: [
    { id: "w_rust", symptom: "पत्तों पर नारंगी-पीले धब्बे / फफोले", name: "गेरुआ रोग", en: "Rust", sev: "medium",
      keywords: ["नारंगी", "फफोले", "धब्बे", "पाउडर"],
      clarify: "क्या पत्तों के नीचे नारंगी रंग के फफोले बने हैं और छूने पर नारंगी पाउडर हाथ पर लगता है?",
      yesPhrase: "पत्तों के नीचे नारंगी फफोले हैं और छूने पर नारंगी पाउडर लगता है",
      advice: "प्रभावित पत्तों को हटाकर खेत से दूर नष्ट करें और खेत में पानी खड़ा न होने दें। रोग फैल रहा हो तो फफूंदनाशक का छिड़काव KVK या अधिकृत दवा-विक्रेता से नाम व मात्रा की पुष्टि करके ही करें — बिना पुष्टि के दवा न डालें (गलत दवा से पिछली बार 20% नुकसान हुआ था)।" },
    { id: "w_mildew", symptom: "पत्तों पर सफेद पाउडर जैसी परत", name: "चूर्णिल आसिता", en: "Powdery Mildew", sev: "medium",
      keywords: ["सफेद पाउडर", "पाउडर जैसी", "सफेद परत", "चूर्ण"],
      clarify: "क्या पत्तों पर सफेद पाउडर जैसी परत है, जो उंगली से रगड़ने पर हट जाती है?",
      yesPhrase: "पत्तों पर सफेद पाउडर जैसी परत है जो रगड़ने से हटती है",
      advice: "हवा का प्रवाह बने रहे, इसके लिए घनी बुवाई से बचें और प्रभावित पत्ते हटाएँ। रोग ज़्यादा हो तो सल्फर-आधारित या फफूंदनाशक उपाय की पुष्टि KVK से करके ही अपनाएँ।" },
    { id: "w_nutrient", symptom: "पूरा पौधा पीला, बढ़वार कम", name: "पोषक तत्व की कमी", en: "Nutrient Deficiency", sev: "low",
      keywords: ["पीला पड़ रहा", "पीले पड़", "बढ़वार कम", "पौधा कमजोर", "वृद्धि नहीं"],
      clarify: "क्या पूरा खेत एक समान पीला पड़ रहा है और पौधों की बढ़वार भी रुकी हुई है?",
      yesPhrase: "पूरा खेत पीला पड़ रहा है और बढ़वार कम है, पौधा कमजोर है",
      advice: "यह रोग से ज़्यादा पोषण की कमी लगती है। मिट्टी परीक्षण करवाकर उसी हिसाब से खाद दें; बिना परीक्षण के अतिरिक्त यूरिया न डालें। नमी बनी रहे, इसका ध्यान रखें।" },
    { id: "w_smut", symptom: "बालियों में काले, बदबूदार दाने", name: "कंडुआ / स्मट रोग", en: "Smut", sev: "high",
      keywords: ["काले दाने", "बदबूदार", "बालियों में काले", "काला पाउडर"],
      clarify: "क्या बालियों के दाने काले पड़ गए हैं और उनमें से बदबू आती है?",
      yesPhrase: "बालियों में काले दाने हैं और बदबूदार हैं",
      advice: "रोगग्रस्त बालियों को थैली में बंद करके खेत से बाहर नष्ट करें — उन्हें खेत में न झाड़ें, वरना बीजाणु फैलेंगे। उस खेत का अनाज बीज के रूप में बिल्कुल न रखें। अगले सीज़न में उपचारित बीज ही बोएँ।" },
    { id: "w_termite", symptom: "पौधे सूखकर गिर रहे हैं, जड़ें कटी हुई लगती हैं", name: "दीमक या जड़-कीट", en: "Termite / Root Pest", sev: "medium",
      keywords: ["दीमक", "जड़ कटी", "जड़ें कटी", "सूखकर गिर"],
      clarify: "क्या उखाड़कर देखने पर जड़ें कटी हुई लगती हैं या मिट्टी में दीमक दिखती है?",
      yesPhrase: "जड़ें कटी हुई लगती हैं और दीमक दिख रही है",
      advice: "खेत में हल्की सिंचाई करें — दीमक नमी से दूर भागती है। कच्ची गोबर-खाद का प्रयोग रोकें। कीटनाशक का उपयोग KVK की सलाह से ही करें, अंदाज़ से नहीं।" }
  ]},
  rice: { name: "धान", en: "Rice", mandi: [["लखनऊ (Lucknow)", 2180], ["बाराबंकी (Barabanki)", 2150]], issues: [
    { id: "r_blast", symptom: "पत्तों पर आँख के आकार के भूरे धब्बे", name: "झुलसा रोग", en: "Blast", sev: "high",
      keywords: ["आँख जैसे", "आंख जैसे", "भूरे धब्बे", "नुकीले धब्बे"],
      clarify: "क्या धब्बे आँख के आकार के हैं — बीच में राख-रंग और किनारे भूरे?",
      yesPhrase: "धब्बे आँख जैसे आकार के भूरे धब्बे हैं",
      advice: "खेत में पानी का स्तर बनाए रखें, यूरिया की अतिरिक्त खुराक रोकें। यह तेज़ी से फैलने वाला रोग है — फफूंदनाशक की पुष्टि KVK से तुरंत करें।" },
    { id: "r_bacterial", symptom: "पत्ते किनारों से पीले पड़कर सूख रहे हैं", name: "जीवाणु झुलसा", en: "Bacterial Leaf Blight", sev: "medium",
      keywords: ["किनारों से पीले", "किनारों से सूख", "किनारे सूख", "किनारों से", "पीले पड़"],
      clarify: "क्या पत्ते किनारों से पीले पड़कर अंदर की ओर सूख रहे हैं?",
      yesPhrase: "पत्ते किनारों से पीले पड़कर सूख रहे हैं",
      advice: "खेत का पानी दूसरे खेत में न जाने दें और नाइट्रोजन खाद संतुलित मात्रा में दें। प्रभावित हिस्से पर छिड़काव का निर्णय KVK से पूछकर लें।" },
    { id: "r_hopper", symptom: "पौधों के नीचे छोटे भूरे कीड़े, पौधे झुलसे जैसे", name: "भूरा फुदका", en: "Brown Planthopper", sev: "high",
      keywords: ["भूरे कीड़े", "फुदका", "पौधों के नीचे कीड़े", "झुलसे जैसे"],
      clarify: "क्या पौधों के निचले हिस्से में छोटे भूरे कीड़े (फुदका) झुंड में दिख रहे हैं?",
      yesPhrase: "पौधों के नीचे भूरे कीड़े यानी फुदका दिख रहे हैं",
      advice: "फुदका बहुत तेज़ी से बढ़ता है — खेत के झुलसे हुए घेरे (hopper burn) को नोट करें। कीटनाशक का चुनाव KVK से पूछकर ही करें; गलत या बार-बार एक ही दवा से यह कीट और मज़बूत होता है।" },
    { id: "r_stemrot", symptom: "तना सड़ रहा है, पौधा आसानी से उखड़ जाता है", name: "तना सड़न", en: "Stem Rot", sev: "medium",
      keywords: ["तना सड़", "आसानी से उखड़", "उखड़ जाता", "जड़ सड़"],
      clarify: "क्या तना नीचे से सड़ रहा है और पौधा हल्का खींचने पर आसानी से उखड़ जाता है?",
      yesPhrase: "तना सड़ रहा है और पौधा आसानी से उखड़ जाता है",
      advice: "खेत से कुछ दिन पानी निकालकर मिट्टी सुखाएँ और सड़े पौधे हटाएँ। संतुलित खाद दें; अगले सीज़न में खेत की सफ़ाई पर विशेष ध्यान दें।" },
    { id: "r_zinc", symptom: "पत्ते पीले, पौधे छोटे/बौने रह गए", name: "ज़िंक की कमी", en: "Zinc Deficiency", sev: "low",
      keywords: ["जिंक", "ज़िंक", "बौने पौधे", "पौधे छोटे रह गए", "पीले पड़"],
      clarify: "क्या पत्ते पीले हैं और पौधे बौने/छोटे रह गए हैं, जबकि कोई धब्बा या कीड़ा नहीं दिखता?",
      yesPhrase: "पौधे बौने रह गए हैं, जिंक की कमी लगती है",
      advice: "मिट्टी परीक्षण के आधार पर ज़िंक सल्फेट का प्रयोग करें। यह कमी है, रोग नहीं — इस पर रोग की दवा डालना पैसा बर्बाद करेगा।" }
  ]},
  mustard: { name: "सरसों", en: "Mustard", mandi: [["आगरा (Agra)", 5620], ["कानपुर (Kanpur)", 5580]], issues: [
    { id: "m_aphid", symptom: "पत्तों, तनों व फलियों पर छोटे हरे-काले कीड़े चिपके हैं", name: "माहू", en: "Aphid", sev: "medium",
      keywords: ["माहू", "हरे-काले कीड़े", "कीड़े चिपके", "छोटे कीड़े चिपके"],
      clarify: "क्या पत्तों, तनों और फलियों पर छोटे हरे-काले कीड़े (माहू) चिपके हुए हैं?",
      yesPhrase: "पत्तों और फलियों पर माहू कीड़े चिपके हैं",
      advice: "शुरुआत में नीम-आधारित छिड़काव या तेज़ पानी की बौछार से कीड़े गिराएँ। संख्या बहुत बढ़ गई हो तो कीटनाशक की पुष्टि KVK से करें — फूल आने पर छिड़काव सोचकर करें, मधुमक्खियों का ध्यान रखें।" },
    { id: "m_whiterust", symptom: "पत्तों के नीचे सफेद फफोले, ऊपर पीले धब्बे", name: "सफेद गेरुआ", en: "White Rust", sev: "medium",
      keywords: ["नीचे सफेद फफोले", "सफेद फफोले", "ऊपर पीले धब्बे"],
      clarify: "क्या पत्तों के नीचे सफेद फफोले हैं और उन्हीं के ऊपर पीले धब्बे दिखते हैं?",
      yesPhrase: "पत्तों के नीचे सफेद फफोले हैं और ऊपर पीले धब्बे हैं",
      advice: "प्रभावित पत्ते हटाएँ और खेत में नमी ज़्यादा देर न रहने दें। रोग बढ़े तो फफूंदनाशक की सलाह KVK से लें।" },
    { id: "m_stemrot", symptom: "तने पर सफेद रूई जैसी फफूंद, तना सड़ रहा है", name: "तना सड़न", en: "Stem Rot (Sclerotinia)", sev: "high",
      keywords: ["सफेद रूई", "रूई जैसी फफूंद", "तना सड़"],
      clarify: "क्या तने पर सफेद रूई जैसी फफूंद है और तना अंदर से सड़ रहा है?",
      yesPhrase: "तने पर सफेद रूई जैसी फफूंद है और तना सड़ रहा है",
      advice: "सड़े पौधों को जड़ समेत निकालकर नष्ट करें — खेत में न छोड़ें। यह गंभीर रोग है; इस बार की फसल बचाने और अगली बुवाई की योजना दोनों के लिए KVK से तुरंत संपर्क करें।" },
    { id: "m_sulphur", symptom: "पत्ते पीले, फलियाँ बहुत कम", name: "सल्फर की कमी", en: "Sulphur Deficiency", sev: "low",
      keywords: ["सल्फर", "फलियाँ कम", "फलियाँ बहुत कम"],
      clarify: "क्या पत्ते पीले पड़ रहे हैं और फलियाँ बहुत कम बनी हैं, बिना किसी कीड़े या फफूंद के?",
      yesPhrase: "पत्ते पीले हैं और फलियाँ बहुत कम हैं, सल्फर की कमी लगती है",
      advice: "मिट्टी परीक्षण के आधार पर सल्फर युक्त खाद दें। यह कमी है — इस पर कीट या रोग की दवा डालने से कोई फ़ायदा नहीं होगा।" }
  ]},
  potato: { name: "आलू", en: "Potato", mandi: [["आगरा (Agra)", 1240], ["लखनऊ (Lucknow)", 1310]], issues: [
    { id: "p_late", symptom: "पत्तों पर काले-भूरे धब्बे, पत्ते के नीचे सफेद फफूंद", name: "पिछेती झुलसा", en: "Late Blight", sev: "high",
      keywords: ["काले-भूरे धब्बे", "पत्ते के नीचे सफेद", "सफेद फफूंद", "नीचे सफेद फफूंद"],
      clarify: "क्या पत्तों पर काले-भूरे धब्बे हैं और पत्ते के नीचे सफेद फफूंद दिखती है?",
      yesPhrase: "पत्तों पर काले-भूरे धब्बे हैं और पत्ते के नीचे सफेद फफूंद है",
      advice: "यह सबसे ख़तरनाक आलू-रोग है और दिनों में पूरी फसल ले सकता है। प्रभावित पौधे तुरंत हटाएँ, ऊपर से सिंचाई बंद करें। फफूंदनाशक का छिड़काव KVK से नाम-मात्रा की पुष्टि करके आज ही करें — देर न करें।" },
    { id: "p_early", symptom: "पत्तों पर गोल, छल्लेदार भूरे धब्बे", name: "अगेती झुलसा", en: "Early Blight", sev: "medium",
      keywords: ["छल्लेदार", "गोल धब्बे", "छल्ले वाले"],
      clarify: "क्या धब्बे गोल हैं और उनमें छल्ले (गोल घेरे) बने दिखते हैं?",
      yesPhrase: "पत्तों पर गोल छल्लेदार धब्बे हैं",
      advice: "नीचे के प्रभावित पत्ते हटाएँ और पौधों को संतुलित पोषण दें। रोग बढ़े तो फफूंदनाशक की सलाह KVK से लें।" },
    { id: "p_virus", symptom: "पत्ते मुड़े हुए, पौधा बौना", name: "विषाणु रोग", en: "Virus Disease", sev: "medium",
      keywords: ["पत्ते मुड़े", "मुड़े पत्ते", "पौधा बौना"],
      clarify: "क्या पत्ते मुड़े हुए हैं और पौधा बौना रह गया है, बिना किसी धब्बे के?",
      yesPhrase: "पत्ते मुड़े हुए हैं और पौधा बौना है",
      advice: "विषाणु रोग की कोई दवा नहीं होती — रोगी पौधे उखाड़कर नष्ट करें ताकि फैलाव रुके। यह कीड़ों से फैलता है, इसलिए कीट-नियंत्रण और अगले सीज़न में स्वस्थ बीज-कंद ही असली इलाज है।" },
    { id: "p_tuber", symptom: "भंडार में आलू सड़ रहे हैं, बदबू आ रही है", name: "कंद सड़न", en: "Tuber Rot", sev: "medium",
      keywords: ["आलू सड़", "भंडार में सड़", "कंद सड़", "सड़ने की बदबू"],
      clarify: "क्या भंडार में रखे आलू सड़ रहे हैं और बदबू आ रही है?",
      yesPhrase: "भंडार में आलू सड़ रहे हैं और बदबू आ रही है",
      advice: "सड़े कंद तुरंत अलग करें — एक सड़ा कंद आसपास के स्वस्थ कंद भी सड़ा देता है। भंडार हवादार व सूखा रखें और कंदों को दोबारा छाँटें।" }
  ]},
  tomato: { name: "टमाटर", en: "Tomato", mandi: [["लखनऊ (Lucknow)", 1850], ["मेरठ (Meerut)", 1720]], issues: [
    { id: "t_blight", symptom: "पत्तों पर धब्बे और फलों पर सड़न", name: "झुलसा रोग", en: "Blight", sev: "high",
      keywords: ["फलों पर सड़न", "फल सड़", "पत्तों पर धब्बे और फल"],
      clarify: "क्या पत्तों पर धब्बे के साथ फलों पर भी सड़न दिख रही है?",
      yesPhrase: "पत्तों पर धब्बे हैं और फलों पर सड़न है",
      advice: "सड़े फल व प्रभावित पत्ते तुरंत हटाकर नष्ट करें; पौधों पर ऊपर से पानी न डालें। यह तेज़ फैलने वाला रोग है — फफूंदनाशक की पुष्टि KVK से तुरंत करें।" },
    { id: "t_curl", symptom: "पत्ते मुड़े हुए, पौधा रुका हुआ, फल बहुत कम", name: "पत्ती-मुड़न विषाणु", en: "Leaf Curl Virus", sev: "high",
      keywords: ["पत्ते मुड़", "पत्ती-मुड़न", "फल बहुत कम", "पौधा रुका"],
      clarify: "क्या पत्ते ऊपर की ओर मुड़े हैं, पौधा रुका हुआ है और फल बहुत कम आ रहे हैं?",
      yesPhrase: "पत्ते मुड़े हैं, पौधा रुका हुआ है और फल बहुत कम हैं",
      advice: "इस विषाणु की दवा नहीं है — रोगी पौधे उखाड़कर नष्ट करें। यह सफेद मक्खी से फैलता है, इसलिए उसका नियंत्रण ज़रूरी है; कीटनाशक का चुनाव KVK से पूछकर करें।" },
    { id: "t_borer", symptom: "फलों में छेद, अंदर कीड़ा", name: "फल छेदक कीट", en: "Fruit Borer", sev: "medium",
      keywords: ["फलों में छेद", "फल में छेद", "अंदर कीड़ा", "छेद"],
      clarify: "क्या फलों में छेद हैं और काटने पर अंदर कीड़ा मिलता है?",
      yesPhrase: "फलों में छेद हैं और अंदर कीड़ा है",
      advice: "छेद वाले फल तोड़कर दूर नष्ट करें (खेत में न फेंकें)। नीम-आधारित छिड़काव शुरुआती अवस्था में मदद करता है। कीटनाशक ज़रूरी लगे तो KVK से पुष्टि करें — फल तुड़ाई के समय का ध्यान रखकर ही छिड़काव करें।" },
    { id: "t_wilt", symptom: "स्वस्थ दिखता पौधा अचानक मुरझा गया", name: "उकठा / मुरझान", en: "Wilt", sev: "high",
      keywords: ["अचानक मुरझा", "मुरझा गया", "स्वस्थ पौधा मुरझा"],
      clarify: "क्या पौधा दिखने में स्वस्थ था और अचानक मुरझा गया, पत्ते पीले पड़े बिना?",
      yesPhrase: "स्वस्थ पौधा अचानक मुरझा गया है",
      advice: "मुरझाए पौधे को उखाड़कर तने का निचला हिस्सा काटकर देखें और पौधा खेत से बाहर करें। उसी जगह दोबारा टमाटर न लगाएँ। कारण (फफूंद/जीवाणु) की पक्की पहचान के लिए KVK में नमूना ले जाएँ — अंदाज़ से दवा न डालें।" }
  ]}
};

var SUPPORTED_NAMES = { "गेहूं": "wheat", "गेहूँ": "wheat", "धान": "rice", "सरसों": "mustard", "आलू": "potato", "टमाटर": "tomato" };
var UNSUPPORTED_NAMES = ["मक्का", "गन्ना", "कपास", "चना", "सोयाबीन", "बाजरा", "ज्वार", "प्याज", "मिर्च", "अरहर", "मूंगफली", "सूरजमुखी"];

/* Confidence policy (see ACCOUNTABILITY.md):
   ADVICE at >= 60%, ASK at 35–60%, ESCALATE below 35%.
   No crop at all (with input) -> ESCALATE (agent cannot match without a crop).
   No input at all -> ASK for input. */
var THRESHOLD_ADVICE = 0.60;
var THRESHOLD_ASK = 0.35;
var TICK_SCORE = 0.88;

/* ---------------- D1: crop identification (RULE) ---------------- */
function identifyCrop(input) {
  if (input.selectedCropId) {
    var c = KB[input.selectedCropId];
    if (c) return { cropId: input.selectedCropId, confidence: 1.00, method: "farmer-selected chip", reason: "किसान ने खुद फ़सल चुनी: " + c.name };
  }
  var text = input.text || "";
  for (var name in SUPPORTED_NAMES) {
    if (text.indexOf(name) !== -1) {
      var id = SUPPORTED_NAMES[name];
      return { cropId: id, confidence: 0.80, method: "keyword match in free text", reason: "लिखे हुए शब्दों में फ़सल मिली: " + KB[id].name };
    }
  }
  for (var i = 0; i < UNSUPPORTED_NAMES.length; i++) {
    if (text.indexOf(UNSUPPORTED_NAMES[i]) !== -1) {
      return { cropId: null, confidence: 0, method: "keyword match in free text", unsupported: UNSUPPORTED_NAMES[i], reason: "लिखे हुए में '" + UNSUPPORTED_NAMES[i] + "' मिला, पर एजेंट सिर्फ 5 फसलों का ज्ञानकोश रखता है" };
    }
  }
  return { cropId: null, confidence: 0, method: "keyword match in free text", reason: "लिखावट में कोई जानी-पहचानी फ़सल नहीं मिली" };
}

/* ---------------- D2: symptom-to-issue matching (STRUCTURED SCORING) ----------------
   Score = sum of keyword credits / total distinct keyword phrases for that issue.
   - Nukta is stripped before matching: "जिंक" and "ज़िंक" are the same word
     (counted once, not twice).
   - Credit per keyword: full phrase found = 1; otherwise the fraction of the
     phrase's words found in the text (so a vague "पौधे पीले पड़ रहे हैं" still
     scores instead of 0%).
   - A ticked checkbox sets the score to 0.88 (farmer confirmed the symptom
     text, but a tick alone is not 100% — the farmer may have ticked loosely).
   - A farmer's "हाँ" confirmation of the clarify question adds +0.35
     (passed as confirmedIssueId) — the answer is the evidence the match lacked.
   NO model call is made here. */
function normDev(s) { return (s || "").replace(/़/g, ""); }
function kwCredit(kw, text) {
  var k = normDev(kw), t = normDev(text);
  if (t.indexOf(k) !== -1) return 1;
  var words = k.split(/\s+/).filter(function (w) { return w.length >= 2; });
  if (!words.length) return 0;
  var found = 0;
  words.forEach(function (w) { if (t.indexOf(w) !== -1) found++; });
  return found / words.length;
}
function matchSymptoms(cropId, text, checkedIds, confirmedIssueId) {
  var issues = (KB[cropId] || {}).issues || [];
  var ranked = issues.map(function (it) {
    var seen = {};
    var matched = [], partial = [], missed = [];
    var creditSum = 0;
    it.keywords.forEach(function (kw) {
      var nk = normDev(kw);
      if (seen[nk]) return; seen[nk] = true;   /* "जिंक"/"ज़िंक" = one keyword */
      var c = kwCredit(kw, text);
      creditSum += c;
      if (c >= 1) matched.push(kw);
      else if (c > 0) partial.push({ kw: kw, credit: c });
      else missed.push(kw);
    });
    var n = Object.keys(seen).length;
    var score = n ? creditSum / n : 0;
    var checked = checkedIds.indexOf(it.id) !== -1;
    if (checked && score < TICK_SCORE) score = TICK_SCORE;
    var confirmed = (it.id === confirmedIssueId);
    if (confirmed) score = Math.min(1, score + 0.35);
    return { id: it.id, issue: it.name, en: it.en, sev: it.sev, advice: it.advice, sym: it.symptom, clarify: it.clarify, yesPhrase: it.yesPhrase, score: score, matched: matched, partial: partial, missed: missed, keywords: it.keywords, checked: checked, confirmed: confirmed };
  });
  ranked.sort(function (a, b) { return b.score - a.score; });
  return ranked;
}

/* ---------------- D3: action selection (RULE + thresholds) ---------------- */
function selectAction(d1, ranked, hasInput) {
  if (!hasInput) {
    return { action: "ASK", question: "पहले समस्या तो बताइए — ऊपर फ़सल चुनिए और लक्षण लिखिए या टिक कीजिए।",
      reason: "न फ़सल चुनी गई, न लक्षण लिखा गया, न कोई लक्षण टिक हुआ — फैसला लेने के लिए कुछ है ही नहीं।" };
  }
  if (!d1.cropId) {
    return { action: "ESCALATE", question: "यह फ़सल इस एजेंट की 5 फ़सलों की सूची में नहीं है (या तय नहीं हो पाई)। कृपया अपने नज़दीकी कृषि विज्ञान केंद्र (KVK) के कृषि अधिकारी से संपर्क करें।",
      reason: "ज्ञानकोश से बाहर की फ़सल पर अनुमान नहीं लगाया जाता — मानव विशेषज्ञ ही सही रास्ता है।" };
  }
  var top = ranked[0];
  var second = ranked[1];
  if (top.score >= THRESHOLD_ADVICE) {
    if (second && second.score >= THRESHOLD_ADVICE && (top.score - second.score) <= 0.05) {
      return { action: "ASK", question: "दो रोग पास-पास हैं — '" + top.issue + "' (" + Math.round(top.score * 100) + "%) और '" + second.issue + "' (" + Math.round(second.score * 100) + "%)। गलत चुनाव का मतलब गलत दवा हो सकता है, इसलिए किसान से अलग पहचानने को कहा जा रहा है।",
        reason: "पहले दो मिलान लगभग बराबर (अंतर ≤ 5%) हैं — एजेंट खुद नहीं चुनता।" };
    }
    return { action: "ADVICE", issue: top, urgent: top.sev === "high",
      reason: "मिलान " + Math.round(top.score * 100) + "% है (सीमा " + Math.round(THRESHOLD_ADVICE * 100) + "%), इसलिए सलाह दी जा रही है।" + (top.sev === "high" ? " रोग गंभीर है, इसलिए सलाह के साथ तुरंत KVK नोट भी जुड़ेगा।" : "") };
  }
  if (top.score >= THRESHOLD_ASK) {
    return { action: "ASK", question: top.clarify,
      issue: top,
      reason: "मिलान " + Math.round(top.score * 100) + "% है (35–60% की पट्टी) — सलाह के लिए कम, KVK भेजने के लिए ज़्यादा। एक लक्षित सवाल से भरोसा या तो 60% के पार जाएगा या मामला साफ़ होगा।" };
  }
  return { action: "ESCALATE", question: "इतनी जानकारी से पक्की पहचान नहीं हो पा रही। कृपया अपने नज़दीकी कृषि विज्ञान केंद्र (KVK) या कृषि अधिकारी से संपर्क करें — गलत दवा से नुकसान हो सकता है।",
    reason: "सबसे अच्छा मिलान सिर्फ " + Math.round(top.score * 100) + "% है (सीमा " + Math.round(THRESHOLD_ASK * 100) + "% से कम) — अंदाज़े पर सलाह देना गलत होगा।" };
}

/* ---------------- D4: mandi price check (RULE + table lookup, DEMO data) ---------------- */
function mandiCheck(cropId) {
  if (!cropId) return { rows: [], reason: "फ़सल नहीं मिली, इसलिए भाव नहीं दिखाए जा सकते।" };
  var rows = (KB[cropId].mandi || []).map(function (m) { return { mandi: m[0], price: m[1] }; });
  return { rows: rows, reason: "तालिका से " + rows.length + " भाव मिले। ये DEMO/SAMPLE भाव हैं — असली बाज़ार भाव नहीं।" };
}

/* ---------------- full pipeline ---------------- */
function runAgent(input) {
  // input: { selectedCropId: string|null, text: string, checkedIds: string[] }
  var text = input.text || "";
  var hasInput = text.trim().length > 0 || (input.checkedIds && input.checkedIds.length > 0) || !!input.selectedCropId;
  var d1 = identifyCrop(input);
  var ranked = d1.cropId ? matchSymptoms(d1.cropId, text, input.checkedIds || [], input.confirmedIssueId || null) : [];
  var d3 = selectAction(d1, ranked, hasInput);
  var d4 = mandiCheck(d1.cropId);
  return {
    input: { crop: input.selectedCropId || null, text: text, checked: input.checkedIds || [] },
    d1: { type: "RULE", title: "D1 · फ़सल पहचान", cropId: d1.cropId, confidence: d1.confidence, method: d1.method, unsupported: d1.unsupported || null, reason: d1.reason },
    d2: { type: "STRUCTURED SCORING", title: "D2 · लक्षण मिलान", ranked: ranked,
      reason: ranked.length ? ("सबसे अच्छा मिलान: " + ranked[0].issue + " (" + Math.round(ranked[0].score * 100) + "%)") : "फ़सल नहीं मिली, इसलिए मिलान नहीं चला।" },
    d3: { type: "RULE", title: "D3 · कदम चुनना", action: d3.action, issue: d3.issue || null, question: d3.question || null, urgent: !!d3.urgent, reason: d3.reason },
    d4: { type: "RULE + LOOKUP", title: "D4 · मंडी भाव जांच", rows: d4.rows, reason: d4.reason },
    action: d3.action
  };
}

/* ---------------- undo / correction (accountability) ---------------- */
function undoCall(prevResult) {
  // Farmer says the advice was wrong: the call is withdrawn and escalated.
  return {
    undone: true,
    prevAction: prevResult.action,
    prevIssue: prevResult.d3.issue ? prevResult.d3.issue.issue : null,
    action: "ESCALATE",
    note: "किसान ने सलाह को गलत बताया — यह फैसला वापस लिया गया। अब KVK / कृषि अधिकारी से पुष्टि करें, और सही लक्षण बताकर एजेंट को दोबारा चलाएं।"
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    KB: KB, SUPPORTED_NAMES: SUPPORTED_NAMES, UNSUPPORTED_NAMES: UNSUPPORTED_NAMES,
    THRESHOLD_ADVICE: THRESHOLD_ADVICE, THRESHOLD_ASK: THRESHOLD_ASK, TICK_SCORE: TICK_SCORE,
    identifyCrop: identifyCrop, matchSymptoms: matchSymptoms,
    selectAction: selectAction, mandiCheck: mandiCheck, runAgent: runAgent, undoCall: undoCall
  };
}
