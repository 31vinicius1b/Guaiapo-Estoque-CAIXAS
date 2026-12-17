// Chave para salvar no LocalStorage (v8: Freezers 01 e 04 com motor à direita)
const STORAGE_KEY = 'gela_boca_freezers_v8';

// Helper para gerar 8 espaços vazios
function createEmptySlots() {
    return Array.from({ length: 8 }, (_, i) => ({
        number: i + 1,
        product: '',
        category: 'vazio',
        status: 'vazio',
        note: ''
    }));
}

// Estado inicial padrão com os 4 freezers da loja totalmente limpos (Freezers 01 e 04 com motor à direita)
const defaultFreezers = [
    {
        id: 'f1',
        name: 'Freezer 01',
        motorSide: 'right',
        topBox: { product: '', category: 'vazio', status: 'vazio', note: '' },
        slots: createEmptySlots()
    },
    {
        id: 'f2',
        name: 'Freezer 02',
        motorSide: 'left',
        topBox: { product: '', category: 'vazio', status: 'vazio', note: '' },
        slots: createEmptySlots()
    },
    {
        id: 'f3',
        name: 'Freezer 03',
        motorSide: 'left',
        topBox: { product: '', category: 'vazio', status: 'vazio', note: '' },
        slots: createEmptySlots()
    },
    {
        id: 'f4',
        name: 'Freezer 04',
        motorSide: 'right',
        topBox: { product: '', category: 'vazio', status: 'vazio', note: '' },
        slots: createEmptySlots()
    }
];

// Lista inicial padrão do Freezer da Cozinha vazia
const defaultKitchenFlavors = [];

// =========================================================================
// BIBLIOTECA DE SABORES & CORRETOR INTELIGENTE (GELA BOCA 10L)
// =========================================================================
const FLAVOR_DICTIONARY_KEY = 'gela_boca_flavor_dictionary_v4';

// Catálogo oficial exato da loja com suas respectivas linhas
const baseFlavorLibrary = [
    // TRADICIONAIS
    { name: 'Abacaxi', category: 'tradicionais' },
    { name: 'Blue Ice', category: 'tradicionais' },
    { name: 'Boiadeirinha', category: 'tradicionais' },
    { name: 'Bombom', category: 'tradicionais' },
    { name: 'Brigadeiro', category: 'tradicionais' },
    { name: 'Café', category: 'tradicionais' },
    { name: 'Chocomenta', category: 'tradicionais' },
    { name: 'Chocolate', category: 'tradicionais' },
    { name: 'Chocolate Branco', category: 'tradicionais' },
    { name: 'Coco Branco', category: 'tradicionais' },
    { name: 'Creme', category: 'tradicionais' },
    { name: 'Doce de Leite', category: 'tradicionais' },
    { name: 'Flocos', category: 'tradicionais' },
    { name: 'Iogurte Grego com Amarena', category: 'tradicionais' },
    { name: 'Leite Condensado', category: 'tradicionais' },
    { name: 'Manga com Maracujá', category: 'tradicionais' },
    { name: 'Maracujá', category: 'tradicionais' },
    { name: 'Milho Verde', category: 'tradicionais' },
    { name: 'Morango', category: 'tradicionais' },
    { name: 'Nata Branca', category: 'tradicionais' },
    { name: 'Passas ao Rum', category: 'tradicionais' },
    { name: 'Torta Alemã', category: 'tradicionais' },
    { name: 'Unicórnio', category: 'tradicionais' },
    { name: 'Uva ao Creme', category: 'tradicionais' },
    // SUPERS
    { name: 'Brownie', category: 'supers' },
    { name: 'Chocolate Belga', category: 'supers' },
    { name: 'Creme de Avelã', category: 'supers' },
    { name: 'Paçoca', category: 'supers' },
    { name: 'Pana Trufada', category: 'supers' },
    { name: 'Pistache', category: 'supers' },
    // ZERISSIMOS
    { name: 'Zeríssimo Choco Belga', category: 'zerissimos' },
    { name: 'Zeríssimo Iogurte Grego com Amarena', category: 'zerissimos' },
    { name: 'Zeríssimo Leitinho Trufado', category: 'zerissimos' },
    // SORBES
    { name: 'Sorbet Abacaxi', category: 'sorbes' },
    { name: 'Sorbet Maracujá', category: 'sorbes' },
    // AÇAÍ
    { name: 'Açaí com Creme de Avelã', category: 'acai' },
    { name: 'Açaí com Creme de Leitinho', category: 'acai' },
    { name: 'Açaí com Iogurte Grego', category: 'acai' },
    { name: 'Açaí com Leite Condensado', category: 'acai' },
    { name: 'Açaí com Sorvete de Morango', category: 'acai' },
    { name: 'Açaí Tradicional', category: 'acai' }
];

let flavorDictionary = [];

