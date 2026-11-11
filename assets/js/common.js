/** Dùng chung cho index, catalog và wholesale. Mọi đường dẫn đều tương đối so với trang HTML ở thư mục gốc. */

const CATALOG_URL = 'data/catalog.json';

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** An toàn cho cả nội dung lẫn thuộc tính HTML. */
export function escapeHtml(text) {
  return String(text ?? '').replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
}

/** `no-cache` = luôn hỏi lại server nhưng dùng bản cache nếu file chưa đổi. */
export async function fetchCatalog() {
  const res = await fetch(CATALOG_URL, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export function formatPrice(price) {
  return typeof price === 'number' ? `${price.toLocaleString('vi-VN')} đ` : '';
}

export function catalogPageUrl(productId) {
  return productId ? `catalog.html#product-${productId}` : 'catalog.html';
}

export function getProductColors(product) {
  const colors = product.media?.colors;
  if (Array.isArray(colors) && colors.length) return colors;
  if (product.media?.image) {
    return [{ id: 'default', name: '', hex: null, image: product.media.image }];
  }
  return [];
}

export function getDefaultColorId(product) {
  const colors = getProductColors(product);
  const preferred = product.media?.defaultColor;
  if (preferred && colors.some((c) => c.id === preferred)) return preferred;
  return colors[0]?.id || null;
}

export function findColorById(product, colorId) {
  return getProductColors(product).find((c) => c.id === colorId) || null;
}

export function getColorImage(color) {
  return color?.image || color?.images?.[0] || null;
}

export function productPrimaryImage(product) {
  const color = findColorById(product, getDefaultColorId(product));
  return getColorImage(color) || product.media?.image || null;
}

function phoneTel(display) {
  const digits = String(display || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `tel:+84${digits.slice(1)}`;
  return `tel:+${digits}`;
}

export function phoneLinkHtml(display) {
  const tel = phoneTel(display);
  const label = escapeHtml(display);
  return tel ? `<a href="${escapeHtml(tel)}">${label}</a>` : label;
}

/** Footer của trang catalog và wholesale. */
export function renderSiteFooter(site) {
  const contact = site.contact || {};
  const brand = document.getElementById('footer-brand');
  const tagline = document.getElementById('footer-tagline');
  const phone = document.getElementById('footer-phone');
  const zalo = document.getElementById('footer-zalo');

  if (brand && site.title) brand.textContent = site.title;
  if (tagline) tagline.textContent = site.subtitle || '';
  if (phone && contact.phoneDisplay) {
    phone.innerHTML = `📞 ${phoneLinkHtml(contact.phoneDisplay)}`;
  }
  if (zalo && contact.zaloUrl) {
    zalo.href = contact.zaloUrl;
    zalo.textContent = contact.ctaLabel || 'Liên hệ Zalo';
  }
}
