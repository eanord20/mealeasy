
'use client';

import type { DragItem, Meal, MealType, WeeklyPlan, Ingredient, Product, ProductCategory } from '@/lib/types';
import { useEffect, useMemo, useState } from 'react';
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
import { ShoppingCart, BarChart2, Utensils, List, Share2 } from 'lucide-react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { dishCategories as initialDishCategories, productCategories as initialProductCategories } from '@/lib/types';
import CategoryManagerModal from '@/components/meal-planner/category-manager-modal';
import { generateId } from '@/lib/utils';
import ProductModal from '@/components/meal-planner/product-modal';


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
  acc[day] = { breakfast: {meals: [], products: []}, lunch: {meals: [], products: []}, dinner: {meals: [], products: []} };
  return acc;
}, {} as WeeklyPlan);


export default function Home() {
  const [weeklyPlans, setWeeklyPlans] = useState<WeeklyPlan[]>([]);
  const [activeWeek, setActiveWeek] = useState(0);
  const [dishes, setDishes] = useState<Meal[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [dishCategories, setDishCategories] = useState<string[]>(initialDishCategories);
  const [productCategories, setProductCategories] = useState<string[]>([...initialProductCategories]);

  const [mealModalState, setMealModalState] = useState<{
    isOpen: boolean;
    day: keyof WeeklyPlan | null;
    mealType: MealType | null;
  }>({ isOpen: false, day: null, mealType: null });
  const [productModalState, setProductModalState] = useState<{
    isOpen: boolean;
    day: keyof WeeklyPlan | null;
    mealType: MealType | null;
  }>({ isOpen: false, day: null, mealType: null });

  const [recipeModalState, setRecipeModalState] = useState<{
    isOpen: boolean;
    meal: Meal | null;
  }>({ isOpen: false, meal: null });
  const [shoppingListModalOpen, setShoppingListModalOpen] = useState(false);
  const [isAiSheetOpen, setIsAiSheetOpen] = useState(false);
  const [dishMenuModalOpen, setDishMenuModalOpen] = useState(false);
  const [productListModalOpen, setProductListModalOpen] = useState(false);
  const [statisticsModalOpen, setStatisticsModalOpen] = useState(false);
  const [categoryManagerOpen, setCategoryManagerOpen] = useState(false);

  useEffect(() => {
    // Initialize with a default empty plan if none exists
    if (weeklyPlans.length === 0) {
      const initialPlans: WeeklyPlan[] = Array(4).fill(0).map(() => structuredClone(initialWeeklyPlan));
      setWeeklyPlans(initialPlans);
    }
  }, [weeklyPlans.length]);
  
  // This prevents rendering errors on initial load
  const weeklyPlan = useMemo(() => {
    if (weeklyPlans.length > 0) {
      return weeklyPlans[activeWeek];
    }
    return initialWeeklyPlan;
  }, [weeklyPlans, activeWeek]);

  const allIngredientsAsProducts: Product[] = useMemo(() => {
    const allMeals = weeklyPlans.flat().flatMap(plan =>
        Object.values(plan).flatMap(day => 
            Object.values(day).flatMap(mealSlot => mealSlot.meals)
        ).filter(Boolean)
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
        .flatMap(day => Object.values(day).flatMap(mealSlot => mealSlot.meals))
        .filter((meal): meal is Meal => meal !== null)
    );

    const combinedDishes = [...dishes, ...allMeals];
    return Array.from(new Map(combinedDishes.map(m => [m.id, m])).values());
  }, [weeklyPlans, dishes]);

  const shoppingList: Ingredient[] = useMemo(() => {
    const ingredientsMap = new Map<string, Ingredient>();
    
    const processMeal = (meal: Meal) => {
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
    }

    const processProduct = (product: Product & { quantity: number | string }) => {
        const key = `${product.name.toLowerCase()}_${product.unit}`;
        if (ingredientsMap.has(key)) {
            const existing = ingredientsMap.get(key)!;
            existing.quantity = (Number(existing.quantity) || 0) + (Number(product.quantity) || 0);
        } else {
            ingredientsMap.set(key, {
                id: product.id,
                name: product.name,
                quantity: product.quantity,
                unit: product.unit,
            });
        }
    }

    Object.values(weeklyPlan).forEach(day => {
      Object.values(day).forEach(mealSlot => {
          mealSlot.meals.forEach(processMeal);
          mealSlot.products.forEach(processProduct);
      });
    });

    return Array.from(ingredientsMap.values());
  }, [weeklyPlan]);

  const setWeeklyPlan = (plan: WeeklyPlan) => {
    const newWeeklyPlans = [...weeklyPlans];
    newWeeklyPlans[activeWeek] = plan;
    setWeeklyPlans(newWeeklyPlans);
  };

  const handleOpenMealModal = (day: keyof WeeklyPlan, mealType: MealType) => {
    setMealModalState({ isOpen: true, day, mealType });
  };
  const handleCloseMealModal = () => setMealModalState({ isOpen: false, day: null, mealType: null });

  const handleOpenProductModal = (day: keyof WeeklyPlan, mealType: MealType) => {
    setProductModalState({ isOpen: true, day, mealType });
  };
  const handleCloseProductModal = () => setProductModalState({ isOpen: false, day: null, mealType: null });

  const handleOpenRecipeModal = (meal?: Meal | null) => {
    setRecipeModalState({ isOpen: true, meal: meal || null });
  };

  const handleCloseRecipeModal = () => {
    setRecipeModalState({ isOpen: false, meal: null });
  };

  const handleSaveRecipe = (recipe: Omit<Meal, 'id'>, mealId?: string) => {
    const id = mealId || generateId();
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
            const meals = newPlan[day][mealType].meals;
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
    return newRecipe;
  };

  const handleSaveMeal = (mealId: string) => {
    if (!mealModalState.day || !mealModalState.mealType) return;
    
    const newWeeklyPlans = [...weeklyPlans];
    const planToUpdate = structuredClone(newWeeklyPlans[activeWeek]);
    const mealSlot = planToUpdate[mealModalState.day][mealModalState.mealType];
    const mealToAdd = uniqueDishes.find(d => d.id === mealId);

    if (mealToAdd) {
      mealSlot.meals.push(mealToAdd);
      newWeeklyPlans[activeWeek] = planToUpdate;
      setWeeklyPlans(newWeeklyPlans);
    }
    
    handleCloseMealModal();
  };

  const handleSaveProductToPlan = (product: Product, quantity: number, unit: string) => {
    if (!productModalState.day || !productModalState.mealType) return;

    const newWeeklyPlans = [...weeklyPlans];
    const planToUpdate = structuredClone(newWeeklyPlans[activeWeek]);
    const mealSlot = planToUpdate[productModalState.day][productModalState.mealType];
    
    mealSlot.products.push({ ...product, quantity, unit });
    newWeeklyPlans[activeWeek] = planToUpdate;
    setWeeklyPlans(newWeeklyPlans);

    handleCloseProductModal();
  };

  const handleDeleteMeal = (day: keyof WeeklyPlan, mealType: MealType, mealId: string) => {
    const plan = weeklyPlans[activeWeek];
    const newPlan = structuredClone(plan);
    const mealSlot = newPlan[day][mealType];
    const mealIndex = mealSlot.meals.findIndex(m => m.id === mealId);
    if (mealIndex > -1) {
      mealSlot.meals.splice(mealIndex, 1);
      const newWeeklyPlans = [...weeklyPlans];
      newWeeklyPlans[activeWeek] = newPlan;
      setWeeklyPlans(newWeeklyPlans);
    }
  };

  const handleDeleteProductFromPlan = (day: keyof WeeklyPlan, mealType: MealType, productIndex: number) => {
    const plan = weeklyPlans[activeWeek];
    const newPlan = structuredClone(plan);
    const mealSlot = newPlan[day][mealType];
    mealSlot.products.splice(productIndex, 1);
    const newWeeklyPlans = [...weeklyPlans];
    newWeeklyPlans[activeWeek] = newPlan;
    setWeeklyPlans(newWeeklyPlans);
  }

  const handleDrop = (source: DragItem, target: { day: keyof WeeklyPlan, mealType: MealType }) => {
    const newPlan = structuredClone(weeklyPlan);
    const sourceMeal = uniqueDishes.find(d => d.id === source.mealId);
    if (!sourceMeal) return;

    // If source is from plan, remove it
    if (source.day !== 'dish-menu') {
        const sourceMealSlot = newPlan[source.day as keyof WeeklyPlan][source.mealType as MealType];
        const sourceIndex = sourceMealSlot.meals.findIndex(m => m.id === source.mealId);
        if (sourceIndex > -1) {
            sourceMealSlot.meals.splice(sourceIndex, 1);
        }
    }
    
    // Add to target
    const targetMealSlot = newPlan[target.day][target.mealType];
    targetMealSlot.meals.push(sourceMeal);
    setWeeklyPlan(newPlan);
  };
  
  const addDishToPlan = (dishName: string) => {
    const existingDish = uniqueDishes.find(d => d.name.toLowerCase() === dishName.toLowerCase());
    const mealToAdd = existingDish || { id: generateId(), name: dishName, category: 'Uncategorized' };
    if (!existingDish) {
      setDishes(prev => [...prev, mealToAdd]);
    }
    for (const day of days) {
      for (const mealType of ['breakfast', 'lunch', 'dinner'] as MealType[]) {
        if (weeklyPlan[day][mealType].meals.length === 0) {
          const newPlan = structuredClone(weeklyPlan);
          newPlan[day][mealType].meals.push(mealToAdd);
          setWeeklyPlan(newPlan);
          return;
        }
      }
    }
    const newPlan = structuredClone(weeklyPlan);
    newPlan.Monday.breakfast.meals.push(mealToAdd);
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
    return product;
  }

  const handleDeleteProduct = (productId: string) => {
      setProducts(prev => prev.filter(p => p.id !== productId));
  }
  
  const handleSaveRecipeAndAddToPlan = (recipe: Omit<Meal, "id">, mealId?: string | undefined) => {
    const savedRecipe = handleSaveRecipe(recipe, mealId);
    // If we came from the meal modal, add it back to the plan
    if (mealModalState.isOpen && mealModalState.day && mealModalState.mealType) {
        const newWeeklyPlans = [...weeklyPlans];
        const planToUpdate = structuredClone(newWeeklyPlans[activeWeek]);
        const mealSlot = planToUpdate[mealModalState.day][mealModalState.mealType];
        mealSlot.meals.push(savedRecipe);
        newWeeklyPlans[activeWeek] = planToUpdate;
        setWeeklyPlans(newWeeklyPlans);
    }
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
                    onAddMeal={handleOpenMealModal}
                    onAddProduct={handleOpenProductModal}
                    onDrop={handleDrop}
                    onEditRecipe={handleOpenRecipeModal}
                    onDeleteMeal={handleDeleteMeal}
                    onDeleteProduct={handleDeleteProductFromPlan}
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
            <Button variant="outline" onClick={() => setProductListModalOpen(true)}>
              <List />
              Products
            </Button>
            <Button variant="outline" disabled>
              <Share2 />
              Share
            </Button>
            <Button variant="outline" onClick={() => setStatisticsModalOpen(true)}>
              <BarChart2 />
              Statistics
            </Button>
            <Button variant="outline" onClick={() => setShoppingListModalOpen(true)}>
              <ShoppingCart />
              Shopping List
            </Button>
          </div>
        </main>
        <MealModal
          isOpen={mealModalState.isOpen}
          onClose={handleCloseMealModal}
          onSave={handleSaveMeal}
          day={mealModalState.day}
          mealType={mealModalState.mealType}
          dishes={uniqueDishes}
          dishCategories={dishCategories}
          onNewRecipe={() => {
            handleCloseMealModal();
            handleOpenRecipeModal(null);
          }}
        />
        <ProductModal
          isOpen={productModalState.isOpen}
          onClose={handleCloseProductModal}
          onSave={handleSaveProductToPlan}
          day={productModalState.day}
          mealType={productModalState.mealType}
          products={allProducts.filter(p => p.category !== 'from-recipe')}
          onNewProduct={(newProduct) => {
            handleCloseProductModal();
            return handleSaveProduct(newProduct);
          }}
          productCategories={productCategories.filter(c => c !== 'from-recipe')}
        />
        <RecipeModal
          isOpen={recipeModalState.isOpen}
          onClose={handleCloseRecipeModal}
          onSave={handleSaveRecipeAndAddToPlan}
          meal={recipeModalState.meal}
          products={allProducts}
          onAddNewProduct={(newProduct) => {
            setProducts(prev => [...prev, newProduct]);
            return newProduct;
          }}
          dishCategories={dishCategories}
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
            dishCategories={dishCategories}
            onOpenCategoryManager={() => setCategoryManagerOpen(true)}
        />
        <ProductListModal
            isOpen={productListModalOpen}
            onClose={() => setProductListModalOpen(false)}
            products={allProducts}
            onSave={handleSaveProduct}
            onDelete={handleDeleteProduct}
            productCategories={productCategories.filter(c => c !== 'from-recipe')}
            onOpenCategoryManager={() => setCategoryManagerOpen(true)}
        />
        <StatisticsModal
            isOpen={statisticsModalOpen}
            onClose={() => setStatisticsModalOpen(false)}
            weeklyPlans={weeklyPlans}
            dishes={uniqueDishes}
        />
        <CategoryManagerModal
            isOpen={categoryManagerOpen}
            onClose={() => setCategoryManagerOpen(false)}
            dishCategories={dishCategories}
            productCategories={productCategories.filter(c => c !== 'from-recipe')}
            onSaveDishCategories={setDishCategories}
            onSaveProductCategories={(cats) => setProductCategories([...cats, 'from-recipe'])}
        />
      </div>
    </DndProvider>
  );
}
