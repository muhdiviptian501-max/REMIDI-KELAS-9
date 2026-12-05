export type OptionKey = 'A' | 'B' | 'C' | 'D';

export interface DialogueLine {
  speaker: string;
  side: 'left' | 'right';
  text: string;
}

export interface JumbledSentence {
  label: string;
  text: string;
}

export interface Passage {
  id: string;
  type: 'article' | 'dialogue' | 'dialogue_cloze' | 'cloze' | 'jumbled' | 'poem';
  instruction: string;
  title: string;
  paragraphs?: string[];
  lines?: DialogueLine[];
  poemLines?: string[];
  sentences?: JumbledSentence[];
  source?: string;
}

export interface Question {
  id: number;
  mission: 1 | 2 | 3;
  topic: string;
  passageId: string;
  quote?: string;
  highlightSentence?: string;
  clozeNumber?: number;
  question: string;
  options: Record<OptionKey, string>;
  answer: OptionKey;
  explanation: string;
  vocab: string;
}

export interface MissionMeta {
  id: 'all' | '1' | '2' | '3';
  label: string;
  subtitle: string;
  range: [number, number];
  count: number;
  examMinutes: number;
  desc: string;
}

export const PASSAGES: Record<string, Passage> = {
  bekantan: {
    id: 'bekantan',
    type: 'article',
    instruction: 'Read the text to answer questions number 1 - 3!',
    title: 'The Long-Nosed Monkey',
    paragraphs: [
      'The long-nosed monkey, locally known as bekantan, is a unique primate native to the island of Borneo. It has a large nose, reddish-brown fur, and a long tail. Male bekantans usually have larger noses than females.',
      'Bekantans mostly live in mangrove forests, riverbanks, and lowland forests. They are good swimmers and can cross rivers to find food or escape from danger. Their diet mainly consists of young leaves, fruits, and seeds.',
      'Unfortunately, the number of bekantans has decreased because their natural habitats are being destroyed. Forest fires, land conversion, and human activities can threaten their survival. Therefore, protecting mangrove forests and other natural habitats is important for the future of this unique animal.'
    ]
  },
  dialogue_bekantan: {
    id: 'dialogue_bekantan',
    type: 'dialogue',
    instruction: 'The dialogue for number 4 - 5.',
    title: 'Rani & Dika — Talking About Bekantan',
    lines: [
      { speaker: 'Rani', side: 'left', text: 'Look at this picture, Dika. Do you know what animal it is?' },
      { speaker: 'Dika', side: 'right', text: 'Yes. It is a bekantan, or a long-nosed monkey.' },
      { speaker: 'Rani', side: 'left', text: 'Why does it have such a large nose?' },
      { speaker: 'Dika', side: 'right', text: 'The large nose is one of its most distinctive physical features, especially in males.' },
      { speaker: 'Rani', side: 'left', text: 'Where can we find this animal?' },
      { speaker: 'Dika', side: 'right', text: 'It is native to Borneo. It usually lives in mangrove forests and areas near rivers.' },
      { speaker: 'Rani', side: 'left', text: 'What does it eat?' },
      { speaker: 'Dika', side: 'right', text: 'It mainly eats young leaves, fruits, and seeds.' },
      { speaker: 'Rani', side: 'left', text: 'Is its population safe?' },
      { speaker: 'Dika', side: 'right', text: 'Not really. Habitat destruction has become one of the threats to its survival.' },
      { speaker: 'Rani', side: 'left', text: 'So, protecting its habitat is important.' },
      { speaker: 'Dika', side: 'right', text: 'Exactly. If the forests disappear, bekantans may lose their food and shelter.' }
    ]
  },
  orangutan: {
    id: 'orangutan',
    type: 'article',
    instruction: 'Read the text to answer questions number 6 - 8!',
    title: 'The Orangutan',
    paragraphs: [
      'The orangutan is one of the most interesting animals in Indonesian wildlife. It is a great ape with reddish-brown fur and long arms. Orangutans are native to Indonesia and can be found mainly on the islands of Sumatra and Kalimantan.',
      'An orangutan has long, strong arms that help it move from one tree to another. It also has hands and feet that are useful for climbing. Orangutans spend much of their time in trees. They eat mainly fruits, leaves, bark, and sometimes insects.',
      'Orangutans are intelligent animals. They can use simple objects as tools to get food. Unfortunately, their population is threatened by habitat loss and illegal hunting. Therefore, protecting their natural habitat is important for their survival.'
    ]
  },
  gorilla: {
    id: 'gorilla',
    type: 'article',
    instruction: 'Read the text to answer questions number 9 - 10!',
    title: 'The Gorilla',
    paragraphs: [
      'A gorilla is a large and powerful great ape. Most gorillas have black or dark grey fur. They have strong arms, broad chests, and large hands. Gorillas usually live in groups called troops.',
      'Gorillas mainly eat plants, including leaves, stems, fruits, and roots. They spend much of their time on the ground, although they can climb trees. A male gorilla is usually larger than a female. An adult male may develop a patch of silver hair on its back, so it is often called a silverback.',
      'Gorillas are generally peaceful animals, but they can become defensive when they feel threatened. They communicate with one another through sounds, body movements, and facial expressions.'
    ]
  },
  cendrawasih: {
    id: 'cendrawasih',
    type: 'article',
    instruction: 'Read the text to answer questions number 11 - 12!',
    title: 'The Cendrawasih',
    paragraphs: [
      "The cendrawasih, also known as the bird-of-paradise, is one of Indonesia's most beautiful birds. It is especially associated with Papua and several surrounding islands. Different species of cendrawasih can be found in forests, particularly in areas with tall trees.",
      'A cendrawasih has colorful feathers, a small head, and a strong beak. In some species, the male has long and bright feathers that are used during courtship. The beautiful feathers are displayed to attract a female.',
      'Cendrawasih birds mainly eat fruits, insects, and other small creatures. Their food is usually found in trees and forest vegetation. They are also important for the forest ecosystem because they help spread seeds when they eat fruits.',
      'Unfortunately, cendrawasih populations can be threatened by habitat destruction and illegal hunting. Their natural habitats need to be protected so that these beautiful birds can survive. Conservation programs are carried out to protect the birds and their forests.'
    ]
  },
  lovebirds_cloze: {
    id: 'lovebirds_cloze',
    type: 'cloze',
    instruction: 'Complete the text for numbers 14 - 16!',
    title: 'Lovebirds',
    paragraphs: [
      'Lovebirds are small, colorful parrots that are popular as pet birds. They are called lovebirds because they often form strong {{14}} with their partners. These birds are native to Africa, but they are now kept as pets in many countries.',
      'Lovebirds have short tails, strong beaks, and colorful {{15}}. Depending on the species, their feathers can be green, yellow, blue, orange, or a combination of several colors. Their strong beaks help them to crack seeds and fruits.',
      'Although lovebirds are small, they have active personalities. Their social behavior and beautiful appearance make them {{16}} pets for many bird lovers.'
    ]
  },
  dialogue_bromo: {
    id: 'dialogue_bromo',
    type: 'dialogue',
    instruction: 'Read the dialoq to answer questions number 17 - 19!',
    title: 'Rani & Dika — Trip to Bromo',
    lines: [
      { speaker: 'Rani', side: 'left', text: 'Hi, Dika. Where did you go last weekend?' },
      { speaker: 'Dika', side: 'right', text: 'I went to Bromo Tengger Semeru National Park with my family.' },
      { speaker: 'Rani', side: 'left', text: 'Really? What did you do there?' },
      { speaker: 'Dika', side: 'right', text: 'We left Jember at midnight to avoid traffic and arrived at the viewpoint before sunrise.' },
      { speaker: 'Rani', side: 'left', text: 'What did you see there?' },
      { speaker: 'Dika', side: 'right', text: 'We watched the sunrise and saw Mount Bromo, Mount Batok, and Mount Semeru from a distance.' },
      { speaker: 'Rani', side: 'left', text: 'That sounds amazing! Did you go to the crater?' },
      { speaker: 'Dika', side: 'right', text: 'Yes. After watching the sunrise, we went to the Bromo crater. We walked part of the way and then climbed the stairs to the crater.' }
    ]
  },
  jumbled_20: {
    id: 'jumbled_20',
    type: 'jumbled',
    instruction: 'Arrange the following sentences into a logical sequence!',
    title: 'Kalimat Acak — Nomor 20',
    sentences: [
      { label: '1.', text: 'We stopped for a while and took some pictures.' },
      { label: '2.', text: 'When we arrived at the viewpoint, the weather was very cold.' },
      { label: '3.', text: 'Last weekend, my family and I visited Bromo Tengger Semeru National Park.' },
      { label: '4.', text: 'We wore our jackets while waiting for the sunrise.' },
      { label: '5.', text: 'A few minutes later, the sun appeared behind the mountains.' }
    ]
  },
  jumbled_21: {
    id: 'jumbled_21',
    type: 'jumbled',
    instruction: 'Arrange the sentences into the best recount paragraph!',
    title: 'Kalimat Acak — Nomor 21',
    sentences: [
      { label: '1.', text: 'Unfortunately, we saw some rubbish near the path.' },
      { label: '2.', text: 'We decided to collect it before leaving the area.' },
      { label: '3.', text: 'Our teacher explained that visitors should protect the environment.' },
      { label: '4.', text: 'We put the rubbish into the proper bins.' },
      { label: '5.', text: 'We realized that small actions could help keep the national park clean.' }
    ]
  },
  gunung_gambir: {
    id: 'gunung_gambir',
    type: 'article',
    instruction: 'Read the text to answer questions number 22 - 24!',
    title: 'A Holiday at Gunung Gambir Tea Plantation',
    paragraphs: [
      'Last school holiday, my family and I visited Gunung Gambir Tea Plantation in Tanggul, Jember. We left home early in the morning because we wanted to enjoy the cool weather and beautiful scenery.',
      'When we arrived, we walked through the tea plantation and saw rows of green tea plants covering the hills. My father took several photographs of the scenery, while my mother bought some local tea products.',
      'After that, my brother and I followed a guide to learn how tea leaves were picked and processed. The guide explained that only certain leaves were selected for good-quality tea. We also watched some workers picking tea leaves carefully.',
      'Before going home, we sat in a small gazebo and drank a cup of warm tea. We talked about our favorite parts of the trip while enjoying the view of the green hills. It was a simple but unforgettable holiday experience.'
    ]
  },
  papuma_beach: {
    id: 'papuma_beach',
    type: 'article',
    instruction: 'Read the text to answer questions number 25 - 27!',
    title: 'My Holiday at the Beach',
    paragraphs: [
      "Last month, I spent my holiday at Papuma Beach with my cousins. We arrived there at around nine o'clock in the morning. The weather was sunny, and the sea looked beautiful.",
      'First, we walked along the beach and enjoyed the view. Then, we sat under a tree and ate the snacks we had brought from home. After that, we played volleyball on the sand. My cousin Raka was very good at serving the ball, so our team won the game.',
      'In the afternoon, we took some pictures near the rocks. Before we left the beach, we cleaned the area around us and collected our rubbish. We wanted to keep the beach clean.',
      'I felt happy because I had a wonderful time with my cousins. It was a simple but memorable holiday.'
    ]
  },
  bangsring: {
    id: 'bangsring',
    type: 'article',
    instruction: 'Read the text to answer questions number. 28 - 30!',
    title: 'An Unforgettable Holiday at Bangsring Underwater',
    paragraphs: [
      'Last holiday, my family and I visited Bangsring Underwater in Banyuwangi, East Java. We left Jember early in the morning because we wanted to spend the whole day exploring the coastal area.',
      "When we arrived at Bangsring, the sun was shining brightly. While my parents were preparing our bags, my brother and I walked along the beach and enjoyed the beautiful scenery. After that, we rented snorkeling equipment and listened carefully to the guide's safety instructions.",
      "When we entered the water, I felt excited but nervous because it was my first snorkeling experience. While my brother was swimming near me, I saw many colorful fish swimming around the coral reefs. I wanted to touch the coral, but I remembered the guide's warning, so I kept my hands away from it.",
      'While we were snorkeling, the guide showed us an area where the local community protected marine life. When we returned to the shore, we visited a floating house. The guide explained that visitors could help protect the environment by not throwing rubbish into the sea and not damaging the coral reefs.',
      'Before going home, we took some photographs together. Although I felt tired, I was very happy. The trip was not only enjoyable but also taught me an important lesson: beautiful marine ecosystems need to be protected by everyone.'
    ]
  },
  dialogue_31: {
    id: 'dialogue_31',
    type: 'dialogue_cloze',
    instruction: 'Complete the dialogue below!',
    title: 'Dialog Singkat — Nomor 31',
    lines: [
      { speaker: 'Rani', side: 'left', text: '"What were you doing when you saw the turtle?"' },
      { speaker: 'Dika', side: 'right', text: '"I {{31}} near the corals."' }
    ]
  },
  dialogue_32: {
    id: 'dialogue_32',
    type: 'dialogue_cloze',
    instruction: 'Complete the dialogue below!',
    title: 'Dialog Singkat — Nomor 32',
    lines: [
      { speaker: 'Maya', side: 'left', text: '"What did you do after the snorkeling activity?"' },
      { speaker: 'Nina', side: 'right', text: '"We {{32}} to the beach and talked about our experience."' }
    ]
  },
  poem_sea: {
    id: 'poem_sea',
    type: 'poem',
    instruction: 'Read the poem below to answer questions number 33 - 34!',
    title: 'Under the Blue Sea',
    poemLines: [
      'Beneath the waves, the colors glow,',
      'Tiny fish swim to and fro.',
      'Corals dance in water bright,',
      'Sea turtles move in gentle light.',
      'I watched the ocean, calm and wide,',
      'With happy memories deep inside.'
    ]
  },
  siwil: {
    id: 'siwil',
    type: 'article',
    instruction: 'Read the text to answer questions number 35 - 38!',
    title: 'Siwil',
    paragraphs: [
      'Long ago, in the dense forest of Meru Betiri, East Java, local people often told stories about mysterious creatures living near the forest and water sources. Meru Betiri was known for its beautiful tropical rainforest, rivers, and beaches, including the beautiful Bandealit Beach. Among the most famous stories was the legend of Siwil, a mysterious dwarf-like creature believed to live in the forest.',
      'According to the local stories, Siwil was only about one meter tall. He was described as having dark skin and long, tangled hair that reached his shoulders. Some people even claimed that his footprints were as short as a matchstick and that his thumb was only about one centimeter long.',
      'The villagers believed that Siwil looked like an ancient human. They said that Siwil could jump very high and usually traveled in groups. They were believed to live near water sources because they needed to find shrimp, fish, and crabs for food. Sometimes, they were even accused of stealing fish from local fishermen.',
      'One day, several fishermen were working near the coast of Bandealit Beach. They noticed that some of their fish had disappeared from their fishing area. The fishermen became curious and decided to investigate.',
      'As they walked toward a nearby water source, they heard strange sounds coming from behind the trees. Suddenly, they saw several small figures moving quickly among the trees. The fishermen tried to follow them, but the mysterious creatures immediately ran away and disappeared into the dense forest.',
      'The fishermen returned to the village and told the story to the other villagers. After that, more people claimed that they had seen Siwil. However, photographs or videos of the creatures were always blurry and unclear.',
      'The story of Siwil eventually became an important part of the folklore of the Meru Betiri area. Some people believed that Siwil belonged to an isolated tribe living deep in the forest, while others considered the story simply a local myth.',
      'Until today, there is no concrete evidence proving the existence of Siwil. Nevertheless, the legend continues to be passed down from one generation to another. Beyond the mystery, Bandealit Beach remains a beautiful and unspoiled destination in Jember, East Java, where nature and local folklore live side by side.'
    ],
    source: 'https://halojember.jawapos.com/taq/siwil'
  },
  old_key_cloze: {
    id: 'old_key_cloze',
    type: 'cloze',
    instruction: 'Read the text carefully and choose the best answer to complete the text numbers 39 - 41.',
    title: 'The Old Key',
    paragraphs: [
      'One afternoon, Dika was cleaning his grandmother\'s old house. While he was cleaning a dusty cupboard, he found a small golden key. He was curious about it and showed it to his grandmother. His grandmother looked surprised and said, "Where did you find that key?"',
      'Dika answered that he had found the key inside the old cupboard. His grandmother then asked him {{39}}',
      'Dika looked around the room and remembered an old wooden box near the window. He replied, "I think the key may open that box."',
      'They walked toward the box, but it was covered with dust. Dika tried the key, and the box opened. Inside, they found several old photographs and a letter.',
      'Dika picked up the letter and asked, "{{40}}?"',
      'His grandmother smiled and explained that the letter had been written by her father many years ago. She also told Dika that her father {{41}} the letter before he moved to another town. Dika read the letter carefully. At the end of the letter, there was a message: "Always remember where you come from."',
      'Dika smiled and said, "This letter is very meaningful to our family."',
      'His grandmother agreed and explained that family memories were valuable because they connected the past with the present.'
    ]
  },
  jumbled_42: {
    id: 'jumbled_42',
    type: 'jumbled',
    instruction: 'Arrange the following sentences into a logical sequence!',
    title: 'Kalimat Acak — Nomor 42',
    sentences: [
      { label: '1)', text: 'He was very hungry and weak.' },
      { label: '2)', text: 'Nobody wanted to help the little boy.' },
      { label: '3)', text: 'Once upon a time, there was a little boy, who was poor, dirty, and smelly.' },
      { label: '4)', text: 'He came into a little village.' },
      { label: '5)', text: 'He knocked at every door and asked for some food, but nobody cared about him.' },
      { label: '6)', text: 'Finally, a generous old woman helped him.' },
      { label: '7)', text: 'She gave him shelter and a meal.' }
    ]
  },
  jumbled_43: {
    id: 'jumbled_43',
    type: 'jumbled',
    instruction: 'Arrange the following sentences into a logical sequence!',
    title: 'Kalimat Acak — Nomor 43',
    sentences: [
      { label: '1.', text: 'They scattered to look for tree branches near the forest.' },
      { label: '2.', text: 'A young deer was trapped in a deep hole.' },
      { label: '3.', text: 'The other deer heard the sound and approached.' },
      { label: '4.', text: 'It cried out for help because it could not climb out.' },
      { label: '5.', text: 'They found a long branch and helped the young deer climb out.' }
    ]
  },
  watu_ulo: {
    id: 'watu_ulo',
    type: 'article',
    instruction: 'Read the text to answer questions number 44 - 47!',
    title: 'The Legend of Watu Ulo',
    paragraphs: [
      'Long ago, in a small village near the southern coast of Java, there lived a kind fisherman named Jaka. He lived with his mother in a simple house near the beach. Jaka was brave and often helped other villagers.',
      'One morning, while Jaka was fishing near the rocky coast, he heard a strange sound coming from the sea. The waves were unusually strong, although the sky was clear.',
      'Suddenly, a huge shadow appeared under the water. Jaka was surprised when a giant sea creature came out of the waves. It looked like a gigantic snake with shiny scales.',
      "The creature told Jaka that it was the guardian of the sea. It asked the villagers to stop throwing rubbish into the ocean. Jaka promised to tell the villagers about the creature's message.",
      "However, some villagers did not believe Jaka's story. They laughed and said that he had imagined the creature. Jaka felt disappointed, but he did not give up.",
      'The next morning, something unexpected happened. The sea became very rough, and a huge snake-shaped rock appeared along the beach. The villagers were amazed. They realized that Jaka had told the truth.',
      "The villagers gathered near the beach. Jaka reminded them of the guardian's message. From that day on, they promised to keep the ocean clean and respect nature.",
      'People later called the long, snake-shaped rock Watu Ulo, which means "Snake Rock." The villagers believed that the strange rock was a reminder from the guardian of the sea.',
      'Until today, the legend of Watu Ulo has been told from generation to generation. It reminds people that nature should be respected and protected.'
    ]
  },
  poem_snake: {
    id: 'poem_snake',
    type: 'poem',
    instruction: 'Read the poem below to answer questions number 48 - 50!',
    title: 'The Snake by the Sea',
    poemLines: [
      'By the ocean, rocks lie still,',
      'Watching waves beside the hill.',
      'A giant snake seems carved in stone,',
      'Guarding shores it calls its own.',
      'Whether legend, dream, or tale,',
      'Its story travels with the sail.'
    ]
  }
};

