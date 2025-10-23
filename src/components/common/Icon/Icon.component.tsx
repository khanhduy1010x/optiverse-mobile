import React from 'react';
import { IconName, ICONS } from '../../../assets/icons';
import COLORS from '../../../constants/colors.constant';
import { SvgProps } from 'react-native-svg';
// import { useTheme } from '../../../contexts/theme.context';

export interface IconProps extends SvgProps {
  name: IconName;
  size?: number;
  color?: string;
  inverted?: boolean;
}

const Icon: React.FC<IconProps> = ({
  name,
  size = 20,
  color = COLORS.black700,
  inverted = false,
  ...props
}) => {
  // const { theme } = useTheme();
  // const { components } = theme;

  const SVGIcon = ICONS[name];

  // const iconColor = color
  //   ? color
  //   : inverted
  //     ? components.button.inverted.text
  //     : components.button.default.text;

  const iconColor = color ?? COLORS.black700;

  return <SVGIcon width={size} height={size} fill={iconColor} color={iconColor} {...props} />;
};

export default Icon;
