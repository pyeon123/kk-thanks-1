const phraseCategories = {
    adjectives: [
        { ko: "고마워요.", en: "Thank you. (informal-polite)", rom: "go-ma-wo-yo" },
        { ko: "감사합니다.", en: "Thank you. (formal)", rom: "gam-sa-ham-ni-da" },
        { ko: "천만에요.", en: "You're welcome.", rom: "cheon-man-e-yo" },
        { ko: "미안해요.", en: "I'm sorry. (polite)", rom: "mi-an-hae-yo" },
        { ko: "죄송합니다.", en: "I apologize. (formal)", rom: "joe-song-ham-ni-da" },
        { ko: "정말 고마워요.", en: "Thank you very much.", rom: "jeong-mal go-ma-wo-yo" },
        { ko: "진심으로 감사합니다.", en: "Thank you from the bottom of my heart.", rom: "jin-sim-eu-ro gam-sa-ham-ni-da" },
        { ko: "덕분이에요.", en: "It's all thanks to you.", rom: "deok-bun-i-e-yo" },
        { ko: "도움 줘서 고마워요.", en: "Thank you for your help.", rom: "do-um jwo-seo go-ma-wo-yo" },
        { ko: "고마워, 친구야.", en: "Thanks, friend.", rom: "go-ma-wo, chin-gu-ya" },
        { ko: "괜찮습니다.", en: "It's okay/No problem.", rom: "gwaen-chan-seum-ni-da" },
        { ko: "실례합니다.", en: "Excuse me.", rom: "sil-lye-ham-ni-da" },
        { ko: "잠시만요.", en: "Just a moment.", rom: "jam-si-man-yo" },
        { ko: "늦어서 미안해요.", en: "Sorry for being late.", rom: "neu-jeo-seo mi-an-hae-yo" },
        { ko: "다시 한 번 죄송합니다.", en: "Once again, I apologize.", rom: "da-si han beon joe-song-ham-ni-da" },
        { ko: "고맙습니다.", en: "Thank you. (formal)", rom: "go-map-seum-ni-da" },
        { ko: "진짜 미안해요.", en: "I am really sorry.", rom: "jin-jja mi-an-hae-yo" },
        { ko: "오래 기다렸죠?", en: "You've waited a long time, haven't you?", rom: "o-rae gi-da-ryeoss-jyo" },
        { ko: "이해해 주셔서 감사합니다.", en: "Thank you for your understanding.", rom: "i-hae-hae ju-syeo-seo gam-sa-ham-ni-da" },
        { ko: "신세졌어요.", en: "I'm indebted to you.", rom: "sin-se-jyeoss-eo-yo" },
        { ko: "실수했어요.", en: "I made a mistake.", rom: "sil-su-hae-sseo-yo" },
        { ko: "걱정 끼쳐서 미안해요.", en: "I'm sorry for causing you worry.", rom: "geok-jeong kki-chyeo-seo mi-an-hae-yo" },
        { ko: "큰 도움 됐어요.", en: "It was a great help.", rom: "keun do-um dwaess-eo-yo" },
        { ko: "덕분에 행복해요.", en: "I'm happy thanks to you.", rom: "deok-bun-e haeng-bok-hae-yo" },
        { ko: "미안, 내 잘못이에요.", en: "Sorry, it's my fault.", rom: "mi-an, nae jal-mos-i-e-yo" },
        { ko: "고마워요, 많이요.", en: "Thank you, very much.", rom: "go-ma-wo-yo, ma-ni-yo" },
        { ko: "신경 써 줘서 고마워요.", en: "Thank you for your concern.", rom: "sin-gyeong sseo jwo-seo go-ma-wo-yo" },
        { ko: "기다려 줘서 고마워요.", en: "Thank you for waiting.", rom: "gi-da-ryeo jwo-seo go-ma-wo-yo" },
        { ko: "괜찮아요, 걱정 마세요.", en: "It's okay, don't worry.", rom: "gwaen-chan-a-yo, geok-jeong ma-se-yo" },
        { ko: "불편하게 해서 죄송합니다.", en: "I'm sorry for the inconvenience.", rom: "bul-pyeon-ha-ge hae-seo joe-song-ham-ni-da" }
    ]
};

