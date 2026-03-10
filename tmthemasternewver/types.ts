
export enum AIMode {
  CHAT = 'Chat',
  CODE = 'Code',
  DEEP = 'Deep',
  FAST = 'Fast',
  CREATIVE = 'Creative',
  MATH = 'Math',
  TRADING = 'Trading',
  RESEARCH = 'Research'
}

export enum Theme {
  DARK = 'Dark',
  LIGHT = 'Light',
  MATRIX = 'Matrix',
  CYBERPUNK = 'Cyberpunk',
  GALAXY = 'Galaxy',
  PIXEL = 'Pixel'
}

export enum Language {
  ENGLISH = 'English',
  SPANISH = 'Spanish',
  FRENCH = 'French',
  GERMAN = 'German',
  CHINESE = 'Chinese',
  JAPANESE = 'Japanese',
  VIETNAMESE = 'Vietnamese'
}

export interface Attachment {
  name: string;
  type: 'image' | 'file';
  mimeType: string;
  data: string; // Base64
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  thought?: string;
  attachments?: Attachment[];
  groundingSources?: GroundingSource[];
  suggestedQuestions?: string[];
  timestamp: number;
  countdownEnd?: number; // Timestamp when countdown ends
}

export interface Folder {
  id: string;
  name: string;
  color?: string;
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  folderId?: string;
  mode: AIMode;
  language: Language;
  lastTimestamp: number;
}

export interface TranslationStrings {
  placeholder: string;
  send: string;
  thinking: string;
  newChat: string;
  history: string;
  settings: string;
  modes: { [key in AIMode]: string };
  languages: { [key in Language]: string };
  themes: { [key in Theme]: string };
  attachmentAdded: string;
  copy: string;
  copied: string;
  workspaces: string;
  newFolderPrompt: string;
  recentChats: string;
  roadmap: string;
  expectedUpdate: string;
  thoughtProcess: string;
  renameChatPrompt: string;
  renameFolderPrompt: string;
  serverOverload: string;
  serverOverloadDetail: string;
  mathResult: string;
  enterpriseIntelligence: string;
  helpful: string;
  notHelpful: string;
  coreConnectionFailed: string;
  roadmapTitle: string;
  voteForFeatures: string;
  vote: string;
  votes: string;
  voteNote: string;
  ask: string;
  uploadFile: string;
  tools: string;
  specializedTools: string;
  promptBuilder: string;
  promptBuilderDesc: string;
  codeDev: string;
  mathSci: string;
  marketAnalysis: string;
  upgradePro: string;
  ecoMode: string;
  modeFastDesc: string;
  modeDeepDesc: string;
  modeCreativeDesc: string;
  modeResearchDesc: string;
  modeChatDesc: string;
  stopGenerating: string;
  analyzingDeep: string;
  processingData: string;
  verifiedSources: string;
  customTheme: string;
  ambientSound: string;
  updates: { [key: string]: { title: string; desc: string } };
}

export type Translations = {
  [key in Language]: TranslationStrings;
};
