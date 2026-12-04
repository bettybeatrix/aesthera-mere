export const doctorPageSeeds = [
  {
    id: "dr-dan",
    name: "Dr. Daniel ",
    shortName: "Dr. Dan",
    title: "Aesthetic Physician",
    tagline: "Regenerative • Wellness • Aesthetic Medicine",
    image: "/images/doctors/dr-dan.png",
    bio: [
      "Dr. John Daniel Co is an aesthetic physician dedicated to providing personalized, patient-centered aesthetic care. His practice focuses on non-surgical treatments, with an emphasis on precision, safety, and natural-looking results.",
      "With experience in facial injectables, skin boosters, biostimulators, and thread lifting, Dr. Co combines aesthetic techniques with individualized treatment planning to help patients address their aesthetic concerns.",
    ],
    expertise: [
      "Facial Injectables",
      "Dermal Fillers",
      "Botulinum Toxin",
      "Skin Boosters",
      "Biostimulators",
      "Thread Lifting",
      "Mesolipo",
    ],
    credentials: [
      "University of the East Ramon Magsaysay Medical Center",
      "De La Salle University–Dasmariñas — Nursing",
    ],
    affiliations: [
      "American Academy of Aesthetic Medicine",
      "Philippine Academy of Aesthetic and Age Management Medicine",
      "Philippine Science of Skin and Aesthetic Medicine",
    ],
  },
  {
    id: "dr-raine",
    name: "Dr. Raine",
    shortName: "Dr. Raine",
    title: "Aesthetic Physician",
    tagline: "Personalized Aesthetic & Skin Rejuvenation Care",
    image: "/images/doctors/dr-raine.png",
    bio: [
      "Dr. Raine is an aesthetic physician who focuses on personalized, evidence-based aesthetic care. Her approach combines individualized treatment planning with attention to patient safety, comfort, and naturally refined results.",
      "Her practice addresses concerns such as pigmentation, acne, and skin rejuvenation. She has experience in aesthetic injectables, dermal fillers, biostimulators, and other non-surgical aesthetic treatments.",
    ],
    expertise: [
      "Skin Rejuvenation",
      "Pigmentation & Acne Concerns",
      "Aesthetic Injectables",
      "Dermal Fillers",
      "Biostimulators",
      "Lipolytics",
      "Personalized Treatment Planning",
    ],
    credentials: [
      "University of the East Ramon Magsaysay Medical Center, Inc. — College of Medicine",
      "Postgraduate Internship — Jose Reyes Memorial Medical Center",
      "ECFMG-Certified",
    ],
    affiliations: [
      "Philippine Science of Skin and Aesthetic Medicine",
      "American Academy of Aesthetic Medicine",
    ],
  },
  {
    id: "dr-ian",
    name: "Dr. Ian",
    shortName: "Dr. Ian",
    title: "Aesthetic Physician",
    tagline: "Aesthetic Medicine • Regenerative Care • Hair Restoration",
    image: "/images/doctors/dr-ian-profile.png",
    bio: [
      "Dr. Ian Roces takes a personalized approach to aesthetic medicine, with a focus on natural-looking results. His work includes neurotoxins, dermal fillers, biostimulators, PRP, and microneedling.",
      "With fellowship training in cosmetic surgery, he also works with aesthetic technologies including Ulthera Prime, Vivace, and AlmaQ. He tailors treatment plans to each patient’s features and goals.",
    ],
    expertise: [
      "Neurotoxins",
      "Dermal Fillers",
      "Biostimulators",
      "PRP",
      "Microneedling",
      "Energy-Based Aesthetic Treatments",
    ],
    credentials: [
      "Fellowship Training in Cosmetic Surgery — Pan Pacific Aesthetic Institute (2024–2026)",
      "Advanced Korean Aesthetic Medicine",
      "Aesthetic Medicine (Level 5)",
      "FUE Hair Transplantation Training",
    ],
    affiliations: [
      "Philippine Society for Regenerative Medicine (PSGM)",
      "Philippine Regenerative & Integrative Medical Association (PRIMA)",
      "International Society of Aesthetics, Aging Control and Hair Transplantation (ISAAH)",
    ],
  },
];

export type DoctorPageProfile = (typeof doctorPageSeeds)[number];

export const homeDoctorSeeds = [
  { id: "dr-dan", name: "Dr. Dan", specialty: "Aesthetic Physician", credentials: "Specializes in facial injectables, skin boosters, biostimulators, and thread lifting.", image: "/images/doctors/dr-dan.png" },
  { id: "dr-raine", name: "Dr. Raine", specialty: "Aesthetic Physician", credentials: "Focuses on personalized treatments for skin concerns, injectables, dermal fillers, and skin rejuvenation.", image: "/images/doctors/dr-raine.png" },
  { id: "dr-ian", name: "Dr. Ian", specialty: "Aesthetic Physician", credentials: "Fellowship training in cosmetic surgery, with expertise in injectables, regenerative treatments, and aesthetic devices.", image: "/images/doctors/dr_ian.png" },
];

export type HomeDoctor = (typeof homeDoctorSeeds)[number];
