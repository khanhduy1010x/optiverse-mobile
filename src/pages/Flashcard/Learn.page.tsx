import { Header } from "@/components/common/Header/Header.component";
import { FlipCard } from "@/components/flashcard/FlipCard.component";
import COLORS from "@/constants/colors.constant";
import { Flashcard, FlashcardDeck, Grade } from "@/domain/entities/Flashcard.entity";
import { useFlashcard } from "@/hooks/database/useFlashcard";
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

  useFocusEffect(useCallback(() => {
    fetchDeck();
  }, []));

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

  return (
    <View style={styles.container}>
      <Header title="Learn" hasBack={true}></Header>
      {
        currentFlashcard ?
          <ScrollView contentContainerStyle={styles.content}>
            {/* <View style={styles.buttons}>
              <TouchableOpacity style={styles.button} onPress={() => submitReview(0)}>
                <Text style={styles.buttonText}>Again</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.button} onPress={() => submitReview(2)}>
                <Text style={styles.buttonText}>Hard</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.button} onPress={() => submitReview(4)}>
                <Text style={styles.buttonText}>Good</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.button} onPress={() => submitReview(5)}>
                <Text style={styles.buttonText}>Easy</Text>
              </TouchableOpacity>
            </View> */}


            <View style={{
              position: 'relative',
              backgroundColor: 'black'
            }}>
              <FlipCard front={currentFlashcard.front} back={currentFlashcard.back} ></FlipCard>
            </View>


            {/* <TouchableOpacity style={styles.card} onPress={handleFlip}>
              <Text
                style={{
                  position: "absolute",
                  top: 10,
                }}
              >
                {isFront ? 'Front' : 'Back'}
              </Text>
              <Text style={styles.cardText}>{isFront ? currentFlashcard.front : currentFlashcard.back}</Text>
            </TouchableOpacity> */}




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
  card: {
    width: '100%',
    minHeight: 300,
    justifyContent: 'center',
    alignItems: 'center',
    borderColor: COLORS.black500,
    borderRadius: 8,
    borderWidth: 1,
    position: 'relative',
    paddingVertical: 32,
    paddingHorizontal: 12
  },
  cardText: {
    fontSize: 18,
    textAlign: 'justify',

  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  button: {
    padding: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 5,
  },
  buttonText: {
    fontSize: 16,
    color: '#000',
  },
});