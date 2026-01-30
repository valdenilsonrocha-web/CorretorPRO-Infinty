const validator = require('validator');

/**
 * Validador de entrada de usuário
 */
class InputValidator {
  
  /**
   * Valida email
   */
  static isValidEmail(email) {
    if (!email || typeof email !== 'string') return false;
    return validator.isEmail(email, {
      allow_display_name: false,
      require_tld: true,
      allow_utf8_local_part: false
    });
  }

  /**
   * Valida CPF
   */
  static isValidCPF(cpf) {
    if (!cpf) return false;
    
    cpf = cpf.replace(/[^\d]/g, '');
    
    if (cpf.length !== 11) return false;
    if (/^(\d)\1{10}$/.test(cpf)) return false;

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
    if (digit !== parseInt(cpf.charAt(10))) return false;

    return true;
  }

  /**
   * Valida telefone brasileiro
   */
  static isValidPhone(phone) {
    if (!phone) return false;
    const cleaned = phone.replace(/[^\d]/g, '');
    return /^[1-9]{2}9?[0-9]{8}$/.test(cleaned);
  }

  /**
   * Valida senha forte
   */
  static isStrongPassword(password) {
    if (!password || typeof password !== 'string') return false;
    
    return validator.isStrongPassword(password, {
      minLength: 8,
      minLowercase: 1,
      minUppercase: 1,
      minNumbers: 1,
      minSymbols: 1
    });
  }

  /**
   * Valida URL
   */
  static isValidURL(url) {
    if (!url) return false;
    return validator.isURL(url, {
      protocols: ['http', 'https'],
      require_protocol: true
    });
  }

  /**
   * Valida CEP
   */
  static isValidCEP(cep) {
    if (!cep) return false;
    const cleaned = cep.replace(/[^\d]/g, '');
    return /^[0-9]{8}$/.test(cleaned);
  }

  /**
   * Valida se é um MongoDB ObjectId válido
   */
  static isValidObjectId(id) {
    return validator.isMongoId(String(id));
  }

  /**
   * Valida número de cartão de crédito
   */
  static isValidCreditCard(card) {
    if (!card) return false;
    const cleaned = card.replace(/[^\d]/g, '');
    return validator.isCreditCard(cleaned);
  }

  /**
   * Sanitiza string removendo tags HTML e scripts
   */
  static sanitizeString(str) {
    if (!str || typeof str !== 'string') return str;
    
    return validator.escape(
      validator.stripLow(
        validator.trim(str)
      )
    );
  }

  /**
   * Valida range numérico
   */
  static isInRange(value, min, max) {
    const num = Number(value);
    return !isNaN(num) && num >= min && num <= max;
  }

  /**
   * Valida data
   */
  static isValidDate(dateString) {
    if (!dateString) return false;
    return validator.isISO8601(dateString, { strict: true });
  }

  /**
   * Valida JSON
   */
  static isValidJSON(str) {
    if (!str) return false;
    return validator.isJSON(str);
  }

  /**
   * Valida se string contém apenas caracteres permitidos
   */
  static containsOnlyAllowedChars(str, pattern = /^[a-zA-Z0-9\s\-_\.]+$/) {
    if (!str) return false;
    return pattern.test(str);
  }

  /**
   * Valida tamanho de arquivo
   */
  static isValidFileSize(sizeInBytes, maxSizeInMB = 10) {
    const maxBytes = maxSizeInMB * 1024 * 1024;
    return sizeInBytes <= maxBytes;
  }

  /**
   * Valida tipo de arquivo
   */
  static isAllowedFileType(filename, allowedTypes = ['jpg', 'jpeg', 'png', 'pdf']) {
    if (!filename) return false;
    const ext = filename.split('.').pop().toLowerCase();
    return allowedTypes.includes(ext);
  }

  /**
   * Valida IP
   */
  static isValidIP(ip) {
    if (!ip) return false;
    return validator.isIP(ip);
  }

