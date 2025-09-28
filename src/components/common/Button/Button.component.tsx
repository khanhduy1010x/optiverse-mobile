import { IconName } from "@/assets/icons";
import { TouchableOpacity, Text, StyleSheet, TouchableOpacityProps } from "react-native";
import Icon from "../Icon/Icon.component";
import COLORS from "@/constants/colors.constant";

export type ButtonIconProps = TouchableOpacityProps & {
  iconName?: IconName
}

export const ButtonIcon: React.FC<ButtonIconProps> = ({iconName = 'add', ...props}) => {
  return <TouchableOpacity style={styles.addButton} {...props}>
    <Icon name={iconName} color={COLORS.white900}  size={24}/>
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

