const crypto = require('crypto');

// Configurações de encriptação
const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32;
const IV_LENGTH = 16;
const SALT_LENGTH = 64;
const TAG_LENGTH = 16;
const ITERATIONS = 100000;

/**
 * Gera chave de encriptação a partir de senha
 */
function deriveKey(password, salt) {
  return crypto.pbkdf2Sync(
    password,
    salt,
    ITERATIONS,
    KEY_LENGTH,
    'sha512'
  );
}

/**
 * Encripta dados sensíveis
 * @param {string} text - Texto a ser encriptado
 * @param {string} password - Senha/chave de encriptação
 * @returns {string} Texto encriptado em base64
 */
function encrypt(text, password = process.env.ENCRYPTION_KEY) {
  if (!password) {
    throw new Error('Chave de encriptação não configurada');
  }

  try {
    const salt = crypto.randomBytes(SALT_LENGTH);
    const key = deriveKey(password, salt);
    const iv = crypto.randomBytes(IV_LENGTH);
    
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const tag = cipher.getAuthTag();
    
    // Combina salt, iv, tag e dados encriptados
    const result = Buffer.concat([
      salt,
      iv,
      tag,
      Buffer.from(encrypted, 'hex')
    ]);
    
    return result.toString('base64');
  } catch (error) {
    console.error('Erro ao encriptar:', error);
    throw new Error('Falha na encriptação');
  }
}

/**
 * Decripta dados
 * @param {string} encryptedData - Dados encriptados em base64
 * @param {string} password - Senha/chave de encriptação
 * @returns {string} Texto decriptado
 */
function decrypt(encryptedData, password = process.env.ENCRYPTION_KEY) {
  if (!password) {
    throw new Error('Chave de encriptação não configurada');
  }

  try {
    const buffer = Buffer.from(encryptedData, 'base64');
    
    // Extrai componentes
    const salt = buffer.slice(0, SALT_LENGTH);
    const iv = buffer.slice(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
    const tag = buffer.slice(SALT_LENGTH + IV_LENGTH, SALT_LENGTH + IV_LENGTH + TAG_LENGTH);
    const encrypted = buffer.slice(SALT_LENGTH + IV_LENGTH + TAG_LENGTH);
    
    const key = deriveKey(password, salt);
    
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(tag);
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    console.error('Erro ao decriptar:', error);
    throw new Error('Falha na decriptação');
  }
}

/**
 * Hash de dados (one-way, não reversível)
 */
function hash(data) {
  return crypto
    .createHash('sha256')
    .update(data)
    .digest('hex');
}

/**
 * Hash com salt (para senhas)
 */
function hashWithSalt(data) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto
    .pbkdf2Sync(data, salt, ITERATIONS, 64, 'sha512')
    .toString('hex');
  
  return `${salt}:${hash}`;
}

/**
 * Verifica hash com salt
 */
function verifyHash(data, hashedData) {
  const [salt, originalHash] = hashedData.split(':');
  const hash = crypto
    .pbkdf2Sync(data, salt, ITERATIONS, 64, 'sha512')
    .toString('hex');
  
  return hash === originalHash;
}

/**
 * Gera token seguro aleatório
 */
function generateSecureToken(length = 32) {
  return crypto.randomBytes(length).toString('hex');
}

/**
 * Gera API key
 */
function generateApiKey() {
  return `cpro_${generateSecureToken(32)}`;
}

/**
 * Ofusca dados sensíveis para logs
 */
function maskSensitiveData(data, fieldsToMask = ['password', 'token', 'cpf', 'creditCard']) {
  if (typeof data !== 'object' || data === null) return data;

  const masked = Array.isArray(data) ? [...data] : { ...data };

  for (const [key, value] of Object.entries(masked)) {
    if (fieldsToMask.some(field => key.toLowerCase().includes(field.toLowerCase()))) {
      if (typeof value === 'string' && value.length > 4) {
        masked[key] = value.slice(0, 2) + '*'.repeat(value.length - 4) + value.slice(-2);
      } else {
        masked[key] = '***';
      }
    } else if (typeof value === 'object' && value !== null) {
      masked[key] = maskSensitiveData(value, fieldsToMask);
    }
  }

  return masked;
}

/**
 * Assina dados com HMAC
 */
function signData(data, secret = process.env.JWT_SECRET) {
  const hmac = crypto.createHmac('sha256', secret);
  hmac.update(JSON.stringify(data));
  return hmac.digest('hex');
}

/**
 * Verifica assinatura HMAC
 */
function verifySignature(data, signature, secret = process.env.JWT_SECRET) {
  const expectedSignature = signData(data, secret);
  return crypto.timingSafeEqual(
    Buffer.from(signature, 'hex'),
    Buffer.from(expectedSignature, 'hex')
  );
}

/**
 * Encripta arquivo
 */
function encryptFile(filePath, outputPath, password = process.env.ENCRYPTION_KEY) {
  const fs = require('fs');
  const fileContent = fs.readFileSync(filePath, 'utf8');
  const encrypted = encrypt(fileContent, password);
  fs.writeFileSync(outputPath, encrypted);
}

/**
 * Decripta arquivo
 */
function decryptFile(filePath, outputPath, password = process.env.ENCRYPTION_KEY) {
  const fs = require('fs');
  const encryptedContent = fs.readFileSync(filePath, 'utf8');
  const decrypted = decrypt(encryptedContent, password);
  fs.writeFileSync(outputPath, decrypted);
}

module.exports = {
  encrypt,
  decrypt,
  hash,
  hashWithSalt,
  verifyHash,
  generateSecureToken,
  generateApiKey,
  maskSensitiveData,
  signData,
  verifySignature,
  encryptFile,
  decryptFile
};
