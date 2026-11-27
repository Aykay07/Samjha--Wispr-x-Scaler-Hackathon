/*
  Everything Samjha says, in Hindi, Marathi, Tamil and English.
  Amounts are written as ₹29,400 here; speech.ts turns them into words for the voice.
*/
import type { FactId } from "./kfs"
import { LOAN, COST } from "./kfs"
import type { Lang } from "./numbers"
import { rupees as r } from "./utils"

export type QParams = { n?: number; month?: number }

export type FactText = {
  title: string
  sub: string
  explain: string
  ask: (p: QParams) => string[]
  re: (p: QParams) => string
}

export type Pack = {
  native: string
  bcp: string
  font: "deva" | "tamil" | "latin"
  name: (n: string) => string
  ui: {
    start: string
    startHint: string
    next: string
    again: string
    hold: string
    listening: string
    release: string
    yes: string
    no: string
    yourTurn: string
    explainTitle: string
    understood: string
    understoodSub: string
    copy: string
    hearAnswers: string
    giveOfficer: string
    pictures: string
    youSaid: string
    typeHere: string
    yourCopyTitle: string
    verified: string
    listen: string
    yourAnswer: string
    help: string
    voiceOff: string
  }
  v: {
    loan: string
    fee: string
    inHand: string
    perMonth: string
    months: string
    got: string
    payBack: string
    extra: string
    perLate: string
    before: string
    after: string
    charge: string
    noCharge: string
    month: string
  }
  say: {
    intro: (name: string) => string
    hint: string
    teachIntro: string
    confirm: (amount: number) => string
    correct: string[]
    wrong: string
    louder: string
    noSpeech: string
    yesNoOnly: string
    sayAgain: string
    pictures: string
    needsOfficer: string
    handback: string
    allDone: (name: string) => string
    copyIntro: string
    retryIntro: string
  }
  facts: Record<FactId, FactText>
}

