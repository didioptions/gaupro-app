'use client';

import React, { useState, useEffect } from 'react';
import { serviceQuestionSets, allServices } from '@/lib/service-questions';
import { Card, CardContent } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { RequestQuoteDialog } from './request-quote-dialog';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import { Textarea } from './ui/textarea';

interface InlineQuoteFormProps {
  service: string;
  location: string;
  locationSlug?: string;
}

export default function InlineQuoteForm({ service, location, locationSlug }: InlineQuoteFormProps) {
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [textareaValue, setTextareaValue] = useState('');

  const questionSet =
    serviceQuestionSets.find((qs) => qs.service === service) ||
    serviceQuestionSets.find((qs) => qs.service === 'default');

  const firstQuestion = questionSet?.questions?.[0];
  const serviceInfo = allServices.find(s => s.value === service);
  const serviceLabel = serviceInfo?.label || service;
  const pluralServiceLabel = serviceLabel.endsWith('s') ? serviceLabel : `${serviceLabel}s`;

  if (!firstQuestion) {
    return (
        <RequestQuoteDialog service={service}>
            <Button size="lg" variant="destructive" className="mt-8 text-lg px-10 h-14">
                Get Free Quotes
            </Button>
        </RequestQuoteDialog>
    );
  }
  
  const handleCheckboxChange = (checked: boolean | string, value: string) => {
    if (checked) {
      setSelectedOptions((prev) => [...prev, value]);
    } else {
      setSelectedOptions((prev) => prev.filter((option) => option !== value));
    }
  };

  const handleTextareaChange = (value: string) => {
    setTextareaValue(value);
  };

  const isButtonDisabled = firstQuestion.type === 'textarea' 
    ? textareaValue.trim() === '' 
    : selectedOptions.length === 0;

  // Pre-fill location data to ensure it persists in the dialog
  const initialData = {
    [firstQuestion.id]: firstQuestion.type === 'textarea'
      ? textareaValue
      : (firstQuestion.type === 'radio' ? selectedOptions[0] : selectedOptions),
    suburb: location,
    locationSlug: locationSlug || ''
  };

  return (
    <Card className="bg-white/90 backdrop-blur-sm text-card-foreground p-4">
      <CardContent className="p-0">
        <div className="flex justify-between items-start">
            <h2 className="text-xl mb-1">Get quotes for {pluralServiceLabel.toLowerCase()} in {location}</h2>
            <Badge variant="secondary" className="bg-teal-100 text-teal-800 border-teal-200 whitespace-nowrap">308 near you</Badge>
        </div>
        <p className="text-muted-foreground mb-2 text-sm">Answer a few questions and we’ll connect you with the best pros for {serviceLabel.toLowerCase()} near you.</p>
        
        <h3 className="font-semibold mb-2 text-base">{firstQuestion.text}</h3>
        {firstQuestion.type === 'radio' && firstQuestion.options ? (
          <RadioGroup value={selectedOptions[0]} onValueChange={(value) => setSelectedOptions([value])} className="space-y-2 mb-4">
            {firstQuestion.options.map((option) => (
              <div
                key={option.value}
                className="flex items-center p-2 border rounded-md bg-white has-[:checked]:bg-blue-50 has-[:checked]:border-primary"
              >
                <RadioGroupItem value={option.value} id={`inline-${option.value}`} />
                <Label
                  htmlFor={`inline-${option.value}`}
                  className="pl-2 font-normal cursor-pointer text-sm"
                >
                  {option.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        ) : firstQuestion.type === 'checkbox' && firstQuestion.options ? (
            <div className="space-y-2 mb-4">
                {firstQuestion.options.map((option) => (
                  <div
                    key={option.value}
                    className="flex items-center p-2 border rounded-md bg-white has-[:checked]:bg-blue-50 has-[:checked]:border-primary"
                  >
                     <Checkbox 
                        id={`inline-${option.value}`} 
                        checked={selectedOptions.includes(option.value)}
                        onCheckedChange={(checked) => handleCheckboxChange(checked, option.value)}
                    />
                    <Label
                      htmlFor={`inline-${option.value}`}
                      className="pl-2 font-normal cursor-pointer text-sm"
                    >
                      {option.label}
                    </Label>
                  </div>
                ))}
            </div>
        ) : firstQuestion.type === 'textarea' ? (
          <Textarea
            id={`inline-${firstQuestion.id}`}
            placeholder={firstQuestion.placeholder}
            rows={8}
            onChange={(e) => handleTextareaChange(e.target.value)}
            value={textareaValue}
            className="mb-4"
          />
        ) : (
          <p className="text-muted-foreground mb-4">Tell us about your project to get started.</p>
        )}
        
        <RequestQuoteDialog
            service={service}
            initialStep={1}
            initialData={initialData}
        >
            <Button 
                type="button" 
                size="lg" 
                className="w-full h-11 text-base bg-red-600 hover:bg-red-700" 
                disabled={isButtonDisabled}
            >
                Get Free Quotes
            </Button>
        </RequestQuoteDialog>

        <p className="text-xs text-muted-foreground mt-1 text-center">Receive up to 3 competitive quotes from matching local pros.</p>
      </CardContent>
    </Card>
  );
}
