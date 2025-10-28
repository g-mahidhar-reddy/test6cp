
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
import { Loader2, ShieldQuestion, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getSkillChallenge } from '@/ai/flows/skill-challenge-actions';
import type { SkillChallenge, Question } from '@/lib/ai-skill-challenge-types';
import type { InternshipDifficulty } from '@/lib/types';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';

interface SkillChallengeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  skill: string;
  difficulty: InternshipDifficulty;
  title?: string;
  onChallengeComplete: (skill: string, passed: boolean) => void;
}

const PASS_THRESHOLD = 0.7; // 70%

export function SkillChallengeDialog({
  open,
  onOpenChange,
  skill,
  difficulty,
  title,
  onChallengeComplete,
}: SkillChallengeDialogProps) {
  const { toast } = useToast();
  const [isGenerating, startTransition] = useTransition();
  const [challenge, setChallenge] = useState<SkillChallenge | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<(string | null)[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (open) {
      // Reset state when dialog opens
      setChallenge(null);
      setCurrentQuestionIndex(0);
      setUserAnswers([]);
      setIsFinished(false);
      setScore(0);
      
      startTransition(async () => {
        try {
          const result = await getSkillChallenge({ skill, difficulty });
          if (!result || result.questions.length === 0) {
            throw new Error("AI failed to generate questions.");
          }
          setChallenge(result);
          setUserAnswers(new Array(result.questions.length).fill(null));
        } catch (error: any) {
          console.error("Failed to get skill challenge:", error);
          toast({
            variant: "destructive",
            title: "Could not load challenge",
            description: `There was a problem generating the skill challenge: ${error.message}`,
          });
          onOpenChange(false);
        }
      });
    }
  }, [open, skill, difficulty, toast, onOpenChange]);

  const handleAnswerSelect = (answer: string) => {
    const newAnswers = [...userAnswers];
    newAnswers[currentQuestionIndex] = answer;
    setUserAnswers(newAnswers);
  };
  
  const handleNext = () => {
    if (!challenge) return;
    if (currentQuestionIndex < challenge.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // Finished the quiz
      let correctAnswers = 0;
      challenge.questions.forEach((q, index) => {
        if(userAnswers[index] === q.correctAnswer) {
          correctAnswers++;
        }
      });
      const finalScore = correctAnswers / challenge.questions.length;
      setScore(finalScore);
      setIsFinished(true);
    }
  }

  const handleClose = () => {
    const passed = score >= PASS_THRESHOLD;
    onChallengeComplete(skill, passed);
    onOpenChange(false);
  }

  const currentQuestion: Question | undefined = challenge?.questions[currentQuestionIndex];
  const progress = challenge ? ((currentQuestionIndex + 1) / challenge.questions.length) * 100 : 0;
  
  const renderContent = () => {
    if (isGenerating || !challenge) {
       return (
        <div className="flex flex-col items-center justify-center h-64">
            <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground font-semibold">Generating your {difficulty} assessment...</p>
            <p className="text-sm text-muted-foreground">This may take a moment.</p>
        </div>
      )
    }

    if(isFinished) {
      const passed = score >= PASS_THRESHOLD;
      return (
         <div className="flex flex-col items-center justify-center h-64 text-center">
           {passed ? <CheckCircle className="h-16 w-16 text-green-500 mb-4" /> : <XCircle className="h-16 w-16 text-destructive mb-4" />}
           <h3 className="text-2xl font-bold">{passed ? "Assessment Passed!" : "Assessment Failed"}</h3>
           <p className="text-lg mt-2">You scored {Math.round(score * 100)}%</p>
           <p className="text-muted-foreground mt-1 max-w-sm mx-auto">
             {passed ? "Congratulations! The results will be reflected on your profile." : `You needed ${PASS_THRESHOLD * 100}% to pass. Don't worry, you can try again later!`}
           </p>
           <DialogFooter className="mt-8 sm:justify-center">
             <Button onClick={handleClose}>Close</Button>
           </DialogFooter>
         </div>
      )
    }

    return (
        <div>
          <Progress value={progress} className="mb-4"/>
          <p className="text-sm text-muted-foreground mb-2">Question {currentQuestionIndex + 1} of {challenge.questions.length}</p>
          <Card>
            <CardContent className="p-6">
              <p className="font-semibold text-lg mb-6">{currentQuestion?.question}</p>
              <RadioGroup onValueChange={handleAnswerSelect} value={userAnswers[currentQuestionIndex] || undefined}>
                {currentQuestion?.options.map((option, index) => (
                  <Label key={index} htmlFor={`option-${index}`} className="flex items-center space-x-3 rounded-md border p-4 hover:bg-accent has-[:checked]:border-primary">
                    <RadioGroupItem value={option} id={`option-${index}`} />
                    <span>{option}</span>
                  </Label>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>
           <DialogFooter className="mt-6">
            <Button onClick={handleNext} disabled={!userAnswers[currentQuestionIndex]}>
              {currentQuestionIndex < challenge.questions.length - 1 ? 'Next Question' : 'Finish & See Score'}
            </Button>
          </DialogFooter>
        </div>
    )
  }

  return (
    <Dialog open={open} onOpenChange={isFinished ? handleClose : onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
             <ShieldQuestion />
             {title || `Skill Assessment: ${skill}`}
          </DialogTitle>
          <DialogDescription>
            Answer at least {Math.round(PASS_THRESHOLD * (challenge?.questions.length || 10))} out of {challenge?.questions.length || 10} questions correctly to pass this assessment.
          </DialogDescription>
        </DialogHeader>
        
        {renderContent()}

      </DialogContent>
    </Dialog>
  );
}
