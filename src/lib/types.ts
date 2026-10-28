export type FormCategory = "base" | "mega" | "gigantamax" | "regional" | "other";

export interface PokemonEntry {
  id: number;
  speciesId: number;
  slug: string;
  name: string;
  formLabel: string | null;
  category: FormCategory;
  generation: number;
  types: string[];
  imageUrl: string;
}