function normalizeText(str) {
    return (str || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
}

function levenshteinDistance(a, b) {
    const matrix = Array.from({ length: b.length + 1 }, (_, i) => [i]);
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
            const cost = b[i - 1] === a[j - 1] ? 0 : 1;
            matrix[i][j] = Math.min(
                matrix[i - 1][j] + 1,
                matrix[i][j - 1] + 1,
                matrix[i - 1][j - 1] + cost
            );
        }
    }
    return matrix[b.length][a.length];
}

function loadFlavorDictionary() {
    try {
        const saved = localStorage.getItem(FLAVOR_DICTIONARY_KEY);
        const custom = saved ? JSON.parse(saved) : [];
        const map = new Map();
        [...baseFlavorLibrary, ...custom].forEach(item => {
            map.set(normalizeText(item.name), item);
        });
        flavorDictionary = Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
    } catch (e) {
        flavorDictionary = [...baseFlavorLibrary];
    }
}

function learnFlavor(name, category = 'tradicionais') {
    const cleanName = (name || '').trim();
    if (!cleanName || cleanName.length < 2) return;
    const norm = normalizeText(cleanName);
    const exists = flavorDictionary.some(f => normalizeText(f.name) === norm);
    if (!exists) {
        const newEntry = {
            name: cleanName,
            category: category && category !== 'vazio' ? category : 'tradicionais'
        };
        flavorDictionary.push(newEntry);
        flavorDictionary.sort((a, b) => a.name.localeCompare(b.name));
        try {
            localStorage.setItem(FLAVOR_DICTIONARY_KEY, JSON.stringify(flavorDictionary));
        } catch (e) {}
    }
}

function getFlavorSuggestions(query) {
    const normQuery = normalizeText(query);
    if (!normQuery) return [];

    const scored = [];
    flavorDictionary.forEach(item => {
        const normName = normalizeText(item.name);
        let score = 0;

        if (normName === normQuery) {
            score = 100;
        } else if (normName.startsWith(normQuery)) {
            score = 90;
        } else if (normName.includes(normQuery)) {
            score = 75;
        } else {
            const words = normName.split(/\s+/);
            const minWordDist = Math.min(...words.map(w => levenshteinDistance(normQuery, w.slice(0, Math.max(normQuery.length, w.length)))));
            const fullDist = levenshteinDistance(normQuery, normName);
            const maxAllowedErrors = normQuery.length <= 4 ? 1 : 2;

            if (minWordDist <= maxAllowedErrors) {
                score = 60 - minWordDist * 10;
            } else if (fullDist <= maxAllowedErrors + 1) {
                score = 50 - fullDist * 5;
            }
        }

        if (score > 0) {
            scored.push({ ...item, score });
        }
    });

    return scored.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)).slice(0, 6);
}

function setupAutocomplete(inputId, dropdownId, onSelectCallback) {
    const input = document.getElementById(inputId);
    const dropdown = document.getElementById(dropdownId);
    if (!input || !dropdown) return;

    const categoryLabels = {
        tradicionais: { label: 'TRADICIONAIS', icon: '🍨' },
        zerissimos: { label: 'ZERISSIMOS', icon: '🌿' },
        supers: { label: 'SUPERS', icon: '🍫' },
        sorbes: { label: 'SORBES', icon: '🍋' },
        acai: { label: 'AÇAÍ', icon: '🫐' }
    };

    const renderDropdown = () => {
        const val = input.value;
        const matches = getFlavorSuggestions(val);

        if (!val.trim() || matches.length === 0) {
            dropdown.classList.add('hidden');
            dropdown.innerHTML = '';
            return;
        }

        dropdown.innerHTML = matches.map((item, idx) => {
            const cat = categoryLabels[item.category] || categoryLabels.tradicionais;
            const isFuzzy = !normalizeText(item.name).includes(normalizeText(val));
            return `
                <button 
                    type="button" 
                    data-idx="${idx}"
                    class="w-full px-3.5 py-2.5 text-left hover:bg-gbPink-50 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                >
                    <div class="flex items-center gap-2 min-w-0">
                        <span class="text-base">${cat.icon}</span>
                        <span class="font-bold text-slate-800 text-sm truncate">${item.name}</span>
                        ${isFuzzy ? '<span class="text-[10px] font-semibold text-gbPink-600 bg-gbPink-100 px-1.5 py-0.5 rounded">Você quis dizer?</span>' : ''}
                    </div>
                    <span class="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 shrink-0">${cat.label}</span>
                </button>
            `;
        }).join('');

        dropdown.querySelectorAll('button').forEach((btn, idx) => {
            btn.addEventListener('mousedown', (e) => {
                e.preventDefault();
                const selected = matches[idx];
                input.value = selected.name;
                dropdown.classList.add('hidden');
                if (onSelectCallback) onSelectCallback(selected);
            });
        });

        dropdown.classList.remove('hidden');
    };

    input.addEventListener('input', renderDropdown);
    input.addEventListener('focus', renderDropdown);
    input.addEventListener('blur', () => {
        setTimeout(() => dropdown.classList.add('hidden'), 150);
    });
}

