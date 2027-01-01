/** Warna tokoh baris dan benda isometrik, sama siang dan malam. Warna lain ada di components/brand.css. */

export const INK = "#1D2033";
export const WHITE = "#FFFFFF";
export const BLUE = "#2450D8";

/** Warna tiap menu, sama di semua layar. Nilainya ikut "Warna baris" pilihan user, di components/brand.css. */
export const rowColors = {
  orange: "var(--row-orange)",
  green: "var(--row-green)",
  yellow: "var(--row-yellow)",
  purple: "var(--row-purple)",
  pink: "var(--row-pink)",
  teal: "var(--row-teal)",
};
export type RowColor = keyof typeof rowColors;

/** Warna tabel saat beberapa tabel tampil bersama, menurut namanya di data kedai. */
export const tableColors = {
  pesanan: "var(--table-orders)",
  pelanggan: "var(--table-customers)",
  item_pesanan: "var(--table-items)",
  menu: "var(--table-menu)",
  ukuran: "var(--table-sizes)",
};

/** Baris pesanan di "Kenapa totalnya dobel?": pesanan Ayu, dan salinannya. */
export const orderColors = { first: "#A9C2FC", copy: "#FF9C8F" };
/** Baris yang masih tidur, dan sel yang tidak terpilih. */
export const quietColors = { asleep: "#9FB2E4", asleepOnIsland: "#B9C6EA", cell: "#DCE4F7" };

/** Pulau dan bangunan: sisi atas, depan, lalu samping. */
export const land = {
  sand: ["#FFE08A", "#F2B53C", "#DB9722"],
  white: [WHITE, "#C3CFF2", "#A5B5E6"],
  bridge: [WHITE, "#C9D3EE", "#AEBBE0"],
  green: ["#C9F0D8", "#86D3A5", "#63B585"],
  violet: ["#E3D9FF", "#B7A2F2", "#957CDD"],
  gate: ["#4C74F0", BLUE, "#173AA8"],
  gateTop: ["#6C8FF7", BLUE, "#173AA8"],
} satisfies Record<string, [string, string, string]>;
export const SLOT = "#F3C95A";
export const treeColors = { trunk: "#8A4B2A", leaf: "#2E9E63", light: "#58C086" };
export const lampColors = { wait: "#FFC02E", result: "#4FD08A", pool: "#FF7A5C" };
/** Angka di layar mesin SUM. */
export const screenColors = { right: "#8FE3B0", doubled: "#FF9C8F" };
/** Teman di kedai. Bulu kucing hitam ada di brand.css karena malamnya lebih terang. */
export const companionColors = {
  orange: { fur: "#F26B3A", line: "#B9420F" },
  darkEyes: "#FFD35C",
  calico: { fur: "#FFF6E8", line: "#C9B8A0", patch: "#F0A030", dark: "#343954" },
  dog: { fur: "#D9A066", ear: "#8A5A2B", muzzle: "#FFF1DC", collar: BLUE, tag: "#FFC83D" },
};

/** Bagian tokoh baris yang tidak ikut warna barisnya. Yang dipakai CSS juga ada di brand.css. */
export const characterColors = {
  farLeg: "#434A6E",
  ear: "#F58BAA", nose: "#D9466F",
  beak: "var(--world-beak)", beakLine: "#B9500A",
  ring: ["#FF7A5C", "#E8623D", "#C4482A"] satisfies [string, string, string], sprinkles: [WHITE, "#D9466F", BLUE],
  frame: "#C9D3EE", lamp: "#FF7A5C", lampOff: "#9AA4C8", mask: "#FFC83D", snorkel: "#FF7A5C",
  screen: { awake: "#7DF3E1", sad: "#FF9C8F", asleep: "#7D88B5" },
};

/** Warna yang sama, lebih gelap untuk sisi yang tidak kena cahaya. Dihitung browser, karena warna baris bisa diganti user. */
export const shade = (color: string, factor: number) => `color-mix(in srgb, ${color} ${factor * 100}%, black)`;
