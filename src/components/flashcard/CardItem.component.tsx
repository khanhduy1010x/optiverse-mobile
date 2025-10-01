import COLORS from '@/constants/colors.constant';
import { Flashcard, FlashcardDeck } from '@/domain/entities/Flashcard.entity';
import { formatElapsedTime } from '@/utils/flashcard/time.util';
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TouchableOpacityProps } from 'react-native';

interface DeckItemProps extends TouchableOpacityProps {
  item: FlashcardDeck;
  newCount: number;
  learningCount: number;
  reviewingCount: number;
}

export const DeckItem: React.FC<DeckItemProps> = ({ item, newCount, learningCount, reviewingCount, ...props }) => {
  const getNextReviewTime = () => {
    const currentTime = Date.now();
    const timeDifference = item.nextReview - currentTime;
    const second = Math.floor(timeDifference / 1000);
    return timeDifference > 0 ? formatElapsedTime(second) : 'Now';
  }

  return (
    <TouchableOpacity style={deckStyles.card} {...props}>
      <View style={deckStyles.cardHeader}>
        <Text style={deckStyles.title}>{item.title}</Text>
        <Text style={deckStyles.lastReview}>Next review: {getNextReviewTime()}</Text>
      </View>
      {/* <View style={deckStyles.cardFooter}>
        <View style={[deckStyles.footerItem, {
          backgroundColor: COLORS.red700
        }]}>
          <Text style={deckStyles.footerText}>{newCount} New</Text>
        </View>
        <View style={[deckStyles.footerItem, {
          backgroundColor: COLORS.green700
        }]}>
          <Text style={deckStyles.footerText}>{learningCount} Learning</Text>
        </View>
        <View style={[deckStyles.footerItem, {
          backgroundColor: COLORS.yellow700
        }]}>
          <Text style={deckStyles.footerText}>{reviewingCount} Reviewing</Text>
        </View>
      </View> */}
    </TouchableOpacity>
  );
};

interface FlashcardItemProps extends TouchableOpacityProps {
  item: Flashcard
}

export const FlashcardItem: React.FC<FlashcardItemProps> = ({ item, ...props }) => {

  return (
    <TouchableOpacity style={flashcardStyles.card} {...props}>
      <View style={flashcardStyles.container}>
        <Text style={flashcardStyles.front}>{item.front}</Text>
        <Text style={flashcardStyles.back}>{item.back}</Text>
      </View>
    </TouchableOpacity>
  );
};

const deckStyles = StyleSheet.create({
  card: {
    backgroundColor: 'transparent',
    borderRadius: 5,
    borderColor: COLORS.black500,
    borderWidth: 1,
    padding: 12,
    gap: 12
  },
  cardHeader: {
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    textTransform: 'capitalize'
  },
  lastReview: {
    fontSize: 12,
    color: 'gray',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerItem: {
    alignItems: 'center',
    borderRadius: 100,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 100
  },
  footerText: {
    fontSize: 12,
    color: COLORS.white900,
    fontWeight: 'bold'
  },
  addButton: {
    backgroundColor: '#007bff',
    borderRadius: 50,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    bottom: 10,
    right: 10,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
});

const flashcardStyles = StyleSheet.create({
  card: {
    backgroundColor: 'transparent',
    borderRadius: 5,
    borderColor: COLORS.black500,
    borderWidth: 1,
    padding: 12,
    gap: 12
  },
  container: {
    gap: 16
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    textTransform: 'capitalize'
  },
  front: {
    fontSize: 14,
    color: COLORS.black500,
    fontWeight: 'bold'
  },
  back: {
    fontSize: 12,
    color: COLORS.black300,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerItem: {
    alignItems: 'center',
    borderRadius: 100,
    paddingHorizontal: 8,
    paddingVertical: 4
  },
  footerText: {
    fontSize: 12,
    color: COLORS.white900,
    fontWeight: 'bold'
  },
  addButton: {
    backgroundColor: '#007bff',
    borderRadius: 50,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    bottom: 10,
    right: 10,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
});
