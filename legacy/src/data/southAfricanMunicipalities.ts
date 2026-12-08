// South African Metropolitan Municipalities - 2025/26 Tariffs
// Eight Metro Municipalities Only

export interface Municipality {
  value: string;
  label: string;
  province: string;
  type: 'metropolitan' | 'district' | 'local';
  disabled?: boolean;
}

export const southAfricanMunicipalities: Municipality[] = [
  // Metropolitan Municipalities - 8 Metros Only
  { value: "metro-header", label: "South African Metro Municipalities (2025/26)", province: "national", type: "metropolitan", disabled: true },
  { value: "buffalo-city", label: "Buffalo City Metropolitan Municipality", province: "Eastern Cape", type: "metropolitan" },
  { value: "city-of-cape-town", label: "City of Cape Town", province: "Western Cape", type: "metropolitan" },
  { value: "city-of-ekurhuleni", label: "City of Ekurhuleni", province: "Gauteng", type: "metropolitan" },
  { value: "city-of-johannesburg", label: "City of Johannesburg", province: "Gauteng", type: "metropolitan" },
  { value: "city-of-tshwane", label: "City of Tshwane", province: "Gauteng", type: "metropolitan" },
  { value: "ethekwini", label: "eThekwini Metropolitan Municipality", province: "KwaZulu-Natal", type: "metropolitan" },
  { value: "mangaung", label: "Mangaung Metropolitan Municipality", province: "Free State", type: "metropolitan" },
  { value: "nelson-mandela-bay", label: "Nelson Mandela Bay Metropolitan Municipality", province: "Eastern Cape", type: "metropolitan" },
];