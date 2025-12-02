// adminscreen.ts (only shown as full component for clarity)
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Services, Nomination } from '../../services';
import { MatDialog } from '@angular/material/dialog';
import { Addrec } from './addrec/addrec';
import { Editrec } from './editrec/editrec';
import { Delrec } from './delrec/delrec';

@Component({
  selector: 'app-adminscreen',
  templateUrl: './adminscreen.html',
  styleUrls: ['./adminscreen.css'],
  standalone: false
})
export class Adminscreen implements OnInit {
  nominations: Nomination[] = [];
  paginatedNominations: Nomination[] = [];
  currentPage = 1;
  itemsPerPage = 5;
  totalPages = 0;
  searchedResults: Nomination[] =[];
  

  constructor(private router: Router, private service: Services, private dialog: MatDialog) {}

  ngOnInit(): void {
    const key = (typeof window !== 'undefined') ? window.localStorage.getItem('userRole') : null;
    if (key !== null) {
      this.fetchNominations();
    } else {
      alert('Session is expired, kindly relogin');
      this.router.navigate(['']);
    }
  }

  fetchNominations(): void {
    this.service.getNominations().subscribe({
      next: (data) => {
        const arr = Array.isArray(data) ? data : [];
        // Ensure FullName exists (fallback to FirstName + LastName)
        this.nominations = arr.map(item => {
          const first = (item.FirstName ?? '').toString().trim();
          const last = (item.LastName ?? '').toString().trim();
          const fallback = [first, last].filter(Boolean).join(' ');
          return { ...item, FullName: (item.FullName && item.FullName.toString().trim()) ? item.FullName : fallback } as Nomination;
        });

        this.totalPages = Math.max(1, Math.ceil(this.nominations.length / this.itemsPerPage));
        this.currentPage = 1;
        this.loadPage();
      },
      error: (error) => {
        console.error('Error fetching nominations:', error);
        this.nominations = [];
        this.paginatedNominations = [];
      }
    });
  }

  loadPage() {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedNominations = this.nominations.slice(startIndex, endIndex);
  }

  nextPage() { if (this.currentPage < this.totalPages) { this.currentPage++; this.loadPage(); } }
  previousPage() { if (this.currentPage > 1) { this.currentPage--; this.loadPage(); } }

  addnew() {
    const dialogref = this.service.openDialog(Addrec, { width: '500px', height: 'auto', disableClose: false });
    dialogref.afterClosed().subscribe((result) => { if (result === 'submitted') this.fetchNominations(); });
  }

  deleteRec(NominationID: number | string) {
    if (NominationID === undefined || NominationID === null) { console.error('Nomination ID is undefined'); return; }
    if (!confirm('Are you sure you want to mark this nomination as inactive?')) return;

    this.service.updateStatus(NominationID, 'Inactive').subscribe({
      next: (res) => {
        console.log('Status updated:', res);
        this.nominations = this.nominations.filter(n => String(n.NominationID) !== String(NominationID));
        this.totalPages = Math.max(1, Math.ceil(this.nominations.length / this.itemsPerPage));
        if (this.currentPage > this.totalPages) this.currentPage = this.totalPages;
        this.loadPage();
      },
      error: (err) => { console.error('Error updating status:', err); }
    });
  }

  trackById(index: number, item: Nomination) { return item?.NominationID ?? index; }

  openEdit(nomination: Nomination) {
    const dialogref = this.service.openDialog(Editrec, { width: '500px', height: 'auto', disableClose: false, data: {nomination} });
    dialogref.afterClosed().subscribe((result) => { if (result === 'submitted') this.fetchNominations(); });
  }

  openDeletedRecs() {
    const dialogRef = this.service.openDialog(Delrec, { width: '600px', height: '500px', disableClose: false });
    dialogRef.afterClosed().subscribe((result) => { if (result === 'submitted') this.fetchNominations(); });
  }
}
