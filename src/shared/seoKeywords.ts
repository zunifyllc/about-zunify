export interface SeoProfile {
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  viralHook: string;
}

export const SITE_BRAND_KEYWORDS: string[] = [
  'About Zunify',
  'Zunify LLC',
  'free online tools 2026',
  'all-in-one web tools platform',
  'browser-based tools no signup',
  'privacy-first online utilities no upload',
  '50 free online tools',
  'ZunifyPDF',
  'ZunifyImage',
  'Zunify Passport',
  'ZunifyResumes',
  'Zunify Construct',
  'ZunifyQR',
  'VidFetch',
  'DeepSocial',
  'Zunify AI Naira 1.1',
];

export const PRODUCT_SEO_PROFILES: Record<string, SeoProfile> = {
  // CATEGORY 01 — PDF & DOCUMENTS
  'zunify-pdf': {
    seoTitle: 'ZunifyPDF — Free Online PDF Toolkit (Merge, Compress & Convert) | Zunify',
    seoDescription:
      'All-in-one free online PDF toolkit to merge, split, compress, convert, and organize PDF documents directly in your browser with no signup or watermark.',
    keywords: ['free online PDF tools', 'all-in-one PDF toolkit', 'edit PDF online free', 'PDF converter online no upload', 'browser PDF tools 2026', 'ZunifyPDF'],
    viralHook: 'Explore ZunifyPDF — an all-in-one browser-first PDF toolkit for merging, compressing, and converting PDFs without desktop bloat.',
  },
  'zunify-pdf-compress': {
    seoTitle: 'ZunifyPDFCompress — Free Online PDF Compressor Without Losing Quality',
    seoDescription:
      'Compress PDF online for free to reduce PDF file size without losing readability. Fast, privacy-first PDF compression in your browser with no watermark.',
    keywords: ['compress PDF online free', 'reduce PDF file size', 'PDF compressor no watermark', 'compress PDF without losing quality', 'shrink PDF online 2026', 'ZunifyPDFCompress'],
    viralHook: 'Shrink large PDF files cleanly in your browser with ZunifyPDFCompress — part of Zunify LLC’s 50-tool roadmap.',
  },
  'zunify-jpg-to-pdf': {
    seoTitle: 'ZunifyJPGtoPDF — Free Online JPG to PDF Converter (Fast & Private)',
    seoDescription:
      'Convert JPG, JPEG, and PNG images into clean PDF documents online for free. Combine multiple photos into one PDF directly in your browser.',
    keywords: ['JPG to PDF converter free', 'convert image to PDF online', 'photos to PDF no signup', 'combine JPG to PDF', 'image to PDF tool 2026', 'ZunifyJPGtoPDF'],
    viralHook: 'Turn JPG photos into clean, shareable PDF documents in seconds with ZunifyJPGtoPDF.',
  },
  'zunify-pdf-to-jpg': {
    seoTitle: 'ZunifyPDFtoJPG — Free Online PDF to JPG Image Converter',
    seoDescription:
      'Convert PDF pages to high-resolution JPG images online for free. Extract every page of a PDF as crisp images right in your browser.',
    keywords: ['PDF to JPG converter free', 'convert PDF pages to images', 'extract images from PDF online', 'PDF to JPEG no watermark', 'ZunifyPDFtoJPG'],
    viralHook: 'Extract crisp JPG images from any PDF page with ZunifyPDFtoJPG on About Zunify.',
  },
  'zunify-pdf-merge': {
    seoTitle: 'ZunifyPDFMerge — Merge & Split PDF Files Online Free (No Limits)',
    seoDescription:
      'Merge multiple PDF files into one document or split PDF pages online for free. Reorder, combine, and organize PDFs cleanly in your browser.',
    keywords: ['merge PDF files online free', 'combine PDF online', 'split PDF pages free', 'PDF merger no signup', 'organize PDF pages 2026', 'ZunifyPDFMerge'],
    viralHook: 'Combine and split PDF files effortlessly in your browser with ZunifyPDFMerge.',
  },
  'zunify-scan': {
    seoTitle: 'ZunifyScan — Free Online Document Scanner & Clean PDF Creator',
    seoDescription:
      'Turn smartphone document photos into crisp, clean digital scans and PDFs. Fast browser and mobile document scanning by Zunify LLC.',
    keywords: ['online document scanner free', 'scan documents to PDF', 'photo to clean PDF scan', 'mobile document scanner PWA', 'ZunifyScan'],
    viralHook: 'Transform document photos into clean, readable digital scans with ZunifyScan.',
  },
  'zunify-ocr': {
    seoTitle: 'ZunifyOCR — Free Online Image to Text & AI OCR Extractor',
    seoDescription:
      'Extract editable text from images and scanned PDFs online for free using accurate optical character recognition (OCR) in your browser.',
    keywords: ['free OCR online', 'image to text converter', 'extract text from PDF scan', 'online optical character recognition 2026', 'photo to text free', 'ZunifyOCR'],
    viralHook: 'Convert scanned documents and images into editable text with ZunifyOCR.',
  },
  'zunify-resume': {
    seoTitle: 'ZunifyResume — Free Online Resume & ATS CV Builder (2026 Templates)',
    seoDescription:
      'Build a professional, ATS-friendly resume or CV online for free with clean customizable templates and instant PDF export.',
    keywords: ['free online resume builder 2026', 'ATS resume maker free', 'CV builder online', 'professional resume templates PDF', 'ZunifyResume'],
    viralHook: 'Create clean, ATS-ready resumes and CVs with ZunifyResume — part of the Zunify 50-tool ecosystem.',
  },
  'zunify-invoice': {
    seoTitle: 'ZunifyInvoice — Free Online Invoice, Quote & Receipt Generator',
    seoDescription:
      'Create professional invoices, quotations, and payment receipts online for free. Ideal for freelancers, agencies, and small businesses.',
    keywords: ['free invoice generator online', 'create PDF invoice free', 'quotation and receipt maker', 'freelance invoice template 2026', 'ZunifyInvoice'],
    viralHook: 'Generate clean client invoices, quotes, and receipts in seconds with ZunifyInvoice.',
  },
  'zunify-sign': {
    seoTitle: 'ZunifySign — Free Online Electronic Signature & PDF Signing Tool',
    seoDescription:
      'Create electronic signatures and sign PDF documents online for free. Fast, private browser-based e-signature utility with no bulky installs.',
    keywords: ['sign PDF online free', 'electronic signature maker', 'free e-signature tool 2026', 'digital document signing online', 'ZunifySign'],
    viralHook: 'Sign PDFs and create clean electronic signatures online with ZunifySign.',
  },

  // CATEGORY 02 — IMAGE & CREATIVE
  'zunify-convert': {
    seoTitle: 'ZunifyConvert — Free Online Image Converter (JPG, PNG, WebP, AVIF)',
    seoDescription:
      'Convert images between JPG, PNG, WebP, AVIF, and HEIC online for free. Fast browser-based image format converter with zero watermarks.',
    keywords: ['free image converter online', 'WebP to JPG converter', 'PNG to JPG online free', 'JPG to WebP converter 2026', 'HEIC to JPG browser', 'ZunifyConvert'],
    viralHook: 'Convert JPG, PNG, WebP, and AVIF images instantly in your browser with ZunifyConvert.',
  },
  'zunify-compress': {
    seoTitle: 'ZunifyCompress — Free Online Image Compressor (Reduce to 100KB)',
    seoDescription:
      'Compress JPG, PNG, and WebP images online for free without losing visual sharpness. Shrink photos for websites, forms, and fast Core Web Vitals.',
    keywords: ['compress image online free', 'reduce image size to 100KB', 'JPG PNG WebP compressor', 'optimize images for web 2026', 'ZunifyCompress'],
    viralHook: 'Optimize JPG, PNG, and WebP photos for faster websites with ZunifyCompress.',
  },
  'zunify-resize': {
    seoTitle: 'ZunifyResize — Free Online Image Resizer & Photo Cropper',
    seoDescription:
      'Resize and crop images to exact pixel dimensions or social media aspect ratios online for free. Fast, accurate browser photo resizing.',
    keywords: ['resize image online free', 'crop image to exact pixels', 'photo resizer for Instagram YouTube', 'bulk image dimension editor', 'ZunifyResize'],
    viralHook: 'Resize and crop images to exact dimensions in seconds with ZunifyResize.',
  },
  'zunify-remove-bg': {
    seoTitle: 'ZunifyRemoveBG — Free AI Background Remover Online (Transparent PNG)',
    seoDescription:
      'Remove backgrounds from photos online for free and export clean transparent PNGs. Ideal for e-commerce listings, profiles, and thumbnails.',
    keywords: ['free AI background remover', 'remove background from photo online', 'transparent PNG maker free', 'cutout background no signup 2026', 'ZunifyRemoveBG'],
    viralHook: 'Erase photo backgrounds cleanly in one click with ZunifyRemoveBG.',
  },
  'zunify-passport': {
    seoTitle: 'ZunifyPassport — Free Online Passport & Visa Photo Maker (2x2 & Global)',
    seoDescription:
      'Create compliant passport, visa, and ID photos online for free. Supports 2x2 inch US, UK, Schengen, and global ID dimensions right in your browser.',
    keywords: ['free passport photo maker online', '2x2 passport photo creator', 'visa ID photo maker free', 'official passport photo size 2026', 'ZunifyPassport'],
    viralHook: 'Make compliant passport and visa photos right in your browser with ZunifyPassport.',
  },
  'zunify-thumbnail': {
    seoTitle: 'ZunifyThumbnail — Free Online YouTube & Video Thumbnail Maker',
    seoDescription:
      'Design high-CTR YouTube and video thumbnails online for free. Fast creator-focused layouts, bold typography, and crisp 16:9 exports.',
    keywords: ['free YouTube thumbnail maker', 'online thumbnail designer', 'viral video thumbnail creator 2026', '16:9 thumbnail editor free', 'ZunifyThumbnail'],
    viralHook: 'Design scroll-stopping YouTube thumbnails faster with ZunifyThumbnail.',
  },
  'zunify-design': {
    seoTitle: 'ZunifyDesign — Free Online Graphic Design & Social Media Post Maker',
    seoDescription:
      'Create social media graphics, banners, flyers, and brand visuals online for free with ZunifyDesign’s clean browser-first studio.',
    keywords: ['free online graphic design tool', 'social media post maker free', 'banner and flyer creator online', 'Canva alternative browser 2026', 'ZunifyDesign'],
    viralHook: 'Create clean social posts, banners, and brand graphics in your browser with ZunifyDesign.',
  },
  'zunify-icon': {
    seoTitle: 'ZunifyIcon — Free Favicon & App Icon Generator (ICO, PNG, PWA)',
    seoDescription:
      'Generate website favicons, Apple Touch icons, and Android PWA icon packs from any image online for free in one click.',
    keywords: ['free favicon generator online', 'app icon generator PNG ICO', 'PWA icon pack maker', 'website icon creator 2026', 'ZunifyIcon'],
    viralHook: 'Generate complete favicon and PWA app icon packs in seconds with ZunifyIcon.',
  },
  'zunify-photo': {
    seoTitle: 'ZunifyPhoto — Free Online Photo Editor (Filters, Crop & Retouch)',
    seoDescription:
      'Edit photos online for free with clean adjustments, filters, cropping, and quick export directly in your desktop or mobile browser.',
    keywords: ['free online photo editor', 'edit photos in browser no signup', 'online image retouching tool 2026', 'web photo studio free', 'ZunifyPhoto'],
    viralHook: 'Edit and polish photos directly in your browser with ZunifyPhoto.',
  },
  'zunify-enhance': {
    seoTitle: 'ZunifyEnhance — Free Online AI Image Enhancer & 4K Photo Upscaler',
    seoDescription:
      'Enhance blurry photos, sharpen details, and upscale image resolution online for free with ZunifyEnhance.',
    keywords: ['free AI image upscaler', 'enhance photo quality online', 'upscale image to 4K free', 'sharpen blurry photo online 2026', 'ZunifyEnhance'],
    viralHook: 'Sharpen and upscale low-res photos cleanly with ZunifyEnhance.',
  },

  // CATEGORY 03 — CALCULATORS & FINANCE
  'zunify-age': {
    seoTitle: 'ZunifyAge — Free Online Exact Age Calculator (Years, Months, Days)',
    seoDescription:
      'Calculate your exact age in years, months, weeks, and days plus upcoming birthday countdowns online for free.',
    keywords: ['exact age calculator online', 'calculate age by date of birth', 'birthday countdown calculator', 'age difference calculator 2026', 'ZunifyAge'],
    viralHook: 'Calculate exact age in years, months, and days instantly with ZunifyAge.',
  },
  'zunify-calculator': {
    seoTitle: 'ZunifyCalculator — Free Online Scientific & Percentage Calculator',
    seoDescription:
      'Fast, accurate online scientific, mathematical, and percentage calculator for students, engineers, and everyday calculations.',
    keywords: ['free online scientific calculator', 'percentage calculator online', 'everyday math calculator web', 'browser calculator PWA 2026', 'ZunifyCalculator'],
    viralHook: 'Solve scientific, percentage, and everyday math cleanly with ZunifyCalculator.',
  },
  'zunify-mortgage': {
    seoTitle: 'ZunifyMortgage — Free Mortgage Payment & Affordability Calculator',
    seoDescription:
      'Estimate monthly mortgage payments, total interest, down payment impact, and amortization schedules online for free.',
    keywords: ['free mortgage calculator 2026', 'monthly mortgage payment estimator', 'home loan amortization schedule', 'mortgage affordability calculator', 'ZunifyMortgage'],
    viralHook: 'Plan home financing with clear monthly payment and amortization breakdowns on ZunifyMortgage.',
  },
  'zunify-loan': {
    seoTitle: 'ZunifyLoan — Free Loan EMI & Repayment Interest Calculator',
    seoDescription:
      'Calculate monthly loan EMI, total interest payable, and repayment timelines for personal, auto, and business loans online for free.',
    keywords: ['free loan EMI calculator', 'monthly loan payment calculator', 'personal loan interest estimator 2026', 'auto loan repayment schedule', 'ZunifyLoan'],
    viralHook: 'Calculate exact monthly loan EMIs and total interest instantly with ZunifyLoan.',
  },
  'zunify-salary': {
    seoTitle: 'ZunifySalary — Free Salary, Hourly Pay & Overtime Calculator',
    seoDescription:
      'Convert hourly wages to annual salary, calculate overtime pay, and estimate take-home earnings online for free.',
    keywords: ['salary to hourly calculator free', 'hourly wage calculator online', 'overtime pay calculator 2026', 'annual income estimator', 'ZunifySalary'],
    viralHook: 'Convert hourly rates, overtime, and annual salaries cleanly with ZunifySalary.',
  },
  'zunify-tax': {
    seoTitle: 'ZunifyTax — Free Online Income Tax Estimator & Bracket Calculator',
    seoDescription:
      'Estimate country-specific income tax slabs, deductions, and net take-home pay online for free with ZunifyTax.',
    keywords: ['free income tax calculator 2026', 'tax bracket estimator online', 'net take home salary tax tool', 'annual tax calculator', 'ZunifyTax'],
    viralHook: 'Estimate income tax brackets and net take-home pay clearly with ZunifyTax.',
  },
  'zunify-interest': {
    seoTitle: 'ZunifyInterest — Free Compound Interest & Savings Growth Calculator',
    seoDescription:
      'Project compound interest growth, recurring monthly contributions, and long-term investment returns online for free.',
    keywords: ['compound interest calculator free', 'investment growth calculator 2026', 'savings return estimator online', 'monthly compounding calculator', 'ZunifyInterest'],
    viralHook: 'See how compound interest grows your savings over time with ZunifyInterest.',
  },
  'zunify-grade': {
    seoTitle: 'ZunifyGrade — Free Cumulative GPA & Percentage Grade Calculator',
    seoDescription:
      'Calculate semester GPA, cumulative CGPA, and percentage grades across 4.0 and 5.0 scales online for free.',
    keywords: ['free GPA calculator online', 'cumulative CGPA calculator', 'college grade percentage tool 2026', 'semester GPA estimator', 'ZunifyGrade'],
    viralHook: 'Track semester GPA, CGPA, and percentages effortlessly with ZunifyGrade.',
  },
  'zunify-fitness': {
    seoTitle: 'ZunifyFitness — Free Online BMI, BMR & Wellness Calculator',
    seoDescription:
      'Calculate your Body Mass Index (BMI) and essential daily wellness metrics online for free using transparent formulas.',
    keywords: ['free BMI calculator online', 'body mass index calculator 2026', 'health and fitness calculator', 'ideal weight wellness estimator', 'ZunifyFitness'],
    viralHook: 'Check BMI and core wellness metrics instantly with ZunifyFitness.',
  },
  'zunify-construct': {
    seoTitle: 'ZunifyConstruct — Free Construction Area, Volume & Material Calculator',
    seoDescription:
      'Calculate concrete volume, tile area, paint coverage, and construction material quantities online for free.',
    keywords: ['construction material calculator free', 'concrete volume calculator online', 'square footage area calculator 2026', 'building estimation tool', 'ZunifyConstruct'],
    viralHook: 'Estimate construction area, volume, and materials accurately with ZunifyConstruct.',
  },

  // CATEGORY 04 — VIDEO & AUDIO
  'zunify-video-compress': {
    seoTitle: 'ZunifyVideoCompress — Free Online Video Compressor (No Watermark)',
    seoDescription:
      'Compress MP4 and WebM videos online for free to reduce file size without watermarks. Ideal for WhatsApp, email, and web sharing.',
    keywords: ['free online video compressor', 'compress MP4 no watermark', 'reduce video file size online 2026', 'shrink video for WhatsApp', 'ZunifyVideoCompress'],
    viralHook: 'Shrink large MP4 videos cleanly without watermarks using ZunifyVideoCompress.',
  },
  'zunify-extract': {
    seoTitle: 'ZunifyExtract — Free Online MP4 to MP3 Video-to-Audio Converter',
    seoDescription:
      'Extract crisp MP3 audio from MP4 and video files online for free right in your browser. Fast, private video-to-audio conversion.',
    keywords: ['MP4 to MP3 converter free', 'extract audio from video online', 'video to MP3 browser tool 2026', 'free audio extractor', 'ZunifyExtract'],
    viralHook: 'Extract clean MP3 audio from any MP4 video in seconds with ZunifyExtract.',
  },
  'zunify-video-cut': {
    seoTitle: 'ZunifyVideoCut — Free Online Video Trimmer & Clip Cutter',
    seoDescription:
      'Trim, cut, and shorten video clips online for free with frame-accurate start and end points directly in your browser.',
    keywords: ['free online video trimmer', 'cut MP4 video online no watermark', 'trim video clips in browser 2026', 'online video cutter', 'ZunifyVideoCut'],
    viralHook: 'Trim and cut video clips fast in your browser with ZunifyVideoCut.',
  },
  'zunify-ringtone': {
    seoTitle: 'ZunifyRingtone — Free Online Audio Cutter & MP3 Ringtone Maker',
    seoDescription:
      'Cut MP3 songs and audio tracks into custom mobile ringtones online for free with fade-in and fade-out controls.',
    keywords: ['free online ringtone maker', 'MP3 audio cutter online', 'trim song for ringtone 2026', 'custom phone ringtone creator', 'ZunifyRingtone'],
    viralHook: 'Create custom mobile ringtones from any audio clip with ZunifyRingtone.',
  },
  'zunify-gif': {
    seoTitle: 'ZunifyGIF — Free Online Video to GIF Converter & Animated GIF Maker',
    seoDescription:
      'Convert MP4 video clips into smooth, lightweight animated GIFs online for free with custom FPS and resolution controls.',
    keywords: ['video to GIF converter free', 'MP4 to GIF maker online', 'animated GIF creator no watermark 2026', 'make GIF from video', 'ZunifyGIF'],
    viralHook: 'Turn short video moments into crisp animated GIFs with ZunifyGIF.',
  },
  'zunify-audio': {
    seoTitle: 'ZunifyAudio — Free Online Audio Format Converter (MP3, WAV, OGG)',
    seoDescription:
      'Convert audio files between MP3, WAV, M4A, FLAC, and OGG online for free with fast browser-based processing.',
    keywords: ['free online audio converter', 'WAV to MP3 converter online', 'M4A to MP3 free 2026', 'audio format converter browser', 'ZunifyAudio'],
    viralHook: 'Convert MP3, WAV, M4A, and OGG audio files cleanly with ZunifyAudio.',
  },
  'zunify-screen': {
    seoTitle: 'ZunifyScreen — Free Online Screen Recorder (No Install, No Watermark)',
    seoDescription:
      'Record your desktop screen, browser tab, and microphone audio online for free with zero watermarks or software installs.',
    keywords: ['free online screen recorder', 'browser screen recorder no watermark', 'record screen with audio free 2026', 'Chrome screen capture tool', 'ZunifyScreen'],
    viralHook: 'Record your screen and browser tabs with zero watermarks using ZunifyScreen.',
  },
  'zunify-speech': {
    seoTitle: 'ZunifySpeech — Free Online Text to Speech (TTS) Voice Generator',
    seoDescription:
      'Convert written text into natural-sounding spoken audio online for free. Great for narration, study notes, and video voiceovers.',
    keywords: ['free text to speech online', 'online TTS voice generator 2026', 'read text aloud free', 'AI voiceover text to audio', 'ZunifySpeech'],
    viralHook: 'Turn written scripts and articles into spoken audio with ZunifySpeech.',
  },
  'zunify-voice': {
    seoTitle: 'ZunifyVoice — Free Online Voice Recorder & Microphone Audio Tool',
    seoDescription:
      'Record crisp voice notes, podcasts, and microphone audio directly in your browser for free with instant download.',
    keywords: ['free online voice recorder', 'record microphone audio in browser', 'web voice memo recorder 2026', 'online mic recorder', 'ZunifyVoice'],
    viralHook: 'Record clean voice notes right in your browser with ZunifyVoice.',
  },
  'zunify-subtitle': {
    seoTitle: 'ZunifySubtitle — Free Online Subtitle Editor & SRT/VTT Converter',
    seoDescription:
      'Edit, sync, and convert SRT, VTT, and ASS subtitle files online for free. Built for YouTube creators and video editors.',
    keywords: ['free online subtitle editor', 'SRT to VTT converter online', 'sync video subtitles free 2026', 'caption timing editor', 'ZunifySubtitle'],
    viralHook: 'Edit, sync, and convert SRT & VTT video subtitles effortlessly with ZunifySubtitle.',
  },

  // CATEGORY 05 — DEVELOPER & EVERYDAY UTILITIES
  'zunify-qr': {
    seoTitle: 'ZunifyQR — Free QR Code & Barcode Generator Online (PNG & SVG)',
    seoDescription:
      'Create custom QR codes and barcodes for URLs, Wi-Fi, vCards, and WhatsApp links online for free with high-res PNG and SVG downloads.',
    keywords: ['free QR code generator online', 'create QR code PNG SVG', 'barcode generator free 2026', 'custom Wi-Fi QR maker', 'ZunifyQR'],
    viralHook: 'Generate crisp QR codes and barcodes in PNG & SVG with ZunifyQR.',
  },
  'zunify-words': {
    seoTitle: 'ZunifyWords — Free Online Word Counter, Character & Reading Time Tool',
    seoDescription:
      'Count words, characters, sentences, paragraphs, and estimated reading time in real time online for free.',
    keywords: ['free online word counter', 'character counter tool', 'sentence and reading time calculator 2026', 'SEO text length checker', 'ZunifyWords'],
    viralHook: 'Check word count, character limits, and reading time instantly with ZunifyWords.',
  },
  'zunify-fonts': {
    seoTitle: 'ZunifyFonts — Free Stylish Font & Unicode Fancy Text Generator',
    seoDescription:
      'Generate stylish Unicode fonts and copy-paste fancy text for Instagram bios, TikTok, X, and social media profiles online for free.',
    keywords: ['fancy text generator online', 'stylish Unicode fonts copy paste', 'Instagram bio font maker 2026', 'cool text generator free', 'ZunifyFonts'],
    viralHook: 'Create stylish copy-paste Unicode fonts for bios and posts with ZunifyFonts.',
  },
  'zunify-typing': {
    seoTitle: 'ZunifyTyping — Free Online Typing Speed Test (WPM & Accuracy)',
    seoDescription:
      'Test and improve your typing speed (WPM) and accuracy online for free with clean timed typing practice sessions.',
    keywords: ['free online typing speed test', 'WPM typing test online', 'typing accuracy practice 2026', '1 minute typing test free', 'ZunifyTyping'],
    viralHook: 'Test your WPM typing speed and accuracy in a clean interface with ZunifyTyping.',
  },
  'zunify-dev': {
    seoTitle: 'ZunifyDev — Free Online JSON Formatter, Validator & Developer Tools',
    seoDescription:
      'Format and validate JSON, encode Base64, decode JWTs, and test regexes online for free in one fast developer workbench.',
    keywords: ['free JSON formatter online', 'JSON validator beautifier', 'Base64 JWT developer tools 2026', 'online web developer utilities', 'ZunifyDev'],
    viralHook: 'Format JSON, decode JWTs, and run everyday dev utilities fast with ZunifyDev.',
  },
  'zunify-password': {
    seoTitle: 'ZunifyPassword — Free Strong & Secure Password Generator Online',
    seoDescription:
      'Generate cryptographically strong, random passwords locally in your browser for free with custom length and symbol rules.',
    keywords: ['secure password generator online', 'strong random password maker', 'privacy-first password generator 2026', 'local browser password tool', 'ZunifyPassword'],
    viralHook: 'Generate unbreakable passwords 100% locally in your browser with ZunifyPassword.',
  },
  'zunify-seo': {
    seoTitle: 'ZunifySEO — Free SEO Meta Tag, Open Graph & JSON-LD Schema Generator',
    seoDescription:
      'Generate Google-ready meta tags, Open Graph social cards, robots.txt, and JSON-LD structured data online for free.',
    keywords: ['free SEO meta tag generator', 'JSON-LD schema markup generator', 'Open Graph preview generator 2026', 'free technical SEO tools', 'ZunifySEO'],
    viralHook: 'Build clean meta tags, Open Graph cards, and JSON-LD schema fast with ZunifySEO.',
  },
  'zunify-link': {
    seoTitle: 'ZunifyLink — Free WhatsApp Link Generator (wa.me) & UTM Builder',
    seoDescription:
      'Create direct WhatsApp click-to-chat links with pre-filled messages and clean UTM campaign links online for free.',
    keywords: ['WhatsApp link generator free', 'create wa.me chat link', 'UTM link builder online 2026', 'click to chat WhatsApp link', 'ZunifyLink'],
    viralHook: 'Generate instant WhatsApp click-to-chat links with custom messages on ZunifyLink.',
  },
  'zunify-units': {
    seoTitle: 'ZunifyUnits — Free Online Unit Converter (Length, Weight, Temp, Data)',
    seoDescription:
      'Convert length, weight, temperature, area, volume, speed, and digital storage units accurately online for free.',
    keywords: ['free online unit converter', 'metric to imperial converter', 'length weight temperature converter 2026', 'measurement conversion tool', 'ZunifyUnits'],
    viralHook: 'Convert metric, imperial, and digital units instantaneously with ZunifyUnits.',
  },
  'zunify-time': {
    seoTitle: 'ZunifyTime — Free Online Stopwatch, Countdown Timer & Pomodoro Tool',
    seoDescription:
      'Use a clean full-screen online stopwatch, countdown timer, and focus interval clock right in your browser for free.',
    keywords: ['free online stopwatch', 'countdown timer online browser', 'Pomodoro focus timer free 2026', 'web time management tool', 'ZunifyTime'],
    viralHook: 'Stay focused with a clean online stopwatch and countdown timer on ZunifyTime.',
  },

  // EXISTING LIVE / ALPHA PRODUCTS
  deepsocial: {
    seoTitle: 'DeepSocial by Zunify — Community Platform for Stories & Ideas (Live)',
    seoDescription:
      'Join DeepSocial by Zunify LLC — a live social community platform to share stories, discover fresh ideas, and build meaningful connections online.',
    keywords: ['DeepSocial', 'DeepSocial Zunify', 'social community platform 2026', 'share stories and ideas online', 'meaningful conversations app', 'deepsocial.zunify.site'],
    viralHook: 'Join DeepSocial by Zunify — a live space for stories, fresh ideas, and meaningful conversations.',
  },
  'zunify-ai': {
    seoTitle: 'Zunify AI (Naira 1.1) — Multilingual AI Assistant (English & Urdu)',
    seoDescription:
      'Meet Naira 1.1 on Zunify AI — an open-source multilingual AI chat assistant supporting English, Urdu, and Roman Urdu with cloud and on-device modes.',
    keywords: ['Zunify AI', 'Naira 1.1 AI assistant', 'Urdu AI chatbot', 'Roman Urdu AI assistant', 'free multilingual AI chat 2026', 'open-source WebLLM AI'],
    viralHook: 'Meet Naira 1.1 on Zunify AI — a multilingual AI assistant built for English, Urdu, and Roman Urdu.',
  },
};

