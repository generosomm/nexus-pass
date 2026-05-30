// API Endpoints from Cloud/Backend Team
const LAMBDA_FUNCTION_URL = 'https://vj5cw7u3xkfm6smuarzz37gcgq0ymsnp.lambda-url.ap-southeast-1.on.aws/';
const S3_BUCKET_JSON_URL = 'https://nexus-pass-frontend.s3.amazonaws.com/data/registrants.json';

// DOM Elements
const registrationForm = document.getElementById('registrationForm');
const firstNameInput = document.getElementById('firstName');
const lastNameInput = document.getElementById('lastName');
const emailInput = document.getElementById('emailAddress');
const roleInput = document.getElementById('affiliationRole');

const cardName = document.getElementById('cardName');
const cardRole = document.getElementById('cardRole');
const cardAccess = document.getElementById('cardAccess');
const cardSerial = document.getElementById('cardSerial');
const ticketPass = document.getElementById('ticketPass');

const registrantsList = document.getElementById('registrantsList');
const searchInput = document.getElementById('searchInput');
const filterTabs = document.getElementById('filterTabs');

const totalCountEl = document.getElementById('totalCount');
const devCountEl = document.getElementById('devCount');
const syncStatusEl = document.getElementById('syncStatus');
const cardAvatarDisplay = document.getElementById('cardAvatarDisplay');
const flipBtn = document.getElementById('flipBtn');
const tiltWrapper = document.getElementById('tiltWrapper');

const toastContainer = document.getElementById('toastContainer');
const nfcModal = document.getElementById('nfcModal');
const scanBtn = document.getElementById('scanBtn');
const closeNfcBtn = document.getElementById('closeNfcBtn');
const scannerStatus = document.getElementById('scannerStatus');

// Local State
let registrants = [];
let currentFilter = 'All';
let currentSearch = '';
let selectedAvatar = '🧑‍💻';

// Seed mock data for MVP preview on first load if local storage is empty
const MOCK_SEEDS = [
    { fullName: 'Alex Rivera', emailAddress: 'alex@nexus.io', affiliationRole: 'Developer' },
    { fullName: 'Zoe Chen', emailAddress: 'zoe@university.edu', affiliationRole: 'Student' },
    { fullName: 'Marcus Vance', emailAddress: 'marcus@designlabs.co', affiliationRole: 'Designer' },
    { fullName: 'Elena Rostova', emailAddress: 'elena@cyber.net', affiliationRole: 'VIP' }
];

// Initialize LocalStorage if empty
if (!localStorage.getItem('nexus_local_registrants')) {
    localStorage.setItem('nexus_local_registrants', JSON.stringify(MOCK_SEEDS));
}

// Helper to get local registrants
function getLocalRegistrants() {
    return JSON.parse(localStorage.getItem('nexus_local_registrants')) || [];
}

// Helper to save local registrants
function saveLocalRegistrant(user) {
    const local = getLocalRegistrants();
    local.unshift(user); // Add new registration to the top
    localStorage.setItem('nexus_local_registrants', JSON.stringify(local));
}

// Generate serial numbers dynamically
function generateSerial(role) {
    const prefix = (role || 'GUEST').substring(0, 3).toUpperCase();
    const randNum = Math.floor(1000 + Math.random() * 9000);
    return `NP-${prefix}-${randNum}`;
}

// Update Card Preview in Real-time
function updateCardPreview() {
    const firstName = firstNameInput.value.trim();
    const lastName = lastNameInput.value.trim();
    const role = roleInput.value;

    let displayName = 'Your Name';
    if (lastName && firstName) {
        displayName = `${lastName}, ${firstName}`;
    } else if (lastName) {
        displayName = lastName;
    } else if (firstName) {
        displayName = firstName;
    }

    cardName.textContent = displayName;
    cardRole.textContent = role || 'Select Role';

    // Map role to access levels
    let access = 'General';
    let serialPrefix = 'GUEST';
    cardAccess.style.color = ''; // Reset custom colors
    
    if (role === 'VIP') {
        access = 'All Access';
        serialPrefix = 'VIP';
    } else if (role === 'Developer') {
        access = 'Full Access';
        serialPrefix = 'DEV';
    } else if (role === 'Student') {
        access = 'Student Pass';
        serialPrefix = 'STU';
    } else if (role === 'Designer') {
        access = 'Full Access';
        serialPrefix = 'DSN';
    } else if (role === 'Revoked') {
        access = 'ACCESS DENIED';
        serialPrefix = 'RVK';
        cardAccess.style.color = '#ef4444'; // Red text for revoked
    }

    const nameSeed = lastName || firstName || '';
    cardAccess.textContent = access;
    cardSerial.textContent = `NP-${serialPrefix}-${nameSeed ? Math.abs(hashCode(nameSeed)) % 10000 : '0000'}`;
    
    cardAvatarDisplay.textContent = selectedAvatar;

    generateBarcode(nameSeed || 'GUEST');

    // Apply color theme dynamically on ticket card based on role
    const cardFaces = document.querySelectorAll('.card-face');
    cardFaces.forEach(face => face.style.border = '1px solid rgba(255, 255, 255, 0.15)');
    
    if (role === 'VIP') {
        cardFaces.forEach(face => face.style.border = '1px solid rgba(245, 158, 11, 0.4)');
    } else if (role === 'Developer') {
        cardFaces.forEach(face => face.style.border = '1px solid rgba(6, 182, 212, 0.4)');
    } else if (role === 'Student') {
        cardFaces.forEach(face => face.style.border = '1px solid rgba(168, 85, 247, 0.4)');
    } else if (role === 'Designer') {
        cardFaces.forEach(face => face.style.border = '1px solid rgba(236, 72, 153, 0.4)');
    } else if (role === 'Revoked') {
        cardFaces.forEach(face => face.style.border = '1px solid rgba(239, 68, 68, 0.6)'); // Red border
    }
}

