// ========== STATE MANAGEMENT ==========
const STAGES = ['lock', 'envelope', 'letter', 'gallery'];
let currentStageIndex = 0;
const CORRECT_PIN = [1, 2, 3, 4];
let currentDigits = [0, 0, 0, 0];

// DOM Elements
const stages = {
    lock: document.getElementById('stage-lock'),
    envelope: document.getElementById('stage-envelope'),
    letter: document.getElementById('stage-letter'),
    gallery: document.getElementById('stage-gallery')
};

// ========== HELPER FUNCTIONS ==========
function transitionToStage(stageName) {
    Object.keys(stages).forEach(key => {
        stages[key].classList.remove('active');
    });
    stages[stageName].classList.add('active');
    currentStageIndex = STAGES.indexOf(stageName);
}

// ========== STAGE 1: HEART LOCK ==========
function buildPinInterface() {
    const pinRow = document.getElementById('pinRow');
    pinRow.innerHTML = '';
    
    for (let i = 0; i < 4; i++) {
        const pinUnit = document.createElement('div');
        pinUnit.className = 'pin-unit';
        
        const upBtn = document.createElement('button');
        upBtn.innerText = '▲';
        upBtn.className = 'step-up';
        upBtn.onclick = () => stepDigit(i, 1);
        
        const digitDisplay = document.createElement('div');
        digitDisplay.className = 'digit-value';
        digitDisplay.id = `digit_${i}`;
        digitDisplay.innerText = currentDigits[i];
        
        const downBtn = document.createElement('button');
        downBtn.innerText = '▼';
        downBtn.className = 'step-down';
        downBtn.onclick = () => stepDigit(i, -1);
        
        pinUnit.appendChild(upBtn);
        pinUnit.appendChild(digitDisplay);
        pinUnit.appendChild(downBtn);
        pinRow.appendChild(pinUnit);
    }
}

function stepDigit(index, delta) {
    let newVal = currentDigits[index] + delta;
    if (newVal > 9) newVal = 0;
    if (newVal < 0) newVal = 9;
    currentDigits[index] = newVal;
    
    const digitSpan = document.getElementById(`digit_${index}`);
    if (digitSpan) {
        digitSpan.innerText = currentDigits[index];
        digitSpan.style.transform = 'scale(1.2)';
        setTimeout(() => { digitSpan.style.transform = ''; }, 150);
    }
}

function checkPin() {
    let isMatch = true;
    for (let i = 0; i < 4; i++) {
        if (currentDigits[i] !== CORRECT_PIN[i]) {
            isMatch = false;
            break;
        }
    }
    
    if (isMatch) {
        unlockHeart();
    } else {
        shakeHeart();
    }
}

function shakeHeart() {
    const heartWrapper = document.querySelector('.heart-wrapper');
    heartWrapper.classList.add('heart-shake');
    setTimeout(() => {
        heartWrapper.classList.remove('heart-shake');
    }, 350);
    
    const hint = document.querySelector('.hint-text');
    const originalText = hint.innerText;
    hint.innerText = '💔 try again, darling 💔';
    setTimeout(() => { hint.innerText = originalText; }, 1000);
}

function unlockHeart() {
    const heartLock = document.getElementById('heartLock');
    heartLock.classList.add('heart-split');
    
    createParticleBurst();
    
    setTimeout(() => {
        transitionToStage('envelope');
        resetPinForNextTime();
    }, 800);
}

function resetPinForNextTime() {
    currentDigits = [0, 0, 0, 0];
    for (let i = 0; i < 4; i++) {
        const digitSpan = document.getElementById(`digit_${i}`);
        if (digitSpan) digitSpan.innerText = '0';
    }
}

function createParticleBurst() {
    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        particle.innerText = ['❤️', '💖', '🌸', '✨', '💕', '🌹'][Math.floor(Math.random() * 6)];
        particle.style.position = 'fixed';
        particle.style.fontSize = (Math.random() * 20 + 12) + 'px';
        particle.style.left = (Math.random() * window.innerWidth) + 'px';
        particle.style.top = (Math.random() * window.innerHeight) + 'px';
        particle.style.pointerEvents = 'none';
        particle.style.zIndex = '999';
        particle.style.opacity = '1';
        particle.style.transition = 'transform 1s ease-out, opacity 1s';
        document.body.appendChild(particle);
        
        requestAnimationFrame(() => {
            particle.style.transform = `translateY(-${Math.random() * 200 + 50}px) scale(1.3)`;
            particle.style.opacity = '0';
        });
        setTimeout(() => particle.remove(), 1000);
    }
}

// ========== STAGE 2: ENVELOPE ==========
function initEnvelope() {
    const envelope = document.getElementById('envelope');
    envelope.addEventListener('click', openEnvelope);
}

function openEnvelope() {
    const envelope = document.getElementById('envelope');
    envelope.classList.add('open');
    
    setTimeout(() => {
        transitionToStage('letter');
        revealLetter();
    }, 600);
}

