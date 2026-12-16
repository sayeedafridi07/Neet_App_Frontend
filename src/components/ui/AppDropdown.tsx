import AppIcon from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import { Radius, Spacing } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Colors = ReturnType<typeof useTheme>["colors"];

export type AppDropdownProps = {
  /** Optional label displayed above the field. */
  label?: string;
  /** Currently selected value; empty string means nothing selected. */
  value: string;
  options: string[];
  onChange: (value: string) => void;
  placeholder?: string;
  /** Optional error message displayed below the field. */
  error?: string;
  /** Shows a search box in the sheet; use for long lists. */
  searchable?: boolean;
  /** With searchable: lets the user pick what they typed when it isn't in the list. */
  allowCustom?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
};

/** Field styled like AppInput that opens a bottom sheet of options. */
export function AppDropdown({
  label,
  value,
  options,
  onChange,
  placeholder = "Select",
  error,
  searchable = false,
  allowCustom = false,
  containerStyle,
}: AppDropdownProps) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const search = query.trim();
  const filtered = search
    ? options.filter((o) => o.toLowerCase().includes(search.toLowerCase()))
    : options;
  const showCustom =
    allowCustom &&
    !!search &&
    !options.some((o) => o.toLowerCase() === search.toLowerCase());

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  const select = (option: string) => {
    onChange(option);
    close();
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <AppText variant="smallBold" style={styles.label}>
          {label}
        </AppText>
      )}

      <Pressable
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          styles.field,
          error && styles.errorField,
          pressed && styles.pressed,
        ]}
      >
        <AppText
          variant="default"
          numberOfLines={1}
          style={[styles.fieldText, !value && styles.placeholder]}
        >
          {value || placeholder}
        </AppText>
        <AppIcon name="ChevronDown" size={20} color={colors.textMuted} />
      </Pressable>

      {error && (
        <AppText variant="small" style={styles.error}>
          {error}
        </AppText>
      )}

      <Modal
        visible={open}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={close}
      >
        <KeyboardAvoidingView behavior="padding" style={styles.overlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={close} />
          <View
            style={[
              styles.sheet,
              // Fixed height while searching so the sheet doesn't jump as results shrink
              searchable && styles.searchSheet,
              { paddingBottom: insets.bottom },
            ]}
          >
            <View style={styles.handle} />

            {label && (
              <AppText variant="subtitle" style={styles.title}>
                {label}
              </AppText>
            )}

            {searchable && (
              <View style={styles.search}>
                <AppIcon name="Search" size={18} color={colors.textMuted} />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search"
                  placeholderTextColor={colors.textMuted}
                  style={styles.searchInput}
                  autoCorrect={false}
                  returnKeyType="done"
                  onSubmitEditing={() => showCustom && select(search)}
                />
              </View>
            )}

            <FlatList
              data={filtered}
              keyExtractor={(item) => item}
              keyboardShouldPersistTaps="handled"
              style={styles.list}
              ListHeaderComponent={
                showCustom ? (
                  <Pressable
                    onPress={() => select(search)}
                    style={({ pressed }) => [
                      styles.option,
                      pressed && styles.pressed,
                    ]}
                  >
                    <AppText variant="default" style={styles.optionText}>
                      Use &quot;{search}&quot;
                    </AppText>
                    <AppIcon name="Plus" size={20} color={colors.primary} />
                  </Pressable>
                ) : null
              }
              ListEmptyComponent={
                showCustom ? null : (
                  <AppText variant="small" style={styles.empty}>
                    No results found
                  </AppText>
                )
              }
              renderItem={({ item }) => {
                const selected = item === value;
                return (
                  <Pressable
                    onPress={() => select(item)}
                    style={({ pressed }) => [
                      styles.option,
                      pressed && styles.pressed,
                    ]}
                  >
                    <AppText
                      variant={selected ? "bodyMedium" : "default"}
                      style={[styles.optionText, selected && styles.selected]}
                    >
                      {item}
                    </AppText>
                    {selected && (
                      <AppIcon name="Check" size={20} color={colors.primary} />
                    )}
                  </Pressable>
                );
              }}
            />
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    container: { width: "100%" },
    label: { marginBottom: Spacing.sm, color: colors.text },
    field: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.sm,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: Radius.md,
      backgroundColor: colors.background,
      paddingHorizontal: Spacing.md,
      minHeight: Spacing.input,
    },
    errorField: { borderColor: colors.error },
    fieldText: { flex: 1, color: colors.text },
    placeholder: { color: colors.textMuted },
    pressed: { opacity: 0.7 },
    error: { marginTop: Spacing.xs, color: colors.error },

    overlay: {
      flex: 1,
      justifyContent: "flex-end",
      backgroundColor: colors.overlay,
    },
    sheet: {
      maxHeight: "75%",
      backgroundColor: colors.background,
      borderTopLeftRadius: Radius.lg,
      borderTopRightRadius: Radius.lg,
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.sm,
    },
    searchSheet: { height: "75%" },
    handle: {
      alignSelf: "center",
      width: 40,
      height: 4,
      borderRadius: Radius.full,
      backgroundColor: colors.border,
      marginBottom: Spacing.lg,
    },
    title: { color: colors.text, marginBottom: Spacing.md },
    search: {
      flexDirection: "row",
      alignItems: "center",
      gap: Spacing.sm,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: Radius.md,
      paddingHorizontal: Spacing.md,
      minHeight: Spacing.input,
      marginBottom: Spacing.sm,
    },
    searchInput: { flex: 1, color: colors.text, fontSize: 16 },
    list: { flexGrow: 0, flexShrink: 1 },
    option: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: Spacing.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    optionText: { color: colors.text, flex: 1 },
    selected: { color: colors.primary },
    empty: {
      color: colors.textSecondary,
      textAlign: "center",
      paddingVertical: Spacing.xl,
    },
  });