let freezers = [];
let kitchenFlavors = [];

window.onload = function() {
    loadFlavorDictionary();
    loadFromStorage();
    renderAll();

    setupAutocomplete('productName', 'modalSuggestions', (selected) => {
        if (selected.category) {
            selectModalCategory(selected.category);
        }
    });

    setupAutocomplete('kitchenFlavorInput', 'kitchenSuggestions');

    document.getElementById('searchInput').addEventListener('input', (e) => {
        renderAll(e.target.value.trim().toLowerCase());
    });
};

function renderAll(searchQuery = '') {
    renderFreezers(searchQuery);
    renderKitchenList(searchQuery);
}

function loadFromStorage() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const parsed = JSON.parse(saved);
            freezers = parsed.freezers || JSON.parse(JSON.stringify(defaultFreezers));
            kitchenFlavors = parsed.kitchenFlavors || JSON.parse(JSON.stringify(defaultKitchenFlavors));
            
            freezers.forEach((f, idx) => {
                if (!f.topBox) {
                    f.topBox = { product: '', category: 'vazio', status: 'vazio', note: '' };
                }
                if (!f.motorSide) {
                    f.motorSide = (idx === 0 || idx === 3) ? 'right' : 'left';
                }
            });
        } else {
            freezers = JSON.parse(JSON.stringify(defaultFreezers));
            kitchenFlavors = JSON.parse(JSON.stringify(defaultKitchenFlavors));
            saveToStorage();
        }
    } catch (e) {
        console.error("Erro ao carregar dados:", e);
        freezers = JSON.parse(JSON.stringify(defaultFreezers));
        kitchenFlavors = JSON.parse(JSON.stringify(defaultKitchenFlavors));
    }
}

function saveToStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            freezers,
            kitchenFlavors
        }));
    } catch (e) {
        console.error("Erro ao salvar dados:", e);
    }
}

function getSlotVisuals(slot) {
    const categoryIcons = {
        tradicionais: '🍨',
        zerissimos: '🌿',
        supers: '🍫',
        sorbes: '🍋',
        acai: '🫐',
        vazio: '⬜'
    };

    const statusConfig = {
        '1(+)': {
            label: '1(+)',
            fullDesc: '1(+) Caixa fechada ou intacta',
            dot: 'bg-emerald-500',
            badge: 'bg-emerald-50 text-emerald-700 border-emerald-200'
        },
        '1': {
            label: '1',
            fullDesc: '1 Aberta (+ da metade)',
            dot: 'bg-sky-500',
            badge: 'bg-sky-50 text-sky-700 border-sky-200'
        },
        '0': {
            label: '0',
            fullDesc: '0 Caixa na metade',
            dot: 'bg-amber-400',
            badge: 'bg-amber-50 text-amber-700 border-amber-200'
        },
        '0(-)': {
            label: '0(-)',
            fullDesc: '0(-) Menos da metade / Acabando',
            dot: 'bg-rose-500',
            badge: 'bg-rose-50 text-rose-700 border-rose-200'
        },
        vazio: {
            label: 'Vazio',
            fullDesc: 'Espaço vazio',
            dot: 'bg-slate-400',
            badge: 'bg-slate-100 text-slate-600 border-slate-200'
        }
    };

    const icon = categoryIcons[slot.category] || '🍨';
    const status = statusConfig[slot.status] || statusConfig.vazio;

    return { icon, status };
}

