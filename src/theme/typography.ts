export const Typography = {
  // Hero headings, welcome greetings
  display: {
    fontSize: 34,
    lineHeight: 42,
    fontWeight: "700" as const,
  },

  // Large screen headings
  heading: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: "700" as const,
  },

  // Main screen titles
  title: {
    fontSize: 26,
    lineHeight: 34,
    fontWeight: "600" as const,
  },

  // Section headings
  subtitle: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: "600" as const,
  },

  // Card titles, lecture names
  cardTitle: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600" as const,
  },

  // Default body text
  default: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: "400" as const,
  },

  // Emphasized body text
  bodyMedium: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: "500" as const,
  },

  // Supporting descriptions
  small: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
  },

  // Small emphasized text
  smallBold: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "600" as const,
  },

  // Links and navigation actions
  link: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "500" as const,
    textDecorationLine: "underline" as const,
  },

  // Button labels
  button: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: "600" as const,
  },

  // Timestamps, durations, metadata
  caption: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "400" as const,
  },

  // Categories and tiny labels
  overline: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600" as const,
    letterSpacing: 1,
  },
} as const;

export type TypographyVariant = keyof typeof Typography;
