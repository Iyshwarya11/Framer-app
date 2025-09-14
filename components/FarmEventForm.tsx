'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Save, X } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { farmEventsStorage, generateId, FarmEvent } from '@/lib/storage';

const eventFormSchema = z.object({
  type: z.enum(['sowing', 'irrigation', 'pestSighting', 'harvest', 'fertilization', 'pruning', 'other']),
  date: z.date(),
  description: z.string().min(1, 'Description is required'),
  location: z.string().optional(),
});

type EventFormData = z.infer<typeof eventFormSchema>;

interface FarmEventFormProps {
  onSave: () => void;
  onCancel: () => void;
  event?: FarmEvent;
}

export function FarmEventForm({ onSave, onCancel, event }: FarmEventFormProps) {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EventFormData>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      type: event?.type || 'sowing',
      date: event ? new Date(event.date) : new Date(),
      description: event?.description || '',
      location: event?.location || '',
    },
  });

  const selectedDate = watch('date');
  const selectedType = watch('type');

  const onSubmit = async (data: EventFormData) => {
    setIsSubmitting(true);
    try {
      const farmEvent: FarmEvent = {
        id: event?.id || generateId(),
        type: data.type,
        date: data.date.toISOString(),
        description: data.description,
        location: data.location,
        createdAt: event?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        synced: false,
      };

      await farmEventsStorage.save(farmEvent);
      onSave();
    } catch (error) {
      console.error('Error saving farm event:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const eventTypes = [
    { value: 'sowing', label: t('events.types.sowing') },
    { value: 'irrigation', label: t('events.types.irrigation') },
    { value: 'pestSighting', label: t('events.types.pestSighting') },
    { value: 'harvest', label: t('events.types.harvest') },
    { value: 'fertilization', label: t('events.types.fertilization') },
    { value: 'pruning', label: t('events.types.pruning') },
    { value: 'other', label: t('events.types.other') },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Event Type */}
      <div className="space-y-2">
        <Label htmlFor="type">{t('events.eventType')}</Label>
        <Select value={selectedType} onValueChange={(value) => setValue('type', value as any)}>
          <SelectTrigger>
            <SelectValue placeholder={t('events.eventType')} />
          </SelectTrigger>
          <SelectContent>
            {eventTypes.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.type && (
          <p className="text-sm text-red-600 dark:text-red-400">{errors.type.message}</p>
        )}
      </div>

      {/* Date */}
      <div className="space-y-2">
        <Label>{t('events.date')}</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                'w-full justify-start text-left font-normal',
                !selectedDate && 'text-muted-foreground'
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {selectedDate ? format(selectedDate, 'PPP') : <span>Pick a date</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => date && setValue('date', date)}
              initialFocus
            />
          </PopoverContent>
        </Popover>
        {errors.date && (
          <p className="text-sm text-red-600 dark:text-red-400">{errors.date.message}</p>
        )}
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">{t('events.description')}</Label>
        <Textarea
          id="description"
          placeholder={t('events.description')}
          {...register('description')}
          className="min-h-[100px]"
        />
        {errors.description && (
          <p className="text-sm text-red-600 dark:text-red-400">{errors.description.message}</p>
        )}
      </div>

      {/* Location */}
      <div className="space-y-2">
        <Label htmlFor="location">{t('events.location')}</Label>
        <Input
          id="location"
          placeholder={t('events.location')}
          {...register('location')}
        />
        {errors.location && (
          <p className="text-sm text-red-600 dark:text-red-400">{errors.location.message}</p>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end space-x-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          <X className="w-4 h-4 mr-2" />
          {t('common.cancel')}
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          <Save className="w-4 h-4 mr-2" />
          {isSubmitting ? t('common.loading') : t('events.save')}
        </Button>
      </div>
    </form>
  );
}
