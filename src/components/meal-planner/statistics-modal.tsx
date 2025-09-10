
'use client';

import { useMemo, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Meal, WeeklyPlan, Ingredient } from '@/lib/types';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface StatisticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  weeklyPlans: WeeklyPlan[];
  dishes: Meal[];
}

export default function StatisticsModal({ isOpen, onClose, weeklyPlans, dishes }: StatisticsModalProps) {
  const [timeRange, setTimeRange] = useState<'current' | 'all'>('current');

  const plansToAnalyze = timeRange === 'current' ? weeklyPlans.slice(0,1) : weeklyPlans;

  const dishFrequency = useMemo(() => {
    const freq: Record<string, number> = {};
    for (const plan of plansToAnalyze) {
      for (const day of Object.values(plan.days)) {
        for (const mealSlot of Object.values(day)) {
          for (const meal of mealSlot.meals) {
            if (meal) {
              freq[meal.name] = (freq[meal.name] || 0) + 1;
            }
          }
        }
      }
    }
    return Object.entries(freq)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [plansToAnalyze]);

  const ingredientFrequency = useMemo(() => {
    const freq: Record<string, { quantity: number; unit: string; }> = {};
    const allIngredients: Ingredient[] = [];

    for (const plan of plansToAnalyze) {
        for (const day of Object.values(plan.days)) {
            for (const mealSlot of Object.values(day)) {
                for (const meal of mealSlot.meals) {
                    if (meal?.ingredients) {
                        allIngredients.push(...meal.ingredients);
                    }
                }
                for (const product of mealSlot.products) {
                    allIngredients.push({
                        id: product.id,
                        name: product.name,
                        quantity: product.quantity,
                        unit: product.unit,
                    })
                }
            }
        }
    }

    allIngredients.forEach(ing => {
        const key = ing.name.toLowerCase();
        if (freq[key]) {
            // Note: This simplistic aggregation doesn't handle unit conversions
            if (freq[key].unit === ing.unit) {
                freq[key].quantity += Number(ing.quantity);
            }
        } else {
            freq[key] = { quantity: Number(ing.quantity), unit: ing.unit };
        }
    });

    return Object.entries(freq)
        .map(([name, data]) => ({ name, ...data}))
        .sort((a,b) => b.quantity - a.quantity)
        .slice(0,10);
  }, [plansToAnalyze]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Statistics</DialogTitle>
        </DialogHeader>
        <div className="flex-grow overflow-y-auto">
            <Tabs defaultValue="dishes" className="w-full">
                <div className='flex justify-between items-center'>
                    <TabsList>
                        <TabsTrigger value="dishes">Dishes</TabsTrigger>
                        <TabsTrigger value="ingredients">Ingredients</TabsTrigger>
                    </TabsList>
                    <Tabs value={timeRange} onValueChange={(v) => setTimeRange(v as 'current' | 'all')} className="w-auto">
                        <TabsList>
                            <TabsTrigger value="current">Current Week</TabsTrigger>
                            <TabsTrigger value="all">All Weeks</TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>
                <TabsContent value="dishes" className="mt-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Top 10 Most Frequent Dishes</CardTitle>
                        </CardHeader>
                        <CardContent className="h-96">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={dishFrequency} layout="vertical" margin={{ left: 20, right: 20 }}>
                                    <XAxis type="number" />
                                    <YAxis dataKey="name" type="category" width={120} />
                                    <Tooltip cursor={{fill: 'hsl(var(--muted))'}} />
                                    <Legend />
                                    <Bar dataKey="count" fill="hsl(var(--primary))" name="Times Planned" />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="ingredients" className="mt-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Top 10 Most Used Ingredients (by quantity)</CardTitle>
                        </CardHeader>
                        <CardContent className="h-96">
                        <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={ingredientFrequency} layout="vertical" margin={{ left: 20, right: 20 }}>
                                    <XAxis type="number" />
                                    <YAxis dataKey="name" type="category" width={120} />
                                    <Tooltip formatter={(value, name, props) => [`${value} ${props.payload.unit}`, 'Quantity']} />
                                    <Legend />
                                    <Bar dataKey="quantity" fill="hsl(var(--accent))" name="Total Quantity" />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
