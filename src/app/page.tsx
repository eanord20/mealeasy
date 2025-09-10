

'use client';

import type { DragItem, Meal, MealType, WeeklyPlan, Product, DayMeals, MealSlot, Day, Holiday } from '@/lib/types';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Header } from '@/components/layout/header';
import AiMealSuggest from '@/components/meal-planner/ai-meal-suggest';
import MealModal from '@/components/meal-planner/meal-modal';
import MealPlanner from '@/components/meal-planner/meal-planner';
import DishMenuModal from '@/components/meal-planner/dish-menu-modal';
import RecipeModal from '@/components/meal-planner/recipe-modal';
import ShoppingListModal from '@/components/meal-planner/shopping-list-modal';
import ProductListModal from '@/components/meal-planner/product-list-modal';
import StatisticsModal from '@/components/meal-planner/statistics-modal';
import AccountModal from '@/components/layout/account-modal';
import SettingsModal from '@/components/layout/settings-modal';
import AboutModal from '@/components/layout/about-modal';
import HolidaysModal from '@/components/holidays/holidays-modal';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { ShoppingCart, BarChart2, Utensils, List, Share2, MoreVertical, User, Settings, Info, Apple, PlusCircle, Copy, Trash2, Edit, PartyPopper } from 'lucide-react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { dishCategories as initialDishCategories, productCategories as initialProductCategories } from '@/lib/types';
import CategoryManagerModal from '@/components/meal-planner/category-manager-modal';
import { generateId } from '@/lib/utils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

// To enable Firebase sync, uncomment the following lines and install react-firebase-hooks:
// npm install react-firebase-hooks
// import { auth, db } from '@/lib/firebase';
// import { useAuthState } from 'react-firebase-hooks/auth';
// import { doc, getDoc, setDoc } from 'firebase/firestore';

