import React from 'react';
import CategoryScreenTemplate from '../../components/categories/CategoryScreenTemplate';
import { WELCOME_CATEGORIES } from '../../data/categoriesData';

const createCategoryScreen = (categoryId) => {
  const category = WELCOME_CATEGORIES.find((c) => c.id === categoryId);
  return function CategoryScreen({ navigation }) {
    return <CategoryScreenTemplate category={category} navigation={navigation} />;
  };
};

export const SingerCategoryScreen = createCategoryScreen('singer');
export const MusicBandCategoryScreen = createCategoryScreen('music-band');
export const DJCategoryScreen = createCategoryScreen('dj');
export const MusicianCategoryScreen = createCategoryScreen('musician');
export const ComedianCategoryScreen = createCategoryScreen('comedian');
export const DancerCategoryScreen = createCategoryScreen('dancer');
export const EmceeCategoryScreen = createCategoryScreen('emcee');
export const CelebrityCategoryScreen = createCategoryScreen('celebrity');
export const VarietyArtistCategoryScreen = createCategoryScreen('variety-artist');
export const SpeakerCategoryScreen = createCategoryScreen('speaker');
export const MagicianCategoryScreen = createCategoryScreen('magician');
export const DevotionalCategoryScreen = createCategoryScreen('devotional');

