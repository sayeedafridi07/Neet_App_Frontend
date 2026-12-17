import type { AuthUser } from "@/types";
import { Radius } from "@/theme";
import { useTheme } from "@/theme/use-theme";
import { Image } from "expo-image";

type Props = {
  user: Pick<AuthUser, "name" | "profileImageUrl"> | null | undefined;
  size: number;
};

export const getAvatarUrl = (
  user: Pick<AuthUser, "name" | "profileImageUrl"> | null | undefined,
) =>
  user?.profileImageUrl?.trim() ||
  `https://api.dicebear.com/10.x/initial-face/svg?seed=${encodeURIComponent(
    user?.name?.trim() || "Student",
  )}`;

// Neutral soft-grey blurhash shown while the avatar loads.
const PLACEHOLDER_BLURHASH = "L9AB*A%LPqys8_H=yDR5nMMeVXR5";

const UserAvatar = ({ user, size }: Props) => {
  const { colors } = useTheme();
  const uri = getAvatarUrl(user);

  return (
    <Image
      source={{ uri, cacheKey: uri }}
      placeholder={{ blurhash: PLACEHOLDER_BLURHASH }}
      placeholderContentFit="cover"
      cachePolicy="memory-disk"
      recyclingKey={uri}
      style={{
        width: size,
        height: size,
        borderRadius: Radius.full,
        backgroundColor: colors.surface,
      }}
      contentFit="cover"
      transition={150}
      accessibilityLabel={user?.name ?? "Profile picture"}
    />
  );
};

export default UserAvatar;
