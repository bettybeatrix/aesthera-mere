import DoctorsContent from "./DoctorsContent";
import { getPublicDoctorPageProfiles } from "@/lib/public-content";

export default async function DoctorsPage() {
  const doctors = await getPublicDoctorPageProfiles();
  return <DoctorsContent doctors={doctors} />;
}
