'use client';

import { useParams } from 'next/navigation';
import { LevelView } from '@/components/level-view';
import LevelLoading from './loading';

export default function LevelPage() {
  const params = useParams();
  const levelId = params.levelId as string;

  if (!levelId) {
    return <LevelLoading />;
  }
  
  return <LevelView levelId={levelId} />;
}
