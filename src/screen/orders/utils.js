import {getAppUrl} from '../../config/utility';

export function getOrderItems(order) {
  return Array.isArray(order?.order_details) ? order.order_details : [];
}

export function formatOrderAmount(value) {
  const amount = Number(value);
  return value != null && value !== '' && Number.isFinite(amount)
    ? `$${amount.toFixed(2)}`
    : '—';
}

export function formatOrderDate(value) {
  if (!value) {
    return 'Date unavailable';
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
}

export function getOrderStatus(value) {
  const status = String(value || 'Processing').trim();
  const normalized = status.toLowerCase();

  if (normalized.includes('cancel')) {
    return {label: 'Cancelled', tone: 'cancelled'};
  }
  if (normalized.includes('deliver')) {
    return {label: 'Delivered', tone: 'delivered'};
  }
  if (normalized.includes('ship')) {
    return {label: 'Shipped', tone: 'shipped'};
  }
  if (normalized.includes('complete')) {
    return {label: 'Completed', tone: 'delivered'};
  }

  return {
    label: status.charAt(0).toUpperCase() + status.slice(1),
    tone: 'processing',
  };
}

export function getOrderItemImage(item) {
  const product = item?.product;
  const nestedImage =
    product?.main_image_name_full ||
    product?.product_image?.[0]?.product_img_full ||
    product?.product_attribute_item?.[0]?.product_attribute_item_image?.[0]
      ?.image_name_full;
  const image =
    (typeof nestedImage === 'string' && nestedImage) ||
    (typeof item?.product_image === 'string' && item.product_image);

  if (!image) {
    return null;
  }
  if (/^https?:\/\//i.test(image)) {
    return {uri: image};
  }

  return {
    uri: `${getAppUrl()}/upload/product/images/${encodeURI(image)}`,
  };
}

export function formatOrderAddress(address) {
  if (!address) {
    return 'Address not available';
  }

  const lines = [
    address.address,
    [address.city, address.state].filter(Boolean).join(', '),
    address.zipcode,
  ].filter(Boolean);

  return lines.length ? lines.join('\n') : 'Address not available';
}