function renderFreezers(searchQuery = '') {
    const container = document.getElementById('freezersContainer');
    container.innerHTML = '';

    if (freezers.length === 0) {
        container.innerHTML = `
            <div class="bg-white/95 rounded-3xl p-10 text-center border-4 border-gbPink-300 shadow-xl">
                <p class="font-display text-xl text-gbPink-600 font-bold">Nenhum freezer cadastrado</p>
                <p class="text-slate-500 text-sm mt-1">Clique em "Novo Freezer" no topo para adicionar.</p>
            </div>
        `;
        return;
    }

    freezers.forEach((freezer, fIndex) => {
        const freezerEl = document.createElement('section');
        freezerEl.className = 'bg-white rounded-3xl shadow-2xl border-4 border-gbPink-300 overflow-hidden transition-all';
        const isMotorRight = freezer.motorSide === 'right';

        const headerHtml = `
            <div class="bg-gradient-to-r from-gbPink-500 to-gbPink-600 px-5 py-3 flex items-center justify-between text-white border-b-4 border-gbPink-300">
                <div class="flex items-center gap-2.5 flex-grow min-w-0">
                    <span class="bg-white text-gbPink-600 font-display font-bold text-sm px-3 py-1 rounded-xl shadow-sm shrink-0">
                        #${fIndex + 1}
                    </span>
                    <input 
                        type="text" 
                        value="${freezer.name}" 
                        onchange="updateFreezerName('${freezer.id}', this.value)"
                        class="bg-transparent font-display font-bold text-lg sm:text-xl text-white placeholder-white/70 focus:outline-none focus:bg-white/20 rounded-lg px-2 py-0.5 w-full min-w-0"
                        title="Clique para renomear este freezer"
                    >
                </div>
                <div class="flex items-center gap-1.5 ml-2 shrink-0">
                    <button 
                        onclick="toggleFreezerMotor('${freezer.id}')" 
                        title="Inverter lado do motor (Esquerda / Direita)"
                        class="px-2.5 h-8 rounded-xl bg-white/15 hover:bg-white/30 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                        <i class="fa-solid fa-arrows-left-right"></i>
                        <span class="hidden sm:inline">Motor ${isMotorRight ? 'Dir.' : 'Esq.'}</span>
                    </button>
                    <button 
                        onclick="deleteFreezer('${freezer.id}')" 
                        title="Remover Freezer"
                        class="w-8 h-8 rounded-xl bg-white/15 hover:bg-slate-900 text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                        <i class="fa-solid fa-trash-can text-sm"></i>
                    </button>
                </div>
            </div>
        `;

        const topBox = freezer.topBox || { product: '', category: 'vazio', status: 'vazio', note: '' };
        const topVisuals = getSlotVisuals(topBox);
        const topIsEmpty = !topBox.product || topBox.product.trim() === '';
        const topMatches = searchQuery !== '' && (
            topBox.product.toLowerCase().includes(searchQuery) ||
            (topBox.note && topBox.note.toLowerCase().includes(searchQuery))
        );
        const topDim = searchQuery !== '' && !topMatches;

        const renderSlotCell = (slot, sIndex) => {
            const visuals = getSlotVisuals(slot);
            const isEmpty = !slot.product || slot.product.trim() === '';
            const matchesSearch = searchQuery !== '' && (
                slot.product.toLowerCase().includes(searchQuery) || 
                (slot.note && slot.note.toLowerCase().includes(searchQuery))
            );
            const dimCard = searchQuery !== '' && !matchesSearch;

            return `
                <div 
                    onclick="openEditModal('${freezer.id}', ${sIndex})"
                    class="freezer-slot relative cursor-pointer p-2.5 sm:p-3 border-2 flex flex-col justify-between min-h-[115px] rounded-xl
                    ${matchesSearch ? 'ring-4 ring-gbPink-500 border-gbPink-500 bg-gbPink-50 z-10' : ''}
                    ${dimCard ? 'opacity-30' : 'opacity-100'}
                    ${isEmpty ? 'bg-slate-50/90 border-dashed border-slate-300 hover:border-gbPink-400' : 'bg-white border-gbPink-200 hover:border-gbPink-500 shadow-xs'}"
                >
                    <div class="flex items-center justify-between gap-1 mb-1.5">
                        <span class="w-6 h-6 rounded-lg ${(isMotorRight ? slot.number === 4 : slot.number === 1) ? 'bg-gbPink-600 text-white' : ((isMotorRight ? slot.number === 5 : slot.number === 8) ? 'bg-gbPink-400 text-white' : 'bg-slate-800 text-white')} font-display font-bold text-xs flex items-center justify-center shadow-xs">
                            ${slot.number}
                        </span>
                        <span title="${visuals.status.fullDesc}" class="text-[11px] font-extrabold px-2 py-0.5 rounded-full border ${visuals.status.badge} flex items-center gap-1">
                            <span class="w-1.5 h-1.5 rounded-full ${visuals.status.dot}"></span>
                            <span>${visuals.status.label}</span>
                        </span>
                    </div>

                    <div class="my-auto">
                        ${isEmpty ? `
                            <p class="text-xs font-medium text-slate-400 text-center py-2">
                                <i class="fa-solid fa-plus text-gbPink-400 block mb-0.5"></i> Vazio
                            </p>
                        ` : `
                            <div class="flex items-start gap-1.5">
                                <span class="text-base sm:text-lg leading-none mt-0.5 shrink-0">${visuals.icon}</span>
                                <p class="font-bold text-slate-800 text-xs sm:text-sm leading-snug line-clamp-2">${slot.product}</p>
                            </div>
                            ${slot.note ? `<p class="text-[10px] sm:text-[11px] text-gbPink-700 bg-gbPink-50 border border-gbPink-100 rounded px-1.5 py-0.5 mt-1.5 line-clamp-1">${slot.note}</p>` : ''}
                        `}
                    </div>
                </div>
            `;
        };

        const diagramHtml = `
            <div class="p-3 sm:p-5 bg-gbPink-50/50">
                <div class="w-full bg-white border-4 border-slate-800 rounded-2xl shadow-inner overflow-hidden">
                    
                    <div 
                        onclick="openEditModal('${freezer.id}', 'top')"
                        class="cursor-pointer border-b-4 border-slate-800 p-3 sm:p-4 transition-colors relative
                        ${topMatches ? 'bg-gbPink-100 ring-4 ring-inset ring-gbPink-500' : 'bg-gradient-to-r from-gbPink-50 via-white to-gbPink-50 hover:bg-gbPink-100/60'}
                        ${topDim ? 'opacity-35' : 'opacity-100'}"
                    >
                        <div class="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3">
                            <div class="flex flex-wrap items-center gap-2 min-w-0">
                                <span class="px-2.5 py-1 rounded-lg bg-gbPink-500 text-white font-display font-bold text-[11px] sm:text-xs uppercase tracking-wider shadow-xs shrink-0">
                                    <i class="fa-solid fa-layer-group mr-1"></i> Caixas de Cima
                                </span>
                                ${topIsEmpty ? `
                                    <span class="text-xs sm:text-sm text-slate-400 font-medium italic">
                                        Toque para mapear as caixas superiores...
                                    </span>
                                ` : `
                                    <div class="flex items-center gap-1.5 min-w-0">
                                        <span class="text-base sm:text-lg">${topVisuals.icon}</span>
                                        <span class="font-bold text-slate-800 text-sm sm:text-base truncate">${topBox.product}</span>
                                    </div>
                                    ${topBox.note ? `<span class="text-[11px] sm:text-xs text-slate-600 bg-white px-2 py-0.5 rounded-md border border-gbPink-200">${topBox.note}</span>` : ''}
                                `}
                            </div>
                            <span title="${topVisuals.status.fullDesc}" class="text-xs font-extrabold px-2.5 py-1 rounded-full border ${topVisuals.status.badge} flex items-center gap-1.5 shrink-0 ml-auto sm:ml-0">
                                <span class="w-2 h-2 rounded-full ${topVisuals.status.dot}"></span>
                                ${topVisuals.status.label}
                            </span>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-12">
                        
                        <div class="md:col-span-3 ${isMotorRight ? 'md:order-2 border-b-4 md:border-b-0 md:border-l-4' : 'md:order-1 border-b-4 md:border-b-0 md:border-r-4'} bg-slate-800 text-white border-slate-800 px-3 py-2.5 md:p-3 flex flex-row md:flex-col items-center justify-between md:justify-center text-left md:text-center relative overflow-hidden">
                            <div class="hidden md:block w-full space-y-1.5 opacity-30 mb-3">
                                <div class="h-1 bg-gbPink-400 rounded-full w-3/4 mx-auto"></div>
                                <div class="h-1 bg-gbPink-400 rounded-full w-3/4 mx-auto"></div>
                                <div class="h-1 bg-gbPink-400 rounded-full w-3/4 mx-auto"></div>
                            </div>

                            <div class="flex md:flex-col items-center gap-2.5 md:gap-0">
                                <div class="w-9 h-9 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-slate-700 border-2 border-gbPink-400 flex items-center justify-center md:mb-2 shadow-lg shrink-0">
                                    <i class="fa-solid fa-fan fa-spin text-gbPink-400 text-lg md:text-2xl"></i>
                                </div>
                                <div>
                                    <span class="font-display font-bold text-sm md:text-base tracking-wider text-gbPink-400 uppercase block">MOTOR</span>
                                    <span class="text-[10px] text-slate-300 md:text-slate-400 block leading-tight">Degrau / ${isMotorRight ? 'Lado Direito' : 'Lado Esquerdo'}</span>
                                </div>
                            </div>

                            <span class="md:hidden text-[10px] font-semibold bg-slate-700/80 text-gbPink-200 px-2 py-1 rounded-lg border border-slate-600">
                                ${isMotorRight ? 'Caixa 4 encostada' : 'Caixa 1 encostada'}
                            </span>

                            <div class="hidden md:block w-full space-y-1.5 opacity-30 mt-3">
                                <div class="h-1 bg-gbPink-300 rounded-full w-3/4 mx-auto"></div>
                                <div class="h-1 bg-gbPink-300 rounded-full w-3/4 mx-auto"></div>
                            </div>
                        </div>

                        <div class="md:col-span-9 ${isMotorRight ? 'md:order-1' : 'md:order-2'} p-2 sm:p-2.5 bg-gbPink-50/40 flex flex-col gap-2 sm:gap-2.5">
                            <div>
                                <span class="sm:hidden text-[10px] font-bold uppercase tracking-wider text-gbPink-600 px-1 mb-1 block">Fileira Superior (1 ao 4)</span>
                                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                    ${freezer.slots.slice(0, 4).map((slot, idx) => renderSlotCell(slot, idx)).join('')}
                                </div>
                            </div>
                            <div>
                                <span class="sm:hidden text-[10px] font-bold uppercase tracking-wider text-slate-500 px-1 mb-1 block">Fileira Inferior / Fundo (5 ao 8)</span>
                                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                    ${freezer.slots.slice(4, 8).map((slot, idx) => renderSlotCell(slot, idx + 4)).join('')}
                                </div>
                            </div>
                        </div>

                    </div>
                </div>

                <div class="flex flex-wrap items-center justify-between gap-1 mt-2 px-1 text-[11px] font-semibold text-slate-500">
                    ${isMotorRight ? `
                        <span><i class="fa-solid fa-arrow-left text-gbPink-400"></i> Caixa 1 e 5 mais distantes</span>
                        <span>Caixa 4 e 8 perto do motor <i class="fa-solid fa-arrow-right text-gbPink-600"></i></span>
                    ` : `
                        <span><i class="fa-solid fa-arrow-left text-gbPink-600"></i> Caixa 1 e 5 perto do motor</span>
                        <span>Caixa 4 e 8 mais distantes <i class="fa-solid fa-arrow-right text-gbPink-400"></i></span>
                    `}
                </div>
            </div>
        `;

        freezerEl.innerHTML = headerHtml + diagramHtml;
        container.appendChild(freezerEl);
    });
}

