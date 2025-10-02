import { Header } from "@/components/common/Header/Header.component";
import { FlipCard } from "@/components/flashcard/FlipCard.component";
import COLORS from "@/constants/colors.constant";
import { Flashcard, FlashcardDeck, Grade } from "@/domain/entities/Flashcard.entity";
import { useFlashcard } from "@/hooks/database/useFlashcard";
import { reviewCard } from "@/utils/flashcard/spacedRepetition.algorithm";
import { formatElapsedTime } from "@/utils/flashcard/time.util";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useState } from "react";
import { TouchableOpacity, View, Text, StyleSheet, ScrollView } from "react-native";


export default function LearnFlashcard({ navigation, route }: any) {
  const { deckId } = route.params;
  const { getLearnList, reviewFlashcard } = useFlashcard(deckId);

  const [flashcards, setFlashcards] = useState<Flashcard[]>();
  const [currentFlashcard, setCurrentFlashcard] = useState<Flashcard>();
  const [currentIndex, setCurrentIndex] = useState<number>(0);


  const fetchDeck = async () => {
    const fc = await getLearnList(deckId);
    setFlashcards(fc);
    setCurrentIndex(0);
    setCurrentFlashcard(fc?.[0]);
  }

  useFocusEffect(
    useCallback(() => {
      // Hide tabbar when navigate Learn
      navigation.getParent()?.setOptions({
        tabBarStyle: { display: 'none' },
      });

      fetchDeck();

      // Show tabbar when not navigate anymore
      return () => {
        navigation.getParent()?.setOptions({
          tabBarStyle: { display: 'flex' },
        });
      };
    }, [navigation])
  );

  const goNext = () => {
    if (flashcards === undefined) {
      return;
    }

    setCurrentIndex(prev => prev + 1);
    setCurrentFlashcard((currentIndex + 1) < flashcards.length ? flashcards[currentIndex + 1] : undefined);
  }

  const submitReview = async (grade: Grade) => {
    if (currentFlashcard === undefined) {
      return;
    }

    const result = await reviewFlashcard(currentFlashcard, {
      grade
    })

    goNext()
  }

  const predictInterval = (flashcard: Flashcard, grade: Grade) => {
    const now = Date.now();

    const reviewed = reviewCard(flashcard, {
      grade,
      nowTs: now
    })

    return reviewed.intervalFormat
  }

  return (
    <View style={styles.container}>
      <Header title="Learn" hasBack={true}></Header>
      {
        currentFlashcard ?
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.buttons}>
              <TouchableOpacity style={[styles.button, { backgroundColor: COLORS.optionfc1 }]} onPress={() => submitReview(0)}>
                <Text style={[styles.buttonText, { color: COLORS.white900 }]}>Again</Text>
                <Text style={[styles.predictText, { color: COLORS.white900 }]}>{predictInterval(currentFlashcard, 0)}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, { backgroundColor: COLORS.optionfc2 }]} onPress={() => submitReview(1)}>
                <Text style={[styles.buttonText, { color: COLORS.white900 }]}>Hard</Text>
                <Text style={[styles.predictText, { color: COLORS.white900 }]}>{predictInterval(currentFlashcard, 1)}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, { backgroundColor: COLORS.optionfc3 }]} onPress={() => submitReview(2)}>
                <Text style={[styles.buttonText, { color: COLORS.white900 }]}>Fair</Text>
                <Text style={[styles.predictText, { color: COLORS.white900 }]}>{predictInterval(currentFlashcard, 2)}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, { backgroundColor: COLORS.optionfc4 }]} onPress={() => submitReview(3)}>
                <Text style={[styles.buttonText, { color: COLORS.white900 }]}>Good</Text>
                <Text style={[styles.predictText, { color: COLORS.white900 }]}>{predictInterval(currentFlashcard, 3)}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.button, { backgroundColor: COLORS.optionfc5 }]} onPress={() => submitReview(4)}>
                <Text style={[styles.buttonText, { color: COLORS.white900 }]}>Easy</Text>
                <Text style={[styles.predictText, { color: COLORS.white900 }]}>{predictInterval(currentFlashcard, 4)}</Text>
              </TouchableOpacity>
            </View>

            <FlipCard key={currentFlashcard.id} front={currentFlashcard.front} back={currentFlashcard.back} ></FlipCard>

          </ScrollView> :
          <View style={styles.content}>
            <Text style={styles.buttonText}>You learned every flashcards in the deck</Text>
          </View>
      }
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white900,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: COLORS.white900,
    gap: 20,
  },

  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  button: {
    padding: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    width: '18%',
    borderColor: COLORS.black200,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  buttonText: {
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  predictText: {
    fontSize: 10,
    textAlign: 'center',
  },
});