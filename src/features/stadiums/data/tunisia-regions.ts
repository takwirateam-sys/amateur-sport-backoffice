import governoratesData from "./governorates.json";
import delegationsData from "./delegations.json";

type GovernorateRecord = {
  id: string;
  name_fr: string;
  name_ar: string;
};

type DelegationRecord = {
  id: string;
  governorate: string;
  name_fr: string;
  name_ar: string;
};

export type GeographicOption = {
  code: string;
  name_fr: string;
  name_ar: string;
};

const governorates = governoratesData as GovernorateRecord[];
const delegations = delegationsData as DelegationRecord[];

export const TUNISIA_GOVERNORATES: GeographicOption[] =
  governorates
    .map((item) => ({
      code: item.id,
      name_fr: item.name_fr,
      name_ar: item.name_ar,
    }))
    .sort((a, b) => a.name_fr.localeCompare(b.name_fr, "fr"));

export function getDelegationsByGovernorate(
  governorateCode: string
): GeographicOption[] {
  return delegations
    .filter((item) => item.governorate === governorateCode)
    .map((item) => ({
      code: item.id,
      name_fr: item.name_fr,
      name_ar: item.name_ar,
    }))
    .sort((a, b) => a.name_fr.localeCompare(b.name_fr, "fr"));
}