function renderKitchenList(searchQuery = '') {
    const listEl = document.getElementById('kitchenFlavorsList');
    const badgeEl = document.getElementById('kitchenCountBadge');
    listEl.innerHTML = '';

    const filtered = searchQuery
        ? kitchenFlavors.filter(item =>
            item.name.toLowerCase().includes(searchQuery) ||
            (item.note && item.note.toLowerCase().includes(searchQuery))
          )
        : kitchenFlavors;

    badgeEl.textContent = `${kitchenFlavors.length} ${kitchenFlavors.length === 1 ? 'sabor' : 'sabores'}`;

    if (filtered.length === 0) {
        listEl.innerHTML = `
            <li class="py-8 text-center text-slate-400 text-sm">
                <i class="fa-solid fa-ice-cream text-2xl text-gbPink-200 block mb-2"></i>
                ${searchQuery ? 'Nenhum sabor encontrado na cozinha com essa busca.' : 'Nenhum sabor cadastrado no freezer da cozinha ainda.'}
            </li>
        `;
        return;
    }

    filtered.forEach((item, index) => {
        const visuals = getSlotVisuals({ status: item.status || '1(+)', category: 'tradicionais' });
        const li = document.createElement('li');
        li.className = 'py-3 flex items-center justify-between gap-3 hover:bg-gbPink-50/50 px-2 rounded-xl transition-colors';
        li.innerHTML = `
            <div class="flex items-center gap-3 min-w-0">
                <span class="w-7 h-7 rounded-lg bg-gbPink-100 text-gbPink-600 font-display font-bold text-xs flex items-center justify-center shrink-0">
                    ${index + 1}
                </span>
                <div class="min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                        <p class="font-bold text-slate-800 text-sm sm:text-base truncate">${item.name}</p>
                        <span title="${visuals.status.fullDesc}" class="text-[11px] font-extrabold px-2 py-0.5 rounded-full border ${visuals.status.badge} flex items-center gap-1">
                            <span class="w-1.5 h-1.5 rounded-full ${visuals.status.dot}"></span>
                            ${visuals.status.label}
                        </span>
                    </div>
                    ${item.note ? `<span class="inline-block text-xs text-gbPink-700 bg-gbPink-100/80 px-2 py-0.5 rounded-md mt-1">${item.note}</span>` : ''}
                </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
                <select 
                    onchange="updateKitchenStatus('${item.id}', this.value)" 
                    title="Alterar medição da caixa"
                    class="text-xs font-bold px-2 py-1.5 rounded-xl border border-gbPink-200 bg-white text-slate-700 focus:outline-none focus:border-gbPink-500 cursor-pointer"
                >
                    <option value="1(+)" ${item.status === '1(+)' ? 'selected' : ''}>1(+)</option>
                    <option value="1" ${item.status === '1' ? 'selected' : ''}>1</option>
                    <option value="0" ${item.status === '0' ? 'selected' : ''}>0</option>
                    <option value="0(-)" ${item.status === '0(-)' ? 'selected' : ''}>0(-)</option>
                </select>
                <button 
                    onclick="removeKitchenFlavor('${item.id}')" 
                    title="Remover sabor da lista"
                    class="w-8 h-8 rounded-xl bg-rose-50 hover:bg-rose-500 text-rose-500 hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                >
                    <i class="fa-solid fa-trash-can text-xs"></i>
                </button>
            </div>
        `;
        listEl.appendChild(li);
    });
}

