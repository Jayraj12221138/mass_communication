// --- Mock Data ---
const MOCK_NEARBY_USERS = [
    { id: 1, name: 'Davice nearby Users', distance: '12m', status: 'online', role: 'Mesh Node' },
    { id: 2, name: 'Mcarte Moct', distance: '42m', status: 'offline', lastSeen: '2m ago', role: 'Relay' },
    { id: 3, name: 'Piada Mariim', distance: '103m', status: 'online', role: 'Mesh Node' },
    { id: 4, name: 'Deid Bearts', distance: '203m', status: 'online', role: 'Observer' },
    { id: 5, name: 'Sam\'s iPhone', distance: '58m', status: 'offline', lastSeen: '5m ago', role: 'Device' },
    { id: 6, name: 'Relay Node Alpha', distance: '310m', status: 'online', role: 'Backbone' },
    { id: 7, name: 'Emergency Beacon', distance: '15m', status: 'active', role: 'Alert' },
];

const INITIAL_MESSAGES = [
    { id: 1, sender: 'Contact via Mesh', text: 'Hello, are you nearby?', isMe: false, time: '10:00 AM' },
    { id: 2, sender: 'Me', text: 'Yes, I am here at the station.', isMe: true, time: '10:01 AM' },
    { id: 3, sender: 'Contact via Mesh', text: 'Great, connection signal is strong.', isMe: false, time: '10:02 AM' },
    { id: 4, sender: 'Me', text: 'Receiving you clearly.', isMe: true, time: '10:03 AM' }
];

// --- State ---
let state = {
    activeTab: 'home',
    messages: [...INITIAL_MESSAGES],
    inputValue: '',
    settings: {
        location: true,
        bluetooth: false,
        encryption: true
    }
};