export const CATEGORY_SEO_PROFILES: Record<string, SeoProfile> = {
  'pdf-documents': {
    seoTitle: 'Free Online PDF & Document Tools — Compress, Merge, OCR | About Zunify',
    seoDescription:
      'Explore 10 browser-first PDF and document tools by Zunify LLC: compress PDF, merge & split, JPG to PDF, OCR image-to-text, resume builder, invoice maker, and e-sign.',
    keywords: ['free online PDF tools 2026', 'compress PDF online', 'merge PDF free', 'image to text OCR', 'resume and invoice maker', 'Zunify PDF tools'],
    viralHook: 'Explore 10 clean browser-first PDF & document tools on About Zunify.',
  },
  'image-creative': {
    seoTitle: 'Free Online Image & Creative Tools — Remove BG, Passport Photo, Resize | Zunify',
    seoDescription:
      'Discover 10 browser-based image tools from Zunify LLC: AI background remover, passport photo maker, image compressor, converter, resizer, and photo editor.',
    keywords: ['free online image tools 2026', 'AI background remover free', 'passport photo maker online', 'compress and resize image', 'WebP JPG PNG converter', 'Zunify image tools'],
    viralHook: 'Discover 10 fast browser-based image & creative tools on About Zunify.',
  },
  'calculators-finance': {
    seoTitle: 'Free Online Calculators — Mortgage, Loan EMI, BMI, GPA & Age | About Zunify',
    seoDescription:
      'Explore 10 transparent online calculators by Zunify LLC for mortgages, loan EMIs, salary, income tax, compound interest, GPA, BMI, age, and construction.',
    keywords: ['free online calculators 2026', 'mortgage calculator', 'loan EMI calculator', 'BMI and age calculator', 'compound interest GPA calculator', 'Zunify calculators'],
    viralHook: 'Explore 10 accurate online finance, math, and wellness calculators on About Zunify.',
  },
  'video-audio': {
    seoTitle: 'Free Online Video & Audio Tools — Compress MP4, MP4 to MP3, Screen Recorder',
    seoDescription:
      'Explore 10 accessible video and audio tools by Zunify LLC: video compressor, MP4 to MP3 extractor, trimmer, screen recorder, GIF maker, TTS, and subtitle editor.',
    keywords: ['free online video tools 2026', 'video compressor no watermark', 'MP4 to MP3 online', 'free screen recorder browser', 'subtitle SRT editor', 'Zunify video tools'],
    viralHook: 'Explore 10 browser-first video and audio tools on About Zunify.',
  },
  'developer-utilities': {
    seoTitle: 'Free Developer & Everyday Web Utilities — QR, JSON, SEO, Typing | About Zunify',
    seoDescription:
      'Explore 10 fast developer and productivity utilities by Zunify LLC: QR code generator, JSON formatter, word counter, typing test, password generator, and SEO tools.',
    keywords: ['free online developer tools 2026', 'JSON formatter online', 'QR code generator free', 'word counter typing test', 'SEO meta tag generator', 'Zunify utilities'],
    viralHook: 'Explore 10 fast developer & everyday web utilities on About Zunify.',
  },
  'social-community': {
    seoTitle: 'Social & Community Platforms — DeepSocial by Zunify LLC',
    seoDescription:
      'Discover Zunify LLC’s community-centered social platforms including DeepSocial — a live space for stories, ideas, and meaningful conversations.',
    keywords: ['DeepSocial', 'Zunify social platform', 'online community for ideas', 'share stories online 2026'],
    viralHook: 'Discover DeepSocial and Zunify LLC’s community-first social platforms.',
  },
  'ai-assistants': {
    seoTitle: 'AI Assistants — Zunify AI & Naira 1.1 Multilingual Chat | About Zunify',
    seoDescription:
      'Explore Zunify AI featuring Naira 1.1 — a multilingual AI assistant designed for English, Urdu, and Roman Urdu with cloud and on-device capabilities.',
    keywords: ['Zunify AI', 'Naira 1.1', 'multilingual AI assistant', 'Urdu AI chatbot 2026', 'browser WebLLM AI'],
    viralHook: 'Meet Naira 1.1 on Zunify AI — multilingual AI assistance by Zunify LLC.',
  },
};