export const QUESTIONS: Question[] = [
  // --- MISI 1: Report Text & Animals (1 - 16) ---
  {
    id: 1,
    mission: 1,
    topic: 'Report Text & Animals',
    passageId: 'bekantan',
    question: 'What is the main idea of the text?',
    options: {
      A: 'Bekantans are dangerous animals living near rivers.',
      B: 'Bekantans only eat fruits and seeds in mangrove forests.',
      C: 'Bekantans have large noses because they often swim across rivers.',
      D: 'Bekantans are unique Indonesian primates whose habitats need protection.'
    },
    answer: 'D',
    explanation: 'Teks ini memperkenalkan bekantan sebagai primata unik asal Kalimantan (Borneo), menjelaskan habitat dan makanannya, lalu menegaskan di paragraf akhir bahwa habitat alaminya perlu dilindungi agar kelestariannya terjaga.',
    vocab: 'primate (primata), native (asli), protection (perlindungan)'
  },
  {
    id: 2,
    mission: 1,
    topic: 'Report Text & Animals',
    passageId: 'bekantan',
    question: 'What is the communicative purpose of the text?',
    options: {
      A: 'To entertain readers with a funny animal story',
      B: 'To describe and provide information about bekantans',
      C: 'To persuade readers to buy a bekantan',
      D: 'To tell readers how to keep a bekantan as a pet'
    },
    answer: 'B',
    explanation: 'Teks ini termasuk jenis Report Text yang bertujuan mendeskripsikan dan memberikan informasi faktual tentang ciri, habitat, makanan, serta kondisi bekantan secara umum.',
    vocab: 'communicative purpose (tujuan komunikatif), describe (mendeskripsikan)'
  },
  {
    id: 3,
    mission: 1,
    topic: 'Report Text & Animals',
    passageId: 'bekantan',
    quote: 'They are good swimmers and can cross rivers to find food or escape from danger.',
    question: 'The word "They" refers to ....',
    options: {
      A: 'rivers',
      B: 'mangrove forests',
      C: 'bekantans',
      D: 'fruits and seeds'
    },
    answer: 'C',
    explanation: 'Kalimat sebelumnya berbunyi "Bekantans mostly live in mangrove forests, riverbanks, and lowland forests." Maka kata ganti "They" (mereka) merujuk langsung pada subjek kalimat tersebut, yaitu bekantans.',
    vocab: 'refers to (merujuk pada), escape from danger (melarikan diri dari bahaya)'
  },
  {
    id: 4,
    mission: 1,
    topic: 'Report Text & Animals',
    passageId: 'dialogue_bekantan',
    question: 'What are Rani and Dika mainly talking about?',
    options: {
      A: 'A dangerous river',
      B: 'The characteristics and habitat of bekantans',
      C: 'A rare plant',
      D: 'How to visit Borneo'
    },
    answer: 'B',
    explanation: 'Dalam dialog, Rani menanyakan ciri khas hidung besar bekantan, tempat tinggalnya (hutan bakau di Kalimantan), makanannya, hingga pentingnya menjaga habitatnya.',
    vocab: 'characteristics (ciri-ciri), distinctive physical features (ciri fisik yang khas)'
  },
  {
    id: 5,
    mission: 1,
    topic: 'Report Text & Animals',
    passageId: 'dialogue_bekantan',
    question: 'Why does Dika say that protecting the habitat is important?',
    options: {
      A: 'Bekantans need forests for food and shelter.',
      B: 'Bekantans cannot swim in rivers.',
      C: 'Bekantans only live in cities.',
      D: 'Bekantans are dangerous to humans.'
    },
    answer: 'A',
    explanation: 'Di akhir dialog, Dika menjawab: "If the forests disappear, bekantans may lose their food and shelter." Artinya hutan sangat penting bagi bekantan sebagai sumber makanan dan tempat berlindung.',
    vocab: 'shelter (tempat berlindung), disappear (menghilang)'
  },
  {
    id: 6,
    mission: 1,
    topic: 'Report Text & Animals',
    passageId: 'orangutan',
    question: 'Why are orangutans described as intelligent animals?',
    options: {
      A: 'They can fly from tree to tree.',
      B: 'They can use simple objects as tools.',
      C: 'They can live without food.',
      D: 'They can change their fur color.'
    },
    answer: 'B',
    explanation: 'Paragraf 3 menyatakan secara langsung: "Orangutans are intelligent animals. They can use simple objects as tools to get food." (Mereka mampu memakai benda sederhana sebagai alat).',
    vocab: 'intelligent (cerdas), simple objects as tools (benda sederhana sebagai alat)'
  },
  {
    id: 7,
    mission: 1,
    topic: 'Report Text & Animals',
    passageId: 'orangutan',
    question: 'The word "threatened" in paragraph 3 is closest in meaning to ....',
    options: {
      A: 'protected',
      B: 'improved',
      C: 'endangered',
      D: 'increased'
    },
    answer: 'C',
    explanation: 'Kata "threatened" berarti terancam (dalam bahaya kepunahan akibat hilangnya habitat dan perburuan liar). Sinonim yang paling tepat adalah "endangered" (terancam punah).',
    vocab: 'threatened (terancam), endangered (terancam punah), illegal hunting (perburuan liar)'
  },
  {
    id: 8,
    mission: 1,
    topic: 'Report Text & Animals',
    passageId: 'orangutan',
    question: 'What can we infer from the text?',
    options: {
      A: 'Orangutans depend greatly on forests for their lives.',
      B: 'Orangutans cannot climb trees.',
      C: 'Orangutans only live on the ground.',
      D: 'Orangutans do not need food from forests.'
    },
    answer: 'A',
    explanation: 'Orangutan menghabiskan sebagian besar hidupnya di pepohonan, makan buah/daun/kulit kayu, dan terancam jika habitatnya rusak. Kesimpulannya, mereka sangat bergantung pada hutan.',
    vocab: 'infer (menyimpulkan), depend greatly on (sangat bergantung pada)'
  },
  {
    id: 9,
    mission: 1,
    topic: 'Report Text & Animals',
    passageId: 'gorilla',
    question: 'Where do gorillas spend much of their time?',
    options: {
      A: 'In the ocean',
      B: 'On the ground',
      C: 'In trees only',
      D: 'In caves'
    },
    answer: 'B',
    explanation: 'Di paragraf 2 tertulis: "They spend much of their time on the ground, although they can climb trees." Jadi mereka lebih banyak beraktivitas di atas tanah.',
    vocab: 'on the ground (di darat/tanah), troops (kelompok gorila)'
  },
  {
    id: 10,
    mission: 1,
    topic: 'Report Text & Animals',
    passageId: 'gorilla',
    question: 'The word "defensive" is closest in meaning to ....',
    options: {
      A: 'ready to protect itself',
      B: 'ready to eat',
      C: 'ready to sleep',
      D: 'ready to travel'
    },
    answer: 'A',
    explanation: 'Kata "defensive" berasal dari "defend" (bertahan/melindungi). Saat merasa terancam, gorila bersikap defensif yang artinya siap melindungi dirinya sendiri (ready to protect itself).',
    vocab: 'defensive (bersifat membela diri), peaceful (damai/tenang)'
  },
  {
    id: 11,
    mission: 1,
    topic: 'Report Text & Animals',
    passageId: 'cendrawasih',
    question: 'Why are male cendrawasih described as having attractive feathers?',
    options: {
      A: 'The feathers help them swim.',
      B: 'The feathers help them find insects.',
      C: 'The feathers are used during courtship.',
      D: 'The feathers protect them from hunters.'
    },
    answer: 'C',
    explanation: 'Pada paragraf 2 dijelaskan: "the male has long and bright feathers that are used during courtship. The beautiful feathers are displayed to attract a female."',
    vocab: 'feathers (bulu unggas), courtship (masa pendekatan/kawin), attract (menarik)'
  },
  {
    id: 12,
    mission: 1,
    topic: 'Report Text & Animals',
    passageId: 'cendrawasih',
    question: 'What can we conclude from the last paragraph?',
    options: {
      A: 'Conservation is unnecessary because cendrawasih are common.',
      B: 'Human activities can affect the survival of cendrawasih.',
      C: 'Cendrawasih are dangerous to humans.',
      D: 'Illegal hunting helps protect cendrawasih.'
    },
    answer: 'B',
    explanation: 'Paragraf terakhir menjelaskan ancaman perusakan habitat dan perburuan liar, serta perlunya program konservasi. Artinya aktivitas manusia memengaruhi kelangsungan hidup cendrawasih.',
    vocab: 'habitat destruction (kerusakan habitat), survival (kelangsungan hidup)'
  },
  {
    id: 13,
    mission: 1,
    topic: 'Report Text & Animals',
    passageId: 'cendrawasih',
    highlightSentence: 'Conservation programs are carried out to protect the birds and their forests.',
    question: '"Conservation programs protect the birds." The correct passive form is ....',
    options: {
      A: 'The birds protect conservation programs.',
      B: 'The birds are protected by conservation programs.',
      C: 'The birds is protected by conservation programs.',
      D: 'The birds protected conservation programs'
    },
    answer: 'B',
    explanation: 'Kalimat aktif berbentuk Simple Present Tense (verb: protect). Rumus Passive Voice Simple Present adalah Subject + is/am/are + V3 + by + Agent. Karena "The birds" jamak, gunakan "are protected".',
    vocab: 'passive form (kalimat pasif), conservation programs (program pelestarian)'
  },
  {
    id: 14,
    mission: 1,
    topic: 'Report Text & Animals',
    passageId: 'lovebirds_cloze',
    clozeNumber: 14,
    question: 'Choose the best word to complete blank (14) in the text!',
    options: {
      A: 'bonds',
      B: 'cages',
      C: 'colors',
      D: 'sounds'
    },
    answer: 'A',
    explanation: 'Frasa "form strong bonds with their partners" berarti membentuk ikatan yang kuat dengan pasangannya. Hal inilah yang membuat burung ini dinamai lovebirds.',
    vocab: 'bonds (ikatan), partners (pasangan)'
  },
  {
    id: 15,
    mission: 1,
    topic: 'Report Text & Animals',
    passageId: 'lovebirds_cloze',
    clozeNumber: 15,
    question: 'Choose the best word to complete blank (15) in the text!',
    options: {
      A: 'feathers',
      B: "feathers'",
      C: 'feathering',
      D: 'feathered'
    },
    answer: 'A',
    explanation: 'Bentuk kata harus sejajar (parallel) dengan kata benda jamak sebelumnya: "short tails, strong beaks, and colorful feathers". Bentuk jamak tanpa apostrof ("feathers") adalah yang paling tepat.',
    vocab: 'beaks (paruh), feathers (bulu burung)'
  },
  {
    id: 16,
    mission: 1,
    topic: 'Report Text & Animals',
    passageId: 'lovebirds_cloze',
    clozeNumber: 16,
    question: 'Choose the best word to complete blank (16) in the text!',
    options: {
      A: 'unpopular',
      B: 'suitable',
      C: 'broken',
      D: 'harmful'
    },
    answer: 'B',
    explanation: 'Perilaku sosial yang aktif dan tampilan indahnya menjadikan lovebird hewan peliharaan yang cocok ("suitable") bagi pecinta burung. Opsi lain bermakna negatif.',
    vocab: 'suitable (cocok/sesuai), appearance (penampilan)'
  },

  // --- MISI 2: Recount Text & Holiday (17 - 34) ---
  {
    id: 17,
    mission: 2,
    topic: 'Recount Text & Holiday',
    passageId: 'dialogue_bromo',
    question: 'Why did Dika and his family leave Jember at midnight?',
    options: {
      A: 'They wanted to arrive at the crater first.',
      B: 'They wanted to avoid the crowded road.',
      C: 'They wanted to watch the sunrise.',
      D: 'They wanted to climb Mount Semeru.'
    },
    answer: 'B',
    explanation: 'Dika berkata, "We left Jember at midnight to avoid traffic...". Frasa "avoid traffic" (menghindari kemacetan) memiliki arti yang sama dengan "avoid the crowded road".',
    vocab: 'avoid traffic (menghindari macet), midnight (tengah malam)'
  },
  {
    id: 18,
    mission: 2,
    topic: 'Recount Text & Holiday',
    passageId: 'dialogue_bromo',
    question: 'Which activity did Dika do after watching the sunrise?',
    options: {
      A: 'He returned to Jember.',
      B: 'He climbed Mount Semeru.',
      C: 'He visited Baluran National Park.',
      D: 'He visited the Bromo crater.'
    },
    answer: 'D',
    explanation: 'Pada baris terakhir dialog, Dika menjelaskan: "After watching the sunrise, we went to the Bromo crater." Artinya ia pergi mengunjungi kawah Bromo.',
    vocab: 'crater (kawah), sunrise (matahari terbit)'
  },
  {
    id: 19,
    mission: 2,
    topic: 'Recount Text & Holiday',
    passageId: 'dialogue_bromo',
    question: 'Based on the dialogue, which statement is TRUE?',
    options: {
      A: 'Dika arrived at Bromo after sunrise.',
      B: 'Dika visited the Bromo crater before seeing the sunrise.',
      C: 'Dika saw several mountains from the viewpoint.',
      D: 'Dika climbed Mount Semeru during the trip.'
    },
    answer: 'C',
    explanation: 'Dari titik pandang (viewpoint), Dika melihat Mount Bromo, Mount Batok, dan Mount Semeru dari kejauhan ("several mountains" = beberapa gunung). Pernyataan lain tidak sesuai isi dialog.',
    vocab: 'viewpoint (titik pandang), from a distance (dari kejauhan)'
  },
  {
    id: 20,
    mission: 2,
    topic: 'Recount Text & Holiday',
    passageId: 'jumbled_20',
    question: 'The best arrangement of the sentences is ….',
    options: {
      A: '3 - 2 - 4 - 5 - 1',
      B: '3 - 4 - 2 - 5 - 1',
      C: '2 - 3 - 4 - 1 - 5',
      D: '4 - 2 - 3 - 1 - 5'
    },
    answer: 'A',
    explanation: 'Urutan kronologis Recount Text: (3) Pembuka kunjungan ke Bromo -> (2) Tiba di viewpoint dalam cuaca dingin -> (4) Memakai jaket sambil menunggu matahari terbit -> (5) Matahari muncul di balik gunung -> (1) Berhenti sejenak untuk berfoto.',
    vocab: 'logical sequence (urutan logis), appeared (muncul)'
  },
  {
    id: 21,
    mission: 2,
    topic: 'Recount Text & Holiday',
    passageId: 'jumbled_21',
    question: 'The best arrangement of the sentences is ….',
    options: {
      A: '3 - 1 - 2 - 4 - 5',
      B: '3 - 2 - 1 - 4 - 5',
      C: '1 - 3 - 4 - 2 - 5',
      D: '1 - 2 - 3 - 5 - 4'
    },
    answer: 'A',
    explanation: 'Paragraf dimulai dengan arahan guru untuk menjaga lingkungan (3), lalu melihat sampah di dekat jalan setapak (1), memutuskan mengumpulkannya (2), membuang ke tempat sampah semestinya (4), dan refleksi bahwa aksi kecil menjaga taman tetap bersih (5).',
    vocab: 'rubbish (sampah), proper bins (tempat sampah yang tepat)'
  },
  {
    id: 22,
    mission: 2,
    topic: 'Recount Text & Holiday',
    passageId: 'gunung_gambir',
    question: 'What did the writer do when they arrived at Gunung Gambir?',
    options: {
      A: 'They immediately went home.',
      B: 'They climbed the highest hill.',
      C: 'They walked through the tea plantation.',
      D: 'They planted new tea trees.'
    },
    answer: 'C',
    explanation: 'Paragraf 2 menyebutkan secara langsung: "When we arrived, we walked through the tea plantation and saw rows of green tea plants covering the hills."',
    vocab: 'tea plantation (perkebunan teh), rows (barisan)'
  },
  {
    id: 23,
    mission: 2,
    topic: 'Recount Text & Holiday',
    passageId: 'gunung_gambir',
    question: 'What did the writer learn from the guide?',
    options: {
      A: 'How to grow flowers in the plantation.',
      B: 'How tea leaves were picked and processed.',
      C: 'How to make photographs of the scenery.',
      D: 'How to sell tea products to visitors.'
    },
    answer: 'B',
    explanation: 'Pada paragraf 3 tertulis: "my brother and I followed a guide to learn how tea leaves were picked and processed." (Bagaimana daun teh dipetik dan diolah).',
    vocab: 'picked (dipetik), processed (diolah), selected (dipilih)'
  },
  {
    id: 24,
    mission: 2,
    topic: 'Recount Text & Holiday',
    passageId: 'gunung_gambir',
    question: "Why did the writer's family leave home early in the morning?",
    options: {
      A: 'They wanted to help the tea workers.',
      B: 'They wanted to buy tea products before the shop closed.',
      C: 'They wanted to enjoy the cool weather and beautiful scenery.',
      D: 'They wanted to arrive before the tea plantation opened.'
    },
    answer: 'C',
    explanation: 'Di paragraf 1 kalimat kedua dijelaskan: "We left home early in the morning because we wanted to enjoy the cool weather and beautiful scenery."',
    vocab: 'cool weather (udara sejuk), scenery (pemandangan), unforgettable (tak terlupakan)'
  },
  {
    id: 25,
    mission: 2,
    topic: 'Recount Text & Holiday',
    passageId: 'papuma_beach',
    question: 'What did they do after walking along the beach?',
    options: {
      A: 'They played volleyball.',
      B: 'They ate snacks under a tree.',
      C: 'They took pictures.',
      D: 'They went home.'
    },
    answer: 'B',
    explanation: 'Pada paragraf 2 tertulis: "First, we walked along the beach and enjoyed the view. Then, we sat under a tree and ate the snacks we had brought from home." Jadi setelah berjalan, mereka makan camilan di bawah pohon.',
    vocab: 'snacks (camilan), sand (pasir)'
  },
  {
    id: 26,
    mission: 2,
    topic: 'Recount Text & Holiday',
    passageId: 'papuma_beach',
    question: 'The word "we" in "We wanted to keep the beach clean" refers to ...',
    options: {
      A: 'the writer and the cousins',
      B: 'the volleyball players from another team',
      C: 'the writer and the teachers',
      D: 'the people living near the beach'
    },
    answer: 'A',
    explanation: 'Sejak awal paragraf 1, penulis berlibur di Pantai Papuma bersama para sepupunya ("with my cousins"). Maka kata "we" di seluruh teks merujuk pada penulis dan para sepupunya.',
    vocab: 'cousins (sepupu), memorable (berkesan)'
  },
  {
    id: 27,
    mission: 2,
    topic: 'Recount Text & Holiday',
    passageId: 'papuma_beach',
    question: 'What lesson can readers learn from the text?',
    options: {
      A: 'We should always win every game.',
      B: 'We should avoid visiting beaches.',
      C: 'We should keep public places clean.',
      D: 'We should bring expensive food to the beach.'
    },
    answer: 'C',
    explanation: 'Sebelum pulang, penulis dan sepupunya membersihkan area sekitar dan mengumpulkan sampah agar pantai tetap bersih. Pelajaran moralnya: kita harus menjaga kebersihan tempat umum.',
    vocab: 'public places (tempat umum), collected (mengumpulkan)'
  },
  {
    id: 28,
    mission: 2,
    topic: 'Recount Text & Holiday',
    passageId: 'bangsring',
    question: 'Why did the writer keep his/her hands away from the coral reefs?',
    options: {
      A: 'The water was too cold.',
      B: 'The writer could not swim properly.',
      C: "The writer remembered the guide's warning.",
      D: 'The writer wanted to swim faster.'
    },
    answer: 'C',
    explanation: 'Di paragraf 3 tertulis: "I wanted to touch the coral, but I remembered the guide\'s warning, so I kept my hands away from it."',
    vocab: 'coral reefs (terumbu karang), warning (peringatan)'
  },
  {
    id: 29,
    mission: 2,
    topic: 'Recount Text & Holiday',
    passageId: 'bangsring',
    question: "What can be concluded from the writer's experience?",
    options: {
      A: 'Visiting Bangsring Underwater is only suitable for experienced swimmers.',
      B: 'Snorkeling is dangerous because there are many coral reefs.',
      C: 'A holiday can be both enjoyable and educational.',
      D: 'Tourists should avoid visiting marine conservation areas.'
    },
    answer: 'C',
    explanation: 'Kalimat terakhir menyatakan: "The trip was not only enjoyable but also taught me an important lesson..." yang menyimpulkan bahwa liburan bisa menyenangkan sekaligus mendidik.',
    vocab: 'enjoyable (menyenangkan), educational (mendidik/edukatif)'
  },
  {
    id: 30,
    mission: 2,
    topic: 'Recount Text & Holiday',
    passageId: 'bangsring',
    question: 'What is the main purpose of the text?',
    options: {
      A: 'To describe the physical appearance of Bangsring Underwater.',
      B: 'To explain how to protect coral reefs.',
      C: 'To persuade people to become professional snorkelers.',
      D: "To retell the writer's holiday experience at Bangsring Underwater."
    },
    answer: 'D',
    explanation: 'Teks ini merupakan Recount Text yang menceritakan ulang pengalaman liburan penulis di masa lampau ("Last holiday..."), sehingga tujuannya adalah "to retell the writer\'s holiday experience".',
    vocab: 'retell (menceritakan kembali), experience (pengalaman)'
  },
  {
    id: 31,
    mission: 2,
    topic: 'Recount Text & Holiday',
    passageId: 'dialogue_31',
    clozeNumber: 31,
    question: "Choose the best verb form to complete Dika's response!",
    options: {
      A: 'swam',
      B: 'swim',
      C: 'was swimming',
      D: 'am swimming'
    },
    answer: 'C',
    explanation: 'Pertanyaan Rani menggunakan Past Continuous Tense ("What were you doing when you saw...") yang menanyakan aktivitas yang sedang berlangsung di masa lalu. Jawabannya harus memakai "was/were + V-ing", yaitu "was swimming".',
    vocab: 'Past Continuous Tense (kejadian sedang berlangsung di masa lampau)'
  },
  {
    id: 32,
    mission: 2,
    topic: 'Recount Text & Holiday',
    passageId: 'dialogue_32',
    clozeNumber: 32,
    question: "Choose the best verb form to complete Nina's response!",
    options: {
      A: 'return',
      B: 'were returning',
      C: 'returned',
      D: 'returns'
    },
    answer: 'C',
    explanation: 'Pertanyaan memakai Simple Past ("did you do") dan di kalimat jawaban juga ada V2 ("and talked"). Karena paralel dengan "talked", kata kerja yang benar adalah bentuk V2 yaitu "returned".',
    vocab: 'Simple Past Tense (kata kerja bentuk lampau / V2)'
  },
  {
    id: 33,
    mission: 2,
    topic: 'Recount Text & Holiday',
    passageId: 'poem_sea',
    question: 'What is the main idea of the poem?',
    options: {
      A: 'The dangers of swimming in the sea',
      B: 'The difficulty of catching fish',
      C: 'The beauty of the underwater world',
      D: "The writer's fear of sea animals"
    },
    answer: 'C',
    explanation: 'Bait puisi melukiskan warna-warni bawah ombak, ikan kecil yang berenang, terumbu karang menari, dan penyu dalam cahaya lembut—semuanya menggambarkan keindahan dunia bawah laut.',
    vocab: 'beneath the waves (di bawah ombak), to and fro (ke sana kemari)'
  },
  {
    id: 34,
    mission: 2,
    topic: 'Recount Text & Holiday',
    passageId: 'poem_sea',
    question: 'What can we infer from the poem?',
    options: {
      A: 'The writer had a pleasant experience in the sea.',
      B: 'The writer disliked underwater activities.',
      C: 'The ocean was dirty and dangerous.',
      D: 'The writer wanted to catch the fish.'
    },
    answer: 'A',
    explanation: 'Pada baris penutup tertulis "With happy memories deep inside" (Dengan kenangan bahagia di dalam hati), yang menunjukkan penulis merasakan pengalaman yang menyenangkan di laut.',
    vocab: 'pleasant (menyenangkan), memories (kenangan)'
  },

  // --- MISI 3: Narrative Text & Local Legends (35 - 50) ---
  {
    id: 35,
    mission: 3,
    topic: 'Narrative Text & Local Legends',
    passageId: 'siwil',
    question: 'What is the main purpose of the text?',
    options: {
      A: 'To explain how fishermen catch fish at Bandealit Beach',
      B: 'To describe the geographical location of Meru Betiri National Park',
      C: 'To prove that mysterious creatures really live in the Meru Betiri forest',
      D: 'To entertain readers with a local legend while introducing the natural and cultural uniqueness of Bandealit'
    },
    answer: 'D',
    explanation: 'Sebagai teks naratif legenda lokal, teks ini menghibur pembaca dengan kisah misteri Siwil sekaligus memperkenalkan pesona alam Pantai Bandealit dan keunikan budaya setempat.',
    vocab: 'local legend (legenda setempat), uniqueness (keunikan)'
  },
  {
    id: 36,
    mission: 3,
    topic: 'Narrative Text & Local Legends',
    passageId: 'siwil',
    question: 'What can readers infer about the relationship between Siwil and the local community?',
    options: {
      A: 'The local people completely rejected the story of Siwil.',
      B: "The story of Siwil became part of the community's cultural heritage.",
      C: 'The villagers regularly communicated with Siwil.',
      D: 'The villagers considered Siwil their traditional leader.'
    },
    answer: 'B',
    explanation: 'Paragraf 7 & 8 menyatakan cerita Siwil menjadi bagian penting cerita rakyat (folklore) Meru Betiri dan terus diwariskan lintas generasi—artinya menjadi bagian dari warisan budaya masyarakat.',
    vocab: 'cultural heritage (warisan budaya), folklore (cerita rakyat)'
  },
  {
    id: 37,
    mission: 3,
    topic: 'Narrative Text & Local Legends',
    passageId: 'siwil',
    question: 'What is the most appropriate lesson that can be learned from the story?',
    options: {
      A: 'Every mysterious story must be accepted as scientific fact.',
      B: 'People should destroy things they do not understand.',
      C: 'Local legends can preserve cultural heritage even when their factual truth remains uncertain.',
      D: 'People should avoid visiting natural tourist destinations.'
    },
    answer: 'C',
    explanation: 'Meskipun tidak ada bukti nyata tentang keberadaan Siwil ("no concrete evidence"), legenda lokal tetap dilestarikan antar generasi dan ikut memperkaya warisan budaya daerah tersebut.',
    vocab: 'preserve (melestarikan), uncertain (belum pasti)'
  },
  {
    id: 38,
    mission: 3,
    topic: 'Narrative Text & Local Legends',
    passageId: 'siwil',
    question: 'How does the ending affect the overall message of the story?',
    options: {
      A: 'It changes the story into a scientific report.',
      B: 'It emphasizes that the legend remains mysterious while highlighting the beauty of Bandealit Beach.',
      C: 'It proves that Siwil definitely exists.',
      D: 'It explains how fishermen can catch more fish.'
    },
    answer: 'B',
    explanation: 'Paragraf terakhir menekankan dua hal: belum ada bukti pasti keberadaan Siwil (tetap misterius), namun di luar misteri itu Pantai Bandealit tetap destinasi indah dan alami tempat alam dan folklore berdampingan.',
    vocab: 'emphasizes (menekankan), unspoiled (alami/masih asri)'
  },
  {
    id: 39,
    mission: 3,
    topic: 'Narrative Text & Local Legends',
    passageId: 'old_key_cloze',
    clozeNumber: 39,
    question: 'Choose the best clause to complete blank (39) in the text!',
    options: {
      A: 'where did he find the key',
      B: 'where had he found the key',
      C: 'where he had found the key',
      D: 'where he finds the key'
    },
    answer: 'C',
    explanation: 'Ini adalah kalimat tanya tidak langsung (Indirect Question / Reported Speech) setelah kata kerja lampau "asked him". Susunannya wajib mengikuti pola pernyataan (Subject + Verb, tanpa "did/had" di depan subjek) dan tenses mundur ke Past Perfect: "where he had found the key".',
    vocab: 'reported speech (kalimat tidak langsung), cupboard (lemari)'
  },
  {
    id: 40,
    mission: 3,
    topic: 'Narrative Text & Local Legends',
    passageId: 'old_key_cloze',
    clozeNumber: 40,
    question: 'Choose the best direct question to complete blank (40) in the text!',
    options: {
      A: '"Who wrote this letter?"',
      B: '"Who had wrote this letter?"',
      C: '"Who did wrote this letter?"',
      D: '"Who was write this letter?"'
    },
    answer: 'A',
    explanation: 'Dalam kalimat langsung (Direct Speech) bertanda kutip, bila "Who" menjadi subjek pertanyaan di masa lampau, langsung gunakan Verb 2 tanpa kata bantu "did". Jadi bentuk yang benar adalah "Who wrote this letter?".',
    vocab: 'wrote (menulis - bentuk V2 dari write)'
  },
  {
    id: 41,
    mission: 3,
    topic: 'Narrative Text & Local Legends',
    passageId: 'old_key_cloze',
    clozeNumber: 41,
    question: 'Choose the best verb form to complete blank (41) in the text!',
    options: {
      A: 'had written',
      B: 'writes',
      C: 'has written',
      D: 'was write'
    },
    answer: 'A',
    explanation: 'Dalam kalimat tidak langsung lampau ("She also told Dika that...") dan menunjukkan kejadian yang sudah selesai sebelum kejadian lampau lainnya ("before he moved"), gunakan Past Perfect Tense (had + V3): "had written".',
    vocab: 'Past Perfect (kejadian lebih dulu selesai di masa lalu), valuable (berharga)'
  },
  {
    id: 42,
    mission: 3,
    topic: 'Narrative Text & Local Legends',
    passageId: 'jumbled_42',
    question: 'The best arrangement of the sentences is ….',
    options: {
      A: '3 - 6 - 2 - 4 - 7 - 1 - 5',
      B: '5 - 1 - 7 - 4 - 2 - 6 - 3',
      C: '5 - 1 - 6 - 2 - 4 - 3 - 7',
      D: '3 - 4 - 1 - 5 - 2 - 6 - 7'
    },
    answer: 'D',
    explanation: 'Urutan Narrative Text: (3) Pembuka dongeng "Once upon a time..." -> (4) Ia tiba di desa kecil -> (1) Ia sangat lapar dan lemah -> (5) Mengetuk tiap pintu minta makan -> (2) Tak ada yang mau menolong -> (6) Akhirnya wanita tua dermawan menolongnya -> (7) Memberinya tempat berteduh dan makan.',
    vocab: 'generous (dermawan), shelter (tempat berteduh)'
  },
  {
    id: 43,
    mission: 3,
    topic: 'Narrative Text & Local Legends',
    passageId: 'jumbled_43',
    question: 'The best arrangement of the sentences is ….',
    options: {
      A: '2 - 3 - 4 - 1 - 5',
      B: '3 - 2 - 4 - 5 - 1',
      C: '2 - 4 - 3 - 1 - 5',
      D: '4 - 2 - 3 - 1 - 5'
    },
    answer: 'C',
    explanation: 'Urutan fabel logis: (2) Rusa muda terjebak di lubang dalam -> (4) Ia berteriak minta tolong karena tak bisa naik -> (3) Rusa lain mendengar dan mendekat -> (1) Mereka berpencar mencari dahan pohon -> (5) Menemukan dahan panjang dan membantu rusa muda keluar.',
    vocab: 'trapped (terjebak), scattered (berpencar)'
  },
  {
    id: 44,
    mission: 3,
    topic: 'Narrative Text & Local Legends',
    passageId: 'watu_ulo',
    question: "How did some villagers react to Jaka's story?",
    options: {
      A: 'They immediately believed him.',
      B: 'They became afraid and left the village.',
      C: 'They laughed and did not believe him.',
      D: 'They thanked him for his warning'
    },
    answer: 'C',
    explanation: 'Paragraf 5 menyatakan: "However, some villagers did not believe Jaka\'s story. They laughed and said that he had imagined the creature."',
    vocab: 'react (bereaksi), imagined (membayangkan/mengkhayal)'
  },
  {
    id: 45,
    mission: 3,
    topic: 'Narrative Text & Local Legends',
    passageId: 'watu_ulo',
    question: 'What message did the creature give Jaka?',
    options: {
      A: 'The villagers should catch more fish.',
      B: 'The villagers should stop throwing rubbish into the ocean.',
      C: 'The villagers should leave the beach.',
      D: 'The villagers should build a bigger boat.'
    },
    answer: 'B',
    explanation: 'Paragraf 4 berbunyi: "It asked the villagers to stop throwing rubbish into the ocean." (Meminta warga berhenti membuang sampah ke laut).',
    vocab: 'guardian of the sea (penjaga laut), throwing rubbish (membuang sampah)'
  },
  {
    id: 46,
    mission: 3,
    topic: 'Narrative Text & Local Legends',
    passageId: 'watu_ulo',
    question: 'What lesson can readers learn from the story?',
    options: {
      A: 'People should ignore strange events.',
      B: 'People should never visit the beach.',
      C: 'People should respect and protect nature.',
      D: 'People should always believe every story without evidence.'
    },
    answer: 'C',
    explanation: 'Di paragraf terakhir tertulis pesan moral cerita: "It reminds people that nature should be respected and protected." (Alam harus dihormati dan dilindungi).',
    vocab: 'respected (dihormati), protected (dilindungi)'
  },
  {
    id: 47,
    mission: 3,
    topic: 'Narrative Text & Local Legends',
    passageId: 'watu_ulo',
    question: 'What is the communicative purpose of the text?',
    options: {
      A: 'To explain how to visit Watu Ulo Beach',
      B: 'To entertain readers with a legendary fantasy story',
      C: 'To describe the exact geographical location of Watu Ulo',
      D: 'To give instructions for fishing'
    },
    answer: 'B',
    explanation: 'Sebagai Narrative Text (legenda rakyat), tujuan komunikatif utamanya adalah menghibur pembaca dengan kisah legenda/fantasi yang sarat nilai moral.',
    vocab: 'legendary fantasy story (cerita fantasi legendaris)'
  },
  {
    id: 48,
    mission: 3,
    topic: 'Narrative Text & Local Legends',
    passageId: 'poem_snake',
    question: 'What is the main idea of the poem?',
    options: {
      A: 'A giant snake-shaped rock and its legend',
      B: 'A dangerous journey across the ocean',
      C: 'A fisherman catching a giant snake',
      D: 'A storm destroying the beach'
    },
    answer: 'A',
    explanation: 'Puisi menggambarkan batu karang berbentuk ular raksasa ("A giant snake seems carved in stone") beserta kisahnya yang terus hidup sebagai legenda.',
    vocab: 'carved in stone (terpahat di batu), shores (tepi pantai)'
  },
  {
    id: 49,
    mission: 3,
    topic: 'Narrative Text & Local Legends',
    passageId: 'poem_snake',
    question: 'What can we infer from the poem?',
    options: {
      A: 'The beach is always dangerous.',
      B: 'The snake is definitely a real animal.',
      C: 'The villagers have forgotten the legend.',
      D: 'The story of the rock continues to be told.'
    },
    answer: 'D',
    explanation: 'Baris terakhir "Its story travels with the sail" bermakna kiasan bahwa kisah batu ular tersebut terus menyebar dan diceritakan dari masa ke masa.',
    vocab: 'travels with the sail (tersebar/berlayar bersama cerita)'
  },
  {
    id: 50,
    mission: 3,
    topic: 'Narrative Text & Local Legends',
    passageId: 'poem_snake',
    question: 'The word "carved" in "seems carved in stone" is closest in meaning to ...',
    options: {
      A: 'painted',
      B: 'shaped',
      C: 'hidden',
      D: 'broken'
    },
    answer: 'B',
    explanation: 'Kata "carved" berarti dipahat atau diukir, sehingga makna yang paling mendekati adalah "shaped" (dibentuk). Opsi lain berarti dicat, disembunyikan, atau rusak.',
    vocab: 'carved (dipahat/diukir), shaped (dibentuk)'
  }
];

