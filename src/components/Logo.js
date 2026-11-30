import React from 'react';
import { Image } from 'react-native';
import { images } from '../constants/images';

export default function Logo({ size = 90 }) {
  return (
    <Image source={images.logo} style={{ width: size, height: size }} resizeMode="contain" />
  );
}
