import requests
from datetime import datetime, timedelta
from config import Config

class CurrencyConverter:
    """Currency conversion service with caching"""
    
    def __init__(self):
        self.cache = {}
        self.cache_expiry = {}
        self.cache_duration = timedelta(hours=24)
    
    def get_exchange_rates(self, base_currency='USD'):
        """Get exchange rates from API with 24-hour caching"""
        if base_currency in self.cache:
            if base_currency in self.cache_expiry:
                if datetime.utcnow() < self.cache_expiry[base_currency]:
                    return self.cache[base_currency]
        
        try:
            url = f"{Config.EXCHANGE_RATE_API_URL}{base_currency}"
            response = requests.get(url, timeout=5)
            response.raise_for_status()
            data = response.json()
            rates = data.get('rates', {})
            self.cache[base_currency] = rates
            self.cache_expiry[base_currency] = datetime.utcnow() + self.cache_duration
            return rates
        except requests.RequestException as e:
            if base_currency in self.cache:
                print(f"Currency API error, using cached data: {e}")
                return self.cache[base_currency]
            print(f"Currency API error, using fallback rates: {e}")
            return self._get_fallback_rates()
    
    def _get_fallback_rates(self):
        """Approximate fallback rates relative to USD — updated periodically"""
        return {
            'USD': 1.0,
            'EUR': 0.92,
            'GBP': 0.79,
            'MAD': 9.90,
            'CAD': 1.36,
            'AUD': 1.52,
            'JPY': 149.50,
            'CHF': 0.90,
            'CNY': 7.24,
            'INR': 83.10,
            'BRL': 4.97,
            'MXN': 17.15,
            'SGD': 1.34,
            'HKD': 7.82,
            'NOK': 10.55,
            'SEK': 10.42,
            'DKK': 6.89,
            'PLN': 4.02,
            'TRY': 32.50,
            'ZAR': 18.63,
            'KRW': 1325.0,
            'AED': 3.67,
            'SAR': 3.75,
            'NZD': 1.63,
            'ARS': 875.0,
            'COP': 3900.0,
            'IDR': 15700.0,
            'MYR': 4.72,
            'PHP': 56.20,
            'THB': 35.10,
        }
    
    def convert(self, amount, from_currency, to_currency):
        if from_currency == to_currency:
            return amount
        rates = self.get_exchange_rates('USD')
        if from_currency == 'USD':
            amount_in_usd = amount
        else:
            if from_currency not in rates:
                print(f"Warning: {from_currency} not in rates, returning original amount")
                return amount
            amount_in_usd = amount / rates[from_currency]
        if to_currency == 'USD':
            return amount_in_usd
        if to_currency not in rates:
            print(f"Warning: {to_currency} not in rates, returning USD amount")
            return amount_in_usd
        return amount_in_usd * rates[to_currency]
    
    def get_rate(self, from_currency, to_currency):
        if from_currency == to_currency:
            return 1.0
        return self.convert(1.0, from_currency, to_currency)


converter = CurrencyConverter()