// ========== STAGE 3: LETTER ==========
function revealLetter() {
    const letterPaper = document.getElementById('letterPaper');
    letterPaper.classList.add('revealed');
    
    const letterMessage = document.getElementById('letterMessage');
    const fullMessage = "I imagine a future where it’s just us... doing all the little things we once dreamed of. Late night talks, morning coffee, holding hands through every season. Every sunset, every adventure—I want it all with you. This is just the beginning of our beautiful story.";
    
    letterMessage.innerHTML = '';
    let i = 0;
    
    function typeWriter() {
        if (i < fullMessage.length) {
            letterMessage.innerHTML += fullMessage.charAt(i);
            i++;
            setTimeout(typeWriter, 35);
        }
    }
    
    typeWriter();
    
    const continueBtn = document.getElementById('continueBtn');
    continueBtn.addEventListener('click', () => {
        transitionToStage('gallery');
        initGalleryTilt();
    }, { once: true });
}

// ========== STAGE 6: GALLERY ==========
function initGalleryTilt() {
    const cards = document.querySelectorAll('.polaroid-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;
            card.style.transform = `perspective(500px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });
}

// ========== FLOATING PARTICLES SYSTEM ==========
class ParticleSystem {
    constructor() {
        this.canvas = document.getElementById('particleCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.resize();
        this.init();
        this.animate();
        
        window.addEventListener('resize', () => this.resize());
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    init() {
        for (let i = 0; i < 50; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                radius: Math.random() * 3 + 1,
                alpha: Math.random() * 0.5 + 0.2,
                speed: Math.random() * 0.5 + 0.2,
                char: ['❤️', '💖', '🌸', '✨', '💕'][Math.floor(Math.random() * 5)]
            });
        }
    }
    
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        for (let p of this.particles) {
            p.y -= p.speed;
            if (p.y < -20) {
                p.y = this.canvas.height + 20;
                p.x = Math.random() * this.canvas.width;
            }
            
            this.ctx.font = `${p.radius * 6}px "Segoe UI"`;
            this.ctx.globalAlpha = p.alpha;
            this.ctx.fillStyle = '#ffb6c1';
            this.ctx.fillText(p.char, p.x, p.y);
        }
        
        requestAnimationFrame(() => this.animate());
    }
}

// ========== MUSIC SYSTEM (Optional) ==========
let audioContext = null;
let musicPlaying = false;

function initAudio() {
    // Simple oscillator for ambient feel (no external files needed)
    // This creates a soft sine wave tone - very subtle
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.type = 'sine';
        oscillator.frequency.value = 440;
        gain.gain.value = 0;
        oscillator.start();
        
        const musicToggle = document.getElementById('musicToggle');
        musicToggle.addEventListener('click', () => {
            if (!musicPlaying) {
                audioContext.resume();
                gain.gain.value = 0.05;
                musicPlaying = true;
                musicToggle.style.opacity = '1';
            } else {
                gain.gain.value = 0;
                musicPlaying = false;
                musicToggle.style.opacity = '0.6';
            }
        });
    } catch(e) {
        console.log('Audio not supported');
    }
}

// ========== PARALLAX FLORAL EFFECT ==========
function initParallax() {
    const floralBase = document.getElementById('floralBase');
    document.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 20;
        const y = (e.clientY / window.innerHeight - 0.5) * 10;
        floralBase.style.transform = `translate(${x * 0.5}px, ${y * 0.3}px)`;
    });
}

// ========== REPLAY FUNCTION ==========
function initReplay() {
    const replayBtn = document.getElementById('replayBtn');
    if (replayBtn) {
        replayBtn.addEventListener('click', () => {
            // Reset everything
            currentDigits = [0, 0, 0, 0];
            const heartLock = document.getElementById('heartLock');
            heartLock.classList.remove('heart-split');
            heartLock.style.opacity = '1';
            heartLock.style.transform = 'rotate(45deg) scale(1)';
            
            // Reset pin display
            for (let i = 0; i < 4; i++) {
                const digitSpan = document.getElementById(`digit_${i}`);
                if (digitSpan) digitSpan.innerText = '0';
            }
            
            // Reset envelope
            const envelope = document.getElementById('envelope');
            envelope.classList.remove('open');
            
            // Reset letter
            const letterPaper = document.getElementById('letterPaper');
            letterPaper.classList.remove('revealed');
            const letterMessage = document.getElementById('letterMessage');
            letterMessage.innerHTML = '';
            
            transitionToStage('lock');
        });
    }
}

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', () => {
    buildPinInterface();
    
    const enterBtn = document.getElementById('enterButton');
    enterBtn.addEventListener('click', checkPin);
    
    initEnvelope();
    initReplay();
    initParallax();
    
    // Initialize particle system
    new ParticleSystem();
    
    // Optional: init audio (commented - uncomment if needed)
    // initAudio();
    
    // Keyboard support
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && stages.lock.classList.contains('active')) {
            checkPin();
        }
    });
});