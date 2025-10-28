
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MoreHorizontal, Trash2, Edit, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/auth-context";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection, query, orderBy, doc, deleteDoc, updateDoc } from "firebase/firestore";
import { useFirestore } from "@/firebase";
import type { Application, ApplicationStatus, InternshipDifficulty } from "@/lib/types";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { FirestorePermissionError } from "@/firebase/errors";
import { errorEmitter } from "@/firebase/error-emitter";
import { SkillChallengeDialog } from "@/components/skill-challenge-dialog";
import { CertificateViewerDialog } from "@/components/certificate-viewer-dialog";

function StudentApplicationsView() {
  const { user } = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const [isChallengeDialogOpen, setIsChallengeDialogOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);

  const [isCertViewerOpen, setIsCertViewerOpen] = useState(false);
  const [certToView, setCertToView] = useState<Application | null>(null);


  const applicationsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    const q = query(
      collection(firestore, `users/${user.id}/applications`),
      orderBy('appliedDate', 'desc')
    );
    // @ts-ignore
    q.__memo = true;
    return q;
  }, [user, firestore]);

  const { data: applications, isLoading } = useCollection<Application>(applicationsQuery);

  const formatDate = (timestamp: any) => {
    if (timestamp && timestamp.toDate) {
      return format(timestamp.toDate(), 'PPP');
    }
    return 'N/A';
  };

  const handleWithdraw = async (applicationId: string) => {
    if (!user || !firestore) return;

    setIsDeleting(applicationId);
    const appDocRef = doc(firestore, `users/${user.id}/applications`, applicationId);

    try {
      await deleteDoc(appDocRef);
      toast({
        title: "Application Withdrawn",
        description: "Your application has been successfully withdrawn.",
      });
    } catch (error) {
       const permissionError = new FirestorePermissionError({
        path: appDocRef.path,
        operation: 'delete',
      });
      errorEmitter.emit('permission-error', permissionError);
    } finally {
      setIsDeleting(null);
    }
  };

  const handleOpenAssessment = (app: Application) => {
    setSelectedApplication(app);
    setIsChallengeDialogOpen(true);
  };

  const onAssessmentComplete = async (app: Application, passed: boolean) => {
    if (!user || !firestore) return;
    setIsChallengeDialogOpen(false);
    
    const newStatus: ApplicationStatus = passed ? 'accepted' : 'rejected';
    const appDocRef = doc(firestore, `users/${user.id}/applications`, app.id);
    
    try {
      await updateDoc(appDocRef, { status: newStatus });
      toast({
        title: passed ? "Assessment Passed!" : "Assessment Failed",
        description: passed ? "Congratulations! Your application is now accepted." : "Don't worry, keep practicing and apply for other internships.",
        variant: passed ? "default" : "destructive",
      });
    } catch (error) {
      const permissionError = new FirestorePermissionError({
        path: appDocRef.path,
        operation: 'update',
        requestResourceData: { status: newStatus },
      });
      errorEmitter.emit('permission-error', permissionError);
    }
    setSelectedApplication(null);
  };

  const handleMarkAsCompleted = async (app: Application) => {
    if (!user || !firestore) return;

    const appDocRef = doc(firestore, `users/${user.id}/applications`, app.id);
    try {
      await updateDoc(appDocRef, { status: 'completed' });
      toast({
        title: "Internship Completed!",
        description: `Congratulations on completing your internship at ${app.internshipDetails?.companyName}.`,
      });
    } catch (error) {
       const permissionError = new FirestorePermissionError({
        path: appDocRef.path,
        operation: 'update',
        requestResourceData: { status: 'completed' },
      });
      errorEmitter.emit('permission-error', permissionError);
    }
  };

  const handleViewCertificate = (app: Application) => {
    setCertToView(app);
    setIsCertViewerOpen(true);
  };
  
  const getStatusBadge = (status: ApplicationStatus) => {
    switch (status) {
      case 'accepted':
      case 'completed':
        return 'default';
      case 'rejected':
        return 'destructive';
      case 'pending':
        return 'secondary';
      default:
        return 'outline';
    }
  }

  const renderActionCell = (app: Application) => {
    return (
        <AlertDialog>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {app.status === 'pending' && (
                        <DropdownMenuItem onSelect={() => handleOpenAssessment(app)}>
                            Take Assessment
                        </DropdownMenuItem>
                    )}
                    {app.status === 'accepted' && (
                        <DropdownMenuItem onSelect={() => handleMarkAsCompleted(app)}>
                            Mark as Completed
                        </DropdownMenuItem>
                    )}
                    {app.status === 'completed' && (
                        <DropdownMenuItem onSelect={() => handleViewCertificate(app)}>
                            <Award className="mr-2 h-4 w-4" />
                            View Certificate
                        </DropdownMenuItem>
                    )}
                     {app.status === 'rejected' && (
                        <DropdownMenuItem disabled>Application Rejected</DropdownMenuItem>
                    )}
                    {(app.status === 'pending' || app.status === 'accepted') && (
                        <>
                            <DropdownMenuSeparator />
                            <AlertDialogTrigger asChild>
                                <DropdownMenuItem className="text-destructive" disabled={isDeleting === app.id}>
                                    {isDeleting === app.id ? 'Withdrawing...' : 'Withdraw Application'}
                                </DropdownMenuItem>
                            </AlertDialogTrigger>
                        </>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>

             <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently withdraw your application for the <strong>{app.internshipDetails?.title}</strong> internship.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleWithdraw(app.id)}>
                    Confirm Withdraw
                  </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
  }
  
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>My Applications</CardTitle>
          <CardDescription>Track the status of all your internship applications.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Internship</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Applied On</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    Loading your applications...
                  </TableCell>
                </TableRow>
              ) : applications && applications.length > 0 ? (
                applications.map((app) => (
                  <TableRow key={app.id}>
                    <TableCell className="font-medium">{app.internshipDetails?.title}</TableCell>
                    <TableCell>{app.internshipDetails?.companyName}</TableCell>
                    <TableCell>{formatDate(app.appliedDate)}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadge(app.status)}>{app.status.replace('-', ' ')}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {renderActionCell(app)}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    You haven't applied to any internships yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      {selectedApplication && (
        <SkillChallengeDialog
          open={isChallengeDialogOpen}
          onOpenChange={setIsChallengeDialogOpen}
          skill={selectedApplication.internshipDetails?.requiredSkills?.[0] || 'General Aptitude'}
          difficulty={selectedApplication.internshipDetails?.difficulty || 'Easy'}
          title={`Assessment for ${selectedApplication.internshipDetails?.title}`}
          onChallengeComplete={(passed) => onAssessmentComplete(selectedApplication, passed)}
        />
      )}
      {certToView && user &&(
        <CertificateViewerDialog
          open={isCertViewerOpen}
          onOpenChange={setIsCertViewerOpen}
          application={certToView}
          user={user}
        />
      )}
    </>
  );
}

