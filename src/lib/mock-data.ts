import type { CaseFile, Track } from './types';

export const mockNews = [
  'Nowa audycja: Rompa Rampa — satyra i rytm',
  'Publikacja: Analiza „Niebieska Karta” w kontekście spraw rodzinnych',
  'Wywiad: DJ Bóbr o wolności słowa i literze prawa',
];

export const mockCaseFiles: CaseFile[] = [
  {
    id: 'cf-2020-01',
    date: '2020-05-12',
    title: 'Darowizna nieruchomości — dokumentacja',
    summary: 'Pełna dokumentacja darowizny, oryginały i odpisy.',
    tags: ['darowizna', 'dokumenty'],
  },
  {
    id: 'cf-2021-02',
    date: '2021-09-28',
    title: 'Postępowanie II K 568/21 — akta',
    summary: 'Materiały z postępowania o sygnaturze II K 568/21.',
    tags: ['II K 568/21', 'proces', 'akta'],
  },
  {
    id: 'cf-2022-03',
    date: '2022-02-10',
    title: 'Niebieska Karta — interwencje i wnioski',
    summary: 'Zestawienie interwencji oraz wniosków powiązanych.',
    tags: ['Niebieska Karta', 'interwencje'],
  },
];

export const mockTracks: Track[] = [
  { id: 't1', title: 'Rompa Rampa', artist: 'Radio Adamowo', description: 'Satyryczna audycja rytmiczna.' },
  { id: 't2', title: 'Barbara Wiedźma', artist: 'Radio Adamowo', description: 'Mroczna ballada społeczna.' },
  { id: 't3', title: 'DJ Bóbr — Sesja 001', artist: 'DJ Bóbr', description: 'Selektorska podróż przez eter.' },
];
