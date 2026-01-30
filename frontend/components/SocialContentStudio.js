import React, { useState } from 'react';

const SocialContentStudio = ({ property }) => {
  const [activeTab, setActiveTab] = useState('instagram');

  // Dados simulados que viriam da API da IA
  const content = {
    instagram: {
      caption: 'Descubra este magnífico imóvel com vistas impressionantes! 🏠✨',
      hashtags: '#imoveisdeluxo #arquitetura #realestate #corretorpro'
    },
    stories: {
      poll: 'O que você prefere neste imóvel?\nA) A vista panorâmica 🏙️\nB) A área gourmet 🍖'
    }
  };

  return (
    <div style={{ background: '#f9f9f9', padding: '20px', borderRadius: '10px' }}>
      <h3>🚀 Estúdio de Conteúdo Social</h3>
      <div style={{ marginBottom: '15px' }}>
        <button onClick={() => setActiveTab('instagram')} style={{ marginRight: '10px' }}>
          Instagram Feed
        </button>
        <button onClick={() => setActiveTab('stories')}>
          Stories
        </button>
      </div>
      <div style={{ background: 'white', padding: '15px', border: '1px solid #eee' }}>
        {activeTab === 'instagram' && (
          <>
            <p><strong>Legenda Sugerida:</strong></p>
            <textarea style={{ width: '100%', height: '100px' }} defaultValue={content.instagram.caption} />
            <p><strong>Hashtags:</strong></p>
            <p style={{ color: '#0052cc' }}>{content.instagram.hashtags}</p>
          </>
        )}
        {activeTab === 'stories' && (
          <>
            <p><strong>Ideia de Enquete:</strong></p>
            <pre>{content.stories.poll}</pre>
          </>
        )}
      </div>
    </div>
  );
};

export default SocialContentStudio;