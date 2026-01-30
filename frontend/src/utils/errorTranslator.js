/**
 * Traduz mensagens de erro do browser para português
 * Especialmente útil para erros de rede do Fetch API
 */

export function translateError(error) {
  if (!error) return 'Erro desconhecido';
  
  const message = error.message || String(error);
  
  // Mapeamento de erros comuns do browser
  const errorMap = {
    'NetworkError when attempting to fetch resource': 'Erro de conexão de rede. Verifique sua internet.',
    'Failed to fetch': 'Falha ao conectar com o servidor. Tente novamente.',
    'network request failed': 'Falha na conexão de rede. Verifique sua internet.',
    'timeout': 'Conexão expirou. Tente novamente.',
    'CORS policy': 'Erro de segurança. Não é possível acessar este recurso.',
    'cross-origin': 'Erro de segurança na comunicação. Contate o suporte.',
    'ERR_NETWORK': 'Erro de conexão. Verifique sua internet.',
    'ERR_CONNECTION_RESET': 'Conexão perdida. Tente novamente.',
    'ERR_CONNECTION_REFUSED': 'Servidor não respondeu. Tente novamente.',
    'ERR_NAME_NOT_RESOLVED': 'Não foi possível encontrar o servidor.',
    '404': 'Recurso não encontrado.',
    '403': 'Acesso negado.',
    '500': 'Erro no servidor. Tente novamente mais tarde.',
    '503': 'Servidor indisponível. Tente novamente mais tarde.',
  };
  
  // Procura por correspondências na mensagem
  for (const [english, portuguese] of Object.entries(errorMap)) {
    if (message.toLowerCase().includes(english.toLowerCase())) {
      return portuguese;
    }
  }
  
  // Se não encontrar tradução, retorna a mensagem original (provavelmente já está em português)
  return message;
}

/**
 * Wrapper para fetch com tratamento de erros traduzido
 */
export async function fetchWithErrorHandling(url, options = {}) {
  try {
    const response = await fetch(url, options);
    
    if (!response.ok) {
      const statusMap = {
        400: 'Solicitação inválida',
        401: 'Não autenticado. Faça login novamente.',
        403: 'Acesso negado',
        404: 'Recurso não encontrado',
        500: 'Erro no servidor',
        503: 'Servidor indisponível',
      };
      
      throw new Error(statusMap[response.status] || `Erro ${response.status}`);
    }
    
    return response;
  } catch (error) {
    const translatedError = new Error(translateError(error));
    translatedError.originalError = error;
    throw translatedError;
  }
}

export default { translateError, fetchWithErrorHandling };
