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

          <Animated.View style={[styles.front, styles.card, flipToFrontStyle]}>
            <Text
              style={[styles.textFlip, styles.textFront]}
            >
              Front
            </Text>
            <Text style={[styles.text, styles.textFront]}>{front}</Text>
          </Animated.View>
          <Animated.View style={[styles.back, styles.card, flipToBackStyle]}>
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
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContainer: {
    width: '100%',

    minHeight: height / 2 + 80,
  },
  front: {
    backgroundColor: COLORS.white900,
  },
  back: {
    backgroundColor: COLORS.black500,
  },
  card: {
    width: '100%',

    minHeight: height / 2 + 80,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 5,
    position: 'absolute',
    backfaceVisibility: 'hidden',
    borderWidth: 1
  },
  text: {
    fontSize: 18,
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
  }
});