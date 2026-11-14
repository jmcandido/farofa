const covers: Record<string, string> = {
  Ancient: "ancient.webp",
  Anubis: "anubis-canal.png",
  Nuke: "nuke.webp",
  "Dust 2": "dust2.webp",
  Mirage: "mirage.webp",
  Cache: "cache.webp",
  Inferno: "inferno-banana.png",
};
export function mapCover(name: string, custom = "") {
  return custom || `./maps/${covers[name] || "ancient.webp"}`;
}
