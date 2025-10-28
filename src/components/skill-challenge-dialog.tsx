
'use client';

import React, { useState, useEffect, useTransition } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Loader2, ShieldQuestion } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getSkillChallenge } from '@/ai/flows/skill-challenge-actions';
import type { SkillChallenge } from '@/lib/ai-skill-challenge-types';

interface SkillChallengeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  skill: string;
  onChallengeComplete: (skill: string, passed: boolean) => void;
}

export function SkillChallengeDialog({
  open,
  onOpenChange,
  skill,
  onChallengeComplete,
}: SkillChallengeDialogProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [challenge, setChallenge] = useState<SkillChallenge | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      // Reset state when dialog opens
      setChallenge(null);
      setSelectedAnswer(null);
      
      startTransition(async () => {
        try {
          const result = await getSkillChallenge({ skill });
          setChallenge(result);
        } catch (error) {
          console.error("Failed to get skill challenge:", error);
          toast({
            variant: "destructive",
            title: "Could not load challenge",
            description: "There was a problem generating the skill challenge. Please try again.",
          });
          onOpenChange(false);
        }
      });
    }
  }, [open, skill, toast, onOpenChange]);

  const handleSubmit = () => {
    setIsSubmitting(true);
    // In a real app, you might have an AI call here to grade the answer.
    // For this simulation, we'll just check if the selected answer is the correct one.
    const passed = selectedAnswer === challenge?.correctAnswer;
    
    // Simulate network delay
    setTimeout(() => {
      onChallengeComplete(skill, passed);
      setIsSubmitting(false);
    }, 1000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
             <ShieldQuestion />
             Skill Challenge: {skill}
          </DialogTitle>
          <DialogDescription>
            To add this skill to your profile, please answer the following question correctly.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
          {isPending || !challenge ? (
            <div className="flex flex-col items-center justify-center h-40">
              <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
              <p className="text-muted-foreground">Generating challenge...</p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="font-semibold">{challenge.question}</p>
              <RadioGroup onValueChange={setSelectedAnswer} value={selectedAnswer || undefined}>
                {challenge.options.map((option, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <RadioGroupItem value={option} id={`option-${index}`} />
                    <Label htmlFor={`option-${index}`}>{option}</Label>
                  </div>
                ))}
              </RadioGroup>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!selectedAnswer || isPending || isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : 'Submit Answer'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
