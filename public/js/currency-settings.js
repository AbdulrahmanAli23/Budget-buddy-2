// Currency Settings JavaScript
class CurrencySettings {
    constructor() {
        this.currencies = [];
        this.currentCurrency = null;
        this.init();
    }

    async init() {
        await this.loadCurrencies();
        await this.loadCurrentCurrency();
        this.loadExchangeRates();
        this.setupEventListeners();
    }

    async loadCurrencies() {
        try {
            const response = await fetch('/api/currency/currencies');
            const data = await response.json();

            if (data.success) {
                this.currencies = data.data;
                this.populateCurrencySelects();
                this.populateCurrencyModal();
            }
        } catch (error) {
            console.error('Error loading currencies:', error);
            this.showMessage('Error loading currencies', 'error');
        }
    }

    async loadCurrentCurrency() {
        try {
            const response = await fetch('/api/currency/preferred-currency');
            const data = await response.json();

            if (data.success) {
                this.currentCurrency = data.data.preferredCurrency;
                this.updateCurrentCurrencyDisplay();
            }
        } catch (error) {
            console.error('Error loading current currency:', error);
        }
    }

    updateCurrentCurrencyDisplay() {
        const currency = this.currencies.find(c => c.code === this.currentCurrency);
        if (currency) {
            document.getElementById('currentSymbol').textContent = currency.symbol;
            document.getElementById('currentCurrencyName').textContent = currency.name;
            document.getElementById('currentCurrencyCode').textContent = currency.code;
        }
    }

    populateCurrencySelects() {
        const fromSelect = document.getElementById('fromCurrency');
        const toSelect = document.getElementById('toCurrency');

        // Clear existing options
        fromSelect.innerHTML = '<option value="">Select currency</option>';
        toSelect.innerHTML = '<option value="">Select currency</option>';

        // Add currency options
        this.currencies.forEach(currency => {
            const fromOption = document.createElement('option');
            fromOption.value = currency.code;
            fromOption.textContent = `${currency.code} - ${currency.name}`;
            fromSelect.appendChild(fromOption);

            const toOption = document.createElement('option');
            toOption.value = currency.code;
            toOption.textContent = `${currency.code} - ${currency.name}`;
            toSelect.appendChild(toOption);
        });

        // Set default values
        if (this.currentCurrency) {
            fromSelect.value = this.currentCurrency;
        }
    }

    populateCurrencyModal() {
        const currenciesList = document.getElementById('currenciesList');
        currenciesList.innerHTML = '';

        this.currencies.forEach(currency => {
            const currencyItem = document.createElement('div');
            currencyItem.className = 'currency-item';
            if (currency.code === this.currentCurrency) {
                currencyItem.classList.add('selected');
            }

            currencyItem.innerHTML = `
                <div class="currency-item-symbol">${currency.symbol}</div>
                <div class="currency-item-details">
                    <div class="currency-item-name">${currency.name}</div>
                    <div class="currency-item-code">${currency.code}</div>
                    <div class="currency-item-country">${currency.country || ''}</div>
                </div>
            `;

            currencyItem.addEventListener('click', () => this.selectCurrency(currency));
            currenciesList.appendChild(currencyItem);
        });
    }

