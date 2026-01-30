import { PushNotifications } from '@capacitor/push-notifications';
import { getApiBaseUrl, getPlatformInfo } from '../config/api.config';

const registerTokenBackend = async (token, platform) => {
  try {
    const base = getApiBaseUrl();
    await fetch(`${base}/api/push/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, platform }),
    });
  } catch (err) {
    console.warn('Falha ao registrar token no backend', err);
  }
};

export const initPush = async () => {
  const { platform } = getPlatformInfo();
  if (platform === 'web') {
    console.info('Push não inicializado no web');
    return;
  }

  const status = await PushNotifications.checkPermissions();
  if (status.receive !== 'granted') {
    const req = await PushNotifications.requestPermissions();
    if (req.receive !== 'granted') {
      console.warn('Permissão de push negada');
      return;
    }
  }

  await PushNotifications.register();

  PushNotifications.addListener('registration', async (token) => {
    await registerTokenBackend(token.value, platform);
  });

  PushNotifications.addListener('registrationError', (error) => {
    console.error('Erro no registro de push', error);
  });
};
