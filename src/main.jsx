import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { supabase } from './supabase.js';

const cards = [
  { id: 1, word: 'りんご', category: '食べ物', emoji: '🍎' },
  { id: 2, word: 'ライオン', category: '動物', emoji: '🦁' },
  { id: 3, word: 'ハリー・ポッター', category: '映画', emoji: '🎬' },
  { id: 4, word: 'パン', category: '食べ物', emoji: '🥖' },
  { id: 5, word: 'ゾウ', category: '動物', emoji: '🐘' },
  { id: 6, word: '千と千尋', category: '映画', emoji: '🌸' },
  { id: 7, word: 'サラダ', category: '食べ物', emoji: '🥗' },
  { id: 8, word: 'ペンギン', category: '動物', emoji: '🐧' },
];

const categories = [
  { name: '動物', color: '#b8ddcf' },
  { name: '食べ物', color: '#ffd8a8' },
  { name: '映画', color: '#c9c5ee' },
];

function App() {
  const [days, setDays] = useState(() => Number(localStorage.getItem('smokeFreeDays') || 3));
  const [answeredToday, setAnsweredToday] = useState(() => localStorage.getItem('answeredToday') === new Date().toDateString());
  const [checkOpen, setCheckOpen] = useState(false);
  const [remaining, setRemaining] = useState(cards);
  const [placed, setPlaced] = useState([]);
  const [selected, setSelected] = useState(null);
  const [hint, setHint] = useState(false);
  const [history, setHistory] = useState([]);
  const [shareOpen, setShareOpen] = useState(false);
  const [friends, setFriends] = useState([]);
  const [profileId, setProfileId] = useState(null);
  const [sessionId, setSessionId] = useState(null);

  const stages = [
    { title: '最初の一歩', icon: '🌱', unlocked: true },
    { title: '習慣づくり', icon: '🌿', unlocked: days >= 3 },
    { title: '自信の芽生え', icon: '🌳', unlocked: days >= 7 },
  ];

  const complete = remaining.length === 0;

  useEffect(() => {
    if (!complete || !supabase || !profileId) return;

    supabase.from('puzzle_progress').upsert({
      profile_id: profileId,
      stage: 1,
      cleared_cards: cards.length,
      total_clears: 1,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'profile_id' });

    supabase.from('user_badges').upsert({
      profile_id: profileId,
      badge_code: 'first_puzzle',
    }, { onConflict: 'profile_id,badge_code' });

    supabase.from('app_events').insert({
      profile_id: profileId,
      event_type: 'puzzle_completed',
      event_data: { stage: 1, cards: cards.length },
    });

    if (sessionId) {
      supabase.from('puzzle_sessions').update({
        completed: true,
        completed_at: new Date().toISOString(),
      }).eq('id', sessionId);
    }
  }, [complete, profileId, sessionId]);

  useEffect(() => {
    localStorage.setItem('smokeFreeDays', String(days));
  }, [days]);

  useEffect(() => {
    if (!supabase) return;

    async function initializeProfile() {
      const { data: authData } = await supabase.auth.getSession();
      let user = authData.session?.user;

      if (!user) {
        const { data, error } = await supabase.auth.signInAnonymously();
        if (error) {
          console.error('匿名ログインに失敗しました:', error.message);
          return;
        }
        user = data.user;
      }

      if (!user) return;
      setProfileId(user.id);

      const { data: profile } = await supabase
        .from('profiles')
        .select('smoke_free_days')
        .eq('id', user.id)
        .maybeSingle();

      if (profile) {
        setDays(profile.smoke_free_days);
      } else {
        await supabase.from('profiles').insert({
          id: user.id,
          display_name: 'あなた',
          smoke_free_days: days,
        });
      }

      const todayDate = new Date();
      const today = `${todayDate.getFullYear()}-${String(todayDate.getMonth() + 1).padStart(2, '0')}-${String(todayDate.getDate()).padStart(2, '0')}`;
      const { data: check } = await supabase
        .from('daily_checks')
        .select('smoke_free')
        .eq('profile_id', user.id)
        .eq('checked_at', today)
        .maybeSingle();
      if (check) setAnsweredToday(check.smoke_free);
    }

    initializeProfile();

    const channel = supabase
      .channel('profile-progress')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => loadFriends())
      .subscribe();

    async function loadFriends() {
      const { data } = await supabase
        .from('profiles')
        .select('id, display_name, smoke_free_days')
        .order('smoke_free_days', { ascending: false })
        .limit(20);
      setFriends(data || []);
    }

    loadFriends();
    return () => supabase.removeChannel(channel);
  }, []);

  async function answerDaily(smokeFree) {
    if (answeredToday) {
      setCheckOpen(false);
      return;
    }

    const today = new Date();
    const localDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    if (supabase && profileId) {
      const { error } = await supabase.from('daily_checks').upsert({
        profile_id: profileId,
        checked_at: localDate,
        smoke_free: smokeFree,
      }, { onConflict: 'profile_id,checked_at' });

      if (error) {
        console.error('禁煙記録を保存できませんでした:', error.message);
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('smoke_free_days')
        .eq('id', profileId)
        .single();

      if (profile) setDays(profile.smoke_free_days);
    } else if (smokeFree) {
      setDays((value) => value + 1);
    }

    localStorage.setItem('answeredToday', new Date().toDateString());
    setAnsweredToday(true);
    setCheckOpen(false);
  }

  async function placeCard(category) {
    if (!selected) return;

    const correct = selected.category === category;
    let activeSessionId = sessionId;

    if (supabase && profileId) {
      if (!activeSessionId) {
        const { data } = await supabase.from('puzzle_sessions').insert({
          profile_id: profileId,
          stage: 1,
          moves: 0,
          hints_used: hint ? 1 : 0,
        }).select('id').single();
        if (data) {
          activeSessionId = data.id;
          setSessionId(data.id);
        }
      }

      if (activeSessionId) {
        await supabase.from('puzzle_moves').insert({
          session_id: activeSessionId,
          card_id: selected.id,
          selected_category: category,
          correct,
          move_number: history.length + 1,
        });
      }
    }

    if (correct) {
      setHistory((value) => [...value, { card: selected, category }]);
      setPlaced((value) => [...value, selected]);
      setRemaining((value) => value.filter((card) => card.id !== selected.id));
      setHint(false);
    } else {
      setHint(true);
    }
    setSelected(null);
  }

  function undo() {
    const last = history.at(-1);
    if (!last) return;
    setPlaced((value) => value.filter((card) => card.id !== last.card.id));
    setRemaining((value) => [...value, last.card]);
    setHistory((value) => value.slice(0, -1));
  }

  function resetPuzzle() {
    setSessionId(null);
    setRemaining(cards);
    setPlaced([]);
    setSelected(null);
    setHint(false);
    setHistory([]);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark">✕</span><span>禁煙パズル</span></div>
        <button className="avatar" aria-label="プロフィール">ユ</button>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">今日のチャレンジ</p>
          <h1>禁煙<span>{days}</span>日目</h1>
        </div>
        <button className="check-button" onClick={() => setCheckOpen(true)}>
          {answeredToday ? '✓ 今日を記録済み' : '今日の禁煙を記録'}
        </button>
      </section>

      <section className="progress-card">
        <div className="progress-heading"><b>ステージ進捗</b><span>{stages.filter((stage) => stage.unlocked).length}/3 解放</span></div>
        <div className="stage-list">
          {stages.map((stage, index) => (
            <div className="stage" key={stage.title}>
              <div className={`stage-icon ${stage.unlocked ? 'unlocked' : ''}`}>{stage.unlocked ? stage.icon : '🔒'}</div>
              <div><small>ステージ {index + 1}</small><strong>{stage.title}</strong></div>
            </div>
          ))}
        </div>
      </section>

      <section className="game-card">
        <div className="game-heading">
          <div><p className="eyebrow">カテゴリーソート</p><h2>カードを並べ替えよう</h2></div>
          <div className="game-actions">
            <button onClick={() => setHint(true)}>ヒント</button>
            <button onClick={undo} disabled={!history.length}>アンドゥ</button>
          </div>
        </div>

        {complete ? (
          <div className="complete">
            <div className="trophy">🏆</div>
            <h3>クリア！</h3>
            <p>すべてのカードを正しいカテゴリーに入れました。</p>
            <button onClick={resetPuzzle}>もう一度遊ぶ</button>
          </div>
        ) : (
          <>
            {hint && <div className="hint" onClick={() => setHint(false)}>{selected ? `${selected.word}は「${selected.category}」です` : 'カードを選んでから、対応するカテゴリーをタップ'}</div>}
            <div className="category-grid">
              {categories.map((category) => (
                <button
                  className="category"
                  style={{ '--category': category.color }}
                  key={category.name}
                  onClick={() => placeCard(category.name)}
                >
                  <span>{category.name}</span>
                  <div className="dropzone">
                    {placed.filter((card) => card.category === category.name).map((card) => (
                      <span className="placed-card" key={card.id}>{card.emoji} {card.word}</span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
            <div className="deck">
              {remaining.map((card, index) => (
                <button
                  className={`word-card ${selected?.id === card.id ? 'selected' : ''}`}
                  key={card.id}
                  onClick={() => { setSelected(card); setHint(false); }}
                  style={{ '--turn': `${(index % 5 - 2) * 1.2}deg` }}
                >
                  <span className="card-emoji">{card.emoji}</span>
                  <strong>{card.word}</strong>
                </button>
              ))}
            </div>
          </>
        )}
      </section>

      <button className="share-fab" onClick={() => setShareOpen(true)}>共有する</button>

      {checkOpen && (
        <div className="modal-backdrop" onClick={() => setCheckOpen(false)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <button className="close" onClick={() => setCheckOpen(false)}>×</button>
            <p className="eyebrow">今日の記録</p>
            <h2>禁煙できましたか？</h2>
            <p>できた日はステージが解放されます。</p>
            <div className="modal-actions">
              <button className="yes" onClick={() => answerDaily(true)}>できた！</button>
              <button onClick={() => answerDaily(false)}>まだきびしい</button>
            </div>
          </div>
        </div>
      )}

      {shareOpen && (
        <div className="modal-backdrop" onClick={() => setShareOpen(false)}>
          <div className="modal share-modal" onClick={(event) => event.stopPropagation()}>
            <button className="close" onClick={() => setShareOpen(false)}>×</button>
            <p className="eyebrow">みんなの進捗</p>
            <h2>今日のがんばり</h2>
            {friends.length ? friends.map((friend, index) => (
              <div className="friend" key={friend.id}>
                <span className={index === 0 ? 'friend-a' : ''}>{(friend.display_name || 'ユ').slice(0, 1)}</span>
                <div><b>{friend.id === profileId ? 'あなた' : friend.display_name}</b><small>禁煙 {friend.smoke_free_days}日目</small></div>
                <strong>{friend.smoke_free_days >= 7 ? '3/3' : friend.smoke_free_days >= 3 ? '2/3' : '1/3'}</strong>
              </div>
            )) : (
              <div className="friend"><span>ユ</span><div><b>あなた</b><small>禁煙 {days}日目</small></div><strong>{stages.filter((stage) => stage.unlocked).length}/3</strong></div>
            )}
            <button className="yes share-copy" onClick={() => setShareOpen(false)}>閉じる</button>
          </div>
        </div>
      )}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