function addKitchenFlavor(event) {
    event.preventDefault();
    const nameInput = document.getElementById('kitchenFlavorInput');
    const statusInput = document.getElementById('kitchenStatusInput');
    const noteInput = document.getElementById('kitchenNoteInput');

    const name = nameInput.value.trim();
    const status = statusInput.value;
    const note = noteInput.value.trim();

    if (!name) return;

    learnFlavor(name);

    kitchenFlavors.push({
        id: 'k_' + Date.now(),
        name,
        status,
        note
    });

    nameInput.value = '';
    noteInput.value = '';
    saveToStorage();
    renderKitchenList(document.getElementById('searchInput').value.trim().toLowerCase());
    showToast(`"${name}" adicionado ao freezer da cozinha!`);
}

function updateKitchenStatus(id, newStatus) {
    const item = kitchenFlavors.find(k => k.id === id);
    if (item) {
        item.status = newStatus;
        saveToStorage();
        renderKitchenList(document.getElementById('searchInput').value.trim().toLowerCase());
        showToast('Medição atualizada!');
    }
}

function removeKitchenFlavor(id) {
    kitchenFlavors = kitchenFlavors.filter(item => item.id !== id);
    saveToStorage();
    renderKitchenList(document.getElementById('searchInput').value.trim().toLowerCase());
    showToast('Sabor removido da cozinha!');
}

