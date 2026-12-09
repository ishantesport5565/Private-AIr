import type { TtsLang } from '../utils/voiceTts';

export type GuideLang = TtsLang;

export type GuideAction =
  | { type: 'scrollTo'; target: string }
  | { type: 'moveCursorTo'; target: string }
  | { type: 'click'; target: string }
  | { type: 'type'; target: string; text: string; speedMs?: number }
  | { type: 'highlight'; target: string }
  | { type: 'wait'; ms: number }
  | { type: 'setSampleData'; text: string };

export interface GuideStep {
  id: string;
  target: string;
  tooltip: Record<GuideLang, string>;
  speech: Record<GuideLang, string[]>;
  actions: GuideAction[];
}

export const DEMO_SAMPLE_TEXT =
  'Hi team, verify Rahul Verma (rahul.verma@example.com, +91 98765 43210). PAN: ABCDE1234F, UPI: rahul@okicici, API key: sk_test_demo9876543210abcd. Keep Order #9988-7766 safe.';

/**
 * Editable 7-step AI Voice Guide script.
 * Edit `speech.hinglish`, `speech.en`, or `speech.hi` arrays to customize what the voice says.
 * Keep each array item to one short sentence (~12-15 words) for natural human pacing.
 */
export const GUIDE_SCRIPT: GuideStep[] = [
  {
    id: 'welcome',
    target: '[data-guide="hero-badge"]',
    tooltip: {
      hinglish: 'PrivateAir — 100% Offline Sanitizer',
      en: 'PrivateAir — 100% Offline Sanitizer',
      hi: 'PrivateAir — 100% ऑफ़लाइन सैनिटाइज़र',
    },
    speech: {
      hinglish: [
        'Namaste! Main aapko 1 minute mein dikhata hoon ki PrivateAir kaise use karna hai.',
        'Chalo, seedha live screen par chalte hain.',
      ],
      en: [
        'Hi there! Let me show you in one minute how to use PrivateAir.',
        'Let us walk through it right on the live screen.',
      ],
      hi: [
        'नमस्ते! मैं आपको एक मिनट में दिखाता हूँ कि PrivateAir कैसे इस्तेमाल करना है।',
        'चलिए, सीधे लाइव स्क्रीन पर देखते हैं।',
      ],
    },
    actions: [
      { type: 'scrollTo', target: '[data-guide="hero-badge"]' },
      { type: 'highlight', target: '[data-guide="hero-badge"]' },
      { type: 'moveCursorTo', target: '[data-guide="hero-badge"]' },
      { type: 'wait', ms: 500 },
    ],
  },
  {
    id: 'input-box',
    target: '[data-guide="input-box"]',
    tooltip: {
      hinglish: 'Step 2: Apna text ya code yahan daalein',
      en: 'Step 2: Paste your text or code here',
      hi: 'कदम 2: अपना टेक्स्ट या कोड यहाँ डालें',
    },
    speech: {
      hinglish: [
        'Dekho, ye aapka main input box hai.',
        'Yahan apna text ya code paste karna hota hai.',
      ],
      en: [
        'Look, this is your main input box.',
        'You simply paste your text, notes, or code right here.',
      ],
      hi: [
        'देखिए, यह आपका मुख्य इनपुट बॉक्स है।',
        'यहाँ आपको अपना टेक्स्ट या कोड पेस्ट करना होता है।',
      ],
    },
    actions: [
      { type: 'scrollTo', target: '[data-guide="input-pane"]' },
      { type: 'moveCursorTo', target: '[data-guide="edit-tab"]' },
      { type: 'click', target: '[data-guide="edit-tab"]' },
      { type: 'wait', ms: 200 },
      { type: 'moveCursorTo', target: '[data-guide="input-box"]' },
      { type: 'highlight', target: '[data-guide="input-box"]' },
    ],
  },
  {
    id: 'type-sample',
    target: '[data-guide="input-box"]',
    tooltip: {
      hinglish: 'Fake example type ho raha hai...',
      en: 'Typing a safe fake example...',
      hi: 'एक सुरक्षित उदाहरण टाइप हो रहा है...',
    },
    speech: {
      hinglish: [
        'Dekho, maine ek example daala hai.',
        'Ismein Rahul ka phone number, email aur ek demo API key hai.',
      ],
      en: [
        'Watch this, I am typing a quick fake example.',
        'It has Rahul’s phone number, email, and a demo API key.',
      ],
      hi: [
        'देखिए, मैंने एक नकली उदाहरण यहाँ डाला है।',
        'इसमें फ़ोन नंबर, ईमेल और एक डेमो API की है।',
      ],
    },
    actions: [
      { type: 'click', target: '[data-guide="edit-tab"]' },
      { type: 'moveCursorTo', target: '[data-guide="input-box"]' },
      {
        type: 'type',
        target: '[data-guide="input-box"]',
        text: DEMO_SAMPLE_TEXT,
        speedMs: 18,
      },
    ],
  },
  {
    id: 'privacy',
    target: '[data-guide="privacy-badge"]',
    tooltip: {
      hinglish: '0 Bytes Sent — 100% Browser ke andar',
      en: '0 Bytes Sent — Stays inside your browser',
      hi: '0 बाइट्स बाहर — सब ब्राउज़र के अंदर',
    },
    speech: {
      hinglish: [
        'Tension mat lo, ye sab aapke browser ke andar hi rehta hai.',
        'Kuch bhi server par upload nahi hota.',
      ],
      en: [
        'Do not worry, everything stays right inside your browser tab.',
        'Zero bytes are ever uploaded to any server.',
      ],
      hi: [
        'बिल्कुल चिंता मत कीजिए, यह सब आपके ब्राउज़र के अंदर ही रहता है।',
        'कोई भी जानकारी किसी सर्वर पर अपलोड नहीं होती।',
      ],
    },
    actions: [
      { type: 'scrollTo', target: '[data-guide="privacy-badge"]' },
      { type: 'moveCursorTo', target: '[data-guide="privacy-badge"]' },
      { type: 'highlight', target: '[data-guide="privacy-badge"]' },
      { type: 'wait', ms: 600 },
    ],
  },
  {
    id: 'detection',
    target: '[data-guide="input-pane"]',
    tooltip: {
      hinglish: 'Phone, Email aur API key auto-detect ho gaye',
      en: 'Phone, Email & API key detected automatically',
      hi: 'फ़ोन, ईमेल और API की अपने-आप पकड़े गए',
    },
    speech: {
      hinglish: [
        'Toh dekho, ye automatically phone number, email aur API key pakad leta hai.',
        'Aapko kuch manually dhundhna nahi padta.',
      ],
      en: [
        'Now watch — it automatically spots phone numbers, emails, and API keys.',
        'You never have to hunt for secrets by hand.',
      ],
      hi: [
        'अब देखिए, यह अपने-आप फ़ोन नंबर, ईमेल और API की को पकड़ लेता है।',
        'आपको खुद से कुछ भी ढूंढने की ज़रूरत नहीं पड़ती।',
      ],
    },
    actions: [
      { type: 'scrollTo', target: '[data-guide="input-pane"]' },
      { type: 'moveCursorTo', target: '[data-guide="highlight-tab"]' },
      { type: 'click', target: '[data-guide="highlight-tab"]' },
      { type: 'highlight', target: '[data-guide="input-pane"]' },
      { type: 'wait', ms: 500 },
    ],
  },
  {
    id: 'sanitize',
    target: '[data-guide="mode-pseudonymize"]',
    tooltip: {
      hinglish: 'Ek click mein Fake Labels (USER_01, PAN_01) lagayein',
      en: 'Click Fake Labels to replace secrets cleanly',
      hi: 'एक क्लिक में नकली लेबल (USER_01, PAN_01) लगाएं',
    },
    speech: {
      hinglish: [
        'Bas ek click, aur sensitive cheezein hide ho jaati hain.',
        'Dekho, Fake Labels par click karte hi PAN_01 aur EMAIL_01 ban gaya.',
      ],
      en: [
        'Just one click, and every sensitive detail is hidden cleanly.',
        'Watch how Fake Labels turns them into safe tags like PAN_01 and EMAIL_01.',
      ],
      hi: [
        'बस एक क्लिक, और सारी संवेदनशील जानकारी तुरंत छुप जाती है।',
        'देखिए, Fake Labels दबाते ही PAN_01 और EMAIL_01 बन गया।',
      ],
    },
    actions: [
      { type: 'scrollTo', target: '[data-guide="sanitize-controls"]' },
      { type: 'moveCursorTo', target: '[data-guide="mode-pseudonymize"]' },
      { type: 'click', target: '[data-guide="mode-pseudonymize"]' },
      { type: 'highlight', target: '[data-guide="sanitize-controls"]' },
      { type: 'wait', ms: 400 },
    ],
  },
  {
    id: 'result-copy',
    target: '[data-guide="copy-btn"]',
    tooltip: {
      hinglish: 'Clean text copy karein aur AI mein safely use karein!',
      en: 'Copy clean text & use safely in any AI tool!',
      hi: 'साफ़ टेक्स्ट कॉपी करें और AI में सुरक्षित इस्तेमाल करें!',
    },
    speech: {
      hinglish: [
        'Ab clean text copy karo aur kisi bhi AI tool mein safely use karo.',
        'Ab aap khud try karo!',
      ],
      en: [
        'Now copy this clean text and use it safely in any AI tool.',
        'Go ahead and try it yourself!',
      ],
      hi: [
        'अब यह सुरक्षित टेक्स्ट कॉपी करें और किसी भी AI टूल में बेझिझक इस्तेमाल करें।',
        'अब आप खुद इसे आज़माकर देखें!',
      ],
    },
    actions: [
      { type: 'scrollTo', target: '[data-guide="result-panel"]' },
      { type: 'highlight', target: '[data-guide="result-panel"]' },
      { type: 'moveCursorTo', target: '[data-guide="copy-btn"]' },
      { type: 'wait', ms: 450 },
    ],
  },
];
