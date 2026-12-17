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

        dropdown.innerHTML = matches.map(item => {
            const categoryInfo = categoryLabels[item.category] || { label: item.category, icon: '🍦' };
            return `
                <button type="button" class="autocomplete-item" data-name="${item.name}" data-category="${item.category}">
                    <span>${categoryInfo.icon} ${item.name}</span>
                    <small>${categoryInfo.label}</small>
                </button>
            `;
        }).join('');

        dropdown.classList.remove('hidden');

        dropdown.querySelectorAll('.autocomplete-item').forEach(button => {
            button.addEventListener('mousedown', event => {
                event.preventDefault();
                input.value = button.dataset.name;
                dropdown.classList.add('hidden');
                dropdown.innerHTML = '';

                if (onSelectCallback) {
                    onSelectCallback(button.dataset.name, button.dataset.category);
                }
            });
        });
    };

    input.addEventListener('input', renderDropdown);
    input.addEventListener('focus', renderDropdown);
    input.addEventListener('blur', () => {
        setTimeout(() => {
            dropdown.classList.add('hidden');
        }, 150);
    });
}
