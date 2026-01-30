# src/config/financial_rates.py

class MarketConfig:
    """
    Centraliza as taxas. Em produção, estes valores devem vir 
    do Banco de Dados para serem editáveis pelo App Admin.
    """
    
    # Taxas de Juros Base (Anual) + TR
    # Ajuste aqui conforme a estratégia da Brasmaster
    INTEREST_RATES = {
        'super_prime': 9.80,  # Score 900+
        'prime': 10.50,       # Score 700-899
        'standard': 11.20,    # Score 500-699
        'high_risk': 12.50    # Score < 500
    }

    # Taxas Fixas
    ADMIN_FEE = 25.00  # Taxa adm mensal (R$)
    MAX_LTV = 80       # Percentual máximo de financiamento (80%)
    
    # Seguros (Estimativa de Mercado)
    INSURANCE_DFI_RATE = 0.00005 # 0.005% do valor do imóvel