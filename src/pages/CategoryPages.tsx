import React from 'react';
import { useParams } from 'react-router-dom';
import CollectionPage from './CollectionPage';

// Individual category pages that use the main CollectionPage component
export const TShirtsPage: React.FC<{ addToCart: (payload: any) => void }> = ({ addToCart }) => {
  return <CollectionPage addToCart={addToCart} />;
};

export const OuterwearPage: React.FC<{ addToCart: (payload: any) => void }> = ({ addToCart }) => {
  return <CollectionPage addToCart={addToCart} />;
};

export const TrousersPage: React.FC<{ addToCart: (payload: any) => void }> = ({ addToCart }) => {
  return <CollectionPage addToCart={addToCart} />;
};

export const AccessoriesPage: React.FC<{ addToCart: (payload: any) => void }> = ({ addToCart }) => {
  return <CollectionPage addToCart={addToCart} />;
};