export const MISSIONS: MissionMeta[] = [
  {
    id: 'all',
    label: 'Mode Lengkap',
    subtitle: 'Semua Soal (Nomor 1–50)',
    range: [1, 50],
    count: 50,
    examMinutes: 90,
    desc: 'Simulasi menyeluruh mencakup Report Text, Recount Text, dan Narrative Text.'
  },
  {
    id: '1',
    label: 'Misi 1: Report Text & Animals',
    subtitle: 'Nomor 1–16',
    range: [1, 16],
    count: 16,
    examMinutes: 30,
    desc: 'Bekantan, Orangutan, Gorilla, Cendrawasih, Passive Voice, & Lovebirds.'
  },
  {
    id: '2',
    label: 'Misi 2: Recount Text & Holiday',
    subtitle: 'Nomor 17–34',
    range: [17, 34],
    count: 18,
    examMinutes: 35,
    desc: 'Bromo, Gunung Gambir, Papuma Beach, Bangsring, Past Tense, & Puisi Laut.'
  },
  {
    id: '3',
    label: 'Misi 3: Narrative Text & Legends',
    subtitle: 'Nomor 35–50',
    range: [35, 50],
    count: 16,
    examMinutes: 30,
    desc: 'Legenda Siwil, The Old Key (Indirect Speech), Watu Ulo, & Puisi Ular Batu.'
  }
];

export const MOTIVATION_MESSAGES = {
  streak3: { en: 'Nice 3-streak!', id: '3 benar beruntun! Fokusmu mulai panas!' },
  streak5: { en: 'On fire! 5 in a row!', id: '5 benar beruntun! Pemahaman bacaanmu tajam!' },
  streak10: { en: 'Unstoppable 10-streak!', id: '10 benar beruntun! Calon juara ASAS nih!' },
  correct: [
    { en: 'Spot on!', id: 'Tepat sekali! Lanjutkan ritmemu.' },
    { en: 'Great reading comprehension!', id: 'Hebat! Kamu jeli membaca petunjuk teks.' },
    { en: 'Awesome work!', id: 'Mantap! Jawabanmu akurat.' },
    { en: 'Keep it up!', id: 'Bagus! Terus pertahankan konsentrasimu.' }
  ],
  wrong: [
    { en: 'Good try, check the clue!', id: 'Hampir tepat! Yuk baca pembahasan singkatnya.' },
    { en: 'Learn and bounce back!', id: 'Tidak apa-apa salah saat latihan, jadi makin paham!' },
    { en: 'Stay curious!', id: 'Cek kata kunci di bacaan sebelah kiri, ya.' }
  ]
};
