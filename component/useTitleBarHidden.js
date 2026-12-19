import { useCallback, useState } from "react";

// Whether the app's title bar is hidden. Kept on this device only (not in the app's saved settings, which
// may sync). Site storage can be blocked: then it still works until the page is closed.
export function useTitleBarHidden(storageKey) {
  const [hidden, setHiddenState] = useState(() => {
    try {
      return localStorage.getItem(storageKey) === "1";
    } catch {
      return false;
    }
  });
  const setHidden = useCallback((value) => {
    setHiddenState(value);
    try {
      if (value) localStorage.setItem(storageKey, "1");
      else localStorage.removeItem(storageKey);
    } catch {
      // not saved
    }
  }, [storageKey]);
  return [hidden, setHidden];
}
