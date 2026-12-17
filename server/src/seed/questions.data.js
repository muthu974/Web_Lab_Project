/**
 * Curated global trivia question bank for BrainBlitz.
 * 105 questions total: 15 per subject (5 Easy, 5 Medium, 5 Hard) across 7 subjects.
 */

export const QUESTIONS = [
  // =========================================================================
  // GENERAL KNOWLEDGE (15: 5 Easy, 5 Medium, 5 Hard)
  // =========================================================================
  {
    prompt: "How many days are there in a standard non-leap year?",
    options: ["364", "365", "366", "360"],
    correctIndex: 1,
    subject: "General Knowledge",
    difficulty: "Easy",
    explanation:
      "A common year in the Gregorian calendar has 365 days, divided into 12 months. Leap years add an extra day in February, bringing the total to 366.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which animal is known as the 'Ship of the Desert'?",
    options: ["Horse", "Camel", "Donkey", "Llama"],
    correctIndex: 1,
    subject: "General Knowledge",
    difficulty: "Easy",
    explanation:
      "Camels are called the 'Ship of the Desert' because they can travel long distances across arid terrain while carrying heavy loads. Their wide, padded feet and water-conserving physiology make them well suited to sand.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What are the three primary colors in traditional RYB painting?",
    options: [
      "Red, green, and blue",
      "Cyan, magenta, and yellow",
      "Red, yellow, and blue",
      "Orange, green, and purple",
    ],
    correctIndex: 2,
    subject: "General Knowledge",
    difficulty: "Easy",
    explanation:
      "In traditional subtractive color theory used in painting, red, yellow, and blue are treated as the three primary colors. Mixing pairs of them produces the secondary colors orange, green, and violet.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which instrument has 88 keys on a standard modern model?",
    options: ["Accordion", "Harpsichord", "Pipe organ", "Piano"],
    correctIndex: 3,
    subject: "General Knowledge",
    difficulty: "Easy",
    explanation:
      "A standard modern piano has 88 keys: 52 white keys and 36 black keys spanning seven octaves plus a minor third. Steinway standardized this layout in the late 19th century.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which fruit is traditionally used to make guacamole?",
    options: ["Avocado", "Mango", "Lime", "Cucumber"],
    correctIndex: 0,
    subject: "General Knowledge",
    difficulty: "Easy",
    explanation:
      "Guacamole is an avocado-based dip that originated in Mesoamerica with the Aztecs. Botanically, the avocado is a large berry containing a single seed.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "In the NATO phonetic alphabet, what code word represents the letter 'K'?",
    options: ["King", "Kilo", "Kappa", "Knight"],
    correctIndex: 1,
    subject: "General Knowledge",
    difficulty: "Medium",
    explanation:
      "The International Civil Aviation Organization and NATO standardized 'Kilo' for the letter K in 1956. Clear phonetic words prevent misunderstandings over noisy radio channels.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is the national currency of Switzerland?",
    options: ["Euro", "Swiss Krone", "Swiss Franc", "Swiss Mark"],
    correctIndex: 2,
    subject: "General Knowledge",
    difficulty: "Medium",
    explanation:
      "Switzerland and Liechtenstein use the Swiss franc (CHF) as their official currency. Although surrounded by Eurozone countries, Switzerland is not a member of the European Union.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which chess piece can only move diagonally?",
    options: ["Rook", "Knight", "Bishop", "Queen"],
    correctIndex: 2,
    subject: "General Knowledge",
    difficulty: "Medium",
    explanation:
      "A bishop moves any number of vacant squares diagonally, meaning each bishop stays on either light or dark squares for the entire game. A queen can move diagonally too, but also vertically and horizontally.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which gemstone is the hardest naturally occurring mineral on the Mohs scale?",
    options: ["Corundum", "Quartz", "Topaz", "Diamond"],
    correctIndex: 3,
    subject: "General Knowledge",
    difficulty: "Medium",
    explanation:
      "Diamond scores a 10 at the top of the Mohs scale of mineral hardness because of its strong tetrahedral carbon lattice. Corundum (ruby and sapphire) ranks second among common minerals at 9.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "In a standard deck of 52 playing cards, how many face cards are there in total?",
    options: ["12", "16", "8", "10"],
    correctIndex: 0,
    subject: "General Knowledge",
    difficulty: "Medium",
    explanation:
      "There are 12 face (court) cards in a standard 52-card deck: a Jack, Queen, and King in each of the four suits. Aces are normally not counted as face cards.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which ancient board game uses black and white 'stones' placed on intersections of a 19x19 grid?",
    options: ["Xiangqi", "Go", "Shogi", "Mancala"],
    correctIndex: 1,
    subject: "General Knowledge",
    difficulty: "Hard",
    explanation:
      "Go (known as Weiqi in China and Baduk in Korea) originated in ancient China over 2,500 years ago. Players take turns placing stones on grid intersections to surround more territory than their opponent.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What does the 'ISO' acronym stand for in international standards?",
    options: [
      "International Standards Office",
      "Integrated System Operations",
      "International Organization for Standardization",
      "Industrial Safety Order",
    ],
    correctIndex: 2,
    subject: "General Knowledge",
    difficulty: "Hard",
    explanation:
      "The International Organization for Standardization chose the short form 'ISO' from the Greek word 'isos', meaning equal, so it would remain identical across languages rather than varying as an acronym.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "In typography, what is the name for the small decorative stroke attached to the end of a letter's main stroke?",
    options: ["Kerning", "Ascender", "Ligature", "Serif"],
    correctIndex: 3,
    subject: "General Knowledge",
    difficulty: "Hard",
    explanation:
      "A serif is a small line or flourish attached to the end of a larger stroke in a letter or symbol. Typefaces without these strokes are called sans-serif ('without serif').",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which Nobel Prize category was NOT established in Alfred Nobel's 1895 will?",
    options: ["Economic Sciences", "Literature", "Physics", "Physiology or Medicine"],
    correctIndex: 0,
    subject: "General Knowledge",
    difficulty: "Hard",
    explanation:
      "Alfred Nobel's will established five prizes: Physics, Chemistry, Physiology or Medicine, Literature, and Peace. The Sveriges Riksbank Prize in Economic Sciences in Memory of Alfred Nobel was added later in 1968.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "In traditional Japanese paper folding, what is the technique called when cuts and glue are used alongside folding?",
    options: ["Ikebana", "Kirigami", "Kintsugi", "Bonsai"],
    correctIndex: 1,
    subject: "General Knowledge",
    difficulty: "Hard",
    explanation:
      "Kirigami comes from the Japanese words 'kiru' (to cut) and 'kami' (paper), distinguishing it from origami ('ori', to fold). Artists use precise cuts and folds to create intricate pop-up and architectural forms.",
    isCustom: false,
    scope: "global",
  },

  // =========================================================================
  // SCIENCE (15: 5 Easy, 5 Medium, 5 Hard)
  // =========================================================================
  {
    prompt: "What is the chemical symbol for water?",
    options: ["HO2", "H2O", "O2H", "H2O2"],
    correctIndex: 1,
    subject: "Science",
    difficulty: "Easy",
    explanation:
      "A water molecule consists of two hydrogen atoms covalently bonded to one oxygen atom, written as H2O. H2O2 is hydrogen peroxide, a very different compound.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which planet in our solar system is closest to the Sun?",
    options: ["Venus", "Mars", "Mercury", "Earth"],
    correctIndex: 2,
    subject: "Science",
    difficulty: "Easy",
    explanation:
      "Mercury orbits at an average distance of about 58 million kilometers from the Sun, making it the innermost planet. Despite being closest, Venus is hotter on average due to its dense greenhouse atmosphere.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which gas do plants primarily absorb from the air for photosynthesis?",
    options: ["Carbon dioxide", "Nitrogen", "Oxygen", "Argon"],
    correctIndex: 0,
    subject: "Science",
    difficulty: "Easy",
    explanation:
      "Plants take in carbon dioxide through tiny leaf pores called stomata and combine it with water using sunlight energy to produce glucose and oxygen.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What force pulls objects toward the center of the Earth?",
    options: ["Magnetism", "Friction", "Gravity", "Inertia"],
    correctIndex: 2,
    subject: "Science",
    difficulty: "Easy",
    explanation:
      "Gravity is the attractive force between objects with mass. Near Earth's surface, gravity accelerates freely falling objects at roughly 9.8 meters per second squared.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which organ pumps blood throughout the human body?",
    options: ["Liver", "Lung", "Kidney", "Heart"],
    correctIndex: 3,
    subject: "Science",
    difficulty: "Easy",
    explanation:
      "The heart is a muscular four-chambered organ that circulates oxygenated blood to body tissues and sends deoxygenated blood to the lungs. An average adult heart beats roughly 60 to 100 times per minute at rest.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is the chemical symbol for gold on the periodic table?",
    options: ["Gd", "Ag", "Au", "Go"],
    correctIndex: 2,
    subject: "Science",
    difficulty: "Medium",
    explanation:
      "The symbol Au comes from 'aurum', the Latin word for gold. Silver's symbol Ag similarly derives from its Latin name 'argentum'.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which organelle is commonly called the powerhouse of a eukaryotic cell because it generates most of its ATP?",
    options: ["Mitochondrion", "Ribosome", "Golgi apparatus", "Lysosome"],
    correctIndex: 0,
    subject: "Science",
    difficulty: "Medium",
    explanation:
      "Mitochondria carry out aerobic respiration, converting nutrients into adenosine triphosphate (ATP), the cell's main energy currency. They even retain a small circular genome of their own.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "At standard atmospheric pressure, at what temperature Celsius does pure water boil?",
    options: ["90 °C", "100 °C", "112 °C", "212 °C"],
    correctIndex: 1,
    subject: "Science",
    difficulty: "Medium",
    explanation:
      "Pure water boils at 100 °C (212 °F) at 1 atmosphere of pressure, roughly sea level. At higher altitudes where air pressure is lower, water boils at a lower temperature.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which blood type is known as the universal red-blood-cell donor in emergency transfusions?",
    options: ["AB positive", "O positive", "A negative", "O negative"],
    correctIndex: 3,
    subject: "Science",
    difficulty: "Medium",
    explanation:
      "Type O-negative red blood cells lack A, B, and Rh(D) surface antigens, so they do not trigger severe immune reactions in recipients of other blood types. Conversely, AB-positive individuals are universal red-cell recipients.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is the most abundant gas in Earth's atmosphere?",
    options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"],
    correctIndex: 1,
    subject: "Science",
    difficulty: "Medium",
    explanation:
      "Dry air in Earth's atmosphere is composed of roughly 78% nitrogen, 21% oxygen, 0.9% argon, and trace amounts of other gases including carbon dioxide.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which subatomic particle carries no electric charge and resides in the atomic nucleus?",
    options: ["Proton", "Electron", "Neutron", "Positron"],
    correctIndex: 2,
    subject: "Science",
    difficulty: "Hard",
    explanation:
      "Discovered by James Chadwick in 1932, the neutron is electrically neutral and shares the atomic nucleus with positively charged protons. Varying neutron counts produce different isotopes of an element.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is the SI unit of electrical capacitance?",
    options: ["Henry", "Farad", "Tesla", "Weber"],
    correctIndex: 1,
    subject: "Science",
    difficulty: "Hard",
    explanation:
      "The farad (F), named after physicist Michael Faraday, measures a capacitor's ability to store electric charge per volt. Practical electronics usually use microfarads or picofarads because one farad is quite large.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which phase transition describes a solid changing directly into a gas without passing through a liquid phase?",
    options: ["Deposition", "Condensation", "Sublimation", "Vaporization"],
    correctIndex: 2,
    subject: "Science",
    difficulty: "Hard",
    explanation:
      "Sublimation occurs when molecules at the surface of a solid gain enough energy to escape directly into gas, as dry ice (solid CO2) does at room pressure. The reverse process from gas directly to solid is deposition.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is the approximate speed of light in a vacuum?",
    options: [
      "299,792 kilometers per second",
      "150,000 kilometers per second",
      "299,792 meters per second",
      "1,080,000 kilometers per second",
    ],
    correctIndex: 0,
    subject: "Science",
    difficulty: "Hard",
    explanation:
      "Light travels through a vacuum at exactly 299,792,458 meters per second, or roughly 299,792 kilometers per second. Since 1983, the meter itself has been defined using this fundamental constant.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which scientist formulated the three laws of planetary motion showing that planets move in elliptical orbits?",
    options: ["Tycho Brahe", "Galileo Galilei", "Nicolaus Copernicus", "Johannes Kepler"],
    correctIndex: 3,
    subject: "Science",
    difficulty: "Hard",
    explanation:
      "Using Tycho Brahe's detailed astronomical observations, Johannes Kepler published his first two laws in 1609 and the third in 1619. His work later helped Isaac Newton derive universal gravitation.",
    isCustom: false,
    scope: "global",
  },

  // =========================================================================
  // HISTORY (15: 5 Easy, 5 Medium, 5 Hard)
  // =========================================================================
  {
    prompt: "Who was the first President of the United States?",
    options: ["Thomas Jefferson", "John Adams", "George Washington", "Benjamin Franklin"],
    correctIndex: 2,
    subject: "History",
    difficulty: "Easy",
    explanation:
      "George Washington was inaugurated as the first U.S. president in New York City on April 30, 1789. He served two terms and established many precedents for the executive branch.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "In which year did the Apollo 11 mission land the first humans on the Moon?",
    options: ["1965", "1969", "1971", "1973"],
    correctIndex: 1,
    subject: "History",
    difficulty: "Easy",
    explanation:
      "On July 20, 1969, NASA astronauts Neil Armstrong and Buzz Aldrin landed the Lunar Module Eagle on the Moon while Michael Collins orbited above. Armstrong became the first human to step onto the lunar surface hours later.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which ancient civilization built the pyramids of Giza?",
    options: ["Ancient Egypt", "Ancient Greece", "Mesopotamia", "The Roman Empire"],
    correctIndex: 0,
    subject: "History",
    difficulty: "Easy",
    explanation:
      "The Great Pyramids at Giza were constructed during Egypt's Old Kingdom around 2580–2510 BCE as royal tombs for Pharaohs Khufu, Khafre, and Menkaure. The Great Pyramid of Khufu is the oldest of the Seven Wonders of the Ancient World.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which ocean liner sank on its maiden voyage in April 1912 after striking an iceberg?",
    options: ["RMS Lusitania", "HMHS Britannic", "RMS Titanic", "SS Andrea Doria"],
    correctIndex: 2,
    subject: "History",
    difficulty: "Easy",
    explanation:
      "RMS Titanic struck an iceberg in the North Atlantic late on April 14, 1912, and sank early the next morning. More than 1,500 passengers and crew perished, prompting major reforms in maritime safety.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which European movement starting in the 14th century is known as a 'rebirth' of art, science, and classical learning?",
    options: ["The Enlightenment", "The Reformation", "The Industrial Revolution", "The Renaissance"],
    correctIndex: 3,
    subject: "History",
    difficulty: "Easy",
    explanation:
      "Beginning in Italy—especially Florence—in the 1300s, the Renaissance revived interest in Greek and Roman antiquity while spurring advances in perspective painting, anatomy, and literature.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "In which year did the Berlin Wall fall, symbolizing the end of the Cold War division of Germany?",
    options: ["1987", "1989", "1991", "1993"],
    correctIndex: 1,
    subject: "History",
    difficulty: "Medium",
    explanation:
      "On November 9, 1989, East German authorities announced that border crossings were open, leading crowds to dismantle sections of the Berlin Wall. East and West Germany formally reunified on October 3, 1990.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Who invented the movable-type printing press in Europe around the mid-15th century?",
    options: ["Johannes Gutenberg", "Martin Luther", "Galileo Galilei", "Erasmus of Rotterdam"],
    correctIndex: 0,
    subject: "History",
    difficulty: "Medium",
    explanation:
      "Around 1440–1450 in Mainz, Germany, Johannes Gutenberg combined metal movable type, oil-based ink, and a screw press to enable mass book production. His Gutenberg Bible was printed in the 1450s.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which South American empire was centered in the Andean capital of Cusco?",
    options: ["Maya", "Aztec", "Inca", "Olmec"],
    correctIndex: 2,
    subject: "History",
    difficulty: "Medium",
    explanation:
      "The Inca Empire (Tawantinsuyu) expanded from Cusco in modern-day Peru to become the largest empire in pre-Columbian America. It was renowned for its stone architecture, terraced farming, and extensive road network.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What 1215 English charter limited the king's power and established that even the monarch was subject to the law?",
    options: ["Bill of Rights", "Domesday Book", "Treaty of Verdun", "Magna Carta"],
    correctIndex: 3,
    subject: "History",
    difficulty: "Medium",
    explanation:
      "King John sealed Magna Carta at Runnymede in June 1215 under pressure from rebellious English barons. Its clauses protecting due process became foundational to constitutional law.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Who became the first female Prime Minister of the United Kingdom in 1979?",
    options: ["Theresa May", "Margaret Thatcher", "Angela Merkel", "Indira Gandhi"],
    correctIndex: 1,
    subject: "History",
    difficulty: "Medium",
    explanation:
      "Conservative leader Margaret Thatcher served as Prime Minister of the United Kingdom from 1979 to 1990, becoming the longest-serving British prime minister of the 20th century.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which battle in 1066 led to the Norman conquest of England?",
    options: ["Battle of Stamford Bridge", "Battle of Agincourt", "Battle of Hastings", "Battle of Bosworth Field"],
    correctIndex: 2,
    subject: "History",
    difficulty: "Hard",
    explanation:
      "On October 14, 1066, Duke William of Normandy defeated King Harold Godwinson at the Battle of Hastings. William was crowned King of England at Westminster Abbey on Christmas Day that year.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What was the name of the trade network linking East Asia, Central Asia, and the Mediterranean world for centuries?",
    options: ["The Silk Road", "The Amber Trail", "The Hanseatic League", "The Spice Triangle"],
    correctIndex: 0,
    subject: "History",
    difficulty: "Hard",
    explanation:
      "The Silk Road was a network of overland and maritime trade routes connecting Han-era China to Persia, India, and Rome. Besides silk and spices, it carried paper, gunpowder, religions, and scientific ideas.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which 1648 series of treaties ended the Thirty Years' War in Europe and helped define modern state sovereignty?",
    options: [
      "Treaty of Utrecht",
      "Treaty of Tordesillas",
      "Congress of Vienna",
      "Peace of Westphalia",
    ],
    correctIndex: 3,
    subject: "History",
    difficulty: "Hard",
    explanation:
      "Signed in Münster and Osnabrück in 1648, the Peace of Westphalia ended both the Thirty Years' War and the Eighty Years' War. It established principles of territorial sovereignty that shaped European diplomacy.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Who was the founder and first Great Khan of the Mongol Empire?",
    options: ["Kublai Khan", "Genghis Khan", "Tamerlane", "Attila"],
    correctIndex: 1,
    subject: "History",
    difficulty: "Hard",
    explanation:
      "Born as Temüjin, Genghis Khan united the nomadic tribes of the Mongolian steppe in 1206 and forged the largest contiguous land empire in history. His grandson Kublai Khan later founded the Yuan dynasty in China.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which ancient Mesopotamian king is famous for one of the earliest surviving written legal codes?",
    options: ["Hammurabi", "Nebuchadnezzar II", "Cyrus the Great", "Ashurbanipal"],
    correctIndex: 0,
    subject: "History",
    difficulty: "Hard",
    explanation:
      "Hammurabi ruled Babylon in the 18th century BCE and had his 282-law code inscribed on a black diorite stele. The stele is now preserved in the Louvre Museum in Paris.",
    isCustom: false,
    scope: "global",
  },

  // =========================================================================
  // GEOGRAPHY (15: 5 Easy, 5 Medium, 5 Hard)
  // =========================================================================
  {
    prompt: "Which is the largest ocean on Earth by surface area?",
    options: ["Atlantic Ocean", "Indian Ocean", "Pacific Ocean", "Arctic Ocean"],
    correctIndex: 2,
    subject: "Geography",
    difficulty: "Easy",
    explanation:
      "The Pacific Ocean covers roughly 165 million square kilometers—about one-third of Earth's surface and larger than all of Earth's landmasses combined.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is the capital city of France?",
    options: ["Lyon", "Paris", "Marseille", "Nice"],
    correctIndex: 1,
    subject: "Geography",
    difficulty: "Easy",
    explanation:
      "Paris is the capital and largest city of France, situated along the Seine River in the Île-de-France region.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "On which continent is Brazil located?",
    options: ["South America", "North America", "Africa", "Europe"],
    correctIndex: 0,
    subject: "Geography",
    difficulty: "Easy",
    explanation:
      "Brazil is the largest country in South America by both land area and population, covering nearly half of the continent.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which mountain is the tallest above sea level on Earth?",
    options: ["K2", "Kilimanjaro", "Mount Fuji", "Mount Everest"],
    correctIndex: 3,
    subject: "Geography",
    difficulty: "Easy",
    explanation:
      "Mount Everest in the Himalayas rises to an official elevation of 8,848.86 meters above sea level along the border between Nepal and the Tibet Autonomous Region of China.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which country is known as the 'Land of the Rising Sun'?",
    options: ["South Korea", "Thailand", "Japan", "Vietnam"],
    correctIndex: 2,
    subject: "Geography",
    difficulty: "Easy",
    explanation:
      "Japan's native name, Nihon or Nippon, literally translates to 'origin of the sun'. Its location east of mainland Asia inspired the traditional title.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is the capital city of Australia?",
    options: ["Sydney", "Melbourne", "Canberra", "Perth"],
    correctIndex: 2,
    subject: "Geography",
    difficulty: "Medium",
    explanation:
      "Canberra was purpose-built and selected in 1908 as Australia's federal capital as a compromise between rivals Sydney and Melbourne. It lies in the Australian Capital Territory.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which river flows directly through Cairo, the capital of Egypt?",
    options: ["The Nile", "The Euphrates", "The Congo", "The Tigris"],
    correctIndex: 0,
    subject: "Geography",
    difficulty: "Medium",
    explanation:
      "The Nile flows northward for roughly 6,650 kilometers through northeastern Africa, passing through Cairo before fanning out into the Nile Delta at the Mediterranean Sea.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which desert is the largest hot desert in the world?",
    options: ["Gobi Desert", "Kalahari Desert", "Arabian Desert", "Sahara Desert"],
    correctIndex: 3,
    subject: "Geography",
    difficulty: "Medium",
    explanation:
      "The Sahara spans about 9.2 million square kilometers across North Africa, making it the largest hot desert on Earth. Only the cold polar deserts of Antarctica and the Arctic are larger overall.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which European city is famously divided between Europe and Asia across the Bosphorus Strait?",
    options: ["Athens", "Istanbul", "Bucharest", "Baku"],
    correctIndex: 1,
    subject: "Geography",
    difficulty: "Medium",
    explanation:
      "Istanbul straddles the Bosphorus Strait, placing its historic European side in Thrace and its Asian side in Anatolia. It is Turkey's most populous city, though Ankara is the national capital.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which U.S. state is the largest by total land area?",
    options: ["Texas", "California", "Alaska", "Montana"],
    correctIndex: 2,
    subject: "Geography",
    difficulty: "Medium",
    explanation:
      "Alaska covers more than 1.7 million square kilometers, making it over twice the size of second-place Texas. Rhode Island is the smallest U.S. state by area.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which country has the most natural lakes in the world?",
    options: ["Finland", "Canada", "Russia", "United States"],
    correctIndex: 1,
    subject: "Geography",
    difficulty: "Hard",
    explanation:
      "Canada contains more than 60% of all natural lakes on Earth, with estimates exceeding 879,000 lakes of significant size, largely carved by Ice Age glaciers.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is the smallest independent country in the world by land area?",
    options: ["Monaco", "San Marino", "Nauru", "Vatican City"],
    correctIndex: 3,
    subject: "Geography",
    difficulty: "Hard",
    explanation:
      "Vatican City occupies just 0.49 square kilometers (about 49 hectares) enclosed within Rome, Italy. Monaco is the second smallest at roughly 2.08 square kilometers.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which African country is completely surrounded by a single other country, South Africa?",
    options: ["Lesotho", "Eswatini", "Botswana", "Malawi"],
    correctIndex: 0,
    subject: "Geography",
    difficulty: "Hard",
    explanation:
      "The Kingdom of Lesotho is an enclave completely encircled by South Africa, and it is also the only independent state in the world whose entire territory lies above 1,000 meters in elevation. Eswatini borders both South Africa and Mozambique.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is the deepest known point in Earth's oceans?",
    options: [
      "Puerto Rico Trench",
      "Java Trench",
      "Challenger Deep",
      "Tonga Trench",
    ],
    correctIndex: 2,
    subject: "Geography",
    difficulty: "Hard",
    explanation:
      "Challenger Deep, located at the southern end of the Mariana Trench in the western Pacific Ocean, reaches a depth of roughly 10,935 meters below sea level.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which strait separates Spain in Europe from Morocco in Africa?",
    options: [
      "Strait of Hormuz",
      "Strait of Gibraltar",
      "Strait of Messina",
      "Strait of Magellan",
    ],
    correctIndex: 1,
    subject: "Geography",
    difficulty: "Hard",
    explanation:
      "The Strait of Gibraltar connects the Atlantic Ocean to the Mediterranean Sea and narrows to about 14 kilometers between southern Spain and northern Morocco.",
    isCustom: false,
    scope: "global",
  },

  // =========================================================================
  // MATH (15: 5 Easy, 5 Medium, 5 Hard)
  // =========================================================================
  {
    prompt: "What is the value of 12 × 9?",
    options: ["96", "108", "112", "104"],
    correctIndex: 1,
    subject: "Math",
    difficulty: "Easy",
    explanation:
      "Multiplying 12 by 9 gives 108, which can also be computed as (12 × 10) − 12 = 120 − 12 = 108.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "How many degrees are in the interior angles of any triangle combined?",
    options: ["90°", "270°", "180°", "360°"],
    correctIndex: 2,
    subject: "Math",
    difficulty: "Easy",
    explanation:
      "In Euclidean geometry, the three interior angles of any triangle always sum to exactly 180 degrees.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is the only even prime number?",
    options: ["2", "4", "0", "6"],
    correctIndex: 0,
    subject: "Math",
    difficulty: "Easy",
    explanation:
      "A prime number has exactly two positive divisors: 1 and itself. Every even number greater than 2 is divisible by 2, leaving 2 as the sole even prime.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is 25% of 200?",
    options: ["25", "40", "75", "50"],
    correctIndex: 3,
    subject: "Math",
    difficulty: "Easy",
    explanation:
      "25% equals one-quarter (0.25), and 0.25 × 200 = 50.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is the perimeter of a square whose side length is 7 cm?",
    options: ["14 cm", "21 cm", "28 cm", "49 cm"],
    correctIndex: 2,
    subject: "Math",
    difficulty: "Easy",
    explanation:
      "A square has four equal sides, so its perimeter is 4 × 7 cm = 28 cm. Its area would be 7 × 7 = 49 square centimeters.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is the square root of 225?",
    options: ["13", "15", "17", "25"],
    correctIndex: 1,
    subject: "Math",
    difficulty: "Medium",
    explanation:
      "15 × 15 equals 225, so the principal square root of 225 is 15.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "If 3x + 7 = 22, what is the value of x?",
    options: ["5", "4", "6", "3"],
    correctIndex: 0,
    subject: "Math",
    difficulty: "Medium",
    explanation:
      "Subtracting 7 from both sides yields 3x = 15. Dividing both sides by 3 gives x = 5.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is the next number in the Fibonacci sequence: 1, 1, 2, 3, 5, 8, 13, ...?",
    options: ["18", "20", "21", "24"],
    correctIndex: 2,
    subject: "Math",
    difficulty: "Medium",
    explanation:
      "Each term in the Fibonacci sequence after the first two is the sum of the two preceding terms, so 8 + 13 = 21.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is the area of a triangle with a base of 10 units and a height of 6 units?",
    options: ["60 square units", "16 square units", "32 square units", "30 square units"],
    correctIndex: 3,
    subject: "Math",
    difficulty: "Medium",
    explanation:
      "The area of a triangle is ½ × base × height. With base 10 and height 6, ½ × 10 × 6 = 30 square units.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "In a right triangle with legs of length 6 and 8, what is the length of the hypotenuse?",
    options: ["12", "10", "14", "9"],
    correctIndex: 1,
    subject: "Math",
    difficulty: "Medium",
    explanation:
      "By the Pythagorean theorem, c = √(6² + 8²) = √(36 + 64) = √100 = 10. This is a scaled 3-4-5 right triangle.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is the value of log₂(64)?",
    options: ["5", "6", "7", "8"],
    correctIndex: 1,
    subject: "Math",
    difficulty: "Hard",
    explanation:
      "The base-2 logarithm asks what power of 2 equals 64. Since 2⁶ = 64, log₂(64) = 6.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "How many distinct permutations can be made using all the letters of the word 'LEVEL'?",
    options: ["30", "60", "120", "20"],
    correctIndex: 0,
    subject: "Math",
    difficulty: "Hard",
    explanation:
      "The 5-letter word 'LEVEL' has two L's and two E's, so the number of distinct arrangements is 5! / (2! × 2!) = 120 / 4 = 30.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is the derivative of f(x) = x³ − 4x + 7 with respect to x?",
    options: ["3x² − 4x", "x² − 4", "3x² − 4", "3x³ − 4"],
    correctIndex: 2,
    subject: "Math",
    difficulty: "Hard",
    explanation:
      "Applying the power rule gives d/dx(x³) = 3x², d/dx(−4x) = −4, and the derivative of the constant 7 is 0, resulting in 3x² − 4.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "If you roll two fair six-sided dice, what is the probability that their sum equals 7?",
    options: ["1/12", "1/9", "5/36", "1/6"],
    correctIndex: 3,
    subject: "Math",
    difficulty: "Hard",
    explanation:
      "Out of 36 equally likely ordered pairs, 6 sum to 7: (1,6), (2,5), (3,4), (4,3), (5,2), and (6,1). Thus the probability is 6/36 = 1/6.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is the sum of the infinite geometric series 1 + 1/2 + 1/4 + 1/8 + ...?",
    options: ["2", "1.5", "4", "Infinity"],
    correctIndex: 0,
    subject: "Math",
    difficulty: "Hard",
    explanation:
      "An infinite geometric series with first term a = 1 and common ratio r = 1/2 (|r| < 1) converges to a / (1 − r) = 1 / (1 − 1/2) = 2.",
    isCustom: false,
    scope: "global",
  },

  // =========================================================================
  // LITERATURE (15: 5 Easy, 5 Medium, 5 Hard)
  // =========================================================================
  {
    prompt: "Who wrote the tragedy 'Romeo and Juliet'?",
    options: ["Charles Dickens", "William Shakespeare", "Christopher Marlowe", "Jane Austen"],
    correctIndex: 1,
    subject: "Literature",
    difficulty: "Easy",
    explanation:
      "William Shakespeare wrote 'Romeo and Juliet' early in his career around 1595. The play tells the story of two young lovers from rival Veronese families, the Montagues and Capulets.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "In George Orwell's novel '1984', what is the name of the totalitarian state's watchful leader figure?",
    options: ["Big Brother", "The Grand Inquisitor", "O'Brien", "The Director"],
    correctIndex: 0,
    subject: "Literature",
    difficulty: "Easy",
    explanation:
      "Posters across Oceania bear the caption 'BIG BROTHER IS WATCHING YOU,' symbolizing constant state surveillance and propaganda in Orwell's 1949 dystopian classic.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which detective lives at 221B Baker Street in London?",
    options: ["Hercule Poirot", "Philip Marlowe", "Sherlock Holmes", "Sam Spade"],
    correctIndex: 2,
    subject: "Literature",
    difficulty: "Easy",
    explanation:
      "Arthur Conan Doyle's consulting detective Sherlock Holmes shares lodgings at 221B Baker Street with his friend and chronicler, Dr. John Watson.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Who wrote 'Pride and Prejudice'?",
    options: ["Charlotte Brontë", "Mary Shelley", "Emily Brontë", "Jane Austen"],
    correctIndex: 3,
    subject: "Literature",
    difficulty: "Easy",
    explanation:
      "Published in 1813, Jane Austen's 'Pride and Prejudice' follows Elizabeth Bennet and Fitzwilliam Darcy while satirizing class and marriage norms in Regency England.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "In Herman Melville's 'Moby-Dick', what kind of creature is Moby Dick?",
    options: ["A giant squid", "A white whale", "A great white shark", "A sea serpent"],
    correctIndex: 1,
    subject: "Literature",
    difficulty: "Easy",
    explanation:
      "Moby Dick is a massive white sperm whale obsessively pursued by Captain Ahab of the whaling ship Pequod.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Who wrote the dystopian novel 'Fahrenheit 451', where 'firemen' burn books?",
    options: ["Ray Bradbury", "Aldous Huxley", "Isaac Asimov", "Kurt Vonnegut"],
    correctIndex: 0,
    subject: "Literature",
    difficulty: "Medium",
    explanation:
      "Ray Bradbury published 'Fahrenheit 451' in 1953, portraying protagonist Guy Montag, a fireman who begins reading the books he is ordered to destroy.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "In Homer's 'The Odyssey', what is the name of Odysseus's faithful wife waiting in Ithaca?",
    options: ["Helen", "Cassandra", "Penelope", "Andromache"],
    correctIndex: 2,
    subject: "Literature",
    difficulty: "Medium",
    explanation:
      "Penelope fends off over a hundred suitors during Odysseus's twenty-year absence, famously delaying them by weaving and secretly unweaving a burial shroud.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which novel begins with the line 'It was the best of times, it was the worst of times'?",
    options: ["Great Expectations", "A Tale of Two Cities", "Oliver Twist", "David Copperfield"],
    correctIndex: 1,
    subject: "Literature",
    difficulty: "Medium",
    explanation:
      "Charles Dickens opens his 1859 historical novel 'A Tale of Two Cities' with that famous contrast, setting the story in London and Paris before and during the French Revolution.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which American author wrote 'The Great Gatsby'?",
    options: ["Ernest Hemingway", "John Steinbeck", "William Faulkner", "F. Scott Fitzgerald"],
    correctIndex: 3,
    subject: "Literature",
    difficulty: "Medium",
    explanation:
      "F. Scott Fitzgerald published 'The Great Gatsby' in 1925, using narrator Nick Carraway to examine wealth, illusion, and the Jazz Age through Jay Gatsby's pursuit of Daisy Buchanan.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "In Mary Shelley's 'Frankenstein', what is the first name of the scientist who creates the creature?",
    options: ["Henry", "Victor", "Robert", "Arthur"],
    correctIndex: 1,
    subject: "Literature",
    difficulty: "Medium",
    explanation:
      "Victor Frankenstein is the ambitious Genevan natural philosopher who animates the creature—who itself remains unnamed throughout Shelley's 1818 novel.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Who wrote the 1967 magical-realist masterpiece 'One Hundred Years of Solitude'?",
    options: [
      "Gabriel García Márquez",
      "Jorge Luis Borges",
      "Mario Vargas Llosa",
      "Isabel Allende",
    ],
    correctIndex: 0,
    subject: "Literature",
    difficulty: "Hard",
    explanation:
      "Colombian Nobel laureate Gabriel García Márquez chronicled seven generations of the Buendía family in the fictional town of Macondo in 'One Hundred Years of Solitude'.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "In Dante Alighieri's 'Divine Comedy', which Roman poet guides Dante through Hell and Purgatory?",
    options: ["Ovid", "Horace", "Virgil", "Cicero"],
    correctIndex: 2,
    subject: "Literature",
    difficulty: "Hard",
    explanation:
      "Virgil, author of the 'Aeneid', acts as Dante's guide through the Inferno and Purgatorio, symbolizing human reason before Beatrice leads Dante into Paradise.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which Russian author wrote 'Crime and Punishment'?",
    options: ["Leo Tolstoy", "Anton Chekhov", "Ivan Turgenev", "Fyodor Dostoevsky"],
    correctIndex: 3,
    subject: "Literature",
    difficulty: "Hard",
    explanation:
      "Fyodor Dostoevsky published 'Crime and Punishment' in 1866, exploring guilt, morality, and redemption through the impoverished former student Rodion Raskolnikov.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is the subtitle of Mary Shelley's 'Frankenstein'?",
    options: [
      "The Modern Prometheus",
      "The Vampyre of Geneva",
      "A Tale of Science",
      "The New Adam",
    ],
    correctIndex: 0,
    subject: "Literature",
    difficulty: "Hard",
    explanation:
      "The full title is 'Frankenstein; or, The Modern Prometheus', referencing the Greek Titan Prometheus who shaped humanity and stole fire from the gods.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which poet wrote 'The Waste Land' (1922), a landmark work of modernist literature?",
    options: ["W. B. Yeats", "T. S. Eliot", "Ezra Pound", "Wallace Stevens"],
    correctIndex: 1,
    subject: "Literature",
    difficulty: "Hard",
    explanation:
      "T. S. Eliot published 'The Waste Land' in 1922, weaving fragmented voices, literary allusions, and post-World War I disillusionment into a five-part poem.",
    isCustom: false,
    scope: "global",
  },

  // =========================================================================
  // COMPUTER SCIENCE (15: 5 Easy, 5 Medium, 5 Hard)
  // =========================================================================
  {
    prompt: "How many bits make up one byte?",
    options: ["4", "8", "16", "32"],
    correctIndex: 1,
    subject: "Computer Science",
    difficulty: "Easy",
    explanation:
      "A standard byte consists of 8 bits, allowing it to represent 2⁸ = 256 distinct binary values (such as integers from 0 to 255).",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What does 'HTML' stand for in web development?",
    options: [
      "Hyperlinks and Text Markup Language",
      "High Transfer Machine Language",
      "HyperText Markup Language",
      "Home Tool Markup Language",
    ],
    correctIndex: 2,
    subject: "Computer Science",
    difficulty: "Easy",
    explanation:
      "HTML stands for HyperText Markup Language, the standard markup language used to structure content and links on web pages.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which data structure operates on a Last-In, First-Out (LIFO) principle?",
    options: ["Stack", "Queue", "Hash table", "Binary tree"],
    correctIndex: 0,
    subject: "Computer Science",
    difficulty: "Easy",
    explanation:
      "In a stack, elements are pushed onto and popped from the top, so the most recently added item is removed first. Queues, by contrast, follow First-In, First-Out (FIFO).",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is the binary representation of the decimal number 10?",
    options: ["1001", "1100", "1011", "1010"],
    correctIndex: 3,
    subject: "Computer Science",
    difficulty: "Easy",
    explanation:
      "In base 2, 1010 represents (1 × 8) + (0 × 4) + (1 × 2) + (0 × 1) = 8 + 2 = 10.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which HTTP status code indicates that a requested resource was not found on the server?",
    options: ["200", "401", "404", "500"],
    correctIndex: 2,
    subject: "Computer Science",
    difficulty: "Easy",
    explanation:
      "HTTP 404 Not Found means the server understood the request but could not find a current representation for the target resource. Status 200 means OK, 401 means Unauthorized, and 500 means Internal Server Error.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is the worst-case time complexity of binary search on a sorted array of n elements?",
    options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
    correctIndex: 1,
    subject: "Computer Science",
    difficulty: "Medium",
    explanation:
      "Binary search halves the remaining search interval on every comparison, requiring at most ⌊log₂(n)⌋ + 1 steps to find a target or determine it is absent.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which SQL keyword is used to combine rows from two or more tables based on a related column?",
    options: ["JOIN", "GROUP BY", "UNION", "DISTINCT"],
    correctIndex: 0,
    subject: "Computer Science",
    difficulty: "Medium",
    explanation:
      "The JOIN clause (such as INNER JOIN or LEFT JOIN) matches rows across tables using a join condition on related columns. UNION instead stacks result sets with matching columns vertically.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which port number is the default for HTTPS traffic?",
    options: ["22", "80", "443", "8080"],
    correctIndex: 2,
    subject: "Computer Science",
    difficulty: "Medium",
    explanation:
      "HTTPS (HTTP over TLS) uses TCP port 443 by default, whereas unencrypted HTTP defaults to port 80 and SSH defaults to port 22.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "In Git, which command creates a new local copy of a remote repository?",
    options: ["git fork", "git init", "git fetch", "git clone"],
    correctIndex: 3,
    subject: "Computer Science",
    difficulty: "Medium",
    explanation:
      "'git clone <url>' downloads a remote repository's history, sets up the 'origin' remote, and checks out the default branch into a working directory.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Who is widely credited as the first computer programmer for writing an algorithm for Charles Babbage's Analytical Engine?",
    options: ["Grace Hopper", "Ada Lovelace", "Margaret Hamilton", "Alan Turing"],
    correctIndex: 1,
    subject: "Computer Science",
    difficulty: "Medium",
    explanation:
      "In her 1843 notes on Luigi Menabrea's paper about the Analytical Engine, Ada Lovelace published a step-by-step method to compute Bernoulli numbers, recognizing that machines could manipulate symbols beyond pure arithmetic.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which graph traversal algorithm guarantees finding the shortest path in terms of edge count in an unweighted graph?",
    options: [
      "Breadth-First Search (BFS)",
      "Depth-First Search (DFS)",
      "Topological Sort",
      "Kruskal's Algorithm",
    ],
    correctIndex: 0,
    subject: "Computer Science",
    difficulty: "Hard",
    explanation:
      "Breadth-First Search explores vertices in increasing order of distance (number of edges) from the source, guaranteeing that the first time a node is reached, it is via a shortest unweighted path.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "In the CAP theorem for distributed systems, what three properties are traded off during a network partition?",
    options: [
      "Concurrency, Availability, Persistence",
      "Consistency, Atomicity, Performance",
      "Consistency, Availability, Partition Tolerance",
      "Cacheability, Availability, Parallelism",
    ],
    correctIndex: 2,
    subject: "Computer Science",
    difficulty: "Hard",
    explanation:
      "Formulated by Eric Brewer and proved by Gilbert and Lynch, the CAP theorem states that when a network partition (P) occurs, a distributed data store must choose between linearizable Consistency (C) and 100% Availability (A).",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "What is the average-case time complexity of inserting an element into a well-sized hash table?",
    options: ["O(log n)", "O(n)", "O(n log n)", "O(1)"],
    correctIndex: 3,
    subject: "Computer Science",
    difficulty: "Hard",
    explanation:
      "With a good hash function and a bounded load factor, computing a hash and placing an entry in its bucket takes O(1) expected time, though worst-case collisions can degrade to O(n).",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which synchronization mechanism uses a counter to control access to a shared resource by multiple threads?",
    options: ["Semaphore", "Deadlock", "Pipeline", "Spinlock"],
    correctIndex: 0,
    subject: "Computer Science",
    difficulty: "Hard",
    explanation:
      "Proposed by Edsger Dijkstra, a semaphore maintains an integer count with atomic wait (P) and signal (V) operations to permit up to N threads into a critical resource concurrently.",
    isCustom: false,
    scope: "global",
  },
  {
    prompt: "Which problem did Alan Turing prove undecidable in his landmark 1936 paper introducing Turing machines?",
    options: [
      "The Traveling Salesperson Problem",
      "The Halting Problem",
      "Boolean Satisfiability (SAT)",
      "Graph Isomorphism",
    ],
    correctIndex: 1,
    subject: "Computer Science",
    difficulty: "Hard",
    explanation:
      "Turing proved that no general algorithm can decide for every arbitrary program and input whether that program will eventually halt or run forever.",
    isCustom: false,
    scope: "global",
  },
];

export default QUESTIONS;
