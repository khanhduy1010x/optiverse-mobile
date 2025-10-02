import { View, Text, StyleSheet } from "react-native";
import Icon from "../Icon/Icon.component";
import { useNavigation } from "@react-navigation/native";
import { Menu, MenuProps } from "./Menu.component";



export type HeaderProps = {
  title: string,
  hasBack?: boolean,
  menu?: MenuProps
}

export const Header = ({ title, hasBack = false, menu }: HeaderProps) => {
  const navigation = useNavigation()

  return <View style={styles.container}>
    <View style={styles.customHeader}>
      {hasBack && <Icon name="back" size={14} onPress={() => navigation.goBack()}> </Icon>}
      <Text style={styles.headerText}>{title}</Text>

    </View >
    {
      menu && <Menu {...menu}></Menu>
    }
  </View>
}

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
    padding: 10,

    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  customHeader: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center'
  },
  headerText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
});