  /**
   * Remove caracteres especiais perigosos
   */
  static removeDangerousChars(str) {
    if (!str || typeof str !== 'string') return str;
    
    return str
      .replace(/[<>'"]/g, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+=/gi, '')
      .replace(/\$where/gi, '')
      .replace(/\$regex/gi, '');
  }
}

/**
 * Middleware de validação de registro de usuário
 */
const validateUserRegistration = (req, res, next) => {
  const { name, email, password, cpf, phone } = req.body;
  const errors = [];

  if (!name || name.length < 3) {
    errors.push('Nome deve ter pelo menos 3 caracteres');
  }

  if (!InputValidator.isValidEmail(email)) {
    errors.push('Email inválido');
  }

  if (!InputValidator.isStrongPassword(password)) {
    errors.push('Senha fraca. Use ao menos 8 caracteres, incluindo maiúsculas, minúsculas, números e símbolos');
  }

  if (cpf && !InputValidator.isValidCPF(cpf)) {
    errors.push('CPF inválido');
  }

  if (phone && !InputValidator.isValidPhone(phone)) {
    errors.push('Telefone inválido');
  }

  if (errors.length > 0) {
    return res.status(400).json({ 
      error: 'Validação falhou',
      details: errors 
    });
  }

  // Sanitiza entradas
  req.body.name = InputValidator.sanitizeString(name);
  req.body.email = validator.normalizeEmail(email);

  next();
};

/**
 * Middleware de validação de cliente
 */
const validateClientData = (req, res, next) => {
  const { name, phone, email } = req.body;
  const errors = [];

  if (!name || name.length < 3) {
    errors.push('Nome do cliente deve ter pelo menos 3 caracteres');
  }

  if (!phone) {
    errors.push('Telefone é obrigatório');
  } else if (!InputValidator.isValidPhone(phone)) {
    errors.push('Telefone inválido');
  }

  if (email && !InputValidator.isValidEmail(email)) {
    errors.push('Email inválido');
  }

  if (errors.length > 0) {
    return res.status(400).json({ 
      error: 'Validação falhou',
      details: errors 
    });
  }

  // Sanitiza
  if (req.body.name) req.body.name = InputValidator.sanitizeString(name);
  if (req.body.email) req.body.email = validator.normalizeEmail(email);

  next();
};

/**
 * Middleware de validação de propriedade
 */
const validatePropertyData = (req, res, next) => {
  const { title, price, bedrooms, address, city, state } = req.body;
  const errors = [];

  if (!title || title.length < 5) {
    errors.push('Título deve ter pelo menos 5 caracteres');
  }

  if (!price || price <= 0) {
    errors.push('Preço inválido');
  }

  if (!bedrooms || bedrooms < 0) {
    errors.push('Número de quartos inválido');
  }

  if (!address || address.length < 5) {
    errors.push('Endereço inválido');
  }

  if (!city || city.length < 2) {
    errors.push('Cidade inválida');
  }

  if (!state || state.length !== 2) {
    errors.push('Estado inválido (use sigla de 2 letras)');
  }

  if (errors.length > 0) {
    return res.status(400).json({ 
      error: 'Validação falhou',
      details: errors 
    });
  }

  // Sanitiza strings
  if (req.body.title) req.body.title = InputValidator.sanitizeString(title);
  if (req.body.address) req.body.address = InputValidator.sanitizeString(address);
  if (req.body.city) req.body.city = InputValidator.sanitizeString(city);

  next();
};

/**
 * Middleware genérico de validação de ID
 */
const validateMongoId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    
    if (!InputValidator.isValidObjectId(id)) {
      return res.status(400).json({ 
        error: `ID inválido: ${paramName}` 
      });
    }
    
    next();
  };
};

module.exports = {
  InputValidator,
  validateUserRegistration,
  validateClientData,
  validatePropertyData,
  validateMongoId
};
