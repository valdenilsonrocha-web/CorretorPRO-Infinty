# src/services/credit_bureau.py

class CreditScoreService:
    def get_score(self, cpf: str) -> int:
        """
        Consulta o Score do cliente.
        TODO: Integrar API real (Serasa/Boa Vista/Datavalid).
        """
        print(f"🔄 [Bureau] Consultando CPF {cpf}...")
        
        # --- MOCK (Simulação para testes) ---
        # Lógica: Se o CPF termina em par, score bom. Impar, score médio.
        last_digit = int(cpf[-1]) if cpf[-1].isdigit() else 5
        
        if last_digit >= 8: return 950   # Super Prime
        elif last_digit >= 5: return 780 # Prime
        elif last_digit >= 3: return 550 # Standard
        else: return 420                 # High Risk