import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';

// Kolory akcentów (do potwierdzenia z klientem)
const MINT = '#3DF1C9'; // Arburg Industrial Mint (propozycja)
const MAGENTA = '#FF2BA6'; // Daremon Magenta (propozycja)

type CaseFile = {
  id: string;
  date: string; // ISO date
  title: string;
  summary: string;
  tags: string[];
  fileUrl?: string;
};

type Track = {
  id: string;
  title: string;
  artist: string;
  cover?: string;
  url?: string; // stream lub plik
  description?: string;
  playlist?: string;
};

type Comment = {
  id: string;
  name: string;
  message: string;
  createdAt: number;
  reactions: { up: number; down: number; laugh: number; angry: number };
};

const STORAGE_KEYS = {
  STREAM_URL: 'ra_stream_url',
  COMMENTS: 'ra_comments',
  REACTIONS_PREFIX: 'ra_react_', // + content id
};

const mockNews = [
  'Nowa audycja: Rompa Rampa — satyra i rytm',
  'Publikacja: Analiza „Niebieska Karta” w kontekście spraw rodzinnych',
  'Wywiad: DJ Bóbr o wolności słowa i literze prawa',
];

const mockCaseFiles: CaseFile[] = [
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

const mockTracks: Track[] = [
  { id: 't1', title: 'Rompa Rampa', artist: 'Radio Adamowo', description: 'Satyryczna audycja rytmiczna.' },
  { id: 't2', title: 'Barbara Wiedźma', artist: 'Radio Adamowo', description: 'Mroczna ballada społeczna.' },
  { id: 't3', title: 'DJ Bóbr — Sesja 001', artist: 'DJ Bóbr', description: 'Selektorska podróż przez eter.' },
];

function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore
    }
  }, [key, value]);
  return [value, setValue] as const;
}

