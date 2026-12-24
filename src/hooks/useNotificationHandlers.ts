import { currentApp } from "@/config/currentApp";
import notifee, {
  AndroidImportance,
  AndroidStyle,
  EventType,
} from "@notifee/react-native";
import { getApp } from "@react-native-firebase/app";
import {
  getInitialNotification,
  getMessaging,
  onMessage,
  onNotificationOpenedApp,
} from "@react-native-firebase/messaging";
import { type Href, useRouter } from "expo-router";
import { useEffect } from "react";

import { useTheme } from "@/theme/use-theme";

const messagingInstance = getMessaging(getApp());

export const useNotificationHandlers = () => {
  const router = useRouter();
  const { colors } = useTheme();

  useEffect(() => {
    // Backend sends the target screen as data.redirect_to
    const handleNotificationNavigation = (data?: Record<string, unknown>) => {
      if (typeof data?.redirect_to === "string") {
        console.log("Navigating to:", data.redirect_to);
        router.push(data.redirect_to as Href);
      }
    };

    notifee.createChannel({
      id: "default",
      name: `${currentApp.brand} Notifications`,
      importance: AndroidImportance.HIGH,
      sound: "default",
      vibration: true,
    });

    notifee.setBadgeCount(0);

    const unsubscribeOnMessage = onMessage(
      messagingInstance,
      async (remoteMessage) => {
        console.log("Foreground Message:", remoteMessage);

        await notifee.incrementBadgeCount();
        await notifee.displayNotification({
          title: remoteMessage.notification?.title || currentApp.brand,
          body: remoteMessage.notification?.body || `Welcome to ${currentApp.brand}!`,
          data: remoteMessage.data,
          android: {
            channelId: "default",
            smallIcon: "notification_icon",
            importance: AndroidImportance.HIGH,
            showTimestamp: true,
            color: colors.primary,
            sound: "default",
            style: {
              type: AndroidStyle.BIGTEXT,
              text: remoteMessage.notification?.body ?? "",
            },
            pressAction: { id: "default" },
          },
          ios: {
            sound: "default",
            foregroundPresentationOptions: {
              badge: true,
              sound: true,
              banner: true,
              list: true,
            },
          },
        });
      },
    );

    // Tap on a notification while the app was in the background
    const unsubscribeOnNotificationOpenedApp = onNotificationOpenedApp(
      messagingInstance,
      (remoteMessage) => {
        console.log("App opened from background:", remoteMessage);
        handleNotificationNavigation(remoteMessage?.data);
      },
    );

    // Tap on a notification that launched the app from quit state
    getInitialNotification(messagingInstance).then((remoteMessage) => {
      if (remoteMessage?.data) {
        console.log("App opened from quit state:", remoteMessage);
        setTimeout(() => handleNotificationNavigation(remoteMessage.data), 100);
      }
    });

    // Tap on a local Notifee notification shown while in the foreground
    const unsubscribeNotifee = notifee.onForegroundEvent(({ type, detail }) => {
      if (type === EventType.PRESS) {
        handleNotificationNavigation(detail.notification?.data);
      }
    });

    return () => {
      unsubscribeOnMessage();
      unsubscribeOnNotificationOpenedApp();
      unsubscribeNotifee();
    };
  }, []);
};

export default useNotificationHandlers;