const hi: Pack = {
  native: "हिंदी",
  bcp: "hi-IN",
  font: "deva",
  name: (n) => n + " जी",
  ui: {
    start: "शुरू करें",
    startHint: "दबाइए, मैं बोलकर समझाऊँगी",
    next: "आगे",
    again: "फिर से",
    hold: "दबाकर रखें और बोलें",
    listening: "सुन रही हूँ…",
    release: "बोलकर छोड़ दें",
    yes: "हाँ",
    no: "नहीं",
    yourTurn: "अब आपकी बारी",
    explainTitle: "आपके लोन की 5 बातें",
    understood: "आपने अपना लोन समझ लिया",
    understoodSub: "पाँचों बातें, आपकी अपनी आवाज़ में",
    copy: "अपनी कॉपी लें",
    hearAnswers: "अपनी आवाज़ सुनें",
    giveOfficer: "फ़ोन अधिकारी जी को दीजिए",
    pictures: "सही तस्वीर छूइए",
    youSaid: "आपने कहा",
    typeHere: "यहाँ लिखें (टेस्ट के लिए)",
    yourCopyTitle: "आपका लोन, आपकी आवाज़",
    verified: "मुहर सही है",
    listen: "सुनिए",
    yourAnswer: "आपका जवाब",
    help: "शिकायत या मदद",
    voiceOff: "यहाँ आवाज़ नहीं सुनी जा सकती",
  },
  v: {
    loan: "लोन",
    fee: "फीस",
    inHand: "हाथ में",
    perMonth: "हर महीने",
    months: "महीने",
    got: "हाथ में आया",
    payBack: "कुल लौटाना",
    extra: "ज़्यादा",
    perLate: "हर देर वाली किश्त पर",
    before: "6 महीने से पहले",
    after: "6 महीने के बाद",
    charge: "2% charge",
    noCharge: "कोई charge नहीं",
    month: "महीना",
  },
  say: {
    intro: (n) =>
      `नमस्ते ${n}! मैं समझा हूँ। मैं आपके लोन की 5 ज़रूरी बातें बोलकर बताऊँगी। फिर आप अपने शब्दों में मुझे बताइएगा। कोई जल्दी नहीं है।`,
    hint: "दोबारा सुनना हो तो 'फिर से' बोलिए। आगे जाने के लिए 'आगे' बोलिए या बटन दबाइए।",
    teachIntro: "बहुत बढ़िया! अब आपकी बारी। मैं 5 सवाल पूछूँगी। बटन दबाकर रखिए और अपने शब्दों में जवाब दीजिए।",
    confirm: (a) => `आपने कहा ${r(a)}। सही है?`,
    correct: ["बिल्कुल सही!", "शाबाश! एकदम सही।", "सही जवाब!"],
    wrong: "कोई बात नहीं। एक बार फिर समझाती हूँ।",
    louder: "मुझे ठीक से सुनाई नहीं दिया। थोड़ा ज़ोर से बोलिए, फ़ोन पास लाइए।",
    noSpeech: "मैं सुन रही हूँ। जब तैयार हों, बटन दबाकर बोलिए।",
    yesNoOnly: "बस 'हाँ' या 'नहीं' बोलिए।",
    sayAgain: "ठीक है, फिर से बोलिए।",
    pictures: "कोई बात नहीं, आवाज़ में दिक्कत है। इनमें से सही तस्वीर छूइए।",
    needsOfficer: "यह बात अधिकारी जी आपको खुद समझाएँगे।",
    handback: "अब फ़ोन अधिकारी जी को दीजिए।",
    allDone: (n) =>
      `बहुत बढ़िया, ${n}! आपने अपने लोन की पाँचों बातें समझ लीं। यह रिकॉर्ड आपकी आवाज़ में सुरक्षित है, और आपकी कॉपी आपके फ़ोन पर रहेगी।`,
    copyIntro: "यह आपका लोन है। आपने इसे समझा है। जब चाहें, फिर से सुन सकती हैं।",
    retryIntro: "चलिए, ये बातें एक बार फिर देखते हैं।",
  },
  facts: {
    inHand: {
      title: "हाथ में कितना",
      sub: `${r(LOAN.amount)} लोन − ${r(LOAN.processingFee)} फीस`,
      explain: `आपका लोन ${r(LOAN.amount)} का है। इसमें से ${r(LOAN.processingFee)} फीस पहले ही कट जाएगी। इसलिए आपके हाथ में ${r(LOAN.inHand)} आएँगे।`,
      ask: () => ["लोन मिलने पर आपके हाथ में कितने रुपये आएँगे?", "फीस कटने के बाद आपको कितना पैसा मिलेगा?"],
      re: () => `ध्यान से सुनिए। लोन ${r(LOAN.amount)} का है, पर ${r(LOAN.processingFee)} फीस पहले कट जाती है। ${r(LOAN.amount)} में से ${r(LOAN.processingFee)} गए, तो हाथ में ${r(LOAN.inHand)}।`,
    },
    monthly: {
      title: "हर महीने की किश्त",
      sub: `${LOAN.months} महीने तक`,
      explain: `आपको हर महीने ${r(LOAN.emi)} की किश्त देनी होगी। ऐसे ${LOAN.months} महीने तक।`,
      ask: () => ["हर महीने आपको कितनी किश्त देनी है?", "एक महीने की किश्त कितने रुपये की है?"],
      re: () => `ध्यान से सुनिए। हर महीने एक किश्त, ${r(LOAN.emi)} की। ${LOAN.months} महीने तक, हर महीने यही रकम।`,
    },
    total: {
      title: "कुल कितना लौटाना",
      sub: `हाथ में आए पैसे से ${r(COST)} ज़्यादा`,
      explain: `${LOAN.months} महीनों में आप कुल ${r(LOAN.total)} वापस देंगी। यानी हाथ में आए पैसे से ${r(COST)} ज़्यादा। यही इस लोन का असली खर्च है।`,
      ask: () => [`पूरे ${LOAN.months} महीनों में आप कुल कितने रुपये वापस देंगी?`, "सब किश्तें मिलाकर कुल कितना लौटाना है?"],
      re: () => `ध्यान से सुनिए। हर महीने ${r(LOAN.emi)}, ${LOAN.months} महीने तक। सब जोड़ें तो ${r(LOAN.total)}।`,
    },
    lateFee: {
      title: "देर से देने पर",
      sub: "हर देर वाली किश्त पर",
      explain: `अगर कोई किश्त देर से दी, तो हर देर वाली किश्त पर ${r(LOAN.lateFee)} extra लगेंगे।`,
      ask: ({ n = 2 }) => [`अगर आप ${n} किश्त देर से दें, तो कितने रुपये extra लगेंगे?`, `मान लीजिए ${n} किश्त देर से गईं। कुल कितना जुर्माना लगेगा?`],
      re: ({ n = 2 }) => `ध्यान से सुनिए। हर देर वाली किश्त पर ${r(LOAN.lateFee)}। ${n} किश्त देर से, मतलब ${n} बार ${r(LOAN.lateFee)}, यानी ${r(LOAN.lateFee * n)}।`,
    },
    earlyPayoff: {
      title: "जल्दी चुकाने पर",
      sub: "6 महीने के बाद कोई charge नहीं",
      explain: "अगर आप पूरा लोन जल्दी चुकाना चाहें: पहले 6 महीनों में चुकाया, तो बचे हुए पैसे पर 2% charge लगेगा। 6 महीने के बाद चुकाया, तो कोई charge नहीं।",
      ask: ({ month = 4 }) => [`अगर आप ${month} महीने बाद पूरा लोन चुका दें, तो क्या कोई charge लगेगा? हाँ या नहीं बोलिए।`],
      re: ({ month = 4 }) =>
        `ध्यान से सुनिए। 6 महीने से पहले चुकाया, तो 2% charge। 6 महीने के बाद, कोई charge नहीं। ${month} महीने, 6 से ${month < 6 ? "पहले" : "बाद"} है, इसलिए charge ${month < 6 ? "लगेगा" : "नहीं लगेगा"}।`,
    },
  },
}

