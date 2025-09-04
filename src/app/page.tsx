'use client';

import type { DragItem, Meal, MealType, WeeklyPlan } from '@/lib/types';
import { useMemo, useState } from 'react';
import { Header } from '@/components/layout/header';
import AiMealSuggest from '@/components/meal-planner/ai-meal-suggest';
import MealModal from '@/components/meal-planner/meal-modal';
import MealPlanner from '@/components/meal-planner/meal-planner';
import DishMenu from '@/components/meal-planner/dish-menu';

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

  const dishes: Meal[] = useMemo(() => {
    const allMeals = Object.values(weeklyPlan)
      .flatMap(day => Object.values(day))
      .filter((meal): meal is Meal => meal !== null);
    const uniqueMeals = Array.from(new Map(allMeals.map(m => [m.id, m])).values());
    return uniqueMeals;
  }, [weeklyPlan]);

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

  const handleDrop = (source: DragItem, target: DragItem) => {
    setWeeklyPlan(currentPlan => {
      const newPlan = structuredClone(currentPlan);
      
      const sourceMeal = source.day === 'dish-menu' 
        ? dishes.find(d => d.id === source.mealType)
        : newPlan[source.day as keyof WeeklyPlan][source.mealType];

      const targetMeal = newPlan[target.day as keyof WeeklyPlan][target.mealType];

      newPlan[target.day as keyof WeeklyPlan][target.mealType] = sourceMeal as Meal;
      
      if(source.day !== 'dish-menu') {
        newPlan[source.day as keyof WeeklyPlan][source.mealType] = targetMeal;
      }

      return newPlan;
    });
  };

  const addDishToPlan = (dishName: string) => {
    const newMeal: Meal = { id: new Date().toISOString(), name: dishName };
    
    // Find the first available slot and add the meal
    for (const day of days) {
      for (const mealType of ['breakfast', 'lunch', 'dinner'] as MealType[]) {
        if (!weeklyPlan[day][mealType]) {
          setWeeklyPlan(prev => {
            const newPlan = structuredClone(prev);
            newPlan[day][mealType] = newMeal;
            return newPlan;
          });
          return;
        }
      }
    }
  };


  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header onOpenAiSuggest={() => setIsAiSheetOpen(true)} />
      <main className="flex-grow p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3">
          <MealPlanner
            plan={weeklyPlan}
            onCardClick={handleOpenModal}
            onDrop={handleDrop}
          />
        </div>
        <div className="lg:col-span-1">
          <DishMenu dishes={dishes} />
        </div>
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
        onAddToPlan={addDishToPlan}
      />
    </div>
  );
}