    async selectCurrency(currency) {
        try {
            const response = await fetch('/api/currency/preferred-currency', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ preferredCurrency: currency.code })
            });

            const data = await response.json();

            if (data.success) {
                this.currentCurrency = currency.code;
                this.updateCurrentCurrencyDisplay();
                this.populateCurrencyModal();
                this.closeCurrencySelector();
                this.showMessage('Preferred currency updated successfully!', 'success');

                // Update from currency in converter
                document.getElementById('fromCurrency').value = currency.code;
            } else {
                this.showMessage(data.message || 'Error updating currency', 'error');
            }
        } catch (error) {
            console.error('Error updating currency:', error);
            this.showMessage('Error updating currency', 'error');
        }
    }

    async convertCurrency() {
        const amount = document.getElementById('amount').value;
        const fromCurrency = document.getElementById('fromCurrency').value;
        const toCurrency = document.getElementById('toCurrency').value;

        if (!amount || !fromCurrency || !toCurrency) {
            this.showMessage('Please fill in all fields', 'error');
            return;
        }

        try {
            const response = await fetch('/api/currency/convert', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    amount: parseFloat(amount),
                    fromCurrency,
                    toCurrency
                })
            });

            const data = await response.json();

            if (data.success) {
                this.displayConversionResult(data.data);
            } else {
                this.showMessage(data.message || 'Error converting currency', 'error');
            }
        } catch (error) {
            console.error('Error converting currency:', error);
            this.showMessage('Error converting currency', 'error');
        }
    }

    displayConversionResult(result) {
        document.getElementById('originalAmount').textContent = result.originalAmount;
        document.getElementById('originalCurrency').textContent = result.originalCurrency;
        document.getElementById('convertedAmount').textContent = result.convertedAmount.toFixed(2);
        document.getElementById('convertedCurrency').textContent = result.targetCurrency;

        const conversionResult = document.getElementById('conversionResult');
        conversionResult.style.display = 'block';
        conversionResult.scrollIntoView({ behavior: 'smooth' });
    }

    async loadExchangeRates() {
        const ratesGrid = document.getElementById('ratesGrid');
        ratesGrid.innerHTML = '<div class="loading"></div>';

        try {
            const response = await fetch('/api/currency/currencies');
            const data = await response.json();

            if (data.success) {
                this.displayExchangeRates(data.data);
            }
        } catch (error) {
            console.error('Error loading exchange rates:', error);
            ratesGrid.innerHTML = '<p>Error loading exchange rates</p>';
        }
    }

    displayExchangeRates(currencies) {
        const ratesGrid = document.getElementById('ratesGrid');
        ratesGrid.innerHTML = '';

        currencies.forEach(currency => {
            const rateCard = document.createElement('div');
            rateCard.className = 'rate-card';

            rateCard.innerHTML = `
                <div class="rate-card-header">
                    <div class="currency-flag">${currency.flag || currency.code}</div>
                    <div>
                        <div class="currency-name">${currency.name}</div>
                        <div class="currency-code">${currency.code}</div>
                    </div>
                </div>
                <div class="rate-value">${currency.exchangeRate.toFixed(4)}</div>
                <div class="rate-label">USD per ${currency.code}</div>
            `;

            ratesGrid.appendChild(rateCard);
        });
    }

    swapCurrencies() {
        const fromCurrency = document.getElementById('fromCurrency');
        const toCurrency = document.getElementById('toCurrency');

        const temp = fromCurrency.value;
        fromCurrency.value = toCurrency.value;
        toCurrency.value = temp;
    }

    openCurrencySelector() {
        document.getElementById('currencyModal').style.display = 'block';
        document.getElementById('currencySearch').focus();
    }

    closeCurrencySelector() {
        document.getElementById('currencyModal').style.display = 'none';
        document.getElementById('currencySearch').value = '';
        this.filterCurrencies('');
    }

    filterCurrencies(searchTerm) {
        const currencyItems = document.querySelectorAll('.currency-item');

        currencyItems.forEach(item => {
            const name = item.querySelector('.currency-item-name').textContent.toLowerCase();
            const code = item.querySelector('.currency-item-code').textContent.toLowerCase();
            const country = item.querySelector('.currency-item-country').textContent.toLowerCase();

            if (name.includes(searchTerm.toLowerCase()) ||
                code.includes(searchTerm.toLowerCase()) ||
                country.includes(searchTerm.toLowerCase())) {
                item.style.display = 'flex';
            } else {
                item.style.display = 'none';
            }
        });
    }

    showMessage(message, type) {
        // Remove existing messages
        const existingMessages = document.querySelectorAll('.message');
        existingMessages.forEach(msg => msg.remove());

        // Create new message
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        messageDiv.textContent = message;

        // Insert at the top of the container
        const container = document.querySelector('.currency-settings-container');
        container.insertBefore(messageDiv, container.firstChild);

        // Auto remove after 5 seconds
        setTimeout(() => {
            messageDiv.remove();
        }, 5000);
    }

    setupEventListeners() {
        // Currency search
        document.getElementById('currencySearch').addEventListener('input', (e) => {
            this.filterCurrencies(e.target.value);
        });

        // Close modal when clicking outside
        document.getElementById('currencyModal').addEventListener('click', (e) => {
            if (e.target.id === 'currencyModal') {
                this.closeCurrencySelector();
            }
        });

        // Close modal with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeCurrencySelector();
            }
        });

        // Convert on Enter key
        document.getElementById('amount').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.convertCurrency();
            }
        });
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new CurrencySettings();
});

// Global functions for onclick handlers
function openCurrencySelector() {
    window.currencySettings.openCurrencySelector();
}

function closeCurrencySelector() {
    window.currencySettings.closeCurrencySelector();
}

function convertCurrency() {
    window.currencySettings.convertCurrency();
}

function swapCurrencies() {
    window.currencySettings.swapCurrencies();
}

// Store instance globally for onclick handlers
window.currencySettings = null;
document.addEventListener('DOMContentLoaded', () => {
    window.currencySettings = new CurrencySettings();
}); 