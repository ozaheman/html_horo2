// =====================================================================
//  Karma nakshatra (10th from birth star) and Sanghatika nakshatra (16th)  ->  window.KARMA_NAK_EXT
//  Source: Nakshatra Tak (Pt. Aditya Dwivedi) videos on the 10th and the 16th nakshatra (transcripts supplied by the user).
//  All text is bilingual: the language follows window.I18N.current ('en' | 'hi') at render time.
//  Views:  renderNatal()    natal reading (prediction panel, step-by-step panchang)
//          renderForecast() dasha lens + current transits (forecast panel)
//          renderGochar()   transit planets through the two nakshatras (gochar panel)
//  Judgement conditions that the lecture only describes in words are operationalised as follows (marked in the output):
//    "afflicted" karma-star lord = debilitated, combust, or in the same sign as Saturn/Mars/Rahu/Ketu.
//    Pushkara / death-degree (Mrityu Bhaga) navamsha tests of the 16th-star lord are NOT computed.
// =====================================================================
(function (global) {
'use strict';
const NAK_EN = ['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Moola','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
const NAK_HI = ['अश्विनी','भरणी','कृतिका','रोहिणी','मृगशिरा','आद्रा','पुनर्वसु','पुष्य','आश्लेषा','मघा','पूर्वा फाल्गुनी','उत्तरा फाल्गुनी','हस्त','चित्रा','स्वाति','विशाखा','अनुराधा','ज्येष्ठा','मूल','पूर्वाषाढ़ा','उत्तराषाढ़ा','श्रवण','धनिष्ठा','शतभिषा','पूर्वा भाद्रपद','उत्तरा भाद्रपद','रेवती'];
const LORDS9 = ['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
const PL_HI = { Sun:'सूर्य', Moon:'चंद्र', Mars:'मंगल', Mercury:'बुध', Jupiter:'गुरु', Venus:'शुक्र', Saturn:'शनि', Rahu:'राहु', Ketu:'केतु' };
const SIGN_LORD = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const DEBIL = { Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0 };
const COMBUST = { Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15 };
const MALEFIC = ['Sun','Mars','Saturn','Rahu','Ketu'], BENEFIC = ['Jupiter','Venus','Mercury','Moon'];
const SPAN = 360 / 27;
const T = (en, hi) => (global.I18N && global.I18N.current === 'hi' ? hi : en);
const PN = p => T(p, PL_HI[p] || p);
const NN = i => T(NAK_EN[i], NAK_HI[i]);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm = x => ((x % 360) + 360) % 360;
const sidOf = p => p ? (isFinite(Number(p.sid)) ? Number(p.sid) : (isFinite(Number(p.longitude)) ? Number(p.longitude) : null)) : null;
const nakOfLon = lon => Math.floor(norm(lon) / SPAN) % 27;
const ordEn = n => n + (['th','st','nd','rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : (n % 10 < 4 ? n % 10 : 0)]);
const H = n => T(ordEn(n), n + 'वाँ');

// ───────────────────────── DATA ─────────────────────────
const KARMA_DEF = {
  en: 'The 10th star counted from the birth (Moon) star is the Karma nakshatra. It has the same lord as the birth star. "Karma" here is not only livelihood: it covers every duty of life: building a house, educating children, reputation and life goals.',
  hi: 'जन्म (चंद्र) नक्षत्र से गिनने पर दसवाँ नक्षत्र कर्म नक्षत्र है। इसका स्वामी वही होता है जो जन्म नक्षत्र का है। यहाँ कर्म का अर्थ केवल आजीविका नहीं, जीवन के सभी दायित्व हैं: घर बनाना, बच्चों को शिक्षित करना, प्रतिष्ठा और जीवन के लक्ष्य।'
};
const SANG_DEF = {
  en: 'The 16th star counted from the birth star is the Sanghatika nakshatra. By the Nine-Tara cycle it is also a Vadha tara, so it is treated as deadly, treacherous and troublesome: cheating, broken relations, sudden end of a project, humiliating situations and pain in body parts.',
  hi: 'जन्म नक्षत्र से सोलहवाँ नक्षत्र सांघातिक नक्षत्र है। नवतारा चक्र में यह वध तारा भी है, इसलिए इसे मारक, विश्वासघाती और संकटकारी माना जाता है: धोखा, रिश्तों का टूटना, किसी प्रोजेक्ट का अचानक अंत, अपमानजनक परिस्थितियाँ और अंगों में पीड़ा।'
};
// Result of the karma-star lord by the house it occupies (and what happens when it is afflicted)
const KARMA_HOUSE = {
  1: { en: 'Karma centres on one\'s own personality, self-respect and independent identity. Prefers building a name by own ability to working under others.', hi: 'कर्म के केंद्र में स्वयं का व्यक्तित्व, स्वाभिमान और स्वतंत्र पहचान है। दूसरों के अधीन काम करने के बजाय अपनी योग्यता से पहचान बनाना चाहता है।',
       bad: { en: 'Ego, stubbornness and wrong decisions block progress.', hi: 'अहंकार, हठ और गलत निर्णय प्रगति को रोकते हैं।' } },
  2: { en: 'Karma aims at saving money, financial security and growth of family wealth. Adds something new to inherited property and builds several income sources.', hi: 'कर्म का उद्देश्य धन संचय, आर्थिक सुरक्षा और पारिवारिक संपत्ति में वृद्धि है। पैतृक संपत्ति में कुछ नया जोड़ता है और आय के कई स्रोत बनाता है।',
       bad: { en: 'Wrong financial decisions bring losses and family entanglements.', hi: 'गलत आर्थिक फैसले नुकसान और पारिवारिक उलझनें लाते हैं।' } },
  3: { en: 'Karma power rests on own effort, courage and initiative. Creates opportunities instead of waiting. Succeeds in writing, communication, media, training and skill-based work.', hi: 'कर्म शक्ति स्वयं के पुरुषार्थ, साहस और पहल पर निर्भर है। अवसरों का इंतजार नहीं करता, स्वयं बनाता है। लेखन, संवाद, मीडिया, प्रशिक्षण और कौशल-आधारित कार्यों में सफल।',
       bad: { en: 'Plans are made again and again but left unfinished.', hi: 'योजनाएँ बार-बार बनती हैं पर अधूरी छूट जाती हैं।' } },
  4: { en: 'Work is driven by the wish for happiness, stability, family contentment and peace of mind. A large part of earnings goes into land, house, vehicle and the mother\'s care.', hi: 'कर्मों के पीछे सुख, स्थिरता, पारिवारिक संतुष्टि और मानसिक शांति की चाह है। कमाई का बड़ा भाग भूमि, भवन, वाहन और माता की सेवा में लगता है।',
       bad: { en: 'Property disputes, domestic quarrels and mental unrest disturb progress.', hi: 'संपत्ति विवाद, घरेलू कलह और मानसिक अशांति प्रगति में बाधा डालते हैं।' } },
  5: { en: 'Karma centres on intellect, creativity, analysis, research, book writing and building children\'s future. Prefers creating something new to following a fixed track.', hi: 'कर्म के केंद्र में बुद्धि, रचनात्मकता, अनुसंधान, पुस्तक लेखन और संतान का भविष्य है। लीक पर चलने के बजाय कुछ नया सृजन करना चाहता है।',
       bad: { en: 'Wrong intellectual decisions and losses in share market or risky investments.', hi: 'गलत बौद्धिक निर्णय और शेयर बाजार या जोखिम भरे निवेश में नुकसान।' } },
  6: { en: 'Karma becomes active when problems, competition and difficult situations arrive. Life is spent in service, medicine, law, administration and solving other people\'s crises.', hi: 'समस्याओं, प्रतिस्पर्धा और प्रतिकूल परिस्थितियों में कर्म सक्रिय होते हैं। जीवन सेवा, चिकित्सा, वकालत, प्रशासन और दूसरों के संकट सुलझाने में बीतता है।',
       bad: { en: 'While solving others\' problems the native gets caught in debt, litigation or health trouble.', hi: 'दूसरों की समस्याएँ सुलझाते-सुलझाते स्वयं कर्ज, मुकदमों या स्वास्थ्य संकट में फँस जाता है।' } },
  7: { en: 'Direction of karma is set by spouse, business partners, clients and public contact. Marriage or a new partnership brings a big turn in career. Success in business, consultancy and client-based work.', hi: 'कर्म की दिशा जीवनसाथी, साझेदार, ग्राहक और जनसंपर्क से तय होती है। विवाह या नई साझेदारी से करियर में बड़ा मोड़ आता है। व्यापार, कंसल्टेंसी और ग्राहक-आधारित कार्यों में सफलता।',
       bad: { en: 'Wrong partnerships and blind dependence on others damage the career.', hi: 'गलत साझेदारियाँ और दूसरों पर अंधी निर्भरता करियर को नुकसान पहुँचाती हैं।' } },
  8: { en: 'Karma is shaped by sudden change, research, astrology, occult, insurance, tax and confidential inquiry. Events force the native to leave the old way and take a new direction.', hi: 'कर्म अचानक बदलाव, अनुसंधान, ज्योतिष, गुप्त विद्या, बीमा, टैक्स और गोपनीय जाँच से जुड़ते हैं। कुछ घटनाएँ पुरानी व्यवस्था छोड़कर नई दिशा अपनाने पर विवश करती हैं।',
       bad: { en: 'Disputes over joint assets, sudden crises and repeated restructuring of work.', hi: 'संयुक्त धन में विवाद, अप्रत्याशित संकट और कार्यों का बार-बार पुनर्गठन।' } },
  9: { en: 'Work rests on higher principles, dharma, knowledge, father and guidance. Does not work only for money but looks for meaning. Active in teaching, religious work, long journeys and guiding others.', hi: 'कर्मों के पीछे उच्च सिद्धांत, धर्म, ज्ञान, पिता और मार्गदर्शन हैं। केवल धन के लिए नहीं, सार्थकता के लिए कार्य करता है। शिक्षण, धार्मिक गतिविधियों, लंबी यात्राओं और मार्गदर्शन में सक्रिय।',
       bad: { en: 'Dogmatism about principles or blind reliance on luck makes efforts fruitless.', hi: 'सिद्धांतों की अत्यधिक कट्टरता या भाग्य पर अंधी निर्भरता प्रयासों को निष्फल करती है।' } },
  10: { en: 'Very auspicious: the karma planet sits in the karma house. Post, social standing, authority and responsibility are the centre. Honour is put above everything; success in running a system or institution.', hi: 'अत्यंत शुभ: कर्म का ग्रह कर्म भाव में है। पद, सामाजिक प्रतिष्ठा, अधिकार और जिम्मेदारियाँ केंद्र में हैं। मान-सम्मान सर्वोपरि; किसी संस्था या व्यवस्था के संचालन में सफलता।',
        bad: { en: 'Professional failure, loss of reputation and work stress hit personal and mental life.', hi: 'कार्यक्षेत्र में असफलता, प्रतिष्ठा की हानि और व्यावसायिक तनाव निजी व मानसिक जीवन को प्रभावित करते हैं।' } },
  11: { en: 'Karma is driven by gains, wishes, expansion and big future goals. Moves to the next goal as soon as one is reached. Uses contacts and networks; builds multiple income streams.', hi: 'कर्मों के पीछे लाभ, इच्छापूर्ति, विस्तार और भविष्य के बड़े लक्ष्य हैं। एक लक्ष्य पूरा होते ही अगले की ओर बढ़ता है। संपर्कों व नेटवर्क का उपयोग करता है; आय के अनेक स्रोत बनाता है।',
        bad: { en: 'Uncontrolled desires, greed for gain and impractical goals lead to failure.', hi: 'अनियंत्रित इच्छाएँ, लाभ का मोह और अव्यावहारिक लक्ष्य असफलता की ओर धकेलते हैं।' } },
  12: { en: 'Karma links to distant places, foreign lands, solitude, service and behind-the-scenes work (the credit goes to someone else). Money has to be spent first (marketing, advertising) to earn. Works well with foreign bodies, hospitals, ashrams, research centres and people of other cultures.', hi: 'कर्मों का संबंध दूरस्थ स्थानों, विदेश, एकांत, सेवा और पर्दे के पीछे के कार्यों से है (श्रेय किसी और को मिलता है)। कमाने के लिए पहले खर्च (मार्केटिंग, विज्ञापन) करना पड़ता है। विदेशी संस्थाओं, अस्पतालों, आश्रमों, अनुसंधान केंद्रों में सफलता।',
        bad: { en: 'Results do not match the effort; uncontrolled expenses and wasted energy.', hi: 'परिश्रम के अनुरूप फल नहीं मिलता, अनियंत्रित खर्च और व्यर्थ ऊर्जा।' } }
};
// Transit of the lord of house N through the karma star
const KARMA_TRANSIT = {
  1: { en: 'Very active and striving in one\'s work.', hi: 'व्यक्ति अपने कार्यों में अत्यधिक सक्रिय और प्रयासरत होता है।' },
  2: { en: 'Sudden money gain from the work done in this period.', hi: 'इस समय किए गए कार्यों से धन लाभ होता है।' },
  3: { en: 'Communication and information connect actively with work.', hi: 'संवाद और सूचनाएँ कार्यक्षेत्र से सक्रिय रूप से जुड़ती हैं।' },
  4: { en: 'Change of place or a transfer for work is indicated.', hi: 'कामकाज के सिलसिले में स्थान परिवर्तन या ट्रांसफर का योग।' },
  5: { en: 'Intellectual work and creative plans get strength.', hi: 'बुद्धि, बौद्धिक कार्यों और रचनात्मक योजनाओं को बल मिलता है।' },
  6: { en: 'Job events: promotion if the karma-star lord is strong, trouble or resignation if it is afflicted.', hi: 'नौकरी की घटनाएँ: कर्म नक्षत्र स्वामी बली हो तो प्रमोशन, पीड़ित हो तो संकट या त्यागपत्र।' },
  8: { en: 'Most sensitive time for work: upheaval, obstacles and calamities are possible.', hi: 'कार्यक्षेत्र के लिए सबसे नाजुक समय: उथल-पुथल, रुकावटें और विपत्तियाँ संभव।' },
  9: { en: 'A fortunate time; divine support in work.', hi: 'भाग्यशाली समय; कार्यों में ईश्वरीय सहयोग।' },
  10: { en: 'Authority, honour, social respect and a big promotion.', hi: 'अधिकार, प्रतिष्ठा, सामाजिक सम्मान और बड़ा प्रमोशन।' },
  12: { en: 'Unexpected expenses at work or long-distance / foreign travel.', hi: 'कार्यक्षेत्र में अनपेक्षित खर्च अथवा लंबी दूरी/विदेश यात्रा का योग।' }
};
// Transit of the lord of house N through the sanghatika star
const SANG_TRANSIT = {
  1: { en: 'Fall in health, mental restlessness and unease.', hi: 'शारीरिक स्वास्थ्य में गिरावट, मानसिक व्याकुलता और बेचैनी।' },
  2: { en: 'Financial pressure, family disputes, trouble in teeth and gums.', hi: 'आर्थिक दबाव, कुटुंब में वाद-विवाद, दाँतों और मसूड़ों में कष्ट।' },
  3: { en: 'Tension with younger siblings; mobile or laptop trouble or loss.', hi: 'छोटे भाई-बहनों से तनाव; मोबाइल, लैपटॉप जैसे साधनों का खराब होना या नुकसान।' },
  4: { en: 'Quarrels at home, trouble to the mother, technical faults or disputes over property or vehicle.', hi: 'परिवार में कलह, माता को कष्ट, भूमि-भवन या वाहन में तकनीकी खराबी या विवाद।' },
  5: { en: 'Worry about children; heavy loss in share market and trading. Do not start new investment or intraday now.', hi: 'संतान की चिंता; शेयर बाजार व ट्रेडिंग में भारी नुकसान का योग। इस दौरान नया निवेश या इंट्राडे न करें।' },
  6: { en: 'Disease, enemies and debt pressure. Do not risk changing a current job in this period.', hi: 'रोग, शत्रु और कर्ज का दबाव। इस काल में मौजूदा नौकरी बदलने का जोखिम न लें।' },
  7: { en: 'Clashes with spouse and business partner; urinary problems.', hi: 'वैवाहिक जीवन व बिजनेस पार्टनर से टकराव; मूत्र संबंधी समस्याएँ।' },
  8: { en: 'Disputes with in-laws; crises over joint finance, tax and insurance.', hi: 'ससुराल पक्ष से विवाद; संयुक्त धन, टैक्स व इंश्योरेंस से जुड़े संकट।' },
  9: { en: 'Obstruction and humiliation in matters of father, guru or religion.', hi: 'पिता, गुरु अथवा धार्मिक मामलों में गतिरोध व अपमान।' },
  10: { en: 'Loss of reputation at work, danger of demotion and disputes with officers.', hi: 'कार्यस्थल पर प्रतिष्ठा की हानि, डिमोशन का खतरा व अधिकारियों से विवाद।' },
  11: { en: 'Betrayal by elder siblings, friends or network; obstruction in gains.', hi: 'बड़े भाई-बहनों, मित्रों या नेटवर्क द्वारा विश्वासघात और लाभ में रुकावट।' },
  12: { en: 'Unexpected heavy expenses; conspiracy by a foreigner or a person of another culture; losses in investment.', hi: 'अनपेक्षित भारी खर्चे; विदेशी या भिन्न संस्कृति के व्यक्ति द्वारा षड्यंत्र; निवेश में नुकसान।' }
};
const SANG_PLANET = {
  Sun: { en: 'Cheating by father or senior officers; diseases of head, eyes, heart and bones.', hi: 'पिता, उच्चाधिकारियों से धोखा; सिर, आँख, हृदय व हड्डियों के रोग।' },
  Moon: { en: 'Trouble from mother-like women; mental stress, depression, insomnia.', hi: 'माता समान स्त्रियों से कष्ट; मानसिक तनाव, डिप्रेशन, अनिद्रा।' },
  Mars: { en: 'Cheating and disputes with brothers; muscle strain, blood disorders.', hi: 'भाइयों से धोखा व विवाद; मांसपेशियों में खिंचाव, रक्त विकार।' },
  Mercury: { en: 'Fraud by business partners and friends; nerve and skin diseases.', hi: 'व्यापारिक साझेदारों और मित्रों से फ्रॉड; नसों व त्वचा के रोग।' },
  Jupiter: { en: 'Trouble from husband or son; liver, diabetes; people with this are among the first hit in collective disasters (pandemic, flood).', hi: 'पति या पुत्र से कष्ट; लिवर, डायबिटीज; सामूहिक आपदाओं (महामारी, बाढ़) में सबसे पहले चपेट में आते हैं।' },
  Venus: { en: 'Cheating by women; secret diseases, hormonal disorders, infections.', hi: 'स्त्रियों से धोखा; गुप्त रोग, वीर्य दोष, हार्मोनल विकार व संक्रामक बीमारियाँ।' },
  Saturn: { en: 'Stab in the back by servants and subordinates; pain in legs, knees and spine.', hi: 'नौकरों, अधीनस्थों द्वारा पीठ में छुरा घोंपना; पैरों, घुटनों व रीढ़ में पीड़ा।' },
  Rahu: { en: 'Conspiracy to frame or kill, poisonous bites, food poisoning.', hi: 'षड्यंत्रपूर्वक फँसाने या हत्या का प्रयास, जहरीले जीवों के काटने, फूड प्वॉइजनिंग।' },
  Ketu: { en: 'Fear of cuts and tears in the body, surgery, boils; being cheated by fake holy men.', hi: 'शरीर में कटने-फटने का डर, सर्जरी, फोड़े-फुंसी; फर्जी साधु-संतों द्वारा ठगी।' }
};
const SANG_SUTRAS = [
  { en: '1. A planet sitting in the Sanghatika star brings cheating, stress or an ending in the matters it signifies (Venus: love, wife, women). If that planet is debilitated or combust the pain can be death-like.', hi: '1. सांघातिक नक्षत्र में बैठा ग्रह अपने कारकत्व वाले विषयों में धोखा, तनाव या अंत देता है (शुक्र: प्रेम, पत्नी, स्त्रियाँ)। ग्रह नीच या अस्त हो तो मृत्यु-तुल्य कष्ट।' },
  { en: '2. In the Mahadasha or Antardasha of the Sanghatika-star lord a big chapter of life ends, or a new start comes after heavy struggle.', hi: '2. सांघातिक नक्षत्र के स्वामी की महादशा/अंतर्दशा में जीवन का कोई बड़ा अध्याय समाप्त होता है या भारी संघर्ष के बाद नई शुरुआत होती है।' },
  { en: '3. If the Sanghatika-star lord sits in the 6th, 8th or 12th, its dasha throws life into disorder: financial fraud and court cases.', hi: '3. सांघातिक नक्षत्र स्वामी 6, 8 या 12वें भाव में हो तो उसकी दशा में जीवन अस्त-व्यस्त होता है; वित्तीय फ्रॉड और कोर्ट-कचहरी।' },
  { en: '4. If a maraka planet (lord of the 2nd or 7th) is the Sanghatika-star lord, or sits in that star, it becomes a maha-maraka and breaks the native physically and mentally.', hi: '4. मारक ग्रह (2 या 7 का स्वामी) सांघातिक नक्षत्र का स्वामी हो या उसमें बैठे तो महा-मारक बनता है और शारीरिक-मानसिक रूप से तोड़ देता है।' },
  { en: '5. Planet-wise cheating and body parts: see the table.', hi: '5. ग्रह-वार धोखे और प्रभावित अंग: तालिका देखें।' },
  { en: '6. If the Sanghatika lord is in its own sign, exalted, in Pushkara navamsha or under benefic aspect, loss happens but is foreseen and one can prepare. If it is debilitated, in a death-degree or poison navamsha, the ruin is sudden. (Not computed here.)', hi: '6. सांघातिक स्वामी स्वराशि, उच्च, पुष्कर नवमांश या शुभ दृष्टि में हो तो नुकसान होगा पर पूर्वाभास मिलेगा। नीच, मृत्यु भाग या विष नवमांश में हो तो अचानक तबाही। (यहाँ गणना नहीं की गई।)' },
  { en: '7. Transit: when the lord of any house crosses the Sanghatika star, that house\'s matters come under stress. Do not trade intraday on days when the Moon is in this star or the 5th lord is crossing it; do not change job while the 6th lord crosses it. Malefic planets crossing it give sudden crisis in the 3 houses linked to the star lord; benefics (Jupiter, Venus) give relief.', hi: '7. गोचर: किसी भाव का स्वामी सांघातिक नक्षत्र से गुजरे तो उस भाव के फलों में तनाव। जिस दिन चंद्रमा इस नक्षत्र में हो या पंचमेश गुजर रहा हो, इंट्राडे ट्रेडिंग न करें; षष्ठेश गुजरे तो नौकरी न बदलें। क्रूर ग्रह गुजरें तो नक्षत्र स्वामी से जुड़े तीन भावों में अचानक संकट; शुभ ग्रह (गुरु, शुक्र) गुजरें तो राहत।' }
];
const CONCLUSION = { en: 'Judge the 10th lord and the karma-star lord together. If both are well placed and strong the native keeps moving in the right direction and gets steady success; if both are weak or afflicted, efforts go in the wrong direction.', hi: 'दशमेश और कर्म नक्षत्र स्वामी का एक साथ विश्लेषण करें। दोनों शुभ और बली हों तो जातक सही दिशा में प्रयास करता है और निरंतर सफलता पाता है; दोनों कमजोर या पीड़ित हों तो प्रयास गलत दिशा में भटकते हैं।' };

// ───────────────────────── LOGIC ─────────────────────────
const karmaIndex = b => (b + 9) % 27, sanghatikaIndex = b => (b + 15) % 27;
function houseOf(asc, p) { return ((Math.floor(norm(sidOf(p)) / 30) - asc.sn + 12) % 12) + 1; }
function afflictions(name, P) {
  const p = P[name], out = [];
  if (!p) return out;
  const sn = Math.floor(norm(sidOf(p)) / 30);
  if (DEBIL[name] === sn) out.push(T('debilitated', 'नीच'));
  if (name !== 'Sun' && COMBUST[name] && P.Sun) {
    let d = Math.abs(norm(sidOf(p)) - norm(sidOf(P.Sun))); if (d > 180) d = 360 - d;
    if (d <= COMBUST[name]) out.push(T('combust', 'अस्त'));
  }
  ['Saturn','Mars','Rahu','Ketu'].forEach(m => { if (m !== name && P[m] && Math.floor(norm(sidOf(P[m])) / 30) === sn) out.push(T('with ' + m, PL_HI[m] + ' के साथ')); });
  return out;
}
function marakaPlanets(asc) {
  const lordsOf = {};
  for (let h = 1; h <= 12; h++) { const l = SIGN_LORD[(asc.sn + h - 1) % 12]; (lordsOf[l] = lordsOf[l] || []).push(h); }
  const set = [2, 3, 6, 7, 8, 11, 12], out = [];
  Object.keys(lordsOf).forEach(pl => {
    const hs = lordsOf[pl], inSet = hs.filter(h => set.indexOf(h) >= 0);
    if (inSet.length >= 2 || ((pl === 'Sun' || pl === 'Moon') && (hs.indexOf(2) >= 0 || hs.indexOf(7) >= 0))) out.push(pl);
  });
  return { maraka: out, lordsOf };
}
function lordOfHouse(asc, h) { return SIGN_LORD[(asc.sn + h - 1) % 12]; }

function analyzeNatal(ctx) {
  const P = ctx.natalPlanets, asc = ctx.natalAsc;
  if (!P || !P.Moon || !asc) return null;
  const birth = nakOfLon(sidOf(P.Moon)), kI = karmaIndex(birth), sI = sanghatikaIndex(birth), lord = LORDS9[birth % 9];
  const out = { birth, karma: { index: kI, lord }, sang: { index: sI, lord: LORDS9[sI % 9] } };
  // karma lord
  const kl = P[lord];
  if (kl) { out.karma.house = houseOf(asc, kl); out.karma.afflictions = afflictions(lord, P); }
  const tenth = lordOfHouse(asc, 10), tl = P[tenth];
  out.tenthLord = tenth; if (tl) { out.tenthHouse = houseOf(asc, tl); out.tenthAff = afflictions(tenth, P); }
  // sanghatika
  const sl = out.sang.lord, spl = P[sl];
  if (spl) { out.sang.house = houseOf(asc, spl); out.sang.afflictions = afflictions(sl, P); out.sang.trik = [6, 8, 12].indexOf(out.sang.house) >= 0; }
  out.sang.occupants = Object.keys(P).filter(n => P[n] && sidOf(P[n]) !== null && nakOfLon(sidOf(P[n])) === sI);
  const mk = marakaPlanets(asc); out.maraka = mk.maraka;
  out.sang.lordIsMaraka = mk.maraka.indexOf(sl) >= 0;
  out.sang.marakaInStar = out.sang.occupants.filter(n => mk.maraka.indexOf(n) >= 0);
  out.sang.maha = out.sang.lordIsMaraka || out.sang.marakaInStar.length > 0;
  out.dasha = [];
  [['MD', ctx.mahaLord], ['AD', ctx.adLord]].forEach(([k, n]) => { if (n === lord) out.dasha.push({ k, n, type: 'karma' }); if (n === sl) out.dasha.push({ k, n, type: 'sang' }); });
  return out;
}
/** Transit effects: which house-lords (and which planets) cross the karma / sanghatika star right now. */
function analyzeTransit(ctx, nat) {
  const TP = ctx.transitPlanets, asc = ctx.natalAsc;
  if (!TP || !asc || !nat) return null;
  const karma = [], sang = [], planetsInSang = [];
  for (let h = 1; h <= 12; h++) {
    const l = lordOfHouse(asc, h), p = TP[l]; if (!p || sidOf(p) === null) continue;
    const ni = nakOfLon(sidOf(p));
    if (ni === nat.karma.index && KARMA_TRANSIT[h]) karma.push({ house: h, lord: l });
    if (ni === nat.sang.index && SANG_TRANSIT[h]) sang.push({ house: h, lord: l });
  }
  Object.keys(TP).forEach(n => { const p = TP[n]; if (p && sidOf(p) !== null && nakOfLon(sidOf(p)) === nat.sang.index) planetsInSang.push(n); });
  return { karma, sang, planetsInSang, moonInSang: planetsInSang.indexOf('Moon') >= 0, moonInKarma: TP.Moon && sidOf(TP.Moon) !== null && nakOfLon(sidOf(TP.Moon)) === nat.karma.index };
}

// ───────────────────────── RENDER ─────────────────────────
const li = (l, v, c) => v ? `<div style="font-size:10.5px;line-height:1.6;margin-bottom:3px;"><span style="color:var(--muted);">${esc(l)}</span> <span${c ? ` style="color:${c}"` : ''}>${v}</span></div>` : '';
const box = (title, color, body) => `<div class="pred-item" style="border-left:3px solid ${color};margin-top:12px;"><div class="pred-title" style="color:${color};">${title}</div>${body}</div>`;
const note = t => `<div style="font-size:9.5px;color:rgba(255,255,255,.45);line-height:1.6;margin-top:4px;">${esc(t)}</div>`;

function natalBody(nat) {
  const k = nat.karma, s = nat.sang;
  let h = li(T('Birth star:', 'जन्म नक्षत्र:'), `${esc(NN(nat.birth))} · ${esc(T('lord', 'स्वामी'))} ${esc(PN(k.lord))}`);
  h += `<div style="font-size:11px;font-weight:bold;color:var(--gold);margin:8px 0 3px;">${T('Karma nakshatra (10th)', 'कर्म नक्षत्र (10वाँ)')}: ${esc(NN(k.index))} · ${esc(PN(k.lord))}</div>`;
  h += note(T(KARMA_DEF.en, KARMA_DEF.hi).replace(/"/g, '“'));
  if (k.house) {
    const hr = KARMA_HOUSE[k.house];
    h += li(T('Karma-star lord sits in the', 'कर्म नक्षत्र स्वामी स्थित है'), `${esc(H(k.house))} ${esc(T('house', 'भाव में'))}`, 'var(--cyan)');
    h += li('', esc(T(hr.en, hr.hi)));
    if (k.afflictions.length) h += li(T('Afflicted by:', 'पीड़ित:'), esc(k.afflictions.join(', ')) + '. ' + esc(T(hr.bad.en, hr.bad.hi)), '#FF8888');
    else h += note(T('No affliction found by this app\'s test (debilitation, combustion, Saturn/Mars/Rahu/Ketu in the same sign).', 'इस ऐप की जाँच (नीच, अस्त, शनि/मंगल/राहु/केतु का साथ) में कोई पीड़ा नहीं मिली।'));
  }
  if (nat.tenthLord) h += li(T('10th lord', 'दशमेश') + ' ' + PN(nat.tenthLord) + ':', `${esc(H(nat.tenthHouse || 0))} ${esc(T('house', 'भाव'))}${nat.tenthAff && nat.tenthAff.length ? ' · ' + esc(nat.tenthAff.join(', ')) : ''}`);
  h += note(T(CONCLUSION.en, CONCLUSION.hi));
  h += `<div style="font-size:11px;font-weight:bold;color:#FF6688;margin:10px 0 3px;">${T('Sanghatika nakshatra (16th)', 'सांघातिक नक्षत्र (16वाँ)')}: ${esc(NN(s.index))} · ${esc(PN(s.lord))}</div>`;
  h += note(T(SANG_DEF.en, SANG_DEF.hi));
  if (s.house) h += li(T('Sanghatika-star lord sits in the', 'सांघातिक स्वामी स्थित है'), `${esc(H(s.house))} ${esc(T('house', 'भाव में'))}${s.trik ? ' ⚠ ' + esc(T('(6/8/12: its dasha disorders life: fraud, litigation)', '(6/8/12: इसकी दशा में जीवन अस्त-व्यस्त; फ्रॉड, मुकदमे)')) : ''}`, s.trik ? '#FF8888' : 'var(--cyan)');
  if (s.afflictions && s.afflictions.length) h += li(T('Afflicted by:', 'पीड़ित:'), esc(s.afflictions.join(', ')));
  if (s.occupants.length) h += li(T('Planets inside this star:', 'इस नक्षत्र में स्थित ग्रह:'), s.occupants.map(n => `<b>${esc(PN(n))}</b>: ${esc(T(SANG_PLANET[n].en, SANG_PLANET[n].hi))}`).join('<br>'), '#FFB347');
  h += li(T('Maraka planets (lords of two of 2,3,6,7,8,11,12; Sun/Moon if lords of 2 or 7):', 'मारक ग्रह (2,3,6,7,8,11,12 में से दो भावों के स्वामी; सूर्य/चंद्र यदि 2 या 7 के स्वामी):'), esc(nat.maraka.map(PN).join(', ') || '—'));
  if (s.maha) h += li('', esc(T('Maha-maraka condition: ' + (s.lordIsMaraka ? 'the Sanghatika-star lord is itself a maraka. ' : '') + (s.marakaInStar.length ? s.marakaInStar.join(', ') + ' (maraka) sits in the Sanghatika star.' : ''), 'महा-मारक स्थिति: ' + (s.lordIsMaraka ? 'सांघातिक स्वामी स्वयं मारक है। ' : '') + (s.marakaInStar.length ? s.marakaInStar.map(PN).join(', ') + ' (मारक) सांघातिक नक्षत्र में है।' : ''))), '#FF6688');
  if (nat.dasha.length) h += li(T('Running dasha:', 'चल रही दशा:'), nat.dasha.map(d => esc(`${d.k} ${PN(d.n)}: ` + (d.type === 'karma' ? T('Karma-star lord period: work and duties come to the front.', 'कर्म नक्षत्र स्वामी की दशा: कर्म और दायित्व सामने आते हैं।') : T('Sanghatika-star lord period: a chapter may end or a hard new start comes.', 'सांघातिक स्वामी की दशा: कोई अध्याय समाप्त या कठिन नई शुरुआत संभव।')))).join('<br>'), '#FFB347');
  h += `<details style="margin-top:8px;"><summary style="cursor:pointer;font-size:10.5px;color:var(--cyan);">${T('Result of the karma-star lord in each house', 'प्रत्येक भाव में कर्म नक्षत्र स्वामी का फल')}</summary>${[1,2,3,4,5,6,7,8,9,10,11,12].map(n => li(H(n) + ':', esc(T(KARMA_HOUSE[n].en, KARMA_HOUSE[n].hi)))).join('')}</details>`;
  h += `<details style="margin-top:6px;"><summary style="cursor:pointer;font-size:10.5px;color:#FF6688;">${T('Seven rules and planet-wise table for the Sanghatika star', 'सांघातिक नक्षत्र के 7 सूत्र और ग्रह-वार तालिका')}</summary>${SANG_SUTRAS.map(x => li('', esc(T(x.en, x.hi)))).join('')}${Object.keys(SANG_PLANET).map(n => li(PN(n) + ':', esc(T(SANG_PLANET[n].en, SANG_PLANET[n].hi)))).join('')}</details>`;
  return h;
}
function transitBody(tr, nat) {
  if (!tr) return '';
  let h = '';
  if (tr.moonInSang) h += li('', esc(T('Today the Moon is in your Sanghatika star: do not trade intraday; avoid new risky starts.', 'आज चंद्रमा आपके सांघातिक नक्षत्र में है: इंट्राडे ट्रेडिंग न करें; नए जोखिम भरे कार्य टालें।')), '#FF6688');
  if (tr.moonInKarma) h += li('', esc(T('Today the Moon is in your Karma star: a good day for work and duties.', 'आज चंद्रमा आपके कर्म नक्षत्र में है: कार्य और दायित्वों के लिए अच्छा दिन।')), '#44FFAA');
  tr.karma.forEach(x => { h += li(`${PN(x.lord)} (${T('lord of the', '')} ${H(x.house)}${T('', ' भाव का स्वामी')}) ${T('crosses your Karma star', 'आपके कर्म नक्षत्र से गुजर रहा है')}:`, esc(T(KARMA_TRANSIT[x.house].en, KARMA_TRANSIT[x.house].hi)), '#44FFAA'); });
  tr.sang.forEach(x => { h += li(`${PN(x.lord)} (${T('lord of the', '')} ${H(x.house)}${T('', ' भाव का स्वामी')}) ${T('crosses your Sanghatika star', 'आपके सांघातिक नक्षत्र से गुजर रहा है')}:`, esc(T(SANG_TRANSIT[x.house].en, SANG_TRANSIT[x.house].hi)), '#FF8888'); });
  const mal = tr.planetsInSang.filter(n => MALEFIC.indexOf(n) >= 0), ben = tr.planetsInSang.filter(n => BENEFIC.indexOf(n) >= 0 && n !== 'Moon');
  if (mal.length) h += li(T('Malefic transit in the Sanghatika star:', 'सांघातिक नक्षत्र में क्रूर ग्रह का गोचर:'), esc(mal.map(PN).join(', ')) + ' · ' + esc(T(`sudden crisis in the 3 areas tied to ${nat.sang.lord} (the two houses it rules and the house it sits in).`, `${PN(nat.sang.lord)} के दो स्वामित्व वाले भावों और स्थित भाव से जुड़े तीन क्षेत्रों में अचानक संकट।`)), '#FF6688');
  if (ben.length) h += li(T('Benefic transit in the Sanghatika star:', 'सांघातिक नक्षत्र में शुभ ग्रह का गोचर:'), esc(ben.map(PN).join(', ')) + ' · ' + esc(T('relief; the star lord\'s houses give results more easily.', 'राहत; सांघातिक स्वामी से जुड़े भावों के फल आसानी से मिलते हैं।')), '#44FFAA');
  if (!h) h = note(T('No house lord is crossing your Karma or Sanghatika star right now.', 'अभी कोई भावेश आपके कर्म या सांघातिक नक्षत्र से नहीं गुजर रहा।'));
  return h;
}
function renderNatal(ctx) {
  try { const nat = analyzeNatal(ctx); if (!nat) return ''; return box('🧭 ' + T('Karma (10th) and Sanghatika (16th) nakshatra', 'कर्म (10वाँ) और सांघातिक (16वाँ) नक्षत्र'), 'var(--gold,#FFD700)', natalBody(nat)); }
  catch (e) { console.error('Karma/Sanghatika natal failed', e); return ''; }
}
function renderGochar(ctx) {
  try { const nat = analyzeNatal(ctx); if (!nat) return ''; const tr = analyzeTransit(ctx, nat);
    return box('🪐 ' + T('Transit through your Karma and Sanghatika stars', 'आपके कर्म और सांघातिक नक्षत्र से गोचर'), '#FF9966',
      li(T('Karma star', 'कर्म नक्षत्र') + ':', esc(NN(nat.karma.index)) + ' · ' + esc(PN(nat.karma.lord))) + li(T('Sanghatika star', 'सांघातिक नक्षत्र') + ':', esc(NN(nat.sang.index)) + ' · ' + esc(PN(nat.sang.lord))) + transitBody(tr, nat)); }
  catch (e) { console.error('Karma/Sanghatika gochar failed', e); return ''; }
}
function renderForecast(ctx) {
  try { const nat = analyzeNatal(ctx); if (!nat) return ''; const tr = analyzeTransit(ctx, nat);
    let dasha = '';
    if (nat.dasha.length) dasha = li(T('Running dasha:', 'चल रही दशा:'), nat.dasha.map(d => esc(`${d.k} ${PN(d.n)}: ` + (d.type === 'karma' ? T('Karma-star lord period: work and duties come to the front; judge by the karma lord\'s house and strength.', 'कर्म नक्षत्र स्वामी की दशा: कर्म और दायित्व सामने; कर्म स्वामी के भाव और बल से फल देखें।') : T('Sanghatika-star lord period: a chapter may end or a hard new start comes; take extra care of health, trust and money.', 'सांघातिक स्वामी की दशा: कोई अध्याय समाप्त या कठिन नई शुरुआत संभव; स्वास्थ्य, विश्वास और धन में अतिरिक्त सावधानी।')))).join('<br>'), '#FFB347');
    else dasha = note(T('The running Mahadasha and Antardasha lords are neither the Karma-star nor the Sanghatika-star lord.', 'चल रही महादशा/अंतर्दशा के स्वामी न कर्म नक्षत्र के स्वामी हैं, न सांघातिक नक्षत्र के।'));
    return box('📅 ' + T('Forecast lens: Karma and Sanghatika stars', 'पूर्वानुमान दृष्टि: कर्म और सांघातिक नक्षत्र'), 'var(--gold,#FFD700)',
      li(T('Karma star', 'कर्म नक्षत्र') + ':', esc(NN(nat.karma.index)) + ' · ' + esc(PN(nat.karma.lord)) + (nat.karma.house ? ` · ${esc(H(nat.karma.house))} ${esc(T('house', 'भाव'))}` : '')) +
      li(T('Sanghatika star', 'सांघातिक नक्षत्र') + ':', esc(NN(nat.sang.index)) + ' · ' + esc(PN(nat.sang.lord)) + (nat.sang.house ? ` · ${esc(H(nat.sang.house))} ${esc(T('house', 'भाव'))}` : '')) + dasha + transitBody(tr, nat)); }
  catch (e) { console.error('Karma/Sanghatika forecast failed', e); return ''; }
}

global.KARMA_NAK_EXT = { karmaIndex, sanghatikaIndex, KARMA_HOUSE, KARMA_TRANSIT, SANG_TRANSIT, SANG_PLANET, SANG_SUTRAS, analyzeNatal, analyzeTransit, renderNatal, renderGochar, renderForecast };
})(typeof window !== 'undefined' ? window : globalThis);