const mr: Pack = {
  native: "मराठी",
  bcp: "mr-IN",
  font: "deva",
  name: (n) => n + "ताई",
  ui: {
    start: "सुरू करा",
    startHint: "दाबा, मी बोलून समजावून सांगते",
    next: "पुढे",
    again: "पुन्हा",
    hold: "दाबून ठेवा आणि बोला",
    listening: "ऐकते आहे…",
    release: "बोलून सोडा",
    yes: "हो",
    no: "नाही",
    yourTurn: "आता तुमची पाळी",
    explainTitle: "तुमच्या कर्जाच्या 5 गोष्टी",
    understood: "तुम्हाला तुमच्या कर्जाच्या सगळ्या महत्त्वाच्या गोष्टी समजल्या",
    understoodSub: "पाचही गोष्टी, तुमच्याच आवाजात",
    copy: "तुमची प्रत घ्या",
    hearAnswers: "तुमचा आवाज ऐका",
    giveOfficer: "फोन अधिकाऱ्यांना द्या",
    pictures: "बरोबर चित्र दाबा",
    youSaid: "तुम्ही म्हणालात",
    typeHere: "इथे लिहा (चाचणीसाठी)",
    yourCopyTitle: "तुमचे कर्ज, तुमचा आवाज",
    verified: "शिक्का बरोबर आहे",
    listen: "ऐका",
    yourAnswer: "तुमचे उत्तर",
    help: "तक्रार किंवा मदत",
    voiceOff: "इथे आवाज ऐकू येत नाही",
  },
  v: {
    loan: "कर्ज",
    fee: "फी",
    inHand: "हातात",
    perMonth: "दर महिन्याला",
    months: "महिने",
    got: "हातात आले",
    payBack: "एकूण परतफेड",
    extra: "जास्त",
    perLate: "प्रत्येक उशिराच्या हप्त्यावर",
    before: "6 महिन्यांच्या आधी",
    after: "6 महिन्यांनंतर",
    charge: "2% शुल्क",
    noCharge: "शुल्क नाही",
    month: "महिना",
  },
  say: {
    intro: (n) =>
      `नमस्कार ${n}! मी समझा. मी तुमच्या कर्जाच्या 5 महत्त्वाच्या गोष्टी बोलून सांगते. मग तुम्ही तुमच्या शब्दांत मला सांगा. घाई नाही.`,
    hint: "पुन्हा ऐकायचे असेल तर 'पुन्हा' म्हणा. पुढे जाण्यासाठी 'पुढे' म्हणा किंवा बटण दाबा.",
    teachIntro: "छान! आता तुमची पाळी. मी 5 प्रश्न विचारते. बटण दाबून ठेवा आणि तुमच्या शब्दांत उत्तर द्या.",
    confirm: (a) => `तुम्ही ${r(a)} म्हणालात. बरोबर आहे का?`,
    correct: ["अगदी बरोबर!", "शाब्बास! एकदम बरोबर.", "बरोबर उत्तर!"],
    wrong: "काही हरकत नाही. पुन्हा एकदा समजावून सांगते.",
    louder: "मला नीट ऐकू आले नाही. थोडं मोठ्याने बोला आणि फोन जवळ धरा.",
    noSpeech: "मी ऐकते आहे. तयार असाल तेव्हा बटण दाबून बोला.",
    yesNoOnly: "फक्त 'हो' किंवा 'नाही' म्हणा.",
    sayAgain: "ठीक आहे, पुन्हा सांगा.",
    pictures: "काही हरकत नाही. तुमचा आवाज नीट ऐकू येत नाही. यातलं बरोबर चित्र निवडा.",
    needsOfficer: "ही गोष्ट कर्ज देणारे अधिकारी तुम्हाला स्वतः समजावून सांगतील.",
    handback: "आता फोन अधिकाऱ्यांना द्या.",
    allDone: (n) =>
      `खूप छान, ${n}! तुम्ही तुमच्या कर्जाच्या पाचही गोष्टी समजून घेतल्या. तुमची उत्तरं सुरक्षितपणे जतन केली आहेत. त्याची प्रत तुमच्या फोनवर राहील.`,
    copyIntro: "हे तुमचे कर्ज आहे. तुम्ही ते समजून घेतले आहे. हवे तेव्हा पुन्हा ऐकू शकता.",
    retryIntro: "चला, या गोष्टी पुन्हा एकदा पाहू.",
  },
  facts: {
    inHand: {
      title: "हातात किती",
      sub: `${r(LOAN.amount)} कर्ज − ${r(LOAN.processingFee)} फी`,
      explain: `तुम्ही ${r(LOAN.amount)} कर्ज घेत आहात. त्यातून ${r(LOAN.processingFee)} फी आधीच कापली जाईल. त्यामुळे तुमच्या हातात ${r(LOAN.inHand)} येतील.`,
      ask: () => ["कर्ज मिळाल्यावर तुमच्या हातात किती रुपये येतील?", "फी कापल्यानंतर तुम्हाला किती पैसे मिळतील?"],
      re: () => `नीट ऐका. कर्ज ${r(LOAN.amount)} चे आहे, पण ${r(LOAN.processingFee)} फी आधी कापली जाते. ${r(LOAN.amount)} मधून ${r(LOAN.processingFee)} गेले, तर हातात ${r(LOAN.inHand)}.`,
    },
    monthly: {
      title: "दर महिन्याचा हप्ता",
      sub: `${LOAN.months} महिने`,
      explain: `तुम्हाला दर महिन्याला ${r(LOAN.emi)} चा हप्ता भरावा लागेल. असे ${LOAN.months} महिने.`,
      ask: () => ["दर महिन्याला तुम्हाला किती हप्ता भरायचा आहे?", "एका महिन्याचा हप्ता किती रुपयांचा आहे?"],
      re: () => `नीट ऐका. दर महिन्याला एक हप्ता, ${r(LOAN.emi)} चा. ${LOAN.months} महिने, दर महिन्याला हीच रक्कम.`,
    },
    total: {
      title: "एकूण परतफेड",
      sub: `हातात आलेल्यापेक्षा ${r(COST)} जास्त`,
      explain: `${LOAN.months} महिन्यांत तुम्ही एकूण ${r(LOAN.total)} परत कराल. म्हणजे हातात आलेल्या पैशांपेक्षा ${r(COST)} जास्त. हाच या कर्जाचा खरा खर्च आहे.`,
      ask: () => [`पूर्ण ${LOAN.months} महिन्यांत तुम्ही एकूण किती रुपये परत कराल?`, "सगळे हप्ते मिळून एकूण किती परत करायचे आहेत?"],
      re: () => `नीट ऐका. दर महिन्याला ${r(LOAN.emi)}, ${LOAN.months} महिने. सगळे मिळून ${r(LOAN.total)}.`,
    },
    lateFee: {
      title: "उशिरा भरल्यास",
      sub: "प्रत्येक उशिराच्या हप्त्यावर",
      explain: `एखादा हप्ता उशिरा भरला, तर त्या प्रत्येक हप्त्यासाठी ${r(LOAN.lateFee)} जास्त द्यावे लागतील.`,
      ask: ({ n = 2 }) => [
        n === 1 ? "तुम्ही 1 हप्ता उशिरा भरला, तर किती रुपये जास्त द्यावे लागतील?" : `तुम्ही ${n} हप्ते उशिरा भरले, तर किती रुपये जास्त द्यावे लागतील?`,
      ],
      re: ({ n = 2 }) => `नीट ऐका. प्रत्येक उशिराच्या हप्त्यासाठी ${r(LOAN.lateFee)}. ${n} हप्ते उशिरा, म्हणजे ${n} वेळा ${r(LOAN.lateFee)}, म्हणजे ${r(LOAN.lateFee * n)}.`,
    },
    earlyPayoff: {
      title: "लवकर फेडल्यास",
      sub: "6 महिन्यांनंतर शुल्क नाही",
      explain: "पूर्ण कर्ज लवकर फेडायचे असेल, तर पहिल्या 6 महिन्यांच्या आत फेडल्यास उरलेल्या रकमेवर 2% शुल्क लागेल. पण 6 महिन्यांनंतर कोणतेही शुल्क लागणार नाही.",
      ask: ({ month = 4 }) => [`तुम्ही ${month} महिन्यांनी पूर्ण कर्ज फेडले, तर काही शुल्क भरावे लागेल का? हो किंवा नाही सांगा.`],
      re: ({ month = 4 }) =>
        `नीट ऐका. 6 महिन्यांच्या आधी फेडले तर 2% शुल्क. 6 महिन्यांनंतर, शुल्क नाही. ${month} महिने हे 6 च्या ${month < 6 ? "आधी" : "नंतर"} आहेत, म्हणून शुल्क ${month < 6 ? "लागेल" : "लागणार नाही"}.`,
    },
  },
}

