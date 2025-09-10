

'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Meal, Ingredient, Product } from '@/lib/types';
import { Trash2, PlusCircle, Upload, Share2, Printer } from 'lucide-react';
import { useEffect, useMemo, useState, useRef } from 'react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { cn, generateId } from '@/lib/utils';
import { Check, ChevronsUpDown } from 'lucide-react';
import { measurementUnits } from '@/lib/types';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';


const conversionFactors: Record<string, Record<string, number>> = {
    'g': { 'kg': 0.001 },
    'kg': { 'g': 1000 },
    'ml': { 'l': 0.001 },
    'l': { 'ml': 1000 },
  };

interface RecipeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (recipe: Omit<Meal, 'id'>, mealId?: string) => Meal;
  meal: Meal | null;
  products: Product[];
  onAddNewProduct: (product: Product) => Product;
  dishCategories: string[];
}

export default function RecipeModal({
  isOpen,
  onClose,
  onSave,
  meal,
  products,
  onAddNewProduct,
  dishCategories
}: RecipeModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>('Uncategorized');
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [description, setDescription] = useState('');
  const [servings, setServings] = useState<number | undefined>();
  const [ingredients, setIngredients] = useState<Partial<Ingredient>[]>([]);
  const [instructions, setInstructions] = useState<string[]>(['']);
  const [link, setLink] = useState('');

  const [openProducts, setOpenProducts] = useState<Record<number, boolean>>({});
  const [productSearch, setProductSearch] = useState<Record<number, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      setName(meal?.name || '');
      setCategory(meal?.category || 'Uncategorized');
      setPhotoUrl(meal?.photoUrl);
      setDescription(meal?.description || '');
      setServings(meal?.servings);
      const initialIngredients = meal?.ingredients?.map(ing => ({...ing})) || [{ id: generateId(), name: '', quantity: '', unit: 'g' }];
      setIngredients(initialIngredients);
      const initialSearch = initialIngredients.reduce((acc, ing, index) => {
        acc[index] = ing.name || '';
        return acc;
      }, {} as Record<number, string>);
      setProductSearch(initialSearch);
      setInstructions(meal?.instructions?.length ? meal.instructions : ['']);
      setLink(meal?.link || '');
    }
  }, [isOpen, meal]);

  const handlePhotoUpload = () => {
    // For now, we'll just use a random placeholder image.
    // A real implementation would involve file upload logic.
    const randomId = Math.floor(Math.random() * 1000);
    setPhotoUrl(`https://picsum.photos/seed/${randomId}/600/400`);
  }

  const handleIngredientChange = (index: number, field: keyof Ingredient, value: string | number) => {
    const newIngredients = [...ingredients];
    const currentIngredient = { ...newIngredients[index] };
  
    if (field === 'quantity') {
      const newQuantity = value === '' ? '' : Math.max(0, Number(value));
      currentIngredient[field] = newQuantity;
    } else if (field === 'unit') {
        const oldUnit = currentIngredient.unit;
        const newUnit = value as string;
        const quantity = currentIngredient.quantity;

        if (oldUnit && newUnit && quantity && oldUnit !== newUnit && oldUnit !== 'pcs' && newUnit !== 'pcs') {
            const factor = conversionFactors[oldUnit]?.[newUnit];
            if (factor) {
                currentIngredient.quantity = Number((Number(quantity) * factor).toPrecision(3));
            }
        }
        currentIngredient[field] = newUnit;
    } else {
      currentIngredient[field] = value as string;
    }
  
    newIngredients[index] = currentIngredient;
    setIngredients(newIngredients);
  };

  const handleProductSelect = (index: number, productName: string) => {
    const product = products.find(p => p.name.toLowerCase() === productName.toLowerCase());
    const newIngredients = [...ingredients];
    newIngredients[index] = {
      ...newIngredients[index],
      id: newIngredients[index].id || generateId(),
      name: product?.name || productName,
      unit: product?.unit || newIngredients[index].unit || 'g',
    };
    setIngredients(newIngredients);
    setOpenProducts(prev => ({...prev, [index]: false}));
    setProductSearch(prev => ({...prev, [index]: product?.name || productName}));
  };

  const handleAddNewProductToRecipe = (index: number, productName: string) => {
    if (!productName.trim()) return;

    const existingProduct = products.find(p => p.name.toLowerCase() === productName.trim().toLowerCase());
    if (existingProduct) {
        handleProductSelect(index, existingProduct.name);
        return;
    }

    const newProduct: Product = {
        id: generateId(),
        name: productName.trim(),
        category: 'Other',
        unit: 'pcs'
    };
    const addedProduct = onAddNewProduct(newProduct);
    handleProductSelect(index, addedProduct.name);
  }
  

  const addIngredient = () => {
    setIngredients([...ingredients, { id: generateId(), name: '', quantity: '', unit: 'g' }]);
  };

  const removeIngredient = (index: number) => {
    const newIngredients = ingredients.filter((_, i) => i !== index);
    setIngredients(newIngredients);
  };

  const handleInstructionChange = (index: number, value: string) => {
    const newInstructions = [...instructions];
    newInstructions[index] = value;
    setInstructions(newInstructions);
  };

  const addInstruction = () => {
    setInstructions([...instructions, '']);
  };

  const removeInstruction = (index: number) => {
    const newInstructions = instructions.filter((_, i) => i !== index);
    setInstructions(newInstructions);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      const finalIngredients = ingredients.filter(
        ing => ing.name && ing.name.trim() !== '' && ing.quantity !== ''
      ).map(ing => ({...ing, id: ing.id || generateId(), quantity: Number(ing.quantity)} as Ingredient));

      const finalInstructions = instructions.map(s => s.trim()).filter(Boolean);

      onSave({ 
        name,
        category,
        photoUrl,
        description,
        servings,
        ingredients: finalIngredients,
        instructions: finalInstructions,
        link,
       }, meal?.id);
    }
  };

  const getRecipeAsText = () => {
    let text = `${name}\n\n`;
    if (description) {
      text += `${description}\n\n`;
    }
    if (servings) {
      text += `Servings: ${servings}\n\n`;
    }
    if (ingredients.length > 0) {
      text += 'Ingredients:\n';
      ingredients.forEach(ing => {
        if(ing.name && ing.quantity && ing.unit) {
          text += `- ${ing.name} (${ing.quantity} ${ing.unit})\n`;
        }
      });
      text += '\n';
    }
    if (instructions.length > 0) {
      text += 'Instructions:\n';
      instructions.forEach((step, i) => {
        if(step) {
          text += `${i + 1}. ${step}\n`;
        }
      });
      text += '\n';
    }
    if (link) {
      text += `Link: ${link}\n`;
    }
    return text;
  }

  const handleShare = async () => {
    const recipeText = getRecipeAsText();
    if (navigator.share) {
      try {
        await navigator.share({
          title: name,
          text: recipeText,
        });
      } catch (error) {
        console.error('Error sharing:', error);
        toast({
            variant: 'destructive',
            title: 'Share failed',
            description: 'Could not share the recipe.'
        });
      }
    } else {
        // Fallback for browsers that do not support the Web Share API
        navigator.clipboard.writeText(recipeText);
        toast({
            title: 'Copied to clipboard',
            description: 'Recipe copied to clipboard as sharing is not supported on this browser.'
        });
    }
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
        const recipeHtml = `
            <html>
                <head>
                    <title>Print Recipe: ${name}</title>
                    <style>
                        body { font-family: sans-serif; line-height: 1.5; }
                        h1 { font-size: 24px; }
                        h2 { font-size: 20px; border-bottom: 1px solid #ccc; padding-bottom: 5px; margin-top: 20px;}
                        p, li { font-size: 16px; }
                        ul, ol { padding-left: 20px; }
                        img { max-width: 100%; height: auto; border-radius: 8px; margin-bottom: 1rem; }
                    </style>
                </head>
                <body>
                    <h1>${name}</h1>
                    ${photoUrl ? `<img src="${photoUrl}" alt="${name}" />` : ''}
                    ${description ? `<p>${description.replace(/\n/g, '<br>')}</p>` : ''}
                    ${servings ? `<p><strong>Servings:</strong> ${servings}</p>` : ''}
                    
                    ${ingredients.length > 0 ? `
                        <h2>Ingredients</h2>
                        <ul>
                            ${ingredients.filter(ing => ing.name && ing.quantity).map(ing => `<li>${ing.name} (${ing.quantity} ${ing.unit})</li>`).join('')}
                        </ul>
                    ` : ''}

                    ${instructions.length > 0 && instructions.some(step => step.trim() !== '') ? `
                        <h2>Instructions</h2>
                        <ol>
                            ${instructions.filter(step => step.trim() !== '').map(step => `<li>${step}</li>`).join('')}
                        </ol>
                    ` : ''}

                    ${link ? `<p><strong>Link:</strong> <a href="${link}" target="_blank">${link}</a></p>` : ''}
                </body>
            </html>
        `;
        printWindow.document.write(recipeHtml);
        printWindow.document.close();
        printWindow.print();
    }
  }


  const uniqueDishCategories = useMemo(() => Array.from(new Set([...dishCategories, 'Uncategorized'])).sort(), [dishCategories]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[625px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{meal ? 'Edit Recipe' : 'Add New Recipe'}</DialogTitle>
            <DialogDescription>
              {meal
                ? 'Edit the details of your recipe.'
                : 'Add a new recipe to your dish menu.'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-4 max-h-[70vh] overflow-y-auto pr-4">
            
            <div className="space-y-2">
                <Label>Photo</Label>
                <div className="flex items-center gap-4">
                    <div className="w-32 h-24 rounded-md bg-muted flex items-center justify-center overflow-hidden">
                        {photoUrl ? (
                            <Image src={photoUrl} alt={name} width={128} height={96} className="object-cover" />
                        ) : (
                            <span className="text-xs text-muted-foreground">No photo</span>
                        )}
                    </div>
                    <Button type="button" variant="outline" onClick={handlePhotoUpload}>
                        <Upload className="mr-2 h-4 w-4" />
                        Upload Photo
                    </Button>
                </div>
                <p className="text-xs text-muted-foreground">Click upload for a random placeholder image.</p>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="recipe-name" className="text-right">
                Name
              </Label>
              <Input
                id="recipe-name"
                value={name}
                onChange={e => setName(e.target.value)}
                className="col-span-3"
                placeholder="e.g., Spaghetti Carbonara"
                required
              />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="recipe-category" className="text-right">
                Category
              </Label>
              <select
                id="recipe-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="col-span-3 w-full border border-input rounded-md px-2 py-2 text-sm bg-background"
                >
                {uniqueDishCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            
            <div className="grid grid-cols-4 items-start gap-4">
                <Label htmlFor="description" className="text-right pt-2">Description</Label>
                <Textarea id="description" value={description} onChange={e => setDescription(e.target.value)} className="col-span-3" placeholder="A short description of the dish..."/>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="recipe-servings" className="text-right">
                Servings
              </Label>
              <Input
                id="recipe-servings"
                type="number"
                value={servings || ''}
                onChange={e => setServings(e.target.value ? parseFloat(e.target.value) : undefined)}
                className="col-span-3"
                placeholder="e.g., 4"
                min="0.1"
                step="0.1"
              />
            </div>

            <div className="grid grid-cols-4 items-start gap-4">
              <Label className="text-right pt-2">Ingredients</Label>
              <div className="col-span-3 space-y-2">
                {ingredients.map((ing, index) => (
                  <div key={index} className="flex items-center gap-2">
                     <Popover open={openProducts[index]} onOpenChange={(isOpen) => setOpenProducts(prev => ({...prev, [index]: isOpen}))}>
                        <PopoverTrigger asChild>
                            <Button
                            variant="outline"
                            role="combobox"
                            className="w-[180px] justify-between"
                            >
                            {ing.name || "Select product..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[200px] p-0">
                            <Command 
                                filter={(value, search) => {
                                    if (products.find(p => p.name.toLowerCase() === value)?.name.toLowerCase().includes(search.toLowerCase())) return 1
                                    return 0
                                }}
                            >
                            <CommandInput 
                                placeholder="Search or add product..." 
                                value={productSearch[index]}
                                onValueChange={(value) => setProductSearch(prev => ({...prev, [index]: value}))}
                                onKeyDown={(e) => {
                                    if(e.key === 'Enter') {
                                        e.preventDefault();
                                        handleAddNewProductToRecipe(index, productSearch[index] || '')
                                    }
                                }}
                            />
                            <CommandList>
                                <CommandEmpty>
                                    <Button
                                        className='w-full'
                                        variant='ghost'
                                        onClick={() => handleAddNewProductToRecipe(index, productSearch[index] || '')}
                                    >
                                        Add "{productSearch[index]}"
                                    </Button>
                                </CommandEmpty>
                                <CommandGroup>
                                {products.map((product) => (
                                    <CommandItem
                                        key={product.id}
                                        value={product.name}
                                        onSelect={(currentValue) => {
                                            handleProductSelect(index, currentValue);
                                        }}
                                    >
                                    <Check
                                        className={cn(
                                        "mr-2 h-4 w-4",
                                        ing.name?.toLowerCase() === product.name.toLowerCase() ? "opacity-100" : "opacity-0"
                                        )}
                                    />
                                    {product.name}
                                    </CommandItem>
                                ))}
                                </CommandGroup>
                            </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>

                    <Input
                      type="number"
                      min="0"
                      placeholder="Qty"
                      value={ing.quantity}
                      onChange={(e) => handleIngredientChange(index, 'quantity', e.target.value)}
                      className="w-20"
                    />
                    <select
                      value={ing.unit}
                      onChange={(e) => handleIngredientChange(index, 'unit', e.target.value)}
                      className="w-24 border border-input rounded-md px-2 py-2 text-sm bg-background"
                    >
                      {measurementUnits.map(unit => <option key={unit} value={unit}>{unit}</option>)}
                    </select>
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeIngredient(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                 <Button type="button" variant="outline" size="sm" onClick={addIngredient}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Ingredient
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-4 items-start gap-4">
                <Label className="text-right pt-2">Instructions</Label>
                <div className="col-span-3 space-y-2">
                    {instructions.map((step, index) => (
                        <div key={index} className="flex items-center gap-2">
                            <Label className="w-10 text-muted-foreground">{index + 1}.</Label>
                            <Textarea
                                placeholder={`Step ${index + 1}`}
                                value={step}
                                onChange={(e) => handleInstructionChange(index, e.target.value)}
                                rows={1}
                            />
                            <Button type="button" variant="ghost" size="icon" onClick={() => removeInstruction(index)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    ))}
                    <Button type="button" variant="outline" size="sm" onClick={addInstruction}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add Step
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="link" className="text-right">Link</Label>
                <Input id="link" value={link} onChange={e => setLink(e.target.value)} className="col-span-3" placeholder="https://example.com/recipe"/>
            </div>

          </div>
          <DialogFooter className="pt-4 justify-between">
            <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={handleShare}>
                    <Share2 className="mr-2 h-4 w-4" /> Share
                </Button>
                <Button type="button" variant="outline" onClick={handlePrint}>
                    <Printer className="mr-2 h-4 w-4" /> Print
                </Button>
            </div>
            <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={onClose}>
                Cancel
                </Button>
                <Button type="submit">Save Recipe</Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
