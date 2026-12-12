// Translate static and dynamically rendered AYUSH content using the shared language cache.
(function initializeAyushLanguage() {
    const manager = window.LanguageManager;
    if (!manager) {
        console.error('AYUSH localization requires the shared LanguageManager.');
        return;
    }

    const localTranslations = {
        'AYUSH Services - MediKiosk': 'আয়ুষ পরিষেবা - মেডিকিওস্ক',
        'Back to Services': 'পরিষেবায় ফিরে যান',
        'AYUSH Traditional Medicine Services': 'আয়ুষ ঐতিহ্যবাহী চিকিৎসা পরিষেবা',
        'Interactive Assessment Systems - पारंपरिक चिकित्सा मूल्यांकन': 'ইন্টারেক্টিভ মূল্যায়ন ব্যবস্থা - ঐতিহ্যবাহী চিকিৎসা মূল্যায়ন',
        'Choose Your Traditional Medicine Assessment': 'আপনার ঐতিহ্যবাহী চিকিৎসা মূল্যায়ন বেছে নিন',
        'Each interactive assessment takes 10-15 minutes and provides detailed traditional medicine evaluation based on classical principles and modern AI technology.': 'প্রতিটি ইন্টারেক্টিভ মূল্যায়নে ১০–১৫ মিনিট সময় লাগে। এতে প্রাচীন নীতি ও আধুনিক এআই প্রযুক্তির ভিত্তিতে ঐতিহ্যবাহী চিকিৎসার বিস্তারিত মূল্যায়ন করা হয়।',
        'Ayurvedic Assessment': 'আয়ুর্বেদিক মূল্যায়ন',
        'Herbal Medicine Consultation': 'ভেষজ চিকিৎসা পরামর্শ',
        'Yoga & Naturopathy': 'যোগ ও প্রাকৃতিক চিকিৎসা',
        'Unani Medicine': 'ইউনানি চিকিৎসা',
        'Classical Homeopathy': 'শাস্ত্রীয় হোমিওপ্যাথি',
        'Siddha System': 'সিদ্ধ চিকিৎসা পদ্ধতি',
        'Start Interactive Assessment': 'ইন্টারেক্টিভ মূল্যায়ন শুরু করুন',
        'Start Herbal Assessment': 'ভেষজ চিকিৎসার মূল্যায়ন শুরু করুন',
        'Start Yoga Assessment': 'যোগ মূল্যায়ন শুরু করুন',
        'Start Unani Assessment': 'ইউনানি মূল্যায়ন শুরু করুন',
        'Start Homeopathy Assessment': 'হোমিওপ্যাথি মূল্যায়ন শুরু করুন',
        'Start Siddha Assessment': 'সিদ্ধ মূল্যায়ন শুরু করুন',
        'Close': 'বন্ধ করুন',
        'Assessment': 'মূল্যায়ন',
        'Traditional Medicine Evaluation': 'ঐতিহ্যবাহী চিকিৎসা মূল্যায়ন',
        'Assessment Complete!': 'মূল্যায়ন সম্পন্ন!',
        'Submit to Doctor': 'ডাক্তারের কাছে জমা দিন',
        'Restart Assessment': 'মূল্যায়ন আবার শুরু করুন',
        'Previous': 'আগের প্রশ্ন',
        'Next': 'পরের প্রশ্ন',
        'Question': 'প্রশ্ন',
        'of': '/',
        'Assessment Summary': 'মূল্যায়নের সারাংশ',
        'System:': 'চিকিৎসা পদ্ধতি:',
        'Questions Completed:': 'সম্পন্ন প্রশ্ন:',
        'Assessment Date:': 'মূল্যায়নের তারিখ:',
        'Assessment ID:': 'মূল্যায়ন আইডি:',
        'Key Findings': 'গুরুত্বপূর্ণ পর্যবেক্ষণ',
        'Recommendations': 'পরামর্শ',
        'Important Notes': 'গুরুত্বপূর্ণ তথ্য',
        'This assessment is for informational and preparatory purposes only': 'এই মূল্যায়নটি শুধুমাত্র তথ্য ও প্রস্তুতির উদ্দেশ্যে',
        'Emergency or severe symptoms should be evaluated immediately': 'জরুরি বা গুরুতর উপসর্গ হলে অবিলম্বে চিকিৎসকের পরামর্শ নিন',
        'Assessment data will be available to your consulting practitioner': 'মূল্যায়নের তথ্য আপনার চিকিৎসকের কাছে পাঠানো হবে',
        'Assessment submitted successfully to your doctor!': 'মূল্যায়নটি সফলভাবে আপনার ডাক্তারের কাছে জমা দেওয়া হয়েছে!',
        'Patient session not found. Please verify or register the patient before submitting an AYUSH assessment.': 'রোগীর সেশন পাওয়া যায়নি। আয়ুষ মূল্যায়ন জমা দেওয়ার আগে রোগীর পরিচয় যাচাই করুন বা নিবন্ধন করুন।',
        'Ayurvedic Assessment': 'আয়ুর্বেদিক মূল্যায়ন',
        'Herbal Medicine Consultation': 'ভেষজ চিকিৎসা পরামর্শ',
        'Yoga & Naturopathy': 'যোগ ও প্রাকৃতিক চিকিৎসা',
        'Unani Medicine': 'ইউনানি চিকিৎসা',
        'Classical Homeopathy': 'শাস্ত্রীয় হোমিওপ্যাথি',
        'Siddha System': 'সিদ্ধ চিকিৎসা পদ্ধতি',
        'What is your main health concern that brought you here today?': 'আজ এখানে আসার পেছনে আপনার প্রধান স্বাস্থ্যসমস্যা কী?',
        'How would you describe your appetite and digestion (Agni)?': 'আপনার ক্ষুধা ও হজমশক্তি (অগ্নি) কেমন বলে মনে হয়?',
        'How does your body react to cold weather and dry conditions?': 'ঠান্ডা আবহাওয়া ও শুষ্ক পরিবেশে আপনার শরীর কীভাবে প্রতিক্রিয়া দেখায়?',
        'How do you handle stress, heat, and spicy foods?': 'মানসিক চাপ, গরম আবহাওয়া ও ঝাল খাবার আপনি কীভাবে সহ্য করেন?',
        'What is your typical sleep pattern and quality?': 'সাধারণত আপনার ঘুমের ধরন ও মান কেমন?',
        'Are you currently taking any herbal supplements or traditional medicines?': 'আপনি কি বর্তমানে কোনো ভেষজ সম্পূরক বা ঐতিহ্যবাহী ওষুধ গ্রহণ করছেন?',
        'Do you have any known allergies to plants, herbs, or natural substances?': 'গাছপালা, ভেষজ বা প্রাকৃতিক কোনো উপাদানে আপনার পরিচিত অ্যালার্জি আছে কি?',
        'Are you currently taking any allopathic (modern) medications?': 'আপনি কি বর্তমানে কোনো আধুনিক/অ্যালোপ্যাথিক ওষুধ গ্রহণ করছেন?',
        'What are your primary wellness and health goals?': 'আপনার স্বাস্থ্য ও সুস্থতার প্রধান লক্ষ্য কী?',
        'Do you have any physical limitations, injuries, or health conditions?': 'আপনার কি কোনো শারীরিক সীমাবদ্ধতা, আঘাত বা স্বাস্থ্যসমস্যা আছে?',
        'How would you rate your current flexibility and physical fitness?': 'আপনার বর্তমান শরীরের নমনীয়তা ও শারীরিক সক্ষমতাকে কীভাবে মূল্যায়ন করবেন?',
        'How are your breathing patterns during daily activities?': 'দৈনন্দিন কাজের সময় আপনার শ্বাস-প্রশ্বাস কেমন থাকে?',
        'What is your typical stress level and how do you manage it?': 'সাধারণত আপনার মানসিক চাপের মাত্রা কেমন এবং আপনি তা কীভাবে সামলান?',
        'How much time can you realistically commit to daily yoga practice?': 'প্রতিদিন যোগাভ্যাসের জন্য বাস্তবে কতটা সময় দিতে পারবেন?',
        'How do you generally feel in different weather conditions (Hawa)?': 'বিভিন্ন আবহাওয়ায় (হাওয়া) সাধারণত আপনার কেমন লাগে?',
        'What are your food preferences and eating habits (Makul-o-Mashrub)?': 'আপনার খাবারের পছন্দ ও খাওয়ার অভ্যাস (মাকুল-ও-মাশরুব) কেমন?',
        'How would you describe your sleep patterns and quality (Naum-o-Yaqzah)?': 'আপনার ঘুমের ধরন ও মান (নওম-ও-ইয়াকজা) কেমন?',
        'How do you balance physical activity and rest (Harkat-o-Sukun)?': 'আপনি শারীরিক কাজকর্ম ও বিশ্রামের (হারকত-ও-সুকুন) মধ্যে কীভাবে ভারসাম্য রাখেন?',
        'When do your symptoms typically get worse (aggravating modalities)?': 'সাধারণত কখন আপনার উপসর্গগুলো বেড়ে যায়?',
        'What makes your symptoms feel better (ameliorating factors)?': 'কী করলে আপনার উপসর্গগুলো কমে বা আরাম লাগে?',
        'How do you generally respond to temperature (thermal state)?': 'তাপমাত্রার পরিবর্তনে আপনার শরীর সাধারণত কীভাবে প্রতিক্রিয়া দেখায়?',
        'How do you respond to sympathy and consolation from others?': 'অন্যদের সহানুভূতি ও সান্ত্বনায় আপনি কীভাবে প্রতিক্রিয়া জানান?',
        'What are your food cravings or aversions?': 'কোনো খাবারের প্রতি আপনার বিশেষ আকাঙ্ক্ষা বা অনীহা আছে কি?',
        'How would you describe your tongue appearance and taste sensations (Na)?': 'আপনার জিহ্বার চেহারা ও স্বাদ অনুভূতি (ন) কেমন?',
        'Have you noticed any changes in your skin color or complexion (Niram)?': 'আপনার ত্বকের রং বা বর্ণে (নিরম) কোনো পরিবর্তন লক্ষ করেছেন কি?',
        'How would you describe your voice and speech patterns (Mozhi)?': 'আপনার কণ্ঠস্বর ও কথা বলার ধরন (মোঝি) কেমন?',
        'How is your eye health and vision quality (Vizhi)?': 'আপনার চোখের স্বাস্থ্য ও দৃষ্টিশক্তি (ভিঝি) কেমন?',
        'What is the nature of your bowel movements and urination (Malam & Neer)?': 'আপনার মলত্যাগ ও প্রস্রাবের ধরন (মালম ও নীর) কেমন?',
        'Digestive issues': 'হজমের সমস্যা',
        'Joint/muscle pain': 'জয়েন্ট বা পেশিতে ব্যথা',
        'Skin problems': 'ত্বকের সমস্যা',
        'Stress/sleep issues': 'মানসিক চাপ বা ঘুমের সমস্যা',
        'Respiratory problems': 'শ্বাস-প্রশ্বাসের সমস্যা',
        'Low appetite, slow digestion': 'ক্ষুধা কম, হজম ধীর',
        'Strong hunger, gets irritable if delayed': 'খুব ক্ষুধা লাগে, খেতে দেরি হলে বিরক্তি হয়',
        'Irregular appetite': 'অনিয়মিত ক্ষুধা',
        'Balanced appetite and digestion': 'ক্ষুধা ও হজম স্বাভাবিক',
        'Very uncomfortable, joints become stiff': 'খুব অস্বস্তি হয়, জয়েন্ট শক্ত হয়ে যায়',
        'Mild discomfort but manageable': 'সামান্য অস্বস্তি হয়, তবে সামলানো যায়',
        'No significant effect': 'বিশেষ কোনো প্রভাব পড়ে না',
        'Feel better in cold weather': 'ঠান্ডা আবহাওয়ায় ভালো লাগে',
        'Get irritated and angry easily': 'সহজেই বিরক্ত বা রেগে যাই',
        'Moderate tolerance, some discomfort': 'মোটামুটি সহ্য হয়, কিছুটা অস্বস্তি হয়',
        'Handle reasonably well': 'মোটামুটি ভালোভাবে সামলাতে পারি',
        'Very calm and composed': 'খুব শান্ত ও স্থির থাকি',
        'Light sleep, wake frequently': 'হালকা ঘুম হয়, বারবার জেগে উঠি',
        'Deep sleep but get hot easily': 'গভীর ঘুম হয়, তবে সহজেই গরম লাগে',
        'Heavy sleep, difficult to wake up': 'গভীর ঘুম হয়, ঘুম থেকে উঠতে কষ্ট হয়',
        'Balanced, refreshing sleep': 'স্বাভাবিক ও সতেজকর ঘুম হয়',
        'Ashwagandha for stress and energy': 'মানসিক চাপ ও শক্তির জন্য অশ্বগন্ধা',
        'Turmeric/Haldi for inflammation': 'প্রদাহের জন্য হলুদ',
        'Triphala for digestion': 'হজমের জন্য ত্রিফলা',
        'Giloy for immunity': 'রোগ প্রতিরোধক্ষমতার জন্য গিলয়',
        'Other herbal supplements': 'অন্যান্য ভেষজ সম্পূরক',
        'No herbal medicines currently': 'বর্তমানে কোনো ভেষজ ওষুধ গ্রহণ করছি না',
        'No known allergies to plants or herbs': 'গাছপালা বা ভেষজে পরিচিত কোনো অ্যালার্জি নেই',
        'Pollen allergies (seasonal)': 'পরাগরেণুতে মৌসুমি অ্যালার্জি',
        'Latex or plant sap reactions': 'ল্যাটেক্স বা গাছের রসে প্রতিক্রিয়া হয়',
        'Specific herb or spice reactions': 'নির্দিষ্ট ভেষজ বা মসলায় প্রতিক্রিয়া হয়',
        'Food-based plant allergies': 'উদ্ভিদজাত খাবারে অ্যালার্জি',
        'Skin reactions to topical herbs': 'ত্বকে ভেষজ লাগালে প্রতিক্রিয়া হয়',
        'Blood pressure medications': 'রক্তচাপের ওষুধ',
        'Diabetes management drugs': 'ডায়াবেটিস নিয়ন্ত্রণের ওষুধ',
        'Heart or cardiac medications': 'হৃদ্‌যন্ত্রের ওষুধ',
        'Pain relievers or anti-inflammatories': 'ব্যথানাশক বা প্রদাহ কমানোর ওষুধ',
        'Other prescription medications': 'অন্যান্য চিকিৎসকের পরামর্শে নেওয়া ওষুধ',
        'No allopathic medicines': 'কোনো অ্যালোপ্যাথিক ওষুধ নয়',
        'Boost immune system and prevent illness': 'রোগ প্রতিরোধক্ষমতা বাড়ানো ও অসুস্থতা প্রতিরোধ',
        'Reduce inflammation and pain': 'প্রদাহ ও ব্যথা কমানো',
        'Manage stress and improve mental health': 'মানসিক চাপ সামলানো ও মানসিক স্বাস্থ্য ভালো করা',
        'Improve digestive health': 'হজমশক্তি ভালো করা',
        'Better sleep quality': 'ঘুমের মান উন্নত করা',
        'General wellness and vitality': 'সামগ্রিক সুস্থতা ও কর্মশক্তি বাড়ানো',
        'Back or spinal issues': 'পিঠ বা মেরুদণ্ডের সমস্যা',
        'Knee or joint problems': 'হাঁটু বা জয়েন্টের সমস্যা',
        'Neck or shoulder pain': 'ঘাড় বা কাঁধে ব্যথা',
        'Previous injuries or surgeries': 'আগের আঘাত বা অস্ত্রোপচার',
        'Chronic health conditions': 'দীর্ঘমেয়াদি স্বাস্থ্যসমস্যা',
        'No significant physical limitations': 'উল্লেখযোগ্য কোনো শারীরিক সীমাবদ্ধতা নেই',
        'Very stiff and inflexible': 'শরীর খুব শক্ত, নমনীয়তা কম',
        'Somewhat stiff, limited range of motion': 'কিছুটা শক্ত, নড়াচড়ার পরিসর সীমিত',
        'Average flexibility': 'মাঝারি নমনীয়তা',
        'Quite flexible and mobile': 'বেশ নমনীয়, সহজে নড়াচড়া করতে পারি',
        'Very flexible with good range of motion': 'খুব নমনীয়, নড়াচড়ার পরিসর ভালো',
        'Often feel short of breath': 'প্রায়ই শ্বাসকষ্ট হয়',
        'Shallow or rapid breathing': 'অগভীর বা দ্রুত শ্বাস নিই',
        'Normal breathing patterns': 'স্বাভাবিকভাবে শ্বাস নিই',
        'Deep, controlled breathing naturally': 'স্বাভাবিকভাবেই গভীর ও নিয়ন্ত্রিত শ্বাস নিই',
        'Practice breathing exercises regularly': 'নিয়মিত শ্বাসের ব্যায়াম করি',
        'Very high stress, difficulty managing': 'মানসিক চাপ খুব বেশি, সামলাতে কষ্ট হয়',
        'Moderate stress levels': 'মাঝারি মাত্রার মানসিক চাপ',
        'Low stress, generally relaxed': 'চাপ কম, সাধারণত স্বচ্ছন্দ থাকি',
        'Very calm and peaceful': 'খুব শান্ত ও প্রশান্ত থাকি',
        'Stress levels vary significantly': 'মানসিক চাপের মাত্রা অনেক ওঠানামা করে',
        '30+ minutes daily': 'প্রতিদিন ৩০ মিনিটের বেশি',
        '15-30 minutes daily': 'প্রতিদিন ১৫–৩০ মিনিট',
        'A few times per week': 'সপ্তাহে কয়েক দিন',
        'Weekends only': 'শুধু সপ্তাহান্তে',
        'Irregular, when possible': 'নিয়মিত নয়, সুযোগ হলে',
        'Better in warm, dry weather': 'উষ্ণ ও শুষ্ক আবহাওয়ায় ভালো লাগে',
        'Better in cool, moist conditions': 'ঠান্ডা ও আর্দ্র আবহাওয়ায় ভালো লাগে',
        'Comfortable in moderate weather': 'মাঝারি আবহাওয়ায় স্বস্তি লাগে',
        "Weather changes don't affect me much": 'আবহাওয়ার পরিবর্তনে তেমন প্রভাব পড়ে না',
        'Prefer warm, cooked foods': 'গরম, রান্না করা খাবার পছন্দ করি',
        'Like cold, raw foods and salads': 'ঠান্ডা, কাঁচা খাবার ও সালাদ পছন্দ করি',
        'Mixed preferences, balanced diet': 'বিভিন্ন ধরনের খাবার খাই, সুষম খাদ্যাভ্যাস',
        'Follow specific dietary restrictions': 'নির্দিষ্ট খাদ্যবিধি মেনে চলি',
        'Early sleeper, early riser': 'তাড়াতাড়ি ঘুমাই, তাড়াতাড়ি উঠি',
        'Late sleeper, late riser': 'দেরিতে ঘুমাই, দেরিতে উঠি',
        'Irregular sleep patterns': 'ঘুমের সময় অনিয়মিত',
        'Good sleep quality overall': 'সামগ্রিকভাবে ঘুমের মান ভালো',
        'High energy, very active lifestyle': 'শক্তি বেশি, খুব সক্রিয় জীবনযাপন',
        'Moderate activity levels': 'মাঝারি মাত্রায় শারীরিক কাজকর্ম করি',
        'Prefer rest and relaxation': 'বিশ্রাম ও আরাম করতে পছন্দ করি',
        'Good balance of activity and rest': 'কাজকর্ম ও বিশ্রামের মধ্যে ভালো ভারসাম্য রাখি',
        'Morning time': 'সকালে',
        'Evening or night time': 'সন্ধ্যায় বা রাতে',
        'During weather changes': 'আবহাওয়া পরিবর্তনের সময়',
        'With physical movement': 'শারীরিক নড়াচড়া করলে',
        'During rest or inactivity': 'বিশ্রাম বা নিষ্ক্রিয় অবস্থায়',
        'No specific pattern': 'নির্দিষ্ট কোনো ধরন নেই',
        'Warmth or heat application': 'উষ্ণতা বা গরম সেঁক দিলে',
        'Cold or cool applications': 'ঠান্ডা সেঁক দিলে',
        'Movement and exercise': 'নড়াচড়া ও ব্যায়াম করলে',
        'Rest and lying down': 'বিশ্রাম নিলে বা শুয়ে থাকলে',
        'Fresh air and open spaces': 'খোলা জায়গা ও নির্মল বাতাসে',
        'Pressure or firm touch': 'চাপ দিলে বা দৃঢ়ভাবে স্পর্শ করলে',
        'Always feel cold, seek warmth': 'সবসময় ঠান্ডা লাগে, গরম থাকতে চাই',
        'Always feel hot, seek coolness': 'সবসময় গরম লাগে, ঠান্ডা থাকতে চাই',
        'Temperature sensitivity varies': 'তাপমাত্রার প্রতি সংবেদনশীলতা পরিবর্তিত হয়',
        'Comfortable with normal temperatures': 'স্বাভাবিক তাপমাত্রায় স্বস্তি লাগে',
        'Like sympathy and feel better with consolation': 'সহানুভূতি ভালো লাগে, সান্ত্বনা পেলে স্বস্তি পাই',
        'Dislike sympathy, prefer to be alone': 'সহানুভূতি পছন্দ নয়, একা থাকতে চাই',
        'Indifferent to sympathy': 'সহানুভূতিতে বিশেষ কিছু অনুভব করি না',
        'Sometimes helpful, sometimes irritating': 'কখনো ভালো লাগে, কখনো বিরক্ত লাগে',
        'Strong craving for salty foods': 'নোনতা খাবারের প্রতি প্রবল আকাঙ্ক্ষা',
        'Desire for sweet foods': 'মিষ্টি খাবার খেতে ইচ্ছা করে',
        'Prefer sour or spicy foods': 'টক বা ঝাল খাবার পছন্দ করি',
        'No specific cravings': 'বিশেষ কোনো খাবারের আকাঙ্ক্ষা নেই',
        'Definite food aversions or dislikes': 'কিছু খাবারে স্পষ্ট অনীহা বা অপছন্দ আছে',
        'Dry tongue with altered taste': 'জিহ্বা শুষ্ক, স্বাদ অনুভূতিতে পরিবর্তন',
        'Coated or thick tongue': 'জিহ্বায় পুরু আস্তরণ',
        'Normal tongue appearance and taste': 'জিহ্বা ও স্বাদ অনুভূতি স্বাভাবিক',
        'Excessive saliva production': 'মুখে অতিরিক্ত লালা তৈরি হয়',
        'Persistent bitter taste in mouth': 'মুখে সবসময় তেতো স্বাদ লাগে',
        'Skin appears pale or dull': 'ত্বক ফ্যাকাশে বা অনুজ্জ্বল দেখায়',
        'Skin has reddish appearance': 'ত্বকে লালচে ভাব দেখা যায়',
        'Yellowish tint to skin': 'ত্বকে হলদেটে আভা দেখা যায়',
        'Normal, healthy skin color': 'ত্বকের রং স্বাভাবিক ও স্বাস্থ্যকর',
        'Skin appears darker than usual': 'ত্বক স্বাভাবিকের চেয়ে গাঢ় দেখায়',
        'Voice is weak or hoarse': 'কণ্ঠস্বর দুর্বল বা ভাঙা',
        'Voice is loud and strong': 'কণ্ঠস্বর জোরালো ও স্পষ্ট',
        'Voice quality changes frequently': 'কণ্ঠস্বরের ধরন প্রায়ই বদলে যায়',
        'Normal voice tone and clarity': 'কণ্ঠস্বরের স্বর ও স্পষ্টতা স্বাভাবিক',
        'Voice gets tired easily': 'কথা বলতে বলতে সহজেই কণ্ঠ ক্লান্ত হয়ে যায়',
        'Eyes feel dry or irritated': 'চোখ শুষ্ক বা জ্বালাপোড়া করে',
        'Eyes water frequently': 'চোখ থেকে প্রায়ই পানি পড়ে',
        'Vision problems or changes': 'দৃষ্টিশক্তিতে সমস্যা বা পরিবর্তন',
        'Normal, healthy eyes': 'চোখ স্বাভাবিক ও সুস্থ',
        'Eyes feel heavy or tired': 'চোখ ভারী বা ক্লান্ত লাগে',
        'Frequent constipation issues': 'প্রায়ই কোষ্ঠকাঠিন্য হয়',
        'Loose stools frequently': 'প্রায়ই পাতলা পায়খানা হয়',
        'Normal, regular bowel movements': 'মলত্যাগ স্বাভাবিক ও নিয়মিত',
        'Urination problems or changes': 'প্রস্রাবে সমস্যা বা পরিবর্তন',
        'Both bowel and urinary issues': 'মলত্যাগ ও প্রস্রাব—দুটিতেই সমস্যা'
    };

    const translateNewContent = async root => {
        const language = manager.getCurrentLanguage();
        if (language !== 'bn') return;

        const texts = [];
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const node = walker.currentNode;
            if (!node.nodeValue.trim()) continue;

            const original = manager.originalTextByNode.get(node) || node.nodeValue;
            if (!manager.staticTextNodes.has(node)) {
                manager.staticTextNodes.add(node);
                manager.originalTextByNode.set(node, original);
            }
            const trimmed = original.trim();
            if (!localTranslations[trimmed] && !manager.runtimeTranslations.bn?.[trimmed]) {
                texts.push(trimmed);
            }
        }

        if (texts.length) {
            await manager.requestTranslations(texts, language);
        }
        manager.updatePageText(false);
    };

    const assessmentTranslations = [
        'Traditional Constitutional Analysis - Duration: 10-15 minutes',
        'Dravyaguna Safety Assessment - Duration: 8-12 minutes',
        'Physical & Mental Readiness Evaluation - Duration: 10-15 minutes',
        'Mizaj & Essential Factors Assessment - Duration: 8-12 minutes',
        'Individualistic Case Taking - Duration: 12-18 minutes',
        'Mukkutram & Envagai Thervu Analysis - Duration: 10-15 minutes',
        '🌿 Ayurvedic Constitutional Assessment',
        '🌿 Herbal Medicine Consultation',
        '🧘 Yoga & Naturopathy Evaluation',
        '🌙 Unani Medicine Assessment',
        '💊 Classical Homeopathy Case-Taking',
        '⚗️ Siddha System Evaluation',
        'Ayurvedic Assessment',
        'Herbal Medicine Consultation',
        'Yoga & Naturopathy',
        'Unani Medicine',
        'Classical Homeopathy',
        'Siddha System',
        'Ayurvedic',
        'Herbal',
        'Yoga',
        'Unani',
        'Homeopathy',
        'Siddha',
        'Assessment',
        'Traditional Medicine Evaluation',
        'Please consult with a qualified Ayurvedic practitioner for proper diagnosis',
        'Please consult with a qualified herbal practitioner for proper diagnosis',
        'Please consult with a qualified yoga practitioner for proper diagnosis',
        'Please consult with a qualified unani practitioner for proper diagnosis',
        'Please consult with a qualified homeopathy practitioner for proper diagnosis',
        'Please consult with a qualified siddha practitioner for proper diagnosis',
        'Assessment Successfully Submitted!',
        'Your {system} assessment has been completed and sent to the doctor.',
        'Assessment Details:',
        'Patient:',
        'Completion Time:',
        'Your assessment report is now available on the doctor dashboard for this patient.',
        'Next Steps:',
        'Proceed to book appointment with {system} practitioner',
        'Bring this Assessment ID: {id}',
        'The doctor can submit a response that you can view in Doctor Remarks',
        'Thank you for using MediKiosk AYUSH services!'
    ];

    window.ayushTranslate = text => {
        if (manager.getCurrentLanguage() !== 'bn') return text;
        return localTranslations[text]
            || manager.translations.bn?.[text]
            || manager.runtimeTranslations.bn?.[text]
            || manager.translate(text, text);
    };
    window.ayushTranslateOption = option => manager.getCurrentLanguage() === 'bn'
        ? window.ayushTranslate(option.replace(/\s+\([^)]*\)$/, ''))
        : option;

    window.ayushPrepareTranslations = async () => {
        if (manager.getCurrentLanguage() !== 'bn') return true;
        if (window.location.protocol === 'file:') return false;

        const texts = [...assessmentTranslations];
        try {
            if (typeof questions !== 'undefined') {
                Object.values(questions).forEach(questionSet => {
                    questionSet.forEach(question => {
                        texts.push(question.text, ...question.options.map(option => option.replace(/\s+\([^)]*\)$/, '')));
                    });
                });
            }
            if (typeof analyzeResponses === 'function' && typeof currentSystem !== 'undefined') {
                const previousSystem = currentSystem;
                Object.keys(questions || {}).forEach(system => {
                    currentSystem = system;
                    const analysis = analyzeResponses();
                    texts.push(...analysis.findings, ...analysis.recommendations);
                });
                currentSystem = previousSystem;
            }

            const uniqueTexts = [...new Set(texts)];
            await manager.requestTranslations(uniqueTexts, 'bn');
            const untranslated = uniqueTexts.filter(text =>
                !localTranslations[text] && !manager.runtimeTranslations.bn?.[text]
            );
            if (untranslated.length) {
                throw new Error(`Bengali translations are unavailable for ${untranslated.length} AYUSH assessment strings.`);
            }
            return true;
        } catch (error) {
            console.error('Could not prepare Bengali AYUSH assessment translations:', error);
            return false;
        }
    };
    window.ayushTranslationsReady = window.ayushPrepareTranslations();

    if (manager.getCurrentLanguage() === 'bn') {
        document.title = localTranslations[document.title] || document.title;
        document.documentElement.lang = 'bn';
        if (!manager.runtimeTranslations.bn) manager.runtimeTranslations.bn = {};
        Object.entries(localTranslations).forEach(([english, bengali]) => {
            manager.runtimeTranslations.bn[english] = bengali;
        });
        manager.saveRuntimeTranslations();
        manager.updatePageText(false);
        manager.ensurePageTranslations().then(() => translateNewContent(document.body));

        let translationTimer;
        const observer = new MutationObserver(records => {
            const added = records.flatMap(record => Array.from(record.addedNodes))
                .filter(node => node.nodeType === Node.ELEMENT_NODE || node.nodeType === Node.TEXT_NODE);
            if (!added.length) return;

            clearTimeout(translationTimer);
            translationTimer = setTimeout(() => {
                added.forEach(node => {
                    if (node.nodeType === Node.TEXT_NODE) {
                        const parent = node.parentElement;
                        if (parent && !manager.staticTextNodes.has(node) && node.nodeValue.trim()) {
                            const original = node.nodeValue;
                            manager.staticTextNodes.add(node);
                            manager.originalTextByNode.set(node, original);
                        }
                    }
                });
                translateNewContent(document.body);
            }, 0);
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }
})();
