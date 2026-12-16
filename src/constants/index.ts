import * as Application from "expo-application";

// e.g. "v1.0.0 (2)": version name plus native build number
export const APP_VERSION = `v${Application.nativeApplicationVersion ?? "1.0.0"}${
  Application.nativeBuildVersion ? ` (${Application.nativeBuildVersion})` : ""
}`;