// Dynamic Barcode Generator
function generateBarcode(seedString) {
    const stripesContainer = document.querySelector('.barcode-stripes');
    stripesContainer.innerHTML = '';
    
    // Seed pseudo-random generator with hash
    let hash = Math.abs(hashCode(seedString));
    
    // Generate 40 random barcode lines
    for(let i=0; i<40; i++) {
        const stripe = document.createElement('div');
        
        // Pseudo random width and margin based on hash
        hash = (hash * 9301 + 49297) % 233280;
        const rnd = hash / 233280;
        
        const width = Math.floor(rnd * 4) + 1; // 1px to 4px
        const margin = Math.floor(rnd * 3); // 0px to 2px
        
        stripe.style.width = `${width}px`;
        stripe.style.height = '100%';
        stripe.style.backgroundColor = 'currentColor';
        stripe.style.marginRight = `${margin}px`;
        stripe.style.display = 'inline-block';
        
        stripesContainer.appendChild(stripe);
    }
}

// Custom String hashing for unique card serial IDs
function hashCode(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash);
}

// Real-time Event Listeners for typing
firstNameInput.addEventListener('input', updateCardPreview);
lastNameInput.addEventListener('input', updateCardPreview);
roleInput.addEventListener('change', updateCardPreview);

// Toast Notification Engine
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    // Icon definition mapping
    let icon = '';
    if (type === 'success') {
        icon = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
    } else if (type === 'error') {
        icon = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
    } else {
        icon = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
    }

    toast.innerHTML = `${icon} <span>${message}</span>`;
    toastContainer.appendChild(toast);

    // Self-destruct toast after 4s
    setTimeout(() => {
        toast.classList.add('toast-out');
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    }, 4000);
}

// Fetch Registrants with hybrid LocalStorage + Remote API support
async function fetchRegistrants() {
    syncStatusEl.textContent = 'Syncing...';
    let remoteRegistrants = [];
    let isRemoteOnline = false;

    try {
        // Fetch from the live S3 Bucket JSON feed
        const response = await fetch(`${S3_BUCKET_JSON_URL}?v=${Date.now()}`);
        if (response.ok) {
            remoteRegistrants = await response.json();
            isRemoteOnline = true;
        }
    } catch (error) {
        console.warn('Unable to reach remote S3 Database. Utilizing local state fallback.');
    }

    // Merge remote data and local registration cache (deduplicating by emailAddress)
    const local = getLocalRegistrants();
    const merged = [...local];
    
    remoteRegistrants.forEach(remoteUser => {
        if (!merged.some(u => u.emailAddress.toLowerCase() === remoteUser.emailAddress.toLowerCase())) {
            merged.push(remoteUser);
        }
    });

    registrants = merged;
    syncStatusEl.textContent = isRemoteOnline ? 'Connected' : 'Local Cache';
    syncStatusEl.style.color = isRemoteOnline ? 'var(--accent-green)' : 'var(--text-secondary)';

    renderFeed();
    updateStats();
}

// Update the Top Widget Stats Panel
function updateStats() {
    totalCountEl.textContent = registrants.length;
    
    // Count developers
    const devs = registrants.filter(u => u.affiliationRole && u.affiliationRole.toLowerCase() === 'developer');
    devCountEl.textContent = devs.length;
}