function selectModalCategory(cat) {
    document.getElementById('productCategory').value = cat;
    document.querySelectorAll('.cat-btn').forEach(btn => {
        const isSelected = btn.getAttribute('data-cat') === cat;
        if (isSelected) {
            btn.className = 'cat-btn px-2.5 py-2 rounded-xl border-2 border-gbPink-500 bg-gbPink-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer' + (cat === 'acai' ? ' col-span-2' : '');
        } else {
            btn.className = 'cat-btn px-2.5 py-2 rounded-xl border-2 border-slate-200 bg-white hover:border-gbPink-300 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer' + (btn.getAttribute('data-cat') === 'acai' ? ' col-span-2' : '');
        }
    });
}

function selectModalStatus(status) {
    document.getElementById('stockStatus').value = status;
    document.querySelectorAll('.status-btn').forEach(btn => {
        const isSelected = btn.getAttribute('data-status') === status;
        if (isSelected) {
            btn.className = 'status-btn p-2.5 rounded-xl border-2 border-gbPink-500 bg-gbPink-50/70 ring-2 ring-gbPink-200 text-left transition-all cursor-pointer';
        } else {
            btn.className = 'status-btn p-2.5 rounded-xl border-2 border-slate-200 bg-white hover:border-gbPink-200 text-left transition-all cursor-pointer';
        }
    });
}

