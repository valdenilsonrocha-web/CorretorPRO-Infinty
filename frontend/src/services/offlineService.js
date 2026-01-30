import { openDB } from 'idb';
import { getApiBaseUrl } from '../config/api.config';

const DB_NAME = 'corretorpro-offline';
const DB_VERSION = 1;
const STORES = ['queue', 'properties', 'clients'];

const getDb = async () => {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      STORES.forEach((store) => {
        if (!db.objectStoreNames.contains(store)) {
          db.createObjectStore(store, { keyPath: 'id' });
        }
      });
      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta');
      }
    }
  });
};

export const saveEntities = async (store, entities) => {
  const db = await getDb();
  const tx = db.transaction(store, 'readwrite');
  await Promise.all(entities.map((item) => tx.store.put(item)));
  await tx.done;
};

export const getEntities = async (store) => {
  const db = await getDb();
  return db.getAll(store);
};

export const queueChange = async (type, action, payload) => {
  const db = await getDb();
  const tx = db.transaction('queue', 'readwrite');
  await tx.store.put({
    id: `${Date.now()}-${Math.random()}`,
    type,
    action,
    payload,
    createdAt: new Date().toISOString(),
  });
  await tx.done;
};

const sendToApi = async (endpoint, method, body) => {
  const base = getApiBaseUrl();
  const res = await fetch(`${base}${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Sync failed: ${res.status}`);
  return res.json();
};

export const flushQueue = async () => {
  const db = await getDb();
  const tx = db.transaction(['queue'], 'readwrite');
  const items = await tx.objectStore('queue').getAll();

  for (const item of items) {
    try {
      if (item.type === 'property') {
        if (item.action === 'upsert') await sendToApi('/api/properties', 'POST', item.payload);
        if (item.action === 'delete') await sendToApi(`/api/properties/${item.payload.id}`, 'DELETE');
      }
      if (item.type === 'client') {
        if (item.action === 'upsert') await sendToApi('/api/clients', 'POST', item.payload);
        if (item.action === 'delete') await sendToApi(`/api/clients/${item.payload.id}`, 'DELETE');
      }
      await tx.objectStore('queue').delete(item.id);
    } catch (err) {
      console.warn('Falha ao sincronizar item', item, err);
    }
  }
  await tx.done;
};

export const persistProperties = async (items) => saveEntities('properties', items);
export const loadProperties = async () => getEntities('properties');

export const persistClients = async (items) => saveEntities('clients', items);
export const loadClients = async () => getEntities('clients');

export const subscribeToReconnect = (cb) => {
  window.addEventListener('online', cb);
  return () => window.removeEventListener('online', cb);
};
