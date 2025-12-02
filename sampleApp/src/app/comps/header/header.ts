import { Component, OnInit } from '@angular/core';
import { Services } from '../../services';
import { Router } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: false,
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header implements OnInit {
  constructor(private router: Router, private service: Services) { }
  isAdmin: boolean = false;
  ngOnInit(): void {
     this.service.userRole$.subscribe((role) => {
      // console.log('Role Updated:', role); // Log the updated role
      this.isAdmin = (role === 'admin'); // Update isAdmin based on role
      // console.log('Is Admin:', this.isAdmin); // Log isAdmin status
    });
  }
logOut() {
    this.router.navigate(['']);
    window.localStorage.removeItem("userRole");
  }

   goHome() {
    this.router.navigate(['home']);
  }
  goAdmin() {
    this.router.navigate(['adminscreen']);
  }

}
