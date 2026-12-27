export const maskIcons = {
  rss: ["mdi", "rss"],
  javascript: ["ic", "round-javascript"],
} as const;

type MaskIcon = (typeof maskIcons)[keyof typeof maskIcons];

export function maskIconFileName([collection, icon]: MaskIcon) {
  return `icons/${collection}-${icon}.svg`;
}

export function maskIconUrl(icon: MaskIcon, base: string) {
  return `${base.replace(/\/?$/, "/")}${maskIconFileName(icon)}`;
}
