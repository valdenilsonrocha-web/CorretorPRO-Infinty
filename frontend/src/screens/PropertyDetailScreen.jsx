import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

// Mock de propriedades - em produção viria do localStorage ou API
const MOCK_PROPERTIES = [
  {
    id: 1,
    title: 'Apartamento Luxury Leblon',
    price: 2500000,
    bedrooms: 3,
    bathrooms: 2,
    address: 'Av. Atlântica, 500',
    city: 'Rio de Janeiro',
    status: 'Disponível',
    propertyType: 'Apartamento',
    photos: []
  }
];

const PropertyDetailScreen = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('mapa');
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showMarkers, setShowMarkers] = useState(true);

  // Memoizar a função de busca para evitar recálculos
  const loadProperty = useMemo(() => {
    return () => {
      const storedProperties = JSON.parse(localStorage.getItem('properties') || '[]');
      const allProperties = [...storedProperties, ...MOCK_PROPERTIES];
      const propertyId = Number(id);
      return allProperties.find(p => Number(p.id) === propertyId);
    };
  }, [id]);

  // useEffect otimizado - carregar apenas quando necessário
  useEffect(() => {
    const foundProperty = loadProperty();
    setProperty(foundProperty);
    setLoading(false);
  }, [loadProperty]);

  // Mostrar loading enquanto carrega
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#f8f9fa', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: '#1a4d8f' }}>
          <div style={{ fontSize: '48px', marginBottom: spacing.md }}>⏳</div>
          <p style={{ fontSize: '18px' }}>Carregando imóvel...</p>
        </div>
      </div>
    );
  }

  // Se não encontrar, mostrar mensagem de erro
  if (!property) {
    const storedProperties = JSON.parse(localStorage.getItem('properties') || '[]');
    const allProperties = [...storedProperties, ...MOCK_PROPERTIES];
    
    return (
      <div style={{ minHeight: '100vh', background: '#f8f9fa', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', background: colors.surface, padding: '40px', borderRadius, boxShadow: '0 4px 16px rgba(0,0,0,0.1)', maxWidth: '500px' }}>
          <h2 style={{ color: '#ef4444', marginBottom: spacing.md }}>⚠️ Imóvel não encontrado</h2>
          <p style={{ color: colors.textSecondary, marginBottom: '10px' }}>O imóvel ID <strong>{id}</strong> não foi encontrado.</p>
          <p style={{ color: colors.textTertiary, fontSize: '14px', marginBottom: spacing.md }}>
            Total de imóveis salvos: {allProperties.length}
          </p>
          <div style={{ 
            background: '#f8f9fa', 
            padding: '15px', 
            borderRadius, 
            marginBottom: spacing.md,
            textAlign: 'left',
            fontSize: '12px',
            color: colors.textSecondary
          }}>
            <strong>Imóveis disponíveis:</strong>
            <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
              {allProperties.slice(0, 5).map(p => (
                <li key={p.id}>ID: {p.id} - {p.title}</li>
              ))}
            </ul>
          </div>
          <button 
            onClick={() => navigate('/properties')}
            style={{
              padding: '12px 24px',
              background: '#1a4d8f',
              color: colors.surface,,
              border: 'none',
              borderRadius,
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '16px'
            }}
          >
            ← Voltar para lista de imóveis
          </button>
        </div>
      </div>
    );
  }


  // Função para ordenar estabelecimentos por importância (IA)
  // Prioriza por rating (maiores estabelecimentos têm melhores avaliações)
  const sortByImportance = (items) => {
    if (!items || !Array.isArray(items)) return [];
    return [...items].sort((a, b) => {
      // Primeiro critério: rating (maiores estabelecimentos têm rating maior)
      if (b.rating !== a.rating) {
        return b.rating - a.rating;
      }
      // Segundo critério: distância (mais próximos primeiro em caso de empate)
      const distA = parseFloat(a.distance.replace(/[^\d.]/g, ''));
      const distB = parseFloat(b.distance.replace(/[^\d.]/g, ''));
      return distA - distB;
    });
  };

  // Dados dos arredores - usar dados salvos ou fallback para mock
  const rawSurroundings = property.regionData || {
    schools: [
      { name: 'Colégio Santo Agostinho', distance: '500m', rating: 4.8 },
      { name: 'Escola Parque', distance: '1.2km', rating: 4.6 },
      { name: 'Colégio São Vicente', distance: '1.5km', rating: 4.7 },
    ],
    hospitals: [
      { name: 'Hospital Copa D\'Or', distance: '800m', rating: 4.9 },
      { name: 'Clínica São Vicente', distance: '1.1km', rating: 4.5 },
      { name: 'Hospital Quinta D\'Or', distance: '2.3km', rating: 4.7 },
    ],
    shopping: [
      { name: 'Shopping Leblon', distance: '600m', rating: 4.8 },
      { name: 'Shopping Rio Design', distance: '1.8km', rating: 4.6 },
      { name: 'Shopping Gavea', distance: '2.5km', rating: 4.5 },
    ],
    airport: {
      name: 'Aeroporto Santos Dumont',
      distance: '8.5km',
      time: '20 min de carro'
    },
    growth: {
      rate: '3.2%',
      trend: 'Crescente',
      newProjects: 5,
      description: 'Região com forte crescimento imobiliário, impulsionada por novos empreendimentos comerciais e melhorias na infraestrutura.'
    },
    appreciation: {
      current: '2.8%',
      estimate1Year: '+5.2%',
      estimate3Years: '+15.8%',
      estimate5Years: '+28.5%',
      description: 'Baseado em análise de mercado, tendências históricas e projetos de desenvolvimento urbano na região.'
    },
    security: {
      level: 'Muito Seguro',
      score: 8.5,
      policeStations: 2,
      crimeRate: 'Baixa',
      lighting: 'Excelente',
      surveillance: 'Alta',
      description: 'Região nobre com baixos índices de criminalidade, policiamento ostensivo e câmeras de segurança.'
    }
  };

  // Aplica ordenação por importância (IA prioriza maiores estabelecimentos)
import { colors, spacing, typography, shadows, borderRadius, transitions } from '../config/designSystem';
  const surroundings = {
    ...rawSurroundings,
    schools: sortByImportance(rawSurroundings.schools),
    hospitals: sortByImportance(rawSurroundings.hospitals),
    shopping: sortByImportance(rawSurroundings.shopping)
  };

  // Array de fotos ou placeholder
  const propertyPhotos = property.photos && property.photos.length > 0 
    ? property.photos 
    : ['https://via.placeholder.com/800x500?text=Sem+Fotos'];

  // Endereço completo para o mapa
  const fullAddress = `${property.address || ''}, ${property.bairro || ''}, ${property.city || ''}`.trim();
  
  // Cria URL do mapa com marcadores para os principais estabelecimentos (top 1 de cada)
  const createMapWithMarkers = () => {
    // Pega o primeiro (melhor) de cada categoria
    const topSchool = surroundings.schools[0];
    const topHospital = surroundings.hospitals[0];
    const topShopping = surroundings.shopping[0];
    
    // Monta marcadores adicionais para exibição
    const markers = [];
    
    if (topSchool) {
      markers.push({
        name: topSchool.name,
        type: 'school',
        color: 'blue',
        icon: '🎓',
        location: `${topSchool.name}, ${property.city}`
      });
    }
    
    if (topHospital) {
      markers.push({
        name: topHospital.name,
        type: 'hospital',
        color: 'green',
        icon: '🏥',
        location: `${topHospital.name}, ${property.city}`
      });
    }
    
    if (topShopping) {
      markers.push({
        name: topShopping.name,
        type: 'shopping',
        color: 'orange',
        icon: '🛍️',
        location: `${topShopping.name}, ${property.city}`
      });
    }
    
    // Cria URL do Google Static Maps API com múltiplos marcadores
    const staticMapUrl = `https://maps.googleapis.com/maps/api/staticmap?` +
      `center=${encodeURIComponent(fullAddress)}&` +
      `zoom=14&` +
      `size=800x400&` +
      `scale=2&` +
      // Marcador vermelho GRANDE para o imóvel
      `markers=size:mid|color:red|label:🏠|${encodeURIComponent(fullAddress)}&` +
      // Marcador azul pequeno para escola
      (topSchool ? `markers=size:small|color:blue|${encodeURIComponent(topSchool.name + ', ' + property.city)}&` : '') +
      // Marcador verde pequeno para hospital
      (topHospital ? `markers=size:small|color:green|${encodeURIComponent(topHospital.name + ', ' + property.city)}&` : '') +
      // Marcador laranja pequeno para shopping
      (topShopping ? `markers=size:small|color:orange|${encodeURIComponent(topShopping.name + ', ' + property.city)}&` : '') +
      `key=AIzaSyBFw0Qbyq9zTFTd-tg73_Hxs3i4nLcxqCY`;
    
    return { markers, staticMapUrl };
  };
  
  const mapData = createMapWithMarkers();
  const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(fullAddress)}&output=embed`;

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f8f9fa 0%, #e8eef3 100%)' }}>
      {/* Header Compacto */}
      <header style={{ 
        background: `linear-gradient(135deg, ${colors.primary} 0%, #1a4d8f 50%, ${colors.primary} 100%)`, 
        color: colors.surface, 
        padding: '15px 20px', 
        boxShadow: '0 2px 8px rgba(26, 77, 143, 0.2)'
      }}>
        <div style={{ maxWidth: '1600px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button 
            onClick={() => navigate('/properties')} 
            style={{ 
              background: 'rgba(255,255,255,0.2)', 
              border: 'none', 
              color: colors.surface, 
              fontSize: '14px', 
              cursor: 'pointer',
              padding: '8px 16px',
              borderRadius,
              fontWeight: '600'
            }}
          >
            ← Voltar
          </button>
          <h1 style={{ margin: 0, fontSize: '22px', fontWeight: '700' }}>
            {property.title}
          </h1>
          <div style={{ width: '80px' }}></div>
        </div>
      </header>

      <main style={{ maxWidth: '1600px', margin: '0 auto', padding: spacing.md }}>
        {/* Layout em Grid - 2 Colunas Principais */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: spacing.md }}>
          
          {/* COLUNA ESQUERDA: Galeria + Mapa */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Galeria de Fotos Compacta */}
            <div style={{ background: colors.surface, borderRadius, padding: '15px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
              <h3 style={{ margin: '0 0 10px 0', color: '#1a4d8f', fontSize: '16px', fontWeight: '700' }}>📸 Fotos</h3>
              <div style={{ 
                position: 'relative',
                width: '100%',
                height: '300px',
                borderRadius,
                overflow: 'hidden',
                background: '#f0f5ff'
              }}>
                <img 
                  src={
                    typeof propertyPhotos[currentPhotoIndex] === 'string' 
                      ? propertyPhotos[currentPhotoIndex]
                      : propertyPhotos[currentPhotoIndex]?.url || 'https://via.placeholder.com/800x400'
                  }
                  alt={`Foto ${currentPhotoIndex + 1}`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                
                {/* Navegação de Fotos */}
                {propertyPhotos.length > 1 && (
                  <>
                    <button
                      onClick={() => setCurrentPhotoIndex(prev => prev === 0 ? propertyPhotos.length - 1 : prev - 1)}
                      style={{
                        position: 'absolute',
                        left: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'rgba(0,0,0,0.6)',
                        color: colors.surface,,
                        border: 'none',
                        borderRadius: '50%',
                        width: '35px',
                        height: '35px',
                        cursor: 'pointer',
                        fontSize: '18px'
                      }}
                    >
                      ←
                    </button>
                    <button
                      onClick={() => setCurrentPhotoIndex(prev => prev === propertyPhotos.length - 1 ? 0 : prev + 1)}
                      style={{
                        position: 'absolute',
                        right: '10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'rgba(0,0,0,0.6)',
                        color: colors.surface,,
                        border: 'none',
                        borderRadius: '50%',
                        width: '35px',
                        height: '35px',
                        cursor: 'pointer',
                        fontSize: '18px'
                      }}
                    >
                      →
                    </button>
                    <div style={{
                      position: 'absolute',
                      bottom: '10px',
                      right: '10px',
                      background: 'rgba(0,0,0,0.7)',
                      color: colors.surface,,
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}>
                      {currentPhotoIndex + 1} / {propertyPhotos.length}
                    </div>
                  </>
                )}
              </div>
              
              {/* Miniaturas */}
              {propertyPhotos.length > 1 && (
                <div style={{ display: 'flex', gap: '8px', marginTop: '10px', overflowX: 'auto' }}>
                  {propertyPhotos.map((photo, idx) => (
                    <div
                      key={idx}
                      onClick={() => setCurrentPhotoIndex(idx)}
                      style={{
                        minWidth: '60px',
                        height: '50px',
                        borderRadius,
                        overflow: 'hidden',
                        cursor: 'pointer',
                        border: currentPhotoIndex === idx ? '2px solid #1a4d8f' : '2px solid transparent',
                        opacity: currentPhotoIndex === idx ? 1 : 0.6
                      }}
                    >
                      <img 
                        src={typeof photo === 'string' ? photo : photo?.url || 'https://via.placeholder.com/60x50'}
                        alt={`Mini ${idx + 1}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Mapa */}
            <div style={{ background: colors.surface, borderRadius, padding: '15px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
              <h3 style={{ margin: '0 0 10px 0', color: '#1a4d8f', fontSize: '16px', fontWeight: '700' }}>📍 Localização</h3>
              <div style={{ 
                width: '100%', 
                height: '250px', 
                borderRadius,
                overflow: 'hidden',
                border: `1px solid ${colors.border}`,
                position: 'relative'
              }}>
                {/* Botão para alternar visualização */}
                <button
                  onClick={() => setShowMarkers(!showMarkers)}
                  style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    zIndex: 1000,
                    background: 'rgba(26, 77, 143, 0.95)',
                    color: colors.surface,,
                    border: 'none',
                    padding: '8px 12px',
                    borderRadius,
                    fontSize: '11px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                    backdropFilter: 'blur(4px)'
                  }}
                >
                  {showMarkers ? (
                    '📍 Ver Mapa Simples'
                  ) : (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <img src="/IA.png" alt="IA" style={{ width: '16px', height: '16px', objectFit: 'contain', filter: 'brightness(0) invert(1)' }} />
                      Ver com Marcadores IA
                    </span>
                  )}
                </button>

                {showMarkers ? (
                  /* Mapa com marcadores IA - Usando visualização customizada */
                  <div style={{ width: '100%', height: '100%', position: 'relative', background: '#e8eef3' }}>
                    {/* Mapa de fundo */}
                    <iframe
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      src={`https://www.google.com/maps?q=${encodeURIComponent(fullAddress)}&output=embed&z=14`}
                    ></iframe>
                    
                    {/* Overlay com informações dos marcadores */}
                    <div style={{
                      position: 'absolute',
                      bottom: '10px',
                      left: '10px',
                      background: 'rgba(255, 255, 255, 0.96)',
                      padding: '12px 16px',
                      borderRadius,
                      boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
                      fontSize: '11px',
                      backdropFilter: 'blur(10px)',
                      maxWidth: '240px',
                      border: '2px solid rgba(26, 77, 143, 0.3)'
                    }}>
                      <div style={{ fontWeight: '700', marginBottom: '8px', color: '#1a4d8f', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
                        <img src="/IA.png" alt="IA" style={{ width: '16px', height: '16px', objectFit: 'contain' }} />
                        <span>Análise IA - Principais:</span>
                      </div>
                      
                      {/* Marcador do Imóvel */}
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '10px', 
                        marginTop: '8px',
                        padding: '6px 8px',
                        background: 'rgba(239, 68, 68, 0.12)',
                        borderRadius,
                        borderLeft: '4px solid #ef4444'
                      }}>
                        <span style={{ fontSize: '18px' }}>🏠</span>
                        <div>
                          <div style={{ color: '#ef4444', fontWeight: '700', fontSize: '11px' }}>
                            Seu Imóvel
                          </div>
                          <div style={{ color: colors.textSecondary, fontSize: '9px' }}>Localização principal</div>
                        </div>
                      </div>
                      
                      {mapData.markers.map((marker, idx) => (
                        <div key={idx} style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '10px', 
                          marginTop: '8px',
                          padding: '6px 8px',
                          background: marker.color === 'blue' ? 'rgba(25, 118, 210, 0.12)' : 
                                      marker.color === 'green' ? 'rgba(56, 142, 60, 0.12)' : 
                                      'rgba(245, 124, 0, 0.12)',
                          borderRadius,
                          borderLeft: `4px solid ${marker.color === 'blue' ? '#1976d2' : marker.color === 'green' ? '#388e3c' : '#f57c00'}`
                        }}>
                          <span style={{ fontSize: '16px' }}>{marker.icon}</span>
                          <div style={{ flex: 1 }}>
                            <div style={{ 
                              color: marker.color === 'blue' ? '#1976d2' : marker.color === 'green' ? '#388e3c' : '#f57c00', 
                              fontWeight: '700', 
                              fontSize: '10px',
                              lineHeight: '1.4'
                            }}>
                              {marker.name}
                            </div>
                            <div style={{ color: colors.textSecondary, fontSize: '9px' }}>
                              {marker.type === 'school' ? 'Escola mais próxima' : 
                               marker.type === 'hospital' ? 'Hospital mais próximo' : 
                               'Shopping mais próximo'}
                            </div>
                          </div>
                        </div>
                      ))}
                      
                      <div style={{ 
                        marginTop: '10px', 
                        paddingTop: '8px', 
                        borderTop: '1px solid rgba(0,0,0,0.1)',
                        fontSize: '9px',
                        color: colors.textSecondary',
                        fontStyle: 'italic',
                        textAlign: 'center'
                      }}>
                        ⭐ Selecionados por rating e proximidade
                      </div>
                    </div>

                    {/* Indicadores flutuantes para os estabelecimentos */}
                    <div style={{
                      position: 'absolute',
                      top: '60px',
                      right: '10px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px'
                    }}>
                      {mapData.markers.map((marker, idx) => (
                        <div key={idx} style={{
                          background: 'rgba(255, 255, 255, 0.95)',
                          padding: '6px 10px',
                          borderRadius: '20px',
                          fontSize: '10px',
                          fontWeight: '700',
                          color: marker.color === 'blue' ? '#1976d2' : marker.color === 'green' ? '#388e3c' : '#f57c00',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                          border: `2px solid ${marker.color === 'blue' ? '#1976d2' : marker.color === 'green' ? '#388e3c' : '#f57c00'}`,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}>
                          <span>{marker.icon}</span>
                          <span style={{ fontSize: '9px' }}>Próximo</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* Mapa simples sem marcadores */
                  <iframe
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    src={`https://www.google.com/maps?q=${encodeURIComponent(`${property.address || ''}, ${property.bairro || ''}, ${property.city || ''}`)}&output=embed`}
                  ></iframe>
                )}
              </div>
              <p style={{ margin: '10px 0 0 0', fontSize: '12px', color: colors.textSecondary }}>
                <strong>📍</strong> {property.address || 'Não informado'}{property.bairro ? `, ${property.bairro}` : ''}, {property.city || 'Não informado'}
                {property.cep && <> • CEP: {property.cep}</>}
              </p>
            </div>

          </div>

          {/* COLUNA DIREITA: Informações do Imóvel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Informações Principais */}
            <div style={{ background: colors.surface, borderRadius, padding: spacing.md, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
              <h2 style={{ margin: '0 0 15px 0', color: '#1a4d8f', fontSize: '20px', fontWeight: '700' }}>
                {property.title}
              </h2>
              
              {/* Preço */}
              <div style={{ marginBottom: '15px', padding: '15px', background: `linear-gradient(135deg, #1a4d8f 0%, ${colors.primary} 100%)`, borderRadius }}>
                <p style={{ margin: 0, color: '#fff', fontSize: '14px', opacity: 0.9 }}>Valor</p>
                <p style={{ margin: '4px 0 0 0', color: '#fff', fontSize: '32px', fontWeight: '700' }}>
                  R$ {property.price?.toLocaleString('pt-BR') || 'N/A'}
                </p>
              </div>

              {property.aceitaFinanciamento && (
                <div style={{
                  marginBottom: '15px',
                  padding: '14px',
                  background: `linear-gradient(135deg, ${colors.success} 0%, #2ecc71 100%)`,
                  borderRadius,
                  color: colors.surface,
                  boxShadow: '0 4px 12px rgba(39, 174, 96, 0.25)'
                }}>
                  <p style={{ margin: '0 0 6px 0', fontSize: '13px', fontWeight: '600', opacity: 0.9 }}>
                    💳 Este imóvel aceita financiamento
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                    <span style={{ padding: '6px 10px', background: 'rgba(255,255,255,0.15)', borderRadius, fontWeight: '700', fontSize: '12px' }}>
                      Valor referência: R$ {property.price?.toLocaleString('pt-BR') || '0'}
                    </span>
                    <button
                      onClick={() => navigate('/financing', { state: { valorImovel: property.price, propertyTitle: property.title, propertyId: property.id } })}
                      style={{
                        padding: '10px 14px',
                        background: colors.surface,
                        color: colors.success,
                        border: 'none',
                        borderRadius,
                        fontWeight: '800',
                        cursor: 'pointer',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                        fontSize: '13px'
                      }}
                    >
                      📑 Simular financiamento agora
                    </button>
                  </div>
                </div>
              )}

              {/* Características em Grid Compacto */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '15px' }}>
                <div style={{ textAlign: 'center', padding: '10px', background: '#f8f9fa', borderRadius }}>
                  <div style={{ fontSize: '24px' }}>🛏️</div>
                  <p style={{ margin: '4px 0 0 0', fontSize: '16px', fontWeight: '600', color: '#2c3e50' }}>{property.bedrooms || 0}</p>
                  <p style={{ margin: 0, fontSize: '11px', color: '#7f8c8d' }}>Quartos</p>
                </div>
                <div style={{ textAlign: 'center', padding: '10px', background: '#f8f9fa', borderRadius }}>
                  <div style={{ fontSize: '24px' }}>🚿</div>
                  <p style={{ margin: '4px 0 0 0', fontSize: '16px', fontWeight: '600', color: '#2c3e50' }}>{property.bathrooms || 0}</p>
                  <p style={{ margin: 0, fontSize: '11px', color: '#7f8c8d' }}>Banheiros</p>
                </div>
                <div style={{ textAlign: 'center', padding: '10px', background: '#f8f9fa', borderRadius }}>
                  <div style={{ fontSize: '24px' }}>🏠</div>
                  <p style={{ margin: '4px 0 0 0', fontSize: '13px', fontWeight: '600', color: '#2c3e50' }}>{property.propertyType}</p>
                  <p style={{ margin: 0, fontSize: '11px', color: '#7f8c8d' }}>Tipo</p>
                </div>
              </div>

              {/* Áreas e Cômodos */}
              {(property.suites || property.comodos || property.areaTerreno || property.areaConstruida) && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', padding: '12px', background: '#e3f2fd', borderRadius, marginBottom: '15px' }}>
                  {property.suites > 0 && (
                    <div style={{ fontSize: '12px', color: '#1976d2' }}>
                      <strong>Suítes:</strong> {property.suites}
                    </div>
                  )}
                  {property.comodos > 0 && (
                    <div style={{ fontSize: '12px', color: '#1976d2' }}>
                      <strong>Cômodos:</strong> {property.comodos}
                    </div>
                  )}
                  {property.areaTerreno > 0 && (
                    <div style={{ fontSize: '12px', color: '#1976d2' }}>
                      <strong>Área Terreno:</strong> {property.areaTerreno}m²
                    </div>
                  )}
                  {property.areaConstruida > 0 && (
                    <div style={{ fontSize: '12px', color: '#1976d2' }}>
                      <strong>Área Construída:</strong> {property.areaConstruida}m²
                    </div>
                  )}
                </div>
              )}

              {/* Status */}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ 
                  padding: '6px 14px', 
                  borderRadius: '20px', 
                  fontSize: '12px', 
                  fontWeight: '600',
                  background: property.status === 'Disponível' ? colors.success : property.status === 'Vendido' ? colors.error : colors.warning,
                  color: colors.surface
                }}>
                  {property.status}
                </span>
                <span style={{ padding: '6px 14px', background: '#e3f2fd', color: '#1976d2', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>
                  {property.propertyType}
                </span>
                {property.estadoImovel && (
                  <span style={{ padding: '6px 14px', background: '#f0f5ff', color: '#1a4d8f', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>
                    {property.estadoImovel}
                  </span>
                )}
                {property.aceitaFinanciamento && (
                  <span style={{ padding: '6px 14px', background: '#e8f5e9', color: colors.success, borderRadius: '20px', fontSize: '12px', fontWeight: '700' }}>
                    💳 Aceita financiamento
                  </span>
                )}
              </div>
            </div>

            {/* Características Detalhadas */}
            {(property.acabamento || property.pintura || property.portas || property.janelas || property.piso || property.mobiliado || property.conservacao) && (
              <div style={{ background: colors.surface, borderRadius, padding: '15px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                <h3 style={{ margin: '0 0 12px 0', color: '#1a4d8f', fontSize: '15px', fontWeight: '700' }}>🏗️ Características</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '13px' }}>
                  {property.acabamento && <div><strong>Acabamento:</strong> {property.acabamento}</div>}
                  {property.pintura && <div><strong>Pintura:</strong> {property.pintura}</div>}
                  {property.portas && <div><strong>Portas:</strong> {property.portas}</div>}
                  {property.janelas && <div><strong>Janelas:</strong> {property.janelas}</div>}
                  {property.piso && <div><strong>Piso:</strong> {property.piso}</div>}
                  {property.mobiliado && <div><strong>Mobiliado:</strong> {property.mobiliado}</div>}
                  {property.conservacao && <div><strong>Conservação:</strong> {property.conservacao}</div>}
                </div>
              </div>
            )}

            {/* Detalhes Adicionais */}
            {property.detalhesAdicionais && (
              <div style={{ background: colors.surface, borderRadius, padding: '15px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                <h3 style={{ margin: '0 0 10px 0', color: '#1a4d8f', fontSize: '15px', fontWeight: '700' }}>📝 Detalhes Adicionais</h3>
                <p style={{ margin: 0, fontSize: '13px', color: '#555', lineHeight: '1.6' }}>{property.detalhesAdicionais}</p>
              </div>
            )}

          </div>
        </div>

        {/* SEÇÃO INFERIOR: Pontos de Interesse em Grid Horizontal */}
        <div style={{ background: colors.surface, borderRadius, padding: spacing.md, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md }}>
            <h2 style={{ margin: 0, color: '#1a4d8f', fontSize: '18px', fontWeight: '700' }}>🎯 Região e Arredores</h2>
            {property.regionData && (
              <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: colors.surface,,
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '11px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 2px 8px rgba(102, 126, 234, 0.3)'
              }}>
                <span style={{ fontSize: '14px' }}>✨</span>
                <span>ANALISADO POR IA</span>
              </div>
            )}
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px' }}>
            
            {/* Escolas */}
            <div style={{ padding: '15px', background: '#e3f2fd', borderRadius, border: '1px solid #90caf9' }}>
              <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', fontWeight: '700', color: '#1976d2' }}>🎓 Escolas</h4>
              {surroundings.schools.slice(0, 3).map((school, idx) => (
                <div key={idx} style={{ marginBottom: '8px', fontSize: '12px', position: 'relative' }}>
                  {idx === 0 && school.rating >= 4.7 && (
                    <div style={{
                      position: 'absolute',
                      top: '-5px',
                      right: '-5px',
                      background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
                      color: colors.surface,
                      padding: '2px 6px',
                      borderRadius,
                      fontSize: '9px',
                      fontWeight: '700',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }}>
                      🏆 DESTAQUE
                    </div>
                  )}
                  <div style={{ fontWeight: '600', color: '#2c3e50' }}>{school.name}</div>
                  <div style={{ color: colors.textSecondary, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>📏 {school.distance}</span>
                    <span style={{ background: colors.success, color: colors.surface, padding: '2px 6px', borderRadius, fontSize: '10px' }}>⭐ {school.rating}</span>
                  </div>
                  <a
                    href={`https://www.google.com/maps/dir/${encodeURIComponent(`${property.address}, ${property.city}`)}/${encodeURIComponent(school.name + ', ' + property.city)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-block',
                      marginTop: '4px',
                      background: '#1976d2',
                      color: colors.surface,
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontSize: '10px',
                      textDecoration: 'none',
                      fontWeight: 'bold'
                    }}
                  >
                    🗺️ Rota
                  </a>
                </div>
              ))}
            </div>

            {/* Hospitais */}
            <div style={{ padding: '15px', background: '#e8f5e9', borderRadius, border: '1px solid #81c784' }}>
              <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', fontWeight: '700', color: '#388e3c' }}>🏥 Hospitais</h4>
              {surroundings.hospitals.slice(0, 3).map((hospital, idx) => (
                <div key={idx} style={{ marginBottom: '8px', fontSize: '12px', position: 'relative' }}>
                  {idx === 0 && hospital.rating >= 4.7 && (
                    <div style={{
                      position: 'absolute',
                      top: '-5px',
                      right: '-5px',
                      background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
                      color: colors.surface,,
                      padding: '2px 6px',
                      borderRadius,
                      fontSize: '9px',
                      fontWeight: '700',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }}>
                      🏆 DESTAQUE
                    </div>
                  )}
                  <div style={{ fontWeight: '600', color: '#2c3e50' }}>{hospital.name}</div>
                  <div style={{ color: colors.textSecondary, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>📏 {hospital.distance}</span>
                    <span style={{ background: colors.success, color: colors.surface, padding: '2px 6px', borderRadius, fontSize: '10px' }}>⭐ {hospital.rating}</span>
                  </div>
                  <a
                    href={`https://www.google.com/maps/dir/${encodeURIComponent(`${property.address}, ${property.city}`)}/${encodeURIComponent(hospital.name + ', ' + property.city)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-block',
                      marginTop: '4px',
                      background: '#388e3c',
                      color: colors.surface,
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontSize: '10px',
                      textDecoration: 'none',
                      fontWeight: 'bold'
                    }}
                  >
                    🗺️ Rota
                  </a>
                </div>
              ))}
            </div>

            {/* Shopping */}
            <div style={{ padding: '15px', background: '#fff3e0', borderRadius, border: '1px solid #ffb74d' }}>
              <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', fontWeight: '700', color: '#f57c00' }}>🛍️ Shopping</h4>
              {surroundings.shopping.slice(0, 3).map((shop, idx) => (
                <div key={idx} style={{ marginBottom: '8px', fontSize: '12px', position: 'relative' }}>
                  {idx === 0 && shop.rating >= 4.7 && (
                    <div style={{
                      position: 'absolute',
                      top: '-5px',
                      right: '-5px',
                      background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
                      color: colors.surface,,
                      padding: '2px 6px',
                      borderRadius,
                      fontSize: '9px',
                      fontWeight: '700',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }}>
                      🏆 DESTAQUE
                    </div>
                  )}
                  <div style={{ fontWeight: '600', color: '#2c3e50' }}>{shop.name}</div>
                  <div style={{ color: colors.textSecondary, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>📏 {shop.distance}</span>
                    <span style={{ background: colors.success, color: colors.surface, padding: '2px 6px', borderRadius, fontSize: '10px' }}>⭐ {shop.rating}</span>
                  </div>
                  <a
                    href={`https://www.google.com/maps/dir/${encodeURIComponent(`${property.address}, ${property.city}`)}/${encodeURIComponent(shop.name + ', ' + property.city)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-block',
                      marginTop: '4px',
                      background: '#f57c00',
                      color: colors.surface,
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontSize: '10px',
                      textDecoration: 'none',
                      fontWeight: 'bold'
                    }}
                  >
                    🗺️ Rota
                  </a>
                </div>
              ))}
            </div>

            {/* Outros Indicadores */}
            <div style={{ padding: '15px', background: '#f8f9fa', borderRadius, border: '1px solid #dee2e6' }}>
              <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', fontWeight: '700', color: '#495057' }}>📊 Indicadores</h4>
              
              {/* Aeroporto */}
              <div style={{ marginBottom: '10px', fontSize: '12px' }}>
                <div style={{ fontWeight: '600', color: '#2c3e50', marginBottom: '4px' }}>✈️ {surroundings.airport.name}</div>
                <div style={{ color: colors.textSecondary, fontSize: '11px' }}>📏 {surroundings.airport.distance} • ⏱️ {surroundings.airport.time}</div>
                <a
                  href={`https://www.google.com/maps/dir/${encodeURIComponent(`${property.address}, ${property.city}`)}/${encodeURIComponent(surroundings.airport.name)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-block',
                    marginTop: '4px',
                    background: '#6c757d',
                    color: colors.surface,
                    padding: '3px 8px',
                    borderRadius: '4px',
                    fontSize: '10px',
                    textDecoration: 'none',
                    fontWeight: 'bold'
                  }}
                >
                  🗺️ Rota
                </a>
              </div>

              {/* Valorização */}
              <div style={{ marginBottom: '10px', fontSize: '12px', padding: '8px', background: colors.surface, borderRadius }}>
                <div style={{ fontWeight: '600', color: '#2c3e50', marginBottom: '4px' }}>💰 Valorização</div>
                <div style={{ fontSize: '11px', color: colors.success }}>1 ano: {surroundings.appreciation.estimate1Year}</div>
                <div style={{ fontSize: '11px', color: colors.primary }}>3 anos: {surroundings.appreciation.estimate3Years}</div>
              </div>

              {/* Segurança */}
              <div style={{ fontSize: '12px', padding: '8px', background: colors.surface, borderRadius }}>
                <div style={{ fontWeight: '600', color: '#2c3e50', marginBottom: '4px' }}>🔒 Segurança</div>
                <div style={{ fontSize: '16px', fontWeight: '700', color: colors.success }}>{surroundings.security.level}</div>
                <div style={{ fontSize: '11px', color: colors.textSecondary }}>Score: {surroundings.security.score}/10</div>
              </div>

            </div>

          </div>
        </div>

      </main>
    </div>
  );
};

export default PropertyDetailScreen;
