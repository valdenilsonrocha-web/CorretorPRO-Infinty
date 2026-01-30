const express = require('express');
const router = express.Router();
const { generatePropertyDescription, analyzePropertyImage } = require('../controllers/aiContentController');

// Gerar descrição de imóvel com análise de imagens
router.get('/generate-description/:id', generatePropertyDescription);

// Analisar uma imagem específica em detalhes
router.post('/analyze-image', async (req, res) => {
  try {
    const { imageUrl } = req.body;
    if (!imageUrl) {
      return res.status(400).json({ msg: 'URL de imagem é obrigatória' });
    }
    
    const analysis = await analyzePropertyImage(imageUrl);
    res.json({ 
      analysis,
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;