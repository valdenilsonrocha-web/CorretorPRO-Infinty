using Azure;
using Azure.AI.Vision.ImageAnalysis; // Biblioteca da Microsoft

public class AnalisadorDeFotos
{
    // Você precisará de uma chave do Azure Vision
    string endpoint = "SEU_ENDPOINT_AZURE";
    string key = "SUA_CHAVE_AZURE";

    public void AnalisarImagem(string caminhoDaFoto)
    {
        var client = new ImageAnalysisClient(new Uri(endpoint), new AzureKeyCredential(key));

        // Pede para a IA identificar OBJETOS e TAGS na foto
        var resultado = client.Analyze(
            new Uri(caminhoDaFoto),
            VisualFeatures.Tags | VisualFeatures.Objects);

        // Exemplo: Se a IA ver uma piscina, marcamos no sistema
        foreach (var tag in resultado.Tags.Values)
        {
            if (tag.Name == "swimming pool" && tag.Confidence > 0.9)
            {
                // Código para marcar o checkbox "Piscina" no seu app
                CheckPiscina.Checked = true;
            }
            
            if (tag.Name == "kitchen" && tag.Confidence > 0.9)
            {
                // Marca que é foto de cozinha
            }
        }
    }
}