import DrawerContent from "@/components/core/drawer/DrawerContent";
import { useTheme } from "@/theme/use-theme";
import { Drawer } from "expo-router/drawer";
import { useWindowDimensions } from "react-native";

const DrawerLayout = () => {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  return (
    <Drawer
      drawerContent={(props) => <DrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: "front",
        swipeEnabled: false,
        drawerStyle: {
          backgroundColor: colors.surface,
          width: Math.min(width * 0.7, 300),
        },
      }}
    >
      <Drawer.Screen name="(tab)" />
    </Drawer>
  );
};

export default DrawerLayout;
