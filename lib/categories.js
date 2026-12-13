// The category bank: each one pairs an image-search query with a rotating
// set of bilingual (Hinglish-flavored) debate prompts. The daily cron job
// picks a fresh image for the query, then pairs it with a random prompt
// from the list — so the same visual query never produces the exact same
// debate twice in a row.
//
// Categories are tuned for Indian Gen Z life (campus, streetwear, street
// food, pop culture, content creation, hustle culture) rather than generic
// stock-photo themes. Image queries lean on India-specific keywords since
// Unsplash/Pexels are Western-stock-heavy by default.

import { findTopic } from "./topics";

export const CATEGORIES = [
  {
    id: "campus-life",
    label_en: "Campus & Hostel Life",
    label_hi: "कॉलेज लाइफ",
    query: "indian college campus students friends",
    prompts: [
      { en: "Mess food today. Rate it before you regret it.", hi: "आज का मेस खाना। रेट करने से पहले सोच लो।" },
      { en: "3 AM hostel session hits different. Relatable?", hi: "रात 3 बजे वाली hostel बात्स अलग ही हैं। Relatable?" },
      { en: "Bunking this lecture for this — worth it or not?", hi: "इसके लिए lecture bunk करना सही है या नहीं?" },
      { en: "First day of college fit check — pass or fail?", hi: "कॉलेज के पहले दिन की fit — pass या fail?" },
      { en: "Group study session or just a gossip session?", hi: "Group study है या बस gossip session?" },
      { en: "Canteen over class today?", hi: "आज class छोड़कर canteen?" },
      { en: "Would you sit on the first bench here?", hi: "क्या आप यहाँ first bench पर बैठोगे?" },
      { en: "This campus scene: peak college memory or nah?", hi: "ये campus scene यादगार है या नहीं?" },
      { en: "Assignment night before the deadline: your vibe?", hi: "Deadline से एक रात पहले assignment: आपका scene?" },
      { en: "Back-bench crew: legends or trouble?", hi: "Back-bench वाले legends हैं या आफ़त?" },
    ],
  },
  {
    id: "streetwear",
    label_en: "Streetwear & Fits",
    label_hi: "स्ट्रीटवियर",
    query: "indian streetwear fashion young india",
    prompts: [
      { en: "Thrifted this for ₹300. Flex or flop?", hi: "यह thrift से ₹300 में लिया। Flex है या flop?" },
      { en: "Would you wear this to a college fest?", hi: "क्या आप यह कॉलेज fest में पहनेंगे?" },
      { en: "Oversized fit — main character energy or too much?", hi: "Oversized fit — main character energy है या ज़्यादा?" },
      { en: "Rate this fit, no cap.", hi: "इस fit को रेट करो, बिल्कुल सच में।" },
      { en: "Sneakers that cost a month's pocket money. Worth it?", hi: "महीने की pocket money वाले sneakers। Worth it?" },
      { en: "Would you copy this look?", hi: "क्या आप ये look copy करोगे?" },
      { en: "Local market find or mall brand, can you even tell?", hi: "Local market या mall brand, फ़र्क़ दिखता है?" },
      { en: "Desi twist on streetwear: yes or no?", hi: "Streetwear में desi twist: हाँ या ना?" },
      { en: "Comfort first or style first here?", hi: "यहाँ comfort पहले या style?" },
      { en: "Wedding guest approved?", hi: "शादी में पहनने लायक़ है?" },
    ],
  },
  {
    id: "street-food",
    label_en: "Street Food & Chai",
    label_hi: "स्ट्रीट फूड",
    query: "indian street food vendor stall",
    prompts: [
      { en: "Found this cart on the way to college. Try or skip?", hi: "कॉलेज जाते वक़्त यह ठेला मिला। Try करें या skip?" },
      { en: "₹20 street food that hits different — worth the hype?", hi: "₹20 वाला स्ट्रीट फूड जो हिट करता है — hype सही है?" },
      { en: "Chai break essential or overrated?", hi: "चाय ब्रेक ज़रूरी है या overrated?" },
      { en: "Would you eat this without checking the hygiene rating?", hi: "बिना hygiene रेटिंग देखे यह खाओगे?" },
      { en: "Extra spicy, yes please?", hi: "Extra तीखा चाहिए?" },
      { en: "Roadside plate or fancy cafe, this wins?", hi: "Fancy cafe से ये ठेले वाला बेहतर?" },
      { en: "Would you queue 30 minutes for this?", hi: "क्या इसके लिए 30 minute line में लगोगे?" },
      { en: "Sharing this or keeping it all?", hi: "Share करोगे या अकेले खाओगे?" },
      { en: "Midnight snack material?", hi: "आधी रात की भूख वाला खाना?" },
      { en: "Better than home food today?", hi: "आज घर के खाने से बेहतर?" },
    ],
  },
  {
    id: "pop-culture",
    label_en: "Pop Culture & OTT",
    label_hi: "पॉप कल्चर",
    query: "india concert crowd fans youth culture",
    prompts: [
      { en: "New show everyone's binging — hype or flop?", hi: "सबका नया binge-watch — hype है या flop?" },
      { en: "This meme is already everywhere. Still funny?", hi: "यह meme हर जगह है। अभी भी funny है?" },
      { en: "Fan edit or cringe?", hi: "Fan edit है या cringe?" },
      { en: "Would this trend still be relevant next week?", hi: "क्या यह trend अगले हफ्ते भी चलेगा?" },
      { en: "Would you pay full ticket price for this night?", hi: "इस night के लिए पूरा ticket ख़रीदोगे?" },
      { en: "Front row or comfy couch?", hi: "Front row या घर का sofa?" },
      { en: "Crowd energy: 10/10 or too much?", hi: "Crowd energy 10/10 या बहुत ज़्यादा?" },
      { en: "Phones up at concerts: fine or annoying?", hi: "Concert में phone ऊपर करना: ठीक या irritating?" },
      { en: "Spoilers from friends: forgivable?", hi: "दोस्त spoiler दे तो माफ़ करोगे?" },
      { en: "Rewatching beats starting something new?", hi: "नया शुरू करने से rewatch बेहतर?" },
    ],
  },
  {
    id: "reels-content",
    label_en: "Reels & Content",
    label_hi: "रील्स",
    query: "smartphone content creator vlogging india",
    prompts: [
      { en: "This reel has 2M views. Deserved or overrated?", hi: "इस reel के 2M views हैं। सही है या overrated?" },
      { en: "Would you duet this?", hi: "क्या आप इसका duet बनाओगे?" },
      { en: "Aesthetic feed or trying too hard?", hi: "Aesthetic feed है या ज़्यादा कोशिश?" },
      { en: "Save it, skip it, or send it to your bestie?", hi: "Save करो, skip करो, या bestie को भेजो?" },
      { en: "Filming this in public: brave or awkward?", hi: "Public में ये shoot करना: हिम्मत या awkward?" },
      { en: "Would you follow this creator?", hi: "क्या आप इस creator को follow करोगे?" },
      { en: "Ring light and all: serious creator or hobby?", hi: "पूरा setup: serious creator या बस शौक़?" },
      { en: "One take or fifty takes?", hi: "एक take में हुआ या पचास में?" },
      { en: "Posting this without a filter?", hi: "बिना filter post करोगे?" },
      { en: "Content creator: real career or phase?", hi: "Content creator: असली career या phase?" },
    ],
  },
  {
    id: "startup-hustle",
    label_en: "Startup & Hustle",
    label_hi: "हसल कल्चर",
    query: "indian startup office young entrepreneur",
    prompts: [
      { en: "Side hustle idea from a 20-year-old — investable or nah?", hi: "20 साल के किसी की side hustle idea — invest करने लायक है या नहीं?" },
      { en: "Would you quit your 9-to-5 for this?", hi: "क्या आप इसके लिए अपनी 9-to-5 job छोड़ोगे?" },
      { en: "LinkedIn hustle-core or genuinely inspiring?", hi: "LinkedIn वाला hustle-core है या सच में inspiring?" },
      { en: "Bold move or way too risky?", hi: "बोल्ड move है या बहुत risky?" },
      { en: "Office or work from a cafe?", hi: "Office या cafe से काम?" },
      { en: "Would you join this team?", hi: "क्या आप ये team join करोगे?" },
      { en: "Working weekends for your own idea: fair?", hi: "अपने idea के लिए weekend पर काम: सही है?" },
      { en: "Degree first or startup first?", hi: "पहले degree या पहले startup?" },
      { en: "Pitching to parents before investors: smart?", hi: "Investor से पहले parents को pitch करना: समझदारी?" },
      { en: "Hoodie founder energy: real or act?", hi: "Hoodie वाला founder: असली या दिखावा?" },
    ],
  },
];

// Labels for anything a post can be filed under: a photo category or a topic.
export function findCategory(id) {
  const category = CATEGORIES.find((c) => c.id === id);
  if (category) return category;
  const topic = findTopic(id);
  return topic ? { id, label_en: topic.short, label_hi: topic.hi, topic: true } : null;
}
