'use client';

import type { DragItem, Meal, MealType, WeeklyPlan, Ingredient } from '@/lib/types';
import { useMemo, useState } from 'react';
import { Header } from '@/components/layout/header';
import AiMealSuggest from '@/components/meal-planner/ai-meal-suggest';
import MealModal from '@/components/meal-planner/meal-modal';
import MealPlanner from '@/components/meal-planner/meal-planner';
import DishMenu from '@/components/meal-planner/dish-menu';
import RecipeModal from '@/components/meal-planner/recipe-modal';
import ShoppingListModal from '@/components/meal-planner/shopping-list-modal';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { ShoppingCart, BarChart2, CircleHelp } from 'lucide-react';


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
  acc[day] = { breakfast: [], lunch: [], dinner: [] };
  return acc;
}, {} as WeeklyPlan);

const initialWeeklyPlans: WeeklyPlan[] = Array(4).fill(0).map(() => structuredClone(initialWeeklyPlan));

export default function Home() {
  const [weeklyPlans, setWeeklyPlans] = useState<WeeklyPlan[]>(initialWeeklyPlans);
  const [activeWeek, setActiveWeek] = useState(0);
  const [dishes, setDishes] = useState<Meal[]>([]);
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    day: keyof WeeklyPlan | null;
    mealType: MealType | null;
    meal: Meal | null; // Still relevant for editing a specific meal
  }>({ isOpen: false, day: null, mealType: null, meal: null });
  const [recipeModalState, setRecipeModalState] = useState<{
    isOpen: boolean;
    meal: Meal | null;
  }>({ isOpen: false, meal: null });
  const [shoppingListModalOpen, setShoppingListModalOpen] = useState(false);
  const [isAiSheetOpen, setIsAiSheetOpen] = useState(false);

  const weeklyPlan = weeklyPlans[activeWeek];

  const uniqueDishes: Meal[] = useMemo(() => {
    const allMeals = weeklyPlans.flat().flatMap(plan => 
        Object.values(plan)
            .flatMap(day => Object.values(day).flat())
            .filter((meal): meal is Meal => meal !== null)
    );
    
    const combinedDishes = [...dishes, ...allMeals];
    const uniqueMeals = Array.from(new Map(combinedDishes.map(m => [m.id, m])).values());
    return uniqueMeals;
  }, [weeklyPlans, dishes]);

  const shoppingList: Ingredient[] = useMemo(() => {
    const ingredientsMap = new Map<string, Ingredient>();

    Object.values(weeklyPlan).forEach(day => {
      Object.values(day).flat().forEach(meal => {
        if (meal && meal.ingredients) {
          meal.ingredients.forEach(ing => {
            const key = `${ing.name.toLowerCase()}_${ing.unit}`;
            if (ingredientsMap.has(key)) {
              const existing = ingredientsMap.get(key)!;
              existing.quantity = (Number(existing.quantity) || 0) + (Number(ing.quantity) || 0);
            } else {
              ingredientsMap.set(key, { ...ing });
            }
          });
        }
      });
    });

    return Array.from(ingredientsMap.values());
  }, [weeklyPlan]);

  const setWeeklyPlan = (plan: WeeklyPlan) => {
    const newWeeklyPlans = [...weeklyPlans];
    newWeeklyPlans[activeWeek] = plan;
    setWeeklyPlans(newWeeklyPlans);
  };

  const handleOpenModal = (
    day: keyof WeeklyPlan,
    mealType: MealType,
    meal: Meal | null // if meal is provided, it's for editing
  ) => {
    setModalState({ isOpen: true, day, mealType, meal });
  };

  const handleCloseModal = () => {
    setModalState({ isOpen: false, day: null, mealType: null, meal: null });
  };

  const handleOpenRecipeModal = (meal?: Meal | null) => {
    setRecipeModalState({ isOpen: true, meal: meal || null });
  };

  const handleCloseRecipeModal = () => {
    setRecipeModalState({ isOpen: false, meal: null });
  };

  const handleSaveRecipe = (recipe: Omit<Meal, 'id'>, mealId?: string) => {
    const id = mealId || new Date().toISOString();
    const newRecipe = { ...recipe, id };

    setDishes(prev => {
      const existingIndex = prev.findIndex(d => d.id === id);
      if (existingIndex > -1) {
        const newDishes = [...prev];
        newDishes[existingIndex] = newRecipe;
        return newDishes;
      }
      return [...prev, newRecipe];
    });

    if (mealId) {
      const newWeeklyPlans = weeklyPlans.map(plan => {
          const newPlan = structuredClone(plan);
          for (const day of days) {
            for (const mealType of ['breakfast', 'lunch', 'dinner'] as MealType[]) {
              const meals = newPlan[day][mealType];
              const mealIndex = meals.findIndex(m => m.id === mealId);
              if (mealIndex > -1) {
                meals[mealIndex] = newRecipe;
              }
            }
          }
          return newPlan;
      });
      setWeeklyPlans(newWeeklyPlans);
    }

    handleCloseRecipeModal();
  };

  const handleSaveMeal = (name: string, mealId?: string) => {
    if (!modalState.day || !modalState.mealType) return;

    const newPlan = structuredClone(weeklyPlan);
    const dayMeals = newPlan[modalState.day][modalState.mealType];

    const existingDish = uniqueDishes.find(d => d.name.toLowerCase() === name.toLowerCase());

    if (mealId) { // Editing existing meal
      const mealIndex = dayMeals.findIndex(m => m.id === mealId);
      if (mealIndex > -1) {
        if (existingDish) {
            dayMeals[mealIndex] = existingDish;
        } else {
            const newMeal: Meal = { ...dayMeals[mealIndex], name };
            dayMeals[mealIndex] = newMeal;
        }
      }
    } else { // Adding new meal
        const mealToAdd = existingDish || { id: new Date().toISOString(), name };
        if (!existingDish) {
          setDishes(prev => [...prev, mealToAdd]);
        }
        dayMeals.push(mealToAdd);
    }
    
    setWeeklyPlan(newPlan);
    handleCloseModal();
  };

  const handleDeleteMeal = () => {
    if (!modalState.day || !modalState.mealType || !modalState.meal) return;
    
    const newPlan = structuredClone(weeklyPlan);
    const dayMeals = newPlan[modalState.day][modalState.mealType];
    const mealIndex = dayMeals.findIndex(m => m.id === modalState.meal!.id);

    if (mealIndex > -1) {
        dayMeals.splice(mealIndex, 1);
    }
    
    setWeeklyPlan(newPlan);
    handleCloseModal();
  };

  const handleDrop = (source: DragItem, target: DragItem) => {
    const newPlan = structuredClone(weeklyPlan);

    const sourceMeal = source.day === 'dish-menu'
        ? uniqueDishes.find(d => d.id === source.mealType)
        : (newPlan[source.day as keyof WeeklyPlan][source.mealType as MealType]).find(m => m.id === source.mealId);
    
    if (!sourceMeal) return;

    // Remove from source if it's from the plan
    if (source.day !== 'dish-menu') {
        const sourceDayMeals = newPlan[source.day as keyof WeeklyPlan][source.mealType as MealType];
        const sourceIndex = sourceDayMeals.findIndex(m => m.id === source.mealId);
        if (sourceIndex > -1) {
            sourceDayMeals.splice(sourceIndex, 1);
        }
    }

    // Add to target
    const targetDayMeals = newPlan[target.day as keyof WeeklyPlan][target.mealType as MealType];
    targetDayMeals.push(sourceMeal);

    setWeeklyPlan(newPlan);
  };

  const addDishToPlan = (dishName: string) => {
    const existingDish = uniqueDishes.find(d => d.name.toLowerCase() === dishName.toLowerCase());
    const mealToAdd = existingDish || { id: new Date().toISOString(), name: dishName };

    if (!existingDish) {
      setDishes(prev => [...prev, mealToAdd]);
    }
    
    for (const day of days) {
      for (const mealType of ['breakfast', 'lunch', 'dinner'] as MealType[]) {
        if (weeklyPlan[day][mealType].length === 0) {
          const newPlan = structuredClone(weeklyPlan);
          newPlan[day][mealType].push(mealToAdd);
          setWeeklyPlan(newPlan);
          return;
        }
      }
    }
    // If no empty slot, add to the first day's breakfast
    const newPlan = structuredClone(weeklyPlan);
    newPlan.Monday.breakfast.push(mealToAdd);
    setWeeklyPlan(newPlan);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header 
        onOpenAiSuggest={() => setIsAiSheetOpen(true)}
      />
      <main className="flex-grow p-4 md:p-6 lg:p-8">
          <Tabs value={activeWeek.toString()} onValueChange={(val) => setActiveWeek(parseInt(val, 10))} className="w-full">
            <TabsList className="grid w-full grid-cols-4 md:w-1/2 lg:w-1/3 mx-auto">
              <TabsTrigger value="0">Week 1</TabsTrigger>
              <TabsTrigger value="1">Week 2</TabsTrigger>
              <TabsTrigger value="2">Week 3</TabsTrigger>
              <TabsTrigger value="3">Week 4</TabsTrigger>
            </TabsList>

            {weeklyPlans.map((plan, index) => (
                <TabsContent key={index} value={index.toString()}>
                    <div className="grid grid-cols-1 xl:grid-cols-4 gap-8 mt-6">
                        <div className="xl:col-span-3">
                            <MealPlanner
                                plan={plan}
                                onCardClick={handleOpenModal}
                                onDrop={handleDrop}
                                onEditRecipe={handleOpenRecipeModal}
                            />
                        </div>
                        <div className="xl:col-span-1">
                            <DishMenu dishes={uniqueDishes} onNewRecipe={() => handleOpenRecipeModal()} />
                        </div>
                    </div>
                </TabsContent>
            ))}
        </Tabs>
        <div className="flex justify-center items-center gap-4 mt-8">
            <Button variant="outline" onClick={() => setShoppingListModalOpen(true)}>
                <ShoppingCart className="mr-2" />
                Shopping List
            </Button>
            <Button variant="outline" disabled>
                <BarChart2 className="mr-2" />
                Statistics
            </Button>
            <Button variant="outline" disabled>
                <CircleHelp className="mr-2" />
                Feature 3
            </Button>
            <Button variant="outline" disabled>
                <CircleHelp className="mr-2" />
                Feature 4
            </Button>
            <Button variant="outline" disabled>
                <CircleHelp className="mr-2" />
                Feature 5
            </Button>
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
        dishes={uniqueDishes}
      />
      <RecipeModal
        isOpen={recipeModalState.isOpen}
        onClose={handleCloseRecipeModal}
        onSave={handleSaveRecipe}
        meal={recipeModalState.meal}
      />
      <AiMealSuggest
        isOpen={isAiSheetOpen}
        onClose={() => setIsAiSheetOpen(false)}
        onAddToPlan={addDishToPlan}
      />
      <ShoppingListModal
        isOpen={shoppingListModalOpen}
        onClose={() => setShoppingListModalOpen(false)}
        ingredients={shoppingList}
      />
    </div>
  );
}