// Render feed entries to DOM
function renderFeed() {
    registrantsList.innerHTML = '';

    // Filter and search computation
    const filtered = registrants.filter(user => {
        const matchesFilter = currentFilter === 'All' || 
            (user.affiliationRole && user.affiliationRole.toLowerCase() === currentFilter.toLowerCase());
        
        const query = currentSearch.toLowerCase();
        const matchesSearch = !query || 
            (user.fullName && user.fullName.toLowerCase().includes(query)) ||
            (user.affiliationRole && user.affiliationRole.toLowerCase().includes(query)) ||
            (user.emailAddress && user.emailAddress.toLowerCase().includes(query));

        return matchesFilter && matchesSearch;
    });

    if (filtered.length === 0) {
        const emptyLi = document.createElement('li');
        emptyLi.style.justifyContent = 'center';
        emptyLi.style.color = 'var(--text-muted)';
        emptyLi.innerHTML = '<em>No registrants found matching criteria.</em>';
        registrantsList.appendChild(emptyLi);
        return;
    }

    filtered.forEach((user, index) => {
        const li = document.createElement('li');
        li.style.animationDelay = `${index * 0.05}s`;

        // Map role tags to classes
        let badgeClass = 'badge-default';
        const role = user.affiliationRole || '';
        if (role.toLowerCase() === 'developer') badgeClass = 'badge-dev';
        else if (role.toLowerCase() === 'student') badgeClass = 'badge-student';
        else if (role.toLowerCase() === 'designer') badgeClass = 'badge-designer';
        else if (role.toLowerCase() === 'vip') badgeClass = 'badge-vip';

        li.innerHTML = `
            <div class="registrant-main">
                <span class="registrant-name">${escapeHtml(user.fullName)}</span>
                <span class="registrant-email">${escapeHtml(user.emailAddress)}</span>
            </div>
            <span class="badge ${badgeClass}">${escapeHtml(role)}</span>
        `;
        
        // Add interactive scan feature when clicking a user
        li.addEventListener('click', () => {
            triggerNfcScan(user);
        });
        
        registrantsList.appendChild(li);
    });
}

// HTML XSS Sanitization helper
function escapeHtml(unsafe) {
    return unsafe
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}

// Filter Chip Controls Action
filterTabs.addEventListener('click', (e) => {
    const chip = e.target.closest('.filter-chip');
    if (!chip) return;

    // Toggle active class
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');

    currentFilter = chip.dataset.filter;
    renderFeed();
});

// Search input key events
searchInput.addEventListener('input', (e) => {
    currentSearch = e.target.value;
    renderFeed();
});

// Form Submission Handler
registrationForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const firstName = firstNameInput.value.trim();
    const lastName = lastNameInput.value.trim();
    const emailAddress = emailInput.value.trim();
    const affiliationRole = roleInput.value;

    if (!firstName || !lastName || !emailAddress || !affiliationRole) {
        showToast('Please fill out all registration fields.', 'error');
        return;
    }

    const fullName = `${lastName}, ${firstName}`;
    const payload = { fullName, emailAddress, affiliationRole, avatar: selectedAvatar };

    // 1. Push immediately to local storage cache to keep the prototype fast & live
    saveLocalRegistrant(payload);
    
    // Update local lists instantly
    registrants.unshift(payload);
    renderFeed();
    updateStats();

    showToast('Processing digital pass credentials...', 'info');

    try {
        // 2. Submit to AWS backend lambda asynchronously
        const response = await fetch(LAMBDA_FUNCTION_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            showToast('Pass officially synchronised with cloud mainframe.', 'success');
        } else {
            console.warn('Lambda returned status error. Keeping local registrant cache.');
            showToast('Pass issued successfully (Local Mode).', 'success');
        }
    } catch (error) {
        console.warn('AWS endpoint network failure. Pass cached locally.');
        showToast('Pass issued successfully (Offline Mode).', 'success');
    }

    // Reset Form and update ticket previews
    registrationForm.reset();
    updateCardPreview();
    
    // Pull full database sync
    fetchRegistrants();
});

// --- Sci-Fi Audio Synthesizer (Web Audio API) ---
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx;

function playSciFiBeep() {
    try {
        if (!audioCtx) audioCtx = new AudioContext();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        
        // High-tech access granted double-beep chord
        playTone(880, 'sine', 0.1, 0);       // First beep
        playTone(1760, 'sine', 0.15, 0.15);  // Higher second beep
        playTone(1108.73, 'triangle', 0.2, 0.15); // Layered chord tone
    } catch (e) {
        // Fallback silently if audio context fails
    }
}

function playErrorBeep() {
    try {
        if (!audioCtx) audioCtx = new AudioContext();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        
        // Harsh buzzer sound for denied access
        playTone(150, 'sawtooth', 0.3, 0); 
        playTone(100, 'square', 0.4, 0.1); 
    } catch (e) {}
}

function playTone(freq, type, duration, startTimeOffset) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime + startTimeOffset);
    
    // Fast envelope for sharp attack
    gainNode.gain.setValueAtTime(0, audioCtx.currentTime + startTimeOffset);
    gainNode.gain.linearRampToValueAtTime(0.15, audioCtx.currentTime + startTimeOffset + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + startTimeOffset + duration);
    
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc.start(audioCtx.currentTime + startTimeOffset);
    osc.stop(audioCtx.currentTime + startTimeOffset + duration);
}

