
export enum AppState {
  LOGIN = 'LOGIN',
  SIGNUP = 'SIGNUP', // Cadastro rápido interno
  TERMS = 'TERMS',
  MAIN = 'MAIN',
  DEV_LOGIN = 'DEV_LOGIN',
  BANNED = 'BANNED',
  KEY_CENTER = 'KEY_CENTER',
  REGISTRATION_PORTAL = 'REGISTRATION_PORTAL' // O "outro site" de criação de contas
}

export interface User {
  name: string;
  isDev: boolean;
  agreedToTerms: boolean;
}

export interface EssayRequest {
  topic: string;
  type: 'essay' | 'summary' | 'creative' | 'technical';
  tone: 'formal' | 'academic' | 'casual';
  wordCount: number;
}
