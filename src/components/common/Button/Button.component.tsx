import { IconName } from "@/assets/icons";
import { TouchableOpacity, Text, StyleSheet, TouchableOpacityProps } from "react-native";
import Icon, { IconProps } from "../Icon/Icon.component";
import COLORS from "@/constants/colors.constant";

export type ButtonIconProps = TouchableOpacityProps & {
  iconName?: IconName,
  color?: string
}

export const ButtonIcon: React.FC<ButtonIconProps> = ({ iconName = 'add', color, style, ...props }) => {
  return <TouchableOpacity style={[styles.addButton, style]} {...props}>
    <Icon name={iconName} color={color ? color : COLORS.white900} size={24} />
  </TouchableOpacity>
}


const styles = StyleSheet.create({
  addButton: {
    backgroundColor: COLORS.black500,
    borderRadius: 50,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    bottom: 20,
    right: 20,
  },

});