export const STATIC_ROUTE_SEO: Record<string, SeoProfile> = {
  '/': {
    seoTitle: 'About Zunify — 50 Free Online Tools, DeepSocial & Zunify AI (Naira 1.1)',
    seoDescription:
      'Official hub of Zunify LLC. Explore 50 free browser-based PDF, image, calculator, video, and developer tools alongside DeepSocial and Zunify AI with Naira 1.1.',
    keywords: [
      'About Zunify',
      'Zunify LLC',
      '50 free online tools',
      'free browser tools 2026',
      'all-in-one web tools platform',
      'free PDF tools online',
      'free image tools online',
      'DeepSocial',
      'Zunify AI Naira 1.1',
    ],
    viralHook: 'Explore About Zunify — Zunify LLC’s 50-tool web ecosystem, DeepSocial, and Zunify AI (Naira 1.1).',
  },
  '/products': {
    seoTitle: 'All 50+ Zunify Products — Free Online PDF, Image, AI & Dev Tools Directory',
    seoDescription:
      'Browse the complete Zunify LLC directory of 50 planned free online tools plus DeepSocial and Zunify AI across PDF, image, finance, video, and developer categories.',
    keywords: ['Zunify products directory', '50 free online tools list', 'free web apps directory 2026', 'PDF image video developer tools', 'About Zunify'],
    viralHook: 'Browse all 50+ products in the Zunify LLC digital tools ecosystem.',
  },
  '/products/available': {
    seoTitle: 'Available Now — Live Zunify Products & Platforms | About Zunify',
    seoDescription:
      'Access live, publicly available products built by Zunify LLC including DeepSocial and active ecosystem releases.',
    keywords: ['live Zunify apps', 'DeepSocial live', 'available Zunify tools', 'Zunify LLC releases'],
    viralHook: 'Try live products built by Zunify LLC right now.',
  },
  '/coming-soon': {
    seoTitle: 'Coming Soon — 50 Free Online Tools Roadmap | About Zunify',
    seoDescription:
      'Track upcoming browser-first tools in Zunify LLC’s 50-product roadmap and sign up for launch notifications as each tool goes live.',
    keywords: ['Zunify 50-tool roadmap', 'upcoming free web tools 2026', 'new online utilities coming soon', 'Zunify launch alerts'],
    viralHook: 'Track Zunify LLC’s upcoming 50 free browser tools and get notified at launch.',
  },
  '/innovation': {
    seoTitle: 'Innovation & Labs — Zunify AI (Naira 1.1) & Web Engineering | About Zunify',
    seoDescription:
      'Explore Zunify LLC’s innovation labs, browser-first engineering research, and experimental AI projects including Naira 1.1.',
    keywords: ['Zunify Innovation Labs', 'Zunify AI research', 'Naira 1.1 WebLLM', 'browser-first software engineering'],
    viralHook: 'Inside Zunify Innovation Labs — browser-first tools and multilingual AI.',
  },
  '/innovation/roadmap': {
    seoTitle: 'Public Product Roadmap — 50-Tool Ecosystem Rollout | About Zunify',
    seoDescription:
      'Follow Zunify LLC’s transparent product rollout roadmap across PDF, image, calculator, video, developer, social, and AI categories.',
    keywords: ['Zunify product roadmap', '50 free tools rollout plan', 'Zunify LLC milestones 2026'],
    viralHook: 'Follow the transparent Zunify LLC 50-tool public roadmap.',
  },
  '/about': {
    seoTitle: 'About Zunify LLC — Mission, Story & Technology Philosophy',
    seoDescription:
      'Learn about Zunify LLC, our mission to build fast, privacy-conscious web technology for everyone, and the team behind the 50-product ecosystem.',
    keywords: ['About Zunify LLC', 'Zunify company story', 'Muhammad Umar Chaudhary', 'Naira Umar Chaudhary', 'technology for everyone'],
    viralHook: 'Learn the story and mission behind Zunify LLC.',
  },
  '/about/leadership': {
    seoTitle: 'Leadership — Zunify LLC Founders & Builders | About Zunify',
    seoDescription:
      'Meet the leadership and builders behind Zunify LLC, DeepSocial, Zunify AI, and the 50-product web tools ecosystem.',
    keywords: ['Zunify LLC leadership', 'Zunify founders', 'About Zunify team'],
    viralHook: 'Meet the builders behind Zunify LLC.',
  },
  '/news': {
    seoTitle: 'Newsroom — Official Announcements & Product Launches | About Zunify',
    seoDescription:
      'Read official announcements, engineering updates, and product launch milestones from the Zunify LLC Newsroom.',
    keywords: ['Zunify Newsroom', 'Zunify LLC announcements', 'Zunify product launches 2026', 'press releases'],
    viralHook: 'Latest product announcements and engineering updates from Zunify LLC.',
  },
  '/newsroom': {
    seoTitle: 'Newsroom — Official Announcements & Product Launches | About Zunify',
    seoDescription:
      'Read official announcements, engineering updates, and product launch milestones from the Zunify LLC Newsroom.',
    keywords: ['Zunify Newsroom', 'Zunify LLC announcements', 'Zunify product launches 2026'],
    viralHook: 'Latest product announcements and engineering updates from Zunify LLC.',
  },
  '/press': {
    seoTitle: 'Press & Media Releases — About Zunify LLC',
    seoDescription:
      'Official press releases, brand resources, and verified company statements from Zunify LLC.',
    keywords: ['Zunify press releases', 'Zunify LLC media kit', 'About Zunify press'],
    viralHook: 'Official press releases and verified media resources from Zunify LLC.',
  },
  '/commitments': {
    seoTitle: 'Commitments — Privacy, Accessibility & Responsible Technology | Zunify',
    seoDescription:
      'Explore Zunify LLC’s public commitments to user privacy, security, accessibility, and transparent, honest software.',
    keywords: ['Zunify commitments', 'privacy-first web tools', 'responsible technology', 'accessible web software'],
    viralHook: 'How Zunify LLC builds privacy-first, honest, and accessible web tools.',
  },
  '/contact': {
    seoTitle: 'Contact Zunify LLC — Product Support, Press & Partnerships | About Zunify',
    seoDescription:
      'Contact the Zunify LLC engineering and support team for questions, bug reports, media inquiries, or partnership requests across our 50-tool ecosystem.',
    keywords: ['contact Zunify LLC', 'About Zunify support', 'Zunify partnerships', 'Zunify media inquiries'],
    viralHook: 'Get in touch with the Zunify LLC team.',
  },
  '/privacy': {
    seoTitle: 'Privacy Policy — Local Browser Processing & Zero-Upload Standards | About Zunify',
    seoDescription:
      'Read how About Zunify and Zunify LLC protect user privacy across our browser-first PDF, image, passport, resume, QR, and video tools.',
    keywords: ['Zunify LLC privacy policy', 'About Zunify privacy', 'privacy-first online tools'],
    viralHook: 'Transparent privacy standards across the Zunify LLC ecosystem.',
  },
  '/terms': {
    seoTitle: 'Terms of Service — About Zunify & Zunify LLC Web Tools',
    seoDescription:
      'Review the Terms of Service for About Zunify and Zunify LLC’s free browser-based web utilities and platforms.',
    keywords: ['Zunify LLC terms of service', 'About Zunify terms', 'free web tools terms'],
    viralHook: 'Terms of service for About Zunify and Zunify LLC.',
  },
};

