// =========================================================================
// CLEANSPHERE AI - MAIN APPLICATON LOGIC (V3)
// Immersive Map, MarkerCluster, Multi-Truck Real-Time Networking
// =========================================================================

document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    initApp();
});

let isDarkMode = true;
let isMapInitialized = false;
let map, markersClusterGroup;

// Fleet Data
let truckFleet = [];
// Scheduled timer limits
let truckScheduleEnd = new Date();
truckScheduleEnd.setHours(11, 0, 0, 0); // 11:00 AM today

// --- 1. Background Emojis Generation ---
function generateFloatingEmojis() {
    const bg = document.getElementById('floating-bg');
    const emojis = ['🚛', '🗑️', '🚨', '♻️', '🌍', '🪣', '🍂'];
    
    for (let i = 0; i < 20; i++) {
        const el = document.createElement('div');
        el.className = 'emoji-float';
        el.innerText = emojis[Math.floor(Math.random() * emojis.length)];
        el.style.left = `${Math.random() * 100}vw`;
        el.style.animationDuration = `${15 + Math.random() * 20}s`;
        el.style.animationDelay = `-${Math.random() * 10}s`;
        el.style.fontSize = `${2 + Math.random() * 3}rem`;
        bg.appendChild(el);
    }
}

// --- 2. Smart Initialization Sequence (2-4 seconds) ---
const initLogs = [
    { text: "INIT: Booting CleanSphere AI Core...", delay: 200 },
    { text: "NET: Connecting multi-truck fleet active tracking 🚛", delay: 700 },
    { text: "SCN: Scanning garbage zones and mapping dustbins 🗑️", delay: 1200 },
    { text: "SAT: Loading real-time satellite imagery layer 📡", delay: 1800 },
    { text: "SYNC: Synchronizing schedule grids and active tasks ⏰", delay: 2300 },
    { text: "SEC: Activating strict boundary police alert system 🚨", delay: 2800 },
    { text: "READY: System Active. Real-Time Data Connected. ✔", delay: 3500 }
];

function initApp() {
    generateFloatingEmojis();

    const logContainer = document.getElementById('init-logs');
    const progressBar = document.getElementById('init-progress');
    
    // Simulate progress bar width over 3.5s
    progressBar.style.transition = 'width 3.5s linear';
    setTimeout(() => { progressBar.style.width = '100%'; }, 50);

    initLogs.forEach(log => {
        setTimeout(() => {
            const p = document.createElement('p');
            p.innerHTML = `> ${log.text}`;
            logContainer.appendChild(p);
            logContainer.scrollTop = logContainer.scrollHeight;
            
            // On last log, automatically enter app
            if(log === initLogs[initLogs.length - 1]) {
                setTimeout(enterSystem, 800);
            }
        }, log.delay);
    });

    // Theme Toggle
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
    // Fake AI Upload
    document.getElementById('upload-zone').addEventListener('click', simulateAIUpload);
    
    // Time sync loop
    setInterval(updateScheduleTimer, 1000);
}

function enterSystem() {
    const splash = document.getElementById('init-screen');
    splash.style.transition = "opacity 0.6s ease";
    splash.style.opacity = '0';
    
    setTimeout(() => {
        splash.style.display = 'none';
        document.getElementById('app-container').classList.remove('hidden');
        showToast("System Online. CleanSphere AI Node Connected 🌐", "success");
        
        // Start map on load since it's full-screen background
        if(!isMapInitialized) {
            initMap();
            isMapInitialized = true;
        }

        // Start global simulation
        setInterval(simulateRealTimeEvents, 6000);
    }, 600);
}

// --- 3. Navigation Controls ---
function switchTab(tabId) {
    document.querySelectorAll('.tab-section').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(`tab-${tabId}`).classList.add('active');
    
    const navBtn = document.getElementById(`nav-btn-${tabId}`);
    if(navBtn) navBtn.classList.add('active');
}

function toggleTheme() {
    const body = document.body;
    isDarkMode = !isDarkMode;
    
    if (isDarkMode) {
        body.classList.remove('light-mode');
        body.classList.add('dark-mode');
    } else {
        body.classList.remove('dark-mode');
        body.classList.add('light-mode');
    }
}

