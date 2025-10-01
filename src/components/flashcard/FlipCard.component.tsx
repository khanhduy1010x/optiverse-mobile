import COLORS from '@/constants/colors.constant';
import React, { useRef, useState } from 'react';
import { Animated, Dimensions, StyleSheet, Text, TouchableWithoutFeedback, View } from 'react-native';

export type FlipCardProps = {
  front: string;
  back: string
}

export const FlipCard = ({
  front,
  back
}: FlipCardProps) => {
  const [isFlipped, setIsFlipped] = useState(false); // state of card
  const flipAnimation = useRef(new Animated.Value(0)).current // animated value for flip animation

  // front card rotation
  const frontInterpolate = flipAnimation.interpolate({
    inputRange: [0, 180],
    outputRange: ['0deg', '180deg'],
  });

  const flipToFrontStyle = {
    transform: [{ rotateY: frontInterpolate }]
  };

  // back card rotation
  const backInterpolate = flipAnimation.interpolate({
    inputRange: [0, 180],
    outputRange: ['180deg', '360deg'],
  });

  const flipToBackStyle = {
    transform: [{ rotateY: backInterpolate }]
  };

  // card flip animation
  const flipCard = () => {
    if (isFlipped) {
      // animate back to the front side
      Animated.spring(flipAnimation, {
        toValue: 0,
        friction: 8,
        tension: 10,
        useNativeDriver: true,
      }).start();
    } else {
      // animate to the back side
      Animated.spring(flipAnimation, {
        toValue: 180,
        friction: 8,
        tension: 10,
        useNativeDriver: true,
      }).start();
    }
    setIsFlipped(!isFlipped);
  };

  // card ui
  return (
    <View style={styles.container}>
      <TouchableWithoutFeedback onPress={flipCard}>
        <View style={styles.cardContainer}>
          <View style={[{
            opacity: 0, pointerEvents: "none"
          }, styles.card]}>
            <Text style={[{ opacity: 0, pointerEvents: "none" }, styles.text]}>
              {isFlipped ? back : front}
            </Text>
          </View>

          <Animated.View style={[styles.front, styles.card, styles.absolute, flipToFrontStyle]}>
            <Text
              style={[styles.textFlip, styles.textFront]}
            >
              Front
            </Text>
            <Text style={[styles.text, styles.textFront]}>{front}</Text>
          </Animated.View>
          <Animated.View style={[styles.back, styles.card, styles.absolute, flipToBackStyle]}>
            <Text
              style={[styles.textFlip, styles.textBack]}
            >
              Back
            </Text>
            <Text style={[styles.text, styles.textBack]}>{back}</Text>
          </Animated.View>
        </View>
      </TouchableWithoutFeedback>
    </View>
  );
};

const { width, height } = Dimensions.get('screen');

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    flexGrow: 1,
    alignItems: 'center',
    width: '100%',

  },
  cardContainer: {
    width: '100%',

  },
  front: {
    backgroundColor: COLORS.white900,
  },
  back: {
    backgroundColor: COLORS.black500,
  },
  absolute: {
    position: 'absolute',
  },
  card: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-start',
    borderRadius: 5,
    backfaceVisibility: 'hidden',
    borderWidth: 1,
    paddingTop: 32,
    paddingBottom: 20,
    paddingHorizontal: 12,
    textAlign: 'justify',
    minHeight: 450
  },
  text: {
    fontSize: 19,
  },
  textFront: {
    color: COLORS.black500
  },
  textBack: {
    color: COLORS.white900
  },
  textFlip: {
    position: "absolute",
    top: 10,
    fontSize: 16,
    fontWeight: 'bold'
  }
});