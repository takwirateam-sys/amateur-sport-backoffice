
import { z } from "zod";

export const stadiumSchema = z.object({
  name_fr: z.string().trim().min(2, "Nom français obligatoire"),
  name_ar: z.string().trim().min(2, "Nom arabe obligatoire"),
  address_fr: z.string().trim().min(2, "Adresse française obligatoire"),
  address_ar: z.string().trim().min(2, "Adresse arabe obligatoire"),
  city_fr: z.string().trim().min(2, "Ville française obligatoire"),
  city_ar: z.string().trim().min(2, "Ville arabe obligatoire"),
});

export type StadiumFormValues = z.infer<typeof stadiumSchema>;
