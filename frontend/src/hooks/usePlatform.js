// Hook personalizado para detecção de plataforma
import { useState, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';

export const usePlatform = () => {
  const [platform, setPlatform] = useState({
    name: 'web',
    isNative: false,
    isWeb: true,
    isAndroid: false,
    isIOS: false,
    isWindows: false,
  });

  useEffect(() => {
    const platformName = Capacitor.getPlatform();
    
    setPlatform({
      name: platformName,
      isNative: platformName !== 'web',
      isWeb: platformName === 'web',
      isAndroid: platformName === 'android',
      isIOS: platformName === 'ios',
      isWindows: platformName === 'web' && navigator.platform.includes('Win'),
    });
  }, []);

  return platform;
};

// Hook para obter informações do dispositivo
export const useDeviceInfo = () => {
  const [deviceInfo, setDeviceInfo] = useState({
    screenWidth: window.innerWidth,
    screenHeight: window.innerHeight,
    isMobile: window.innerWidth < 768,
    isTablet: window.innerWidth >= 768 && window.innerWidth < 1024,
    isDesktop: window.innerWidth >= 1024,
  });

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setDeviceInfo({
        screenWidth: width,
        screenHeight: window.innerHeight,
        isMobile: width < 768,
        isTablet: width >= 768 && width < 1024,
        isDesktop: width >= 1024,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return deviceInfo;
};

export default { usePlatform, useDeviceInfo };
