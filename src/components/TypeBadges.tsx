import {
  FALLBACK_TYPE_COLOR,
  TYPE_COLORS,
  readableTextColor,
  typeLabel,
} from "@/lib/typeColors";

export default function TypeBadges({ types }: { types: string[] }) {
  return (
    <ul aria-label="Types" className="flex flex-wrap gap-2">
      {types.map((type) => {
        const background = TYPE_COLORS[type] ?? FALLBACK_TYPE_COLOR;
        return (
          <li
            key={type}
            className="rounded-full px-4 py-1 text-base font-bold uppercase tracking-wide shadow-sm"
            style={{ backgroundColor: background, color: readableTextColor(background) }}
          >
            {typeLabel(type)}
          </li>
        );
      })}
    </ul>
  );
}