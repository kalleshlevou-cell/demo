import React, { useState } from 'react';
import './DishCard.css';

function DishCard({ dish, isToggling, onToggle }) {
  const [imgError, setImgError] = useState(false);

  const handleToggle = () => {
    if (!isToggling) onToggle(dish.dishId);
  };

  return (
    <div className={`dish-card ${dish.isPublished ? 'published' : 'unpublished'}`}>
      {/* Image */}
      <div className="dish-image-wrapper">
        {imgError ? (
          <div className="dish-image-fallback">
            <span>🍽️</span>
          </div>
        ) : (
          <img
            src={dish.imageUrl}
            alt={dish.dishName}
            className="dish-image"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        )}
        <div className={`status-badge ${dish.isPublished ? 'badge-published' : 'badge-unpublished'}`}>
          {dish.isPublished ? '● Published' : '○ Hidden'}
        </div>
      </div>

      {/* Content */}
      <div className="dish-content">
        <div className="dish-info">
          <h2 className="dish-name">{dish.dishName}</h2>
          <p className="dish-id">ID: {dish.dishId}</p>
        </div>

        <button
          className={`toggle-btn ${dish.isPublished ? 'btn-unpublish' : 'btn-publish'}`}
          onClick={handleToggle}
          disabled={isToggling}
          aria-label={`${dish.isPublished ? 'Unpublish' : 'Publish'} ${dish.dishName}`}
        >
          {isToggling ? (
            <span className="btn-spinner" />
          ) : dish.isPublished ? (
            <>
              <span className="btn-icon">👁️‍🗨️</span> Unpublish
            </>
          ) : (
            <>
              <span className="btn-icon">🚀</span> Publish
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default DishCard;