let phrases = [];
let shuffledPhrases = [];
let currentPhrase = {};
let buffer = [];

let isSynthReady = false;
let synth = window.speechSynthesis;
let voices = [];
let koreanVoice = null;
let lastUserInteraction = 0;

let recognition = null;
let isRecognizing = false;

// ===== Initialization & Setup =====
function initSpeechSynthesis() {
    if (!synth) {
        console.error("Speech Synthesis API not supported on this browser.");
        return;
    }
    synth.onvoiceschanged = () => {
        voices = synth.getVoices();
        koreanVoice = getKoreanVoice();
        isSynthReady = !!koreanVoice;
        if (!isSynthReady) {
            console.warn("Korean voice not found. Speech functionality may not work.");
        } else {
            console.log("Speech synthesis engine ready.");
        }
    };
    voices = synth.getVoices();
    if (voices.length > 0) {
        synth.onvoiceschanged();
    }
}

function getKoreanVoice() {
    const preferredVoices = ["Google 한국의", "Samsung Korean"];
    for (const name of preferredVoices) {
        const voice = voices.find(v => v.name.includes(name) && v.lang.startsWith("ko"));
        if (voice) return voice;
    }
    const fallbackVoice = voices.find(v => v.lang.startsWith("ko"));
    return fallbackVoice || null;
}

function safeSpeak(text) {
    if (!isSynthReady) {
        console.warn("Speech synthesis engine not ready. Skipping playback.");
        return;
    }
    const now = new Date().getTime();
    if (now - lastUserInteraction > 5000) {
        console.warn("User interaction timed out. Audio might be blocked.");
        return;
    }
    try {
        synth.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "ko-KR";
        if (koreanVoice) u.voice = koreanVoice;
        u.rate = 0.7;
        u.pitch = 1.0;
        u.onend = () => console.log("Speech finished:", text);
        u.onerror = (e) => console.error(`Speech synthesis error:`, e);
        synth.speak(u);
    } catch(e) {
        console.error("Unexpected speech synthesis failure:", e);
    }
}

function initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        console.warn("Speech Recognition API not supported. Voice input disabled.");
        document.querySelector('button[onclick="startRecognition()"]').style.display = 'none';
        return;
    }

    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'ko-KR';
    recognition.interimResults = false;

    recognition.onstart = () => {
        isRecognizing = true;
        document.getElementById('message').innerText = "🎤 Speaking...";
        document.getElementById('message').style.color = 'blue';
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript.trim();
        console.log('Recognized:', transcript);
        document.getElementById('input').value = transcript;
        checkAnswer(transcript);
    };

    recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        document.getElementById('message').innerText = `❌ Recognition failed: ${event.error}`;
        document.getElementById('message').style.color = 'red';
        isRecognizing = false;
    };

    recognition.onend = () => {
        isRecognizing = false;
        if (document.getElementById('message').innerText.includes("Speaking")) {
            document.getElementById('message').innerText = "Recognition ended. Try again.";
        }
    };
}

function startRecognition() {
    lastUserInteraction = new Date().getTime();
    if (isRecognizing) {
        recognition.stop();
        return;
    }
    if (recognition) {
        recognition.start();
    }
}

// ===== Game Logic =====
function startGame(category) {
    phrases = [...phraseCategories[category]];
    shufflePhrases();
    document.getElementById("word").innerText = "Game started!";
    setTimeout(nextWord, 500);
}

function shufflePhrases() {
    shuffledPhrases = [...phrases].sort(() => Math.random() - 0.5);
    updateCounter();
}

function updateCounter(){
    document.getElementById("counter").textContent = `Phrases remaining: ${shuffledPhrases.length}`;
}

