const photos = import.meta.glob<string>("/src/assets/images/landing/cards/photo-*.{webp,png}", {
  eager: true,
  import: "default",
});

function findPhoto(name: string): string | undefined {
  const entry = Object.entries(photos).find(([path]) => path.includes(`/photo-${name}.`));
  return entry?.[1];
}

export const PACKAGE_PHOTO = findPhoto("package");
export const TOOL_PHOTO = findPhoto("tool");