const days: Day[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const initialMealTypes: MealType[] = ['breakfast', 'lunch', 'dinner'];


const getInitialWeeklyPlans = (): WeeklyPlan[] => {
  return Array.from({ length: 4 }, (_, i) => {
    const weekNum = i + 1;
    const daysData = days.reduce((acc, day) => {
      acc[day] = initialMealTypes.reduce((dayAcc, mealType) => {
        dayAcc[mealType] = { meals: [], products: [] };
        return dayAcc;
      }, {} as DayMeals);
      return acc;
    }, {} as WeeklyPlan['days']);

    return {
      id: `week-${weekNum}`,
      name: `Week ${weekNum}`,
      days: daysData,
    };
  });
};


export default function Home() {
  // const [user, loading] = useAuthState(auth);

  const [weeklyPlans, setWeeklyPlans] = useState<WeeklyPlan[]>(getInitialWeeklyPlans);
  const [activeWeekId, setActiveWeekId] = useState<string>('week-1');
  const [dishes, setDishes] = useState<Meal[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [dishCategories, setDishCategories] = useState<string[]>(initialDishCategories);
  const [productCategories, setProductCategories] = useState<string[]>([...initialProductCategories]);
  
  const [mealModalState, setMealModalState] = useState<{
    isOpen: boolean;
    day: Day | null;
    mealType: MealType | null;
    mealSlot: MealSlot | null;
  }>({ isOpen: false, day: null, mealType: null, mealSlot: null });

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
  const [holidaysModalOpen, setHolidaysModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);

  // Mock user for UI development
  const user = null;
  const loading = false;

  // const loadDataFromFirestore = useCallback(async () => {
  //   if (!user) return;
  //   const docRef = doc(db, 'users', user.uid);
  //   const docSnap = await getDoc(docRef);
  //   if (docSnap.exists()) {
  //     const data = docSnap.data();
  //     const loadedPlans = data.weeklyPlans || getInitialWeeklyPlans();
  //     setWeeklyPlans(loadedPlans);
  //     setActiveWeekId(loadedPlans[0]?.id || 'week-1');
  //     setDishes(data.dishes || []);
  //     setProducts(data.products || []);
  //     setHolidays(data.holidays || []);
  //     setDishCategories(data.dishCategories || initialDishCategories);
  //     setProductCategories(data.productCategories || [...initialProductCategories]);
  //   } else {
  //      // Initialize with default empty plan if no data in firestore
  //     setWeeklyPlans(getInitialWeeklyPlans());
  //     setActiveWeekId('week-1');
  //   }
  // }, [user]);


  // const saveDataToFirestore = useCallback(async () => {
  //   if (!user) return;
  //   const dataToSave = {
  //     weeklyPlans,
  //     dishes,
  //     products,
  //     holidays,
  //     dishCategories,
  //     productCategories,
  //   };
  //   try {
  //     await setDoc(doc(db, 'users', user.uid), dataToSave, { merge: true });
  //   } catch (error) {
  //     console.error("Error saving data to Firestore: ", error);
  //   }
  // }, [user, weeklyPlans, dishes, products, holidays, dishCategories, productCategories]);

  // useEffect(() => {
  //   if (user && !loading) {
  //     loadDataFromFirestore();
  //   } else if (!user && !loading) {
  //     // Reset to default state if user logs out
  //     setWeeklyPlans(getInitialWeeklyPlans());
  //     setActiveWeekId('week-1');
  //     setDishes([]);
  //     setProducts([]);
  //     setHolidays([]);
  //     setDishCategories(initialDishCategories);
  //     setProductCategories([...initialProductCategories]);
  //   }
  // }, [user, loading, loadDataFromFirestore]);
  
  // // This effect will save data to firestore whenever it changes.
  // useEffect(() => {
  //   if (user) {
  //     saveDataToFirestore();
  //   }
  // }, [weeklyPlans, dishes, products, holidays, dishCategories, productCategories, user, saveDataToFirestore]);

  
  const weeklyPlan = useMemo(() => {
    return weeklyPlans.find(p => p.id === activeWeekId);
  }, [weeklyPlans, activeWeekId]);

  const allIngredientsAsProducts: Product[] = useMemo(() => {
    const allMeals = weeklyPlans.flatMap(plan =>
        Object.values(plan.days).flatMap(day => 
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

  const userDefinedProducts = useMemo(() => {
    return allProducts.filter(p => p.category !== 'from-recipe');
  }, [allProducts]);

  const uniqueDishes: Meal[] = useMemo(() => {
    const allMeals = weeklyPlans.flatMap(plan =>
      Object.values(plan.days)
        .flatMap(day => Object.values(day).flatMap(mealSlot => mealSlot.meals))
        .filter((meal): meal is Meal => meal !== null)
    );

    const combinedDishes = [...dishes, ...allMeals];
    return Array.from(new Map(combinedDishes.map(m => [m.id, m])).values());
  }, [weeklyPlans, dishes]);


  const setWeeklyPlan = (plan: WeeklyPlan) => {
    setWeeklyPlans(prevPlans => prevPlans.map(p => p.id === plan.id ? plan : p));
  };

  const handleOpenMealModal = (day: Day, mealType: MealType) => {
    if (!weeklyPlan) return;
    const mealSlot = weeklyPlan.days[day][mealType] || { meals: [], products: [] };
    setMealModalState({ isOpen: true, day, mealType, mealSlot });
  };
  const handleCloseMealModal = () => setMealModalState({ isOpen: false, day: null, mealType: null, mealSlot: null });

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
          for (const mealType of initialMealTypes) {
            const meals = newPlan.days[day][mealType]?.meals;
            const mealIndex = meals?.findIndex(m => m.id === mealId);
            if (mealIndex != null && mealIndex > -1) {
              meals[mealIndex] = newRecipe;
            }
          }
        }
        return newPlan;
      });
      setWeeklyPlans(newWeeklyPlans);
    }
    
    // Also update holidays if the recipe is in any
    setHolidays(prevHolidays => prevHolidays.map(h => {
        const newHoliday = structuredClone(h);
        const mealIndex = newHoliday.menu.meals.findIndex(m => m.id === mealId);
        if (mealIndex > -1) {
            newHoliday.menu.meals[mealIndex] = { ...newRecipe, servings: newHoliday.menu.meals[mealIndex].servings };
        }
        return newHoliday;
    }))

    handleCloseRecipeModal();
    return newRecipe;
  };

  const handleSaveSlotToPlan = (updatedSlot: MealSlot) => {
    if (!mealModalState.day || !mealModalState.mealType || !activeWeekId) return;
    
    const newWeeklyPlans = [...weeklyPlans];
    const planIndex = newWeeklyPlans.findIndex(p => p.id === activeWeekId);
    if (planIndex === -1) return;

    const planToUpdate = structuredClone(newWeeklyPlans[planIndex]);
    planToUpdate.days[mealModalState.day][mealModalState.mealType] = updatedSlot;
    newWeeklyPlans[planIndex] = planToUpdate;
    setWeeklyPlans(newWeeklyPlans);
    
    handleCloseMealModal();
  };

  const handleDeleteMeal = (day: Day, mealType: MealType, mealId: string) => {
    const plan = weeklyPlans.find(p => p.id === activeWeekId);
    if (!plan) return;
    const newPlan = structuredClone(plan);
    const mealSlot = newPlan.days[day][mealType];
    const mealIndex = mealSlot.meals.findIndex(m => m.id === mealId);
    if (mealIndex > -1) {
      mealSlot.meals.splice(mealIndex, 1);
      setWeeklyPlan(newPlan);
    }
  };

  const handleDeleteProductFromPlan = (day: Day, mealType: MealType, productIndex: number) => {
    const plan = weeklyPlans.find(p => p.id === activeWeekId);
    if (!plan) return;

    const newPlan = structuredClone(plan);
    const mealSlot = newPlan.days[day][mealType];
    mealSlot.products.splice(productIndex, 1);
    setWeeklyPlan(newPlan);
  }

  const handleDrop = (source: DragItem, target: { day: Day, mealType: MealType }) => {
    const plan = weeklyPlans.find(p => p.id === activeWeekId);
    if (!plan) return;

    const newPlan = structuredClone(plan);
    const sourceMeal = uniqueDishes.find(d => d.id === source.mealId);
    if (!sourceMeal) return;

    // If source is from plan, remove it
    if (source.day !== 'dish-menu' && source.mealType) {
        const sourceMealSlot = newPlan.days[source.day as Day][source.mealType as MealType];
        const sourceIndex = sourceMealSlot.meals.findIndex(m => m.id === source.mealId);
        if (sourceIndex > -1) {
            sourceMealSlot.meals.splice(sourceIndex, 1);
        }
    }
    
    // Add to target
    const targetMealSlot = newPlan.days[target.day][target.mealType];
    targetMealSlot.meals.push(sourceMeal);
    setWeeklyPlan(newPlan);
  };
  
  const addDishToPlan = (dishName: string) => {
    if (!weeklyPlan) return;
    
    const existingDish = uniqueDishes.find(d => d.name.toLowerCase() === dishName.toLowerCase());
    const mealToAdd = existingDish || { id: generateId(), name: dishName, category: 'Uncategorized' };
    if (!existingDish) {
      setDishes(prev => [...prev, mealToAdd]);
    }
    for (const day of days) {
      for (const mealType of initialMealTypes) {
        if (weeklyPlan.days[day][mealType].meals.length === 0) {
          const newPlan = structuredClone(weeklyPlan);
          newPlan.days[day][mealType].meals.push(mealToAdd);
          setWeeklyPlan(newPlan);
          return;
        }
      }
    }
    const newPlan = structuredClone(weeklyPlan);
    newPlan.days.Monday.breakfast.meals.push(mealToAdd);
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
    if (mealModalState.isOpen && mealModalState.day && mealModalState.mealType && activeWeekId) {
        const planIndex = weeklyPlans.findIndex(p => p.id === activeWeekId);
        if (planIndex === -1) return;

        const newWeeklyPlans = [...weeklyPlans];
        const planToUpdate = structuredClone(newWeeklyPlans[planIndex]);
        const mealSlot = planToUpdate.days[mealModalState.day][mealModalState.mealType];
        
        const existingMealIndex = mealSlot.meals.findIndex(m => m.id === savedRecipe.id);
        if(existingMealIndex === -1) {
            mealSlot.meals.push(savedRecipe);
        } else {
            mealSlot.meals[existingMealIndex] = savedRecipe;
        }


        // Update the meal slot in the state for the still-open meal modal
        const newMealSlot = {
            ...mealModalState.mealSlot,
            meals: mealSlot.meals,
            products: mealSlot.products
        } as MealSlot;
        setMealModalState(prev => ({...prev, mealSlot: newMealSlot}));
        
        newWeeklyPlans[planIndex] = planToUpdate;
        setWeeklyPlans(newWeeklyPlans);
    }
  }

  const handleSaveHoliday = (holiday: Holiday) => {
    setHolidays(prev => {
        const existing = prev.find(h => h.id === holiday.id);
        if (existing) {
            return prev.map(h => h.id === holiday.id ? holiday : h);
        }
        return [...prev, holiday];
    })
  }

  const handleDeleteHoliday = (holidayId: string) => {
    setHolidays(prev => prev.filter(h => h.id !== holidayId));
  }

  const handleCopyHoliday = (holiday: Holiday) => {
    const newHoliday = {
        ...holiday,
        id: generateId(),
        name: `${holiday.name} (Copy)`,
    };
    setHolidays(prev => [...prev, newHoliday]);
  }

  if (!weeklyPlan) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p>Loading your meal plans...</p>
      </div>
    );
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="flex flex-col min-h-screen bg-background">
        <Header onOpenAiSuggest={() => setIsAiSheetOpen(true)} />
        <main className="flex-grow p-4 md:p-6 lg:p-8">
          <Tabs value={activeWeekId} onValueChange={setActiveWeekId} className="w-full">
            <div className="flex justify-between items-center relative mb-4">
                <Button variant="outline" onClick={() => setHolidaysModalOpen(true)}>
                    <PartyPopper />
                    Holidays
                </Button>
                <TabsList className="grid w-full grid-cols-4 md:w-1/2 lg:w-1/3 absolute left-1/2 -translate-x-1/2">
                  {weeklyPlans.map((plan) => (
                    <TabsTrigger key={plan.id} value={plan.id}>
                        {plan.name}
                    </TabsTrigger>
                  ))}
                </TabsList>
                <Button variant="outline" disabled>
                    <Share2 />
                    Share
                </Button>
            </div>
            {weeklyPlans.map(plan => (
              <TabsContent key={plan.id} value={plan.id}>
                <div className="mt-6">
                  <MealPlanner
                    plan={plan}
                    onOpenMealModal={handleOpenMealModal}
                    onDrop={handleDrop}
                    onEditRecipe={handleOpenRecipeModal}
                    onDeleteMeal={handleDeleteMeal}
                    onDeleteProduct={handleDeleteProductFromPlan}
                  />
                </div>
              </TabsContent>
            ))}
          </Tabs>
          <div className="flex justify-center items-center gap-4 mt-8 flex-wrap">
            <Button variant="outline" onClick={() => setDishMenuModalOpen(true)}>
              <Utensils />
              Dish Menu
            </Button>
            <Button variant="outline" onClick={() => setProductListModalOpen(true)}>
              <Apple />
              Products
            </Button>
             <Button variant="outline" onClick={() => setShoppingListModalOpen(true)}>
              <ShoppingCart />
              Shopping List
            </Button>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon">
                        <MoreVertical />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setAccountModalOpen(true)}>
                        <User className="mr-2" />
                        Account
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatisticsModalOpen(true)}>
                        <BarChart2 className="mr-2" />
                        Statistics
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSettingsModalOpen(true)}>
                        <Settings className="mr-2" />
                        Settings
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setAboutModalOpen(true)}>
                        <Info className="mr-2" />
                        About
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </main>
        <MealModal
          isOpen={mealModalState.isOpen}
          onClose={handleCloseMealModal}
          onSave={handleSaveSlotToPlan}
          day={mealModalState.day}
          mealType={mealModalState.mealType}
          mealSlot={mealModalState.mealSlot}
          dishes={uniqueDishes}
          dishCategories={dishCategories}
          products={userDefinedProducts}
          productCategories={productCategories.filter(c => c !== 'from-recipe')}
          onNewRecipe={() => handleOpenRecipeModal(null)}
          onNewProduct={handleSaveProduct}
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
          weeklyPlan={weeklyPlan}
          mealTypes={initialMealTypes}
          holidays={holidays}
          dishes={uniqueDishes}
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
            products={userDefinedProducts}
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
        <HolidaysModal
            isOpen={holidaysModalOpen}
            onClose={() => setHolidaysModalOpen(false)}
            holidays={holidays}
            onSave={handleSaveHoliday}
            onDelete={handleDeleteHoliday}
            onCopy={handleCopyHoliday}
            dishes={uniqueDishes}
            dishCategories={dishCategories}
            products={userDefinedProducts}
            productCategories={productCategories.filter(p => p !== 'from-recipe')}
            onNewRecipe={() => handleOpenRecipeModal(null)}
            onNewProduct={handleSaveProduct}
        />
        <AccountModal 
            isOpen={accountModalOpen}
            onClose={() => setAccountModalOpen(false)}
        />
        <SettingsModal
            isOpen={settingsModalOpen}
            onClose={() => setSettingsModalOpen(false)}
        />
        <AboutModal
            isOpen={aboutModalOpen}
            onClose={() => setAboutModalOpen(false)}
        />
      </div>
    </DndProvider>
  );
}