export function getProductSeoProfile(
  slug: string,
  fallbackName: string,
  fallbackDescription: string
): SeoProfile {
  const matched = PRODUCT_SEO_PROFILES[slug];
  if (matched) return matched;
  return {
    seoTitle: `${fallbackName} — Free Online Tool | About Zunify`,
    seoDescription: fallbackDescription,
    keywords: [fallbackName, `${fallbackName} online`, 'free online tool', 'About Zunify', 'Zunify LLC'],
    viralHook: `Check out ${fallbackName} on About Zunify — ${fallbackDescription}`,
  };
}

export function getCategorySeoProfile(
  slug: string,
  fallbackName: string,
  fallbackDescription: string
): SeoProfile {
  const matched = CATEGORY_SEO_PROFILES[slug];
  if (matched) return matched;
  return {
    seoTitle: `${fallbackName} — Free Online Tools | About Zunify`,
    seoDescription: fallbackDescription,
    keywords: [fallbackName, `free ${fallbackName.toLowerCase()}`, 'About Zunify', 'Zunify LLC'],
    viralHook: `Explore ${fallbackName} tools in the Zunify LLC ecosystem.`,
  };
}

export function isGenericSeoTitle(title: string | undefined, productName: string): boolean {
  if (!title || !title.trim()) return true;
  const normalized = title.trim().toLowerCase();
  const generic = `${productName.trim().toLowerCase()} — about zunify`;
  return normalized === generic || normalized === productName.trim().toLowerCase();
}
