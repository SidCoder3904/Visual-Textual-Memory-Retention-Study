// Types for the survey app
export interface ParticipantInfo {
  age: string;
  gender: string;
  preferredLanguage: string;
}

export interface Participant {
  info: ParticipantInfo;
  condition: "text" | "visual";
  phaseCompleted: {
    stimulus: boolean;
    test: boolean;
  };
  testRoundsCompleted: number[];
  stimuliSeen: number[];
  responses: {
    fillups: Record<
      string,
      {
        round: number;
        stimulusId: number;
        questionNo: 1 | 2;
        questionText: string;
        response: string;
        timeSpent: number;
      }
    >;
  };
  timing: {
    stimulusStart?: number;
    stimulusTimes: Record<number, number>;
    testStart?: number;
  };
  createdAt: number;
}

export interface Stimulus {
  id: number;
  text: string;
  imageUrl: string;
  roundQuestions: Record<
    1 | 2 | 3,
    {
      question1: string;
      question2: string;
    }
  >;
}

export type AppMode = "stimulus" | "test";

// Default stimuli data
export const defaultStimuli: Stimulus[] = [
  {
    id: 1,
    text: "The Eiffel Tower, located in Paris, France, was constructed between 1887 and 1889 as the entrance arch for the 1889 World's Fair. Standing at 330 meters tall, it was the world's tallest man-made structure until 1930. The tower is named after Gustave Eiffel, whose company designed and built the structure.",
    imageUrl: "https://images.unsplash.com/photo-1511739001486-6bfe10ce65f4?w=600&h=400&fit=crop",
    roundQuestions: {
      1: {
        question1: "What was the purpose of the Eiffel Tower when it was originally built?",
        question2: "In what year was the Eiffel Tower completed?",
      },
      2: {
        question1: "Name the engineer after whom the Eiffel Tower is named.",
        question2: "In which city is the Eiffel Tower located?",
      },
      3: {
        question1: "How tall is the Eiffel Tower approximately?",
        question2: "The Eiffel Tower was built for which fair?",
      },
    },
  },
  {
    id: 2,
    text: "The Great Wall of China stretches over 21,000 kilometers and was built over many centuries by various Chinese dynasties. Construction began as early as the 7th century BC, with the most well-known sections built during the Ming Dynasty (1368-1644). The wall was primarily built for protection against invasions.",
    imageUrl: "https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=600&h=400&fit=crop",
    roundQuestions: {
      1: {
        question1: "Why was the Great Wall of China primarily built?",
        question2: "During which dynasty were the most famous sections of the Great Wall built?",
      },
      2: {
        question1: "Approximately how long is the Great Wall of China?",
        question2: "Construction of the Great Wall began as early as which century?",
      },
      3: {
        question1: "Which dynasty built the best-known sections of the wall?",
        question2: "The Great Wall was mainly used for:",
      },
    },
  },
  {
    id: 3,
    text: "The Amazon Rainforest covers approximately 5.5 million square kilometers and spans nine countries in South America. It produces about 20% of the world's oxygen and is home to over 10% of all species on Earth. The Amazon River, which flows through the forest, is the largest river by volume in the world.",
    imageUrl: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=600&h=400&fit=crop",
    roundQuestions: {
      1: {
        question1: "What percentage of the world's oxygen does the Amazon Rainforest produce?",
        question2: "How many countries does the Amazon Rainforest span across?",
      },
      2: {
        question1: "Name the river that flows through the Amazon Rainforest.",
        question2: "What is the approximate area covered by the Amazon Rainforest?",
      },
      3: {
        question1: "About what share of Earth's species lives in the Amazon?",
        question2: "The Amazon River is the largest in the world by:",
      },
    },
  },
  {
    id: 4,
    text: "Mount Everest, located in the Himalayas on the border between Nepal and Tibet, is the tallest mountain on Earth at 8,849 meters above sea level. The first confirmed summit was achieved by Edmund Hillary and Tenzing Norgay on May 29, 1953. The mountain is known as Sagarmatha in Nepali and Chomolungma in Tibetan.",
    imageUrl: "https://images.unsplash.com/photo-1516302752625-fcc3c50ae61f?w=600&h=400&fit=crop",
    roundQuestions: {
      1: {
        question1: "What are the local names for Mount Everest in Nepali and Tibetan?",
        question2: "Who were the first confirmed climbers to reach the summit of Mount Everest?",
      },
      2: {
        question1: "What is Mount Everest's height above sea level?",
        question2: "Mount Everest lies on the border between Nepal and:",
      },
      3: {
        question1: "In which mountain range is Mount Everest located?",
        question2: "The first confirmed summit was achieved in:",
      },
    },
  },
];

// LocalStorage helpers
const STORAGE_KEY = "memory_study_participants";
const STIMULI_KEY = "memory_study_stimuli";
const MODE_KEY = "memory_study_mode";

