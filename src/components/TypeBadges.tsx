import {
  FALLBACK_TYPE_COLOR,
  TYPE_COLORS,
  readableTextColor,
  typeLabel,
} from "@/lib/typeColors";

type Props = {
  types: string[];
  size?: "sm" | "md";
  className?: string;
};

const SIZE_CLASSES = {
  sm: "px-2.5 py-0.5 text-xs",
  md: "px-4 py-1 text-base",
};

export default function TypeBadges({ types, size = "md", className = "" }: Props) {
  return (
    <ul aria-label="Types" className={`flex flex-wrap gap-2 ${className}`}>
      {types.map((type) => {
        const background = TYPE_COLORS[type] ?? FALLBACK_TYPE_COLOR;
        return (
          <li
            key={type}
            className={`rounded-full font-bold uppercase tracking-wide shadow-sm ${SIZE_CLASSES[size]}`}
            style={{ backgroundColor: background, color: readableTextColor(background) }}
          >
            {typeLabel(type)}
          </li>
        );
      })}
    </ul>
  );
}