function toggleAdmin() {
    const adminView = document.getElementById('admin-view');
    if (adminView.classList.contains('view-hidden')) {
        adminView.classList.remove('view-hidden');
        showToast("Police Authority Mode Engaged 🚔", "error");
    } else {
        adminView.classList.add('view-hidden');
        showToast("Restored to Standard View", "success");
    }
}

// --- 4. Leaflet Map Ecosystem & MarkerClusters ---
const cityCenter = [28.6139, 77.2090]; // Delhi base

function initMap() {
    map = L.map('city-map', { 
        zoomControl: false,
        attributionControl: false 
    }).setView(cityCenter, 14);

    // Deep Dark Neon Tile Layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19
    }).addTo(map);

    // Initialize Leaflet Marker Cluster
    markersClusterGroup = L.markerClusterGroup({
        spiderfyOnMaxZoom: true,
        showCoverageOnHover: false,
        zoomToBoundsOnClick: true
    });

    const binIcons = {
        clean: L.divIcon({ html: '<div style="font-size: 20px;">🪣</div>', className: 'no-bg', iconSize: [20,20] }),
        dump: L.divIcon({ html: '<div style="font-size: 24px;">🗑️</div>', className: 'no-bg', iconSize: [24,24] }),
        critical: L.divIcon({ html: '<div style="font-size: 28px;" class="pulse">🚨</div>', className: 'no-bg', iconSize: [28,28] })
    };

    // Generate Random Garbage Dumps & Bins
    for (let i = 0; i < 40; i++) {
        const lat = cityCenter[0] + (Math.random() - 0.5) * 0.08;
        const lng = cityCenter[1] + (Math.random() - 0.5) * 0.08;
        
        // Randomize state
        let type = Math.random();
        let icon = binIcons.clean;
        let title = "Clean Bin";
        
        if(type > 0.8) { icon = binIcons.critical; title = "Critical Dump Site (90%)"; }
        else if(type > 0.4) { icon = binIcons.dump; title = "Municipal Dump (55%)"; }

        const marker = L.marker([lat, lng], {icon: icon});
        marker.bindPopup(`<b>${title}</b><br><span style="color:#00e5ff">${lat.toFixed(4)}, ${lng.toFixed(4)}</span><br><br><span style="color:#a3ff00">Time Log: ${new Date().toLocaleTimeString()}</span>`);
        markersClusterGroup.addLayer(marker);
    }
    
    map.addLayer(markersClusterGroup);

    // Add Restricted Zones (Glowing Red Polygons)
    const restrictedCircle = L.circle([28.6180, 77.1950], {
        color: '#ff3366',
        fillColor: '#f03',
        fillOpacity: 0.2,
        radius: 800,
        className: 'pulse' // CSS class adding glow
    }).addTo(map);
    restrictedCircle.bindPopup("<b>Strict Restricted Zone</b><br>Dumping generates auto police alerts.");

    setupMultiTruckFleet();
}

// --- 5. Multi-Truck Live Simulation ---
function setupMultiTruckFleet() {
    const truckIcon = L.divIcon({ html: '<div style="font-size: 32px; filter: drop-shadow(0 0 10px #00e5ff);">🚛</div>', className: 'no-bg', iconSize: [32,32] });

    // Generate 6 trucks
    for (let i = 1; i <= 6; i++) {
        let lat = cityCenter[0] + (Math.random() - 0.5) * 0.05;
        let lng = cityCenter[1] + (Math.random() - 0.5) * 0.05;
        
        let marker = L.marker([lat, lng], {icon: truckIcon}).addTo(map);
        let pathLine = L.polyline([[lat, lng]], {color: '#00e5ff', opacity: 0.5, weight: 3}).addTo(map);

        marker.bindPopup(`<b>Fleet Unit: TRK-${100+i}</b><br>State: 🔵 Moving<br>Capacity: ${Math.floor(Math.random()*60)}%`);

        truckFleet.push({
            marker: marker,
            pathLine: pathLine,
            pathCoords: [[lat, lng]], // Store trail
            lat: lat,
            lng: lng,
            dirLat: (Math.random() > 0.5 ? 1 : -1) * 0.0001,
            dirLng: (Math.random() > 0.5 ? 1 : -1) * 0.0001,
            bounds: {
                latMin: lat - 0.015, latMax: lat + 0.015,
                lngMin: lng - 0.015, lngMax: lng + 0.015
            }
        });
    }

    // Move trucks every 1.5 seconds
    setInterval(updateTrucks, 1500);
}

