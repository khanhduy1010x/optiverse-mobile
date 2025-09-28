import { View, Text, StyleSheet } from "react-native";
import Icon from "../Icon/Icon.component";
import { useNavigation } from "@react-navigation/native";

export type HeaderProps = {
  title: string,
  hasBack?: boolean
}

export const Header = ({ title, hasBack = false } : HeaderProps) => {
  const navigation = useNavigation()
  
  return <View style={styles.customHeader}>
    {hasBack && <Icon name="back" size={14} onPress={() => navigation.goBack()}> </Icon>}
    <Text style={styles.headerText}>{title}</Text>
  </View>
}

const styles = StyleSheet.create({
  customHeader: {
    marginTop: 20,
    padding: 10,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center'
  },
  headerText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
});