import { currentApp } from "@/config/currentApp";
import notifee from "@notifee/react-native";
import { getApp } from "@react-native-firebase/app";
import {
  AuthorizationStatus,
  getMessaging,
  getToken,
  isDeviceRegisteredForRemoteMessages,
  registerDeviceForRemoteMessages,
  requestPermission as requestMessagingPermission,
  subscribeToTopic,
} from "@react-native-firebase/messaging";
import { useEffect } from "react";

import { syncFcmToken } from "@/api/notifications.api";

const messagingInstance = getMessaging(getApp());

export const useNotificationPermission = () => {
  useEffect(() => {
    const requestPermission = async () => {
      const authStatus = await requestMessagingPermission(messagingInstance);
      const settings = await notifee.requestPermission();

      const enabled =
        authStatus === AuthorizationStatus.AUTHORIZED ||
        authStatus === AuthorizationStatus.PROVISIONAL ||
        settings.authorizationStatus >= 1;

      if (!enabled) return;

      if (!isDeviceRegisteredForRemoteMessages(messagingInstance)) {
        await registerDeviceForRemoteMessages(messagingInstance);
      }

      await subscribeToTopic(messagingInstance, currentApp.slug);

      const token = await getToken(messagingInstance);
      console.log("FCM Token:", token);
      await syncFcmToken(token);
    };

    requestPermission().catch((error) =>
      console.log("Notification permission setup failed:", error),
    );
  }, []);
};

export default useNotificationPermission;
