import './style.css';

// Datos dinámicos de facturas
let invoices = [];

// Base de Datos Interna (Local Storage)
const DB = {
    key: 'app_factura_db',
    seededKey: 'app_factura_seeded',
    
    load() {
        try {
            const data = localStorage.getItem(this.key);
            if (data) {
                invoices = JSON.parse(data);
            }
        } catch(e) {
            console.error("Error al cargar BD:", e);
            invoices = [];
        }
    },
    
    save() {
        localStorage.setItem(this.key, JSON.stringify(invoices));
    },
    
    addInvoice(invoice) {
        const maxId = invoices.length > 0 ? Math.max(...invoices.map(i => i.id)) : 0;
        invoice.id = maxId + 1;
        invoices.push(invoice);
        this.save();
        this.updateApp();
        console.log("✅ Factura guardada:", invoice);
    },

    deleteInvoice(id) {
        invoices = invoices.filter(inv => inv.id !== id);
        this.save();
        this.updateApp();
        console.log("🗑️ Factura eliminada:", id);
    },

    updateApp() {
        if (window.app && typeof window.app.refreshUI === 'function') {
            window.app.refreshUI();
        }
    }
};

// Cargar datos al iniciar
DB.load();
window.DB = DB;

// --- SIMULACIÓN DE IA ESCANEANDO FACTURAS ---
// Fix: Si se detecta la base de datos saturada con duplicados, la limpiamos
if (invoices.length > 20) {
    invoices = [];
    localStorage.removeItem(DB.key);
    localStorage.removeItem(DB.seededKey);
}

