import json
import random

# Templates for procedural riddle generation
subjects = ["cat", "dog", "elephant", "bird", "fish", "lion", "tiger", "bear", "wolf", "fox"]
actions = ["running", "jumping", "sleeping", "eating", "playing", "swimming", "flying"]
places = ["house", "forest", "mountain", "river", "ocean", "desert", "city", "village"]
adjectives = ["big", "small", "fast", "slow", "happy", "sad", "angry", "scared"]

riddles = []
id_counter = 1

def generate_math_riddle():
    global id_counter
    a = random.randint(1, 50)
    b = random.randint(1, 50)
    operator = random.choice(["+", "-", "*"])
    
    if operator == "+":
        answer = a + b
        question = f"I am a number. If you add {b} to {a}, what do you get?"
    elif operator == "-":
        if a < b:
            a, b = b, a
        answer = a - b
        question = f"I am what's left when you take {b} away from {a}. What am I?"
    else:
        a = random.randint(2, 12)
        b = random.randint(2, 12)
        answer = a * b
        question = f"I am the product of {a} and {b}. What am I?"
        
    options = [str(answer), str(answer + random.randint(1, 5)), str(answer - random.randint(1, 5)), str(answer + random.randint(6, 10))]
    random.shuffle(options)
    
    riddle = {
        "id": id_counter,
        "question": question,
        "options": options,
        "answer": str(answer),
        "hint": f"It involves basic math with the numbers {a} and {b}.",
        "funFact": f"Math is a universal language! The number {answer} is special in its own way."
    }
    id_counter += 1
    return riddle

def generate_word_riddle():
    global id_counter
    word = random.choice(["apple", "banana", "orange", "grape", "melon", "car", "train", "plane", "boat", "bike"])
    letters = len(word)
    
    question = f"I am a word with {letters} letters. My first letter is '{word[0]}' and my last letter is '{word[-1]}'. What am I?"
    
    options = [word, random.choice(actions), random.choice(places), random.choice(subjects)]
    # Ensure options are unique
    options = list(set(options))
    while len(options) < 4:
        options.append(random.choice(["house", "mouse", "spouse", "blouse", "apple", "grape"]))
        options = list(set(options))
    random.shuffle(options)
    
    riddle = {
        "id": id_counter,
        "question": question,
        "options": options,
        "answer": word,
        "hint": f"Think about common things. It starts with {word[0]}.",
        "funFact": f"The word '{word}' has been used for centuries in English literature."
    }
    id_counter += 1
    return riddle

# Add some pre-defined classic riddles
classic_riddles = [
    {
        "question": "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?",
        "options": ["An echo", "A ghost", "The wind", "A whisper"],
        "answer": "An echo",
        "hint": "Think about sound bouncing back.",
        "funFact": "Echoes occur when sound waves hit a hard surface and reflect back to the listener."
    },
    {
        "question": "You measure my life in hours and I serve you by expiring. I'm quick when I'm thin and slow when I'm fat. The wind is my enemy. What am I?",
        "options": ["A candle", "A clock", "A shadow", "A pencil"],
        "answer": "A candle",
        "hint": "It provides light and melts over time.",
        "funFact": "The earliest known candles were made by the ancient Egyptians from beeswax."
    },
    {
        "question": "I have cities, but no houses. I have mountains, but no trees. I have water, but no fish. What am I?",
        "options": ["A map", "A globe", "A painting", "A photograph"],
        "answer": "A map",
        "hint": "You use it for navigation.",
        "funFact": "Cartography is the study and practice of making maps."
    },
    {
        "question": "What is seen in the middle of March and April that can't be seen at the beginning or end of either month?",
        "options": ["The letter 'R'", "Spring", "Rain", "A holiday"],
        "answer": "The letter 'R'",
        "hint": "Look closely at the spelling of the words.",
        "funFact": "The letter 'R' is the 18th letter of the English alphabet."
    },
    {
        "question": "You see a boat filled with people. It has not sunk, but when you look again you don't see a single person on the boat. Why?",
        "options": ["They are all married", "They are playing hide and seek", "They jumped out", "The boat is a ghost ship"],
        "answer": "They are all married",
        "hint": "Think about the word 'single'.",
        "funFact": "Wordplay is a common technique used in creating riddles to trick the listener."
    }
]

for cr in classic_riddles:
    cr["id"] = id_counter
    riddles.append(cr)
    id_counter += 1

# Generate enough riddles to reach > 1000
while len(riddles) < 1050:
    if random.choice([True, False]):
        riddles.append(generate_math_riddle())
    else:
        riddles.append(generate_word_riddle())

with open("riddles.json", "w") as f:
    json.dump(riddles, f, indent=4)

print(f"Generated {len(riddles)} riddles in riddles.json")
