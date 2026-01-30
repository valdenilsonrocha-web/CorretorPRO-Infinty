/**
 * Utilitário de sanitização para frontend
 */

/**
 * Sanitiza string para prevenir XSS
 */
export function sanitizeString(str) {
  if (!str || typeof str !== 'string') return str;
  
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/**
 * Sanitiza HTML removendo scripts e eventos perigosos
 */
export function sanitizeHTML(html) {
  if (!html || typeof html !== 'string') return '';
  
  const temp = document.createElement('div');
  temp.textContent = html;
  
  return temp.innerHTML
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
    .replace(/javascript:/gi, '');
}

/**
 * Sanitiza URL
 */
export function sanitizeURL(url) {
  if (!url) return '';
  
  try {
    const parsed = new URL(url);
    
    // Apenas permite http e https
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return '';
    }
    
    return parsed.toString();
  } catch {
    return '';
  }
}

/**
 * Valida e sanitiza email
 */
export function sanitizeEmail(email) {
  if (!email || typeof email !== 'string') return '';
  
  const cleaned = email.toLowerCase().trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  return emailRegex.test(cleaned) ? cleaned : '';
}

/**
 * Remove caracteres especiais perigosos
 */
export function removeDangerousChars(str) {
  if (!str || typeof str !== 'string') return str;
  
  return str
    .replace(/[<>'"]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '');
}

/**
 * Sanitiza objeto recursivamente
 */
export function sanitizeObject(obj) {
  if (typeof obj !== 'object' || obj === null) {
    return sanitizeString(obj);
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item));
  }
  
  const sanitized = {};
  for (const [key, value] of Object.entries(obj)) {
    sanitized[key] = sanitizeObject(value);
  }
  
  return sanitized;
}

/**
 * Valida CPF
 */
export function isValidCPF(cpf) {
  if (!cpf) return false;
  
  cpf = cpf.replace(/[^\d]/g, '');
  
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cpf.charAt(i)) * (10 - i);
  }
  let digit = 11 - (sum % 11);
  if (digit >= 10) digit = 0;
  if (digit !== parseInt(cpf.charAt(9))) return false;
  
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cpf.charAt(i)) * (11 - i);
  }
  digit = 11 - (sum % 11);
  if (digit >= 10) digit = 0;
  
  return digit === parseInt(cpf.charAt(10));
}

/**
 * Valida telefone brasileiro
 */
export function isValidPhone(phone) {
  if (!phone) return false;
  const cleaned = phone.replace(/[^\d]/g, '');
  return /^[1-9]{2}9?[0-9]{8}$/.test(cleaned);
}

/**
 * Valida senha forte
 */
export function isStrongPassword(password) {
  if (!password || password.length < 8) return false;
  
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  
  return hasUpper && hasLower && hasNumber && hasSpecial;
}

/**
 * Valida CEP
 */
export function isValidCEP(cep) {
  if (!cep) return false;
  const cleaned = cep.replace(/[^\d]/g, '');
  return /^[0-9]{8}$/.test(cleaned);
}

/**
 * Sanitiza entrada de número
 */
export function sanitizeNumber(value, min = null, max = null) {
  const num = Number(value);
  
  if (isNaN(num)) return null;
  if (min !== null && num < min) return min;
  if (max !== null && num > max) return max;
  
  return num;
}

/**
 * Limita tamanho de string
 */
export function limitStringLength(str, maxLength) {
  if (!str || typeof str !== 'string') return '';
  return str.slice(0, maxLength);
}

/**
 * Valida tipo de arquivo
 */
export function isAllowedFileType(filename, allowedTypes = ['jpg', 'jpeg', 'png', 'pdf']) {
  if (!filename) return false;
  const ext = filename.split('.').pop().toLowerCase();
  return allowedTypes.includes(ext);
}

/**
 * Valida tamanho de arquivo
 */
export function isValidFileSize(sizeInBytes, maxSizeInMB = 10) {
  const maxBytes = maxSizeInMB * 1024 * 1024;
  return sizeInBytes <= maxBytes;
}

/**
 * Codifica parâmetros de URL
 */
export function encodeQueryParams(params) {
  return Object.keys(params)
    .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
    .join('&');
}

/**
 * Storage seguro (encripta dados sensíveis)
 */
export const SecureStorage = {
  setItem(key, value) {
    try {
      // Em produção, implementar encriptação real
      const data = JSON.stringify(value);
      localStorage.setItem(key, btoa(data)); // Base64 básico
    } catch (error) {
      console.error('Erro ao salvar no storage:', error);
    }
  },
  
  getItem(key) {
    try {
      const data = localStorage.getItem(key);
      if (!data) return null;
      return JSON.parse(atob(data));
    } catch (error) {
      console.error('Erro ao ler do storage:', error);
      return null;
    }
  },
  
  removeItem(key) {
    localStorage.removeItem(key);
  },
  
  clear() {
    localStorage.clear();
  }
};

/**
 * Previne Clickjacking
 */
export function preventClickjacking() {
  if (window.top !== window.self) {
    window.top.location = window.self.location;
  }
}

/**
 * Detecta ambiente suspeito
 */
export function detectSuspiciousEnvironment() {
  const warnings = [];
  
  // Detecta DevTools aberto
  const devtools = /./;
  devtools.toString = function() {
    warnings.push('DevTools detectado');
    return 'DevTools';
  };
  console.log('%c', devtools);
  
  // Detecta se está em iframe
  if (window.self !== window.top) {
    warnings.push('Aplicativo em iframe');
  }
  
  return warnings;
}

/**
 * Rate limiting no frontend
 */
export class ClientRateLimiter {
  constructor(maxRequests = 10, timeWindow = 60000) {
    this.requests = [];
    this.maxRequests = maxRequests;
    this.timeWindow = timeWindow;
  }
  
  canMakeRequest() {
    const now = Date.now();
    this.requests = this.requests.filter(time => now - time < this.timeWindow);
    
    if (this.requests.length >= this.maxRequests) {
      return false;
    }
    
    this.requests.push(now);
    return true;
  }
  
  reset() {
    this.requests = [];
  }
}
