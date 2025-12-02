import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Services } from '../../services';
import { response } from 'express';
import { Adminscreen } from '../../screens/adminscreen/adminscreen';
import { Userscreen } from '../../screens/userscreen/userscreen';
import { error } from 'console';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {

  username: string = '';
  password: string = '';
  errorMessage: string = '';

  constructor(private router: Router, private service:Services){

  }

  ngOnInit(): void {
    //throw new Error('Method not implemented.');
  }

  login(username: string, password: string){
    this.service.login(this.username, this.password).subscribe(
      (response: any)=>{
        if(response.role === 'admin'){
          this.service.setUserRole('admin');
          this.router.navigate(['adminscreen'])
        }
        else if (response.role === 'user'){
          this.service.setUserRole('user');
          this.router.navigate(['userscreen']);
        }
      },
      (error) => {
        this.errorMessage = 'Invalid username or password';
      }
    )
  }
}