function IndustryApplicantsView() {
    const { user } = useAuth();
    const firestore = useFirestore();
    // This query would need to be more complex in a real app,
    // likely querying an 'applications' root collection where internship postedBy matches user id.
    // For this example, we'll imagine a simplified query fetching all applications to the industry user's internships.
    const applicationsQuery = useMemo(() => {
        if (!user || !firestore) return null;
        // This is a simplified query. A real implementation would be more complex.
        const q = query(collection(firestore, `applications`));
        // @ts-ignore
        q.__memo = true;
        return q;
    }, [user, firestore]);
    
    const { data: applications, isLoading } = useCollection<Application>(applicationsQuery);

    const formatDate = (timestamp: any) => {
        if (timestamp && timestamp.toDate) {
            return format(timestamp.toDate(), 'PPP');
        }
        return 'N/A';
    };


  return (
    <Card>
      <CardHeader>
        <CardTitle>Applicants</CardTitle>
        <CardDescription>Manage applications for your posted internships.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="hidden w-[100px] sm:table-cell">
                <span className="sr-only">Avatar</span>
              </TableHead>
              <TableHead>Student</TableHead>
              <TableHead>Internship</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Applied On</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
             {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  Loading applicants...
                </TableCell>
              </TableRow>
            ) : applications && applications.length > 0 ? (
            applications.map((app) => (
              <TableRow key={app.id}>
                <TableCell className="hidden sm:table-cell">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={app.studentDetails?.avatarUrl} alt="Avatar" />
                    <AvatarFallback>{app.studentDetails?.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </TableCell>
                <TableCell className="font-medium">{app.studentDetails?.name}</TableCell>
                <TableCell>{app.internshipDetails?.title}</TableCell>
                <TableCell>
                  <Badge variant={app.status === 'accepted' ? 'default' : app.status === 'rejected' ? 'destructive' : 'secondary'}>{app.status}</Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell">{formatDate(app.appliedDate)}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem>View Profile</DropdownMenuItem>
                      <DropdownMenuItem>Shortlist</DropdownMenuItem>
                      <DropdownMenuItem>Reject</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))
            ) : (
                <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                        No applicants yet.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}


export default function ApplicationsPage() {
  const { user } = useAuth();
  
  if (user?.role === "industry") {
    return <IndustryApplicantsView />;
  }
  return <StudentApplicationsView />;
}

    