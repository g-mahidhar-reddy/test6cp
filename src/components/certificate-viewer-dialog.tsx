
'use client';

import React, { useState, useTransition, useMemo, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loader2, Download, FileText, Award } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { generateCertificateAction } from '@/ai/flows/generate-certificate-flow';
import type { GenerateCertificateInput } from '@/lib/certificate-types';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import type { Application, User } from '@/lib/types';
import { format } from 'date-fns';

interface CertificateViewerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  application: Application;
  user: User;
}

// A simple Markdown renderer component
const MarkdownPreview = ({ content, forwardedRef }: { content: string, forwardedRef: React.Ref<HTMLDivElement> }) => {
  const renderMarkdown = (text: string) => {
    let html = text
      .replace(/^# (.*$)/gim, '<h1 class="text-4xl font-bold mb-2 text-center text-gray-800">$1</h1>')
      .replace(/^## (.*$)/gim, '<h2 class="text-2xl font-semibold mb-6 text-center text-gray-600">$1</h2>')
      .replace(/^### (.*$)/gim, '<h3 class="text-xl font-medium mt-4 text-center">$1</h3>')
      .replace(/<p>---<\/p>/g, '<hr class="my-6 border-gray-300"/>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/!\[(.*?)\]\((.*?)\)/g, '<img alt="$1" src="$2" class="mx-auto my-4 h-20 w-20" />')
      .split('\n')
      .map(line => line.trim() === '' ? '' : `<p class="text-center text-lg text-gray-700 leading-relaxed">${line}</p>`)
      .join('')
      .replace(/<p><h1/g, '<h1')
      .replace(/<\/h1><\/p>/g, '</h1>')
      .replace(/<p><h2/g, '<h2')
      .replace(/<\/h2><\/p>/g, '</h2>')
      .replace(/<p><h3/g, '<h3')
      .replace(/<\/h3><\/p>/g, '</h3>')
      .replace(/<p><hr/g, '<hr')
      .replace(/<\/hr><\/p>/g, '</h3>')
      .replace(/<p><img/g, '<img')
      .replace(/<\/img><\/p>/g, '</img>');
      
    return { __html: html };
  };

  return (
    <div 
      className="prose prose-sm max-w-none p-8 bg-white text-black font-serif border-8 border-blue-800 rounded-lg shadow-2xl" 
      style={{ 
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-48 0c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7z' fill='%23e0f7fa' fill-opacity='0.2' fill-rule='evenodd'/%3E%3C/svg%3E")`
      }}
      ref={forwardedRef} 
      dangerouslySetInnerHTML={renderMarkdown(content)} 
    />
  );
};


export function CertificateViewerDialog({
  open,
  onOpenChange,
  application,
  user
}: CertificateViewerDialogProps) {
  const { toast } = useToast();
  const [isGenerating, startTransition] = useTransition();
  const [certificateMarkdown, setCertificateMarkdown] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && application && user) {
      startTransition(async () => {
        try {
          const input: GenerateCertificateInput = {
            studentName: user.name,
            internshipTitle: application.internshipDetails?.title || 'an internship',
            companyName: application.internshipDetails?.companyName || 'a company',
            completionDate: format(new Date(), 'MMMM d, yyyy'),
            companyLogoUrl: application.internshipDetails?.companyLogoUrl
          };
          const result = await generateCertificateAction(input);
          setCertificateMarkdown(result.certificateMarkdown);
        } catch (error) {
          console.error("Failed to generate certificate:", error);
          toast({
            variant: "destructive",
            title: "Could not generate certificate",
            description: "There was a problem generating the certificate. Please try again.",
          });
          onOpenChange(false);
        }
      });
    }
  }, [open, application, user, toast, onOpenChange]);

  const handleDownloadPdf = async () => {
    if (!previewRef.current) return;
    setIsDownloading(true);
    toast({ title: "Generating PDF...", description: "Please wait while we create your PDF." });
    
    try {
        const canvas = await html2canvas(previewRef.current, { scale: 3 }); // Higher scale for better resolution
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('l', 'mm', 'a4'); // Landscape A4
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
        const imgX = (pdfWidth - imgWidth * ratio) / 2;
        const imgY = (pdfHeight - imgHeight * ratio) / 2;
        
        pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
        pdf.save('Certificate-of-Completion.pdf');
    } catch (error) {
        console.error("Failed to generate PDF:", error);
        toast({ variant: 'destructive', title: "PDF Generation Failed", description: "Something went wrong. Please try again."});
    } finally {
        setIsDownloading(false);
    }
  };

  const renderContent = () => {
    if (isGenerating || !certificateMarkdown) {
      return (
        <div className="flex flex-col items-center justify-center h-64">
            <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground font-semibold">Generating your Certificate of Completion...</p>
        </div>
      );
    }

    return (
      <div>
        <div className="bg-muted p-4 rounded-lg">
           <MarkdownPreview content={certificateMarkdown} forwardedRef={previewRef} />
        </div>
        <DialogFooter className="mt-6">
            <Button variant="secondary" onClick={() => onOpenChange(false)}>Close</Button>
            <Button onClick={handleDownloadPdf} disabled={isDownloading}>
                {isDownloading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/>Downloading...</> : <><Download className="mr-2 h-4 w-4" /> Download as PDF</>}
            </Button>
        </DialogFooter>
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Award />
            Certificate of Completion
          </DialogTitle>
          <DialogDescription>
            Congratulations on completing your internship! Here is your certificate.
          </DialogDescription>
        </DialogHeader>
        
        {renderContent()}

      </DialogContent>
    </Dialog>
  );
}
