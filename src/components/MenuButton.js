import React, { useState } from 'react';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SideMenu from './SideMenu';
import { COLORS } from '../constants/theme';

// The ≡ icon of a screen header. It owns its menu, so a screen only writes <MenuButton />.
export default function MenuButton({ color = COLORS.text }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <TouchableOpacity onPress={() => setOpen(true)} hitSlop={10}>
        <Ionicons name="menu" size={24} color={color} />
      </TouchableOpacity>
      <SideMenu visible={open} onClose={() => setOpen(false)} />
    </>
  );
}
