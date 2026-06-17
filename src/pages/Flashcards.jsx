import { Edit3, Heart, Plus, RotateCcw, Share2, Sparkles, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import PageHeader from "../components/shared/PageHeader.jsx";
import { EmptyState, ErrorState, LoadingState } from "../components/shared/AsyncState.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { createFlashcard, createFlashcardDeck, deleteFlashcard, favoriteFlashcard, getFlashcardDecks, getFlashcards, reviewFlashcard, updateFlashcard } from "../services/studyService.js";

export default function Flashcards() {
  const { user } = useAuth();
  const [decks, setDecks] = useState([]);
  const [cards, setCards] = useState([]);
  const [activeDeck, setActiveDeck] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDeckForm, setShowDeckForm] = useState(false);
  const [deckDraft, setDeckDraft] = useState({ title: "", subject: "", visibility: "private" });
  const [cardDraft, setCardDraft] = useState({ front: "", back: "" });
  const [editingCardId, setEditingCardId] = useState(null);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  async function loadDecks(keepDeckId = activeDeck?.id) {
    if (!user) return;
    setLoading(true);
    setError("");
    try {
      const rows = await getFlashcardDecks(user.id);
      setDecks(rows);
      const nextDeck = rows.find((deck) => deck.id === keepDeckId) || rows[0] || null;
      setActiveDeck(nextDeck);
      setCards(nextDeck ? await getFlashcards(nextDeck.id) : []);
      setReviewIndex(0);
      setShowAnswer(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function selectDeck(deck) {
    setActiveDeck(deck);
    setCards(await getFlashcards(deck.id));
    setReviewIndex(0);
    setShowAnswer(false);
  }

  useEffect(() => { loadDecks(null); }, [user]);

  async function handleCreateDeck(event) {
    event?.preventDefault();
    if (!deckDraft.title.trim() || !user) return;
    const deck = await createFlashcardDeck({ ownerId: user.id, title: deckDraft.title.trim(), subject: deckDraft.subject.trim() || "Geral", visibility: deckDraft.visibility });
    setDeckDraft({ title: "", subject: "", visibility: "private" });
    setShowDeckForm(false);
    await loadDecks(deck.id);
  }

  function startEditCard(card) {
    setEditingCardId(card.id);
    setCardDraft({ front: card.front || "", back: card.back || "" });
  }

  function resetCardForm() {
    setEditingCardId(null);
    setCardDraft({ front: "", back: "" });
  }

  async function handleSaveCard(event) {
    event?.preventDefault();
    if (!activeDeck || !cardDraft.front.trim() || !cardDraft.back.trim()) return;
    if (editingCardId) {
      await updateFlashcard(editingCardId, { front: cardDraft.front.trim(), back: cardDraft.back.trim() });
    } else {
      await createFlashcard({ deckId: activeDeck.id, front: cardDraft.front.trim(), back: cardDraft.back.trim() });
    }
    resetCardForm();
    setCards(await getFlashcards(activeDeck.id));
  }

  async function handleDeleteCard(cardId) {
    await deleteFlashcard(cardId);
    const nextCards = await getFlashcards(activeDeck.id);
    setCards(nextCards);
    setReviewIndex((index) => Math.min(index, Math.max(nextCards.length - 1, 0)));
    setShowAnswer(false);
  }

  async function handleFavorite(card) {
    if (!user) return;
    await favoriteFlashcard({ profileId: user.id, flashcardId: card.id });
    setCards((current) => current.map((item) => item.id === card.id ? { ...item, favorite: true } : item));
  }

  async function handleReview(rating) {
    const card = cards[reviewIndex];
    if (!user || !card) return;
    await reviewFlashcard({ profileId: user.id, flashcardId: card.id, rating });
    setReviewIndex((index) => cards.length ? (index + 1) % cards.length : 0);
    setShowAnswer(false);
  }

  const currentCard = cards[reviewIndex] || null;
  const stats = useMemo(() => [
    ["Decks", `${decks.length} criados`],
    ["Cards no deck", `${cards.length} cards`],
    ["Compartilhamento", activeDeck?.visibility === "private" ? "Privado" : "Publico"]
  ], [decks.length, cards.length, activeDeck]);

  return (
    <main className="ce-page">
      <PageHeader
        eyebrow="Revisao ativa"
        title="Flashcards"
        description="Crie decks, adicione cards, edite, exclua, favorite e revise tudo pela interface."
        action={<button type="button" className="ce-primary-button" onClick={() => setShowDeckForm((value) => !value)}><Plus size={18} />Criar deck</button>}
      />

      {showDeckForm ? (
        <form onSubmit={handleCreateDeck} className="ce-card mb-5 grid gap-3 p-4 md:grid-cols-[1.2fr_1fr_160px_auto]">
          <input value={deckDraft.title} onChange={(event) => setDeckDraft({ ...deckDraft, title: event.target.value })} className="h-11 rounded-card border border-slate-200 bg-brand-page px-4 text-sm outline-none focus:border-brand-blue" placeholder="Nome do deck" />
          <input value={deckDraft.subject} onChange={(event) => setDeckDraft({ ...deckDraft, subject: event.target.value })} className="h-11 rounded-card border border-slate-200 bg-brand-page px-4 text-sm outline-none focus:border-brand-blue" placeholder="Materia" />
          <select value={deckDraft.visibility} onChange={(event) => setDeckDraft({ ...deckDraft, visibility: event.target.value })} className="h-11 rounded-card border border-slate-200 bg-brand-page px-4 text-sm outline-none focus:border-brand-blue">
            <option value="private">Privado</option>
            <option value="public">Publico</option>
          </select>
          <button className="ce-primary-button">Salvar deck</button>
        </form>
      ) : null}

      <section className="mb-5 grid gap-4 md:grid-cols-3">
        {stats.map(([title, text]) => (
          <div key={title} className="ce-card p-4">
            <Sparkles size={18} className="text-brand-blue" />
            <strong className="mt-2 block">{title}</strong>
            <span className="mt-1 block text-sm text-slate-500">{text}</span>
          </div>
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-5">
          <section className="grid gap-4 md:grid-cols-3">
            {loading ? <LoadingState label="Carregando decks..." /> : null}
            {error ? <ErrorState message={error} onRetry={() => loadDecks(activeDeck?.id)} /> : null}
            {!loading && !error && decks.length === 0 ? <EmptyState title="Nenhum deck ainda" description="Crie seu primeiro deck de revisao ativa." /> : null}
            {decks.map((deck) => {
              const count = deck.flashcards?.[0]?.count || 0;
              const isActive = activeDeck?.id === deck.id;
              return (
                <article key={deck.id} className={`ce-card cursor-pointer p-5 ${isActive ? "ring-2 ring-blue-200" : ""}`} onClick={() => selectDeck(deck)}>
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid h-12 w-12 place-items-center rounded-card bg-blue-50 text-brand-blue"><Sparkles size={22} /></span>
                    <span className={`ce-chip h-9 ${deck.visibility !== "private" ? "bg-blue-50 text-brand-blue" : ""}`}><Share2 size={17} />{deck.visibility === "private" ? "Privado" : "Publico"}</span>
                  </div>
                  <h2 className="mt-4 text-lg font-extrabold">{deck.title}</h2>
                  <p className="mt-1 text-sm text-slate-500">{deck.subject || "Geral"} - {count} cards</p>
                  <button type="button" className="ce-primary-button mt-4 w-full" onClick={(event) => { event.stopPropagation(); selectDeck(deck); }}><RotateCcw size={17} />Abrir deck</button>
                </article>
              );
            })}
          </section>

          <form onSubmit={handleSaveCard} className="ce-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-extrabold">{editingCardId ? "Editar card" : "Criar novo card"}</h2>
              {editingCardId ? <button type="button" className="ce-chip" onClick={resetCardForm}><X size={16} />Cancelar</button> : null}
            </div>
            {!activeDeck ? <p className="text-sm text-slate-500">Crie ou selecione um deck antes de adicionar cards.</p> : null}
            <div className="grid gap-3 md:grid-cols-2">
              <textarea value={cardDraft.front} onChange={(event) => setCardDraft({ ...cardDraft, front: event.target.value })} className="min-h-28 rounded-card border border-slate-200 bg-brand-page p-3 text-sm outline-none focus:border-brand-blue" placeholder="Frente do card: escreva a pergunta" />
              <textarea value={cardDraft.back} onChange={(event) => setCardDraft({ ...cardDraft, back: event.target.value })} className="min-h-28 rounded-card border border-slate-200 bg-brand-page p-3 text-sm outline-none focus:border-brand-blue" placeholder="Verso do card: escreva a resposta" />
            </div>
            <button className="ce-primary-button mt-3" disabled={!activeDeck}>{editingCardId ? "Atualizar flashcard" : "Salvar flashcard"}</button>
          </form>

          <section className="ce-card p-5">
            <h2 className="mb-4 font-extrabold">Cards do deck</h2>
            <div className="space-y-3">
              {cards.length === 0 ? <p className="text-sm text-slate-500">Nenhum card neste deck.</p> : null}
              {cards.map((card) => (
                <article key={card.id} className="rounded-card border border-slate-200 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <strong className="block text-sm">{card.front}</strong>
                      <span className="mt-1 block text-sm text-slate-500">{card.back}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" className="ce-chip" onClick={() => handleFavorite(card)}><Heart size={16} fill={card.favorite ? "currentColor" : "none"} />Favoritar</button>
                      <button type="button" className="ce-chip" onClick={() => startEditCard(card)}><Edit3 size={16} />Editar</button>
                      <button type="button" className="ce-chip" onClick={() => handleDeleteCard(card.id)}><Trash2 size={16} />Excluir</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="ce-card grid min-h-[300px] place-items-center p-8 text-center">
            <div>
              <p className="text-sm font-extrabold text-brand-blue">Revisao agora</p>
              <h2 className="mt-3 text-2xl font-extrabold">{currentCard ? (showAnswer ? currentCard.back : currentCard.front) : "Crie um card para iniciar suas revisoes."}</h2>
              <p className="mt-3 text-sm text-slate-500">Deck: {activeDeck?.title || "Nenhum deck selecionado"}</p>
              {currentCard ? (
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  <button type="button" className="ce-chip" onClick={() => setShowAnswer((value) => !value)}>{showAnswer ? "Ver pergunta" : "Ver resposta"}</button>
                  {["hard", "good", "easy"].map((item) => <button key={item} type="button" className="ce-primary-button" onClick={() => handleReview(item)}>{item}</button>)}
                </div>
              ) : null}
            </div>
          </section>
        </aside>
      </section>
    </main>
  );
}
