import { Component, OnInit } from '@angular/core';
import { Nomination, Services } from '../../services';
import { Router } from '@angular/router';

@Component({
  selector: 'app-userscreen',
  standalone: false,
  templateUrl: './userscreen.html',
  styleUrl: './userscreen.css',
})
export class Userscreen implements OnInit {
  nominations: Nomination[] = [];
    paginatedNominations: Nomination[] = [];
    currentPage = 1;
    itemsPerPage = 5;
    totalPages = 0;
  constructor(private service: Services, private router: Router){}
  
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
  
}