function openEditModal(freezerId, slotIndex) {
    const freezer = freezers.find(f => f.id === freezerId);
    if (!freezer) return;

    document.getElementById('editFreezerId').value = freezerId;
    document.getElementById('editSlotIndex').value = slotIndex;
    document.getElementById('modalFreezerBadge').textContent = freezer.name;

    let targetSlot;
    const isMotorRight = freezer.motorSide === 'right';
    if (slotIndex === 'top') {
        targetSlot = freezer.topBox || { product: '', category: 'tradicionais', status: '1(+)', note: '' };
        document.getElementById('modalTitle').textContent = 'Caixas de Cima (Cestos Superiores)';
    } else {
        targetSlot = freezer.slots[slotIndex];
        let extraInfo = '';
        if (!isMotorRight) {
            if (targetSlot.number === 1) extraInfo = ' • Ao lado do motor';
            if (targetSlot.number === 5) extraInfo = ' • Fundo ao lado do motor';
            if (targetSlot.number === 8) extraInfo = ' • Canto inferior direito';
        } else {
            if (targetSlot.number === 4) extraInfo = ' • Ao lado do motor';
            if (targetSlot.number === 8) extraInfo = ' • Fundo ao lado do motor';
            if (targetSlot.number === 5) extraInfo = ' • Canto inferior esquerdo';
        }
        document.getElementById('modalTitle').textContent = `Espaço #${targetSlot.number}${extraInfo}`;
    }

    document.getElementById('productName').value = targetSlot.product || '';
    const validCategories = ['tradicionais', 'zerissimos', 'supers', 'sorbes', 'acai'];
    selectModalCategory(validCategories.includes(targetSlot.category) ? targetSlot.category : 'tradicionais');

    const validStatuses = ['1(+)', '1', '0', '0(-)'];
    const currentStatus = validStatuses.includes(targetSlot.status) ? targetSlot.status : '1(+)';
    selectModalStatus(currentStatus);

    document.getElementById('productNote').value = targetSlot.note || '';

    const modal = document.getElementById('editModal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    setTimeout(() => document.getElementById('productName').focus(), 100);
}

function closeEditModal() {
    const modal = document.getElementById('editModal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

function saveSlotData(event) {
    event.preventDefault();
    const freezerId = document.getElementById('editFreezerId').value;
    const rawSlotIndex = document.getElementById('editSlotIndex').value;

    const freezer = freezers.find(f => f.id === freezerId);
    if (!freezer) return;

    const product = document.getElementById('productName').value.trim();
    const category = document.getElementById('productCategory').value;
    let status = document.getElementById('stockStatus').value;
    const note = document.getElementById('productNote').value.trim();

    if (!product) {
        status = 'vazio';
    } else {
        learnFlavor(product, category);
    }

    if (rawSlotIndex === 'top') {
        freezer.topBox = {
            product,
            category: product ? category : 'vazio',
            status,
            note
        };
        showToast('Caixas de Cima atualizadas!');
    } else {
        const slotIndex = parseInt(rawSlotIndex, 10);
        freezer.slots[slotIndex] = {
            ...freezer.slots[slotIndex],
            product,
            category: product ? category : 'vazio',
            status,
            note
        };
        showToast(`Espaço #${slotIndex + 1} atualizado!`);
    }

    saveToStorage();
    renderFreezers(document.getElementById('searchInput').value.trim().toLowerCase());
    closeEditModal();
}

function clearCurrentSlot() {
    const freezerId = document.getElementById('editFreezerId').value;
    const rawSlotIndex = document.getElementById('editSlotIndex').value;
    const freezer = freezers.find(f => f.id === freezerId);
    if (!freezer) return;

    if (rawSlotIndex === 'top') {
        freezer.topBox = { product: '', category: 'vazio', status: 'vazio', note: '' };
        showToast('Caixas de Cima esvaziadas!');
    } else {
        const slotIndex = parseInt(rawSlotIndex, 10);
        freezer.slots[slotIndex] = {
            number: slotIndex + 1,
            product: '',
            category: 'vazio',
            status: 'vazio',
            note: ''
        };
        showToast(`Espaço #${slotIndex + 1} esvaziado!`);
    }

    saveToStorage();
    renderFreezers(document.getElementById('searchInput').value.trim().toLowerCase());
    closeEditModal();
}

function addFreezer() {
    const nextNum = freezers.length + 1;
    const newFreezer = {
        id: 'f_' + Date.now(),
        name: `Freezer ${String(nextNum).padStart(2, '0')} - Novo`,
        motorSide: 'left',
        topBox: { product: '', category: 'vazio', status: 'vazio', note: '' },
        slots: Array.from({ length: 8 }, (_, i) => ({
            number: i + 1,
            product: '',
            category: 'vazio',
            status: 'vazio',
            note: ''
        }))
    };

    freezers.push(newFreezer);
    saveToStorage();
    renderFreezers();
    showToast('Novo freezer adicionado!');
}

function toggleFreezerMotor(freezerId) {
    const freezer = freezers.find(f => f.id === freezerId);
    if (!freezer) return;
    freezer.motorSide = freezer.motorSide === 'right' ? 'left' : 'right';
    saveToStorage();
    renderFreezers(document.getElementById('searchInput').value.trim().toLowerCase());
    showToast(`Motor do ${freezer.name} movido para o lado ${freezer.motorSide === 'right' ? 'direito' : 'esquerdo'}!`);
}

function updateFreezerName(freezerId, newName) {
    const freezer = freezers.find(f => f.id === freezerId);
    if (freezer && newName.trim()) {
        freezer.name = newName.trim();
        saveToStorage();
        showToast('Nome do freezer atualizado!');
    }
}

let pendingDeleteId = null;
function deleteFreezer(freezerId) {
    if (pendingDeleteId !== freezerId) {
        pendingDeleteId = freezerId;
        showToast('Clique novamente na lixeira para confirmar exclusão.');
        setTimeout(() => { pendingDeleteId = null; }, 3500);
        return;
    }
    freezers = freezers.filter(f => f.id !== freezerId);
    pendingDeleteId = null;
    saveToStorage();
    renderFreezers();
    showToast('Freezer removido!');
}

let pendingClearAll = false;
function clearAllFreezers() {
    if (!pendingClearAll) {
        pendingClearAll = true;
        showToast('Clique novamente em "Limpar Tudo" para esvaziar todos os freezers.');
        setTimeout(() => { pendingClearAll = false; }, 3500);
        return;
    }
    freezers.forEach(f => {
        f.topBox = { product: '', category: 'vazio', status: 'vazio', note: '' };
        f.slots = createEmptySlots();
    });
    kitchenFlavors = [];
    pendingClearAll = false;
    saveToStorage();
    renderAll(document.getElementById('searchInput').value.trim().toLowerCase());
    showToast('Todos os freezers e a cozinha foram limpos!');
}

function openExportModal() {
    document.getElementById('backupJsonArea').value = JSON.stringify({ freezers, kitchenFlavors });
    const modal = document.getElementById('exportModal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeExportModal() {
    const modal = document.getElementById('exportModal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

function copyBackupData() {
    const textarea = document.getElementById('backupJsonArea');
    textarea.select();
    document.execCommand('copy');
    showToast('Código copiado! Cole no WhatsApp para salvar.');
}

function importBackupData() {
    try {
        const raw = document.getElementById('backupJsonArea').value.trim();
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.freezers)) {
            freezers = parsed.freezers;
            kitchenFlavors = Array.isArray(parsed.kitchenFlavors) ? parsed.kitchenFlavors : [];
            saveToStorage();
            renderAll();
            closeExportModal();
            showToast('Mapeamento restaurado com sucesso!');
        } else {
            showToast('Formato de código inválido.');
        }
    } catch (e) {
        showToast('Erro ao ler código de backup.');
    }
}

let toastTimeout;
function showToast(msg) {
    const toast = document.getElementById('toast');
    document.getElementById('toastMessage').textContent = msg;
    toast.classList.remove('translate-y-20', 'opacity-0');
    
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.add('translate-y-20', 'opacity-0');
    }, 3000);
}