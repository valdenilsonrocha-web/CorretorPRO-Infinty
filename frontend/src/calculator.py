# src/modules/financing/calculator.py

from src.config.financial_rates import MarketConfig
from src.services.credit_bureau import CreditScoreService
from src.services.currency_exchange import CurrencyService

class FinancingEngine:
    def __init__(self):
        self.config = MarketConfig()
        self.bureau = CreditScoreService()
        self.forex = CurrencyService()

    def _calculate_pmt_price(self, principal, annual_rate, months):
        """Calcula parcela fixa (PRICE)"""
        rate_monthly = (annual_rate / 100) / 12
        factor = (1 + rate_monthly) ** months
        pmt = principal * (rate_monthly * factor) / (factor - 1)
        return pmt + self.config.ADMIN_FEE

    def _calculate_pmt_sac(self, principal, annual_rate, months):
        """Calcula primeira parcela (SAC)"""
        rate_monthly = (annual_rate / 100) / 12
        amortization = principal / months
        interest = principal * rate_monthly
        return amortization + interest + self.config.ADMIN_FEE

    def get_interest_rate_by_score(self, score):
        if score >= 900: return self.config.INTEREST_RATES['super_prime']
        if score >= 700: return self.config.INTEREST_RATES['prime']
        if score >= 500: return self.config.INTEREST_RATES['standard']
        return self.config.INTEREST_RATES['high_risk']

    def generate_proposals(self, data: dict):
        """
        MÉTODO PRINCIPAL CHAMADO PELO APP
        data = {cpf, valor_imovel, entrada_valor, entrada_moeda, sinais, fgts}
        """
        # 1. Inteligência de Dados
        score = self.bureau.get_score(data['cpf'])
        taxa_anual = self.get_interest_rate_by_score(score)
        
        # 2. Consolidação Financeira
        entrada_brl = self.forex.convert_to_brl(data['entrada_valor'], data['entrada_moeda'])
        total_entrada = entrada_brl + data['sinais'] + data['fgts']
        saldo_devedor = data['valor_imovel'] - total_entrada
        
        # Validação LTV
        if saldo_devedor > (data['valor_imovel'] * (self.config.MAX_LTV / 100)):
            return {"error": "Entrada insuficiente para as regras atuais do banco."}

        # 3. Criação dos 3 Cenários
        cenarios = []

        # Cenário 1: Fluxo de Caixa (PRICE / 35 anos)
        pmt1 = self._calculate_pmt_price(saldo_devedor, taxa_anual, 420)
        cenarios.append({
            "tipo": "Fluxo de Caixa (Menor Parcela)",
            "sistema": "PRICE",
            "prazo_meses": 420,
            "primeira_parcela": round(pmt1, 2),
            "taxa_aplicada": taxa_anual
        })

        # Cenário 2: Econômico (SAC / 30 anos)
        pmt2 = self._calculate_pmt_sac(saldo_devedor, taxa_anual, 360)
        cenarios.append({
            "tipo": "Econômico (Menor Juros Total)",
            "sistema": "SAC",
            "prazo_meses": 360,
            "primeira_parcela": round(pmt2, 2),
            "taxa_aplicada": taxa_anual
        })

        # Cenário 3: Smart/Investidor (SAC / 15 anos)
        pmt3 = self._calculate_pmt_sac(saldo_devedor, taxa_anual, 180)
        cenarios.append({
            "tipo": "Acelerado (Quitacao Rápida)",
            "sistema": "SAC",
            "prazo_meses": 180,
            "primeira_parcela": round(pmt3, 2),
            "taxa_aplicada": taxa_anual
        })

        return {
            "cliente": {"cpf": data['cpf'], "score": score},
            "financeiro": {
                "imovel": data['valor_imovel'],
                "entrada_total_consolidada": total_entrada,
                "saldo_financiado": saldo_devedor
            },
            "propostas": cenarios
        }








