import {
  catalogPageUrl,
  escapeHtml,
  fetchCatalog,
  formatPrice,
  productPrimaryImage,
  renderSiteFooter,
} from './common.js';

function productSize(product) {
  return product.specs?.find((s) => s.label?.startsWith('Kích thước'))?.value || '';
}

function renderRow(product) {
  const image = productPrimaryImage(product);
  const details = [product.meta?.sku, productSize(product)].filter(Boolean).join(' · ');
  const retail = formatPrice(product.price);
  const wholesale = formatPrice(product.wholesalePrice);

  return `
    <li class="ws-row">
      <a class="ws-product" href="${escapeHtml(catalogPageUrl(product.id))}">
        <span class="ws-thumb">
          ${image ? `<img src="${escapeHtml(image)}" alt="" width="72" height="72" loading="lazy" decoding="async" />` : ''}
        </span>
        <span class="ws-info">
          <span class="ws-name">${escapeHtml(product.title)}</span>
          <span class="ws-details">${escapeHtml(details)}</span>
        </span>
      </a>
      <dl class="ws-prices">
        <div class="ws-price ws-price--wholesale">
          <dt>Giá sỉ</dt>
          <dd>${wholesale ? escapeHtml(wholesale) : '<span class="ws-ask">Liên hệ</span>'}</dd>
        </div>
        <div class="ws-price ws-price--retail">
          <dt>Giá lẻ tham khảo</dt>
          <dd>${retail ? escapeHtml(retail) : '—'}</dd>
        </div>
      </dl>
    </li>
  `;
}

function renderCategory(category) {
  return `
    <section class="category-section" aria-labelledby="ws-${escapeHtml(category.id)}">
      <header class="category-heading">
        <div class="category-heading-text">
          <h2 id="ws-${escapeHtml(category.id)}">${escapeHtml(category.name)}</h2>
        </div>
      </header>
      <ul class="ws-list">${category.products.map(renderRow).join('')}</ul>
    </section>
  `;
}

function renderWholesale(catalog) {
  const site = catalog.site || {};
  const config = site.wholesale || {};
  const title = config.title || 'Bảng giá sỉ';

  document.title = site.title ? `${title} — ${site.title}` : title;
  document.getElementById('ws-title').textContent = title;
  document.getElementById('ws-subtitle').textContent = config.subtitle || '';

  const categories = (catalog.categories || []).filter((c) => c.products?.length);
  document.getElementById('ws-root').innerHTML = categories.length
    ? categories.map(renderCategory).join('')
    : '<p class="catalog-loading">Chưa có sản phẩm.</p>';

  renderSiteFooter(site);
}

fetchCatalog()
  .then(renderWholesale)
  .catch((err) => {
    console.error(err);
    document.getElementById('ws-subtitle').textContent = '';
    document.getElementById('ws-root').innerHTML = `
      <div class="catalog-error">
        <strong>Không tải được bảng giá</strong>
        <p>Vui lòng tải lại trang sau ít phút.</p>
      </div>`;
  });
