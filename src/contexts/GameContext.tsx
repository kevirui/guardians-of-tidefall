import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  GameState, 
  Hero, 
  getGameState, 
  selectHero as storeSelectHero,
  setWalletAddress as storeSetWalletAddress,
  mintTideShard,
  recordBattleLoss,
  defaultGameState
} from '@/lib/gameStore';

interface GameContextType {
  gameState: GameState;
  selectHero: (hero: Hero) => void;
  setWalletAddress: (address: string | null) => void;
  battle: () => Promise<{ won: boolean; shardsEarned: number }>;
  refreshState: () => void;
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [gameState, setGameState] = useState<GameState>(defaultGameState);

  const refreshState = useCallback(() => {
    setGameState(getGameState());
  }, []);

  useEffect(() => {
    refreshState();
  }, [refreshState]);

  const selectHero = useCallback((hero: Hero) => {
    const newState = storeSelectHero(hero);
    setGameState(newState);
  }, []);

  const setWalletAddress = useCallback((address: string | null) => {
    const newState = storeSetWalletAddress(address);
    setGameState(newState);
  }, []);

  const battle = useCallback(async (): Promise<{ won: boolean; shardsEarned: number }> => {
    // Simulate battle delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Random win/loss based on hero stats (60% base win rate)
    const hero = gameState.selectedHero;
    let winChance = 0.6;
    
    if (hero) {
      // Adjust win chance based on hero stats
      const totalStats = hero.attack + hero.defense + hero.speed;
      winChance = 0.5 + (totalStats / 1000);
    }

    const won = Math.random() < winChance;

    if (won && gameState.walletAddress) {
      const result = mintTideShard(gameState.walletAddress);
      refreshState();
      return { won: true, shardsEarned: 1 };
    } else {
      recordBattleLoss();
      refreshState();
      return { won: false, shardsEarned: 0 };
    }
  }, [gameState.selectedHero, gameState.walletAddress, refreshState]);

  return (
    <GameContext.Provider value={{ gameState, selectHero, setWalletAddress, battle, refreshState }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
