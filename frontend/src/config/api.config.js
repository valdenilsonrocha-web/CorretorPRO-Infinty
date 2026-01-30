// Arquivo de configuração da API para diferentes plataformas
import { Capacitor } from '@capacitor/core';

/**
 * Obtém a URL base da API de acordo com a plataforma
 * @returns {string} URL base da API
 */
export const getApiBaseUrl = () => {
  try {
    const platform = Capacitor.getPlatform();
    
    // URL padrão do backend (ajuste conforme necessário)
    const LOCAL_URL = 'http://localhost:5000';
    const NETWORK_URL = 'http://192.168.1.112:5000'; // Ajuste para o IP da sua rede
    const PRODUCTION_URL = import.meta.env.VITE_API_URL || 'https://sua-api-producao.com'; // URL de produção
    
    if (platform === 'web') {
      // Ambiente web (navegador)
      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        return LOCAL_URL;
      }
      // Se está em produção ou em rede, usar variável de ambiente
      if (import.meta.env.PROD && PRODUCTION_URL !== 'https://sua-api-producao.com') {
        return PRODUCTION_URL;
      }
      return NETWORK_URL;
    } else if (platform === 'android') {
      // Android
      // 10.0.2.2 é o IP do host quando usando emulador Android
      // Para dispositivo físico, use o IP da rede (NETWORK_URL)
      return 'http://10.0.2.2:5000'; // Emulador
      // return NETWORK_URL; // Dispositivo físico
    } else if (platform === 'ios') {
      // iOS
      // localhost funciona no simulador iOS
      // Para dispositivo físico, use o IP da rede (NETWORK_URL)
      return LOCAL_URL; // Simulador
      // return NETWORK_URL; // Dispositivo físico
    } else {
      // Windows ou outras plataformas
      return LOCAL_URL;
    }
  } catch (error) {
    // Fallback seguro se Capacitor não estiver inicializado
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return 'http://localhost:5000';
    }
    return 'http://192.168.1.112:5000';
  }
};

/**
 * Verifica se está rodando em um dispositivo nativo
 * @returns {boolean}
 */
export const isNativePlatform = () => {
  const platform = Capacitor.getPlatform();
  return platform === 'android' || platform === 'ios';
};

/**
 * Obtém informações sobre a plataforma atual
 * @returns {object}
 */
export const getPlatformInfo = () => {
  const platform = Capacitor.getPlatform();
  return {
    platform,
    isNative: isNativePlatform(),
    isWeb: platform === 'web',
    isAndroid: platform === 'android',
    isIOS: platform === 'ios',
  };
};

export default {
  getApiBaseUrl,
  isNativePlatform,
  getPlatformInfo,
};
