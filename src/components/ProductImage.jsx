import { getImageUrl, getSrcSet } from '../utils/productUtils.js';

/*
  Адаптивное изображение товара из КР №3: <picture> с AVIF и WebP
  и набором размеров в srcset. Набор размеров берётся из поля sizes товара.
*/
function ProductImage({ product, className, sizes, priority = false }) {
  const largestSize = product.sizes[product.sizes.length - 1];

  return (
    <picture>
      <source type="image/avif" srcSet={getSrcSet(product, 'avif')} sizes={sizes} />
      <img
        className={className}
        src={getImageUrl(product.image, largestSize)}
        srcSet={getSrcSet(product, 'webp')}
        sizes={sizes}
        alt={product.title}
        width="640"
        height="480"
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
      />
    </picture>
  );
}

export default ProductImage;