// --- Navigation Config ---
const NAV_ITEMS = [
    { id: 'home', label: 'Dashboard', icon: 'layout-dashboard' },
    { id: 'nearby', label: 'Nearby Devices', icon: 'signal' },
    { id: 'chat', label: 'Messages', icon: 'message-square' },
    { id: 'map', label: 'Live Map', icon: 'map-pin' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
];

// --- Core Functions ---

function init() {
    renderNavigation();
    renderApp();

    // Global Event Listeners
    window.navigateTo = (tabId) => {
        state.activeTab = tabId;
        renderApp();
    };
}

function renderNavigation() {
    const desktopNav = document.getElementById('desktop-nav');
    const mobileNav = document.getElementById('mobile-nav');

    // Desktop Nav
    desktopNav.innerHTML = NAV_ITEMS.map(item => `
        <button
            onclick="navigateTo('${item.id}')"
            class="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 nav-item-desktop"
            data-id="${item.id}"
        >
            <i data-lucide="${item.icon}" class="w-5 h-5"></i>
            <span class="font-medium">${item.label}</span>
        </button>
    `).join('');

    // Mobile Nav
    mobileNav.innerHTML = NAV_ITEMS.filter(i => i.id !== 'settings').map(item => `
        <button
            onclick="navigateTo('${item.id}')"
            class="p-3 rounded-xl transition-all duration-200 active:scale-95 nav-item-mobile"
            data-id="${item.id}"
        >
            <i data-lucide="${item.icon}" class="w-6 h-6"></i>
        </button>
    `).join('') + `
        <button
            onclick="navigateTo('settings')"
            class="p-3 rounded-xl transition-all duration-200 active:scale-95 nav-item-mobile"
            data-id="settings"
        >
            <i data-lucide="settings" class="w-6 h-6"></i>
        </button>
    `;
}

function updateNavigationState() {
    // Update Desktop Active State
    document.querySelectorAll('.nav-item-desktop').forEach(btn => {
        const isActive = btn.dataset.id === state.activeTab;
        btn.className = `w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 nav-item-desktop ${isActive
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`;
    });

    // Update Mobile Active State
    document.querySelectorAll('.nav-item-mobile').forEach(btn => {
        const isActive = btn.dataset.id === state.activeTab;
        btn.className = `p-3 rounded-xl transition-all duration-200 active:scale-95 nav-item-mobile ${isActive ? 'text-blue-600 bg-blue-50' : 'text-slate-400'
            }`;
    });
}

function renderApp() {
    updateNavigationState();
    updateHeader();

    const contentArea = document.getElementById('content-area');

    switch (state.activeTab) {
        case 'home':
            contentArea.innerHTML = getDashboardHTML();
            break;
        case 'nearby':
            contentArea.innerHTML = getNearbyHTML();
            break;
        case 'chat':
            contentArea.innerHTML = getChatHTML();
            setupChatListeners();
            break;
        case 'map':
            contentArea.innerHTML = getMapHTML();
            break;
        case 'settings':
            contentArea.innerHTML = getSettingsHTML();
            break;
    }

    lucide.createIcons();
}

function updateHeader() {
    const header = document.getElementById('main-header');
    const title = document.getElementById('header-title');
    const subtitle = document.getElementById('header-subtitle');

    let info = { title: 'MeshNet', subtitle: '' };
    let hideHeader = false;

    switch (state.activeTab) {
        case 'home': info = { title: 'Dashboard', subtitle: 'Overview of local mesh activity' }; break;
        case 'nearby': info = { title: 'Nearby Devices', subtitle: 'Scanning 2.4GHz and 5GHz bands' }; break;
        case 'chat': info = { title: 'Secure Messages', subtitle: 'End-to-end encrypted' }; break;
        case 'map': info = { title: 'Live Tracking', subtitle: 'Real-time positioning' }; hideHeader = true; break;
        case 'settings': info = { title: 'Settings', subtitle: 'System configuration' }; break;
    }

    if (hideHeader) {
        header.classList.add('hidden');
    } else {
        header.classList.remove('hidden');
        title.textContent = info.title;
        subtitle.textContent = info.subtitle;
    }
}

// --- Views HTML Generators ---

function getDashboardHTML() {
    return `
    <div class="p-4 md:p-8 space-y-6 md:space-y-8 animate-in slide-in-from-bottom-4 max-w-7xl mx-auto">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            ${getStatCardHTML('signal', 'Nearby Devices', '7 nodes detected nearby', 'bg-gradient-to-br from-indigo-50 to-purple-100 border border-indigo-100', "navigateTo('nearby')")}
            ${getStatCardHTML('message-square', 'Chats', '3 unread secure messages', 'bg-gradient-to-br from-slate-900 to-slate-800', "navigateTo('chat')", true)}
            ${getStatCardHTML('alert-triangle', 'Alerts', 'No active emergencies', 'bg-gradient-to-br from-slate-800 to-gray-900', "", true)}
            ${getStatCardHTML('map-pin', 'Map', 'Real-time node tracking', 'bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-100', "navigateTo('map')")}
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div class="lg:col-span-2 p-6 md:p-8 rounded-3xl bg-indigo-600 text-white shadow-xl relative overflow-hidden flex flex-col justify-center min-h-[240px]">
                <div class="relative z-10 max-w-lg">
                    <h3 class="text-2xl font-bold mb-3">Mesh Network Status: Active</h3>
                    <p class="text-indigo-100 text-base md:text-lg leading-relaxed mb-6">
                        Your device is currently acting as a relay node for 3 other devices, extending the network range by approximately 450 meters.
                    </p>
                    <div class="flex flex-wrap gap-3 md:gap-4">
                        <span class="px-4 py-2 bg-white/20 rounded-lg text-sm font-medium backdrop-blur-md">Upload: 2.4 MB/s</span>
                        <span class="px-4 py-2 bg-white/20 rounded-lg text-sm font-medium backdrop-blur-md">Latency: 12ms</span>
                    </div>
                </div>
                <i data-lucide="wifi" class="absolute -right-12 -bottom-24 w-64 h-64 text-indigo-500 opacity-50 rotate-12" style="width: 16rem; height: 16rem;"></i>
            </div>

            <div class="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between h-full">
                <h3 class="text-lg font-bold text-slate-900 mb-4">Quick Actions</h3>
                <div class="space-y-3">
                    ${getQuickActionHTML('Broadcast Signal', 'signal')}
                    ${getQuickActionHTML('Offline Maps', 'map-pin')}
                    ${getQuickActionHTML('Security Log', 'shield')}
                </div>
            </div>
        </div>
    </div>
    `;
}

function getStatCardHTML(icon, title, subtitle, colorClass, onClick, dark = false) {
    return `
    <button 
        onclick="${onClick}"
        class="relative overflow-hidden p-6 md:p-8 rounded-3xl flex flex-col justify-between h-56 md:h-64 w-full text-left transition-all duration-300 transform active:scale-95 hover:shadow-xl shadow-sm ${colorClass}"
    >
        <div class="absolute top-6 right-6 p-3 rounded-full ${dark ? 'bg-white/20' : 'bg-black/5'}">
            <i data-lucide="${icon}" class="w-6 h-6 ${dark ? 'text-white' : 'text-slate-800'}"></i>
        </div>
        <div class="mt-auto z-10">
            <div class="p-3 md:p-4 rounded-2xl w-fit mb-4 md:mb-6 ${dark ? 'bg-white/20 backdrop-blur-sm' : 'bg-white/80 backdrop-blur-sm shadow-sm'}">
                <i data-lucide="${icon}" class="w-6 h-6 md:w-8 md:h-8 ${dark ? 'text-white' : 'text-slate-800'}"></i>
            </div>
            <h3 class="text-xl md:text-2xl font-bold mb-1 md:mb-2 ${dark ? 'text-white' : 'text-slate-900'}">${title}</h3>
            <p class="text-sm md:text-base ${dark ? 'text-slate-200' : 'text-slate-600'} font-medium">${subtitle}</p>
        </div>
        <div class="absolute -bottom-12 -right-12 w-48 h-48 rounded-full blur-3xl ${dark ? 'bg-white/10' : 'bg-white/40'}"></div>
    </button>
    `;
}

function getQuickActionHTML(label, icon) {
    return `
    <button class="w-full py-3 px-4 bg-slate-50 hover:bg-slate-100 rounded-xl text-left font-medium text-slate-700 flex items-center justify-between transition-colors active:bg-slate-200">
        <span>${label}</span>
        <i data-lucide="${icon}" class="w-4 h-4"></i>
    </button>
    `;
}

function getNearbyHTML() {
    return `
    <div class="p-4 md:p-8 max-w-7xl mx-auto w-full animate-in slide-in-from-bottom-8">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div class="flex-1 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                <div class="flex items-center gap-4">
                    <div class="relative flex h-4 w-4">
                        <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                        <span class="relative inline-flex rounded-full h-4 w-4 bg-blue-500"></span>
                    </div>
                    <div>
                        <h3 class="font-bold text-slate-800">Scanning for nodes...</h3>
                        <p class="text-sm text-slate-500">Bluetooth & WiFi Direct Active</p>
                    </div>
                </div>
                <div class="flex gap-3 w-full sm:w-auto">
                    <button class="flex-1 sm:flex-none bg-slate-100 text-slate-700 px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-200 transition">Pause</button>
                    <button class="flex-1 sm:flex-none bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium shadow-md hover:bg-blue-700 transition">Refresh</button>
                </div>
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            ${MOCK_NEARBY_USERS.map(user => {
        const isOnline = user.status === 'online' || user.status === 'active';
        const avatarBg = isOnline ? 'bg-blue-50 text-blue-600' : 'bg-slate-50 text-slate-400';
        return `
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition-shadow active:scale-[0.98]">
                    <div class="flex items-start justify-between mb-4">
                        <div class="flex items-center gap-4">
                            <div class="w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold relative ${avatarBg}">
                                ${user.name.charAt(0)}
                                ${isOnline ? '<div class="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full"></div>' : ''}
                            </div>
                            <div>
                                <h4 class="font-bold text-slate-800 text-lg line-clamp-1">${user.name}</h4>
                                <p class="text-sm text-slate-500 font-medium">${user.role}</p>
                            </div>
                        </div>
                        <div class="bg-slate-50 px-3 py-1 rounded-lg text-slate-600 font-bold text-sm whitespace-nowrap">
                            ${user.distance}
                        </div>
                    </div>
                    <div class="flex gap-3 mt-2">
                        <button onclick="navigateTo('chat')" class="flex-1 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:bg-blue-700 transition-colors">Connect</button>
                        <button class="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600">
                            <i data-lucide="settings" class="w-5 h-5"></i>
                        </button>
                    </div>
                </div>
                `;
    }).join('')}
        </div>
    </div>
    `;
}

function getChatHTML() {
    return `
    <div class="flex flex-col h-full md:bg-slate-50 md:p-8 animate-in fade-in pb-20 md:pb-8">
        <div class="max-w-4xl mx-auto w-full h-full flex flex-col md:rounded-3xl md:shadow-xl md:border md:border-slate-200 bg-white overflow-hidden">
            <div class="bg-white border-b border-slate-100 p-4 md:p-6 flex items-center justify-between">
                <div class="flex items-center gap-4">
                    <div class="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200">
                        <i data-lucide="user" class="text-slate-400 w-7 h-7"></i>
                    </div>
                    <div>
                        <h3 class="font-bold text-slate-900 text-lg leading-none">Contact via Mesh</h3>
                        <span class="text-sm text-emerald-500 font-medium flex items-center gap-1.5 mt-1">
                            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            Connected (Direct P2P)
                        </span>
                    </div>
                </div>
                <button class="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors">
                    <i data-lucide="shield" class="w-5 h-5"></i>
                </button>
            </div>

            <div id="chat-messages" class="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-slate-50/50">
                ${renderMessages()}
            </div>

            <div class="p-4 md:p-6 bg-white border-t border-slate-100">
                <div class="flex items-center gap-2 md:gap-4 bg-slate-100 p-2 rounded-2xl pr-2 border border-slate-200 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                    <input 
                        id="chat-input"
                        type="text"
                        class="flex-1 bg-transparent border-none outline-none px-4 py-2 text-slate-800 placeholder:text-slate-400 text-base md:text-lg"
                        placeholder="Type a secure message..."
                    />
                    <button 
                        id="chat-send-btn"
                        class="p-3 bg-blue-600 rounded-xl text-white shadow-md hover:bg-blue-700 transition"
                    >
                        <i data-lucide="send" class="w-5 h-5"></i>
                    </button>
                </div>
            </div>
        </div>
    </div>
    `;
}

function renderMessages() {
    return state.messages.map(m => `
        <div class="flex ${m.isMe ? 'justify-end' : 'justify-start'}">
            <div class="max-w-[85%] md:max-w-[70%] rounded-2xl p-4 md:p-5 shadow-sm ${m.isMe ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'
        }">
                <p class="text-base leading-relaxed">${m.text}</p>
                <div class="text-xs mt-2 opacity-70 flex items-center gap-1 justify-end">
                    ${m.time} ${m.isMe ? '<i data-lucide="check" class="w-3 h-3"></i>' : ''}
                </div>
            </div>
        </div>
    `).join('');
}

function setupChatListeners() {
    const input = document.getElementById('chat-input');
    const sendBtn = document.getElementById('chat-send-btn');
    const messagesContainer = document.getElementById('chat-messages');

    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    const handleSend = () => {
        const text = input.value.trim();
        if (!text) return;

        const newMessage = {
            id: Date.now(),
            sender: 'Me',
            text: text,
            isMe: true,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        state.messages.push(newMessage);
        input.value = '';

        // Re-render messages only (optimization)
        messagesContainer.innerHTML = renderMessages();
        lucide.createIcons();
        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        // Auto reply
        setTimeout(() => {
            const reply = {
                id: Date.now() + 1,
                sender: 'Contact via Mesh',
                text: 'Signal strength fluctuating, but I received that.',
                isMe: false,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            state.messages.push(reply);
            messagesContainer.innerHTML = renderMessages();
            lucide.createIcons();
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }, 1500);
    };

    sendBtn.addEventListener('click', handleSend);
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') handleSend();
    });
}

function getMapHTML() {
    return `
    <div class="flex flex-col h-full bg-slate-100 relative w-full overflow-hidden animate-in fade-in">
        <div class="absolute inset-0 z-0 bg-[#e5e9ec]">
            <div class="absolute w-full h-full opacity-10 map-bg-pattern"></div>
            <div class="absolute top-1/4 left-0 w-full h-8 bg-white/60 -rotate-6"></div>
            <div class="absolute bottom-1/3 left-1/4 w-8 h-full bg-white/60 rotate-12"></div>
            <div class="absolute top-1/3 right-1/4 w-96 h-96 bg-green-200/50 rounded-full blur-3xl"></div>
            <div class="absolute bottom-1/4 left-1/3 w-96 h-96 bg-blue-200/40 rounded-full blur-3xl"></div>
        </div>

        <div class="absolute top-6 left-6 right-6 z-10 flex justify-center pointer-events-none">
            <div class="bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-white/50 w-full max-w-xl pointer-events-auto flex items-center justify-between">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                        <i data-lucide="navigation" class="w-5 h-5 text-slate-700"></i>
                    </div>
                    <div>
                        <h2 class="text-lg font-bold text-slate-900 leading-none">Tracking: Device #8821</h2>
                        <p class="text-slate-500 text-sm mt-1">Last update: 2 seconds ago</p>
                    </div>
                </div>
                <span class="bg-green-100 text-green-700 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider">Live</span>
            </div>
        </div>

        <div class="absolute inset-0 flex items-center justify-center">
            <div class="absolute top-1/2 left-1/2 transform -translate-x-32 translate-y-20 flex flex-col items-center z-10">
                <div class="relative">
                    <div class="w-32 h-32 bg-blue-500/10 rounded-full animate-ping absolute top-0 left-0"></div>
                    <div class="w-32 h-32 bg-blue-500/20 rounded-full flex items-center justify-center relative backdrop-blur-sm border border-blue-200">
                        <div class="w-5 h-5 bg-blue-600 rounded-full border-2 border-white shadow-lg"></div>
                    </div>
                </div>
                <div class="mt-2 bg-blue-600 text-white text-xs px-3 py-1.5 rounded-lg font-bold shadow-lg">YOU</div>
            </div>

            <div class="absolute top-1/2 left-1/2 transform translate-x-32 -translate-y-20 flex flex-col items-center z-10">
                <div class="relative group cursor-pointer hover:scale-110 transition-transform">
                    <div class="w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center relative backdrop-blur-sm border border-red-200">
                        <i data-lucide="alert-triangle" class="w-8 h-8 text-red-500"></i>
                    </div>
                </div>
                <div class="mt-2 bg-red-500 text-white text-xs px-3 py-1.5 rounded-lg font-bold shadow-lg text-center leading-tight">
                    Last known<br/>Location
                </div>
            </div>

            <svg class="absolute inset-0 pointer-events-none z-0 w-full h-full">
                <path d="M 45% 60% Q 50% 50% 55% 40%" stroke="#3b82f6" stroke-width="3" stroke-dasharray="8,8" fill="none" class="animate-pulse" />
            </svg>
        </div>

        <div class="absolute bottom-24 md:bottom-8 left-0 right-0 z-10 flex justify-center pointer-events-none">
            <div class="bg-white p-6 rounded-3xl shadow-2xl pointer-events-auto flex items-center gap-6 md:gap-12 border border-slate-100 mx-4">
                <div class="flex items-center gap-4">
                    <div class="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center">
                        <i data-lucide="map-pin" class="text-blue-600 w-6 h-6"></i>
                    </div>
                    <div>
                        <p class="text-xs text-slate-400 uppercase font-bold tracking-wider">Distance</p>
                        <p class="text-xl md:text-2xl font-bold text-slate-900">58 meters</p>
                    </div>
                </div>
                <button class="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg hover:bg-black transition-colors">
                    Navigate
                </button>
            </div>
        </div>
    </div>
    `;
}

function getSettingsHTML() {
    return `
    <div class="flex flex-col h-full bg-slate-50 animate-in slide-in-from-bottom-8 max-w-4xl mx-auto p-4 md:p-8 w-full">
        <div class="space-y-8">
            <div class="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                <div class="p-6 border-b border-slate-100 bg-slate-50/50">
                    <h3 class="font-bold text-slate-900 text-lg">Connectivity & Power</h3>
                </div>
                ${getSettingItemHTML('Location access', 'Allow mesh nodes to triangulate position', 'map-pin', 'text-emerald-500', 'bg-emerald-100', state.settings.location, 'location')}
                <div class="h-px bg-slate-50 mx-6"></div>
                ${getSettingItemHTML('Bluetooth permissions', 'Required for local node discovery', 'wifi', 'text-blue-500', 'bg-blue-100', state.settings.bluetooth, 'bluetooth')}
            </div>

            <div class="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                <div class="p-6 border-b border-slate-100 bg-slate-50/50">
                    <h3 class="font-bold text-slate-900 text-lg">Privacy & Security</h3>
                </div>
                ${getSettingItemHTML('Enable encryption', 'AES-256 encryption for all packets', 'shield', 'text-indigo-500', 'bg-indigo-100', state.settings.encryption, 'encryption')}
            </div>
        </div>
    </div>
    `;
}

function getSettingItemHTML(label, desc, icon, colorClass, bgClass, isChecked, key) {
    return `
    <div class="flex items-center justify-between p-6 hover:bg-slate-50 transition-colors cursor-pointer group active:bg-slate-100" onclick="toggleSetting('${key}')">
        <div class="flex items-center gap-6">
            <div class="p-3 rounded-2xl ${bgClass} group-hover:scale-110 transition-transform">
                <i data-lucide="${icon}" class="w-6 h-6 ${colorClass}"></i>
            </div>
            <div>
                <span class="font-bold text-slate-800 text-lg block">${label}</span>
                <span class="text-slate-500 text-sm">${desc}</span>
            </div>
        </div>
        <button 
            class="relative inline-block w-14 h-8 rounded-full transition-colors duration-300 ${isChecked ? 'bg-emerald-500' : 'bg-slate-200'}"
        >
            <span class="absolute block w-6 h-6 rounded-full bg-white border-4 border-transparent shadow-sm top-1 transition-all duration-300 ${isChecked ? 'right-1' : 'left-1'}"></span>
        </button>
    </div>
    `;
}

window.toggleSetting = (key) => {
    state.settings[key] = !state.settings[key];
    renderApp();
};

// --- Init ---
document.addEventListener('DOMContentLoaded', init);
