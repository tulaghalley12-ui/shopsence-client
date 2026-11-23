import React from 'react';
import Button from './Button';

function ProductCard({
  product,
  open,
  add
}) {
  return <article className="product-card">
      <button className="product-image" onClick={open}>
        <img src={product.image} alt="" />
        <span>{product.name}</span>
        {product.stock === 0 && <i>Out of stock</i>}
      </button>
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
