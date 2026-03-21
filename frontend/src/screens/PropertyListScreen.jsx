import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MonoIcon from '../components/MonoIcon';

// Design system colors
const colors = {
  primary: '#003D82',
  secondary: '#1563BA',
  tertiary: '#2D7FD1',
  surface: '#FFFFFF',
  background: '#F5F5F5',
  textMain: '#1F2937',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
  border: '#E5E7EB'
};

// Spacing
const spacing = {
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px'
};

// Border radius
const borderRadius = '8px';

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
  },
  {
    id: 2,
    title: 'Casa Alto Padrão Jardins',
    price: 4800000,
    bedrooms: 4,
    bathrooms: 3,
    address: 'Rua Dr. Cardoso de Abreu, 100',
    city: 'São Paulo',
    status: 'Disponível',
    propertyType: 'Casa',
    photos: []
  },
  {
    id: 3,
    title: 'Comercial Centro SP',
    price: 1500000,
    bedrooms: 0,
    bathrooms: 2,
    address: 'Rua 25 de Março, 1000',
    city: 'São Paulo',
    status: 'Vendido',
    propertyType: 'Comercial',
    photos: []
  }
];

const PropertyListScreen = () => {
  // Carregar imóveis do localStorage ou usar MOCK como inicial
  const loadProperties = () => {
    const stored = localStorage.getItem('properties');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error('Erro ao carregar imóveis do localStorage:', e);
        return MOCK_PROPERTIES;
      }
    }
    return MOCK_PROPERTIES;
  };

  const [properties, setProperties] = useState(loadProperties());
  const [showForm, setShowForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);

  // Salvar no localStorage apenas quando properties mudar de verdade
  React.useEffect(() => {
    // Evitar salvamento no carregamento inicial
    const stored = localStorage.getItem('properties');
    const currentData = JSON.stringify(properties);
    if (stored !== currentData && properties.length > 0) {
      localStorage.setItem('properties', currentData);
    }
  }, [properties]);

  const [formData, setFormData] = useState({
    title: '',
    price: '',
    bedrooms: '',
    suites: '',
    comodos: '',
    bathrooms: '',
    areaTerreno: '',
    areaConstruida: '',
    cep: '',
    address: '',
    numero: '',
    bairro: '',
    city: '',
    propertyType: 'Apartamento',
    status: 'Disponível',
    estadoImovel: 'Novo',
    aceitaFinanciamento: false,
    photos: [],
    coverPhotoIndex: 0, // Índice da foto de capa
    // Características extraídas pela IA
    acabamento: '',
    pintura: '',
    portas: '',
    janelas: '',
    piso: '',
    mobiliado: '',
    conservacao: '',
    detalhesAdicionais: '',
    // Campos do condomínio (para apartamentos)
    condominioValor: '',
    portaria24h: false,
    // Lazer do condomínio
    academia: false,
    sauna: false,
    playground: false,
    salaoFestas: false,
    espacoPet: false,
    pistaCorreida: false,
    piscina: false,
    quadraPoliesportiva: false,
    quadraTenis: false,
    churrasqueira: false,
    jardim: false,
    brinquedoteca: false,
    espacoGourmet: false,
    cinema: false,
    coworking: false,
    bicicletario: false,
    lavanderia: false
  });
  const [analyzingPhotos, setAnalyzingPhotos] = useState(false);
  const [loadingCep, setLoadingCep] = useState(false);
  const navigate = useNavigate();

  // Inicializar localStorage com MOCK_PROPERTIES se estiver vazio
  React.useEffect(() => {
    const stored = localStorage.getItem('properties');
    if (!stored || JSON.parse(stored).length === 0) {
      localStorage.setItem('properties', JSON.stringify(MOCK_PROPERTIES));
      setProperties(MOCK_PROPERTIES);
    }
  }, []);

  const getStatusColor = (status) => {
    switch(status) {
      case 'Disponível': return '#06B6D4';
      case 'Vendido': return '#EF4444';
      case 'Alugado': return '#F97316';
      default: return '#6B7280';
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCepChange = async (e) => {
    const cep = e.target.value.replace(/\D/g, ''); // Remove caracteres não numéricos
    setFormData(prev => ({ ...prev, cep: e.target.value }));

    // Buscar endereço quando CEP tiver 8 dígitos
    if (cep.length === 8) {
      setLoadingCep(true);
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await response.json();
        
        if (!data.erro) {
          setFormData(prev => ({
            ...prev,
            address: data.logradouro || prev.address,
            bairro: data.bairro || prev.bairro,
            city: data.localidade || prev.city
          }));
        } else {
          alert('CEP não encontrado!');
        }
      } catch (error) {
        console.error('Erro ao buscar CEP:', error);
        alert('Erro ao buscar CEP. Verifique sua conexão.');
      } finally {
        setLoadingCep(false);
      }
    }
  };

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files);
    const newPhotos = files.map(file => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve({
            id: Date.now() + Math.random(),
            url: reader.result,
            name: file.name
          });
        };
        reader.readAsDataURL(file);
      });
    });

    Promise.all(newPhotos).then(photos => {
      setFormData(prev => ({
        ...prev,
        photos: [...prev.photos, ...photos]
      }));
    });
  };

  const handleRemovePhoto = (photoId) => {
    setFormData(prev => ({
      ...prev,
      photos: prev.photos.filter(p => p.id !== photoId)
    }));
  };

  const handleSetCoverPhoto = (index) => {
    setFormData(prev => ({
      ...prev,
      coverPhotoIndex: index
    }));
  };

  // Função para analisar a região com IA
  const analyzeRegionWithAI = async (address, city, bairro) => {
    // Simulando busca de dados da região (em produção, conectaria com APIs reais)
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Gerar nomes realistas baseados na cidade
    const cityName = city || 'Cidade';
    const neighborhoodName = bairro || 'Bairro';

    // Gerar dados de escolas
    const schools = [
      {
        name: `Colégio ${cityName} - Unidade ${neighborhoodName}`,
        distance: `${Math.floor(Math.random() * 800) + 200}m`,
        rating: (Math.random() * 1.5 + 3.5).toFixed(1)
      },
      {
        name: `Escola Municipal ${neighborhoodName}`,
        distance: `${(Math.random() * 1.5 + 0.5).toFixed(1)}km`,
        rating: (Math.random() * 1 + 4).toFixed(1)
      },
      {
        name: `Instituto Educacional ${cityName}`,
        distance: `${(Math.random() * 2 + 1).toFixed(1)}km`,
        rating: (Math.random() * 1.2 + 3.8).toFixed(1)
      }
    ];

    // Gerar dados de hospitais
    const hospitals = [
      {
        name: `Hospital ${cityName}`,
        distance: `${(Math.random() * 1.5 + 0.5).toFixed(1)}km`,
        rating: (Math.random() * 0.8 + 4.2).toFixed(1)
      },
      {
        name: `Clínica ${neighborhoodName}`,
        distance: `${Math.floor(Math.random() * 900) + 300}m`,
        rating: (Math.random() * 1 + 4).toFixed(1)
      },
      {
        name: `Pronto Socorro ${cityName}`,
        distance: `${(Math.random() * 2 + 1.5).toFixed(1)}km`,
        rating: (Math.random() * 0.9 + 4.1).toFixed(1)
      }
    ];

    // Gerar dados de shopping
    const shopping = [
      {
        name: `Shopping ${cityName}`,
        distance: `${(Math.random() * 2 + 0.8).toFixed(1)}km`,
        rating: (Math.random() * 0.8 + 4.2).toFixed(1)
      },
      {
        name: `${neighborhoodName} Center`,
        distance: `${Math.floor(Math.random() * 1200) + 500}m`,
        rating: (Math.random() * 1 + 4).toFixed(1)
      },
      {
        name: `Galeria ${cityName}`,
        distance: `${(Math.random() * 3 + 1).toFixed(1)}km`,
        rating: (Math.random() * 1 + 3.8).toFixed(1)
      }
    ];

    // Dados de aeroporto
    const airport = {
      name: `Aeroporto de ${cityName}`,
      distance: `${(Math.random() * 15 + 8).toFixed(1)}km`,
      time: `${Math.floor(Math.random() * 20 + 15)} min de carro`
    };

    // Dados de crescimento
    const growth = {
      rate: `${(Math.random() * 4 + 2).toFixed(1)}%`,
      trend: Math.random() > 0.3 ? 'Crescente' : 'Estável',
      newProjects: Math.floor(Math.random() * 8 + 3),
      description: `A região de ${neighborhoodName} apresenta desenvolvimento constante com novos empreendimentos comerciais e residenciais. Infraestrutura em expansão com melhorias no transporte público e serviços.`
    };

    // Dados de valorização
    const appreciation = {
      current: `${(Math.random() * 3 + 2).toFixed(1)}%`,
      estimate1Year: `+${(Math.random() * 6 + 4).toFixed(1)}%`,
      estimate3Years: `+${(Math.random() * 15 + 12).toFixed(1)}%`,
      estimate5Years: `+${(Math.random() * 25 + 20).toFixed(1)}%`,
      description: `${neighborhoodName} tem histórico de valorização consistente devido à localização privilegiada, infraestrutura completa e demanda crescente.`
    };

    // Dados de segurança
    const securityScore = Math.random() * 3 + 7;
    const security = {
      level: securityScore >= 8.5 ? 'Muito Seguro' : securityScore >= 7 ? 'Seguro' : 'Moderado',
      score: securityScore.toFixed(1),
      policeStations: Math.floor(Math.random() * 3 + 1),
      crimeRate: securityScore >= 8 ? 'Baixa' : 'Moderada',
      lighting: securityScore >= 8.5 ? 'Excelente' : securityScore >= 7 ? 'Boa' : 'Regular',
      surveillance: securityScore >= 8 ? 'Alta' : 'Média',
      description: `${neighborhoodName} possui ${securityScore >= 8 ? 'baixos índices de criminalidade' : 'índices moderados de criminalidade'} com presença policial regular e ${securityScore >= 8 ? 'excelente' : 'boa'} iluminação pública.`
    };

    return {
      schools,
      hospitals,
      shopping,
      airport,
      growth,
      appreciation,
      security
    };
  };

  const analyzePhotosWithAI = async () => {
    if (formData.photos.length === 0) {
      alert('Adicione pelo menos uma foto antes de analisar!');
      return;
    }

    setAnalyzingPhotos(true);

    try {
      // Simular análise de IA (em produção, você usaria uma API real como OpenAI GPT-4 Vision)
      // Aqui vamos criar uma análise simulada baseada nas fotos
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simula tempo de processamento

      // Análise simulada - em produção, isso viria da API de IA
      const analiseIA = {
        acabamento: 'Alto padrão',
        pintura: 'Excelente estado, pintura recente em tons neutros',
        portas: 'Portas de madeira nobre com acabamento envernizado',
        janelas: 'Janelas de vidro temperado com esquadrias de alumínio',
        piso: 'Porcelanato retificado 60x60cm em toda área',
        mobiliado: formData.photos.length > 2 ? 'Parcialmente mobiliado' : 'Não mobiliado',
        conservacao: 'Ótimo estado de conservação',
        detalhesAdicionais: `Imóvel com ${formData.photos.length} fotos analisadas. Possui acabamentos modernos, iluminação natural abundante, ambientes amplos e bem distribuídos. Revestimentos de primeira linha e instalações elétricas e hidráulicas em perfeito estado.`
      };

      setFormData(prev => ({
        ...prev,
        ...analiseIA
      }));

      alert('Análise concluída! As informações foram preenchidas automaticamente.');
    } catch (error) {
      console.error('Erro ao analisar fotos:', error);
      alert('Erro ao analisar fotos. Tente novamente.');
    } finally {
      setAnalyzingPhotos(false);
    }
  };

  const handleAddProperty = async (e) => {
    e.preventDefault();
    
    // Análise de região removida para não travar o cadastro
    // Será feita sob demanda posteriormente
    
    if (editingProperty) {
      // Modo de edição - atualizar imóvel existente
      const updatedProperty = {
        ...editingProperty,
        ...formData,
        price: parseFloat(formData.price),
        bedrooms: parseInt(formData.bedrooms),
        bathrooms: parseInt(formData.bathrooms),
        suites: parseInt(formData.suites) || 0,
        comodos: parseInt(formData.comodos) || 0,
        areaTerreno: parseFloat(formData.areaTerreno) || 0,
        areaConstruida: parseFloat(formData.areaConstruida) || 0,
        updatedAt: new Date().toISOString()
      };
      
      const updatedProperties = properties.map(p => 
        p.id === editingProperty.id ? updatedProperty : p
      );
      setProperties(updatedProperties);
      
      alert(`Imóvel "${updatedProperty.title}" atualizado com sucesso!`);
      setEditingProperty(null);
    } else {
      // Modo de criação - adicionar novo imóvel
      const newProperty = {
        id: Date.now(), // ID único baseado em timestamp
        ...formData,
        price: parseFloat(formData.price),
        bedrooms: parseInt(formData.bedrooms),
        bathrooms: parseInt(formData.bathrooms),
        suites: parseInt(formData.suites) || 0,
        comodos: parseInt(formData.comodos) || 0,
        areaTerreno: parseFloat(formData.areaTerreno) || 0,
        areaConstruida: parseFloat(formData.areaConstruida) || 0,
        createdAt: new Date().toISOString()
      };
      
      const updatedProperties = [...properties, newProperty];
      setProperties(updatedProperties);
      
      alert(`Imóvel "${newProperty.title}" cadastrado com sucesso!`);
    }
    setFormData({
      title: '',
      price: '',
      bedrooms: '',
      suites: '',
      comodos: '',
      bathrooms: '',
      areaTerreno: '',
      areaConstruida: '',
      cep: '',
      address: '',
      bairro: '',
      city: '',
      propertyType: 'Apartamento',
      status: 'Disponível',
      estadoImovel: 'Novo',
      aceitaFinanciamento: false,
      photos: [],
      coverPhotoIndex: 0,
      acabamento: '',
      pintura: '',
      portas: '',
      janelas: '',
      piso: '',
      mobiliado: '',
      conservacao: '',
      detalhesAdicionais: ''
    });
    setShowForm(false);
  };

  const handleEditProperty = (property) => {
    setEditingProperty(property);
    setFormData({
      title: property.title || '',
      price: property.price || '',
      bedrooms: property.bedrooms || '',
      suites: property.suites || '',
      comodos: property.comodos || '',
      bathrooms: property.bathrooms || '',
      areaTerreno: property.areaTerreno || '',
      areaConstruida: property.areaConstruida || '',
      cep: property.cep || '',
      address: property.address || '',
      bairro: property.bairro || '',
      city: property.city || '',
      propertyType: property.propertyType || 'Apartamento',
      status: property.status || 'Disponível',
      estadoImovel: property.estadoImovel || 'Novo',
      aceitaFinanciamento: Boolean(property.aceitaFinanciamento),
      photos: property.photos || [],
      coverPhotoIndex: property.coverPhotoIndex || 0,
      acabamento: property.acabamento || '',
      pintura: property.pintura || '',
      portas: property.portas || '',
      janelas: property.janelas || '',
      piso: property.piso || '',
      mobiliado: property.mobiliado || '',
      conservacao: property.conservacao || '',
      detalhesAdicionais: property.detalhesAdicionais || ''
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProperty = (id) => {
    setProperties(properties.filter(p => p.id !== id));
  };

  return (
    <div style={{ minHeight: '100vh', background: colors.background }}>
      {/* Header */}
      <header style={{ background: colors.primary, color: colors.surface, padding: spacing.md, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button onClick={() => navigate('/dashboard')} style={{ background: 'none', border: 'none', color: colors.surface, fontSize: '18px', cursor: 'pointer' }}>← Voltar</button>
          <h1 style={{ margin: 0, flex: 1, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <MonoIcon name="building" size={18} />
            Meus Imóveis
          </h1>
          <button onClick={() => window.location.href = '/login'} style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.2)', color: colors.surface, border: `1px solid ${colors.surface}`, borderRadius, cursor: 'pointer' }}>Sair</button>
        </div>
      </header>

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: `${spacing.lg} 20px` }}>
        {/* Botão Novo Imóvel */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <div>
            <h2 style={{ margin: 0, color: colors.textMain }}>Total de Imóveis: {properties.length}</h2>
            <p style={{ margin: '5px 0 0 0', color: colors.textSecondary, fontSize: '14px' }}>Gerencie seus imóveis e propriedades</p>
          </div>
          
          {/* Botão de Debug - Remover após testes */}
          <button
            onClick={() => {
              const stored = JSON.parse(localStorage.getItem('properties') || '[]');
              alert(`LocalStorage tem ${stored.length} imóveis:\n${stored.map(p => `ID ${p.id}: ${p.title}`).join('\n')}`);
            }}
            style={{
              padding: '10px 16px',
              background: colors.warning,
              color: colors.surface,
              border: 'none',
              borderRadius,
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '14px',
              marginRight: '10px'
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <MonoIcon name="info" size={14} />
              Debug
            </span>
          </button>
          <button
            onClick={() => {
              setEditingProperty(null);
              setFormData({
                title: '',
                price: '',
                bedrooms: '',
                suites: '',
                comodos: '',
                bathrooms: '',
                areaTerreno: '',
                areaConstruida: '',
                cep: '',
                address: '',
                bairro: '',
                city: '',
                propertyType: 'Apartamento',
                status: 'Disponível',
                estadoImovel: 'Novo',
                aceitaFinanciamento: false,
                photos: [],
                coverPhotoIndex: 0,
                acabamento: '',
                pintura: '',
                portas: '',
                janelas: '',
                piso: '',
                mobiliado: '',
                conservacao: '',
                detalhesAdicionais: ''
              });
              setShowForm(!showForm);
            }}
            style={{
              padding: '12px 24px',
              background: colors.primary,
              color: colors.surface,
              border: 'none',
              borderRadius,
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '14px'
            }}
          >
            {showForm ? 'Cancelar' : 'Novo Imóvel'}
          </button>
        </div>

        {/* Formulário de Novo Imóvel */}
        {showForm && (
          <div style={{ background: colors.surface, padding: spacing.lg, borderRadius, marginBottom: '30px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <h3 style={{ margin: '0 0 20px 0', color: colors.primary, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MonoIcon name={editingProperty ? 'info' : 'clipboard'} size={16} />
              {editingProperty ? 'Editar Imóvel' : 'Cadastrar Novo Imóvel'}
            </h3>
            <form onSubmit={handleAddProperty}>
              
              {/* PRIMEIRO CAMPO: Tipo de Imóvel */}
              <div style={{ marginBottom: spacing.md, padding: '15px', background: 'linear-gradient(135deg, #f0f5ff 0%, #e8eef3 100%)', borderRadius, border: '2px solid #1a4d8f' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontWeight: 'bold', color: '#1a4d8f', fontSize: '16px' }}>
                  <MonoIcon name="building" size={14} />
                  Tipo de Imóvel
                </label>
                <select
                  name="propertyType"
                  value={formData.propertyType}
                  onChange={handleInputChange}
                  style={{ width: '100%', padding: '12px', border: '2px solid #1a4d8f', borderRadius, fontSize: '15px', boxSizing: 'border-box', background: colors.surface, fontWeight: '600', cursor: 'pointer' }}
                >
                  <option>Apartamento</option>
                  <option>Casa</option>
                  <option>Kitnet</option>
                  <option>Prédio Comercial</option>
                  <option>Terreno</option>
                  <option>Lote</option>
                  <option>Chácara</option>
                  <option>Galpão</option>
                  <option>Sala Comercial</option>
                  <option>Cobertura</option>
                </select>
              </div>

              {/* Campos do Condomínio (apenas para Apartamento ou Cobertura) */}
              {(formData.propertyType === 'Apartamento' || formData.propertyType === 'Cobertura') && (
                <div style={{ 
                  background: 'linear-gradient(135deg, #e3f2fd 0%, #f0f5ff 100%)', 
                  padding: spacing.md, 
                  borderRadius, 
                  marginBottom: spacing.md,
                  border: '2px solid #90caf9'
                }}>
                  <h3 style={{ margin: '0 0 15px 0', color: '#1976d2', fontSize: '16px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <MonoIcon name="building" size={14} />
                    Informações do Condomínio
                  </h3>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                    <div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain }}>
                        <MonoIcon name="money" size={12} />
                        Valor do Condomínio (R$)
                      </label>
                      <input
                        type="number"
                        name="condominioValor"
                        value={formData.condominioValor}
                        onChange={handleInputChange}
                        placeholder="Ex: 450"
                        style={{ width: '100%', padding: '10px', border: '1px solid #90caf9', borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                      />
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', background: colors.surface, borderRadius }}>
                      <input
                        type="checkbox"
                        name="portaria24h"
                        checked={formData.portaria24h}
                        onChange={(e) => setFormData(prev => ({ ...prev, portaria24h: e.target.checked }))}
                        style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                      />
                      <label style={{ fontWeight: 'bold', color: colors.textMain, cursor: 'pointer' }} onClick={() => setFormData(prev => ({ ...prev, portaria24h: !prev.portaria24h }))}>
                        Portaria 24h
                      </label>
                    </div>
                  </div>

                  <h4 style={{ margin: '15px 0 10px 0', color: '#1976d2', fontSize: '14px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MonoIcon name="target" size={12} />
                    Áreas de Lazer
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                    {[{
                      name: 'piscina', label: 'Piscina'
                    }, {
                      name: 'academia', label: 'Academia'
                    }, {
                      name: 'sauna', label: 'Sauna'
                    }, {
                      name: 'playground', label: 'Playground'
                    }, {
                      name: 'salaoFestas', label: 'Salão de Festas'
                    }, {
                      name: 'espacoPet', label: 'Espaço Pet'
                    }, {
                      name: 'pistaCorreida', label: 'Pista de Corrida'
                    }, {
                      name: 'quadraPoliesportiva', label: 'Quadra Poliesportiva'
                    }, {
                      name: 'quadraTenis', label: 'Quadra de Tênis'
                    }, {
                      name: 'churrasqueira', label: 'Churrasqueira'
                    }, {
                      name: 'jardim', label: 'Jardim'
                    }, {
                      name: 'brinquedoteca', label: 'Brinquedoteca'
                    }, {
                      name: 'espacoGourmet', label: 'Espaço Gourmet'
                    }, {
                      name: 'cinema', label: 'Cinema'
                    }, {
                      name: 'coworking', label: 'Coworking'
                    }, {
                      name: 'bicicletario', label: 'Bicicletário'
                    }, {
                      name: 'lavanderia', label: 'Lavanderia'
                    }].map(item => (
                      <div key={item.name} style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '8px', 
                        padding: '8px', 
                        background: formData[item.name] ? '#e3f2fd' : colors.surface,
                        border: formData[item.name] ? '2px solid #1976d2' : `1px solid ${colors.border}`,
                        borderRadius,
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                      onClick={() => setFormData(prev => ({ ...prev, [item.name]: !prev[item.name] }))}>
                        <input
                          type="checkbox"
                          name={item.name}
                          checked={formData[item.name]}
                          onChange={(e) => setFormData(prev => ({ ...prev, [item.name]: e.target.checked }))}
                          style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                        />
                        <label style={{ fontSize: '13px', fontWeight: '600', color: colors.textMain, cursor: 'pointer' }}>
                          {item.label}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Formulário em Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
              
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain }}>Título</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Ex: Apartamento 3 quartos"
                  required
                  style={{ width: '100%', padding: '10px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain }}>Preço (R$)</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="Ex: 500000"
                  required
                  style={{ width: '100%', padding: '10px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain }}>Quartos</label>
                <input
                  type="number"
                  name="bedrooms"
                  value={formData.bedrooms}
                  onChange={handleInputChange}
                  placeholder="Ex: 3"
                  required
                  style={{ width: '100%', padding: '10px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain }}>Suítes</label>
                <input
                  type="number"
                  name="suites"
                  value={formData.suites}
                  onChange={handleInputChange}
                  placeholder="Ex: 1"
                  style={{ width: '100%', padding: '10px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain }}>Cômodos</label>
                <input
                  type="number"
                  name="comodos"
                  value={formData.comodos}
                  onChange={handleInputChange}
                  placeholder="Ex: 6"
                  style={{ width: '100%', padding: '10px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain }}>Banheiros</label>
                <input
                  type="number"
                  name="bathrooms"
                  value={formData.bathrooms}
                  onChange={handleInputChange}
                  placeholder="Ex: 2"
                  required
                  style={{ width: '100%', padding: '10px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain }}>Área do Terreno (m²)</label>
                <input
                  type="number"
                  name="areaTerreno"
                  value={formData.areaTerreno}
                  onChange={handleInputChange}
                  placeholder="Ex: 500"
                  style={{ width: '100%', padding: '10px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain }}>Área Construída (m²)</label>
                <input
                  type="number"
                  name="areaConstruida"
                  value={formData.areaConstruida}
                  onChange={handleInputChange}
                  placeholder="Ex: 250"
                  style={{ width: '100%', padding: '10px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>
              
              {/* Campo CEP com preenchimento automático */}
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain }}>
                  📮 CEP {loadingCep && <span style={{ color: colors.warning, fontSize: '12px' }}>Buscando...</span>}
                </label>
                <input
                  type="text"
                  name="cep"
                  value={formData.cep}
                  onChange={handleCepChange}
                  placeholder="Ex: 01310-100"
                  maxLength="9"
                  disabled={loadingCep}
                  style={{ 
                    width: '100%', 
                    padding: '10px', 
                    border: loadingCep ? `2px solid ${colors.warning}` : `1px solid ${colors.border}`, 
                    borderRadius, 
                    fontSize: '14px', 
                    boxSizing: 'border-box',
                    background: loadingCep ? '#fff5e6' : colors.surface
                  }}
                />
                <p style={{ fontSize: '11px', color: colors.textSecondary, margin: '4px 0 0 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <MonoIcon name="info" size={12} />
                  Digite o CEP para preencher automaticamente endereço, bairro e cidade
                </p>
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain }}>Endereço</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Ex: Rua das Flores"
                  required
                  style={{ width: '100%', padding: '10px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain }}>Número</label>
                <input
                  type="text"
                  name="numero"
                  value={formData.numero}
                  onChange={handleInputChange}
                  placeholder="Ex: 123"
                  required
                  style={{ width: '100%', padding: '10px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain }}>Bairro</label>
                <input
                  type="text"
                  name="bairro"
                  value={formData.bairro}
                  onChange={handleInputChange}
                  placeholder="Ex: Centro"
                  required
                  style={{ width: '100%', padding: '10px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain }}>Cidade</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  placeholder="Ex: São Paulo"
                  required
                  style={{ width: '100%', padding: '10px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain }}>Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  style={{ width: '100%', padding: '10px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                >
                  <option>Disponível</option>
                  <option>Vendido</option>
                  <option>Alugado</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain }}>Condição</label>
                <select
                  name="estadoImovel"
                  value={formData.estadoImovel}
                  onChange={handleInputChange}
                  style={{ width: '100%', padding: '10px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                >
                  <option value="Novo">Novo</option>
                  <option value="Usado">Usado</option>
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                  type="checkbox"
                  name="aceitaFinanciamento"
                  checked={formData.aceitaFinanciamento}
                  onChange={(e) => setFormData(prev => ({ ...prev, aceitaFinanciamento: e.target.checked }))}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label style={{ fontWeight: 'bold', color: colors.textMain, cursor: 'pointer' }} onClick={() => setFormData(prev => ({ ...prev, aceitaFinanciamento: !prev.aceitaFinanciamento }))}>
                  💳 Aceita financiamento
                </label>
              </div>

              {/* Seção de Características do Imóvel */}
              <div style={{ gridColumn: 'span 2', background: '#f9fafb', padding: spacing.md, borderRadius, marginTop: '10px' }}>
                <h3 style={{ margin: '0 0 15px 0', color: '#1a4d8f', fontSize: '16px', borderBottom: '2px solid #1a4d8f', paddingBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <img src="/imovel.png" alt="Imóvel" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
                  Características do Imóvel
                </h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain, fontSize: '13px' }}>Acabamento</label>
                    <input
                      type="text"
                      name="acabamento"
                      value={formData.acabamento}
                      onChange={handleInputChange}
                      placeholder="Ex: Alto padrão, Médio padrão"
                      style={{ width: '100%', padding: '8px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                    />
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain, fontSize: '13px' }}>Pintura</label>
                    <input
                      type="text"
                      name="pintura"
                      value={formData.pintura}
                      onChange={handleInputChange}
                      placeholder="Ex: Recente, tons neutros"
                      style={{ width: '100%', padding: '8px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                    />
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain, fontSize: '13px' }}>Portas</label>
                    <input
                      type="text"
                      name="portas"
                      value={formData.portas}
                      onChange={handleInputChange}
                      placeholder="Ex: Madeira nobre envernizada"
                      style={{ width: '100%', padding: '8px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                    />
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain, fontSize: '13px' }}>Janelas</label>
                    <input
                      type="text"
                      name="janelas"
                      value={formData.janelas}
                      onChange={handleInputChange}
                      placeholder="Ex: Vidro temperado, alumínio"
                      style={{ width: '100%', padding: '8px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                    />
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain, fontSize: '13px' }}>Piso</label>
                    <input
                      type="text"
                      name="piso"
                      value={formData.piso}
                      onChange={handleInputChange}
                      placeholder="Ex: Porcelanato 60x60cm"
                      style={{ width: '100%', padding: '8px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                    />
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain, fontSize: '13px' }}>Mobiliado</label>
                    <select
                      name="mobiliado"
                      value={formData.mobiliado}
                      onChange={handleInputChange}
                      style={{ width: '100%', padding: '8px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                    >
                      <option value="">Selecione...</option>
                      <option value="Sim - Completo">Sim - Completo</option>
                      <option value="Parcialmente mobiliado">Parcialmente mobiliado</option>
                      <option value="Não mobiliado">Não mobiliado</option>
                    </select>
                  </div>
                  
                  <div style={{ gridColumn: 'span 2' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain, fontSize: '13px' }}>Conservação</label>
                    <select
                      name="conservacao"
                      value={formData.conservacao}
                      onChange={handleInputChange}
                      style={{ width: '100%', padding: '8px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box' }}
                    >
                      <option value="">Selecione...</option>
                      <option value="Excelente - Novo">Excelente - Novo</option>
                      <option value="Ótimo estado">Ótimo estado</option>
                      <option value="Bom estado">Bom estado</option>
                      <option value="Regular - Precisa reformas">Regular - Precisa reformas</option>
                      <option value="A reformar">A reformar</option>
                    </select>
                  </div>
                  
                  <div style={{ gridColumn: 'span 2' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain, fontSize: '13px' }}>Detalhes Adicionais</label>
                    <textarea
                      name="detalhesAdicionais"
                      value={formData.detalhesAdicionais}
                      onChange={handleInputChange}
                      placeholder="Descreva outros detalhes importantes: iluminação, ventilação, instalações elétricas, hidráulicas, etc."
                      rows={3}
                      style={{ width: '100%', padding: '8px', border: `1px solid ${colors.border}`, borderRadius, fontSize: '14px', boxSizing: 'border-box', resize: 'vertical' }}
                    />
                  </div>
                </div>
              </div>
              
              {/* Campo de Fotos Ilimitadas */}
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: colors.textMain }}>📸 Fotos do Imóvel</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  style={{ 
                    width: '100%', 
                    padding: '10px', 
                    border: '2px dashed #1a4d8f', 
                    borderRadius, 
                    fontSize: '14px', 
                    boxSizing: 'border-box',
                    background: '#f0f5ff',
                    cursor: 'pointer'
                  }}
                />
                <p style={{ fontSize: '12px', color: colors.textSecondary, margin: '5px 0 0 0' }}>
                  Selecione quantas fotos quiser. Sem limite!
                </p>
                
                {/* Preview das Fotos */}
                {formData.photos.length > 0 && (
                  <div style={{ marginTop: '15px' }}>
                    <p style={{ fontWeight: 'bold', color: colors.textMain, marginBottom: '10px' }}>
                      {formData.photos.length} foto(s) adicionada(s)
                    </p>
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', 
                      gap: '10px' 
                    }}>
                      {formData.photos.map((photo, index) => (
                        <div 
                          key={photo.id}
                          style={{ 
                            position: 'relative', 
                            borderRadius, 
                            overflow: 'hidden',
                            boxShadow: formData.coverPhotoIndex === index ? `0 0 0 3px ${colors.success}` : '0 2px 8px rgba(0,0,0,0.1)',
                            border: formData.coverPhotoIndex === index ? `2px solid ${colors.success}` : 'none'
                          }}
                        >
                          <img 
                            src={photo.url} 
                            alt={photo.name}
                            style={{ 
                              width: '100%', 
                              height: '120px', 
                              objectFit: 'cover' 
                            }}
                          />
                          
                          {/* Badge de Capa */}
                          {formData.coverPhotoIndex === index && (
                            <div style={{
                              position: 'absolute',
                              top: '5px',
                              left: '5px',
                              background: colors.success,
                              color: colors.surface,
                              padding: '2px 8px',
                              borderRadius,
                              fontSize: '10px',
                              fontWeight: 'bold',
                              boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                            }}>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                <MonoIcon name="star" size={10} />
                                CAPA
                              </span>
                            </div>
                          )}
                          
                          {/* Botão Definir como Capa */}
                          <button
                            type="button"
                            onClick={() => handleSetCoverPhoto(index)}
                            title="Definir como foto de capa"
                            style={{
                              position: 'absolute',
                              bottom: '5px',
                              left: '5px',
                              background: formData.coverPhotoIndex === index ? colors.success : 'rgba(0,0,0,0.7)',
                              color: colors.surface,
                              border: 'none',
                              borderRadius: '4px',
                              padding: '4px 8px',
                              cursor: 'pointer',
                              fontSize: '10px',
                              fontWeight: 'bold',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                            }}
                          >
                            <MonoIcon name="star" size={12} />
                          </button>
                          
                          {/* Botão Remover */}
                          <button
                            type="button"
                            onClick={() => handleRemovePhoto(photo.id)}
                            style={{
                              position: 'absolute',
                              top: '5px',
                              right: '5px',
                              background: '#ef4444',
                              color: colors.surface,
                              border: 'none',
                              borderRadius: '50%',
                              width: '24px',
                              height: '24px',
                              cursor: 'pointer',
                              fontSize: '12px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Botão Analisar com IA */}
                {formData.photos.length > 0 && (
                  <button
                    type="button"
                    onClick={analyzePhotosWithAI}
                    disabled={analyzingPhotos}
                    style={{
                      marginTop: '15px',
                      width: '100%',
                      padding: '12px 20px',
                      background: analyzingPhotos ? colors.textTertiary : `linear-gradient(135deg, ${colors.warning} 0%, ${colors.warning} 100%)`,
                      color: colors.surface,
                      border: 'none',
                      borderRadius,
                      cursor: analyzingPhotos ? 'not-allowed' : 'pointer',
                      fontWeight: 'bold',
                      fontSize: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      transition: 'all 0.3s'
                    }}
                  >
                    {analyzingPhotos ? (
                      <>
                        <span style={{ animation: 'spin 1s linear infinite', display: 'inline-flex' }}>
                          <MonoIcon name="settings" size={14} />
                        </span>
                        Analisando fotos...
                      </>
                    ) : (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                        <img src="/IA.png" alt="IA" style={{ width: '18px', height: '18px', objectFit: 'contain', filter: 'brightness(0) invert(1)' }} />
                        <span>Analisar Fotos com IA</span>
                      </span>
                    )}
                  </button>
                )}
              </div>
              
              {/* Botão Salvar */}
              <button
                type="submit"
                style={{ gridColumn: 'span 2', padding: '12px 20px', background: editingProperty ? colors.success : '#1a4d8f', color: colors.surface, border: 'none', borderRadius, cursor: 'pointer', fontWeight: 'bold', fontSize: '16px' }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <MonoIcon name={editingProperty ? 'check' : 'file'} size={14} />
                  {editingProperty ? 'Atualizar Imóvel' : 'Salvar Imóvel'}
                </span>
              </button>
              </div>
            </form>
          </div>
        )}

        {/* Lista de Imóveis */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
          {properties.map(property => {
            // Obter foto de capa ou primeira foto
            const coverPhoto = property.photos && property.photos.length > 0 
              ? property.photos[property.coverPhotoIndex || 0]
              : null;
            
            return (
              <div 
                key={property.id} 
                style={{ 
                  background: colors.surface, 
                  borderRadius, 
                  overflow: 'hidden', 
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                  cursor: 'pointer',
                  transition: 'transform 0.2s, box-shadow 0.2s'
                }}
                onClick={() => {
                  navigate(`/property/${property.id}`);
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,82,204,0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.05)';
                }}
              >
                <div style={{ background: '#f0f5ff', padding: spacing.md, borderBottom: `1px solid ${colors.border}`, position: 'relative', minHeight: '80px' }}>
                  {/* Foto de Capa no canto direito superior */}
                  {coverPhoto && (
                    <div style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      width: '80px',
                      height: '80px',
                      borderRadius,
                      overflow: 'hidden',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                      border: `2px solid ${colors.surface}`
                    }}>
                      <img 
                        src={coverPhoto.url || coverPhoto}
                        alt="Capa"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover'
                        }}
                      />
                    </div>
                  )}
                  
                  <div style={{ paddingRight: coverPhoto ? '90px' : '0' }}>
                    <h3 style={{ margin: '0 0 8px 0', color: colors.primary, fontSize: '16px' }}>{property.title}</h3>
                    <p style={{ margin: 0, color: colors.textSecondary, fontSize: '12px' }}>{property.address}, {property.city}</p>
                  </div>
              </div>
              
              <div style={{ padding: spacing.md }}>
                <div style={{ marginBottom: '15px' }}>
                  <div style={{ fontSize: '18px', fontWeight: 'bold', color: colors.primary, marginBottom: '8px' }}>
                    R$ {property.price.toLocaleString('pt-BR')}
                  </div>
                  <div style={{ display: 'flex', gap: '15px', fontSize: '14px', color: colors.textSecondary }}>
                    <span>{property.bedrooms} Quartos</span>
                    <span>{property.bathrooms} Banheiros</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', marginBottom: '15px', flexWrap: 'wrap' }}>
                  <span style={{ background: getStatusColor(property.status), color: colors.surface, padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                    {property.status}
                  </span>
                  <span style={{ background: '#e3f2fd', color: colors.primary, padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                    {property.propertyType}
                  </span>
                  {property.estadoImovel && (
                    <span style={{ background: '#f0f5ff', color: '#1a4d8f', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                      {property.estadoImovel}
                    </span>
                  )}
                  {property.aceitaFinanciamento && (
                    <span style={{ background: '#e8f5e9', color: colors.success, padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                      💳 Aceita financiamento
                    </span>
                  )}
                </div>

                {property.aceitaFinanciamento && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate('/financing', {
                        state: {
                          valorImovel: property.price,
                          propertyTitle: property.title,
                          propertyId: property.id
                        }
                      });
                    }}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      background: `linear-gradient(135deg, ${colors.success} 0%, #2ecc71 100%)`,
                      border: 'none',
                      color: colors.surface,
                      borderRadius,
                      cursor: 'pointer',
                      fontWeight: '700',
                      fontSize: '13px',
                      marginBottom: '12px'
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                      <MonoIcon name="file" size={14} />
                      Simular financiamento para este imóvel
                    </span>
                  </button>
                )}

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditProperty(property);
                    }}
                    style={{ flex: 1, padding: '8px 12px', background: '#e3f2fd', border: `1px solid ${colors.primary}`, color: colors.primary, borderRadius, cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <MonoIcon name="info" size={12} />
                      Editar
                    </span>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteProperty(property.id);
                    }}
                    style={{ flex: 1, padding: '8px 12px', background: '#fee2e2', border: '1px solid #ef4444', color: '#ef4444', borderRadius, cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <MonoIcon name="error" size={12} />
                      Deletar
                    </span>
                  </button>
                </div>
              </div>
            </div>
          );
          })}
        </div>

        {properties.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px', background: colors.surface, borderRadius }}>
            <p style={{ fontSize: '18px', color: colors.textTertiary }}>Nenhum imóvel cadastrado ainda</p>
            <p style={{ color: '#bbb', fontSize: '14px' }}>Clique em "Novo Imóvel" para começar</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default PropertyListScreen;

