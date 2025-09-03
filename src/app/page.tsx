'use client';

import type { DragItem, Meal, MealType, WeeklyPlan } from '@/lib/types';
import { useState } from 'react';
import { Header } from '@/components/layout/header';
import AiMealSuggest from '@/components/meal-planner/ai-meal-suggest';
import MealModal from '@/components/meal-planner/meal-modal';
import MealPlanner from '@/components/meal-planner/meal-planner';

const days: (keyof WeeklyPlan)[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const initialWeeklyPlan: WeeklyPlan = days.reduce((acc, day) => {
  acc[day] = { breakfast: null, lunch: null, dinner: null };
  return acc;
}, {} as WeeklyPlan);

export default function Home() {
  const [weeklyPlan, setWeeklyPlan] = useState<WeeklyPlan>(initialWeeklyPlan);
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    day: keyof WeeklyPlan | null;
    mealType: MealType | null;
    meal: Meal | null;
  }>({ isOpen: false, day: null, mealType: null, meal: null });
  const [isAiSheetOpen, setIsAiSheetOpen] = useState(false);

  const handleOpenModal = (
    day: keyof WeeklyPlan,
    mealType: MealType,
    meal: Meal | null
  ) => {
    setModalState({ isOpen: true, day, mealType, meal });
  };

  const handleCloseModal = () => {
    setModalState({ isOpen: false, day: null, mealType: null, meal: null });
  };

  const handleSaveMeal = (name: string, mealId?: string) => {
    if (!modalState.day || !modalState.mealType) return;

    const newMeal: Meal = { id: mealId || new Date().toISOString(), name };

    setWeeklyPlan(prev => {
      const newPlan = structuredClone(prev);
      newPlan[modalState.day!][modalState.mealType!] = newMeal;
      return newPlan;
    });

    handleCloseModal();
  };

  const handleDeleteMeal = () => {
    if (!modalState.day || !modalState.mealType) return;

    setWeeklyPlan(prev => {
      const newPlan = structuredClone(prev);
      newPlan[modalState.day!][modalState.mealType!] = null;
      return newPlan;
    });

    handleCloseModal();
  };

  const handleSwap = (source: DragItem, target: DragItem) => {
    setWeeklyPlan(currentPlan => {
      const newPlan = structuredClone(currentPlan);
      const sourceMeal = newPlan[source.day as keyof WeeklyPlan][source.mealType];
      const targetMeal = newPlan[target.day as keyof WeeklyPlan][target.mealType];

      newPlan[target.day as keyof WeeklyPlan][target.mealType] = sourceMeal;
      newPlan[source.day as keyof WeeklyPlan][source.mealType] = targetMeal;

      return newPlan;
    });
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header onOpenAiSuggest={() => setIsAiSheetOpen(true)} />
      <main className="flex-grow p-4 md:p-6 lg:p-8">
        <MealPlanner
          plan={weeklyPlan}
          onCardClick={handleOpenModal}
          onSwap={handleSwap}
        />
      </main>
      <MealModal
        isOpen={modalState.isOpen}
        onClose={handleCloseModal}
        onSave={handleSaveMeal}
        onDelete={handleDeleteMeal}
        meal={modalState.meal}
        day={modalState.day}
        mealType={modalState.mealType}
      />
      <AiMealSuggest
        isOpen={isAiSheetOpen}
        onClose={() => setIsAiSheetOpen(false)}
      />
    </div>
  );
}
