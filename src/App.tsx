import { useCallback, useEffect, useRef, useState } from 'react';
import { CameraWavePanel } from './components/CameraWavePanel';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { LeaderboardModal } from './components/LeaderboardModal';
import { MekongRiverFooter } from './components/MekongRiverFooter';
import { OptionVisual } from './components/OptionVisual';
import {
  LEVEL_ORDER,
  QUESTION_BANK,
  type ChoiceKey,
  type LevelKey,
  type TeamKey,
} from './data/questions';
import {
  clearLeaderboard,
  loadLeaderboard,
  recordMatchToLeaderboard,
  type LeaderboardEntry,
} from './utils/leaderboard';
import { ensureAudio, playClickSfx, playCorrectSfx, playStartSfx, playWrongSfx } from './utils/sound';

type Screen = 'welcome' | 'level' | 'game' | 'summary';

interface TeamAnswer {
  choice: ChoiceKey;
  time: number;
  isCorrect: boolean;
}

interface ResultPopupState {
  open: boolean;
  emoji: string;
  title: string;
  banner: string;
  explain: string;
  isHappy: boolean;
}

const ROUND_DELAY_SECONDS = 15.0;
const AUTO_NEXT_MS = 2500;

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [currentLevel, setCurrentLevel] = useState<LevelKey>('k2');
  const [qIndex, setQIndex] = useState(0);
  const [scores, setScores] = useState<{ A: number; B: number }>({ A: 0, B: 0 });
  const [bouncingTeam, setBouncingTeam] = useState<TeamKey | null>(null);

  const [roundActive, setRoundActive] = useState(false);
  const [roundPaused, setRoundPaused] = useState(false);
  const [roundScored, setRoundScored] = useState(false);
  const [teamLocked, setTeamLocked] = useState<{ A: boolean; B: boolean }>({ A: false, B: false });
  const [teamAnswers, setTeamAnswers] = useState<{ A: TeamAnswer | null; B: TeamAnswer | null }>({
    A: null,
    B: null,
  });
  const [teamStatus, setTeamStatus] = useState<{ A: string; B: string }>({
    A: 'รอปุ่มเริ่ม',
    B: 'รอปุ่มเริ่ม',
  });
  const [timeDisplay, setTimeDisplay] = useState<{ A: string; B: string }>({
    A: '0.00 วิ',
    B: '0.00 วิ',
  });
  const [remainingSec, setRemainingSec] = useState(ROUND_DELAY_SECONDS);
  const [liveLabel, setLiveLabel] = useState(
    '🔒 ยังไม่เริ่ม! กรุณากดปุ่ม "เริ่มเกม" ก่อนจึงจะนับเวลาและตอบได้'
  );

  const [simultaneousRace, setSimultaneousRace] = useState(false);
  const [autoPlayEnabled, setAutoPlayEnabled] = useState(true);
  const [autoStartNextRound, setAutoStartNextRound] = useState(true);
  const [autoRunGameActive, setAutoRunGameActive] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraResetSignal, setCameraResetSignal] = useState(0);
  const [noPenalty, setNoPenalty] = useState(true);
  const [guideOpen, setGuideOpen] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => loadLeaderboard());
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [lastSavedIds, setLastSavedIds] = useState<string[]>([]);
  const [confettiTrigger, setConfettiTrigger] = useState(0);

  const [popup, setPopup] = useState<ResultPopupState>({
    open: false,
    emoji: '🎉',
    title: 'ถูกต้อง!',
    banner: '',
    explain: '',
    isHappy: true,
  });
  const [isAutoPaused, setIsAutoPaused] = useState(false);
  const [autoTimeLeftMs, setAutoTimeLeftMs] = useState(AUTO_NEXT_MS);

  // Refs for accurate timer tracking and avoiding stale closures
  const roundStartRef = useRef(0);
  const roundElapsedOffsetRef = useRef(0);
  const matchRecordedRef = useRef(false);
  const stopwatchRafRef = useRef<number | null>(null);
  const autoNextIntervalRef = useRef<number | null>(null);
  const roundActiveRef = useRef(roundActive);
  const roundPausedRef = useRef(roundPaused);
  const roundScoredRef = useRef(roundScored);
  const teamLockedRef = useRef(teamLocked);
  const teamAnswersRef = useRef(teamAnswers);
  const scoresRef = useRef(scores);
  const currentLevelRef = useRef(currentLevel);
  const qIndexRef = useRef(qIndex);
  const simultaneousRaceRef = useRef(simultaneousRace);
  const autoPlayEnabledRef = useRef(autoPlayEnabled);
  const autoStartNextRoundRef = useRef(autoStartNextRound);
  const autoRunGameActiveRef = useRef(autoRunGameActive);
  const soundEnabledRef = useRef(soundEnabled);
  const noPenaltyRef = useRef(noPenalty);
  const isAutoPausedRef = useRef(isAutoPaused);

  useEffect(() => {
    roundActiveRef.current = roundActive;
  }, [roundActive]);
  useEffect(() => {
    roundPausedRef.current = roundPaused;
  }, [roundPaused]);
  useEffect(() => {
    roundScoredRef.current = roundScored;
  }, [roundScored]);
  useEffect(() => {
    teamLockedRef.current = teamLocked;
  }, [teamLocked]);
  useEffect(() => {
    teamAnswersRef.current = teamAnswers;
  }, [teamAnswers]);
  useEffect(() => {
    scoresRef.current = scores;
  }, [scores]);
  useEffect(() => {
    currentLevelRef.current = currentLevel;
  }, [currentLevel]);
  useEffect(() => {
    qIndexRef.current = qIndex;
  }, [qIndex]);
  useEffect(() => {
    simultaneousRaceRef.current = simultaneousRace;
  }, [simultaneousRace]);
  useEffect(() => {
    autoPlayEnabledRef.current = autoPlayEnabled;
  }, [autoPlayEnabled]);
  useEffect(() => {
    autoStartNextRoundRef.current = autoStartNextRound;
  }, [autoStartNextRound]);
  useEffect(() => {
    autoRunGameActiveRef.current = autoRunGameActive;
  }, [autoRunGameActive]);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);
  useEffect(() => {
    noPenaltyRef.current = noPenalty;
  }, [noPenalty]);
  useEffect(() => {
    isAutoPausedRef.current = isAutoPaused;
  }, [isAutoPaused]);

  const clearTimers = useCallback(() => {
    if (stopwatchRafRef.current !== null) {
      cancelAnimationFrame(stopwatchRafRef.current);
      stopwatchRafRef.current = null;
    }
    if (autoNextIntervalRef.current !== null) {
      window.clearInterval(autoNextIntervalRef.current);
      autoNextIntervalRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const showSummary = useCallback(() => {
    clearTimers();
    setAutoRunGameActive(false);
    setRoundActive(false);
    setRoundPaused(false);
    setPopup((prev) => ({ ...prev, open: false }));

    if (!matchRecordedRef.current) {
      matchRecordedRef.current = true;
      const level = currentLevelRef.current;
      const bank = QUESTION_BANK[level];
      const { entries, addedIds } = recordMatchToLeaderboard({
        level,
        levelLabel: bank.label,
        totalQuestions: bank.questions.length,
        scores: scoresRef.current,
        simultaneousRace: simultaneousRaceRef.current,
      });
      setLeaderboard(entries);
      setLastSavedIds(addedIds);
    }

    setScreen('summary');
    playCorrectSfx(soundEnabledRef.current);
    setConfettiTrigger((c) => c + 1);
  }, [clearTimers]);

  const showCenterPopup = useCallback(
    (emoji: string, title: string, banner: string, explain: string, isHappy: boolean) => {
      setPopup({ open: true, emoji, title, banner, explain, isHappy });
      setIsAutoPaused(false);
      isAutoPausedRef.current = false;
      setAutoTimeLeftMs(AUTO_NEXT_MS);

      if (autoNextIntervalRef.current !== null) {
        window.clearInterval(autoNextIntervalRef.current);
      }

      let left = AUTO_NEXT_MS;
      autoNextIntervalRef.current = window.setInterval(() => {
        if (isAutoPausedRef.current) return;
        left -= 50;
        setAutoTimeLeftMs(Math.max(0, left));
        if (left <= 0) {
          if (autoNextIntervalRef.current !== null) {
            window.clearInterval(autoNextIntervalRef.current);
            autoNextIntervalRef.current = null;
          }
          goNextQuestionNowRef.current();
        }
      }, 50);
    },
    []
  );

  const finishRoundNoWinner = useCallback(() => {
    if (roundScoredRef.current) return;
    roundScoredRef.current = true;
    roundActiveRef.current = false;
    setRoundScored(true);
    setRoundActive(false);
    if (stopwatchRafRef.current !== null) {
      cancelAnimationFrame(stopwatchRafRef.current);
      stopwatchRafRef.current = null;
    }
    playWrongSfx(soundEnabledRef.current);
    const q = QUESTION_BANK[currentLevelRef.current].questions[qIndexRef.current];
    showCenterPopup(
      '⏰',
      'หมดเวลา 15 วินาที!',
      `เฉลยคือฝั่ง ${q.correct === 'A' ? 'ซ้าย (A)' : 'ขวา (B)'}`,
      q.explain,
      false
    );
  }, [showCenterPopup]);

  const tickStopwatch = useCallback(() => {
    if (!roundActiveRef.current || roundPausedRef.current || roundScoredRef.current) return;
    const elapsedMs = roundElapsedOffsetRef.current + (performance.now() - roundStartRef.current);
    const elapsedSec = elapsedMs / 1000;
    const remaining = Math.max(0, ROUND_DELAY_SECONDS - elapsedSec);

    setTimeDisplay({
      A: teamAnswersRef.current.A ? `${teamAnswersRef.current.A.time.toFixed(2)} วิ` : `${elapsedSec.toFixed(2)} วิ`,
      B: teamAnswersRef.current.B ? `${teamAnswersRef.current.B.time.toFixed(2)} วิ` : `${elapsedSec.toFixed(2)} วิ`,
    });
    setRemainingSec(remaining);

    if (remaining <= 0) {
      finishRoundNoWinner();
      return;
    }

    stopwatchRafRef.current = requestAnimationFrame(tickStopwatch);
  }, [finishRoundNoWinner]);

  const startRound = useCallback(() => {
    if (roundActiveRef.current) return;
    ensureAudio();
    const shouldAuto = autoPlayEnabledRef.current;
    setAutoRunGameActive(shouldAuto);
    setAutoStartNextRound(shouldAuto);
    autoRunGameActiveRef.current = shouldAuto;
    autoStartNextRoundRef.current = shouldAuto;

    roundActiveRef.current = true;
    roundPausedRef.current = false;
    roundScoredRef.current = false;
    roundElapsedOffsetRef.current = 0;
    roundStartRef.current = performance.now();
    teamLockedRef.current = { A: false, B: false };
    teamAnswersRef.current = { A: null, B: null };

    setRoundActive(true);
    setRoundPaused(false);
    setRoundScored(false);
    setTeamLocked({ A: false, B: false });
    setTeamAnswers({ A: null, B: null });
    setTimeDisplay({ A: '0.00 วิ', B: '0.00 วิ' });
    setRemainingSec(ROUND_DELAY_SECONDS);
    setTeamStatus({ A: 'กำลังแข่ง...', B: 'กำลังแข่ง...' });
    setLiveLabel(
      simultaneousRaceRef.current
        ? '⏱️ แข่ง 2 ทีมพร้อมกัน! มีเวลาหน่วง 15 วิ'
        : '✋ ยกมือเลย! มีเวลาหน่วงตอบ 15 วิ (+1 คะแนน)'
    );
    setCameraResetSignal((n) => n + 1);

    playStartSfx(soundEnabledRef.current);
    stopwatchRafRef.current = requestAnimationFrame(tickStopwatch);
  }, [tickStopwatch]);

  const loadQuestion = useCallback(
    (level: LevelKey, index: number, autoStart: boolean) => {
      clearTimers();
      currentLevelRef.current = level;
      qIndexRef.current = index;
      setCurrentLevel(level);
      setQIndex(index);

      roundActiveRef.current = false;
      roundPausedRef.current = false;
      roundScoredRef.current = false;
      roundElapsedOffsetRef.current = 0;
      teamLockedRef.current = { A: false, B: false };
      teamAnswersRef.current = { A: null, B: null };

      setRoundActive(false);
      setRoundPaused(false);
      setRoundScored(false);
      setTeamLocked({ A: false, B: false });
      setTeamAnswers({ A: null, B: null });
      setPopup((prev) => ({ ...prev, open: false }));
      setTimeDisplay({ A: '0.00 วิ', B: '0.00 วิ' });
      setRemainingSec(ROUND_DELAY_SECONDS);
      setTeamStatus({ A: 'รอปุ่มเริ่ม', B: 'รอปุ่มเริ่ม' });
      setCameraResetSignal((n) => n + 1);

      if (autoStart && autoPlayEnabledRef.current) {
        window.setTimeout(() => startRound(), 0);
      } else {
        setLiveLabel('🔒 ยังไม่เริ่ม! กรุณากดปุ่ม "เริ่มเกม" ก่อนจึงจะนับเวลาและตอบได้');
      }
    },
    [clearTimers, startRound]
  );

  const goNextQuestionNow = useCallback(() => {
    if (autoNextIntervalRef.current !== null) {
      window.clearInterval(autoNextIntervalRef.current);
      autoNextIntervalRef.current = null;
    }
    const level = currentLevelRef.current;
    const total = QUESTION_BANK[level].questions.length;
    if (qIndexRef.current + 1 >= total) {
      showSummary();
    } else {
      const nextIdx = qIndexRef.current + 1;
      const shouldAutoRun =
        autoPlayEnabledRef.current &&
        (autoRunGameActiveRef.current || autoStartNextRoundRef.current);
      loadQuestion(level, nextIdx, shouldAutoRun);
    }
  }, [loadQuestion, showSummary]);

  const goNextQuestionNowRef = useRef(goNextQuestionNow);
  useEffect(() => {
    goNextQuestionNowRef.current = goNextQuestionNow;
  }, [goNextQuestionNow]);

  const triggerBounce = useCallback((team: TeamKey) => {
    setBouncingTeam(null);
    requestAnimationFrame(() => setBouncingTeam(team));
    window.setTimeout(() => setBouncingTeam((curr) => (curr === team ? null : curr)), 400);
  }, []);

  const submitTeamAnswer = useCallback(
    (team: TeamKey, choice: ChoiceKey) => {
      if (!roundActiveRef.current || roundPausedRef.current || roundScoredRef.current) return;
      if (teamLockedRef.current[team]) return;

      const q = QUESTION_BANK[currentLevelRef.current].questions[qIndexRef.current];
      const elapsedSec =
        (roundElapsedOffsetRef.current + (performance.now() - roundStartRef.current)) / 1000;
      const isCorrect = choice === q.correct;

      const nextAnswers = {
        ...teamAnswersRef.current,
        [team]: { choice, time: elapsedSec, isCorrect },
      };
      teamAnswersRef.current = nextAnswers;
      setTeamAnswers(nextAnswers);
      setTimeDisplay((prev) => ({ ...prev, [team]: `${elapsedSec.toFixed(2)} วิ` }));

      if (simultaneousRaceRef.current) {
        const nextLocked = { ...teamLockedRef.current, [team]: true };
        teamLockedRef.current = nextLocked;
        setTeamLocked(nextLocked);
        setTeamStatus((prev) => ({
          ...prev,
          [team]: isCorrect ? 'ตอบแล้ว (ถูก)' : 'ตอบแล้ว (ผิด)',
        }));

        if (nextLocked.A && nextLocked.B) {
          roundScoredRef.current = true;
          roundActiveRef.current = false;
          setRoundScored(true);
          setRoundActive(false);
          if (stopwatchRafRef.current !== null) {
            cancelAnimationFrame(stopwatchRafRef.current);
            stopwatchRafRef.current = null;
          }

          const a = nextAnswers.A!;
          const b = nextAnswers.B!;
          let winner: TeamKey | null = null;
          if (a.isCorrect && b.isCorrect) winner = a.time <= b.time ? 'A' : 'B';
          else if (a.isCorrect) winner = 'A';
          else if (b.isCorrect) winner = 'B';

          if (winner) {
            const updatedScores = {
              ...scoresRef.current,
              [winner]: scoresRef.current[winner] + 1,
            };
            scoresRef.current = updatedScores;
            setScores(updatedScores);
            triggerBounce(winner);
            playCorrectSfx(soundEnabledRef.current);
            setConfettiTrigger((c) => c + 1);
            const winnerName = winner === 'A' ? 'ทีมช้างน้อย' : 'ทีมดอกจำปา';
            showCenterPopup(
              '🎉',
              `ถูกต้อง! ${winnerName} ชนะ`,
              `⚡ ${winnerName} ได้ +1 คะแนน!`,
              q.explain,
              true
            );
          } else {
            playWrongSfx(soundEnabledRef.current);
            showCenterPopup(
              '😊',
              'ยังไม่ถูกทั้ง 2 ทีม',
              `เฉลยคือฝั่ง ${q.correct === 'A' ? 'ซ้าย (A)' : 'ขวา (B)'}`,
              q.explain,
              false
            );
          }
        }
        return;
      }

      // Default raise-hand steal mode
      if (isCorrect) {
        roundScoredRef.current = true;
        roundActiveRef.current = false;
        setRoundScored(true);
        setRoundActive(false);
        if (stopwatchRafRef.current !== null) {
          cancelAnimationFrame(stopwatchRafRef.current);
          stopwatchRafRef.current = null;
        }

        const updatedScores = {
          ...scoresRef.current,
          [team]: scoresRef.current[team] + 1,
        };
        scoresRef.current = updatedScores;
        setScores(updatedScores);
        triggerBounce(team);
        playCorrectSfx(soundEnabledRef.current);
        setConfettiTrigger((c) => c + 1);

        const teamName = team === 'A' ? 'ทีมช้างน้อย' : 'ทีมดอกจำปา';
        setTeamStatus((prev) => ({ ...prev, [team]: 'ชนะข้อนี้!' }));
        showCenterPopup(
          '🎉',
          `ถูกต้อง! ${teamName} ชนะ`,
          `⚡ ${teamName} ยกมือไวและถูก (${elapsedSec.toFixed(2)} วิ) +1 คะแนน!`,
          q.explain,
          true
        );
      } else {
        const nextLocked = { ...teamLockedRef.current, [team]: true };
        teamLockedRef.current = nextLocked;
        setTeamLocked(nextLocked);
        setTeamStatus((prev) => ({ ...prev, [team]: 'ตอบผิด (รออีกทีม)' }));
        playWrongSfx(soundEnabledRef.current);

        if (nextLocked.A && nextLocked.B) {
          roundScoredRef.current = true;
          roundActiveRef.current = false;
          setRoundScored(true);
          setRoundActive(false);
          if (stopwatchRafRef.current !== null) {
            cancelAnimationFrame(stopwatchRafRef.current);
            stopwatchRafRef.current = null;
          }
          showCenterPopup(
            '😊',
            'ยังไม่ถูกทั้ง 2 ทีม',
            `เฉลยคือฝั่ง ${q.correct === 'A' ? 'ซ้าย (A)' : 'ขวา (B)'}`,
            q.explain,
            false
          );
        } else {
          const otherTeam = team === 'A' ? 'ทีมดอกจำปา' : 'ทีมช้างน้อย';
          setLiveLabel(`❌ ผิด! เปิดโอกาสให้ ${otherTeam} แย่งเก็บคะแนน`);
        }
      }
    },
    [showCenterPopup, triggerBounce]
  );

  const handleCardClick = (choice: ChoiceKey) => {
    if (!roundActive || roundPaused || roundScored) return;
    if (!teamLocked.A) submitTeamAnswer('A', choice);
    else if (!teamLocked.B) submitTeamAnswer('B', choice);
  };

  const handleCameraWaveChoice = useCallback(
    (choice: ChoiceKey, raisingTeam: TeamKey) => {
      const q = QUESTION_BANK[currentLevelRef.current].questions[qIndexRef.current];
      if (choice !== q.correct && noPenaltyRef.current) {
        setLiveLabel('📷 ยังจับท่าไม่ชัด / ลองยกมืออีกครั้ง');
        return;
      }
      const team = !teamLockedRef.current[raisingTeam]
        ? raisingTeam
        : !teamLockedRef.current.A
        ? 'A'
        : !teamLockedRef.current.B
        ? 'B'
        : null;
      if (team) submitTeamAnswer(team, choice);
    },
    [submitTeamAnswer]
  );

  // Global click sound on all interactive controls
  useEffect(() => {
    const onGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest('button, a, select, input[type="checkbox"], [role="button"]');
      if (!interactive) return;
      if (interactive instanceof HTMLButtonElement && interactive.disabled) return;
      playClickSfx(soundEnabledRef.current);
    };
    document.addEventListener('click', onGlobalClick, true);
    return () => document.removeEventListener('click', onGlobalClick, true);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!roundActiveRef.current || roundPausedRef.current || roundScoredRef.current) return;
      const key = e.key.toLowerCase();
      if (key === 'a') submitTeamAnswer('A', 'A');
      else if (key === 's') submitTeamAnswer('A', 'B');
      else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        submitTeamAnswer('B', 'A');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        submitTeamAnswer('B', 'B');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [submitTeamAnswer]);

  const startGame = (level: LevelKey) => {
    ensureAudio();
    clearTimers();
    matchRecordedRef.current = false;
    setLastSavedIds([]);
    scoresRef.current = { A: 0, B: 0 };
    setScores({ A: 0, B: 0 });
    setScreen('game');
    setAutoRunGameActive(autoPlayEnabled);
    setAutoStartNextRound(autoPlayEnabled);
    loadQuestion(level, 0, false);
  };

  const togglePauseGame = () => {
    if (!roundActive && !roundPaused) return;
    if (!roundPaused) {
      roundPausedRef.current = true;
      roundActiveRef.current = false;
      roundElapsedOffsetRef.current += performance.now() - roundStartRef.current;
      if (stopwatchRafRef.current !== null) {
        cancelAnimationFrame(stopwatchRafRef.current);
        stopwatchRafRef.current = null;
      }
      setRoundPaused(true);
      setRoundActive(false);
      setLiveLabel('⏸️ หยุดเกมชั่วคราว (กด "เริ่มเกมต่อ" เพื่อไปต่อ)');
    } else {
      roundPausedRef.current = false;
      roundActiveRef.current = true;
      roundStartRef.current = performance.now();
      setRoundPaused(false);
      setRoundActive(true);
      setLiveLabel(
        simultaneousRace
          ? '⏱️ แข่ง 2 ทีมพร้อมกัน! มีเวลาหน่วง 15 วิ'
          : '✋ ยกมือเลย! มีเวลาหน่วงตอบ 15 วิ (+1 คะแนน)'
      );
      stopwatchRafRef.current = requestAnimationFrame(tickStopwatch);
    }
  };

  const toggleRaceFormat = () => {
    setSimultaneousRace((prev) => {
      const next = !prev;
      setLiveLabel(
        next
          ? 'โหมดแข่ง 2 ทีมพร้อมกัน: ทั้งสองทีมกดตอบเพื่อเทียบเวลา'
          : '✋ แข่งกันยกมือ! ทีมที่ยกมือตอบถูกก่อนชนะข้อนี้ (+1 คะแนน)'
      );
      return next;
    });
  };

  const toggleAutoPlayMode = () => {
    setAutoPlayEnabled((prev) => {
      const next = !prev;
      if (!next) setAutoRunGameActive(false);
      else if (roundActive || roundScored) setAutoRunGameActive(true);
      return next;
    });
  };

  const backToMenu = () => {
    clearTimers();
    setAutoRunGameActive(false);
    setRoundActive(false);
    setRoundPaused(false);
    setRoundScored(false);
    setGuideOpen(false);
    setPopup((prev) => ({ ...prev, open: false }));
    setScreen('level');
  };

  const backToWelcome = () => {
    clearTimers();
    setAutoRunGameActive(false);
    setRoundActive(false);
    setRoundPaused(false);
    setRoundScored(false);
    setGuideOpen(false);
    setPopup((prev) => ({ ...prev, open: false }));
    setScreen('welcome');
  };

  const activeBank = QUESTION_BANK[currentLevel];
  const currentQ = activeBank.questions[qIndex];
  const totalScores = Math.max(1, scores.A + scores.B);
  const raceWidthA = scores.A === 0 && scores.B === 0 ? 50 : (scores.A / totalScores) * 100;
  const raceWidthB = 100 - raceWidthA;
  const buzzersDisabled = !roundActive || roundPaused || roundScored;
  const showHeader = screen === 'game' || screen === 'summary';

  const winnerBanner =
    scores.A > scores.B
      ? '🏆 ทีมช้างน้อยชนะเลิศ! 🎉'
      : scores.B > scores.A
      ? '🏆 ทีมดอกจำปาชนะเลิศ! 🎉'
      : '🤝 เสมอกันอย่างสมศักดิ์ศรี! 🎉';

  return (
    <div className="min-h-dvh w-full flex flex-col text-slate-800 antialiased overflow-x-hidden">
      <ConfettiCanvas trigger={confettiTrigger} />

      {/* High Score Leaderboard Modal */}
      <LeaderboardModal
        open={leaderboardOpen}
        entries={leaderboard}
        highlightIds={lastSavedIds}
        onClose={() => setLeaderboardOpen(false)}
        onClear={() => {
          setLeaderboard(clearLeaderboard());
          setLastSavedIds([]);
        }}
      />

      {/* Guide Modal */}
      {guideOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="guide-title"
        >
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border-4 border-sky-200 space-y-3 animate-pop-center">
            <div className="text-4xl text-center">🎮</div>
            <h3 id="guide-title" className="font-display font-bold text-2xl text-center text-slate-800">
              วิธีเล่น & คีย์ลัด 2 ทีม
            </h3>
            <ul className="text-sm text-slate-600 space-y-2 bg-sky-50 p-4 rounded-2xl border border-sky-100">
              <li>
                • <strong>กติกา:</strong> <strong>แข่งกันยกมือ!</strong> ทีมที่ยกมือตอบไวและถูก{' '}
                <strong>ชนะข้อนั้นทันที</strong> (+1 คะแนน)
              </li>
              <li>
                • <strong>ทีมช้างน้อย (ซ้าย):</strong> กด{' '}
                <kbd className="bg-white px-1.5 py-0.5 rounded border font-bold">A</kbd> (เลือกซ้าย) หรือ{' '}
                <kbd className="bg-white px-1.5 py-0.5 rounded border font-bold">S</kbd> (เลือกขวา)
              </li>
              <li>
                • <strong>ทีมดอกจำปา (ขวา):</strong> กด{' '}
                <kbd className="bg-white px-1.5 py-0.5 rounded border font-bold">←</kbd> (เลือกซ้าย) หรือ{' '}
                <kbd className="bg-white px-1.5 py-0.5 rounded border font-bold">→</kbd> (เลือกขวา)
              </li>
              <li>
                • <strong>กล้องโบกมือ:</strong> มีช่วงปรับแสง 1.4 วิ และต้องโบกต่อเนื่องจึงจะยืนยัน (กันจับผิด)
              </li>
            </ul>
            <button
              type="button"
              onClick={() => setGuideOpen(false)}
              className="btn-tactile w-full py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-display font-bold text-lg"
            >
              เข้าใจแล้ว
            </button>
          </div>
        </div>
      )}

      {/* Result Popup (Auto-Next) */}
      {popup.open && (
        <div
          className="fixed inset-0 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4 z-[70]"
          role="dialog"
          aria-modal="true"
        >
          <div
            className={`bg-white rounded-[2rem] p-6 sm:p-7 max-w-lg w-full shadow-2xl border-4 ${
              popup.isHappy ? 'border-emerald-300' : 'border-rose-300'
            } text-center space-y-3.5 animate-pop-center`}
          >
            <div className="text-5xl sm:text-6xl">{popup.emoji}</div>
            <h2
              className={`font-display font-bold text-2xl sm:text-3xl ${
                popup.isHappy ? 'text-emerald-600' : 'text-rose-500'
              }`}
            >
              {popup.title}
            </h2>
            <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-800 border-2 border-amber-300 px-4 py-1.5 rounded-full font-display font-bold text-sm sm:text-base">
              {popup.banner}
            </div>
            <p className="text-slate-600 text-sm bg-slate-50 rounded-2xl p-3 border border-slate-200">
              {popup.explain}
            </p>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-slate-500 px-1">
                <span>
                  {isAutoPaused ? 'หยุดชั่วคราวแล้ว' : 'กำลังไปข้อต่อไปอัตโนมัติ...'}
                </span>
                <span className="tabular-nums">{(autoTimeLeftMs / 1000).toFixed(1)} วิ</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-400 transition-all duration-75"
                  style={{ width: `${(autoTimeLeftMs / AUTO_NEXT_MS) * 100}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 justify-center pt-1">
              <button
                type="button"
                onClick={() => setIsAutoPaused((p) => !p)}
                className="btn-tactile px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-display font-bold text-sm border border-slate-200"
              >
                {isAutoPaused ? '▶️ เล่นต่อ' : '⏸️ หยุดชั่วคราว'}
              </button>
              <button
                type="button"
                onClick={() => setAutoStartNextRound((p) => !p)}
                className="btn-tactile px-3.5 py-2 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-display font-bold text-xs sm:text-sm border border-amber-300"
              >
                {autoStartNextRound ? '⚡ จับเวลาอัตโนมัติ: เปิด' : '⚡ จับเวลาอัตโนมัติ: ปิด'}
              </button>
              <button
                type="button"
                onClick={goNextQuestionNow}
                className="btn-tactile flex-1 py-2 px-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-display font-bold text-base shadow-[0_4px_0_#0f766e] whitespace-nowrap"
              >
                ไปข้อต่อไปทันที ➡️
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="stage-16-9 flex flex-col">
        <div className="flex-1 min-h-0 w-full flex flex-col gap-1.5 px-2.5 sm:px-3.5 pt-1.5 pb-1 overflow-y-auto overflow-x-hidden">
        {/* Compact Laptop-Fit Header */}
        {showHeader && (
          <header className="glass-panel rounded-2xl px-3 sm:px-4 py-1.5 flex flex-col xl:flex-row items-center justify-between gap-1.5 shrink-0">
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xl sm:text-2xl animate-run-elephant">🐘</span>
              <div className="leading-tight">
                <h1 className="font-display font-bold text-sm sm:text-base xl:text-lg text-slate-800 whitespace-nowrap">
                  เกมสายสัมพันธ์สองฝั่งโขง: <span className="text-sky-600">"ไทย – ลาว"</span>
                </h1>
                <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium hidden sm:block whitespace-nowrap">
                  แข่งกันยกมือ • ใครตอบถูกชนะข้อนั้นทันที • เล่นต่อเนื่องอัตโนมัติ
                </p>
              </div>
              <span className="text-xl sm:text-2xl animate-run-flower">🌸</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1">
              <button
                type="button"
                onClick={backToWelcome}
                className="btn-tactile px-2.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 font-display font-bold text-xs border border-slate-200 whitespace-nowrap shrink-0"
              >
                🏠 หน้าแรก
              </button>
              <button
                type="button"
                onClick={() => setCameraOpen((o) => !o)}
                className={`btn-tactile px-2.5 py-1.5 rounded-xl text-white font-display font-bold text-xs whitespace-nowrap shrink-0 ${
                  cameraOpen ? 'bg-rose-500 hover:bg-rose-600' : 'bg-emerald-500 hover:bg-emerald-600'
                }`}
              >
                {cameraOpen ? '📷 ปิดกล้องโบกมือ' : '📷 เปิดกล้องโบกมือ'}
              </button>
              <button
                type="button"
                onClick={() => setLeaderboardOpen(true)}
                className="btn-tactile px-2.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-display font-bold text-xs border border-amber-200 whitespace-nowrap shrink-0"
              >
                🏆 อันดับ
              </button>
              <button
                type="button"
                onClick={() => setGuideOpen(true)}
                className="btn-tactile px-2.5 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-700 font-display font-bold text-xs whitespace-nowrap shrink-0"
              >
                ❓ วิธีเล่น
              </button>
              <button
                type="button"
                onClick={() => setSoundEnabled((s) => !s)}
                className="btn-tactile px-2.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-800 font-display font-bold text-xs whitespace-nowrap shrink-0"
              >
                {soundEnabled ? '🔊 เสียง: เปิด' : '🔇 เสียง: ปิด'}
              </button>
              <button
                type="button"
                onClick={() => {
                  scoresRef.current = { A: 0, B: 0 };
                  setScores({ A: 0, B: 0 });
                }}
                className="btn-tactile px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-display font-bold text-xs whitespace-nowrap shrink-0"
              >
                🔄 รีเซ็ตสกอร์
              </button>
              <button
                type="button"
                onClick={toggleRaceFormat}
                className="btn-tactile px-2.5 py-1.5 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-800 font-display font-bold text-xs whitespace-nowrap shrink-0"
              >
                {simultaneousRace ? '🏁 แข่งพร้อมกัน' : '✋ แข่งยกมือ'}
              </button>
              <button
                type="button"
                onClick={toggleAutoPlayMode}
                className="btn-tactile px-2.5 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-display font-bold text-xs whitespace-nowrap shrink-0"
              >
                {autoPlayEnabled ? '🤖 อัตโนมัติ: เปิด' : '🤖 อัตโนมัติ: ปิด'}
              </button>
            </div>
          </header>
        )}

        {/* Welcome Cover Screen */}
        {screen === 'welcome' && (
          <div className="flex-1 min-h-0 flex items-center justify-center">
            <section className="glass-panel rounded-[2rem] w-full p-5 sm:p-7 xl:p-8 text-center space-y-3 sm:space-y-4 flex flex-col items-center justify-center relative overflow-hidden">
              <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-900 border border-amber-300 px-3.5 py-1 rounded-full text-xs sm:text-sm font-bold">
                <span>🌊</span>
                <span>กิจกรรมอาเซียนสองฝั่งแม่น้ำโขง</span>
                <span>🤝</span>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-center gap-4 text-3xl sm:text-5xl select-none overflow-hidden py-0.5">
                  <span className="inline-block animate-run-elephant">🐘</span>
                  <span className="inline-block animate-sway-cute">🇹🇭</span>
                  <span className="inline-block animate-sway-cute" style={{ animationDelay: '0.6s' }}>
                    🇱🇦
                  </span>
                  <span className="inline-block animate-run-flower">🌸</span>
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-4xl xl:text-5xl text-slate-800 leading-tight [text-wrap:balance]">
                  เกมสายสัมพันธ์สองฝั่งโขง:
                  <br />
                  <span className="text-sky-600 inline-block animate-sway-cute">"ไทย</span> –{' '}
                  <span
                    className="text-rose-500 inline-block animate-sway-cute"
                    style={{ animationDelay: '0.5s' }}
                  >
                    ลาว"
                  </span>
                </h2>
                <p className="text-slate-600 text-xs sm:text-base max-w-2xl mx-auto">
                  แข่งความไว 2 ทีม • ทีมช้างน้อย vs ทีมดอกจำปา • รองรับการคลิก คีย์ลัด และกล้องโบกมือ
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    ensureAudio();
                    setScreen('level');
                  }}
                  className="btn-tactile animate-wiggle-cute px-7 py-2.5 sm:py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-display font-bold text-base sm:text-lg shadow-[0_4px_0_#0f766e]"
                >
                  🚀 เข้าสู่หน้าเลือกระดับชั้น
                </button>
                <button
                  type="button"
                  onClick={() => setLeaderboardOpen(true)}
                  className="btn-tactile px-5 py-2.5 sm:py-3 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-display font-bold text-sm sm:text-base border-2 border-amber-300"
                >
                  🏆 คะแนนสูงสุด{leaderboard.length > 0 ? ` (${leaderboard[0].score})` : ''}
                </button>
                <button
                  type="button"
                  onClick={() => setGuideOpen(true)}
                  className="btn-tactile px-5 py-2.5 sm:py-3 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-800 font-display font-bold text-sm sm:text-base border-2 border-sky-200"
                >
                  ❓ วิธีเล่น
                </button>
              </div>
            </section>
          </div>
        )}

        {/* Level Select Screen */}
        {screen === 'level' && (
          <div className="flex-1 min-h-0 flex items-center justify-center">
            <section className="glass-panel rounded-[2rem] w-full p-4 sm:p-6 xl:p-7 text-center space-y-3 sm:space-y-4">
              <div className="flex items-center justify-between gap-2 max-w-4xl mx-auto">
                <button
                  type="button"
                  onClick={backToWelcome}
                  className="btn-tactile px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm"
                >
                  ← หน้าแรก
                </button>
                <span className="text-xs sm:text-sm font-bold text-slate-500">
                  ขั้นตอนที่ 1: เลือกระดับชั้น
                </span>
                <button
                  type="button"
                  onClick={() => setLeaderboardOpen(true)}
                  className="btn-tactile px-3 py-1 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs sm:text-sm border border-amber-200 whitespace-nowrap"
                >
                  🏆 อันดับ
                </button>
              </div>
              <div className="space-y-1">
                <h2 className="font-display font-bold text-xl sm:text-3xl xl:text-4xl text-slate-800 leading-tight">
                  เลือกระดับชั้นเพื่อเริ่มแข่งความไว 2 ทีม
                </h2>
                <p className="text-slate-600 text-xs sm:text-sm">
                  รองรับนักเรียนตั้งแต่อนุบาล – ป.6 • คลิกการ์ด / ใช้คีย์ลัด / โบกมือผ่านกล้อง
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 max-w-4xl mx-auto">
                {LEVEL_ORDER.map((key) => {
                  const bank = QUESTION_BANK[key];
                  const styles =
                    bank.accent === 'sky'
                      ? 'from-sky-50 hover:from-sky-100 border-sky-200 hover:border-sky-400 text-sky-700'
                      : bank.accent === 'amber'
                      ? 'from-amber-50 hover:from-amber-100 border-amber-200 hover:border-amber-400 text-amber-700'
                      : 'from-rose-50 hover:from-rose-100 border-rose-200 hover:border-rose-400 text-rose-700';
                  const badgeBg =
                    bank.accent === 'sky'
                      ? 'bg-sky-500'
                      : bank.accent === 'amber'
                      ? 'bg-amber-500'
                      : 'bg-rose-500';
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => startGame(key)}
                      className={`btn-tactile bg-gradient-to-br to-white border-4 rounded-3xl p-3.5 sm:p-5 text-center ${styles}`}
                    >
                      <div className="text-3xl sm:text-4xl xl:text-5xl mb-1.5">{bank.icon}</div>
                      <div className="font-display font-bold text-lg sm:text-xl">{bank.label}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{bank.subtitle}</div>
                      <div
                        className={`mt-2.5 inline-block ${badgeBg} text-white text-xs font-bold px-3 py-0.5 rounded-full`}
                      >
                        {bank.questions.length} ข้อ
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* Game Screen */}
        {screen === 'game' && (
          <section className="flex-1 flex flex-col gap-1.5 min-h-0">
            {/* Scoreboard & Stopwatch */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-1.5 items-stretch shrink-0">
              {/* Team A */}
              <div className="glass-panel rounded-2xl px-3 py-1.5 border-2 border-sky-300 bg-sky-50/90 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-3xl">🐘</span>
                  <div>
                    <div className="font-display font-bold text-base sm:text-lg text-sky-900 flex items-center gap-1.5">
                      <span>ทีมช้างน้อย</span>
                      {scores.A > scores.B && (
                        <span className="text-[10px] bg-amber-400 text-slate-900 px-2 py-0.5 rounded-full">
                          👑 นำ
                        </span>
                      )}
                    </div>
                    <div className="text-xs sm:text-sm font-extrabold text-sky-700">
                      ⭐ สกอร์:{' '}
                      <span
                        className={`inline-block tabular-nums ${
                          bouncingTeam === 'A' ? 'score-bounce' : ''
                        }`}
                      >
                        {scores.A}
                      </span>{' '}
                      คะแนน
                    </div>
                    <div className="text-[11px] font-semibold text-sky-600">{teamStatus.A}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[11px] font-bold text-sky-500">เวลา</div>
                  <div className="font-display font-bold text-xl sm:text-2xl text-sky-800 tabular-nums">
                    {timeDisplay.A}
                  </div>
                </div>
              </div>

              {/* Center Info */}
              <div className="glass-panel rounded-2xl px-3 py-1.5 flex flex-col items-center justify-center text-center gap-0.5">
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={backToMenu}
                    className="btn-tactile px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-[11px]"
                  >
                    ← เมนู
                  </button>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-900 font-display font-bold text-[11px]">
                    {activeBank.label}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold text-[11px] ${
                      scores.A > scores.B
                        ? 'bg-sky-100 text-sky-800'
                        : scores.B > scores.A
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {scores.A > scores.B
                      ? `🐘 นำ +${scores.A - scores.B}`
                      : scores.B > scores.A
                      ? `🌸 นำ +${scores.B - scores.A}`
                      : `เสมอ (${scores.A}-${scores.B})`}
                  </span>
                </div>
                <div className="font-display font-bold text-sm sm:text-base text-slate-800">
                  ข้อที่ <span className="text-sky-600 tabular-nums">{qIndex + 1}</span> /{' '}
                  <span className="tabular-nums">{activeBank.questions.length}</span>
                </div>
                <div className="text-[11px] font-bold text-emerald-700 leading-tight line-clamp-1">
                  {liveLabel}
                </div>
                <div className="w-full max-w-[260px] flex items-center gap-2">
                  <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-100 ${
                        remainingSec <= 5 ? 'bg-rose-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${(remainingSec / ROUND_DELAY_SECONDS) * 100}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-extrabold text-slate-700 tabular-nums w-11 text-right">
                    {remainingSec.toFixed(1)} วิ
                  </span>
                </div>
                <div className="w-full max-w-[260px]">
                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden flex">
                    <div
                      className="h-full bg-sky-500 transition-all duration-300"
                      style={{ width: `${raceWidthA}%` }}
                    />
                    <div
                      className="h-full bg-rose-500 transition-all duration-300"
                      style={{ width: `${raceWidthB}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Team B */}
              <div className="glass-panel rounded-2xl px-3 py-1.5 border-2 border-rose-300 bg-rose-50/90 flex items-center justify-between gap-2">
                <div className="text-left shrink-0">
                  <div className="text-[11px] font-bold text-rose-500">เวลา</div>
                  <div className="font-display font-bold text-xl sm:text-2xl text-rose-800 tabular-nums">
                    {timeDisplay.B}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-right">
                  <div>
                    <div className="font-display font-bold text-base sm:text-lg text-rose-900 flex items-center justify-end gap-1.5">
                      {scores.B > scores.A && (
                        <span className="text-[10px] bg-amber-400 text-slate-900 px-2 py-0.5 rounded-full">
                          👑 นำ
                        </span>
                      )}
                      <span>ทีมดอกจำปา</span>
                    </div>
                    <div className="text-xs sm:text-sm font-extrabold text-rose-700">
                      ⭐ สกอร์:{' '}
                      <span
                        className={`inline-block tabular-nums ${
                          bouncingTeam === 'B' ? 'score-bounce' : ''
                        }`}
                      >
                        {scores.B}
                      </span>{' '}
                      คะแนน
                    </div>
                    <div className="text-[11px] font-semibold text-rose-600">{teamStatus.B}</div>
                  </div>
                  <span className="text-3xl">🌸</span>
                </div>
              </div>
            </div>

            {/* Main Play Area: Full Width when camera closed, 2-Column Split when camera open */}
            <div
              className={`flex-1 min-h-0 grid gap-2 ${
                cameraOpen ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'
              }`}
            >
              {/* Left Column: Question + Options + Buzzers + Controls */}
              <div
                className={`flex flex-col gap-1.5 min-h-0 ${
                  cameraOpen ? 'lg:col-span-7' : ''
                }`}
              >
                {/* Question Card (Always prominently visible) */}
                <div className="bg-white/95 rounded-2xl px-3 sm:px-5 py-2 sm:py-2.5 text-center border-2 border-amber-300 shadow-md shrink-0">
                  <div className="flex items-center justify-between text-[10px] sm:text-xs font-bold mb-0.5 text-slate-600">
                    <span className="text-sky-700">🐘 ฝั่งซ้าย: ทีมช้างน้อย (ไทย)</span>
                    <span className="text-amber-700">🌊 คำถามข้อที่ {qIndex + 1}</span>
                    <span className="text-rose-700">🌸 ฝั่งขวา: ทีมดอกจำปา (ลาว)</span>
                  </div>
                  <h2 className="font-display font-bold text-lg sm:text-xl xl:text-2xl text-slate-900 leading-snug">
                    {currentQ.q}
                  </h2>
                </div>

                {/* Option Cards */}
                <div className="relative grid grid-cols-2 gap-2.5 sm:gap-3.5 flex-1 min-h-[116px]">
                  <div className="hidden sm:flex items-center justify-center pointer-events-none absolute inset-y-2 left-1/2 -translate-x-1/2 z-10">
                    <div className="h-full w-1 rounded-full bg-gradient-to-b from-sky-300 via-teal-400 to-rose-300 opacity-75" />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCardClick('A')}
                    className="btn-tactile glass-panel rounded-2xl sm:rounded-3xl p-2 sm:p-3 border-2 sm:border-4 border-sky-300 hover:border-sky-500 text-center relative flex flex-col items-center justify-center"
                  >
                    <span className="absolute top-1.5 left-2 bg-sky-500 text-white font-display font-bold text-[10px] sm:text-xs px-2.5 py-0.5 rounded-full">
                      🐘 ฝั่งซ้าย (A)
                    </span>
                    <div className="mt-3 mb-0.5 flex items-center justify-center laptop-option-visual">
                      <OptionVisual visual={currentQ.a.visual} />
                    </div>
                    <div className="font-display font-bold text-sm sm:text-lg xl:text-xl text-sky-800 leading-tight">
                      {currentQ.a.label}
                    </div>
                    <div className="text-[10px] sm:text-[11px] text-slate-500 mt-0.5">
                      ช้างน้อย: <b>A</b> · ดอกจำปา: <b>←</b>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCardClick('B')}
                    className="btn-tactile glass-panel rounded-2xl sm:rounded-3xl p-2 sm:p-3 border-2 sm:border-4 border-rose-300 hover:border-rose-500 text-center relative flex flex-col items-center justify-center"
                  >
                    <span className="absolute top-1.5 right-2 bg-rose-500 text-white font-display font-bold text-[10px] sm:text-xs px-2.5 py-0.5 rounded-full">
                      ฝั่งขวา (B) 🌸
                    </span>
                    <div className="mt-3 mb-0.5 flex items-center justify-center laptop-option-visual">
                      <OptionVisual visual={currentQ.b.visual} />
                    </div>
                    <div className="font-display font-bold text-sm sm:text-lg xl:text-xl text-rose-800 leading-tight">
                      {currentQ.b.label}
                    </div>
                    <div className="text-[10px] sm:text-[11px] text-slate-500 mt-0.5">
                      ช้างน้อย: <b>S</b> · ดอกจำปา: <b>→</b>
                    </div>
                  </button>
                </div>

                {/* 2-Team Touch Buzzers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 shrink-0">
                  <div className="glass-panel rounded-2xl px-3 py-1.5 border border-sky-200 bg-sky-50/70 flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-xs sm:text-sm text-sky-900">
                      🐘 ช้างน้อยกดแข่ง:
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        disabled={buzzersDisabled || teamLocked.A}
                        onClick={() => submitTeamAnswer('A', 'A')}
                        className="btn-tactile disabled:opacity-45 disabled:cursor-not-allowed px-3 py-1 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-display font-bold text-xs sm:text-sm whitespace-nowrap"
                      >
                        เลือก A
                      </button>
                      <button
                        type="button"
                        disabled={buzzersDisabled || teamLocked.A}
                        onClick={() => submitTeamAnswer('A', 'B')}
                        className="btn-tactile disabled:opacity-45 disabled:cursor-not-allowed px-3 py-1 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-display font-bold text-xs sm:text-sm whitespace-nowrap"
                      >
                        เลือก B
                      </button>
                    </div>
                  </div>

                  <div className="glass-panel rounded-2xl px-3 py-1.5 border border-rose-200 bg-rose-50/70 flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-xs sm:text-sm text-rose-900">
                      🌸 ดอกจำปากดแข่ง:
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        disabled={buzzersDisabled || teamLocked.B}
                        onClick={() => submitTeamAnswer('B', 'A')}
                        className="btn-tactile disabled:opacity-45 disabled:cursor-not-allowed px-3 py-1 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-display font-bold text-xs sm:text-sm whitespace-nowrap"
                      >
                        เลือก A
                      </button>
                      <button
                        type="button"
                        disabled={buzzersDisabled || teamLocked.B}
                        onClick={() => submitTeamAnswer('B', 'B')}
                        className="btn-tactile disabled:opacity-45 disabled:cursor-not-allowed px-3 py-1 rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-display font-bold text-xs sm:text-sm whitespace-nowrap"
                      >
                        เลือก B
                      </button>
                    </div>
                  </div>
                </div>

                {/* Bottom Game Controls */}
                <div className="glass-panel rounded-2xl px-3 py-1.5 flex flex-wrap items-center justify-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={roundActive}
                    onClick={startRound}
                    className="btn-tactile disabled:opacity-60 px-5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-display font-bold text-sm shadow-[0_3px_0_#0f766e] whitespace-nowrap"
                  >
                    {roundActive ? '⏱️ กำลังเล่น...' : '▶️ เริ่มเกม'}
                  </button>
                  <button
                    type="button"
                    onClick={togglePauseGame}
                    className="btn-tactile px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-900 font-display font-bold text-xs sm:text-sm shadow-[0_3px_0_#d97706] whitespace-nowrap"
                  >
                    {roundPaused ? '▶️ เริ่มเกมต่อ' : '⏸️ หยุดเกม'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAutoRunGameActive(false);
                      setAutoStartNextRound(true);
                      showSummary();
                    }}
                    className="btn-tactile px-3.5 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-display font-bold text-xs sm:text-sm shadow-[0_3px_0_#be123c] whitespace-nowrap"
                  >
                    ⏹️ จบเกม
                  </button>
                  <button
                    type="button"
                    onClick={backToWelcome}
                    className="btn-tactile px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-display font-bold text-xs sm:text-sm border border-slate-300 whitespace-nowrap"
                  >
                    🏠 หน้าแรก
                  </button>
                </div>
              </div>

              {/* Right Column: Large Live Camera Wave Detector */}
              {cameraOpen && (
                <div className="lg:col-span-5 min-h-0 flex flex-col">
                  <CameraWavePanel
                    isOpen={cameraOpen}
                    roundActive={roundActive && !roundPaused && !roundScored}
                    resetSignal={cameraResetSignal}
                    noPenalty={noPenalty}
                    onNoPenaltyChange={setNoPenalty}
                    onWaveChoice={handleCameraWaveChoice}
                  />
                </div>
              )}
            </div>
          </section>
        )}

        {/* Summary Screen */}
        {screen === 'summary' && (
          <div className="flex-1 min-h-0 flex items-center justify-center">
            <section className="glass-panel rounded-[2rem] w-full p-4 sm:p-6 text-center space-y-3">
              <div className="text-3xl sm:text-4xl">🏆</div>
              <h2 className="font-display font-bold text-xl sm:text-3xl text-slate-800">
                {winnerBanner}
              </h2>
              {lastSavedIds.length > 0 && (
                <p className="text-xs font-semibold text-emerald-700">
                  บันทึกสถิติลงกระดานคะแนนสูงสุดแล้ว
                </p>
              )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
              <div className="bg-sky-50 border-4 border-sky-200 rounded-3xl p-4">
                <div className="text-3xl">🐘</div>
                <div className="font-display font-bold text-lg text-sky-900">ทีมช้างน้อย</div>
                <div className="font-display font-bold text-2xl sm:text-3xl text-slate-800 my-0.5 tabular-nums">
                  ⭐ {scores.A} คะแนน
                </div>
              </div>
              <div className="bg-rose-50 border-4 border-rose-200 rounded-3xl p-4">
                <div className="text-3xl">🌸</div>
                <div className="font-display font-bold text-lg text-rose-900">ทีมดอกจำปา</div>
                <div className="font-display font-bold text-2xl sm:text-3xl text-slate-800 my-0.5 tabular-nums">
                  ⭐ {scores.B} คะแนน
                </div>
              </div>
            </div>
            {leaderboard.length > 0 && (
              <div className="max-w-2xl mx-auto bg-amber-50/75 border border-amber-200 rounded-2xl px-3.5 py-2.5 text-left">
                <div className="flex items-center justify-between text-xs font-bold text-amber-900 mb-1.5">
                  <span>อันดับสูงสุด (Top 3)</span>
                  <button
                    type="button"
                    onClick={() => setLeaderboardOpen(true)}
                    className="underline hover:text-amber-700"
                  >
                    ดูทั้งหมด ({leaderboard.length})
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                  {leaderboard.slice(0, 3).map((entry, idx) => (
                    <div
                      key={entry.id}
                      className={`flex items-center justify-between gap-2 bg-white rounded-xl px-2.5 py-1.5 border border-amber-200/80 ${
                        lastSavedIds.includes(entry.id) ? 'ring-2 ring-amber-400' : ''
                      }`}
                    >
                      <span className="text-xs font-display font-bold text-slate-700 truncate">
                        {idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'} {entry.team === 'A' ? 'ช้างน้อย' : 'ดอกจำปา'}
                      </span>
                      <span className="text-xs font-display font-bold text-slate-900 tabular-nums shrink-0">
                        {entry.score}/{entry.totalQuestions}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="flex flex-wrap gap-2.5 justify-center">
              <button
                type="button"
                onClick={() => startGame(currentLevel)}
                className="btn-tactile px-6 py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-display font-bold text-base sm:text-lg"
              >
                🔄 เล่นใหม่อีกครั้ง
              </button>
              <button
                type="button"
                onClick={() => setLeaderboardOpen(true)}
                className="btn-tactile px-5 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-500 text-slate-900 font-display font-bold text-base sm:text-lg"
              >
                🏆 ดูกระดานคะแนน
              </button>
              <button
                type="button"
                onClick={backToMenu}
                className="btn-tactile px-6 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-display font-bold text-base sm:text-lg border-2 border-slate-200"
              >
                🏠 เปลี่ยนระดับชั้น
              </button>
            </div>
            </section>
          </div>
        )}

        </div>

        {/* Animated Mekong River & 3D Chibi Elephants Strip (Pinned to Bottom of Every Page) */}
        <div className="shrink-0 sticky bottom-0 z-20 w-full px-2.5 sm:px-3.5 pb-1.5 pt-0.5 mt-auto">
          <MekongRiverFooter />
        </div>
      </main>
    </div>
  );
}
