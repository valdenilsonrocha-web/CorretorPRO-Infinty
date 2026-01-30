# src/services/currency_exchange.py

class CurrencyService:
    def convert_to_brl(self, amount: float, currency: str) -> float:
        """
        Converte moedas estrangeiras para BRL.
        TODO: Integrar API de Cotação (ex: AwesomeAPI ou Banco Central).
        """
        currency = currency.upper()
        
        # Cotações de referência (devem ser atualizadas em tempo real)
        rates = {
            'BRL': 1.0,
            'USD': 5.80, # Dólar
            'EUR': 6.10  # Euro
        }
        
        rate = rates.get(currency, 1.0)
        converted_value = amount * rate
        
        return converted_value