export default function RadioAdamowoDashboard() {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [streamUrl, setStreamUrl] = useLocalStorage<string>(STORAGE_KEYS.STREAM_URL, '');
  const [tempStreamUrl, setTempStreamUrl] = useState<string>(streamUrl);

  // Comments state
  const [comments, setComments] = useLocalStorage<Comment[]>(STORAGE_KEYS.COMMENTS, [
    {
      id: 'c1',
      name: 'Gość',
      message: 'Witaj w Radiu Adamowo!',
      createdAt: Date.now() - 1000 * 60 * 5,
      reactions: { up: 3, down: 0, laugh: 1, angry: 0 },
    },
  ]);

  // News ticker animacja: nie wymaga stanu (CSS)
  const [caseQuery, setCaseQuery] = useState<string>('');
  const [activeCase, setActiveCase] = useState<CaseFile | null>(null);

  const filteredCases = useMemo(() => {
    const q = caseQuery.trim().toLowerCase();
    if (!q) return mockCaseFiles.sort((a, b) => a.date.localeCompare(b.date));
    return mockCaseFiles
      .filter(
        (cf) =>
          cf.title.toLowerCase().includes(q) ||
          cf.summary.toLowerCase().includes(q) ||
          cf.tags.some((t) => t.toLowerCase().includes(q)),
      )
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [caseQuery]);

  const playStream = (url: string) => {
    if (!audioRef.current || !url) return;
    audioRef.current.src = url;
    audioRef.current.play().catch(() => {
      // użytkownik może wymagać interakcji — polegamy na przycisku
    });
  };

  useEffect(() => {
    // Aktualizuj lokalny input, gdy streamUrl się zmieni
    setTempStreamUrl(streamUrl);
  }, [streamUrl]);

  const addComment = (name: string, message: string) => {
    const c: Comment = {
      id: `c_${Date.now()}`,
      name: name || 'Anonim',
      message: message.trim(),
      createdAt: Date.now(),
      reactions: { up: 0, down: 0, laugh: 0, angry: 0 },
    };
    if (!c.message) return;
    setComments([c, ...comments]);
  };

  const reactTo = (id: string, type: keyof Comment['reactions']) => {
    setComments(
      comments.map((c) => (c.id === id ? { ...c, reactions: { ...c.reactions, [type]: c.reactions[type] + 1 } } : c)),
    );
  };

  const setTrackAsStream = (track: Track) => {
    if (!track.url) return;
    setStreamUrl(track.url);
    setTempStreamUrl(track.url);
    playStream(track.url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-neutral-900 to-black">
      <header className="sticky top-0 z-30 backdrop-blur supports-[backdrop-filter]:bg-black/60 border-b border-neutral-800">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-full"
              style={{
                background: `radial-gradient(40% 40% at 50% 50%, ${MINT} 0%, transparent 60%), radial-gradient(40% 40% at 70% 30%, ${MAGENTA} 0%, transparent 70%)`,
                boxShadow: `0 0 30px ${MINT}66, 0 0 24px ${MAGENTA}44`,
              }}
              aria-hidden
            />
            <h1 className="text-xl font-semibold tracking-tight">Radio Adamowo</h1>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => {
                if (streamUrl) playStream(streamUrl);
              }}
              className="text-black font-semibold"
              style={{ backgroundColor: MINT }}
            >
              Słuchaj na żywo
            </Button>
            <Button variant="outline" className="border-neutral-700 hover:bg-neutral-800" onClick={() => {
              const el = document.getElementById('support');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}>
              Wesprzyj
            </Button>
            <Button variant="ghost" className="hover:bg-neutral-800" onClick={() => {
              const el = document.getElementById('community');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}>
              Dołącz
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-8">
        <section className="grid md:grid-cols-[1.2fr,0.8fr] gap-6">
          <Card className="bg-neutral-950 border-neutral-800">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Odtwarzacz</span>
                <span className="text-xs text-neutral-400">HLS/MP3/stream URL</span>
              </CardTitle>
              <CardDescription className="text-neutral-400">
                „Słuchaj szumu prawdy w eterze manipulacji”
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-[1fr,auto] gap-2">
                <div className="space-y-2">
                  <Label htmlFor="stream">URL strumienia</Label>
                  <Input
                    id="stream"
                    placeholder="https://example.com/stream.m3u8 lub .mp3"
                    value={tempStreamUrl}
                    onChange={(e) => setTempStreamUrl(e.target.value)}
                    className="bg-neutral-900 border-neutral-800"
                  />
                </div>
                <div className="flex items-end">
                  <Button
                    onClick={() => {
                      setStreamUrl(tempStreamUrl);
                      if (tempStreamUrl) playStream(tempStreamUrl);
                    }}
                    className="text-black font-semibold"
                    style={{ backgroundColor: MINT }}
                  >
                    Ustaw i graj
                  </Button>
                </div>
              </div>

              <div className="rounded-lg overflow-hidden border border-neutral-800">
                <audio ref={audioRef} controls className="w-full bg-black" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-neutral-950 border-neutral-800">
            <CardHeader>
              <CardTitle>Aktualności</CardTitle>
              <CardDescription className="text-neutral-400">Najnowsze publikacje i wpisy</CardDescription>
            </CardHeader>
            <CardContent>
              <div
                className="relative overflow-hidden rounded-md border border-neutral-800"
                style={{ boxShadow: `0 0 24px ${MAGENTA}22` }}
              >
                <div className="animate-[marquee_18s_linear_infinite] whitespace-nowrap py-3 px-4">
                  {mockNews.map((n, i) => (
                    <span key={i} className="mr-8 text-sm text-neutral-200">
                      <span className="inline-block w-2 h-2 rounded-full mr-2" style={{ backgroundColor: MINT }} />
                      {n}
                    </span>
                  ))}
                </div>
              </div>
              <style>{`
                @keyframes marquee {
                  0% { transform: translateX(0%); }
                  100% { transform: translateX(-50%); }
                }
              `}</style>
            </CardContent>
          </Card>
        </section>

        <section>
          <Tabs defaultValue="archiwum" className="w-full">
            <TabsList className="bg-neutral-950 border border-neutral-800">
              <TabsTrigger value="archiwum">Archiwum Sprawy</TabsTrigger>
              <TabsTrigger value="muzyka">Muzyka i Audycje</TabsTrigger>
              <TabsTrigger value="spolecznosc">Społeczność</TabsTrigger>
              <TabsTrigger value="analizy">Analizy</TabsTrigger>
              <TabsTrigger value="sklep">Sklep / Wsparcie</TabsTrigger>
              <TabsTrigger value="o_projekcie">O Projekcie</TabsTrigger>
            </TabsList>

            <TabsContent value="archiwum" className="mt-4">
              <Card className="bg-neutral-950 border-neutral-800">
                <CardHeader>
                  <CardTitle>Archiwum sprawy</CardTitle>
                  <CardDescription className="text-neutral-400">
                    Oś czasu dokumentów i zdarzeń (kliknij po szczegóły)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-[260px,1fr] gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="case-query">Szukaj</Label>
                      <Input
                        id="case-query"
                        placeholder='np. "Niebieska Karta", "II K 568/21"'
                        value={caseQuery}
                        onChange={(e) => setCaseQuery(e.target.value)}
                        className="bg-neutral-900 border-neutral-800"
                      />
                      <p className="text-xs text-neutral-500">
                        Wyniki: {filteredCases.length}
                      </p>
                    </div>
                    <div className="space-y-4">
                      <ol className="relative border-l border-neutral-800 pl-4">
                        {filteredCases.map((cf) => (
                          <li key={cf.id} className="mb-6 ml-2">
                            <div className="absolute -left-1.5 mt-1.5 w-3 h-3 rounded-full" style={{ backgroundColor: MAGENTA }} />
                            <div className="flex items-center gap-2">
                              <time className="text-sm text-neutral-400 w-28 shrink-0">{new Date(cf.date).toLocaleDateString('pl-PL')}</time>
                              <Button
                                variant="ghost"
                                className="justify-start px-2 hover:bg-neutral-900"
                                onClick={() => setActiveCase(cf)}
                              >
                                <span className="text-left font-medium">{cf.title}</span>
                              </Button>
                            </div>
                            <div className="mt-1 flex gap-2 flex-wrap">
                              {cf.tags.map((t) => (
                                <Badge key={t} variant="secondary" className="bg-neutral-800 border border-neutral-700 text-neutral-200">{t}</Badge>
                              ))}
                            </div>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Dialog open={!!activeCase} onOpenChange={(open) => !open && setActiveCase(null)}>
                <DialogContent className="bg-neutral-950 border-neutral-800 max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>{activeCase?.title}</DialogTitle>
                    <DialogDescription className="text-neutral-400">
                      {activeCase && new Date(activeCase.date).toLocaleString('pl-PL')}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-3">
                    <p className="text-neutral-200">{activeCase?.summary}</p>
                    <div className="flex gap-2 flex-wrap">
                      {activeCase?.tags.map((t) => (
                        <Badge key={t} variant="secondary" className="bg-neutral-800 border border-neutral-700 text-neutral-200">{t}</Badge>
                      ))}
                    </div>
                    {activeCase?.fileUrl ? (
                      <a
                        href={activeCase.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 text-sm underline"
                        style={{ color: MINT }}
                      >
                        Otwórz dokument
                      </a>
                    ) : (
                      <p className="text-sm text-neutral-500">Dodaj URL pliku PDF/tekstowego, aby udostępnić dokument.</p>
                    )}
                  </div>
                </DialogContent>
              </Dialog>
            </TabsContent>

            <TabsContent value="muzyka" className="mt-4">
              <Card className="bg-neutral-950 border-neutral-800">
                <CardHeader>
                  <CardTitle>Muzyka i Audycje</CardTitle>
                  <CardDescription className="text-neutral-400">Biblioteka nagrań i playlisty</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {mockTracks.map((t) => (
                      <div key={t.id} className="rounded-lg overflow-hidden border border-neutral-800">
                        <div
                          className="h-36 w-full"
                          style={{
                            background: `linear-gradient(135deg, ${MINT}22, transparent 40%), linear-gradient(225deg, ${MAGENTA}22, transparent 50%)`,
                          }}
                        />
                        <div className="p-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="font-medium">{t.title}</h3>
                              <p className="text-sm text-neutral-400">{t.artist}</p>
                            </div>
                            <Button
                              size="sm"
                              className="text-black"
                              style={{ backgroundColor: MINT }}
                              onClick={() => setTrackAsStream({ ...t, url: t.url || streamUrl })}
                              title="Odtwórz (użyje aktualnego URL streamu, jeśli track url brak)"
                            >
                              ▶
                            </Button>
                          </div>
                          <p className="text-sm text-neutral-300">{t.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="spolecznosc" className="mt-4">
              <div id="community" />
              <Card className="bg-neutral-950 border-neutral-800">
                <CardHeader>
                  <CardTitle>Społeczność i Komentarze</CardTitle>
                  <CardDescription className="text-neutral-400">
                    Komentarze zapisywane lokalnie (MVP). Realtime/chat i role dodamy po wyborze Supabase.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <CommentForm onSubmit={addComment} />
                  <Separator className="bg-neutral-800" />
                  <div className="space-y-4">
                    {comments.length === 0 && (
                      <p className="text-sm text-neutral-500">Brak komentarzy. Dodaj pierwszy wpis.</p>
                    )}
                    {comments.map((c) => (
                      <div key={c.id} className="p-3 rounded-lg border border-neutral-800 bg-neutral-950/60">
                        <div className="flex items-center justify-between">
                          <div className="font-medium">{c.name}</div>
                          <div className="text-xs text-neutral-500">
                            {new Date(c.createdAt).toLocaleString('pl-PL')}
                          </div>
                        </div>
                        <p className="mt-1 text-neutral-200">{c.message}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <ReactionButton label="👍" count={c.reactions.up} onClick={() => reactTo(c.id, 'up')} />
                          <ReactionButton label="👎" count={c.reactions.down} onClick={() => reactTo(c.id, 'down')} />
                          <ReactionButton label="😂" count={c.reactions.laugh} onClick={() => reactTo(c.id, 'laugh')} />
                          <ReactionButton label="😡" count={c.reactions.angry} onClick={() => reactTo(c.id, 'angry')} />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analizy" className="mt-4">
              <Card className="bg-neutral-950 border-neutral-800">
                <CardHeader>
                  <CardTitle>Analizy i Publikacje</CardTitle>
                  <CardDescription className="text-neutral-400">Artykuły eksperckie i raporty</CardDescription>
                </CardHeader>
                <CardContent className="grid md:grid-cols-2 gap-4">
                  <ArticleCard
                    title="Psychologia manipulacji — przegląd"
                    summary="Mechanizmy wpływu społecznego, profile i techniki odporności."
                    tags={['psychologia', 'manipulacja']}
                    link="#"
                  />
                  <ArticleCard
                    title="Prawo rodzinne — najczęstsze mity"
                    summary="Fakty i mity w praktyce orzeczniczej — przewodnik po błędach."
                    tags={['prawo', 'rodzina']}
                    link="#"
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="sklep" className="mt-4">
              <div id="support" />
              <Card className="bg-neutral-950 border-neutral-800">
                <CardHeader>
                  <CardTitle>Sklep / Wsparcie</CardTitle>
                  <CardDescription className="text-neutral-400">Wspieraj projekt lub pobierz materiały</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <Button className="text-black" style={{ backgroundColor: MINT }}>
                      Wesprzyj na Patronite
                    </Button>
                    <Button variant="outline" className="border-neutral-700 hover:bg-neutral-800">
                      PayPal
                    </Button>
                    <Button variant="outline" className="border-neutral-700 hover:bg-neutral-800">
                      Stripe
                    </Button>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <ProductCard name="Raport: Mechanizmy manipulacji" price="29 zł" />
                    <ProductCard name="Ebook: Archiwum i wolność" price="19 zł" />
                    <ProductCard name="Sample pack: DJ Bóbr" price="9 zł" />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="o_projekcie" className="mt-4">
              <Card className="bg-neutral-950 border-neutral-800">
                <CardHeader>
                  <CardTitle>O Projekcie</CardTitle>
                  <CardDescription className="text-neutral-400">
                    Radio Adamowo — archiwum prawdy i wolności
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-neutral-200">
                    Radio Adamowo to multimedialna platforma łącząca narrację osobistą, satyrę społeczną i archiwum sprawy rodzinnej.
                    Minimalistyczny, ciemny motyw z neonowymi akcentami oddaje klimat studia radiowego i archiwum.
                  </p>
                  <p className="text-neutral-300">
                    Symbolika: ∞, tonący statek, DJ Bóbr. Manifest: <em>„Radio Adamowo to archiwum prawdy i wolności”.</em>
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </section>
      </main>

      <footer className="mt-8 border-t border-neutral-800">
        <div className="max-w-6xl mx-auto px-4 py-6 text-sm text-neutral-500">
          © {new Date().getFullYear()} Radio Adamowo. Wszelkie prawa zastrzeżone.
        </div>
      </footer>
    </div>
  );
}

function ReactionButton({ label, count, onClick }: { label: string; count: number; onClick: () => void }) {
  return (
    <Button variant="ghost" size="sm" className="hover:bg-neutral-900 gap-2" onClick={onClick}>
      <span>{label}</span>
      <span className="text-xs text-neutral-400">{count}</span>
    </Button>
  );
}

function CommentForm({ onSubmit }: { onSubmit: (name: string, message: string) => void }) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  return (
    <div className="grid md:grid-cols-[200px,1fr,auto] gap-3">
      <div className="space-y-2">
        <Label htmlFor="cf-name">Imię/Nick</Label>
        <Input
          id="cf-name"
          placeholder="Twoje imię"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="bg-neutral-900 border-neutral-800"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="cf-msg">Wiadomość</Label>
        <Textarea
          id="cf-msg"
          placeholder="Zostaw komentarz..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="bg-neutral-900 border-neutral-800 min-h-[46px]"
        />
      </div>
      <div className="flex items-end">
        <Button
          className="text-black font-semibold"
          style={{ backgroundColor: '#3DF1C9' }}
          onClick={() => {
            onSubmit(name, message);
            setMessage('');
          }}
        >
          Wyślij
        </Button>
      </div>
    </div>
  );
}

function ArticleCard({
  title,
  summary,
  tags,
  link,
}: {
  title: string;
  summary: string;
  tags: string[];
  link: string;
}) {
  return (
    <div className="p-4 rounded-lg border border-neutral-800 bg-neutral-950/60">
      <h3 className="font-medium">{title}</h3>
      <p className="text-sm text-neutral-300 mt-1">{summary}</p>
      <div className="mt-2 flex gap-2 flex-wrap">
        {tags.map((t) => (
          <Badge key={t} variant="secondary" className="bg-neutral-800 border border-neutral-700 text-neutral-200">
            {t}
          </Badge>
        ))}
      </div>
      <div className="mt-3">
        <a href={link} className="text-sm underline" style={{ color: MINT }}>
          Czytaj więcej
        </a>
      </div>
    </div>
  );
}

function ProductCard({ name, price }: { name: string; price: string }) {
  return (
    <div className="p-4 rounded-lg border border-neutral-800 bg-neutral-950/60">
      <h3 className="font-medium">{name}</h3>
      <p className="text-sm text-neutral-400 mt-1">{price}</p>
      <div className="mt-3">
        <Button variant="outline" className="border-neutral-700 hover:bg-neutral-800">
          Dodaj do koszyka
        </Button>
      </div>
    </div>
  );
}