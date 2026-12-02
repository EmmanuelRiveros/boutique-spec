export type ShippingData = {
  customerName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
};

export type ShippingField = keyof ShippingData;

/** Etiquetas de los campos, en el orden del formulario. */
export const SHIPPING_FIELDS: { name: ShippingField; label: string }[] = [
  { name: "customerName", label: "Nombre completo" },
  { name: "email", label: "Correo electrónico" },
  { name: "phone", label: "Teléfono (10 dígitos)" },
  { name: "street", label: "Calle y número" },
  { name: "city", label: "Ciudad" },
  { name: "state", label: "Estado" },
  { name: "postalCode", label: "Código postal" },
];

export type ShippingResult =
  | { ok: true; data: ShippingData }
  | { ok: false; errors: Partial<Record<ShippingField, string>> };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Valida y normaliza los datos de envío; devuelve errores por campo. */
export function validateShipping(input: Partial<Record<ShippingField, unknown>>): ShippingResult {
  const data = {} as ShippingData;
  const errors: Partial<Record<ShippingField, string>> = {};
  for (const { name, label } of SHIPPING_FIELDS) {
    const raw = input[name];
    const value = typeof raw === "string" ? raw.trim().replace(/\s+/g, " ") : "";
    data[name] = value;
    if (!value) errors[name] = `${label.replace(/ \(.*\)$/, "")} es obligatorio.`;
  }
  if (data.email && !EMAIL.test(data.email)) errors.email = "El correo no tiene un formato válido.";
  const phoneDigits = data.phone.replace(/[\s-]/g, "");
  if (data.phone && !/^\d{10}$/.test(phoneDigits)) errors.phone = "El teléfono debe tener 10 dígitos.";
  else data.phone = phoneDigits;
  if (data.postalCode && !/^\d{5}$/.test(data.postalCode)) errors.postalCode = "El código postal debe tener 5 dígitos.";
  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, data };
}