const ta: Pack = {
  native: "தமிழ்",
  bcp: "ta-IN",
  font: "tamil",
  name: (n) => n,
  ui: {
    start: "தொடங்குங்கள்",
    startHint: "அழுத்துங்கள், நான் பேசி விளக்குகிறேன்",
    next: "அடுத்து",
    again: "மறுபடியும்",
    hold: "அழுத்தி பிடிச்சு பேசுங்க",
    listening: "கேட்கிறேன்…",
    release: "பேசிவிட்டு விடுங்கள்",
    yes: "ஆம்",
    no: "இல்லை",
    yourTurn: "இப்போது உங்கள் முறை",
    explainTitle: "உங்கள் கடனின் 5 விஷயங்கள்",
    understood: "உங்க கடனை புரிஞ்சுக்கிட்டீங்க",
    understoodSub: "ஐந்தும், உங்கள் சொந்தக் குரலில்",
    copy: "உங்கள் நகலைப் பெறுங்கள்",
    hearAnswers: "உங்கள் குரலைக் கேளுங்கள்",
    giveOfficer: "போனை அதிகாரியிடம் கொடுங்கள்",
    pictures: "சரியான படத்தைத் தொடுங்கள்",
    youSaid: "நீங்கள் சொன்னது",
    typeHere: "இங்கே எழுதுங்கள் (சோதனைக்கு)",
    yourCopyTitle: "உங்கள் கடன், உங்கள் குரல்",
    verified: "முத்திரை சரியானது",
    listen: "கேளுங்கள்",
    yourAnswer: "உங்கள் பதில்",
    help: "புகார் அல்லது உதவி",
    voiceOff: "இங்கே குரல் கேட்காது",
  },
  v: {
    loan: "கடன்",
    fee: "கட்டணம்",
    inHand: "கையில்",
    perMonth: "மாதம்தோறும்",
    months: "மாதங்கள்",
    got: "கையில் கிடைத்தது",
    payBack: "மொத்தம் திருப்பி",
    extra: "அதிகம்",
    perLate: "ஒவ்வொரு தாமதத் தவணைக்கும்",
    before: "6 மாதத்திற்கு முன்",
    after: "6 மாதத்திற்குப் பின்",
    charge: "2% கட்டணம்",
    noCharge: "கட்டணம் இல்லை",
    month: "மாதம்",
  },
  say: {
    intro: (n) =>
      `வணக்கம் ${n}! நான் சம்ஜா. உங்க கடனோட 5 முக்கியமான விஷயங்களை பேசி சொல்லுறேன். அப்புறம் உங்க சொந்த வார்த்தைல எனக்கு சொல்லுங்க. அவசரம் இல்ல.`,
    hint: "மறுபடி கேட்கணும்னா 'மறுபடி'ன்னு சொல்லுங்க. அடுத்ததுக்கு 'அடுத்து'ன்னு சொல்லுங்க இல்லனா பொத்தான அழுத்துங்க.",
    teachIntro: "சூப்பர்! இப்போ உங்க முறை. நான் 5 கேள்வி கேக்கிறேன். பொத்தான அழுத்தி பிடிச்சு உங்க வார்த்தைல பதில் சொல்லுங்க.",
    confirm: (a) => `நீங்க ${r(a)}ன்னு சொன்னீங்க. சரியா?`,
    correct: ["ரொம்ப சரி!", "சபாஷ்! சரியான பதில்.", "சரி!"],
    wrong: "பரவாயில்லை. இன்னொரு தடவை சொல்லுறேன்.",
    louder: "எனக்கு சரியா கேக்கல. கொஞ்சம் சத்தமா பேசுங்க, போனை அருகில் வையுங்க.",
    noSpeech: "நான் கேட்டுக்கிட்டு இருக்கேன். தயாரானதும் பொத்தான அழுத்தி பேசுங்க.",
    yesNoOnly: "'ஆமா' இல்லனா 'இல்ல'ன்னு மட்டும் சொல்லுங்க.",
    sayAgain: "சரி, மறுபடி சொல்லுங்க.",
    pictures: "பரவாயில்லை, ஒலியில பிரச்சனை. இதுல சரியான படத்த தொடுங்க.",
    needsOfficer: "இத அதிகாரி உங்களுக்கு நேரா விளக்குவார்.",
    handback: "இப்போ போனை அதிகாரிகிட்ட கொடுங்க.",
    allDone: (n) =>
      `ரொம்ப சூப்பர், ${n}! உங்க கடனோட அஞ்சு விஷயங்களையும் புரிஞ்சுக்கிட்டீங்க. இந்தப் பதிவு உங்க குரல்லயே பத்திரமா இருக்கு, உங்க நகல் உங்க போன்ல இருக்கும்.`,
    copyIntro: "இது உங்க கடன். நீங்க இத புரிஞ்சுக்கிட்டீங்க. எப்போ வேணும்னாலும் மறுபடி கேக்கலாம்.",
    retryIntro: "வாங்க, இதை இன்னொரு தடவை பார்க்கலாம்.",
  },
  facts: {
    inHand: {
      title: "கையில் எவ்வளவு",
      sub: `${r(LOAN.amount)} கடன் − ${r(LOAN.processingFee)} கட்டணம்`,
      explain: `உங்க கடன் ${r(LOAN.amount)}. இதுல ${r(LOAN.processingFee)} கட்டணம் முதல்லே பிடிக்கும். அதனால உங்க கையில ${r(LOAN.inHand)} கிடைக்கும்.`,
      ask: () => ["கடன் கிடைச்சதும் உங்க கையில எவ்வளவு ரூபாய் கிடைக்கும்?", "கட்டணம் பிடிச்ச அப்புறம் உங்களுக்கு எவ்வளவு பணம் கிடைக்கும்?"],
      re: () => `கவனமா கேளுங்க. கடன் ${r(LOAN.amount)}, ஆனா ${r(LOAN.processingFee)} கட்டணம் முதல்லே பிடிக்கும். அதனால கையில ${r(LOAN.inHand)}.`,
    },
    monthly: {
      title: "மாசத் தவணை",
      sub: `${LOAN.months} மாசம்`,
      explain: `ஒவ்வொரு மாசமும் ${r(LOAN.emi)} தவணை கட்டணும். இப்படி ${LOAN.months} மாசம்.`,
      ask: () => ["ஒவ்வொரு மாசமும் எவ்வளவு தவணை கட்டணும்?", "ஒரு மாச தவணை எத்தனை ரூபாய்?"],
      re: () => `கவனமா கேளுங்க. ஒவ்வொரு மாசமும் ஒரு தவணை, ${r(LOAN.emi)}. ${LOAN.months} மாசமும் இதே தொகை.`,
    },
    total: {
      title: "மொத்தம் திருப்பி கட்டுவது",
      sub: `கையில கிடைச்சத விட ${r(COST)} அதிகம்`,
      explain: `${LOAN.months} மாசத்துல மொத்தம் ${r(LOAN.total)} திருப்பி கட்டுவீங்க. அதாவது கையில கிடைச்சத விட ${r(COST)} அதிகம். இதுதான் இந்த கடனோட உண்மையான செலவு.`,
      ask: () => [`${LOAN.months} மாசத்துல மொத்தம் எவ்வளவு ரூபாய் திருப்பி கட்டுவீங்க?`, "எல்லா தவணையும் சேர்த்து மொத்தம் எவ்வளவு?"],
      re: () => `கவனமா கேளுங்க. மாசம் ${r(LOAN.emi)}, ${LOAN.months} மாசம். எல்லாம் சேர்த்தா ${r(LOAN.total)}.`,
    },
    lateFee: {
      title: "தாமதமானா",
      sub: "ஒவ்வொரு தாமத தவணைக்கும்",
      explain: `ஒரு தவணை தாமதமானா, ஒவ்வொரு தாமத தவணைக்கும் ${r(LOAN.lateFee)} கூடுதலா கட்டணும்.`,
      ask: ({ n = 2 }) => [n === 1 ? "ஒரு தவணை தாமதமானா, எவ்வளவு ரூபாய் கூடுதலா கட்டணும்?" : `${n} தவணை தாமதமானா, எவ்வளவு ரூபாய் கூடுதலா கட்டணும்?`],
      re: ({ n = 2 }) => `கவனமா கேளுங்க. ஒவ்வொரு தாமத தவணைக்கும் ${r(LOAN.lateFee)}. ${n} தவணை தாமதம்னா, ${n} தடவை ${r(LOAN.lateFee)}, அதாவது ${r(LOAN.lateFee * n)}.`,
    },
    earlyPayoff: {
      title: "முன்னாடியே அடைச்சா",
      sub: "6 மாசத்துக்கு அப்புறம் கட்டணம் இல்ல",
      explain: "கடனை முழுசா முன்னாடியே அடைக்கணும்னா: முதல் 6 மாசத்துக்குள்ள அடைச்சா மீதி தொகையில 2% கட்டணம். 6 மாசத்துக்கு அப்புறம் கட்டணம் இல்ல.",
      ask: ({ month = 4 }) => [`${month} மாசத்துக்கு அப்புறம் முழு கடனையும் அடைச்சா, ஏதாவது கட்டணம் உண்டா? 'ஆமா' இல்லனா 'இல்ல'ன்னு சொல்லுங்க.`],
      re: ({ month = 4 }) =>
        `கவனமா கேளுங்க. 6 மாசத்துக்கு முன்னாடி அடைச்சா 2% கட்டணம். 6 மாசத்துக்கு அப்புறம் கட்டணம் இல்ல. ${month} மாசம் 6-க்கு ${month < 6 ? "முன்னாடி" : "அப்புறம்"}, அதனால கட்டணம் ${month < 6 ? "உண்டு" : "இல்ல"}.`,
    },
  },
}