function nextWord() {
    lastUserInteraction = new Date().getTime();
    if (!shuffledPhrases.length) {
        document.getElementById("word").innerText = "Category complete! Shuffling...";
        shufflePhrases();
        if (!shuffledPhrases.length) {
            document.getElementById("word").innerText = "No phrases available in this category.";
            document.getElementById("translation").innerText = "";
            document.getElementById("romanization").innerText = "";
            return;
        }
    }

    currentPhrase = shuffledPhrases.pop();
    document.getElementById("word").innerText = currentPhrase.ko;
    document.getElementById("translation").innerText = `(${currentPhrase.en})`;
    document.getElementById("romanization").innerText = currentPhrase.rom || "";
    document.getElementById("input").value = "";
    document.getElementById("message").innerText = "";
    document.getElementById("message").style.color = "";
    buffer = [];
    updateCounter();
    setTimeout(() => safeSpeak(currentPhrase.ko), 120);
}

function checkAnswer(userAnswer) {
    lastUserInteraction = new Date().getTime();
    if (!userAnswer) {
        userAnswer = document.getElementById("input").value.trim();
    }

    const messageEl = document.getElementById("message");
    if (!currentPhrase.ko || !userAnswer) return;

    const cleanString = (str) => {
        return str.replace(/[^\uAC00-\uD7AF\u3131-\u318E\s]/g, '');
    };

    const cleanedUserAnswer = cleanString(userAnswer);
    const cleanedCorrectAnswer = cleanString(currentPhrase.ko);

    if (cleanedUserAnswer === cleanedCorrectAnswer) {
        messageEl.innerText = "✅ Correct!";
        messageEl.style.color = "green";
        safeSpeak(currentPhrase.ko);
        setTimeout(nextWord, 1400);
    } else {
        messageEl.innerText = `❌ Wrong! The correct answer is: ${currentPhrase.ko}`;
        messageEl.style.color = "red";
        safeSpeak("Try again.");
    }
}

function press(key) {
    lastUserInteraction = new Date().getTime();
    buffer.push(key);
    updateInput();
}

function backspace(){
    lastUserInteraction = new Date().getTime();
    buffer.pop();
    updateInput();
}
function space(){
    lastUserInteraction = new Date().getTime();
    buffer.push(" ");
    updateInput();
}
function enter(){
    lastUserInteraction = new Date().getTime();
    checkAnswer();
}
function updateInput(){
    document.getElementById("input").value = Hangul.assemble(buffer);
}
function speakWord(){
    lastUserInteraction = new Date().getTime();
    if (currentPhrase.ko) safeSpeak(currentPhrase.ko);
}

// ===== Keyboard Rendering =====
function renderKeyboard(){
    const consonants = { "ㄱ":"g", "ㄲ":"kk", "ㄴ":"n", "ㄷ":"d", "ㄸ":"tt", "ㄹ":"r/l", "ㅁ":"m", "ㅂ":"b", "ㅃ":"pp", "ㅅ":"s", "ㅆ":"ss", "ㅇ":"ng", "ㅈ":"j", "ㅉ":"jj", "ㅊ":"ch", "ㅋ":"k", "ㅌ":"t", "ㅍ":"p", "ㅎ":"h" };
    const vowels = { "ㅏ":"a", "ㅐ":"ae", "ㅑ":"ya", "ㅒ":"yae", "ㅓ":"eo", "ㅔ":"e", "ㅕ":"yeo", "ㅖ":"ye", "ㅗ":"o", "ㅛ":"yo", "ㅜ":"u", "ㅠ":"yu", "ㅡ":"eu", "ㅣ":"i" };

    const cDiv = document.getElementById("consonants");
    const vDiv = document.getElementById("vowels");

    for (const [ko, rom] of Object.entries(consonants)) {
        const btn = document.createElement("button");
        btn.innerHTML = `<span>${ko}</span><span class="roman">${rom}</span>`;
        btn.onclick = () => press(ko);
        cDiv.appendChild(btn);
    }
    for (const [ko, rom] of Object.entries(vowels)) {
        const btn = document.createElement("button");
        btn.innerHTML = `<span>${ko}</span><span class="roman">${rom}</span>`;
        btn.onclick = () => press(ko);
        vDiv.appendChild(btn);
    }
}

// ===== Initialization =====
window.addEventListener("load", () => {
    initSpeechSynthesis();
    initSpeechRecognition();
    renderKeyboard();
    updateCounter();
});