function updateTrucks() {
    if(!map) return;
    
    truckFleet.forEach(truck => {
        truck.lat += truck.dirLat;
        truck.lng += truck.dirLng;

        // Bounce off invisible bounds
        if (truck.lat > truck.bounds.latMax || truck.lat < truck.bounds.latMin) truck.dirLat *= -1;
        if (truck.lng > truck.bounds.lngMax || truck.lng < truck.bounds.lngMin) truck.dirLng *= -1;

        // Update marker
        truck.marker.setLatLng([truck.lat, truck.lng]);
        
        // Update tail path (Keep last 15 points)
        truck.pathCoords.push([truck.lat, truck.lng]);
        if (truck.pathCoords.length > 15) truck.pathCoords.shift();
        truck.pathLine.setLatLngs(truck.pathCoords);
    });
}

// --- 6. AI Submitter & Schedule Timers ---
function simulateAIUpload() {
    const uploadZone = document.getElementById('upload-zone');
    const resultBox = document.getElementById('ai-processing-result');
    const scanning = document.querySelector('.ai-scanning');
    const complete = document.querySelector('.ai-complete');
    
    uploadZone.classList.add('hidden');
    resultBox.classList.remove('hidden');
    scanning.classList.remove('hidden');
    complete.classList.add('hidden');

    setTimeout(() => {
        scanning.classList.add('hidden');
        complete.classList.remove('hidden');
    }, 2800);
}

function submitGarbageReport() {
    showToast("Uploaded to Neural Net. TRK-105 routed automatically 🚛", "success");
    setTimeout(() => {
        document.getElementById('upload-zone').classList.remove('hidden');
        document.getElementById('ai-processing-result').classList.add('hidden');
        switchTab('map');
    }, 1500);
}

function updateScheduleTimer() {
    const now = new Date();
    // Use target time of today at 11am to calculate diff
    let diff = Math.floor((truckScheduleEnd - now) / 1000);
    
    if (diff < 0) {
        // If 11am has passed, just loop it to be 2 hours from now to keep dummy data interesting
        truckScheduleEnd.setTime(now.getTime() + (2 * 60 * 60 * 1000));
        diff = Math.floor((truckScheduleEnd - now) / 1000);
    }

    const m = Math.floor(diff / 60);
    const s = diff % 60;

    const mStr = m.toString().padStart(2, '0');
    const sStr = s.toString().padStart(2, '0');
    
    const display = document.getElementById('truck-countdown');
    if(display) display.innerHTML = `${mStr}<sub>m</sub> : ${sStr}<sub>s</sub>`;
}

// --- 7. Real-Time Engine (Fake WebSockets / Alert Generation) ---
function simulateRealTimeEvents() {
    const events = [
        () => showToast("AI Engine: TRK-102 rerouted to East Sector. Saving 14% fuel. 🌿", "success"),
        () => {
            document.getElementById('garbage-points-count').innerHTML = "45 🗑️";
            showToast("Network Ping: 3 new public bins synced.", "success");
        },
        () => {
            // Strict police simulation
            const alertBox = document.querySelector('.auto-alert-box');
            if(alertBox) {
                alertBox.classList.add('pulse');
                setTimeout(()=> alertBox.classList.remove('pulse'), 3000);
            }
            showToast("🚨 SECURE ALERT: Restricted zone dumping. Image auto-sent to Police DB (FW-9X).", "error");
        }
    ];

    const randomEvent = events[Math.floor(Math.random() * events.length)];
    randomEvent();
}

function showToast(message, type = "success") {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'error' ? 'error' : ''}`;
    
    const iconStr = type === 'success' ? '✅' : '🚨';
    const clr = type === 'success' ? 'text-green' : 'text-red';
    toast.innerHTML = `<span class="toast-icon ${clr}">${iconStr}</span> <span>${message}</span>`;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        if(container.contains(toast)) container.removeChild(toast);
    }, 5000);
}
