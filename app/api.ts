
// api.ts - API utility for profile creation
const LOCAL_API_URL = "http://localhost:8000";

export async function createProfile(profile: {
  name: string;
  gender: "MALE" | "FEMALE" | "OTHER";
  birth_datetime: string;
  birth_place: string;
  birth_location_id?: number | null;
  mobile_no: string;
  email: string;
}) {
  const API_URL = `${LOCAL_API_URL}/profiles/`;
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(profile),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || "Failed to create profile");
  }
  return data;
}

// Request OTP for login
export async function requestOtp(mobile: string) {
  const API_URL = `${LOCAL_API_URL}/authentication/request-otp`;
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ mobile }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || "Failed to request OTP");
  }
  return data;
}

// Verify OTP for login
export async function verifyOtp(mobile: string, otp: string) {
  const API_URL = `${LOCAL_API_URL}/authentication/verify-otp`;
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ mobile, otp }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || "Failed to verify OTP");
  }
  return data;
}
// Generate kundli for a profile
export async function generateKundli(profile_id: string) {
  const API_URL = `${LOCAL_API_URL}
/kundli/generate/${profile_id}`;
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || "Failed to generate kundli");
  }
  return data;
}
// Fetch locations for Place of Birth
export async function getLocations() {
  const API_URL = `${LOCAL_API_URL}/profiles/locations`;
  const res = await fetch(API_URL);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || "Failed to fetch locations");
  }
  return data.locations || [];
}

// Download kundli PDF for a profile
export async function downloadKundliPdf(profile_id: string): Promise<void> {
  const response = await fetch(`http://localhost:8000/kundli/generate-pdf/${profile_id}`, {
    method: 'POST',
    headers: {},
  });
  if (!response.ok) {
    throw new Error('Failed to download PDF');
  }
  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kundli_${profile_id}.pdf`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }, 100);
}