const en: Pack = {
  native: "English",
  bcp: "en-IN",
  font: "latin",
  name: (n) => n,
  ui: {
    start: "Start",
    startHint: "Tap and I'll explain out loud",
    next: "Next",
    again: "Again",
    hold: "Hold and speak",
    listening: "Listening…",
    release: "Let go when done",
    yes: "Yes",
    no: "No",
    yourTurn: "Your turn",
    explainTitle: "5 things about your loan",
    understood: "You understood your loan",
    understoodSub: "All five, in your own voice",
    copy: "Take your copy",
    hearAnswers: "Hear your answers",
    giveOfficer: "Please hand the phone to the officer",
    pictures: "Tap the right picture",
    youSaid: "You said",
    typeHere: "Type here (for testing)",
    yourCopyTitle: "Your loan, your voice",
    verified: "Seal verified",
    listen: "Listen",
    yourAnswer: "Your answer",
    help: "Complaints or help",
    voiceOff: "Voice can't be heard here",
  },
  v: {
    loan: "Loan",
    fee: "Fee",
    inHand: "In your hand",
    perMonth: "Every month",
    months: "months",
    got: "In hand",
    payBack: "Pay back",
    extra: "more",
    perLate: "per late instalment",
    before: "Before 6 months",
    after: "After 6 months",
    charge: "2% charge",
    noCharge: "No charge",
    month: "month",
  },
  say: {
    intro: (n) =>
      `Hello ${n}! I'm Samjha. I'll explain the 5 most important things about your loan, out loud. Then you tell them back to me in your own words. There's no hurry.`,
    hint: "To hear it again, say 'again'. To move on, say 'next' or tap the button.",
    teachIntro: "Wonderful! Now it's your turn. I'll ask 5 questions. Hold the button and answer in your own words.",
    confirm: (a) => `You said ${r(a)}. Is that right?`,
    correct: ["Exactly right!", "Well done, that's right.", "Correct!"],
    wrong: "That's okay. Let me explain it once more.",
    louder: "I couldn't hear that clearly. Please speak a little louder and bring the phone closer.",
    noSpeech: "I'm listening. When you're ready, hold the button and speak.",
    yesNoOnly: "Just say 'yes' or 'no'.",
    sayAgain: "Okay, please say it again.",
    pictures: "No problem, the sound isn't coming through. Tap the right picture.",
    needsOfficer: "The officer will explain this one to you in person.",
    handback: "Now please hand the phone to the officer.",
    allDone: (n) =>
      `Wonderful, ${n}! You've understood all five things about your loan. This record is safe in your own voice, and your copy stays on your phone.`,
    copyIntro: "This is your loan. You understood it. You can listen again whenever you want.",
    retryIntro: "Let's go over these once more.",
  },
  facts: {
    inHand: {
      title: "Money in your hand",
      sub: `${r(LOAN.amount)} loan − ${r(LOAN.processingFee)} fee`,
      explain: `Your loan is ${r(LOAN.amount)}. A ${r(LOAN.processingFee)} fee is taken out at the start. So ${r(LOAN.inHand)} comes into your hand.`,
      ask: () => ["When you get the loan, how much money comes into your hand?", "After the fee is taken out, how much do you get?"],
      re: () => `Listen carefully. The loan is ${r(LOAN.amount)}, but the ${r(LOAN.processingFee)} fee is taken out first. ${r(LOAN.amount)} minus ${r(LOAN.processingFee)} leaves ${r(LOAN.inHand)} in your hand.`,
    },
    monthly: {
      title: "Every month",
      sub: `for ${LOAN.months} months`,
      explain: `You pay ${r(LOAN.emi)} every month, for ${LOAN.months} months.`,
      ask: () => ["How much do you pay every month?", "How much is one monthly instalment?"],
      re: () => `Listen carefully. One instalment every month: ${r(LOAN.emi)}. The same amount, every month, for ${LOAN.months} months.`,
    },
    total: {
      title: "Total you pay back",
      sub: `${r(COST)} more than you received`,
      explain: `Over ${LOAN.months} months you pay back ${r(LOAN.total)} in total. That's ${r(COST)} more than the money in your hand. That is the real cost of this loan.`,
      ask: () => [`Over all ${LOAN.months} months, how much do you pay back in total?`, "Adding up every instalment, how much do you return?"],
      re: () => `Listen carefully. ${r(LOAN.emi)} every month for ${LOAN.months} months. Add it all up and it's ${r(LOAN.total)}.`,
    },
    lateFee: {
      title: "If you pay late",
      sub: "for every late instalment",
      explain: `If an instalment is late, you pay ${r(LOAN.lateFee)} extra for every late instalment.`,
      ask: ({ n = 2 }) => [
        n === 1 ? "If 1 instalment is late, how much extra will you pay?" : `If ${n} instalments are late, how much extra will you pay?`,
      ],
      re: ({ n = 2 }) => `Listen carefully. ${r(LOAN.lateFee)} for every late instalment. ${n} late means ${n} times ${r(LOAN.lateFee)}, so ${r(LOAN.lateFee * n)}.`,
    },
    earlyPayoff: {
      title: "Paying off early",
      sub: "No charge after 6 months",
      explain: "If you want to pay off the whole loan early: in the first 6 months there's a 2% charge on what's left. After 6 months, no charge.",
      ask: ({ month = 4 }) => [`If you pay off the whole loan after ${month} months, will there be any charge? Say yes or no.`],
      re: ({ month = 4 }) =>
        `Listen carefully. Before 6 months, a 2% charge. After 6 months, no charge. ${month} months is ${month < 6 ? "before" : "after"} 6, so there ${month < 6 ? "is a" : "is no"} charge.`,
    },
  },
}

export const PACKS: Record<Lang, Pack> = { hi, mr, ta, en }
export const LANGS: Lang[] = ["hi", "mr", "ta", "en"]
export const FIRST_NAME = "Sunita"
export const firstName: Record<Lang, string> = { hi: "सुनीता", mr: "सुनीता", ta: "சுனிதா", en: "Sunita" }