// Reusable NFC Scanner Simulator
function triggerNfcScan(targetUser = null) {
    // Show Modal
    nfcModal.classList.add('open');
    scannerStatus.textContent = 'Waiting for card interaction...';

    // Simulate scanning interaction
    setTimeout(() => {
        // Use target user if provided, otherwise read from live pass input
        const name = targetUser ? targetUser.fullName : (cardName.textContent === 'Your Name' ? 'Alex Rivera' : cardName.textContent);
        const role = targetUser ? targetUser.affiliationRole : (cardRole.textContent === 'Select Role' ? 'Developer' : cardRole.textContent);
        scannerStatus.textContent = 'Scanning Pass via NFC Chip...';
        
        setTimeout(() => {
            const isRevoked = role === 'Revoked' || role === 'Revoked (Access Denied)' || (targetUser && targetUser.affiliationRole === 'Revoked');
            
            if (isRevoked) {
                playErrorBeep(); // Trigger harsh buzzer
                
                scannerStatus.innerHTML = `
                    <span style="color: #ef4444; font-weight: 700; display: block; margin-bottom: 8px; font-size: 1.2rem;">
                        ❌ ACCESS DENIED
                    </span>
                    Holder: ${name}<br>
                    Reason: Credentials Revoked or Invalid
                `;
                showToast(`NFC Alert: Access Denied for ${name}`, 'error');
            } else {
                playSciFiBeep(); // Trigger Success SFX!
                
                scannerStatus.innerHTML = `
                    <span style="color: var(--accent-cyan); font-weight: 700; display: block; margin-bottom: 8px;">
                        ✅ ACCESS GRANTED
                    </span>
                    Holder: ${name}<br>
                    Affiliation: ${role}
                `;
                showToast(`NFC Verified: Access Granted for ${name}`, 'success');
            }
        }, 1200);
    }, 800);
}

scanBtn.addEventListener('click', () => triggerNfcScan());
ticketPass.addEventListener('click', () => triggerNfcScan());

// Demo Autofill Trigger
const demoAutofillBtn = document.getElementById('demoAutofillBtn');
if (demoAutofillBtn) {
    demoAutofillBtn.addEventListener('click', () => {
        firstNameInput.value = 'Merwin';
        lastNameInput.value = 'Generoso';
        emailInput.value = 'generosomerwin10@gmail.com';
        roleInput.value = 'Developer';
        updateCardPreview();
        showToast('Demo credentials filled.', 'info');
    });
}

// Close NFC Modal
closeNfcBtn.addEventListener('click', () => {
    nfcModal.classList.remove('open');
});

// Avatar Selection Logic
const avatarOptions = document.querySelectorAll('.avatar-option');
avatarOptions.forEach(option => {
    option.addEventListener('click', (e) => {
        avatarOptions.forEach(opt => opt.classList.remove('selected'));
        const target = e.currentTarget;
        target.classList.add('selected');
        selectedAvatar = target.getAttribute('data-avatar');
        updateCardPreview();
    });
});

// Flip Button Logic
if (flipBtn) {
    flipBtn.addEventListener('click', () => {
        ticketPass.classList.toggle('is-flipped');
    });
}

// Close modal if clicking background
nfcModal.addEventListener('click', (e) => {
    if (e.target === nfcModal) {
        nfcModal.classList.remove('remove');
        nfcModal.classList.remove('open');
    }
});

// --- 3D Holographic Card Tilt Effect ---
tiltWrapper.addEventListener('mousemove', (e) => {
    tiltWrapper.classList.remove('reset-tilt');
    const rect = tiltWrapper.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Calculate rotation (-15 to 15 degrees)
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = -((y - centerY) / centerY) * 15;
    const rotateY = ((x - centerX) / centerX) * 15;
    
    tiltWrapper.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.05, 1.05, 1.05)`;
    
    // Move glare overlay on both faces
    const glares = tiltWrapper.querySelectorAll('.card-glare');
    glares.forEach(glare => {
        glare.style.opacity = '1';
        glare.style.transform = `translate(${x - centerX}px, ${y - centerY}px)`;
    });
});

tiltWrapper.addEventListener('mouseleave', () => {
    tiltWrapper.classList.add('reset-tilt');
    tiltWrapper.style.transform = `rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
    const glares = tiltWrapper.querySelectorAll('.card-glare');
    glares.forEach(glare => glare.style.opacity = '0');
});

// Initial Setup loads
updateCardPreview();
fetchRegistrants();
// Refresh database every 10 seconds to simulate a live active screen feed
setInterval(fetchRegistrants, 10000);