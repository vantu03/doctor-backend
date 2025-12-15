export function normalizePhoneVN(phone: string): string {
    if (!phone) return "";

    phone = phone.trim();

    if (phone.startsWith("+")) {
        phone = phone.slice(1);
    }

    if (phone.startsWith("0")) {
        phone = "84" + phone.slice(1);
    }

    return phone;
}
