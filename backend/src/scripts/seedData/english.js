/** English language (taught in English): 2nd and 3rd Secondary. YouTube IDs verified (oEmbed 200). */
const { mcq, tf, complete, essay, mq, mqTf, wikiEn } = require("./helpers");

const COURSES = [
  {
    level: "2nd Secondary",
    name: "English: Grammar & Writing",
    description: "Tenses, the passive voice, relative clauses and paragraph writing for 2nd Secondary.",
    lessons: [
      {
        name: "Present Perfect vs Past Simple", types: ["summary", "richText", "file"],
        summary: "Use the past simple for finished actions at a stated time (I visited Aswan last year). Use the present perfect for past actions linked to now, with no stated time (I have visited Aswan twice).",
        notes: "Signal words. Past simple: yesterday, last week, in 2020, ago. Present perfect: already, yet, ever, never, since, for, just.",
        problems: ["She ____ (finish) her homework already.", "We ____ (go) to Alexandria last summer.", "____ you ever ____ (see) the Pyramids?"],
        mini: [mq("q1", "mcq", "I ____ him since 2019.", ["have known", "knew", "know", "am knowing"], "have known"), mqTf("q2", "'Yesterday' goes with the present perfect.", "False")],
      },
      {
        name: "The Passive Voice", types: ["summary", "video", "image", "link"],
        summary: "Form the passive with be + past participle. Use it when the doer is unknown or less important: The bridge was built in 1902.",
        video: "4WUhcaJoYec", image: "Active -> Passive", link: [wikiEn("English_passive_voice"), "English passive voice (Wikipedia)"],
        mini: [mq("q1", "mcq", "The letters ____ every morning.", ["are delivered", "deliver", "are delivering", "delivered"], "are delivered")],
      },
      {
        name: "Relative Clauses", types: ["richText", "audio", "file"],
        notes: "Use who for people, which for things, where for places and whose for possession. Defining clauses have no commas; non-defining clauses add extra information between commas.",
        problems: ["This is the teacher ____ helped me.", "Cairo, ____ is the capital, is very crowded.", "That's the man ____ car was stolen."],
        mini: [mq("q1", "mcq", "The hotel ____ we stayed was clean.", ["where", "who", "whose", "which"], "where")],
      },
      {
        name: "Writing a Paragraph", types: ["summary", "image", "link"], hidden: true,
        summary: "A good paragraph has a topic sentence, two or three supporting sentences with examples, and a concluding sentence. Use linking words: firstly, moreover, however, finally.",
        image: "Topic sentence -> Support -> Conclusion", link: [wikiEn("Paragraph"), "Paragraph (Wikipedia)"],
        mini: [],
      },
    ],
    bank: [
      mcq("She ____ in Giza since 2015.", ["has lived", "lived", "lives", "is living"], "has lived"),
      mcq("The new school ____ next year.", ["will be opened", "will open by", "is opening by", "opened"], "will be opened"),
      mcq("The girl ____ won the prize is my cousin.", ["who", "which", "where", "whose"], "who"),
      tf("'Already' is often used with the present perfect.", "True"),
      tf("'The cake was eaten by the children' is in the active voice.", "False"),
      tf("Non-defining relative clauses are separated by commas.", "True"),
      complete("The passive of 'They clean the room' is: The room ____ cleaned.", "is", "was"),
      complete("Use the relative pronoun ____ for possession.", "whose", "who"),
      essay("Write a short paragraph (60 words) about your favourite place in Egypt.", "My favourite place in Egypt is Luxor. Firstly, it has amazing temples such as Karnak. Moreover, the Nile there is calm and beautiful. Finally, the people are friendly, so I always enjoy my visits."),
      essay("Explain the difference between the present perfect and the past simple, with an example of each.", "The past simple is for finished actions at a stated time: I met him yesterday. The present perfect links the past to now with no stated time: I have met him before."),
    ],
  },
  {
    level: "3rd Secondary",
    name: "English: Thanaweya Amma Exam Prep",
    description: "Conditionals, reported speech, reading skills and essay writing for the 3rd Secondary exam.",
    lessons: [
      {
        name: "Conditionals 0, 1, 2 and 3", types: ["summary", "video", "file", "link"],
        summary: "Zero: If you heat ice, it melts. First: If it rains, I will stay home. Second: If I had money, I would travel. Third: If I had studied, I would have passed.",
        video: "h-Np7dmvw0U", link: [wikiEn("Conditional_sentence"), "Conditional sentence (Wikipedia)"],
        problems: ["If I ____ (be) you, I would revise every day.", "If she had left early, she ____ (catch) the train.", "If you mix red and white, you ____ (get) pink."],
        mini: [mq("q1", "mcq", "If I ____ rich, I would buy a farm.", ["were", "am", "will be", "had been"], "were"), mqTf("q2", "The third conditional talks about the past.", "True")],
      },
      {
        name: "Reported Speech", types: ["richText", "audio", "image"],
        notes: "When the reporting verb is in the past, move the tense back: 'I am tired' -> He said (that) he was tired. Change pronouns and time words: today -> that day, tomorrow -> the next day.",
        image: "Direct -> Reported",
        mini: [mq("q1", "mcq", "'I will call you,' she said. -> She said she ____ call me.", ["would", "will", "can", "shall"], "would")],
      },
      {
        name: "Reading Skills: Main Idea and Inference", types: ["summary", "richText", "file"],
        summary: "Read the questions first, then skim the passage for the main idea. The main idea is often in the first or last sentence of a paragraph.",
        notes: "Inference questions ask what the writer suggests but does not say. Find the evidence in the text before you choose an answer.",
        problems: ["Read a news article and write its main idea in one sentence.", "Underline two clues that support an inference.", "Give the passage a suitable title."],
        mini: [mqTf("q1", "An inference is stated directly in the text.", "False")],
      },
      {
        name: "Essay Writing: Opinion Essays", types: ["richText", "image", "link"],
        notes: "Plan four parts: an introduction with your opinion, two body paragraphs with reasons and examples, and a conclusion that restates your view. Keep to the word limit.",
        image: "Introduction -> Body -> Conclusion", link: [wikiEn("Essay"), "Essay (Wikipedia)"],
        mini: [],
      },
    ],
    bank: [
      mcq("If you study hard, you ____ succeed.", ["will", "would", "would have", "had"], "will"),
      mcq("He said, 'I am busy.' -> He said that he ____ busy.", ["was", "is", "has been", "will be"], "was"),
      mcq("If they had trained more, they ____ the match.", ["would have won", "will win", "would win", "won"], "would have won"),
      tf("The second conditional is used for unreal or unlikely present situations.", "True"),
      tf("In reported speech, 'tomorrow' usually becomes 'the next day'.", "True"),
      tf("An opinion essay should not include examples.", "False"),
      complete("'I can swim,' he said. -> He said he ____ swim.", "could", "can"),
      complete("If water reaches 100 degrees Celsius, it ____.", "boils", "boiled"),
      essay("Write an opinion essay (120 words): Should students use mobile phones at school?", "In my opinion, students should use phones at school only for learning. Firstly, phones give quick access to dictionaries and research. However, games and social media distract students in class. Therefore, schools should allow phones with clear rules."),
      essay("Explain the difference between the second and third conditionals, with an example of each.", "The second conditional imagines an unreal present: If I had time, I would help. The third imagines a different past: If I had had time, I would have helped."),
    ],
  },
];

module.exports = { COURSES };
