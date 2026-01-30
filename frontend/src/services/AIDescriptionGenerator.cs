using OpenAI_API; // Você precisará da biblioteca da OpenAI

public class GeradorDeTexto
{
    // Você vai precisar de uma chave da OpenAI (API Key)
    private string apiKey = "SUA_CHAVE_AQUI"; 

    public async Task<string> CriarDescricaoVendedora(string tipoImovel, string bairro, int quartos, string diferenciais)
    {
        var api = new OpenAIAPI(apiKey);

        // Aqui está o "segredo": O Prompt que enviamos para a IA
        string pedido = $"Aja como um corretor de elite. Crie uma descrição curta, atraente e vendedora para Instagram e Portais " +
                        $"de um imóvel tipo {tipoImovel}, localizado no bairro {bairro}. " +
                        $"Detalhes: {quartos} quartos. Diferenciais: {diferenciais}. " +
                        $"Use emojis e foque na exclusividade.";

        var resultado = await api.Completions.CreateCompletionAsync(pedido, temperature: 0.7);
        
        return resultado.Completions[0].Text.Trim();
    }
}