// services.ts
import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';

export interface Nomination {
  NominationID: number | string;
  FirstName?: string | null;
  LastName?: string | null;
  FullName?: string;          // <- REQUIRED: add this
  Mobile?: string | null;
  NominationDate?: string | null;
  Status?: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class Services {
  private apiUrl = 'http://localhost:3000/';
  private userRoleSubject: BehaviorSubject<string | null>;
  public userRole$;
  private activeDialogs = 0;

  constructor(private http: HttpClient, private dialog: MatDialog) {
    const storedRole = this.windowRef?.localStorage.getItem('userRole') ?? null;
    this.userRoleSubject = new BehaviorSubject<string | null>(storedRole);
    this.userRole$ = this.userRoleSubject.asObservable();
  }

  setUserRole(role: string) {
    if (this.windowRef) {
      this.userRoleSubject.next(role);
      this.windowRef.localStorage.setItem('userRole', role);
      console.log('User Role Set:', role);
    }
  }

  get windowRef() {
    return typeof window !== 'undefined' ? window : null;
  }

  isAdmin(): boolean {
    return this.userRoleSubject.value === 'admin';
  }

  login(username: string, password: string): Observable<any> {
    const body = { username, password };
    return this.http.post(`${this.apiUrl}login`, body);
  }

  openDialog(component: any, config: any) {
    if (this.activeDialogs === 0) {
      this.disableBackgroundInteraction();
    }
    this.activeDialogs++;
    const dialogRef = this.dialog.open(component, config);
    dialogRef.afterClosed().subscribe(() => {
      this.activeDialogs--;
      if (this.activeDialogs === 0) {
        this.enableBackgroundInteraction();
      }
    });
    return dialogRef;
  }
  private disableBackgroundInteraction() {
    document.body.style.pointerEvents = 'none';
  }
  private enableBackgroundInteraction() {
    document.body.style.pointerEvents = 'auto';
  }

  addnew(nomineeData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}addnew`, nomineeData);
  }

  // GET returns an array of nominations (server already filters Active)
 getNominations(): Observable<Nomination[]> {
    return this.http.get<Nomination[]>(`${this.apiUrl}nominations`);
  }
  
  // Keep hard delete if you want, but not used for soft delete flow
  deleteNomination(NominationID: string | number): Observable<HttpResponse<any>> {
    return this.http.delete<HttpResponse<any>>(`${this.apiUrl}delete/${NominationID}`, { observe: 'response' });
  }

  // Soft-update the status — recommended to use a JSON body
 updateStatus(NominationId: number | string, Status: string): Observable<any> {
    return this.http.put(`${this.apiUrl}deleteStatus/${encodeURIComponent(String(NominationId))}`, { Status });
  }

  updateDetails(NominationId: string, nomineeData: any):Observable<any>{
    return this.http.put<any>(`${this.apiUrl}deleteStatus/${NominationId}`, {nomineeData});
  }

 getDeletedNominations(): Observable<Nomination[]> {
    return this.http.get<Nomination[]>(`${this.apiUrl}deletedNominations`);
  }

  getNominationById(NominationId: string | number): Observable<Nomination> {
    return this.http.get<Nomination>(`${this.apiUrl}nominations/${encodeURIComponent(String(NominationId))}`);
  }
  
  updateDetailsById(NominationId: string | number, nomineeData: Partial<Nomination>): Observable<any> {
    return this.http.put<any>(
      `${this.apiUrl}update/${encodeURIComponent(String(NominationId))}`,
      nomineeData
    );
  }
  
}
