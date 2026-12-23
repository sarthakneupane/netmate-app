// remove.web.ts
export function confirmDelete(onYes: () => void) {
  if (window.confirm('Delete transaction? The payment method balance will be adjusted.')) onYes();
}
