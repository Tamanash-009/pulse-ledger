import { useEffect, useRef, useState } from "react";
import { registerSW } from "virtual:pwa-register";

export function usePwaRegistration() {
  const updaterRef = useRef(null);
  const [offlineReady, setOfflineReady] = useState(false);
  const [needRefresh, setNeedRefresh] = useState(false);

  useEffect(() => {
    updaterRef.current = registerSW({
      immediate: true,
      onOfflineReady() {
        setOfflineReady(true);
      },
      onNeedRefresh() {
        setNeedRefresh(true);
      },
    });
  }, []);

  const refreshApp = async () => {
    if (updaterRef.current) {
      await updaterRef.current(true);
    }
  };

  return {
    offlineReady,
    needRefresh,
    dismissOfflineReady: () => setOfflineReady(false),
    dismissUpdate: () => setNeedRefresh(false),
    refreshApp,
  };
}
