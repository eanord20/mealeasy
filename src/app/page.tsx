'use client';

import type { DragItem, Meal, MealType, WeeklyPlan, Ingredient, Product, ProductCategory } from '@/lib/types';
import { useMemo, useState } from 'react';
import { Header } from '@/components/layout/header';
import AiMealSuggest from '@/components/meal-planner/ai-meal-suggest';
import MealModal from '@/components/meal-planner/meal-modal';
import MealPlanner from '@/components/meal-planner/meal-planner';
import DishMenuModal from '@/components/meal-planner/dish-menu-modal';
import RecipeModal from '@/components/meal-planner/recipe-modal';
import ShoppingListModal from '@/components/meal-planner/shopping-list-modal';
import ProductListModal from '@/components/meal-planner/product-list-modal';
import StatisticsModal from '@/components/meal-planner/statistics-modal';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { ShoppingCart, BarChart2, CircleHelp, Utensils, List, Plus } from 'lucide-react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';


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
  const [products, setProducts] = useState<Product[]>([]);
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    day: keyof WeeklyPlan | null;
    mealType: MealType | null;
    meal: Meal | null;
  }>({ isOpen: false, day: null, mealType: null, meal: null });
  const [recipeModalState, setRecipeModalState] = useState<{
    isOpen: boolean;
    meal: Meal | null;
  }>({ isOpen: false, meal: null });
  const [shoppingListModalOpen, setShoppingListModalOpen] = useState(false);
  const [isAiSheetOpen, setIsAiSheetOpen] = useState(false);
  const [dishMenuModalOpen, setDishMenuModalOpen] = useState(false);
  const [productListModalOpen, setProductListModalOpen] = useState(false);
  const [statisticsModalOpen, setStatisticsModalOpen] = useState(false);

  const weeklyPlan = weeklyPlans[activeWeek];

  const allIngredientsAsProducts: Product[] = useMemo(() => {
    const allMeals = weeklyPlans.flat().flatMap(plan =>
      Object.values(plan).flatMap(day => Object.values(day).flat().filter(Boolean))
    );
    const combinedDishes = [...dishes, ...allMeals];
    const uniqueMeals = Array.from(new Map(combinedDishes.map(m => [m.id, m])).values());
    
    const ingredients: Product[] = [];
    uniqueMeals.forEach(meal => {
      meal.ingredients?.forEach(ing => {
        ingredients.push({
          id: ing.id,
          name: ing.name,
          category: 'from-recipe',
          unit: ing.unit
        });
      });
    });
    return ingredients;
  }, [weeklyPlans, dishes]);

  const allProducts = useMemo(() => {
    const combined = [...products, ...allIngredientsAsProducts];
    return Array.from(new Map(combined.map(p => [p.name.toLowerCase(), p])).values());
  }, [products, allIngredientsAsProducts]);

  const uniqueDishes: Meal[] = useMemo(() => {
    const allMeals = weeklyPlans.flat().flatMap(plan =>
      Object.values(plan)
        .flatMap(day => Object.values(day).flat())
        .filter((meal): meal is Meal => meal !== null)
    );

    const combinedDishes = [...dishes, ...allMeals];
    return Array.from(new Map(combinedDishes.map(m => [m.id, m])).values());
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
    meal: Meal | null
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

  const handleSaveMeal = (mealId: string) => {
    if (!modalState.day || !modalState.mealType) return;
    const newPlan = structuredClone(weeklyPlan);
    const dayMeals = newPlan[modalState.day][modalState.mealType];
    const mealToAdd = uniqueDishes.find(d => d.id === mealId);
    if (mealToAdd) {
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

  const handleDrop = (source: DragItem, target: { day: keyof WeeklyPlan, mealType: MealType }) => {
    const newPlan = structuredClone(weeklyPlan);
    const sourceMeal = uniqueDishes.find(d => d.id === source.mealId);
    if (!sourceMeal) return;

    // If source is from plan, remove it
    if (source.day !== 'dish-menu') {
        const sourceDayMeals = newPlan[source.day as keyof WeeklyPlan][source.mealType as MealType];
        const sourceIndex = sourceDayMeals.findIndex(m => m.id === source.mealId);
        if (sourceIndex > -1) {
            sourceDayMeals.splice(sourceIndex, 1);
        }
    }
    
    // Add to target
    const targetDayMeals = newPlan[target.day][target.mealType];
    targetDayMeals.push(sourceMeal);
    setWeeklyPlan(newPlan);
  };
  
  const addDishToPlan = (dishName: string) => {
    const existingDish = uniqueDishes.find(d => d.name.toLowerCase() === dishName.toLowerCase());
    const mealToAdd = existingDish || { id: new Date().toISOString(), name: dishName, category: 'Uncategorized' };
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
    const newPlan = structuredClone(weeklyPlan);
    newPlan.Monday.breakfast.push(mealToAdd);
    setWeeklyPlan(newPlan);
  };

  const handleSaveProduct = (product: Product) => {
    setProducts(prev => {
        const existing = prev.find(p => p.id === product.id);
        if (existing) {
            return prev.map(p => p.id === product.id ? product : p);
        }
        return [...prev, product];
    });
  }

  const handleDeleteProduct = (productId: string) => {
      setProducts(prev => prev.filter(p => p.id !== productId));
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="flex flex-col min-h-screen bg-background">
        <Header onOpenAiSuggest={() => setIsAiSheetOpen(true)} />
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
                <div className="mt-6">
                  <MealPlanner
                    plan={plan}
                    onCardClick={handleOpenModal}
                    onDrop={handleDrop}
                    onEditRecipe={handleOpenRecipeModal}
                    onDeleteMeal={(day, mealType, mealId) => {
                      const newPlan = structuredClone(weeklyPlans[index]);
                      const dayMeals = newPlan[day][mealType];
                      const mealIndex = dayMeals.findIndex(m => m.id === mealId);
                      if (mealIndex > -1) {
                        dayMeals.splice(mealIndex, 1);
                        const newWeeklyPlans = [...weeklyPlans];
                        newWeeklyPlans[index] = newPlan;
                        setWeeklyPlans(newWeeklyPlans);
                      }
                    }}
                  />
                </div>
              </TabsContent>
            ))}
          </Tabs>
          <div className="flex justify-center items-center gap-4 mt-8">
            <Button variant="outline" onClick={() => setDishMenuModalOpen(true)}>
              <Utensils />
              Dish Menu
            </Button>
            <Button variant="outline" onClick={() => setShoppingListModalOpen(true)}>
              <ShoppingCart />
              Shopping List
            </Button>
            <Button variant="outline" onClick={() => setProductListModalOpen(true)}>
              <List />
              Products
            </Button>
            <Button variant="outline" onClick={() => setStatisticsModalOpen(true)}>
              <BarChart2 />
              Statistics
            </Button>
            <Button variant="outline" disabled>
              <CircleHelp />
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
          products={allProducts}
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
        <DishMenuModal
            isOpen={dishMenuModalOpen}
            onClose={() => setDishMenuModalOpen(false)}
            dishes={uniqueDishes}
            onNewRecipe={() => handleOpenRecipeModal(null)}
            onEditRecipe={(meal) => handleOpenRecipeModal(meal)}
        />
        <ProductListModal
            isOpen={productListModalOpen}
            onClose={() => setProductListModalOpen(false)}
            products={allProducts}
            onSave={handleSaveProduct}
            onDelete={handleDeleteProduct}
        />
        <StatisticsModal
            isOpen={statisticsModalOpen}
            onClose={() => setStatisticsModalOpen(false)}
            weeklyPlans={weeklyPlans}
            dishes={uniqueDishes}
        />
      </div>
    </DndProvider>
  );
}
