export type ToneDefinition = {
  id: string;
  label: string;
  description: string;
  /** Instructions for the model (Japanese). */
  instruction: string;
};

export const TONES: readonly ToneDefinition[] = [
  {
    id: "polite",
    label: "丁寧",
    description: "相手を立て、やわらかく礼儀正しいビジネス調子に整えます。",
    instruction:
      "丁寧語・敬語を適切に使い、相手への敬意が伝わるビジネスメールの本文調に書き換えてください。冗長になりすぎないよう注意してください。",
  },
  {
    id: "concise",
    label: "簡潔",
    description: "要点だけを短く、読みやすくまとめます。",
    instruction:
      "冗長な表現を削り、事実と依頼・結論が一目で分かるよう、できるだけ短い文と段落でまとめてください。",
  },
  {
    id: "apology",
    label: "謝罪",
    description: "問題や迷惑をお詫びする場面向けの落ち着いたトーンにします。",
    instruction:
      "謝罪の意を明確にしつつ、言い訳に聞こえないよう誠実さを出してください。過度に卑下しすぎない程度に留めてください。",
  },
  {
    id: "request",
    label: "依頼",
    description: "お願いや依頼が伝わりやすい、前向きな依頼調にします。",
    instruction:
      "依頼内容・期限・必要なら背景をはっきり示し、相手が行動しやすい依頼文にしてください。",
  },
  {
    id: "report",
    label: "報告",
    description: "状況や結果を上司・関係者へ報告する文体に整えます。",
    instruction:
      "事実→経緯→現状→次のアクション（あれば）が追いやすい報告調にしてください。断定的すぎず、事実ベースで書いてください。",
  },
] as const;

const TONE_IDS = new Set(TONES.map((t) => t.id));

export function isValidToneId(id: string): boolean {
  return TONE_IDS.has(id);
}

export function getToneById(id: string): ToneDefinition | undefined {
  return TONES.find((t) => t.id === id);
}
