export function cleanPhoneNumber(rawPhone: string): string {
  if (!rawPhone) return '';
  // Remove spaces, dashes, dots, brackets, plus
  let cleaned = rawPhone.replace(/[\s\-\.\(\)\+]/g, '');

  // If already starts with 39 and is around 12 digits, keep it
  if (cleaned.startsWith('39') && cleaned.length >= 11) {
    return cleaned;
  }

  // If starts with standard Italian mobile (e.g. 3) or landline (089)
  if (cleaned.startsWith('3') || cleaned.startsWith('0')) {
    return `39${cleaned}`;
  }

  return cleaned;
}

export function generateWhatsAppUrl(rawPhone: string, message: string): string {
  const phone = cleanPhoneNumber(rawPhone);
  const encodedText = encodeURIComponent(message);
  if (!phone) {
    return `https://wa.me/?text=${encodedText}`;
  }
  return `https://wa.me/${phone}?text=${encodedText}`;
}

export function interpolateTemplate(
  templateContent: string,
  variables: {
    companyName: string;
    zone: string;
    painPoint: string;
    hook: string;
    suggestedPlan: string;
  }
): string {
  let result = templateContent;
  result = result.replace(/\{\{companyName\}\}/g, variables.companyName || 'Attività');
  result = result.replace(/\{\{zone\}\}/g, variables.zone || 'Salerno');
  result = result.replace(/\{\{painPoint\}\}/g, variables.painPoint || 'non avete ancora un sito dedicato');
  result = result.replace(/\{\{hook\}\}/g, variables.hook || 'Sito web moderno e veloce per la vostra attività');
  result = result.replace(/\{\{suggestedPlan\}\}/g, variables.suggestedPlan || 'Vetrina Ready');
  return result;
}
