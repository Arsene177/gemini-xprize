export type Service = {
  name: string;
  price: string; // e.g. "$80" or "$50-120 depending on size"
  description: string;
};

export type Business = {
  slug: string;
  name: string;
  category: string; // e.g. "House Cleaning", "Landscaping"
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  serviceArea: string;
  services: Service[];
  policies: string; // free-form: hours, deposit rules, cancellation, etc.
  createdAt: string;
};

export type ChatMessage = {
  role: "user" | "model";
  text: string;
};

export type Lead = {
  id: string;
  businessSlug: string;
  status: "chatting" | "quoted" | "booked";
  customerName?: string;
  customerContact?: string;
  service?: string;
  quotedPrice?: string;
  preferredTime?: string;
  notes?: string;
  transcript: ChatMessage[];
  createdAt: string;
  updatedAt: string;
};
