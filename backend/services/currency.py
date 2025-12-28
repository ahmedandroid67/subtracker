import requests
from datetime import datetime, timedelta
from config import Config

class CurrencyConverter:
    """Currency conversion service with caching"""
    
    def __init__(self):
        self.cache = {}
        self.cache_expiry = {}
        self.cache_duration = timedelta(hours=24)  # Cache for 24 hours
    
    def get_exchange_rates(self, base_currency='USD'):
        """Get exchange rates from API with caching"""
        # Check if we have a valid cached version
        if base_currency in self.cache:
            if base_currency in self.cache_expiry:
                if datetime.utcnow() < self.cache_expiry[base_currency]:
                    return self.cache[base_currency]
        
        try:
            # Fetch from API
            url = f"{Config.EXCHANGE_RATE_API_URL}{base_currency}"
            response = requests.get(url, timeout=5)
            response.raise_for_status()
            
            data = response.json()
            rates = data.get('rates', {})
            
            # Cache the results
            self.cache[base_currency] = rates
            self.cache_expiry[base_currency] = datetime.utcnow() + self.cache_duration
            
            return rates
            
        except requests.RequestException as e:
            # If API fails and we have cached data, use it even if expired
            if base_currency in self.cache:
                print(f"Currency API error, using cached data: {e}")
                return self.cache[base_currency]
            
            # If no cached data, return a basic fallback
            print(f"Currency API error, using fallback rates: {e}")
            return self._get_fallback_rates()
    
    def _get_fallback_rates(self):
        """Fallback exchange rates if API fails"""
        return {
            'USD': 1.0,
            'EUR': 0.92,
            'GBP': 0.79,
            'MAD': 9.90,
            'CAD': 1.36,
            'AUD': 1.52
        }
    
    def convert(self, amount, from_currency, to_currency):
        """Convert amount from one currency to another"""
        if from_currency == to_currency:
            return amount
        
        # Get rates with base currency USD
        rates = self.get_exchange_rates('USD')
        
        # Convert from source currency to USD first
        if from_currency == 'USD':
            amount_in_usd = amount
        else:
            if from_currency not in rates:
                print(f"Warning: {from_currency} not found in rates, using 1.0")
                return amount
            amount_in_usd = amount / rates[from_currency]
        
        # Convert from USD to target currency
        if to_currency == 'USD':
            return amount_in_usd
        else:
            if to_currency not in rates:
                print(f"Warning: {to_currency} not found in rates, using 1.0")
                return amount
            return amount_in_usd * rates[to_currency]
    
    def get_rate(self, from_currency, to_currency):
        """Get exchange rate between two currencies"""
        if from_currency == to_currency:
            return 1.0
        
        return self.convert(1.0, from_currency, to_currency)


# Global converter instance
converter = CurrencyConverter()
