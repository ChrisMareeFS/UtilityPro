export interface MunicipalContact {
  code: string;
  name: string;
  billingEmail: string;
  callCentre: string;
  physicalAddress: string;
  postalAddress?: string;
  disputeFormUrl?: string;
  specializedEmails?: {
    water?: string;
    electricity?: string;
    rates?: string;
  };
}

export const municipalContacts: MunicipalContact[] = [
  {
    code: "city-of-tshwane",
    name: "City of Tshwane Metropolitan Municipality",
    billingEmail: "customercare@tshwane.gov.za",
    callCentre: "012 358 9999",
    physicalAddress: "Isivuno House, 11 Francis Baard Street, Pretoria CBD, 0002",
    postalAddress: "PO Box 6338, Pretoria, 0001",
    disputeFormUrl: "https://www.tshwane.gov.za",
    specializedEmails: {
      water: "water@tshwane.gov.za",
      electricity: "electricity@tshwane.gov.za",
      rates: "rates@tshwane.gov.za"
    }
  },
  {
    code: "city-of-johannesburg",
    name: "City of Johannesburg Metropolitan Municipality",
    billingEmail: "joburgconnect@joburg.org.za",
    callCentre: "0860 562 874",
    physicalAddress: "Thuso House, 61 Jorissen Street, Braamfontein, Johannesburg, 2001",
    postalAddress: "PO Box 1049, Johannesburg, 2000",
    disputeFormUrl: "https://www.joburg.org.za",
    specializedEmails: {
      water: "water@joburg.org.za",
      electricity: "citypower@citypower.co.za",
      rates: "rates@joburg.org.za"
    }
  },
  {
    code: "city-of-cape-town",
    name: "City of Cape Town Metropolitan Municipality",
    billingEmail: "accounts.queries@capetown.gov.za",
    callCentre: "0860 103 089",
    physicalAddress: "Civic Centre, 12 Hertzog Boulevard, Cape Town, 8001",
    postalAddress: "PO Box 298, Cape Town, 8000",
    disputeFormUrl: "https://www.capetown.gov.za",
    specializedEmails: {
      water: "water@capetown.gov.za",
      electricity: "electricity@capetown.gov.za",
      rates: "valuations@capetown.gov.za"
    }
  },
  {
    code: "city-of-ekurhuleni",
    name: "City of Ekurhuleni Metropolitan Municipality",
    billingEmail: "customercare@ekurhuleni.gov.za",
    callCentre: "0860 543 000",
    physicalAddress: "Head Office, Corner Cross & Rose Streets, Germiston, 1401",
    postalAddress: "Private Bag X1069, Germiston, 1400",
    disputeFormUrl: "https://www.ekurhuleni.gov.za",
    specializedEmails: {
      water: "water@ekurhuleni.gov.za",
      electricity: "electricity@ekurhuleni.gov.za",
      rates: "rates@ekurhuleni.gov.za"
    }
  },
  {
    code: "ethekwini",
    name: "eThekwini Metropolitan Municipality",
    billingEmail: "customerservices@durban.gov.za",
    callCentre: "0800 331 011",
    physicalAddress: "City Hall, 263 Dr Pixley KaSeme Street, Durban, 4001",
    postalAddress: "PO Box 1014, Durban, 4000",
    disputeFormUrl: "https://www.durban.gov.za",
    specializedEmails: {
      water: "ewater@durban.gov.za",
      electricity: "electricity@durban.gov.za",
      rates: "rates@durban.gov.za"
    }
  },
  {
    code: "buffalo-city",
    name: "Buffalo City Metropolitan Municipality",
    billingEmail: "customercare@buffalocity.gov.za",
    callCentre: "043 705 2000",
    physicalAddress: "Trust Bank Centre, Oxford Street, East London, 5201",
    postalAddress: "PO Box 134, East London, 5200",
    disputeFormUrl: "https://www.buffalocity.gov.za"
  },
  {
    code: "nelson-mandela-bay",
    name: "Nelson Mandela Bay Metropolitan Municipality",
    billingEmail: "customercare@mandelametro.gov.za",
    callCentre: "041 506 3259",
    physicalAddress: "City Hall, Vuyisile Mini Square, Gqeberha, 6001",
    postalAddress: "PO Box 116, Port Elizabeth, 6000",
    disputeFormUrl: "https://www.nelsonmandelabay.gov.za"
  },
  {
    code: "mangaung",
    name: "Mangaung Metropolitan Municipality",
    billingEmail: "customercare@mangaung.co.za",
    callCentre: "051 405 8911",
    physicalAddress: "Bram Fischer Building, Corner Nelson Mandela Drive & Markgraaf Street, Bloemfontein, 9300",
    postalAddress: "PO Box 3704, Bloemfontein, 9300",
    disputeFormUrl: "https://www.mangaung.co.za"
  }
];

export const getMunicipalContactByCode = (code: string): MunicipalContact | undefined => {
  return municipalContacts.find(contact => contact.code === code);
};