function normalizeParticipant(participant: Participant): Participant {
  const normalized = participant as Participant & {
    testRoundsCompleted?: number[];
    responses?: Participant["responses"];
  };

  if (!Array.isArray(normalized.testRoundsCompleted)) {
    normalized.testRoundsCompleted = [];
  }

  if (!normalized.responses) {
    normalized.responses = { fillups: {} };
  }

  if (!normalized.responses.fillups) {
    normalized.responses.fillups = {};
  }

  return normalized;
}

function toRoundQuestionSet(stimulus: Stimulus): Stimulus["roundQuestions"] {
  const legacy = stimulus as {
    recallQuestion?: string;
    recognitionQuestion?: string;
    roundQuestions?: Record<number, { fillUpQuestion?: string; mcqQuestion?: string; question1?: string; question2?: string }>;
  };
  const fallbackQ1 = legacy.recallQuestion || "";
  const fallbackQ2 = legacy.recognitionQuestion || "";

  return {
    1: {
      question1:
        legacy.roundQuestions?.[1]?.question1 ||
        legacy.roundQuestions?.[1]?.fillUpQuestion ||
        fallbackQ1,
      question2:
        legacy.roundQuestions?.[1]?.question2 ||
        legacy.roundQuestions?.[1]?.mcqQuestion ||
        fallbackQ2,
    },
    2: {
      question1:
        legacy.roundQuestions?.[2]?.question1 ||
        legacy.roundQuestions?.[2]?.fillUpQuestion ||
        fallbackQ1,
      question2:
        legacy.roundQuestions?.[2]?.question2 ||
        legacy.roundQuestions?.[2]?.mcqQuestion ||
        fallbackQ2,
    },
    3: {
      question1:
        legacy.roundQuestions?.[3]?.question1 ||
        legacy.roundQuestions?.[3]?.fillUpQuestion ||
        fallbackQ1,
      question2:
        legacy.roundQuestions?.[3]?.question2 ||
        legacy.roundQuestions?.[3]?.mcqQuestion ||
        fallbackQ2,
    },
  };
}

export function getParticipants(): Record<string, Participant> {
  if (typeof window === "undefined") return {};
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return {};
  const parsed = JSON.parse(data) as Record<string, Participant>;
  const normalizedEntries = Object.entries(parsed).map(([id, participant]) => [
    id,
    normalizeParticipant(participant),
  ]);
  return Object.fromEntries(normalizedEntries);
}

export function saveParticipant(id: string, participant: Participant): void {
  const participants = getParticipants();
  participants[id] = participant;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(participants));
}

export function getParticipant(id: string): Participant | null {
  const participants = getParticipants();
  const participant = participants[id];
  return participant ? normalizeParticipant(participant) : null;
}

export function deleteAllParticipants(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function deleteParticipant(id: string): void {
  const participants = getParticipants();
  delete participants[id];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(participants));
}

export function getStimuli(): Stimulus[] {
  if (typeof window === "undefined") return defaultStimuli;
  const data = localStorage.getItem(STIMULI_KEY);
  const parsed = data ? (JSON.parse(data) as Stimulus[]) : defaultStimuli;
  return parsed.map((stimulus) => ({
    ...stimulus,
    roundQuestions: toRoundQuestionSet(stimulus),
  }));
}

export function saveStimuli(stimuli: Stimulus[]): void {
  localStorage.setItem(STIMULI_KEY, JSON.stringify(stimuli));
}

export function getAppMode(): AppMode {
  if (typeof window === "undefined") return "stimulus";
  return (localStorage.getItem(MODE_KEY) as AppMode) || "stimulus";
}

export function setAppMode(mode: AppMode): void {
  localStorage.setItem(MODE_KEY, mode);
}

export function validateEntryNumber(entryNumber: string): boolean {
  // Format: YYYYABC1234 (4 digit year + 3 letters + 4 digits)
  const pattern = /^\d{4}[A-Z]{3}\d{4}$/;
  return pattern.test(entryNumber.toUpperCase());
}

export function exportToCSV(): string {
  const participants = getParticipants();
  const stimuli = getStimuli();
  
  const rows: string[][] = [];
  rows.push([
    "entry_number",
    "condition",
    "age",
    "gender",
    "preferred_language",
    "round",
    "stimulus_id",
    "test_type",
    "question_no",
    "answer_given",
    "time_spent",
  ]);

  for (const [id, participant] of Object.entries(participants)) {
    const responses = Object.values(participant.responses.fillups).sort((a, b) => {
      if (a.round !== b.round) return a.round - b.round;
      if (a.stimulusId !== b.stimulusId) return a.stimulusId - b.stimulusId;
      return a.questionNo - b.questionNo;
    });
    for (const response of responses) {
      rows.push([
        id,
        participant.condition,
        participant.info.age,
        participant.info.gender,
        participant.info.preferredLanguage,
        response.round.toString(),
        response.stimulusId.toString(),
        participant.condition,
        response.questionNo.toString(),
        response.response,
        response.timeSpent.toString(),
      ]);
    }
  }

  return rows.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")).join("\n");
}
