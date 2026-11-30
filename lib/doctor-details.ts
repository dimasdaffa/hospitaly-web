export const doctorIdPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const maxDoctorPhotoSize = 3 * 1024 * 1024;

export type DoctorDetails = {
  email: string;
  phone: string;
  joinDate?: string | null;
  profile: {
    id: string;
    name: string;
    specialty: string;
    experience: number;
    status: string;
    bio?: string | null;
    license?: string | null;
    avatarURL?: string | null;
    education?: string | null;
    rating: number;
    totalPatients: number;
  };
};
