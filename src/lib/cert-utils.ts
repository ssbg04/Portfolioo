import type { Certification } from './data';

export function isDocumentCertificate(cert: Certification): boolean {
  if (cert.type === 'certificate') return true;
  if (cert.type === 'badge') return false;
  const title = (cert.title || '').toLowerCase();
  const url = (cert.badgeUrl || '').toLowerCase();
  const img = (cert.badgeImage || '').toLowerCase();
  if (url.includes('credly.com') || img.includes('credly.com') || img.includes('badge')) return false;
  return (
    title.includes('certificate') ||
    title.includes('nc2') ||
    title.includes('nc ii') ||
    title.includes('tesda') ||
    title.includes('diploma')
  );
}
