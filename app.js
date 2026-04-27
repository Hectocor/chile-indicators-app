const API_URL = 'https://mindicador.cl/api';
const REFRESH_INTERVAL = 5 * 60 * 1000; // 5 minutes

// Configuration for indicators we want to show and their styling
const INDICATORS_CONFIG = {
    uf: { icon: '🏘️', order: 1 },
    dolar: { icon: '💵', order: 2 },
    euro: { icon: '💶', order: 3 },
    ipc: { icon: '📈', order: 4 },
    utm: { icon: '📋', order: 5 },
    imacec: { icon: '📊', order: 6 },
    tpm: { icon: '🏦', order: 7 },
    libra_cobre: { icon: '🏗️', order: 8 },
};

document.addEventListener('DOMContentLoaded', () => {
    fetchData();
    // Auto refresh data
    setInterval(fetchData, REFRESH_INTERVAL);
});

async function fetchData() {
    const loadingEl = document.getElementById('loading');
    const errorEl = document.getElementById('error-message');
    const gridEl = document.getElementById('indicators-grid');
    const lastUpdatedEl = document.getElementById('last-updated');

    try {
        // Only show loading if grid is empty (first load)
        if (gridEl.innerHTML.trim() === '') {
            loadingEl.classList.remove('hidden');
        }
        errorEl.classList.add('hidden');

        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        renderIndicators(data);
        
        const now = new Date();
        lastUpdatedEl.textContent = `Última actualización: ${now.toLocaleTimeString('es-CL')}`;
        
    } catch (error) {
        console.error('Error fetching data:', error);
        if (gridEl.innerHTML.trim() === '') {
            errorEl.classList.remove('hidden');
        }
    } finally {
        loadingEl.classList.add('hidden');
    }
}

function renderIndicators(data) {
    const gridEl = document.getElementById('indicators-grid');
    gridEl.innerHTML = ''; // Clear current
    
    // Convert object to array, filter, and sort based on config
    const indicatorsArray = Object.keys(data)
        .filter(key => INDICATORS_CONFIG[key] !== undefined && typeof data[key] === 'object')
        .map(key => ({
            id: key,
            ...data[key],
            ...INDICATORS_CONFIG[key]
        }))
        .sort((a, b) => a.order - b.order);

    indicatorsArray.forEach((indicator, index) => {
        const card = createCard(indicator);
        // Add staggered animation delay
        card.style.animationDelay = `${index * 0.1}s`;
        gridEl.appendChild(card);
    });

    // Trigger reflow to restart animation, then add visible class
    void gridEl.offsetWidth;
    gridEl.classList.add('visible');
}

function createCard(indicator) {
    const card = document.createElement('div');
    card.className = 'card';
    
    const formattedValue = formatValue(indicator.valor, indicator.unidad_medida);
    const date = new Date(indicator.fecha);
    const formattedDate = date.toLocaleDateString('es-CL', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });

    card.innerHTML = `
        <div class="card-header">
            <h2 class="indicator-name">${indicator.nombre}</h2>
            <span class="indicator-icon">${indicator.icon}</span>
        </div>
        <div class="indicator-value">
            ${formattedValue}
        </div>
        <div class="indicator-date">
            Valor al ${formattedDate}
        </div>
    `;
    
    return card;
}

function formatValue(value, unit) {
    if (unit === 'Pesos') {
        return new Intl.NumberFormat('es-CL', { 
            style: 'currency', 
            currency: 'CLP',
            minimumFractionDigits: value % 1 === 0 ? 0 : 2
        }).format(value);
    } else if (unit === 'Porcentaje') {
        return `${value}%`;
    } else if (unit === 'Dólar') {
        return new Intl.NumberFormat('en-US', { 
            style: 'currency', 
            currency: 'USD' 
        }).format(value);
    }
    return value.toLocaleString('es-CL');
}