// Usamos una bandera persistente para nunca re-inyectar si el usuario las borra
if (!localStorage.getItem(DB.seededKey)) {
    const scannedInvoices = [
        { company: 'Mercado de Correo', date: '9 nov 2019', amount: 66.40, category: 'Compras', catClass: 'cat-compras', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>' },
        { company: 'Depósito Sofia y Más', date: '24 jun 2020', amount: 42750.00, category: 'Agua', catClass: 'cat-agua', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>' },
        { company: 'Empagua', date: '28 jun 2017', amount: 245574.70, category: 'Agua', catClass: 'cat-agua', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>' },
        { company: 'Energuate', date: '10 sep 2012', amount: 11104.00, category: 'Luz', catClass: 'cat-luz', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>' },
        { company: 'Rojo Polo Paella Inc.', date: '29 ene 2019', amount: 199.65, category: 'Compras', catClass: 'cat-compras', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>' }
    ];
    
    console.log("IA: Inyectando facturas iniciales...");
    
    // Inyectar sin invocar la recarga de UI repetidamente
    scannedInvoices.forEach((inv, index) => {
        inv.id = index + 1;
        invoices.push(inv);
    });
    DB.save();
    localStorage.setItem(DB.seededKey, 'true');
}
// --------------------------------------------

const App = {
    currentScreen: 'inicio',
    selectedInvoices: new Set(),
    isSelectAllBound: false,

    init() {
        this.bindNavigation();
        this.refreshUI();
        window.app = this;
    },

    refreshUI() {
        try {
            this.renderDashboard();
            this.renderInvoices();
            this.renderCalculator();
            this.bindCalculatorEvents();
        } catch(e) {
            console.error("Error al refrescar la interfaz:", e);
        }
    },

    navigate(targetId) {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.dataset.target === targetId) {
                item.classList.add('active');
            }
        });

        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        const targetScreen = document.getElementById(`screen-${targetId}`);
        if (targetScreen) {
            targetScreen.classList.add('active');
        }

        this.currentScreen = targetId;
        window.scrollTo(0, 0);
    },

    bindNavigation() {
        document.querySelectorAll('.nav-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const target = e.currentTarget.dataset.target;
                this.navigate(target);
            });
        });
    },

    renderDashboard() {
        const totalAmountEl = document.getElementById('dashboard-total-amount');
        const categoryListEl = document.getElementById('dashboard-category-list');
        
        if (!totalAmountEl || !categoryListEl) return;

        if (invoices.length === 0) {
            totalAmountEl.textContent = 'Q0.00';
            categoryListEl.innerHTML = `
                <div style="text-align: center; padding: 20px; color: var(--gray-400);">
                    <p style="font-family: var(--font-inter); font-size: 13px;">No hay gastos registrados este mes.</p>
                </div>
            `;
            return;
        }

        const total = invoices.reduce((sum, inv) => sum + (Number(inv.amount) || 0), 0);
        totalAmountEl.textContent = `Q${total.toFixed(2)}`;

        const catMap = {};
        invoices.forEach(inv => {
            if (!catMap[inv.category]) {
                catMap[inv.category] = { name: inv.category, amount: 0, class: inv.catClass, icon: inv.icon };
            }
            catMap[inv.category].amount += (Number(inv.amount) || 0);
        });

        const catHTML = Object.values(catMap).map(cat => `
            <div class="category-item">
                <div class="category-icon ${cat.class}">${cat.icon}</div>
                <span class="category-name">${cat.name}</span>
                <span class="category-amount">Q${cat.amount.toFixed(2)}</span>
            </div>
        `).join('');

        categoryListEl.innerHTML = catHTML;
    },

    renderInvoices() {
        const container = document.querySelector('.invoice-list');
        if (!container) return;
        
        if (invoices.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 40px 20px; color: var(--gray-400);">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width: 48px; height: 48px; margin-bottom: 12px; margin-left: auto; margin-right: auto; display: block;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                    <p style="font-family: var(--font-inter); font-size: 14px;">No tienes facturas registradas aún.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = invoices.map(inv => `
            <div class="invoice-item">
                <div class="category-icon ${inv.catClass}">
                    ${inv.icon}
                </div>
                <div class="invoice-info">
                    <div class="invoice-company">${inv.company}</div>
                    <div class="invoice-date">${inv.date}</div>
                </div>
                <div class="invoice-amount-area" style="display:flex; align-items:center; gap: 12px;">
                    <div style="text-align: right;">
                        <div class="invoice-amount">Q${Number(inv.amount).toFixed(2)}</div>
                        <div class="invoice-cat-text">${inv.category}</div>
                    </div>
                    <button class="btn-ghost" onclick="DB.deleteInvoice(${inv.id})" style="padding: 6px; color: var(--error);">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                    </button>
                </div>
            </div>
        `).join('');
    },

    renderCalculator() {
        const container = document.getElementById('calc-list');
        if (!container) return;

        if (invoices.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 40px 20px; color: var(--gray-400);">
                    <p style="font-family: var(--font-inter); font-size: 14px;">No hay facturas disponibles para sumar.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = invoices.map(inv => `
            <label class="invoice-item calc-item" id="calc-item-${inv.id}">
                <div class="checkbox-container">
                    <input type="checkbox" value="${inv.id}" class="calc-checkbox">
                    <div class="checkmark">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    </div>
                </div>
                <div class="category-icon ${inv.catClass}" style="margin-right: 12px; width: 32px; height: 32px;">
                    <div style="transform: scale(0.8)">${inv.icon}</div>
                </div>
                <div class="invoice-info" style="margin-left: 0;">
                    <div class="invoice-company">${inv.company}</div>
                    <div class="invoice-cat-text" style="margin-top:0">${inv.category}</div>
                </div>
                <div class="invoice-amount-area">
                    <div class="invoice-amount" style="color: var(--gray-900)">Q${Number(inv.amount).toFixed(2)}</div>
                </div>
            </label>
        `).join('');
    },

    bindCalculatorEvents() {
        const checkboxes = document.querySelectorAll('.calc-checkbox');
        const selectAllBtn = document.getElementById('btn-select-all');

        // Bindear evento global solo una vez para evitar memory leaks y cuelgues
        if (!this.isSelectAllBound && selectAllBtn) {
            selectAllBtn.addEventListener('click', () => {
                const currentCheckboxes = document.querySelectorAll('.calc-checkbox');
                const isAllSelected = this.selectedInvoices.size === currentCheckboxes.length && currentCheckboxes.length > 0;
                currentCheckboxes.forEach(cb => {
                    cb.checked = !isAllSelected;
                });
                this.updateTotal();
            });
            this.isSelectAllBound = true;
        }

        // Bindear eventos a los checkboxes recién creados
        checkboxes.forEach(cb => {
            cb.addEventListener('change', () => this.updateTotal());
        });
        
        // Ejecutar inmediatamente para limpiar el bottom sheet si se borraron facturas
        this.updateTotal();
    },

    updateTotal() {
        const checkboxes = document.querySelectorAll('.calc-checkbox');
        const countLabel = document.getElementById('calc-count-label');
        const amountLabel = document.getElementById('calc-total-amount');
        const calcBtn = document.getElementById('btn-calc');
        const selectAllBtn = document.getElementById('btn-select-all');
        
        let total = 0;
        let count = 0;
        this.selectedInvoices.clear();

        checkboxes.forEach(cb => {
            const itemDiv = document.getElementById(`calc-item-${cb.value}`);
            if (cb.checked) {
                const inv = invoices.find(i => i.id == cb.value);
                if (inv) total += Number(inv.amount);
                count++;
                this.selectedInvoices.add(cb.value);
                if (itemDiv) itemDiv.classList.add('selected');
            } else {
                if (itemDiv) itemDiv.classList.remove('selected');
            }
        });

        if (countLabel) countLabel.textContent = `Facturas seleccionadas: ${count}`;
        if (amountLabel) {
            amountLabel.textContent = `Q${total.toFixed(2)}`;
            amountLabel.style.color = count > 0 ? 'var(--gray-900)' : 'var(--blue-600)';
        }

        if (calcBtn && selectAllBtn) {
            if (count > 0) {
                calcBtn.disabled = false;
                calcBtn.style.backgroundColor = 'var(--blue-600)';
                selectAllBtn.textContent = 'Deseleccionar';
            } else {
                calcBtn.disabled = true;
                calcBtn.style.backgroundColor = 'var(--blue-200)';
                selectAllBtn.textContent = 'Seleccionar todo';
            }
        }
    }
};

// Start the app safely
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init());
} else {
    App.init();
}
