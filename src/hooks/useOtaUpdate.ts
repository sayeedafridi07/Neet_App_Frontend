import * as Updates from "expo-updates";
import { useEffect, useState } from "react";
import { AppState } from "react-native";

export function useOtaUpdate() {
  const { isUpdatePending } = Updates.useUpdates();
  const [dismissed, setDismissed] = useState(false);
  const [restarting, setRestarting] = useState(false);

  useEffect(() => {
    if (!Updates.isEnabled || __DEV__) return;
    const sub = AppState.addEventListener("change", async (state) => {
      if (state !== "active") return;
      try {
        const { isAvailable } = await Updates.checkForUpdateAsync();
        if (isAvailable) await Updates.fetchUpdateAsync();
      } catch {}
    });
    return () => sub.remove();
  }, []);

  const restart = async () => {
    setRestarting(true);
    try {
      await Updates.reloadAsync();
    } catch {
      setRestarting(false);
    }
  };

  return {
    visible: isUpdatePending && !dismissed,
    restarting,
    restart,
    postpone: () => setDismissed(true),
  };
}
