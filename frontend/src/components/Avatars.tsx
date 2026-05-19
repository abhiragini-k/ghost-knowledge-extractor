import { peoplePalette } from "@/lib/mockData";

export function Avatars({ initials, size = 26 }: { initials: string[]; size?: number }) {
  return (
    <div className="flex -space-x-2">
      {initials.map((init, i) => (
        <div
          key={`${init}-${i}`}
          className="grid place-items-center rounded-full border-2 border-background font-mono font-semibold"
          style={{
            width: size,
            height: size,
            fontSize: size * 0.4,
            background: peoplePalette[i % peoplePalette.length],
            color: "#0E0B1A",
          }}
          title={init}
        >
          {init}
        </div>
      ))}
    </div>
  );
}
