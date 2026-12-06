import React from 'react';
import Button from './Button';
import Icon from './Icon';

function ProductCard({
  product,
  open,
  add,
  wishlisted = false,
  onToggleWishlist
}) {
  return <article className="product-card">
      <div className="product-image-wrap">
        <button className="product-image" onClick={open}>
          <img src={product.image} alt="" />
          <span>{product.name}</span>
          {product.stock === 0 && <i>Out of stock</i>}
        </button>
        {onToggleWishlist && (
          <button
            type="button"
            className={`wishlist-toggle ${wishlisted ? 'active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product);
            }}
            aria-label={wishlisted ? `Remove ${product.name} from wish list` : `Add ${product.name} to wish list`}
            title={wishlisted ? 'Remove from wish list' : 'Save to wish list'}
          >
            <Icon name="heart" />
          </button>
        )}
      </div>
      <button className="product-title" onClick={open}>
        {product.name}
      </button>
      <p>
        {product.brand} · {product.unit}
      </p>
      <div className="product-foot">
        <strong>
          {product.price === null ? "Price pending" : `Nu ${product.price}`}
        </strong>
        <Button
    onClick={add}
    disabled={product.stock === 0 || product.price === null}
  >
          Add
        </Button>
      </div>
    </article>;
}

export default ProductCard;
