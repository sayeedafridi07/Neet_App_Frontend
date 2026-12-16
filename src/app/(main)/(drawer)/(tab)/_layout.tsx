import AppIcon from "@/components/ui/AppIcon";
import { Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TabLayout = () => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  // Keep labels clear of the gesture bar / home indicator
  const bottomPadding = insets.bottom;
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          elevation: 0,
          // position: 'absolute',
          // bottom: 40,
          // height: 60,
          // marginHorizontal: 20,
          // borderRadius: 15,
          borderTopWidth: 0,
          height: 64 + bottomPadding,
          paddingTop: Spacing.sm,
          // paddingBottom: bottomPadding,
          // borderTopColor: colors.primary,
        },
        tabBarIconStyle: {
          // width: 24,
          // height: 24,
          // alignItems: 'center',
          // justifyContent: 'center',
        },
        headerShown: false,
        // tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => <AppIcon name="House" color={color} />,
        }}
      />
      <Tabs.Screen
        name="analysis"
        options={{
          title: "Performance",
          tabBarIcon: ({ color }) => (
            <AppIcon name="ChartSpline" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="test-series"
        options={{
          title: "Test Series",
          tabBarIcon: ({ color }) => (
            <AppIcon name="ClipboardCheck" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color }) => <AppIcon name="User" color={color} />,
        }}
      />
    </Tabs>
  );
};

export default TabLayout;
