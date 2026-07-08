export interface Employee {
  id: string;
  full_name: string;
  email: string;
  department: string | null;
  designation: string | null;
  status: string;
}

export interface MeetingRoom {
  id: string;
  name: string;
  capacity: number | null;
}

export interface Visitor {
  id: string;
  host_employee_id: string;
  meeting_room_id: string | null;
  visitor_type: string;
  full_name: string;
  company_name: string | null;
  mobile: string;
  email: string | null;
  purpose: string | null;
  status: "pending" | "checked_in" | "checked_out" | "cancelled";
  created_at: string;
  checked_in_at: string | null;
  checked_out_at: string | null;
}

export interface VisitorCreatePayload {
  host_employee_id: string;
  meeting_room_id?: string | null;
  visitor_type: string;
  full_name: string;
  company_name?: string;
  mobile: string;
  email?: string;
  purpose?: string;
  consent_given: boolean;
}

export interface QRCodeResponse {
  qr_token: string;
  qr_image_base64: string;
}