// Performance optimizations for CorretorPRO
// Este arquivo configura otimizações globais para melhor performance

// 1. Cache de API com TTL
export const apiCache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutos

export const getCached = (key) => {
  const cached = apiCache.get(key);
  if (!cached) return null;
  
  if (Date.now() - cached.timestamp > CACHE_TTL) {
    apiCache.delete(key);
    return null;
  }
  
  return cached.data;
};

export const setCache = (key, data) => {
  apiCache.set(key, {
    data,
    timestamp: Date.now()
  });
};

// 2. Debounce helper
export const debounce = (func, wait) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

// 3. Throttle helper
export const throttle = (func, limit) => {
  let inThrottle;
  return (...args) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// 4. Image lazy loading helper
export const lazyLoadImage = (imgElement) => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.classList.add('loaded');
        observer.unobserve(img);
      }
    });
  });
  
  observer.observe(imgElement);
};

// 5. LocalStorage com compressão simples
export const storage = {
  set: (key, value) => {
    try {
      const serialized = JSON.stringify(value);
      localStorage.setItem(key, serialized);
      return true;
    } catch (e) {
      console.error('Storage set error:', e);
      return false;
    }
  },
  
  get: (key, defaultValue = null) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (e) {
      console.error('Storage get error:', e);
      return defaultValue;
    }
  },
  
  remove: (key) => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (e) {
      console.error('Storage remove error:', e);
      return false;
    }
  },
  
  clear: () => {
    try {
      localStorage.clear();
      return true;
    } catch (e) {
      console.error('Storage clear error:', e);
      return false;
    }
  }
};

// 6. Batch updates helper (para múltiplas operações de estado)
export const batchUpdates = (callback) => {
  // React 18+ já faz batch automático, mas mantemos para compatibilidade
  if (typeof callback === 'function') {
    callback();
  }
};

// 7. Request deduplication
const pendingRequests = new Map();

export const dedupeRequest = async (key, requestFn) => {
  if (pendingRequests.has(key)) {
    return pendingRequests.get(key);
  }
  
  const promise = requestFn();
  pendingRequests.set(key, promise);
  
  try {
    const result = await promise;
    return result;
  } finally {
    pendingRequests.delete(key);
  }
};

// 8. Performance monitor
export const perfMonitor = {
  marks: new Map(),
  
  start: (label) => {
    perfMonitor.marks.set(label, performance.now());
  },
  
  end: (label) => {
    const start = perfMonitor.marks.get(label);
    if (start) {
      const duration = performance.now() - start;
      console.log(`[Performance] ${label}: ${duration.toFixed(2)}ms`);
      perfMonitor.marks.delete(label);
      return duration;
    }
    return null;
  }
};
